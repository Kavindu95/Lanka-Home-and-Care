import {
  AvailabilityWindow,
  BookedInterval,
  PHYSIOTHERAPY_SCHEDULE_POLICY,
} from '../src/config/schedule';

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

function formatDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Generates provisional sample windows for Local Demo Mode ONLY:
 * Strictly adheres to 2 working days per week, 5 hours per working day.
 * Final operating days/hours are configurable in Supabase `availability` table.
 */
function buildInitialDemoAvailability(): {
  windows: AvailabilityWindow[];
  booked: BookedInterval[];
} {
  const windows: AvailabilityWindow[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Sample 2 working days per week (Tue=2, Fri=5) within configurable lookahead
  for (let offset = 1; offset <= PHYSIOTHERAPY_SCHEDULE_POLICY.lookaheadDays; offset++) {
    const candidate = new Date(today);
    candidate.setDate(today.getDate() + offset);
    const dayOfWeek = candidate.getDay();

    if (dayOfWeek === 2 || dayOfWeek === 5) {
      windows.push({
        id: `demo-win-${formatDateIso(candidate)}`,
        available_date: formatDateIso(candidate),
        start_time: '09:00',
        end_time: '14:00', // 5 working hours
        is_available: true,
      });
    }
  }

  // Seed one confirmed sample appointment on the first open day so users/testers
  // can see unavailable slots & travel buffer handling in action.
  const booked: BookedInterval[] = [];
  if (windows.length > 0) {
    booked.push({
      appointment_date: windows[0].available_date,
      start_time: '10:30',
      end_time: '11:30',
      status: 'confirmed',
    });
  }

  return { windows, booked };
}

const initialDemo = buildInitialDemoAvailability();

export const demoStore = {
  windows: initialDemo.windows,
  appointments: initialDemo.booked,
  inquiries: [] as DemoInquiryRecord[],
};
