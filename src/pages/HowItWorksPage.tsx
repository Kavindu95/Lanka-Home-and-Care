import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Language } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';

export function HowItWorksPage({ lang }: { lang: Language }) {
  const dict = DICTIONARIES[lang];
  const hw = dict.howItWorksPage;

  return (
    <div>
      <section className="bg-[#174D36] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-semibold text-[#F5B928]">{dict.common.districtBadge}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {hw.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/90">{hw.subheading}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {hw.steps.map((step) => (
            <div key={step.stepNumber} className="rounded-2xl border border-[#DCE3DD] bg-[#F5F3EE] p-6">
              <div className="font-display text-sm font-bold text-[#174D36] tabular-nums">
                {step.stepNumber}
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-[#14261D]">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4E5E55]">{step.description}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold text-[#14261D]">
          {hw.serviceSpecificHeading}
        </h2>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#D4E2D8] bg-[#EEF5F0] p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-[#174D36]">{hw.propertyFlowTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#14261D]">
              {hw.propertyFlowSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#174D36]" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#EFE2C2] bg-[#FDF7EC] p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-[#14261D]">{hw.physioFlowTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#14261D]">
              {hw.physioFlowSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B87D0A]" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to={getPagePath(lang, 'book')}
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#F5B928] px-7 text-sm font-bold text-[#14261D] hover:bg-[#E0A517] transition-colors whitespace-nowrap"
          >
            <span>{dict.common.bookService}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
