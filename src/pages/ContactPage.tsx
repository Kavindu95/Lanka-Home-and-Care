import React from 'react';
import { Mail, MapPin, MessageCircle, Phone, Share2 } from 'lucide-react';
import {
  buildWhatsAppHref,
  BUSINESS_CONFIG,
  Language,
} from '../config/business';
import { DICTIONARIES } from '../i18n';
import { BookingForm } from '../components/BookingForm';

export function ContactPage({ lang }: { lang: Language }) {
  const dict = DICTIONARIES[lang];
  const cp = dict.contactPage;

  const whatsappHref = buildWhatsAppHref(
    lang === 'si'
      ? 'ආයුබෝවන් Lanka Home & Care, මාතර සේවාවන් පිළිබඳ විමසීමක් කිරීමට කැමතියි.'
      : 'Hello Lanka Home & Care, I would like to inquire about your services in Matara District.'
  );

  const configuredSocials = Object.entries(BUSINESS_CONFIG.contact.socials).filter(
    ([, url]) => Boolean(url)
  );

  return (
    <div>
      <section className="bg-[#174D36] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-semibold text-[#F5B928]">{dict.common.districtBadge}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {cp.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/90">{cp.subheading}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          {/* Contact Channels with configurable placeholders */}
          <div className="space-y-6 rounded-2xl border border-[#DCE3DD] bg-[#F5F3EE] p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#14261D]">{cp.channelsHeading}</h2>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#174D36]" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14261D]">{cp.phoneLabel}</div>
                  {BUSINESS_CONFIG.contact.phone ? (
                    <a
                      href={`tel:${BUSINESS_CONFIG.contact.phone}`}
                      className="text-[#174D36] hover:underline tabular-nums"
                    >
                      {BUSINESS_CONFIG.contact.phone}
                    </a>
                  ) : (
                    <span className="text-[#4E5E55]">{cp.pendingValue}</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#174D36]"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-semibold text-[#14261D]">{cp.whatsappLabel}</div>
                  {whatsappHref && BUSINESS_CONFIG.contact.whatsappNumber ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-2 rounded-lg bg-[#174D36] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3726]"
                    >
                      <span>{dict.common.whatsappInquiry}</span>
                      <span>({BUSINESS_CONFIG.contact.whatsappNumber})</span>
                    </a>
                  ) : (
                    <p className="mt-0.5 text-xs leading-relaxed text-[#4E5E55]">
                      {cp.whatsappPendingNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#174D36]" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14261D]">{cp.emailLabel}</div>
                  {BUSINESS_CONFIG.contact.email ? (
                    <a
                      href={`mailto:${BUSINESS_CONFIG.contact.email}`}
                      className="text-[#174D36] hover:underline"
                    >
                      {BUSINESS_CONFIG.contact.email}
                    </a>
                  ) : (
                    <span className="text-[#4E5E55]">{cp.pendingValue}</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#174D36]" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14261D]">{cp.locationLabel}</div>
                  <div className="text-[#4E5E55]">{BUSINESS_CONFIG.serviceArea[lang]}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Share2 className="mt-0.5 h-5 w-5 shrink-0 text-[#174D36]" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14261D]">{cp.socialsLabel}</div>
                  {configuredSocials.length > 0 ? (
                    <div className="mt-1 flex flex-wrap gap-3">
                      {configuredSocials.map(([network, url]) => (
                        <a
                          key={network}
                          href={url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="capitalize text-[#174D36] underline"
                        >
                          {network}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[#4E5E55]">{cp.pendingValue}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Guest Inquiry Form */}
          <div>
            <div className="mb-5">
              <h2 className="font-display text-2xl font-bold text-[#14261D]">
                {cp.quickInquiryHeading}
              </h2>
              <p className="mt-1 text-sm text-[#4E5E55]">{cp.quickInquiryText}</p>
            </div>
            <BookingForm lang={lang} compact />
          </div>
        </div>
      </section>
    </div>
  );
}
