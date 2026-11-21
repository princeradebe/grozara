import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  PRIVACY_COMPANY,
  PRIVACY_CONTACT_EMAIL,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
  PRIVACY_SUMMARY,
  PRIVACY_UPDATED,
} from "@/content/privacy";
import { LEGAL } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy policy · Grozara",
  description: "What the Grozara iPhone app does with your information.",
  alternates: { canonical: "/privacy" },
};

const LINK = "font-semibold underline decoration-lime decoration-2 underline-offset-4 hover:decoration-forest focus-visible:outline-forest";

export default function PrivacyPage() {
  return (
    // A light page for long reading; the rest of the site is dark, so the colour scheme is reset here.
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
        <p className="text-xs font-bold tracking-[0.16em] text-forest/60 uppercase">Last updated {PRIVACY_UPDATED}</p>
        <h1 className="mt-3 font-display text-[clamp(2.6rem,8vw,4.2rem)] leading-[0.95] tracking-[-0.03em]">Privacy policy</h1>
        <p className="mt-6 text-lg leading-relaxed text-forest/80">{PRIVACY_INTRO}</p>

        <section aria-labelledby="short-version" className="mt-10 rounded-3xl bg-label p-6 ring-1 ring-forest/10 sm:p-8">
          <h2 id="short-version" className="font-display text-2xl tracking-[-0.01em]">
            The short version
          </h2>
          <ul className="mt-5 space-y-3.5">
            {PRIVACY_SUMMARY.map((line) => (
              <li key={line} className="flex gap-3 leading-relaxed">
                <span aria-hidden className="mt-[0.6em] size-2 shrink-0 rounded-full bg-lime" />
                {line}
              </li>
            ))}
          </ul>
        </section>

        {PRIVACY_SECTIONS.map((section) => (
          <section key={section.id} aria-labelledby={section.id} className="mt-12">
            <h2 id={section.id} className="font-display text-[1.7rem] leading-tight tracking-[-0.01em]">
              {section.title}
            </h2>
            {section.intro?.map((text) => (
              <p key={text} className="mt-4 leading-relaxed text-forest/85">
                {text}
              </p>
            ))}
            {section.points && (
              <ul className="mt-5 space-y-4">
                {section.points.map((point) => (
                  <li key={point.term ?? point.text} className="border-l-2 border-lime pl-4 leading-relaxed text-forest/85">
                    {point.term && <strong className="font-semibold text-forest">{point.term}: </strong>}
                    {point.text}
                  </li>
                ))}
              </ul>
            )}
            {section.outro?.map((text) => (
              <p key={text} className="mt-4 leading-relaxed text-forest/85">
                {text}
              </p>
            ))}
          </section>
        ))}

        <section aria-labelledby="contact" className="mt-12">
          <h2 id="contact" className="font-display text-[1.7rem] leading-tight tracking-[-0.01em]">
            Contact
          </h2>
          <p className="mt-4 leading-relaxed text-forest/85">Grozara is made by {PRIVACY_COMPANY} in South Africa.</p>
          {PRIVACY_CONTACT_EMAIL ? (
            <p className="mt-2 leading-relaxed text-forest/85">
              Email us at{" "}
              <a href={`mailto:${PRIVACY_CONTACT_EMAIL}`} className={LINK}>
                {PRIVACY_CONTACT_EMAIL}
              </a>
              .
            </p>
          ) : (
            // Shown only until PRIVACY_CONTACT_EMAIL is set; the page shouldn't be published like this.
            <p className="mt-3 rounded-xl border-2 border-dashed border-coral px-4 py-3 text-sm font-semibold">
              Contact email to be added before this page is published.
            </p>
          )}
        </section>
      </main>

      <footer className="bg-forest-deep">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-mist/60">
          <p>{LEGAL.copyright}</p>
          <Link href="/" className="font-semibold text-mist/80 hover:text-lime-bright">
            grozara.com
          </Link>
        </div>
      </footer>
    </div>
  );
}
