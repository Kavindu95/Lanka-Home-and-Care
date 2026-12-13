import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  HeartPulse,
  Home,
  Info,
  MapPin,
} from 'lucide-react';
import { Language } from '../config/business';
import { formatLkr, PRICING_NOTICE, PRICING_PLANS, ServiceType } from '../config/pricing';
import {
  ComputedTimeSlot,
  formatTime12h,
  getColomboTodayIso,
  PHYSIOTHERAPY_LOCATION_LABELS,
  PHYSIOTHERAPY_LOCATIONS,
  PhysioLocation,
  SRI_LANKA_TIMEZONE,
} from '../config/schedule';
import { DICTIONARIES, getPagePath } from '../i18n';

interface AvailabilityDateEntry {
  id: string;
  date: string;
  windowStart: string;
  windowEnd: string;
  slots: ComputedTimeSlot[];
  hasAvailableSlots: boolean;
}

interface AvailabilityResponse {
  mode: 'supabase' | 'demo';
  selectedLocation: PhysioLocation | null;
  dates: AvailabilityDateEntry[];
}

interface BookingFormProps {
  lang: Language;
  compact?: boolean;
}

function formatReadableDate(isoDate: string, lang: Language): {
  weekday: string;
  dayMonth: string;
} {
  const parsed = new Date(`${isoDate}T12:00:00+05:30`);
  const locale = lang === 'si' ? 'si-LK' : 'en-GB';
  return {
    weekday: parsed.toLocaleDateString(locale, {
      weekday: 'short',
      timeZone: SRI_LANKA_TIMEZONE,
    }),
    dayMonth: parsed.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      timeZone: SRI_LANKA_TIMEZONE,
    }),
  };
}

