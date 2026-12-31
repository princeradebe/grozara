"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { picture } from "@/lib/live/server";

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
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void picture(listID, pictureID)
          .catch(() => null)
          .then((blob) => {
            if (!isCurrent) return;
            if (!blob) return setIsMissing(true);
            made = URL.createObjectURL(blob);
            setAddress(made);
          });
      },
      { rootMargin: "200px" },
    );
    if (place.current) observer.observe(place.current);
    return () => {
      isCurrent = false;
      observer.disconnect();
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
