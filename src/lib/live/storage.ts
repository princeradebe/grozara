import { type Outbox, newClock } from "./merge";

// What this browser keeps for someone who joined a shared list on the web: who they are to the
// server, which list each link led to, and ticks that haven't been sent. Never the list itself, and
// never a link's secret.

export type Guest = {
  person: string;
  /** Stamps every change this browser makes. The server ties it to this guest for good. */
  phone: string;
  token: string;
  refresh: string;
  /** When the token runs out, by this phone's clock. */
  until: number;
};

const PREFIX = "grozara.shared.";
const GUEST = `${PREFIX}guest`;
const LINKS = `${PREFIX}links`;
const listKey = (listID: string) => `${PREFIX}list.${listID}`;

/** For browsers that don't let a page keep anything. It lasts until the page is closed. */
const memory = new Map<string, string>();

function read<Value>(key: string): Value | null {
  let text = memory.get(key) ?? null;
  try {
    text ??= localStorage.getItem(key);
  } catch {}
  try {
    return text === null ? null : (JSON.parse(text) as Value);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  const text = JSON.stringify(value);
  try {
    localStorage.setItem(key, text);
    memory.delete(key);
  } catch {
    memory.set(key, text);
  }
}

function remove(key: string): void {
  memory.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {}
}

/** Tells the page to look again at which list its link leads to. */
export const listChanged = () => window.dispatchEvent(new Event("grozara-list"));

export function onListChange(changed: () => void) {
  window.addEventListener("hashchange", changed);
  window.addEventListener("grozara-list", changed);
  return () => {
    window.removeEventListener("hashchange", changed);
    window.removeEventListener("grozara-list", changed);
  };
}

export const isOurs = (key: string | null) => key === null || key.startsWith(PREFIX);

export const readGuest = () => read<Guest>(GUEST);
export const saveGuest = (guest: Guest) => write(GUEST, guest);

export const listOf = (inviteID: string) => read<Record<string, string>>(LINKS)?.[inviteID] ?? null;

export function rememberList(inviteID: string, listID: string, phone: string): void {
  write(LINKS, { ...read<Record<string, string>>(LINKS), [inviteID]: listID });
  if (!readOutbox(listID)) saveOutbox(listID, { clock: newClock(phone), pending: [] });
}

export const readOutbox = (listID: string) => read<Outbox>(listKey(listID));
export const saveOutbox = (listID: string, outbox: Outbox) => write(listKey(listID), outbox);

export function forgetList(listID: string): void {
  const links = Object.entries(read<Record<string, string>>(LINKS) ?? {}).filter(([, list]) => list !== listID);
  if (links.length) write(LINKS, Object.fromEntries(links));
  else remove(LINKS);
  remove(listKey(listID));
}

/** The server no longer knows this guest, so none of their lists can be reached. */
export function forgetGuest(): void {
  for (const listID of Object.values(read<Record<string, string>>(LINKS) ?? {})) remove(listKey(listID));
  remove(LINKS);
  remove(GUEST);
}
