"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Icon } from "@/components/mocks/Icon";
import { PlainPage } from "@/components/site/PlainPage";
import { StoreBadges } from "@/components/site/StoreBadges";
import { SharedList, type Thing, listed } from "@/lib/live/list";
import { listChanged } from "@/lib/live/storage";
import { CARD, SECOND_BUTTON } from "./buttons";
import { Leave, People } from "./People";
import { Picture } from "./Picture";
import { troubleWords } from "./words";

/** A shared list someone joined in this browser: look at it and tick things off. */
export function SharedListPage({ listID }: { listID: string }) {
  const [list] = useState(() => new SharedList(listID));
  const view = useSyncExternalStore(list.subscribe, list.current, list.current);
  useEffect(() => list.start(), [list]);

  if (view.isOver) {
    return (
      <PlainPage
        eyebrow="Shop together"
        title="You’re no longer on this list"
        intro="Either you were taken off it or the list has ended. To carry on, ask whoever shared it for a new link."
      >
        <button type="button" className={`${SECOND_BUTTON} mt-8 sm:w-auto`} onClick={listChanged}>
          OK
        </button>
      </PlainPage>
    );
  }

  if (!view.isLoaded) {
    return (
      <PlainPage
        eyebrow="Shop together"
        title={view.trouble ? "Can’t get the list" : "Getting the list…"}
        intro={view.trouble ? `${troubleWords(view.trouble, view.waiting).split(". ")[0]}. Grozara keeps trying while this page is open.` : "One moment."}
      >
        {null}
      </PlainPage>
    );
  }

  const others = view.members.filter(({ isMe }) => !isMe).map(({ name }) => name);
  const got = view.things.filter(({ isGot }) => isGot).length;
  return (
    <PlainPage eyebrow="Shop together" title={view.name} intro={others.length ? `With ${listed(others)}` : "Nobody else is on this list now."}>
      <p className="mt-8 font-semibold">
        {got} of {view.things.length} in the trolley
      </p>
      <div role="status">
        {view.trouble ? <p className="mt-3 rounded-2xl bg-amber/25 px-4 py-3 leading-relaxed">{troubleWords(view.trouble, view.waiting)}</p> : null}
      </div>

      {view.things.length ? (
        <ul className="mt-4 divide-y divide-forest/10 overflow-hidden rounded-3xl bg-label ring-1 ring-forest/10">
          {view.things.map((thing) => (
            <Row key={thing.id} thing={thing} listID={listID} list={list} />
          ))}
        </ul>
      ) : (
        <p className={`${CARD} mt-4`}>There’s nothing on this list yet. New things show up here by themselves.</p>
      )}

      <People members={view.members} list={list} />

      <section aria-labelledby="get-app" className="mt-12">
        <h2 id="get-app" className="font-display text-2xl tracking-[-0.01em]">
          Want to add something?
        </h2>
        <p className="mt-3 mb-6 leading-relaxed text-forest/85">Here you can look and tick. In the app you can add things too.</p>
        <StoreBadges height={48} />
      </section>
      <Leave list={list} />

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 flex justify-center">
        {view.notice ? <p className="rounded-full bg-forest px-5 py-3 text-center font-semibold text-label shadow-lg">{view.notice}</p> : null}
      </div>
    </PlainPage>
  );
}

function Row({ thing, listID, list }: { thing: Thing; listID: string; list: SharedList }) {
  const { id, name, details, price, picture, isGot, gotBy, isUndecided, isLeftOut } = thing;
  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={isGot}
        onClick={() => list.tap(id)}
        className="flex min-h-16 w-full cursor-pointer items-center gap-4 px-4 py-3 text-left -outline-offset-2 focus-visible:outline-forest sm:px-6"
      >
        <span
          className={`grid size-7 shrink-0 place-items-center rounded-full ${isGot ? "bg-forest text-label" : "ring-2 ring-forest/35 ring-inset"}`}
        >
          {isGot ? <Icon name="tick" className="size-5" /> : null}
        </span>
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <span className={`block font-semibold ${isGot ? "text-forest/60 line-through" : isLeftOut ? "text-forest/60" : ""}`}>{name}</span>
          {details ? <span className="block text-sm text-forest/75">{details}</span> : null}
          {isLeftOut ? <span className="block text-sm font-semibold text-forest/75">Left out this time</span> : null}
          {isGot && gotBy ? <span className="block text-sm font-semibold text-forest">Got by {gotBy.replace(/^(You|Someone)\b/, (word) => word.toLowerCase())}</span> : null}
        </span>
        {price ? <span className="max-w-24 shrink-0 text-right text-sm font-semibold [overflow-wrap:anywhere]">{price}</span> : null}
        {picture ? <Picture key={picture} listID={listID} pictureID={picture} /> : null}
      </button>
      {isUndecided ? (
        <div className="px-4 pb-4 sm:px-6">
          <p className="text-sm">There are two in the trolleys now. Keep both?</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 sm:gap-3">
            <button type="button" className={SECOND_BUTTON} onClick={() => list.decide(id, true)}>
              Keep both
            </button>
            <button type="button" className={SECOND_BUTTON} onClick={() => list.decide(id, false)}>
              I’ll put mine back
            </button>
          </div>
        </div>
      ) : null}
    </li>
  );
}
