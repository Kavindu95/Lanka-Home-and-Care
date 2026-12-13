import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { createApiRouter } from './server/apiRouter.js';

const PORT = 3000;
const ROOT_DIR = process.cwd();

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

async function createServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use('/api', createApiRouter());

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
