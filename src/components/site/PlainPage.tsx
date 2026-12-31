import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { LEGAL } from "@/content/site";

export const PLAIN_LINK =
  "font-semibold underline decoration-lime decoration-2 underline-offset-4 hover:decoration-forest focus-visible:outline-forest";

/** A light page for reading, such as the privacy policy. */
export function PlainPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return (
    // The rest of the site is dark, so the colour scheme is reset here.
    <div className="flex min-h-svh flex-col bg-mist text-forest [color-scheme:light]">
      <header className="bg-forest-deep">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="shrink-0">
            <Image src="/brand/grozara-logo-white.svg" alt="Grozara home" width={286} height={64} priority className="h-7 w-auto" />
          </Link>
          <Link href="/" className="text-sm font-semibold text-lime-bright hover:text-white">
            Back to the site
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pt-12 pb-24 sm:pt-16">
        <p className="text-xs font-bold tracking-[0.16em] text-forest/60 uppercase">{eyebrow}</p>
        <h1 className="mt-3 font-display text-[clamp(2.6rem,8vw,4.2rem)] leading-[0.95] tracking-[-0.03em] [overflow-wrap:anywhere]">{title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-forest/80">{intro}</p>
        {children}
      </main>

      <footer className="bg-forest-deep">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-6 text-xs text-mist/60">
          <p>{LEGAL.copyright}</p>
          <nav aria-label="Footer" className="flex gap-5 font-semibold text-mist/80">
            <Link href="/support" className="hover:text-lime-bright">
              Support
            </Link>
            <Link href="/privacy" className="hover:text-lime-bright">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
