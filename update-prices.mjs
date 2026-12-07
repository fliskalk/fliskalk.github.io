// Stáhne aktuální ceny (NOK, s MVA) z produktových stránek podle products.json
// a zapíše je do prices.json. Cenu bere ze schema.org dat (JSON-LD "Offer").
// Spuštění: node update-prices.mjs
import { readFile, writeFile } from 'node:fs/promises';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) FlisKalk/1.0';
const products = JSON.parse(await readFile(new URL('./products.json', import.meta.url), 'utf8'));
let old = {};
try { old = JSON.parse(await readFile(new URL('./prices.json', import.meta.url), 'utf8')).ceny || {}; } catch {}

function findPrice(html) {
  const blocks = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  for (const b of blocks) {
    try {
      const stack = [JSON.parse(b)];
      while (stack.length) {
        const o = stack.pop();
        if (!o || typeof o !== 'object') continue;
        if (Array.isArray(o)) { stack.push(...o); continue; }
        const t = [].concat(o['@type'] || []);
        if (t.includes('Offer') && o.price != null && !isNaN(parseFloat(o.price))) return parseFloat(o.price);
        stack.push(...Object.values(o));
      }
    } catch {}
  }
  const m = html.match(/"price"\s*:\s*"?(\d+(?:[.,]\d+)?)/);
  return m ? parseFloat(m[1].replace(',', '.')) : null;
}

const ceny = {};
for (const p of products) {
  if (!p.url || !p.url.startsWith('http')) { if (old[p.id]) ceny[p.id] = old[p.id]; continue; } // bez odkazu = jen ruční cena
  try {
    const r = await fetch(p.url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const price = findPrice(await r.text());
    if (price == null) throw new Error('cena nenalezena');
    const prev = old[p.id]?.cena;
    ceny[p.id] = { cena: price, predtim: prev != null && prev !== price ? prev : (old[p.id]?.predtim ?? null), ok: true };
    console.log(`${p.nazev}: ${price} kr${prev != null && prev !== price ? ` (předtím ${prev})` : ''}`);
  } catch (e) {
    ceny[p.id] = { ...(old[p.id] || {}), ok: false, chyba: String(e.message || e) };
    console.log(`${p.nazev}: CHYBA ${e.message}`);
  }
  await new Promise(r => setTimeout(r, 1500)); // šetrně k obchodům
}
await writeFile(new URL('./prices.json', import.meta.url),
  JSON.stringify({ aktualizovano: new Date().toISOString(), ceny }, null, 2));
console.log('Hotovo → prices.json');
