"use client";

import { useSyncExternalStore } from "react";

import { listOf, onListChange } from "@/lib/live/storage";
import { JoinList } from "./JoinList";
import { SharedListPage } from "./SharedListPage";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SECRET = /^[A-Za-z0-9_-]{43}$/;

/**
 * What someone sees who opens an invite without the app. The link's secret comes after the #, which
 * a browser never sends anywhere. It goes from here into the body of two calls to Grozara's server
 * and into the link that opens the app, and must go nowhere else.
 */
export function InvitePage({ inviteID }: { inviteID: string }) {
  const id = inviteID.toLowerCase();
  // Null on the server, which can't know any of this.
  const secret = useSyncExternalStore(onListChange, () => location.hash.slice(1), () => null);
  const listID = useSyncExternalStore(onListChange, () => listOf(id), () => null);

  if (listID) return <SharedListPage key={listID} listID={listID} />;
  const isWhole = ID.test(id) && secret !== null && SECRET.test(secret);
  return <JoinList key={secret} inviteID={id} secret={isWhole ? secret : null} isReady={secret !== null} />;
}
