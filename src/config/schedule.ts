export interface SchedulePolicyConfig {
  workingDaysPerWeek: number;
  workingHoursPerDay: number;
  sessionDurationMinutes: number;
  travelAndPrepBufferMinutes: number;
  lookaheadDays: number;
}

export const PHYSIOTHERAPY_SCHEDULE_POLICY: SchedulePolicyConfig = {
  workingDaysPerWeek: 2,
  workingHoursPerDay: 5,
  sessionDurationMinutes: 60,
  travelAndPrepBufferMinutes: 30,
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
  label: string; // e.g., "09:00 – 10:00 (60 min)"
  available: boolean;
  reason?: 'booked' | 'buffer_conflict' | 'window_closed';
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
 * Generates candidate 60-minute physiotherapy slots inside a 5-hour working window,
 * accounting for travel and preparation buffer time between appointments.
 */
export function computeSlotsForWindow(
  windowItem: AvailabilityWindow,
  existingBookings: BookedInterval[],
  policy: SchedulePolicyConfig = PHYSIOTHERAPY_SCHEDULE_POLICY
): ComputedTimeSlot[] {
  if (!windowItem.is_available) {
    return [];
  }

  const windowStart = timeToMinutes(windowItem.start_time);
  const windowEnd = timeToMinutes(windowItem.end_time);
  const stepMinutes = policy.sessionDurationMinutes + policy.travelAndPrepBufferMinutes;

  const activeBookings = existingBookings.filter(
    (b) => b.appointment_date === windowItem.available_date && b.status !== 'cancelled'
  );

  const slots: ComputedTimeSlot[] = [];

  for (let cursor = windowStart; cursor + policy.sessionDurationMinutes <= windowEnd; cursor += stepMinutes) {
    const slotStart = cursor;
    const slotEnd = cursor + policy.sessionDurationMinutes;
    const bufferedStart = slotStart - policy.travelAndPrepBufferMinutes;
    const bufferedEnd = slotEnd + policy.travelAndPrepBufferMinutes;

    let blockedBy: 'booked' | 'buffer_conflict' | undefined;

    for (const booking of activeBookings) {
      const bStart = timeToMinutes(booking.start_time);
      const bEnd = timeToMinutes(booking.end_time);

      // Direct session overlap
      if (slotStart < bEnd && slotEnd > bStart) {
        blockedBy = 'booked';
        break;
      }

      // Travel & preparation buffer overlap
      if (bufferedStart < bEnd && bufferedEnd > bStart) {
        blockedBy = 'buffer_conflict';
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
