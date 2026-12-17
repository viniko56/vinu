import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const configuredSiteUrl =
  process.env.SITE_URL || process.env.URL || 'https://vinilnagaraj.netlify.app';

let siteUrl;
try {
  siteUrl = new URL(configuredSiteUrl);
} catch {
  throw new Error(`Cannot generate sitemap: "${configuredSiteUrl}" is not a valid URL.`);
}

if (!['http:', 'https:'].includes(siteUrl.protocol)) {
  throw new Error('Cannot generate sitemap: the site URL must use HTTP or HTTPS.');
}

if (siteUrl.username || siteUrl.password || siteUrl.search || siteUrl.hash) {
  throw new Error('Cannot generate sitemap: the site URL cannot contain credentials, query, or hash.');
}

const baseUrl = siteUrl.toString().replace(/\/+$/, '');
const sitemapUrl = `${baseUrl}/sitemap.xml`;
const pages = [
  {
    path: '',
    title: 'Vinil Nagaraj — Digital Analytics Engineer & Front-End Developer',
    description:
      'Interactive portfolio of Vinil Nagaraj, Digital Analytics Engineer, Web Analytics Specialist, and Front-End Developer.',
  },
  {
    path: 'terminal',
    title: 'J.A.R.V.I.S. Briefing | Vinil Nagaraj',
    description:
      'Explore the J.A.R.V.I.S. interactive briefing for Vinil Nagaraj’s digital analytics and front-end engineering portfolio.',
  },
  {
    path: 'protocols',
    title: 'Projects | Vinil Nagaraj',
    description:
      'Explore selected digital analytics, web development, and enterprise projects by Vinil Nagaraj.',
  },
  {
    path: 'skills',
    title: 'Capabilities | Vinil Nagaraj',
    description:
      'Review Vinil Nagaraj’s capabilities in digital analytics, front-end development, measurement, and data visualization.',
  },
  {
    path: 'experience',
    title: 'Experience | Vinil Nagaraj',
    description:
      'View Vinil Nagaraj’s professional experience, credentials, and career history in analytics and web development.',
  },
  {
    path: 'contact',
    title: 'Contact | Vinil Nagaraj',
    description:
      'Contact Vinil Nagaraj about digital analytics, web development, and professional opportunities.',
  },
];

const escapeHtml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const builtIndex = await readFile(resolve('dist', 'index.html'), 'utf8');

const pageDocuments = pages.map((page) => {
  const pageUrl = `${baseUrl}/${page.path}`;
  const document = builtIndex
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(page.description)}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${pageUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(page.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(page.description)}" />`
    );

  if (page.path) {
    return mkdir(resolve('dist', page.path), { recursive: true }).then(() =>
      writeFile(resolve('dist', page.path, 'index.html'), document)
    );
  }
  return writeFile(resolve('dist', 'index.html'), document);
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url>\n    <loc>${baseUrl}/${page.path}</loc>\n  </url>`).join('\n')}
</urlset>
`;
const robots = `User-agent: *
Allow: /

Sitemap: ${sitemapUrl}
`;

await Promise.all([
  ...pageDocuments,
  writeFile(resolve('dist', 'sitemap.xml'), sitemap),
  writeFile(resolve('dist', 'robots.txt'), robots),
]);

console.log(`Generated ${pages.length} pages, sitemap, and robots.txt for ${baseUrl}`);
