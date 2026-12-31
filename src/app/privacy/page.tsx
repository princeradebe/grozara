import type { Metadata } from "next";

import { PLAIN_LINK, PlainPage } from "@/components/site/PlainPage";
import {
  PRIVACY_COMPANY,
  PRIVACY_CONTACT_EMAIL,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
  PRIVACY_SUMMARY,
  PRIVACY_UPDATED,
} from "@/content/privacy";

export const metadata: Metadata = {
  title: "Privacy policy · Grozara",
  description: "What the Grozara iPhone app does with your information.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <PlainPage eyebrow={`Last updated ${PRIVACY_UPDATED}`} title="Privacy policy" intro={PRIVACY_INTRO}>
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
        <p className="mt-2 leading-relaxed text-forest/85">
          Email us at{" "}
          <a href={`mailto:${PRIVACY_CONTACT_EMAIL}`} className={PLAIN_LINK}>
            {PRIVACY_CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </PlainPage>
  );
}
