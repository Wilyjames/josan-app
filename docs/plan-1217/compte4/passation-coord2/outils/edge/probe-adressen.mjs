// Probe der Adressen-Funktion in der TESTUMGEBUNG : ein öffentlicher Ort, keine Privatadresse
import { oeffne } from '../../sinn/st-oeffnen.mjs';
import { readFileSync } from 'node:fs';
const src = readFileSync('./probe-staging.mjs', 'utf8');
const { b, p, ende } = await oeffne({ drole: 'chefin', W: 1000, H: 700 });
await p.waitForFunction(() => Object.keys(localStorage).some((x) => x.includes('auth-token')), null, { timeout: 60000 }); await p.waitForTimeout(1500);
const REF = 'sbiwnyrmfroabvnbjslj';
const lauf = async (koerper, ohne) => p.evaluate(async ({ REF, koerper, ohne }) => { const k = Object.keys(localStorage).find((x) => x.includes('auth-token')) || ''; const t = JSON.parse(localStorage.getItem(k) || '{}').access_token; const a = performance.now();
  try { const r = await fetch(`https://${REF}.supabase.co/functions/v1/adressen`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(ohne ? {} : { Authorization: 'Bearer ' + t }) }, body: JSON.stringify(koerper) }); const j = await r.text(); return { http: r.status, ms: Math.round(performance.now() - a), f: r.headers.get('x-funktion'), t: j.slice(0, 260) }; } catch (e) { return { fehler: String(e).slice(0, 120) }; } }, { REF, koerper, ohne });
const n = 'https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&countrycodes=de&q=' + encodeURIComponent('Bahnhofsvorplatz 1, 50667 Köln');
const leer = 'https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&countrycodes=de&q=' + encodeURIComponent('Gibtesnichtweg 99999, 00000 Nirgendwo');
console.log('ohne Anmeldung ', JSON.stringify(await lauf({ url: n }, true)));
console.log('fremde Seite   ', JSON.stringify(await lauf({ url: 'https://example.com/x' })));
for (const i of [1, 2, 3]) console.log('Ort, Mal', i, JSON.stringify(await lauf({ url: n })));
for (const i of [1, 2]) console.log('unbekannt, Mal', i, JSON.stringify(await lauf({ url: leer })));
console.log('Photon         ', JSON.stringify(await lauf({ url: 'https://photon.komoot.io/api/?limit=1&lang=de&q=' + encodeURIComponent('Bahnhofsvorplatz 1, 50667 Köln') })));
console.log('Strecke        ', JSON.stringify(await lauf({ url: 'https://router.project-osrm.org/route/v1/driving/6.9583,50.9430;6.7735,51.2277?overview=false' })));
await ende().catch(() => {}); await b.close(); process.exit(0);
