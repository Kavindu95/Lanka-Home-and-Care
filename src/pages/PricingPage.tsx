import React from 'react';
import { Language } from '../config/business';
import { DICTIONARIES } from '../i18n';
import { PricingGrid } from '../components/PricingGrid';

export function PricingPage({ lang }: { lang: Language }) {
  const dict = DICTIONARIES[lang];

  return (
    <div>
      <section className="bg-[#174D36] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-semibold text-[#F5B928]">{dict.common.districtBadge}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {dict.pricingPage.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/90">
            {dict.pricingPage.subheading}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <PricingGrid lang={lang} />
      </section>
    </div>
  );
}
