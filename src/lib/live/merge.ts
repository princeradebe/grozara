// The rules for changes to a shared list, exactly as the iPhone app has them in Domain/LiveLists
// (LiveStamp, LiveClock, LiveOperation, LiveValue). The app, the server and this page must agree on
// which change wins, so nothing here may differ from those: check it against
// supabase/tests/live_lists/cases.json in the app's repo after touching it.

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type JsonObject = { [key: string]: Json };

/** When a change was made: time first, then a counter, then the phone, so no two are equal. */
export type Stamp = { ms: number; n: number; device: string };
export type Change = { op: string; at: Stamp; item: string | null; field: string; value: Json; extras: JsonObject };

const LATEST_MS = 2 ** 52;
const HIGHEST_COUNTER = 1_000_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function asObject(json: Json | undefined): JsonObject | null {
  return typeof json === "object" && json !== null && !Array.isArray(json) ? json : null;
}

/** In capitals, as Swift writes and compares them. */
export function asID(json: Json | undefined): string | null {
  return typeof json === "string" && UUID.test(json) ? json.toUpperCase() : null;
}

// Reading and writing ————————————————————————————————————————————————————————————————————————

const isWhole = (json: Json | undefined, most: number): json is number => Number.isInteger(json) && (json as number) >= 0 && (json as number) <= most;

/** Anything else in a change came from a newer app, and travels with it. */
const OWN_KEYS = ["op", "at", "item", "field", "value"];

/** Null when it isn't a change at all. */
export function readChange(json: Json): Change | null {
  const object = asObject(json);
  const at = asObject(object?.at);
  const device = asID(at?.device);
  if (!object || !at || !device || !isWhole(at.ms, LATEST_MS) || !isWhole(at.n, HIGHEST_COUNTER)) return null;
  const item = asID(object.item);
  if (typeof object.item === "string" && !item) return null;
  const op = typeof object.op === "string" ? object.op : "set";
  if (typeof object.field !== "string" && op === "set") return null;
  const extras = Object.fromEntries(Object.entries(object).filter(([key]) => !OWN_KEYS.includes(key)));
  const field = typeof object.field === "string" ? object.field : "";
  return { op, at: { ms: at.ms, n: at.n, device }, item, field, value: object.value ?? null, extras };
}

export function writeChange({ op, at, item, field, value, extras }: Change): JsonObject {
  return { ...extras, op, at, ...(item ? { item } : {}), field, value };
}

// Which change wins ——————————————————————————————————————————————————————————————————————————

const utf8 = new TextEncoder();

/** By code point, as Swift does. JavaScript's own `<` puts most emoji before some letters. */
function compareText(a: string, b: string): number {
  const [left, right] = [utf8.encode(a.normalize("NFC")), utf8.encode(b.normalize("NFC"))];
  const length = Math.min(left.length, right.length);
  for (let i = 0; i < length; i++) if (left[i] !== right[i]) return left[i] - right[i];
  return left.length - right.length;
}

/** A number as Swift prints it: 1e-05 where JavaScript has 0.00001. */
function numberText(value: number): string {
  if (Number.isInteger(value) && Math.abs(value) < 2 ** 63) return BigInt(value).toString();
  if (Math.abs(value) >= 1e-4 && Math.abs(value) < 2 ** 63) return String(value);
  return value.toExponential().replace(/e([+-])(\d)$/, "e$10$2");
}

function canonical(value: Json): string {
  if (value === null) return "0";
  if (typeof value === "boolean") return `1${value}`;
  if (typeof value === "number") return `2${numberText(value)}`;
  if (typeof value === "string") return `3${utf8.encode(value).length}:${value}`;
  if (Array.isArray(value)) return `4[${value.map(canonical).join(",")}]`;
  const keys = Object.keys(value).sort(compareText);
  return `5{${keys.map((key) => `${utf8.encode(key).length}:${key}=${canonical(value[key])}`).join(",")}}`;
}

export function compareStamps(a: Stamp, b: Stamp): number {
  if (a.ms !== b.ms) return a.ms - b.ms;
  if (a.n !== b.n) return a.n - b.n;
  return a.device < b.device ? -1 : a.device > b.device ? 1 : 0;
}

/** Whether `a` replaces `b` in the same field. Only what was there before sharing can ever tie. */
export function beats(a: Change, b: Change): boolean {
  const order = compareStamps(a.at, b.at);
  if (order !== 0) return order > 0;
  return compareText(canonical(a.value) + canonical(a.extras), canonical(b.value) + canonical(b.extras)) > 0;
}

/** The latest change to each field. */
export type Fields = Map<string, Change>;

export const fieldKey = (item: string | null, field: string) => `${item ?? ""}/${field}`;

