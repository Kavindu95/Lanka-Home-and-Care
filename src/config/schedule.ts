export const SRI_LANKA_TIMEZONE = 'Asia/Colombo';

export const PHYSIOTHERAPY_LOCATIONS = [
  'Homagama',
  'Kottawa',
  'Matara',
  'Beliatta',
  'Tangalle',
  'Dikwella',
  'Hakmana',
  'Weligama',
] as const;

export type PhysioLocation = (typeof PHYSIOTHERAPY_LOCATIONS)[number];

export const PHYSIOTHERAPY_LOCATION_LABELS: Record<
  PhysioLocation,
  { en: string; si: string }
> = {
  Homagama: { en: 'Homagama', si: 'හෝමාගම' },
  Kottawa: { en: 'Kottawa', si: 'කොට්ටාව' },
  Matara: { en: 'Matara', si: 'මාතර' },
  Beliatta: { en: 'Beliatta', si: 'බෙලිඅත්ත' },
  Tangalle: { en: 'Tangalle', si: 'තංගල්ල' },
  Dikwella: { en: 'Dikwella', si: 'දික්වැල්ල' },
  Hakmana: { en: 'Hakmana', si: 'හක්මණ' },
  Weligama: { en: 'Weligama', si: 'වැලිගම' },
};

export interface DayWindowRule {
  locations: readonly PhysioLocation[];
  startTime: string; // HH:MM (24h, Asia/Colombo)
  endTime: string; // HH:MM (24h, Asia/Colombo)
}

export const PHYSIOTHERAPY_WEEKLY_RULES: {
  weekdayMonToFri: DayWindowRule;
  saturday: DayWindowRule;
  sunday: DayWindowRule;
} = {
  weekdayMonToFri: {
    locations: ['Homagama', 'Kottawa'],
    startTime: '18:00',
    endTime: '20:00',
  },
  saturday: {
    locations: ['Matara', 'Beliatta', 'Tangalle', 'Dikwella'],
    startTime: '18:00',
    endTime: '22:00',
  },
  sunday: {
    locations: ['Matara', 'Beliatta', 'Tangalle', 'Dikwella', 'Hakmana', 'Weligama'],
    startTime: '09:00',
    endTime: '16:00',
  },
};

export interface SchedulePolicyConfig {
  timezone: string;
  sessionDurationMinutes: number;
  lookaheadDays: number;
}

export const PHYSIOTHERAPY_SCHEDULE_POLICY: SchedulePolicyConfig = {
  timezone: SRI_LANKA_TIMEZONE,
  sessionDurationMinutes: 60,
  lookaheadDays: 28,
};

export interface AvailabilityWindow {
  id: string;
  available_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM (24h)
  end_time: string; // HH:MM (24h)
  is_available: boolean;
}

