import {
  type Change,
  type Fields,
  type Json,
  type JsonObject,
  type Outbox,
  type Refusal,
  apply,
  asID,
  asObject,
  compareStamps,
  correct,
  fieldKey,
  make,
  observe,
  readChange,
  settle,
  writeChange,
} from "./merge";
import { type Why, call, whyOf } from "./server";
import { forgetGuest, forgetList, isOurs, readGuest, readOutbox, saveOutbox } from "./storage";

export type Member = { id: string; name: string; isOwner: boolean; isMe: boolean };

/** One thing on the list, ready to show. */
export type Thing = {
  id: string;
  name: string;
  /** Which one to get: "Buy 2 · 500 g · Any brand". */
  details: string;
  price: string;
  picture: string | null;
  isGot: boolean;
  gotBy: string;
  /** This person and someone else both have one, and nobody has said which goes back. */
  isUndecided: boolean;
};

export type View = {
  isLoaded: boolean;
  name: string;
  things: Thing[];
  members: Member[];
  /** Ticks the server doesn't have yet. */
  waiting: number;
  trouble: Why | null;
  /** They are no longer on it, or it has ended. The server doesn't say which. */
  isOver: boolean;
  notice: string;
};

const NOTHING: View = { isLoaded: false, name: "", things: [], members: [], waiting: 0, trouble: null, isOver: false, notice: "" };

// As in the app (LiveListSession.attributionTime, LiveTrip.longest).
const JUST_NOW = 4_000;
const LONGEST_SHOP = 8 * 60 * 60 * 1000;
const MOST_AT_ONCE = 200;

/** One line, without letters that can't be seen or that turn the words around them. */
export const line = (json: Json | undefined, most = 200) =>
  typeof json === "string"
    ? json
        .replace(/[\p{Cc}\u200E\u200F\u202A-\u202E\u2028\u2029\u2066-\u2069]+/gu, " ")
        .trim()
        .slice(0, most)
    : "";

