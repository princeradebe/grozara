"use client";

import { type FormEvent, useState } from "react";

import type { Member, SharedList } from "@/lib/live/list";
import type { Why } from "@/lib/live/server";
import { listChanged } from "@/lib/live/storage";
import { CARD, FIELD, MAIN_BUTTON, SECOND_BUTTON } from "./buttons";
import { REPORT_REASONS } from "./words";

const QUIET = "min-h-11 cursor-pointer px-2 text-sm font-semibold underline underline-offset-4 focus-visible:outline-forest";

export function People({ members, list }: { members: Member[]; list: SharedList }) {
  const [reporting, setReporting] = useState<string | null>(null);
  return (
    <section aria-labelledby="people" className="mt-12">
      <h2 id="people" className="font-display text-2xl tracking-[-0.01em]">
        On this list
      </h2>
      <ul className={`${CARD} mt-4 divide-y divide-forest/10 py-2 sm:py-3`}>
        {members.map(({ id, name, isOwner, isMe }) => (
          <li key={id} className="py-2">
            <div className="flex min-h-11 items-center justify-between gap-4">
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-semibold">{name}</span>
                <span className="text-sm text-forest/70">{[isMe ? " · You" : "", isOwner ? " · Owner" : ""].join("")}</span>
              </span>
              {isMe ? null : (
                <button
                  type="button"
                  className={QUIET}
                  aria-label={`Report ${name}`}
                  aria-expanded={reporting === id}
                  onClick={() => setReporting(reporting === id ? null : id)}
                >
                  Report
                </button>
              )}
            </div>
            {reporting === id ? <Report name={name} send={(reason) => list.report(id, reason)} /> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

const reportProblem = (why: Why) =>
  why === "tooManyReports"
    ? "That’s a lot of reports for one day. Try again tomorrow."
    : why === "unreachable"
      ? "No signal. Try again when you have some."
      : "Something went wrong. Try again in a moment.";

function Report({ name, send }: { name: string; send: (reason: string) => Promise<Why | null> }) {
  const [reason, setReason] = useState("");
  const [words, setWords] = useState("");
  const [state, setState] = useState<"writing" | "sending" | "sent" | Why>("writing");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    const more = words.trim();
    setState((await send(more ? `${reason}: ${more}` : reason)) ?? "sent");
  }

  if (state === "sent") {
    return (
      <p role="status" className="pb-3 leading-relaxed">
        Thank you. We have your report. If you’d rather not be on a list with {name}, you can leave it below.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-3 pt-2 pb-4">
      <p className="text-sm text-forest/75">Grozara sees this report. {name} doesn’t.</p>
      <fieldset>
        <legend className="font-semibold">What’s wrong?</legend>
        {REPORT_REASONS.map((option) => (
          <label key={option} className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="radio" name="reason" required checked={reason === option} onChange={() => setReason(option)} className="size-5 accent-forest" />
            {option}
          </label>
        ))}
      </fieldset>
      <label className="block text-sm font-semibold">
        Anything else we should know?
        <textarea value={words} maxLength={900} rows={3} onChange={(event) => setWords(event.target.value)} className={`${FIELD} mt-2 py-3 font-normal`} />
      </label>
      <button type="submit" disabled={!reason || state === "sending"} className={MAIN_BUTTON}>
        {state === "sending" ? "Sending…" : "Send report"}
      </button>
      {state !== "writing" && state !== "sending" ? <p role="alert">{reportProblem(state)}</p> : null}
    </form>
  );
}

export function Leave({ list }: { list: SharedList }) {
  const [state, setState] = useState<"idle" | "asking" | "leaving" | Why>("idle");

  async function leave() {
    setState("leaving");
    const why = await list.leave();
    if (why) setState(why);
    else listChanged();
  }

  if (state === "idle") {
    return (
      <button type="button" className={`${QUIET} mt-10 -ml-2`} onClick={() => setState("asking")}>
        Leave this list
      </button>
    );
  }
  return (
    <section aria-label="Leave this list" className={`${CARD} mt-10 space-y-3`}>
      <p className="font-semibold">Leave this list?</p>
      <p className="leading-relaxed text-forest/85">The others carry on without you. To come back you need a link that still works.</p>
      <button type="button" className={MAIN_BUTTON} disabled={state === "leaving"} onClick={leave}>
        {state === "leaving" ? "Leaving…" : "Leave"}
      </button>
      <button type="button" className={SECOND_BUTTON} disabled={state === "leaving"} onClick={() => setState("idle")}>
        Stay
      </button>
      {state !== "asking" && state !== "leaving" ? (
        <p role="alert">{state === "unreachable" ? "Leaving needs signal. Try again when you have some." : "Something went wrong. Try again in a moment."}</p>
      ) : null}
    </section>
  );
}