export interface BookedInterval {
  appointment_date: string;
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface ComputedTimeSlot {
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  label: string; // e.g., "6:00 PM – 7:00 PM"
  available: boolean;
  reason?: 'confirmed' | 'reserved' | 'past_time' | 'window_closed';
}

export function isValidPhysioLocation(value: string): value is PhysioLocation {
  return (PHYSIOTHERAPY_LOCATIONS as readonly string[]).includes(value);
}

export function normalizePhysioLocation(raw: string): PhysioLocation | null {
  const trimmed = raw.trim().toLowerCase();
  const match = PHYSIOTHERAPY_LOCATIONS.find((loc) => loc.toLowerCase() === trimmed);
  return match ?? null;
}

export function getColomboTodayIso(referenceDate: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SRI_LANKA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(referenceDate);
}

export function getColomboNowMinutes(referenceDate: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: SRI_LANKA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(referenceDate);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  return hour * 60 + minute;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  return utc.toISOString().slice(0, 10);
}

/**
 * Returns 0 (Sun) .. 6 (Sat) for YYYY-MM-DD in Asia/Colombo.
 */
export function getColomboDayOfWeek(isoDate: string): number {
  const shortDay = new Intl.DateTimeFormat('en-US', {
    timeZone: SRI_LANKA_TIMEZONE,
    weekday: 'short',
  }).format(new Date(`${isoDate}T12:00:00+05:30`));

  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[shortDay] ?? 0;
}

export function getScheduleWindowForLocationAndDate(
  location: PhysioLocation,
  isoDate: string
): { startTime: string; endTime: string } | null {
  const day = getColomboDayOfWeek(isoDate);

  if (day >= 1 && day <= 5) {
    if (PHYSIOTHERAPY_WEEKLY_RULES.weekdayMonToFri.locations.includes(location)) {
      return {
        startTime: PHYSIOTHERAPY_WEEKLY_RULES.weekdayMonToFri.startTime,
        endTime: PHYSIOTHERAPY_WEEKLY_RULES.weekdayMonToFri.endTime,
      };
    }
    return null;
  }

  if (day === 6) {
    if (PHYSIOTHERAPY_WEEKLY_RULES.saturday.locations.includes(location)) {
      return {
        startTime: PHYSIOTHERAPY_WEEKLY_RULES.saturday.startTime,
        endTime: PHYSIOTHERAPY_WEEKLY_RULES.saturday.endTime,
      };
    }
    return null;
  }

  if (day === 0) {
    if (PHYSIOTHERAPY_WEEKLY_RULES.sunday.locations.includes(location)) {
      return {
        startTime: PHYSIOTHERAPY_WEEKLY_RULES.sunday.startTime,
        endTime: PHYSIOTHERAPY_WEEKLY_RULES.sunday.endTime,
      };
    }
    return null;
  }

  return null;
}

export function buildLocationAvailabilityWindows(
  location: PhysioLocation,
  startIsoDate: string = getColomboTodayIso(),
  lookaheadDays: number = PHYSIOTHERAPY_SCHEDULE_POLICY.lookaheadDays
): AvailabilityWindow[] {
  const windows: AvailabilityWindow[] = [];

  for (let offset = 0; offset <= lookaheadDays; offset++) {
    const dateIso = addDaysIso(startIsoDate, offset);
    const ruleWindow = getScheduleWindowForLocationAndDate(location, dateIso);
    if (ruleWindow) {
      windows.push({
        id: `loc-${location.toLowerCase()}-${dateIso}`,
        available_date: dateIso,
        start_time: ruleWindow.startTime,
        end_time: ruleWindow.endTime,
        is_available: true,
      });
    }
  }

  return windows;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.slice(0, 5).split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, m] = hhmm.slice(0, 5).split(':').map(Number);
  const period = hRaw >= 12 ? 'PM' : 'AM';
  const h = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Generates consecutive 60-minute physiotherapy slots inside the active working window,
 * checking overlaps against active (pending or confirmed) bookings and Asia/Colombo current time.
 */
export function computeSlotsForWindow(
  windowItem: AvailabilityWindow,
  existingBookings: BookedInterval[],
  policy: SchedulePolicyConfig = PHYSIOTHERAPY_SCHEDULE_POLICY,
  referenceDate: Date = new Date()
): ComputedTimeSlot[] {
  if (!windowItem.is_available) {
    return [];
  }

  const windowStart = timeToMinutes(windowItem.start_time);
  const windowEnd = timeToMinutes(windowItem.end_time);
  const duration = policy.sessionDurationMinutes;
  const colomboToday = getColomboTodayIso(referenceDate);
  const colomboNowMinutes = getColomboNowMinutes(referenceDate);

  const activeBookings = existingBookings.filter(
    (b) => b.appointment_date === windowItem.available_date && b.status !== 'cancelled'
  );

  const slots: ComputedTimeSlot[] = [];

  for (let cursor = windowStart; cursor + duration <= windowEnd; cursor += duration) {
    const slotStart = cursor;
    const slotEnd = cursor + duration;

    let blockedBy: ComputedTimeSlot['reason'];

    if (windowItem.available_date < colomboToday) {
      blockedBy = 'past_time';
    } else if (windowItem.available_date === colomboToday && slotStart <= colomboNowMinutes) {
      blockedBy = 'past_time';
    } else {
      for (const booking of activeBookings) {
        const bStart = timeToMinutes(booking.start_time);
        const bEnd = timeToMinutes(booking.end_time);

        if (slotStart < bEnd && slotEnd > bStart) {
          blockedBy = booking.status === 'confirmed' ? 'confirmed' : 'reserved';
          break;
        }
      }
    }

    const startTime = minutesToTime(slotStart);
    const endTime = minutesToTime(slotEnd);

    slots.push({
      startTime,
      endTime,
      label: `${formatTime12h(startTime)} – ${formatTime12h(endTime)}`,
      available: !blockedBy,
      reason: blockedBy,
    });
  }

  return slots;
}
