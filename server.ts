import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { PRICING_PLANS, ServiceType } from './src/config/pricing';
import {
  AvailabilityWindow,
  BookedInterval,
  computeSlotsForWindow,
  minutesToTime,
  PHYSIOTHERAPY_SCHEDULE_POLICY,
  timeToMinutes,
} from './src/config/schedule';
import { demoStore } from './server/demoStore';
import { getSupabaseServerClient, isSupabaseConfigured } from './server/supabaseClient';
import { sendBookingWhatsAppNotification } from './server/whatsapp';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const BRAND_IMAGE_FILES = [
  'hero-home.jpg',
  'hero-physio.jpg',
  'card-property.jpg',
  'card-physio.jpg',
] as const;

function getBaseUrl(req?: Request): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  if (req) {
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    if (host) {
      return `${proto}://${host}`;
    }
  }
  return 'https://lankahomeandcare.com';
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isNotPastDate(isoDate: string): boolean {
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;
  return isoDate >= todayIso;
}

function normalizePhone(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

async function loadAvailabilityData(): Promise<{
  mode: 'supabase' | 'demo';
  windows: AvailabilityWindow[];
  appointments: BookedInterval[];
}> {
  const supabase = getSupabaseServerClient();
  const today = new Date().toISOString().slice(0, 10);

  if (!supabase) {
    return {
      mode: 'demo',
      windows: demoStore.windows,
      appointments: demoStore.appointments,
    };
  }

  const [{ data: windowsData, error: winError }, { data: apptData, error: apptError }] =
    await Promise.all([
      supabase
        .from('availability')
        .select('id, available_date, start_time, end_time, is_available')
        .gte('available_date', today)
        .eq('is_available', true)
        .order('available_date', { ascending: true }),
      supabase
        .from('appointments')
        .select('appointment_date, start_time, end_time, status')
        .gte('appointment_date', today)
        .neq('status', 'cancelled'),
    ]);

  if (winError || apptError) {
    throw new Error('Failed to load physiotherapy schedule from database.');
  }

  return {
    mode: 'supabase',
    windows: (windowsData ?? []) as AvailabilityWindow[],
    appointments: (apptData ?? []) as BookedInterval[],
  };
}

async function createServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      mode: isSupabaseConfigured() ? 'supabase' : 'demo',
    });
  });

  app.get('/api/media-status', (_req: Request, res: Response) => {
    const imagesDir = path.join(ROOT_DIR, 'public', 'images');
    const available: Record<string, boolean> = {};
    for (const file of BRAND_IMAGE_FILES) {
      available[file] = fs.existsSync(path.join(imagesDir, file));
    }
    res.json({ available });
  });

  app.get('/api/availability', async (_req: Request, res: Response) => {
    try {
      const { mode, windows, appointments } = await loadAvailabilityData();
      const dates = windows.map((win) => {
        const slots = computeSlotsForWindow(win, appointments, PHYSIOTHERAPY_SCHEDULE_POLICY);
        return {
          id: win.id,
          date: win.available_date,
          windowStart: win.start_time.slice(0, 5),
          windowEnd: win.end_time.slice(0, 5),
          slots,
          hasAvailableSlots: slots.some((s) => s.available),
        };
      });

      res.json({
        mode,
        policy: PHYSIOTHERAPY_SCHEDULE_POLICY,
        dates,
      });
    } catch (error) {
      res.status(500).json({
        error: 'AVAILABILITY_ERROR',
        message: error instanceof Error ? error.message : 'Unable to fetch availability.',
      });
    }
  });

  app.post('/api/inquiries', async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const customerName = typeof body.customer_name === 'string' ? body.customer_name.trim() : '';
      const phone = typeof body.phone === 'string' ? normalizePhone(body.phone) : '';
      const emailRaw = typeof body.email === 'string' ? body.email.trim() : '';
      const language = body.language === 'si' ? 'si' : 'en';
      const serviceType: ServiceType | null =
        body.service_type === 'property_watch' || body.service_type === 'physiotherapy'
          ? body.service_type
          : null;
      const packageId = typeof body.package === 'string' ? body.package.trim() : '';
      const location = typeof body.location === 'string' ? body.location.trim() : '';
      const preferredDate = typeof body.preferred_date === 'string' ? body.preferred_date.trim() : '';
      const preferredTime =
        typeof body.preferred_time === 'string' ? body.preferred_time.trim().slice(0, 5) : '';
      const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
      const consentAccepted = body.consent_accepted === true;

      if (customerName.length < 2 || customerName.length > 120) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'customer_name' });
      }
      if (!isValidPhone(phone)) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'phone' });
      }
      if (emailRaw && !isValidEmail(emailRaw)) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'email' });
      }
      if (!serviceType) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'service_type' });
      }
      const matchedPlan = PRICING_PLANS.find(
        (plan) => plan.id === packageId && plan.serviceType === serviceType
      );
      if (!matchedPlan) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'package' });
      }
      if (location.length < 2 || location.length > 200) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'location' });
      }
      if (!isValidIsoDate(preferredDate) || !isNotPastDate(preferredDate)) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'preferred_date' });
      }
      if (!consentAccepted) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'consent_accepted' });
      }

      // Property Watch never accepts physiotherapy appointment time slots
      let slotEndTime: string | null = null;
      const normalizedPreferredTime: string | null =
        serviceType === 'physiotherapy' ? preferredTime : null;

      if (serviceType === 'physiotherapy') {
        if (!/^\d{2}:\d{2}$/.test(preferredTime)) {
          return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'preferred_time' });
        }

        const { windows, appointments } = await loadAvailabilityData();
        const targetWindow = windows.find(
          (w) => w.available_date === preferredDate && w.is_available
        );
        if (!targetWindow) {
          return res.status(409).json({
            error: 'SLOT_UNAVAILABLE',
            message: 'Selected date is not open for physiotherapy appointments.',
          });
        }

        const slots = computeSlotsForWindow(
          targetWindow,
          appointments,
          PHYSIOTHERAPY_SCHEDULE_POLICY
        );
        const matchingSlot = slots.find((s) => s.startTime === preferredTime && s.available);
        if (!matchingSlot) {
          return res.status(409).json({
            error: 'SLOT_UNAVAILABLE',
            message: 'Selected physiotherapy time slot is unavailable or conflicts with another visit.',
          });
        }

        slotEndTime = minutesToTime(
          timeToMinutes(preferredTime) + PHYSIOTHERAPY_SCHEDULE_POLICY.sessionDurationMinutes
        );
      }

      const supabase = getSupabaseServerClient();

      if (!supabase) {
        // Local Demo Mode: enforce identical duplicate & overlap protections in memory
        const duplicateDemo = demoStore.inquiries.find(
          (inq) =>
            inq.status !== 'cancelled' &&
            inq.phone === phone &&
            inq.service_type === serviceType &&
            inq.preferred_date === preferredDate &&
            (inq.preferred_time ?? null) === normalizedPreferredTime
        );

        if (duplicateDemo) {
          return res.status(409).json({
            error: 'DUPLICATE_SUBMISSION',
            message: 'A matching active inquiry for this date and phone number already exists.',
          });
        }

        const referenceId = `DEMO-${Date.now().toString(36).toUpperCase()}`;
        demoStore.inquiries.push({
          id: referenceId,
          customer_name: customerName,
          phone,
          email: emailRaw || null,
          language,
          service_type: serviceType,
          package: matchedPlan.id,
          location,
          preferred_date: preferredDate,
          preferred_time: normalizedPreferredTime,
          message: message || null,
          status: 'pending',
          created_at: new Date().toISOString(),
        });

        if (serviceType === 'physiotherapy' && normalizedPreferredTime && slotEndTime) {
          demoStore.appointments.push({
            appointment_date: preferredDate,
            start_time: normalizedPreferredTime,
            end_time: slotEndTime,
            status: 'pending',
          });
        }

        const whatsappResult = await sendBookingWhatsAppNotification({
          referenceId,
          customerName,
          phone,
          language,
          serviceType,
          packageName: matchedPlan.en.name,
          location,
          preferredDate,
          preferredTime: normalizedPreferredTime,
        });

        return res.status(201).json({
          mode: 'demo',
          persistedToDatabase: false,
          referenceId,
          status: 'pending',
          whatsappNotification: whatsappResult,
        });
      }

      // Supabase production path
      const { data: existingDup } = await supabase
        .from('inquiries')
        .select('id')
        .eq('phone', phone)
        .eq('service_type', serviceType)
        .eq('preferred_date', preferredDate)
        .neq('status', 'cancelled')
        .limit(5);

      const hasExactDup = (existingDup ?? []).some(() => true);
      if (hasExactDup && serviceType === 'property_watch') {
        return res.status(409).json({
          error: 'DUPLICATE_SUBMISSION',
          message: 'A matching inquiry already exists for this phone number and date.',
        });
      }

      const { data: insertedInquiry, error: insertError } = await supabase
        .from('inquiries')
        .insert({
          customer_name: customerName,
          phone,
          email: emailRaw || null,
          language,
          service_type: serviceType,
          package: matchedPlan.id,
          location,
          preferred_date: preferredDate,
          preferred_time: normalizedPreferredTime ? `${normalizedPreferredTime}:00` : null,
          message: message || null,
          status: 'pending',
          consent_accepted: true,
        })
        .select('id')
        .single();

      if (insertError || !insertedInquiry) {
        if (insertError?.code === '23505') {
          return res.status(409).json({
            error: 'DUPLICATE_SUBMISSION',
            message: 'A matching active inquiry already exists.',
          });
        }
        throw new Error('Could not save inquiry to database.');
      }

      if (serviceType === 'physiotherapy' && normalizedPreferredTime && slotEndTime) {
        const { error: apptError } = await supabase.from('appointments').insert({
          inquiry_id: insertedInquiry.id,
          appointment_date: preferredDate,
          start_time: `${normalizedPreferredTime}:00`,
          end_time: `${slotEndTime}:00`,
          status: 'pending',
        });

        if (apptError) {
          // Roll back inquiry if appointment slot race condition occurred
          await supabase.from('inquiries').delete().eq('id', insertedInquiry.id);
          return res.status(409).json({
            error: 'SLOT_UNAVAILABLE',
            message: 'Selected appointment slot is no longer available.',
          });
        }
      }

      const whatsappResult = await sendBookingWhatsAppNotification({
        referenceId: insertedInquiry.id,
        customerName,
        phone,
        language,
        serviceType,
        packageName: matchedPlan.en.name,
        location,
        preferredDate,
        preferredTime: normalizedPreferredTime,
      });

      return res.status(201).json({
        mode: 'supabase',
        persistedToDatabase: true,
        referenceId: insertedInquiry.id,
        status: 'pending',
        whatsappNotification: whatsappResult,
      });
    } catch (error) {
      return res.status(500).json({
        error: 'SERVER_ERROR',
        message: error instanceof Error ? error.message : 'Unable to process inquiry.',
      });
    }
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const slugs = [
      '',
      '/about',
      '/services',
      '/property-watch',
      '/physiotherapy',
      '/pricing',
      '/how-it-works',
      '/faqs',
      '/contact',
      '/privacy',
      '/terms',
      '/book',
    ];
    const urlEntries = slugs
      .flatMap((slug) =>
        (['en', 'si'] as const).map((lang) => {
          const loc = `${baseUrl}/${lang}${slug}`;
          const enAlt = `${baseUrl}/en${slug}`;
          const siAlt = `${baseUrl}/si${slug}`;
          return `  <url>\n    <loc>${loc}</loc>\n    <xhtml:link rel="alternate" hreflang="en" href="${enAlt}" />\n    <xhtml:link rel="alternate" hreflang="si" href="${siAlt}" />\n    <changefreq>weekly</changefreq>\n    <priority>${slug === '' ? '1.0' : '0.8'}</priority>\n  </url>`;
        })
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries}\n</urlset>\n`
      );
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lanka Home & Care server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
