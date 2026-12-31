"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { picture } from "@/lib/live/server";

// The app sends a photo after the item it belongs to, so it may not be there yet.
const WAITS = [2_000, 5_000, 15_000];
const LONGEST_WAIT = 60_000;

/**
 * A sticker's photo, fetched once it is nearly on screen, to save data. Older iPhones send HEIC,
 * which most browsers can't show, so a photo that doesn't work leaves no broken picture behind.
 */
export function Picture({ listID, pictureID }: { listID: string; pictureID: string }) {
  const place = useRef<HTMLSpanElement>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [isMissing, setIsMissing] = useState(false);

  useEffect(() => {
    let made: string | null = null;
    let isCurrent = true;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ask = async () => {
      timer = undefined;
      try {
        const blob = await picture(listID, pictureID);
        if (!isCurrent) return;
        if (blob) setAddress((made = URL.createObjectURL(blob)));
        setIsMissing(!blob);
      } catch {
        if (!isCurrent) return;
        if (tries === WAITS.length) setIsMissing(true);
        timer = setTimeout(ask, WAITS[tries] ?? LONGEST_WAIT);
        tries = Math.min(tries + 1, WAITS.length);
      }
    };
    const hurry = () => {
      if (timer === undefined) return;
      clearTimeout(timer);
      void ask();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void ask();
      },
      { rootMargin: "200px" },
    );
    if (place.current) observer.observe(place.current);
    window.addEventListener("online", hurry);
    return () => {
      isCurrent = false;
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener("online", hurry);
      if (made) URL.revokeObjectURL(made);
    };
  }, [listID, pictureID]);

  if (isMissing) return <span className="w-14 shrink-0 text-center text-xs text-forest/70">Photo can’t show here</span>;
  return (
    <span ref={place} className="block size-14 shrink-0">
      {address ? (
        <Image src={address} alt="" width={56} height={56} unoptimized className="size-14 object-contain" onError={() => setIsMissing(true)} />
      ) : null}
    </span>
  );
}
