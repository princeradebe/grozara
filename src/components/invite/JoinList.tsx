"use client";

import { type FormEvent, useEffect, useState, useSyncExternalStore } from "react";

import { PlainPage } from "@/components/site/PlainPage";
import { StoreBadges } from "@/components/site/StoreBadges";
import { line } from "@/lib/live/list";
import { asID } from "@/lib/live/merge";
import { type Why, becomeGuest, call, peek, whyOf } from "@/lib/live/server";
import { forgetGuest, listChanged, readGuest, rememberList } from "@/lib/live/storage";
import { CARD, FIELD, MAIN_BUTTON, SECOND_BUTTON } from "./buttons";
import { joinWords } from "./words";

type Invite = { name: string; owner: string; people: number };

const never = () => () => {};
/** iPads say they are Macs, but no Mac has a touch screen. */
const isAppleTouch = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

async function look(inviteID: string, secret: string): Promise<Invite | Why> {
  try {
    const answer = await peek(inviteID, secret);
    return {
      name: line(answer.name, 120),
      owner: line(answer.owner, 60),
      people: typeof answer.people === "number" ? answer.people : 0,
    };
  } catch (error) {
    return whyOf(error);
  }
}

async function join(inviteID: string, secret: string, name: string): Promise<Why | null> {
  const ask = async () => {
    const { phone } = readGuest() ?? (await becomeGuest());
    const answer = await call("live_join", { p_invite: inviteID, p_secret: secret, p_device: phone, p_name: name });
    const listID = asID(answer.list);
    if (!listID) return "unknown";
    rememberList(inviteID, listID, phone);
    return null;
  };
  try {
    return await ask().catch((error) => {
      // Known to this browser but no longer to the server, so they start afresh.
      if (whyOf(error) !== "signedOut") throw error;
      forgetGuest();
      return ask();
    });
  } catch (error) {
    return whyOf(error);
  }
}

/** The first view of an invite: whose list it is, and the ways in. */
export function JoinList({ inviteID, secret, isReady }: { inviteID: string; secret: string | null; isReady: boolean }) {
  const [found, setFound] = useState<Invite | Why | null>(null);
  const [tries, setTries] = useState(0);
  const [isNaming, setIsNaming] = useState(false);
  const isApple = useSyncExternalStore(never, isAppleTouch, () => false);
  const canLook = secret !== null;

  useEffect(() => {
    if (!canLook) return;
    let isCurrent = true;
    void look(inviteID, secret).then((answer) => {
      if (isCurrent) setFound(answer);
    });
    return () => {
      isCurrent = false;
    };
  }, [canLook, inviteID, secret, tries]);

  const invite = typeof found === "object" ? found : null;
  const problem = typeof found === "string" ? joinWords(found) : null;
  const isBroken = isReady && secret === null;

  let title = invite?.name ? `Join “${invite.name}”` : "Join a shared list";
  let intro = "Someone wants to shop with you on Grozara. Everyone on the list sees the same ticks.";
  if (invite) {
    const people = invite.people === 1 ? "1 person is on it." : `${invite.people} people are on it.`;
    intro = `${invite.owner ? `${invite.owner}’s list. ` : ""}${people}`;
  } else if (isBroken) {
    title = "Part of the link is missing";
    intro = "Go back to the message and open the whole link, or ask for a new one.";
  } else if (problem) {
    title = problem.title;
    intro = problem.message;
  }

  return (
    <PlainPage eyebrow="Shop together" title={title} intro={intro}>
      <div aria-live="polite">
        {canLook && !found ? <p className="mt-8 text-forest/70">Looking up the list…</p> : null}
        {problem ? (
          <button
            type="button"
            className={`${SECOND_BUTTON} mt-8 sm:w-auto`}
            onClick={() => {
              setFound(null);
              setTries(tries + 1);
            }}
          >
            Try again
          </button>
        ) : null}
      </div>

      {invite && secret ? (
        <section aria-label="Ways to join" className={`${CARD} mt-8 space-y-3`}>
          {isApple ? (
            <>
              <a href={`grozara://join/${inviteID}#${secret}`} className={MAIN_BUTTON}>
                Open in Grozara
              </a>
              <p className="pb-2 text-sm text-forest/70">If nothing opens, Grozara isn’t on this phone.</p>
            </>
          ) : null}
          {isNaming ? (
            <NameForm inviteID={inviteID} secret={secret} />
          ) : (
            <button type="button" className={isApple ? SECOND_BUTTON : MAIN_BUTTON} onClick={() => setIsNaming(true)}>
              Look at the list here
            </button>
          )}
        </section>
      ) : null}

      <section aria-labelledby="get-app" className="mt-12">
        <h2 id="get-app" className="font-display text-2xl tracking-[-0.01em]">
          Get Grozara
        </h2>
        <p className="mt-3 mb-6 leading-relaxed text-forest/85">In the app you can also add things to the list and see ticks as they happen.</p>
        <StoreBadges height={48} />
      </section>
    </PlainPage>
  );
}

function NameForm({ inviteID, secret }: { inviteID: string; secret: string }) {
  const [name, setName] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [problem, setProblem] = useState<Why | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const tidy = name.replace(/\s+/g, " ").trim();
    if (!tidy || isJoining) return;
    setIsJoining(true);
    const why = await join(inviteID, secret, tidy);
    setProblem(why);
    setIsJoining(false);
    if (!why) listChanged();
  }

  const words = problem ? joinWords(problem) : null;
  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="name" className="block font-semibold">
        Your name
      </label>
      <input
        id="name"
        autoFocus
        autoComplete="given-name"
        enterKeyHint="go"
        maxLength={60}
        value={name}
        onChange={(event) => setName(event.target.value)}
        aria-describedby="name-note"
        className={FIELD}
      />
      <p id="name-note" className="text-sm leading-relaxed text-forest/70">
        The others see this name and what you tick, and Grozara’s server keeps them while the list is shared. This browser remembers you, so
        you can come back to the list.{" "}
        <a href="/privacy#shop-together" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          Privacy
        </a>
      </p>
      <button type="submit" disabled={!name.trim() || isJoining} className={MAIN_BUTTON}>
        {isJoining ? "Joining…" : "Join the list"}
      </button>
      {words ? (
        <p role="alert" className="leading-relaxed">
          <strong className="font-semibold">{words.title}.</strong> {words.message}
        </p>
      ) : null}
    </form>
  );
}
