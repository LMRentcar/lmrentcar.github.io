
import fs from 'node:fs';

const base = 'https://lmrentcar.pages.dev';
const app = fs.readFileSync('src/App.jsx', 'utf8');
const cars = fs.readFileSync('src/data/cars.js', 'utf8');

const routes = [...app.matchAll(/path\s*=\s*["']([^"']+)["']/g)]
  .map(m => m[1])
  .filter(p => p.startsWith('/') && !p.includes(':') && !p.includes('*'));

const ids = [...cars.matchAll(/\bid\s*:\s*["']([^"']+)["']/g)]
  .map(m => m[1]);

const urls = [...new Set([
  '/',
  ...routes,
  ...ids.map(id => '/auto/' + encodeURIComponent(id))
])];

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(url => '  <url><loc>' + base + url + '</loc></url>').join('\n')
  + '\n</urlset>\n';

fs.writeFileSync('public/sitemap.xml', xml);
console.log('Sitemap generata:', urls.length, 'URL');
