import {
  addDaysIso,
  BookedInterval,
  getColomboDayOfWeek,
  getColomboTodayIso,
  PHYSIOTHERAPY_SCHEDULE_POLICY,
} from '../src/config/schedule.js';

export interface DemoInquiryRecord {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  language: 'en' | 'si';
  service_type: 'property_watch' | 'physiotherapy';
  package: string;
  location: string;
  preferred_date: string;
  preferred_time: string | null;
  message: string | null;
  status: 'pending' | 'contacted' | 'confirmed' | 'cancelled';
  created_at: string;
}

/**
 * Seeds sample confirmed appointments in Local Demo Mode so users and testers
 * immediately see unavailable/confirmed slots and overlap protection in action.
 */
function buildInitialDemoAppointments(): BookedInterval[] {
  const booked: BookedInterval[] = [];
  const todayIso = getColomboTodayIso();

  let seededMonday = false;
  let seededSaturday = false;

  for (let offset = 1; offset <= PHYSIOTHERAPY_SCHEDULE_POLICY.lookaheadDays; offset++) {
    const dateIso = addDaysIso(todayIso, offset);
    const day = getColomboDayOfWeek(dateIso);

    if (!seededMonday && day === 1) {
      booked.push({
        appointment_date: dateIso,
        start_time: '19:00',
        end_time: '20:00',
        status: 'confirmed',
      });
      seededMonday = true;
    }

    if (!seededSaturday && day === 6) {
      booked.push({
        appointment_date: dateIso,
        start_time: '20:00',
        end_time: '21:00',
        status: 'confirmed',
      });
      seededSaturday = true;
    }

    if (seededMonday && seededSaturday) break;
  }

  return booked;
}

export const demoStore = {
  appointments: buildInitialDemoAppointments(),
  inquiries: [] as DemoInquiryRecord[],
};