export function BookingForm({ lang, compact = false }: BookingFormProps) {
  const dict = DICTIONARIES[lang];
  const [searchParams] = useSearchParams();

  const initialService: ServiceType =
    searchParams.get('service') === 'physiotherapy' ? 'physiotherapy' : 'property_watch';
  const requestedPkg = searchParams.get('package') || '';

  const [serviceType, setServiceType] = useState<ServiceType>(initialService);
  const [selectedPackage, setSelectedPackage] = useState<string>(() => {
    const valid = PRICING_PLANS.find(
      (p) => p.id === requestedPkg && p.serviceType === initialService
    );
    if (valid) return valid.id;
    return initialService === 'physiotherapy' ? 'pt-single' : 'pw-standard';
  });

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(lang);
  const [locationText, setLocationText] = useState('');
  const [physioLocation, setPhysioLocation] = useState<PhysioLocation | ''>('');
  const [physioLandmark, setPhysioLandmark] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState<{
    mode: 'supabase' | 'demo';
    persistedToDatabase: boolean;
    referenceId: string;
    whatsappConfigured: boolean;
    whatsappSent: boolean;
  } | null>(null);

  // Sync URL parameters when user clicks "Select Plan"
  useEffect(() => {
    const paramService = searchParams.get('service');
    const paramPkg = searchParams.get('package');
    if (paramService === 'property_watch' || paramService === 'physiotherapy') {
      setServiceType(paramService);
      const validPkg = PRICING_PLANS.find(
        (p) => p.id === paramPkg && p.serviceType === paramService
      );
      setSelectedPackage(
        validPkg ? validPkg.id : paramService === 'physiotherapy' ? 'pt-single' : 'pw-standard'
      );
      setSelectedTimeSlot('');
    }
  }, [searchParams]);

  // Keep package valid when switching service tabs
  const handleServiceChange = (nextService: ServiceType) => {
    setServiceType(nextService);
    const defaultPkg = nextService === 'physiotherapy' ? 'pt-single' : 'pw-standard';
    setSelectedPackage(defaultPkg);
    setPreferredDate('');
    setSelectedTimeSlot('');
    setFieldErrors({});
    setSubmitError(null);
  };

  // Load physiotherapy availability scoped to the selected service location
  const fetchAvailability = async (locOverride?: PhysioLocation | '') => {
    const activeLoc = locOverride !== undefined ? locOverride : physioLocation;
    setLoadingAvailability(true);
    setAvailabilityError(null);
    try {
      const query =
        serviceType === 'physiotherapy' && activeLoc
          ? `?location=${encodeURIComponent(activeLoc)}`
          : '';
      const res = await fetch(`/api/availability${query}`);
      if (!res.ok) {
        throw new Error('Failed to load availability');
      }
      const data = (await res.json()) as AvailabilityResponse;
      setAvailability(data);
      if (serviceType === 'physiotherapy' && activeLoc && data.dates.length > 0) {
        const firstOpen = data.dates.find((d) => d.hasAvailableSlots) ?? data.dates[0];
        setPreferredDate((prev) =>
          data.dates.some((d) => d.date === prev) ? prev : firstOpen.date
        );
      } else if (serviceType === 'physiotherapy') {
        setPreferredDate('');
        setSelectedTimeSlot('');
      }
    } catch {
      setAvailabilityError(dict.booking.errorGeneric);
    } finally {
      setLoadingAvailability(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceType, physioLocation]);

  const servicePlans = useMemo(
    () => PRICING_PLANS.filter((p) => p.serviceType === serviceType),
    [serviceType]
  );

  const selectedDateEntry = useMemo(
    () => availability?.dates.find((d) => d.date === preferredDate) ?? null,
    [availability, preferredDate]
  );

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      errors.customer_name = dict.booking.validation.nameRequired;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 16) {
      errors.phone = dict.booking.validation.phoneInvalid;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = dict.booking.validation.emailInvalid;
    }
    if (!selectedPackage) {
      errors.package = dict.booking.validation.packageRequired;
    }
    if (serviceType === 'property_watch') {
      if (locationText.trim().length < 2) {
        errors.location = dict.booking.validation.locationRequired;
      }
    } else if (!physioLocation) {
      errors.physio_location = dict.booking.validation.physioLocationRequired;
    }
    if (!preferredDate) {
      errors.preferred_date = dict.booking.validation.dateRequired;
    }
    if (serviceType === 'physiotherapy' && !selectedTimeSlot) {
      errors.preferred_time = dict.booking.validation.slotRequired;
    }
    if (!consentAccepted) {
      errors.consent_accepted = dict.booking.validation.consentRequired;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);

    if (!validateForm()) return;

    const combinedPhysioMessage =
      serviceType === 'physiotherapy' && physioLandmark.trim()
        ? [
            `Address landmark: ${physioLandmark.trim()}`,
            message.trim(),
          ]
            .filter(Boolean)
            .join('\n')
        : message.trim();

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
          language: preferredLanguage,
          service_type: serviceType,
          package: selectedPackage,
          location:
            serviceType === 'physiotherapy' ? physioLocation : locationText.trim(),
          preferred_date: preferredDate,
          preferred_time: serviceType === 'physiotherapy' ? selectedTimeSlot : null,
          message: combinedPhysioMessage || null,
          consent_accepted: consentAccepted,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data?.error === 'DUPLICATE_SUBMISSION') {
          setSubmitError(
            lang === 'si'
              ? 'මෙම දුරකථන අංකය සහ දිනය සඳහා දැනටමත් ඉල්ලීමක් යොමු කර ඇත.'
              : 'An active booking inquiry with this phone number and date has already been submitted.'
          );
        } else if (data?.error === 'SLOT_UNAVAILABLE') {
          setSubmitError(
            lang === 'si'
              ? 'තෝරාගත් වේලාව හෝ දිනය මෙම ස්ථානය සඳහා ලබාගත නොහැක. කරුණාකර වෙනත් විවෘත වේලාවක් තෝරන්න.'
              : 'This date or time slot is unavailable for the selected location. Please choose another available slot.'
          );
          await fetchAvailability();
        } else {
          setSubmitError(data?.message || dict.booking.errorGeneric);
        }
        return;
      }

      setSuccessResult({
        mode: data.mode,
        persistedToDatabase: Boolean(data.persistedToDatabase),
        referenceId: data.referenceId,
        whatsappConfigured: Boolean(data.whatsappNotification?.configured),
        whatsappSent: Boolean(data.whatsappNotification?.sent),
      });

      if (serviceType === 'physiotherapy') {
        await fetchAvailability();
      }
    } catch {
      setSubmitError(dict.booking.errorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForAnother = () => {
    setSuccessResult(null);
    setCustomerName('');
    setPhone('');
    setEmail('');
    setLocationText('');
    setPhysioLandmark('');
    setSelectedTimeSlot('');
    setMessage('');
    setConsentAccepted(false);
    setFieldErrors({});
    setSubmitError(null);
  };

  if (successResult) {
    return (
      <div className="rounded-2xl border border-[#C6DBC9] bg-[#EEF5F0] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-[#174D36]" aria-hidden="true" />
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-bold text-[#14261D]">
              {successResult.mode === 'demo'
                ? dict.booking.success.demoTitle
                : dict.booking.success.title}
            </h3>
            <p className="text-sm font-semibold text-[#174D36] tabular-nums">
              {dict.booking.success.referenceLabel}: {successResult.referenceId}
            </p>
            <p className="text-sm leading-relaxed text-[#2A3F34]">
              {dict.booking.success.pendingNotice}
            </p>
            <div className="rounded-xl border border-[#D4DDD6] bg-white p-4 text-xs leading-relaxed text-[#4E5E55] space-y-1.5">
              <p>
                {successResult.persistedToDatabase
                  ? dict.booking.success.supabaseStoredNote
                  : dict.booking.success.demoModeNote}
              </p>
              {!successResult.whatsappSent && (
                <p>{dict.booking.success.whatsappNotConfiguredNote}</p>
              )}
            </div>
            <button
              type="button"
              onClick={resetForAnother}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[#174D36] px-5 text-sm font-semibold text-white hover:bg-[#0F3726] transition-colors"
            >
              {dict.booking.success.newInquiryButton}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`rounded-2xl border border-[#DCE3DD] bg-white ${
        compact ? 'p-5 sm:p-7' : 'p-6 sm:p-8'
      }`}
    >
      {/* Clear disclosure when running in Local Demo Mode */}
      {availability?.mode === 'demo' && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#E5D7B3] bg-[#FDF7EC] p-4 text-xs sm:text-sm text-[#5C4409]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B87D0A]" aria-hidden="true" />
          <p>{dict.common.demoModeBanner}</p>
        </div>
      )}

      {/* No login notice */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#E8ECE9] pb-4 text-xs text-[#4E5E55]">
        <span className="font-medium text-[#174D36]">{dict.booking.noLoginNote}</span>
        <span>{PRICING_NOTICE[lang]}</span>
      </div>

      {/* Step 1: Service Type Segmented Control */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[#14261D]">
          {dict.booking.serviceLabel}
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleServiceChange('property_watch')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              serviceType === 'property_watch'
                ? 'border-[#174D36] bg-[#EEF5F0] text-[#174D36]'
                : 'border-[#DCE3DD] bg-white text-[#2A3F34] hover:bg-[#F5F3EE]'
            }`}
          >
            <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <div className="font-display text-sm font-bold">{dict.propertyWatch.title}</div>
              <div className="text-xs text-[#4E5E55]">{dict.propertyWatch.durationValue}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleServiceChange('physiotherapy')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              serviceType === 'physiotherapy'
                ? 'border-[#C28308] bg-[#FDF7EC] text-[#14261D]'
                : 'border-[#DCE3DD] bg-white text-[#2A3F34] hover:bg-[#F5F3EE]'
            }`}
          >
            <HeartPulse className="h-5 w-5 shrink-0 text-[#C28308]" aria-hidden="true" />
            <div>
              <div className="font-display text-sm font-bold">{dict.physiotherapy.title}</div>
              <div className="text-xs text-[#4E5E55]">{dict.physiotherapy.durationValue}</div>
            </div>
          </button>
        </div>
      </div>

      {/* Step 2: Package Selection */}
      <div className="mt-6 space-y-2">
        <label className="block text-sm font-semibold text-[#14261D]">
          {dict.booking.packageLabel}
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          {servicePlans.map((plan) => {
            const copy = plan[lang];
            const active = selectedPackage === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPackage(plan.id)}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-[#174D36] bg-[#EEF5F0]'
                    : 'border-[#DCE3DD] bg-white hover:bg-[#F5F3EE]'
                }`}
              >
                <div className="font-display text-sm font-bold text-[#14261D]">{copy.name}</div>
                <div className="mt-0.5 text-xs text-[#4E5E55]">{copy.cadence}</div>
                <div className="mt-2 font-display text-base font-bold text-[#174D36] tabular-nums">
                  {formatLkr(plan.priceLkr)}
                </div>
              </button>
            );
          })}
        </div>
        {fieldErrors.package && (
          <p className="text-xs font-medium text-red-700">{fieldErrors.package}</p>
        )}
      </div>

      {/* Step 3: Conditional Date & Time Picker */}
      {serviceType === 'property_watch' ? (
        <div className="mt-6">
          <label
            htmlFor="pw-preferred-date"
            className="block text-sm font-semibold text-[#14261D]"
          >
            {dict.booking.preferredDateLabel} <span className="text-red-700">*</span>
          </label>
          <input
            id="pw-preferred-date"
            type="date"
            min={getColomboTodayIso()}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-[#CFD8D1] bg-white px-3.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
          />
          {fieldErrors.preferred_date && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.preferred_date}</p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4 rounded-xl border border-[#EFE2C2] bg-[#FDF7EC] p-4 sm:p-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-sm font-bold text-[#14261D] flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#B87D0A]" aria-hidden="true" />
                <span>{dict.booking.physioLocationLabel}</span>
              </h4>
              <span className="text-xs font-semibold text-[#7A5103]">
                {dict.booking.physioDurationBadge}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#5C4409]">
              {dict.booking.physioSchedulePolicyNote}
            </p>
          </div>

          {/* Step 3a: Physiotherapy Service Location Selector */}
          <div>
            <label htmlFor="physio-location-select" className="sr-only">
              {dict.booking.physioLocationLabel}
            </label>
            <select
              id="physio-location-select"
              value={physioLocation}
              onChange={(e) => {
                const nextLoc = e.target.value as PhysioLocation | '';
                setPhysioLocation(nextLoc);
                setPreferredDate('');
                setSelectedTimeSlot('');
                setFieldErrors((prev) => ({
                  ...prev,
                  physio_location: '',
                  preferred_date: '',
                  preferred_time: '',
                }));
              }}
              className="h-11 w-full rounded-lg border border-[#DEC998] bg-white px-3.5 text-sm font-medium text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
            >
              <option value="">{dict.booking.physioLocationPlaceholder}</option>
              {PHYSIOTHERAPY_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {PHYSIOTHERAPY_LOCATION_LABELS[loc][lang]}
                </option>
              ))}
            </select>
            {fieldErrors.physio_location && (
              <p className="mt-1 text-xs font-medium text-red-700">
                {fieldErrors.physio_location}
              </p>
            )}
          </div>

          {!physioLocation ? (
            <p className="rounded-lg border border-[#EFE2C2] bg-white/80 px-3.5 py-3 text-xs font-medium text-[#5C4409]">
              {dict.booking.physioSelectLocationFirst}
            </p>
          ) : loadingAvailability ? (
            <p className="text-sm text-[#4E5E55]">{dict.booking.loadingAvailability}</p>
          ) : availabilityError ? (
            <p className="text-sm text-red-700">{availabilityError}</p>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#14261D] pt-1">
                <Calendar className="h-4 w-4 text-[#B87D0A]" aria-hidden="true" />
                <span>{dict.booking.physioDateHeading}</span>
              </div>

              {/* Available Working Dates for Selected Location */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(availability?.dates ?? []).map((dateObj) => {
                  const readable = formatReadableDate(dateObj.date, lang);
                  const isSelected = preferredDate === dateObj.date;
                  const openCount = dateObj.slots.filter((s) => s.available).length;
                  return (
                    <button
                      key={dateObj.id}
                      type="button"
                      onClick={() => {
                        setPreferredDate(dateObj.date);
                        setSelectedTimeSlot('');
                      }}
                      className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#174D36] bg-[#174D36] text-white'
                          : 'border-[#E6D6AF] bg-white text-[#14261D] hover:border-[#C28308]'
                      }`}
                    >
                      <div className="text-xs font-medium opacity-80">{readable.weekday}</div>
                      <div className="font-display text-sm font-bold tabular-nums">
                        {readable.dayMonth}
                      </div>
                      <div className="mt-1 text-[11px] opacity-85 tabular-nums">
                        {formatTime12h(dateObj.windowStart)}–{formatTime12h(dateObj.windowEnd)} ·{' '}
                        {openCount} {lang === 'si' ? 'විවෘතයි' : 'open'}
                      </div>
                    </button>
                  );
                })}
              </div>
              {fieldErrors.preferred_date && (
                <p className="text-xs font-medium text-red-700">{fieldErrors.preferred_date}</p>
              )}

              {/* 60-minute Time Slots for Selected Date */}
              {selectedDateEntry && (
                <div className="pt-2">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#14261D]">
                    <Clock className="h-4 w-4 text-[#174D36]" aria-hidden="true" />
                    <span>{dict.booking.physioTimeSlotsHeading}</span>
                  </div>

                  {selectedDateEntry.slots.length === 0 ? (
                    <p className="text-sm text-[#5C4409]">{dict.booking.noSlotsForDate}</p>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {selectedDateEntry.slots.map((slot) => {
                        const isChosen = selectedTimeSlot === slot.startTime;
                        const statusText = slot.available
                          ? dict.booking.slotAvailable
                          : slot.reason === 'confirmed'
                          ? dict.booking.slotConfirmed
                          : slot.reason === 'reserved'
                          ? dict.booking.slotReserved
                          : dict.booking.slotUnavailable;

                        return (
                          <button
                            key={slot.startTime}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setSelectedTimeSlot(slot.startTime)}
                            className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                              !slot.available
                                ? 'cursor-not-allowed border-[#E4DFD2] bg-[#F1EEE6] text-[#8A8578] opacity-75'
                                : isChosen
                                ? 'border-[#174D36] bg-[#174D36] text-white'
                                : 'border-[#D4DDD6] bg-white text-[#14261D] hover:border-[#174D36]'
                            }`}
                          >
                            <div className="font-display text-sm font-semibold tabular-nums">
                              {slot.label}
                            </div>
                            <div className="mt-0.5 text-[11px] font-medium">
                              {statusText}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {fieldErrors.preferred_time && (
                    <p className="mt-1.5 text-xs font-medium text-red-700">
                      {fieldErrors.preferred_time}
                    </p>
                  )}

                  <p className="mt-3 text-xs font-medium text-[#5C4409]">
                    {dict.booking.physioPendingConfirmationNote}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Step 4: Customer Details */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="guest-name" className="block text-sm font-semibold text-[#14261D]">
            {dict.booking.nameLabel} <span className="text-red-700">*</span>
          </label>
          <input
            id="guest-name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={dict.booking.namePlaceholder}
            className="mt-1.5 h-11 w-full rounded-lg border border-[#CFD8D1] px-3.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
          />
          {fieldErrors.customer_name && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.customer_name}</p>
          )}
        </div>

        <div>
          <label htmlFor="guest-phone" className="block text-sm font-semibold text-[#14261D]">
            {dict.booking.phoneLabel} <span className="text-red-700">*</span>
          </label>
          <input
            id="guest-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={dict.booking.phonePlaceholder}
            className="mt-1.5 h-11 w-full rounded-lg border border-[#CFD8D1] px-3.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="guest-email" className="block text-sm font-semibold text-[#14261D]">
            {dict.booking.emailLabel}{' '}
            <span className="font-normal text-[#4E5E55]">{dict.booking.emailOptional}</span>
          </label>
          <input
            id="guest-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.booking.emailPlaceholder}
            className="mt-1.5 h-11 w-full rounded-lg border border-[#CFD8D1] px-3.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="guest-lang" className="block text-sm font-semibold text-[#14261D]">
            {dict.booking.preferredLangLabel}
          </label>
          <select
            id="guest-lang"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value === 'si' ? 'si' : 'en')}
            className="mt-1.5 h-11 w-full rounded-lg border border-[#CFD8D1] bg-white px-3.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
          >
            <option value="en">English</option>
            <option value="si">සිංහල (Sinhala)</option>
          </select>
        </div>
      </div>

      {serviceType === 'property_watch' ? (
        <div className="mt-4">
          <label htmlFor="guest-location" className="block text-sm font-semibold text-[#14261D]">
            {dict.booking.locationLabel} <span className="text-red-700">*</span>
          </label>
          <input
            id="guest-location"
            type="text"
            value={locationText}
            onChange={(e) => setLocationText(e.target.value)}
            placeholder={dict.booking.locationPlaceholder}
            className="mt-1.5 h-11 w-full rounded-lg border border-[#CFD8D1] px-3.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
          />
          {fieldErrors.location && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.location}</p>
          )}
        </div>
      ) : (
        <div className="mt-4">
          <label htmlFor="guest-physio-landmark" className="block text-sm font-semibold text-[#14261D]">
            {dict.booking.physioAddressNotesLabel}
          </label>
          <input
            id="guest-physio-landmark"
            type="text"
            value={physioLandmark}
            onChange={(e) => setPhysioLandmark(e.target.value)}
            placeholder={dict.booking.physioAddressNotesPlaceholder}
            className="mt-1.5 h-11 w-full rounded-lg border border-[#CFD8D1] px-3.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
          />
        </div>
      )}

      <div className="mt-4">
        <label htmlFor="guest-message" className="block text-sm font-semibold text-[#14261D]">
          {dict.booking.messageLabel}
        </label>
        <textarea
          id="guest-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            serviceType === 'property_watch'
              ? dict.booking.messagePlaceholderProperty
              : dict.booking.messagePlaceholderPhysio
          }
          className="mt-1.5 w-full rounded-lg border border-[#CFD8D1] px-3.5 py-2.5 text-sm text-[#14261D] focus:border-[#174D36] focus:outline-none focus:ring-2 focus:ring-[#174D36]/20"
        />
      </div>

      {/* Consent */}
      <div className="mt-5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#CFD8D1] text-[#174D36] focus:ring-[#174D36]"
          />
          <span className="text-xs leading-relaxed text-[#4E5E55]">
            {dict.booking.consentText}{' '}
            <Link to={getPagePath(lang, 'privacy')} className="underline text-[#174D36]">
              {dict.legal.privacyHeading}
            </Link>{' '}
            ·{' '}
            <Link to={getPagePath(lang, 'terms')} className="underline text-[#174D36]">
              {dict.legal.termsHeading}
            </Link>
          </span>
        </label>
        {fieldErrors.consent_accepted && (
          <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.consent_accepted}</p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="mt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-lg bg-[#F5B928] px-7 text-sm font-bold text-[#14261D] hover:bg-[#E0A517] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isSubmitting ? dict.booking.submittingButton : dict.booking.submitButton}
        </button>
      </div>
    </form>
  );
}
