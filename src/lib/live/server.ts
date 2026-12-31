import { type Json, type JsonObject, asID, asObject } from "./merge";
import { type Guest, readGuest, saveGuest } from "./storage";

// Grozara's Supabase project, the same one the app uses. The key is meant to be public: it only names
// the project, and what someone may see is decided on the server. Everything goes in the body of a
// POST: an address ends up in logs.
const SERVER = "https://asymrosnbthukedswsmt.supabase.co";
const KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFzeW1yb3NuYnRodWtlZHN3c210Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1NDA1MzgsImV4cCI6MjA3ODExNjUzOH0.jj-imxVaceA9MpRc64CGFVLprWrRlS_dzjvwQiLHO28";

/** Why the server didn't do something. Its words are explained at the top of the app's migration. */
export type Why =
  /** No signal, a busy server, or an answer that isn't from Grozara's server at all. */
  | "unreachable"
  | "tokenRejected"
  /** The server doesn't know this guest (any more). */
  | "signedOut"
  | "notAMember"
  | "linkGone"
  | "listFull"
  | "tooManyTries"
  | "tooManyLists"
  | "tooManyReports"
  | "enoughForToday"
  | "unknown";

export class ServerProblem extends Error {
  why: Why;
  constructor(why: Why) {
    super(why);
    this.why = why;
  }
}

export const whyOf = (error: unknown): Why => (error instanceof ServerProblem ? error.why : "unknown");

const LIMITS: Record<string, Why> = {
  people: "listFull",
  secrets: "tooManyTries",
  lists: "tooManyLists",
  reports: "tooManyReports",
  day: "enoughForToday",
};

const MESSAGES: Record<string, Why> = {
  live_signed_out: "signedOut",
  live_not_a_member: "notAMember",
  live_not_allowed: "unknown",
  live_device_taken: "unknown",
  live_bad_request: "unknown",
};

/** Only the server's own words are final. Anything else may be a shop's Wi-Fi page talking. */
function whyNot(status: number, body: JsonObject | null): Why {
  const message = typeof body?.message === "string" ? body.message : "";
  if (message === "live_limit") return LIMITS[String(body?.details)] ?? "unknown";
  if (message in MESSAGES) return MESSAGES[message];
  if (status === 401) return "tokenRejected";
  return status === 429 || status >= 500 || !body ? "unreachable" : "unknown";
}

async function send(path: string, token: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${SERVER}/${path}`, {
      ...init,
      headers: { apikey: KEY, authorization: `Bearer ${token}`, "content-type": "application/json" },
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ServerProblem("unreachable");
  }
}

async function post(path: string, body: JsonObject, token: string): Promise<{ status: number; answer: Json | undefined }> {
  const response = await send(path, token, { method: "POST", body: JSON.stringify(body) });
  const answer = (await response.json().catch(() => undefined)) as Json | undefined;
  return { status: response.status, answer };
}

async function ask(name: string, body: JsonObject, token: string): Promise<JsonObject> {
  const { status, answer } = await post(`rest/v1/rpc/${name}`, body, token);
  const object = asObject(answer);
  if (status < 200 || status > 299) throw new ServerProblem(whyNot(status, object));
  if (!object) throw new ServerProblem("unreachable");
  if (object.error === "live_invite_gone") throw new ServerProblem("linkGone");
  return object;
}

// Who is asking ——————————————————————————————————————————————————————————————————————————————

function session(answer: Json | undefined): Omit<Guest, "phone"> | null {
  const object = asObject(answer);
  const person = asID(asObject(object?.user)?.id);
  if (!object || !person || typeof object.access_token !== "string" || typeof object.refresh_token !== "string") return null;
  const seconds = typeof object.expires_in === "number" ? object.expires_in : 3600;
  return { person, token: object.access_token, refresh: object.refresh_token, until: Date.now() + seconds * 1000 };
}

/** Someone with no account, only a name on the lists they join. */
export async function becomeGuest(): Promise<Guest> {
  const { status, answer } = await post("auth/v1/signup", {}, KEY);
  // The number of new guests from one address is limited, by the hour.
  if (status === 429) throw new ServerProblem("tooManyTries");
  const made = session(answer);
  if (!made) throw new ServerProblem(asObject(answer) && status < 500 ? "unknown" : "unreachable");
  const guest = { ...made, phone: crypto.randomUUID().toUpperCase() };
  saveGuest(guest);
  return guest;
}

const SESSION_OVER = [
  "refresh_token_not_found",
  "refresh_token_already_used",
  "session_not_found",
  "session_expired",
  "user_not_found",
  "user_banned",
];

/** A refresh token works once, so two tabs must not use the same one. */
async function inTurn(work: () => Promise<string>): Promise<string> {
  return navigator.locks ? await navigator.locks.request("grozara.shared.token", work) : work();
}

async function token(insteadOf?: string): Promise<string> {
  const isGood = (guest: Guest) => guest.token !== insteadOf && guest.until > Date.now() + 60_000;
  const known = readGuest();
  if (!known) throw new ServerProblem("signedOut");
  if (isGood(known)) return known.token;
  return inTurn(async () => {
    const guest = readGuest();
    if (!guest) throw new ServerProblem("signedOut");
    if (isGood(guest)) return guest.token;
    const { status, answer } = await post("auth/v1/token?grant_type=refresh_token", { refresh_token: guest.refresh }, KEY);
    const fresh = status === 200 ? session(answer) : null;
    if (fresh) {
      saveGuest({ ...guest, ...fresh });
      return fresh.token;
    }
    const code = asObject(answer)?.error_code;
    throw new ServerProblem(typeof code === "string" && SESSION_OVER.includes(code) ? "signedOut" : "unreachable");
  });
}

/** Calls one of the functions for shared lists as this guest. */
export async function call(name: string, body: JsonObject): Promise<JsonObject> {
  const first = await token();
  try {
    return await ask(name, body, first);
  } catch (error) {
    if (whyOf(error) !== "tokenRejected") throw error;
    return ask(name, body, await token(first));
  }
}

/** The one function that needs nobody to be signed in. */
export const peek = (invite: string, secret: string) => ask("live_peek", { p_invite: invite, p_secret: secret }, KEY);

const PICTURE_TYPES = ["image/avif", "image/heic"];

/** A sticker's picture, or null when it isn't one this page can use. Throws when it may still come. */
export async function picture(listID: string, pictureID: string): Promise<Blob | null> {
  // The server's rules compare the path letter by letter, and its IDs are in small letters.
  const path = `storage/v1/object/authenticated/live-photos/${listID}/${pictureID}`.toLowerCase();
  const response = await send(path, await token(), { method: "GET" });
  const blob = response.ok ? await response.blob().catch(() => null) : null;
  if (!blob) throw new ServerProblem("unreachable");
  return PICTURE_TYPES.includes(blob.type) && blob.size <= 1024 * 1024 ? blob : null;
}