const number = (json: Json | undefined) => (typeof json === "number" ? json : 0);
const array = (json: Json | undefined) => (Array.isArray(json) ? json : []);
const rands = (amount: number) => `R${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;

export const listed = (names: string[]) => new Intl.ListFormat("en-ZA", { type: "conjunction" }).format(names);

/** A shared list, kept up to date by asking the server while the page is on screen. */
export class SharedList {
  private readonly id: string;
  private readonly me = readGuest();
  /** What the server has said. Ticks still waiting are laid over it. */
  private readonly fields: Fields = new Map();
  private cursor = 0;
  private members: (Member & { devices: string[] })[] = [];
  /** When someone else's tick got here, by item. */
  private readonly arrivals = new Map<string, number>();

  private view = NOTHING;
  private readonly watchers = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private noticeTimer: ReturnType<typeof setTimeout> | undefined;
  private isAsking = false;
  private askAgain = false;
  private quietRounds = 0;
  private failures = 0;
  private wasEarly = false;

  constructor(id: string) {
    this.id = id;
  }

  readonly subscribe = (watcher: () => void) => {
    this.watchers.add(watcher);
    return () => void this.watchers.delete(watcher);
  };
  readonly current = () => this.view;

  /** Answers with how to stop. */
  readonly start = () => {
    const hurry = () => this.hurry();
    const stored = (event: StorageEvent) => {
      if (isOurs(event.key)) this.show();
    };
    document.addEventListener("visibilitychange", hurry);
    window.addEventListener("online", hurry);
    window.addEventListener("storage", stored);
    hurry();
    return () => {
      document.removeEventListener("visibilitychange", hurry);
      window.removeEventListener("online", hurry);
      window.removeEventListener("storage", stored);
      clearTimeout(this.timer);
      clearTimeout(this.noticeTimer);
    };
  };

  // What someone does ————————————————————————————————————————————————————————————————————————

  tap(itemID: string): void {
    const outbox = readOutbox(this.id);
    if (!outbox || !this.me || this.view.isOver) return;
    const fields = this.withWaiting(outbox);
    const isGot = fields.get(fieldKey(itemID, "item.isCompleted"))?.value === true;
    const { phone } = this.me;
    const holders = holdersOf(fields, itemID);
    const isFresh = Date.now() - (this.arrivals.get(itemID) ?? 0) < JUST_NOW;
    this.say("");
    if (isGot && isFresh) {
      // The tap was meant to tick it, a moment too late. It must never un-tick it.
      if (holders.length && !holders.includes(phone)) {
        this.say(`${this.nameOf(holders[0])} got this a moment ago.`);
        this.change(outbox, itemID, "item.gotTwice", bothGot([...holders, phone]));
      }
      return;
    }
    this.change(outbox, itemID, "item.isCompleted", !isGot);
  }

  /** After two people both got the same thing. */
  decide(itemID: string, keepsBoth: boolean): void {
    const outbox = readOutbox(this.id);
    if (!outbox) return;
    const both = gotTwice(this.withWaiting(outbox), itemID);
    if (both) this.change(outbox, itemID, "item.gotTwice", { ...bothGot(both.who), outcome: keepsBoth ? "both" : "back" });
  }

  /** Null when they are off the list, or why not. */
  async leave(): Promise<Why | null> {
    try {
      await call("live_leave", { p_list: this.id });
    } catch (error) {
      const why = whyOf(error);
      if (why !== "notAMember" && why !== "signedOut") return why;
    }
    clearTimeout(this.timer);
    forgetList(this.id);
    return null;
  }

  async report(member: string, reason: string): Promise<Why | null> {
    try {
      await call("live_report", { p_list: this.id, p_member: member, p_reason: reason.slice(0, 1000) });
      return null;
    } catch (error) {
      return whyOf(error);
    }
  }

  private change(outbox: Outbox, itemID: string, field: string, value: Json): void {
    make(outbox, itemID, field, value, Date.now());
    saveOutbox(this.id, outbox);
    this.show();
    this.hurry();
  }

  private say(notice: string): void {
    clearTimeout(this.noticeTimer);
    this.show({ notice });
    if (notice) this.noticeTimer = setTimeout(() => this.show({ notice: "" }), 6_000);
  }

  // Talking to the server ————————————————————————————————————————————————————————————————————

  private hurry(): void {
    this.quietRounds = 0;
    if (this.isAsking) this.askAgain = true;
    else void this.ask();
  }

  private async ask(): Promise<void> {
    clearTimeout(this.timer);
    if (this.view.isOver) return;
    // Hidden pages stop asking, but a tick made just before still goes.
    if (document.hidden && !readOutbox(this.id)?.pending.length) return;
    this.isAsking = true;
    this.askAgain = false;
    let trouble: Why | null = null;
    try {
      await this.send();
      await this.fetch();
      this.failures = 0;
    } catch (error) {
      trouble = whyOf(error);
      this.failures += 1;
    }
    this.isAsking = false;
    if (trouble === "notAMember" || trouble === "signedOut") {
      if (trouble === "signedOut") forgetGuest();
      else forgetList(this.id);
      this.show({ isOver: true, trouble: null });
      return;
    }
    this.show({ trouble });
    if (this.askAgain && !trouble) void this.ask();
    else this.timer = setTimeout(() => void this.ask(), this.pause(trouble));
  }

  private pause(trouble: Why | null): number {
    if (trouble === "enoughForToday") return 15 * 60_000;
    if (trouble) return Math.min(5_000 * 2 ** (this.failures - 1), 60_000);
    // A minute at full pace, then slower while nothing happens.
    return this.quietRounds < 12 ? 5_000 : this.quietRounds < 36 ? 10_000 : 30_000;
  }

  private async send(): Promise<void> {
    const sent = readOutbox(this.id)?.pending.slice(0, MOST_AT_ONCE) ?? [];
    if (!sent.length || !this.me) return;
    const started = Date.now();
    const answer = await call("live_push", {
      p_list: this.id,
      p_device: this.me.phone,
      p_ops: sent.map(writeChange),
      p_after: this.cursor,
    });
    const now = Date.now();
    const refusals = new Map<number, Refusal>();
    for (const refusal of array(answer.refused).map(asObject)) {
      if (refusal) refusals.set(number(refusal.index), refusal.why === "tooFarAhead" ? "tooFarAhead" : "invalid");
    }
    // Read again: someone may have tapped while this was on its way.
    this.takeIn(answer, (outbox) => {
      apply(this.fields, sent.filter((_, place) => !refusals.has(place)));
      correct(outbox.clock, number(answer.time), started, now);
      settle(outbox, sent, refusals, now);
    });
    // Stamped afresh by a clock that has been put right, so once more. If that fails too, no hurry.
    const isEarly = [...refusals.values()].includes("tooFarAhead");
    if (isEarly && !this.wasEarly) this.askAgain = true;
    this.wasEarly = isEarly;
  }

  private async fetch(): Promise<void> {
    if (!this.me) return;
    const started = Date.now();
    const answer = await call("live_pull", { p_list: this.id, p_device: this.me.phone, p_after: this.cursor });
    this.members = array(answer.members).flatMap((json) => {
      const member = asObject(json);
      const id = asID(member?.id);
      if (!member || !id) return [];
      const devices = array(member.devices).flatMap((device) => asID(device) ?? []);
      return [{ id, name: line(member.name, 60) || "Someone", isOwner: member.isOwner === true, isMe: id === this.me?.person, devices }];
    });
    const { length } = this.takeIn(answer, (outbox) => correct(outbox.clock, number(answer.time), started, Date.now()));
    this.quietRounds = length ? 0 : this.quietRounds + 1;
    this.show({ isLoaded: true });
  }

  /** Merges an answer's changes, then whatever `finish` does to the ticks that are waiting. */
  private takeIn(answer: JsonObject, finish: (outbox: Outbox) => void): Change[] {
    const outbox = readOutbox(this.id);
    const changes = array(answer.ops ?? answer.missed).flatMap((json) => readChange(json) ?? []);
    if (!outbox || !this.me) return changes;
    const { phone } = this.me;
    const wasGot = (item: string | null) => this.fields.get(fieldKey(item, "item.isCompleted"))?.value === true;
    const theirTicks = changes.filter(
      ({ field, value, at }) => field === "item.isCompleted" && value === true && at.device !== phone && at.ms > 0,
    );
    if (this.view.isLoaded) {
      for (const { item } of theirTicks) if (item && !wasGot(item)) this.arrivals.set(item, Date.now());
    }
    const myTicks = outbox.pending.filter(({ field, value }) => field === "item.isCompleted" && value === true);
    for (const change of changes) observe(outbox.clock, change.at);
    apply(this.fields, changes);
    this.cursor = number(answer.cursor);
    finish(outbox);

    // Two people ticked the same thing before either knew. One tick replaces the other, so this is
    // the only trace that there are two in the trolleys.
    for (const theirs of theirTicks) {
      const mine = myTicks.find(({ item }) => item === theirs.item);
      if (!mine || !theirs.item || Math.abs(mine.at.ms - theirs.at.ms) >= LONGEST_SHOP) continue;
      const fields = this.withWaiting(outbox);
      if (fields.get(fieldKey(theirs.item, "item.isCompleted"))?.value !== true) continue;
      const known = gotTwice(fields, theirs.item)?.who ?? [];
      if (known.includes(phone) && known.includes(theirs.at.device)) continue;
      make(outbox, theirs.item, "item.gotTwice", bothGot([...known, theirs.at.device, phone]), Date.now());
      this.askAgain = true;
    }
    saveOutbox(this.id, outbox);
    return changes;
  }

  // What to show —————————————————————————————————————————————————————————————————————————————

  private withWaiting(outbox: Outbox | null): Fields {
    const fields = new Map(this.fields);
    if (outbox) apply(fields, outbox.pending);
    return fields;
  }

  private nameOf(device: string): string {
    if (device === this.me?.phone) return "You";
    return this.members.find(({ devices }) => devices.includes(device))?.name ?? "Someone";
  }

  private show(changes: Partial<View> = {}): void {
    const outbox = readOutbox(this.id);
    const fields = this.withWaiting(outbox);
    this.view = {
      ...this.view,
      name: line(fields.get(fieldKey(null, "list.name"))?.value) || "Shared list",
      things: this.things(fields),
      members: this.members,
      waiting: new Set(outbox?.pending.map(({ item }) => item)).size,
      ...changes,
    };
    for (const watcher of this.watchers) watcher();
  }

  private things(fields: Fields): Thing[] {
    const things: (Thing & { order: number })[] = [];
    for (const { item, field, value } of fields.values()) {
      if (!item || field !== "item.isDeleted" || value !== false) continue;
      const get = (name: string) => fields.get(fieldKey(item, name))?.value;
      // Notes, prices and photos belong to a sticker, and only count while it has a place.
      const sticker = (name: string) => (asObject(get("canvas.placement")) ? get(name) : undefined);
      const count = number(get("item.buyCount"));
      const estimate = number(get("item.estimatedPrice"));
      const both = gotTwice(fields, item);
      const holders = holdersOf(fields, item);
      const isMine = this.me !== null && holders.includes(this.me.phone);
      things.push({
        id: item,
        order: number(get("item.order")),
        name: line(get("item.name")) || "Photo item",
        details: [count > 1 ? `Buy ${count}` : "", line(get("item.packSize")), line(sticker("canvas.note"), 1000)].filter(Boolean).join(" · "),
        price: line(sticker("canvas.price"), 40) || (estimate > 0 ? rands(estimate) : ""),
        picture: asID(sticker("canvas.asset")),
        isGot: get("item.isCompleted") === true,
        gotBy: listed([...new Set(holders.map((device) => this.nameOf(device)))].sort((a, b) => Number(b === "You") - Number(a === "You"))),
        isUndecided: isMine && both?.outcome === undefined && both !== null,
      });
    }
    return things.sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  }
}

const bothGot = (who: string[]): JsonObject => ({ who: [...new Set(who)].sort() });

type Both = { who: string[]; outcome: "both" | "back" | undefined; author: string };

/** Null too when it has been ticked again since: then it is one thing in one trolley. */
function gotTwice(fields: Fields, itemID: string): Both | null {
  const tick = fields.get(fieldKey(itemID, "item.isCompleted"));
  const note = fields.get(fieldKey(itemID, "item.gotTwice"));
  const value = asObject(note?.value);
  if (!note || !value || tick?.value !== true || compareStamps(note.at, tick.at) <= 0) return null;
  const who = array(value.who).flatMap((device) => asID(device) ?? []);
  const outcome = value.outcome === "both" || value.outcome === "back" ? value.outcome : undefined;
  return who.length > 1 ? { who, outcome, author: note.at.device } : null;
}

/** The phones of whoever has it in their trolley. Nobody, if it was ticked before it was shared. */
function holdersOf(fields: Fields, itemID: string): string[] {
  const tick = fields.get(fieldKey(itemID, "item.isCompleted"));
  if (tick?.value !== true) return [];
  const both = gotTwice(fields, itemID);
  if (both) return both.outcome === "back" ? both.who.filter((device) => device !== both.author) : both.who;
  return tick.at.ms > 0 ? [tick.at.device] : [];
}
