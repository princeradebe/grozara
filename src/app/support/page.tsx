import type { Metadata } from "next";
import Link from "next/link";

import { PLAIN_LINK, PlainPage } from "@/components/site/PlainPage";
import { SUPPORT_EMAIL, SUPPORT_INTRO, SUPPORT_SECTIONS } from "@/content/support";

export const metadata: Metadata = {
  title: "Support · Grozara",
  description: "Help with the Grozara iPhone app, and how to reach us.",
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  return (
    <PlainPage eyebrow="Help and contact" title="Support" intro={SUPPORT_INTRO}>
      <section aria-labelledby="email" className="mt-10 rounded-3xl bg-label p-6 ring-1 ring-forest/10 sm:p-8">
        <h2 id="email" className="font-display text-2xl tracking-[-0.01em]">
          Email us
        </h2>
        <p className="mt-4 text-lg">
          <a href={`mailto:${SUPPORT_EMAIL}`} className={PLAIN_LINK}>
            {SUPPORT_EMAIL}
          </a>
        </p>
        <p className="mt-3 leading-relaxed text-forest/85">
          Tell us what happened, which iPhone you have and the version of Grozara, which is at the bottom of Account. Please don&apos;t send
          card numbers or passwords.
        </p>
      </section>

      {SUPPORT_SECTIONS.map((section) => (
        <section key={section.id} aria-labelledby={section.id} className="mt-12">
          <h2 id={section.id} className="font-display text-[1.7rem] leading-tight tracking-[-0.01em]">
            {section.title}
          </h2>
          <dl className="mt-5 space-y-6">
            {section.questions.map(({ q, a }) => (
              <div key={q} className="border-l-2 border-lime pl-4 leading-relaxed">
                <dt className="font-semibold">{q}</dt>
                <dd className="mt-1 text-forest/85">{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <p className="mt-12 leading-relaxed text-forest/85">
        To see what Grozara does with your information, read the{" "}
        <Link href="/privacy" className={PLAIN_LINK}>
          privacy policy
        </Link>
        .
      </p>
    </PlainPage>
  );
}
