import fs from 'node:fs';
import path from 'node:path';

const base = 'https://lmrentcar.pages.dev';
const template = fs.readFileSync('dist/index.html', 'utf8');
const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8');

const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(m => new URL(m[1]).pathname);

const pages = {
  '/': 'Autonoleggio Palma Campania, Napoli',
  '/flotta': 'Flotta auto, veicoli e scooter a noleggio',
  '/servizi': 'Servizi di autonoleggio',
  '/chi-siamo': 'Chi siamo',
  '/contatti': 'Contatti e preventivi',
  '/privacy-policy': 'Privacy Policy',
  '/cookie-policy': 'Cookie Policy'
};

function escape(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

let count = 0;

for (const route of routes) {
  const isCar = route.startsWith('/auto/');

  const model = decodeURIComponent(route.split('/').pop())
    .replaceAll('-', ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

  const title = isCar
    ? `Noleggio ${model} | LM RENT CAR`
    : `${pages[route] || 'Autonoleggio'} | LM RENT CAR`;

  const description = isCar
    ? `Scopri ${model} a noleggio presso LM RENT CAR a Palma Campania, Napoli. Consulta la scheda e richiedi un preventivo.`
    : `${pages[route] || 'Autonoleggio'}. Scopri LM RENT CAR a Palma Campania, Napoli.`;

  const url = base + route;

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/i,
      `<title>${escape(title)}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>/gi, '');

  const tags = `
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${escape(url)}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:url" content="${escape(url)}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="it_IT">
    <meta property="og:site_name" content="LM RENT CAR">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="${escape(title)}">
    <meta name="twitter:description" content="${escape(description)}">
  `;

  html = html.replace('</head>', tags + '</head>');

  const file = route === '/'
    ? 'dist/index.html'
    : path.join('dist', route.slice(1) + '.html');

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);

  count++;
  console.log('SEO HTML:', route);
}

console.log('SEO statica completata:', count, 'pagine');
