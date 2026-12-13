import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Language } from '../config/business';
import { formatLkr, PRICING_NOTICE, PRICING_PLANS, ServiceType } from '../config/pricing';
import { DICTIONARIES, getPagePath } from '../i18n';

interface PricingGridProps {
  lang: Language;
  filterService?: ServiceType | 'all';
  showNotice?: boolean;
}

export function PricingGrid({
  lang,
  filterService = 'all',
  showNotice = true,
}: PricingGridProps) {
  const dict = DICTIONARIES[lang];

  const propertyPlans = PRICING_PLANS.filter((p) => p.serviceType === 'property_watch');
  const physioPlans = PRICING_PLANS.filter((p) => p.serviceType === 'physiotherapy');

  const renderGroup = (title: string, plans: typeof PRICING_PLANS, tone: 'green' | 'amber') => (
    <div>
      <h3 className="font-display text-xl font-bold text-[#14261D] sm:text-2xl">{title}</h3>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const copy = plan[lang];
          const isFeatured = Boolean(plan.featured);
          const surfaceClass =
            tone === 'green'
              ? isFeatured
                ? 'border-[#174D36] bg-[#EEF5F0]'
                : 'border-[#DCE3DD] bg-white'
              : isFeatured
              ? 'border-[#D99B16] bg-[#FDF7EC]'
              : 'border-[#E6DFD1] bg-white';

          const checkColor = tone === 'green' ? 'text-[#174D36]' : 'text-[#C28308]';

          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-transform duration-200 hover:-translate-y-0.5 ${surfaceClass}`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h4 className="font-display text-lg font-bold text-[#14261D]">{copy.name}</h4>
                  {isFeatured && (
                    <span className="text-xs font-semibold text-[#174D36]">
                      {dict.pricingPage.popularLabel}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm font-medium text-[#4E5E55]">{copy.cadence}</p>

                <div className="mt-5 flex items-baseline gap-1.5 border-b border-[#E3E7E4] pb-5">
                  <span className="font-display text-3xl font-bold tracking-tight text-[#174D36] tabular-nums">
                    {formatLkr(plan.priceLkr)}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#4E5E55]">{copy.summary}</p>

                <ul className="mt-5 space-y-2.5 text-sm text-[#14261D]">
                  {copy.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${checkColor}`}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={`${getPagePath(lang, 'book')}?service=${plan.serviceType}&package=${plan.id}`}
                className={`mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                  isFeatured
                    ? 'bg-[#F5B928] text-[#14261D] hover:bg-[#E0A517]'
                    : 'border border-[#174D36] text-[#174D36] hover:bg-[#174D36] hover:text-white'
                }`}
              >
                <span>{dict.common.selectPlan}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      {(filterService === 'all' || filterService === 'property_watch') &&
        renderGroup(dict.pricingPage.propertySectionTitle, propertyPlans, 'green')}

      {(filterService === 'all' || filterService === 'physiotherapy') &&
        renderGroup(dict.pricingPage.physioSectionTitle, physioPlans, 'amber')}

      {showNotice && (
        <p className="rounded-xl border border-[#E4DEC9] bg-[#F5F3EE] px-5 py-3.5 text-center text-sm font-medium text-[#2A3F34]">
          {PRICING_NOTICE[lang]}
        </p>
      )}
    </div>
  );
}