export function apply(fields: Fields, changes: Change[]): void {
  for (const change of changes) {
    // Kinds from a newer app say nothing this page can show.
    if (change.op !== "set") continue;
    const key = fieldKey(change.item, change.field);
    const current = fields.get(key);
    if (!current || beats(change, current)) fields.set(key, change);
  }
}

// The clock ——————————————————————————————————————————————————————————————————————————————————

/** Its stamps only go up, and come after every stamp it has seen, whatever the phone's clock says. */
export type Clock = {
  device: string;
  ms: number;
  n: number;
  /** How far this phone is behind the server. Null until the server has answered. */
  lag: number | null;
  /** The latest stamp someone else may have. */
  shared: Stamp | null;
};

export const newClock = (device: string): Clock => ({ device, ms: 0, n: 0, lag: null, shared: null });

/** This phone's time, put right by the server's. */
export const timeOn = (clock: Clock, now: number) => Math.max(0, now + (clock.lag ?? 0));

export function stamp(clock: Clock, now: number): Stamp {
  const wall = timeOn(clock, now);
  if (wall > clock.ms) {
    clock.ms = wall;
    clock.n = 0;
  } else if (clock.n < HIGHEST_COUNTER) {
    clock.n += 1;
  } else {
    clock.ms += 1;
    clock.n = 0;
  }
  return { ms: clock.ms, n: clock.n, device: clock.device };
}

export function observe(clock: Clock, seen: Stamp): void {
  // One at the very end of time is broken, and would leave no room after it.
  if (seen.ms >= LATEST_MS) return;
  if (!clock.shared || compareStamps(seen, clock.shared) > 0) clock.shared = seen;
  pass(clock, seen);
}

/** Keeps later stamps after this one. */
function pass(clock: Clock, { ms, n }: Stamp): void {
  if (ms < clock.ms || (ms === clock.ms && n <= clock.n)) return;
  clock.ms = ms;
  clock.n = n;
}

/** Only a clock that can't agree with the server's is put right, so a slow answer never moves one. */
export function correct(clock: Clock, serverTime: number, sent: number, now: number): void {
  const least = serverTime - now;
  const most = Math.max(least, serverTime - sent);
  clock.lag = Math.min(Math.max(clock.lag ?? 0, least), most);
}

// What waits to be sent ——————————————————————————————————————————————————————————————————————

/** Changes made here that the server doesn't have yet, oldest first, and the clock they came from. */
export type Outbox = {
  clock: Clock;
  pending: Change[];
  /** The tick or un-tick that a waiting one here replaced, by item, so that a repeat isn't news. */
  seen?: Record<string, Stamp>;
};
export type Refusal = "tooFarAhead" | "invalid";

/** Only the latest change to a field waits. */
export function make(outbox: Outbox, item: string, field: string, value: Json, now: number): void {
  add(outbox, { op: "set", at: stamp(outbox.clock, now), item, field, value, extras: {} });
}

/** Stamped just after the change it is about, so whatever someone does later wins over it. */
export function makeAfter(outbox: Outbox, item: string, field: string, value: Json, { ms, n }: Stamp): void {
  const { device } = outbox.clock;
  const at = n < HIGHEST_COUNTER ? { ms, n: n + 1, device } : { ms: ms + 1, n: 0, device };
  pass(outbox.clock, at);
  add(outbox, { op: "set", at, item, field, value, extras: {} });
}

function add(outbox: Outbox, change: Change): void {
  outbox.pending = [...outbox.pending.filter(({ item, field }) => item !== change.item || field !== change.field), change];
}

const isSame = (a: Change, b: Change) => a.item === b.item && a.field === b.field && compareStamps(a.at, b.at) === 0;

/**
 * Settles a delivery. Take in what the answer says was missed first: a change that is stamped again
 * has to come after that. `refusals` goes by place in `sent`.
 */
export function settle(outbox: Outbox, sent: Change[], refusals: Map<number, Refusal>, now: number): void {
  const { clock } = outbox;
  const refusalOf = (change: Change) => refusals.get(sent.findIndex((other) => isSame(other, change)));
  sent.forEach((change, place) => {
    if (!refusals.has(place)) observe(clock, change.at);
  });
  outbox.pending = outbox.pending.filter(
    (change) => !sent.some((other) => isSame(other, change)) || refusalOf(change) === "tooFarAhead",
  );
  if (![...refusals.values()].includes("tooFarAhead")) return;
  // Whatever else came from the same wrong clock goes with them, or it would be refused next.
  const time = timeOn(clock, now);
  const shared = clock.shared;
  const isEarly = (change: Change) =>
    refusalOf(change) === "tooFarAhead" || ((!shared || compareStamps(change.at, shared) > 0) && change.at.ms > time);
  clock.ms = shared?.ms ?? 0;
  clock.n = shared?.n ?? 0;
  outbox.pending = outbox.pending.map((change) => (isEarly(change) ? { ...change, at: stamp(clock, now) } : change));
}
