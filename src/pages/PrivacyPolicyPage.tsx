import React from 'react';
import { Language } from '../config/business';
import { DICTIONARIES } from '../i18n';

export function PrivacyPolicyPage({ lang }: { lang: Language }) {
  const dict = DICTIONARIES[lang];
  const legal = dict.legal;

  return (
    <div>
      <section className="bg-[#174D36] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-semibold text-[#F5B928]">{legal.privacyUpdated}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {legal.privacyHeading}
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-[900px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="space-y-8">
          {legal.privacySections.map((sec) => (
            <article key={sec.title} className="space-y-2.5 border-b border-[#E3E7E4] pb-6 last:border-b-0">
              <h2 className="font-display text-xl font-bold text-[#14261D]">{sec.title}</h2>
              {sec.paragraphs.map((p) => (
                <p key={p} className="text-base leading-relaxed text-[#4E5E55]">
                  {p}
                </p>
              ))}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
