// Abnahme 44 · Fällt EINE Quelle aus, sagen „Zeit“ und „Werkstatt“ es: keine 0, kein „Hier liegt gerade nichts.“, keine Zahl in der Kopfzeile (Produktion, 23.12.2026)
//   PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-44-haeuser-ohne-lesung.mjs x.html
import fs from 'node:fs'; import zlib from 'node:zlib'; import { probe, direktDa } from './lib.mjs';
if (!direktDa) { console.log('test-44: braucht PS_DIREKT'); process.exit(2); }
const gut = await probe('test-44-haeuser-ohne-lesung', process.argv[2], async T => {
  const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), aus = t => JSON.parse(t.trim()[0] === '{' ? t : zlib.inflateRawSync(Buffer.from(t, 'base64')).toString('utf8')), iso = d => T.js(d => new Date(Date.now() + d).toISOString(), d);
  const haus = async (h, raum) => { await T.js(([h, r]) => { act('zu'); oeffnen(h, r); }, [h, raum]); await T.p.waitForTimeout(350); return T.js(([h, r]) => ({ kopf: HAUS[h].a, n: HAUS[h].r[r][3].length, tafel: document.getElementById('tafelR').innerText.replace(/\s+/g, ' ') }), [h, raum]); };
  const z0 = await haus('ort.zeit', 0), w0 = await haus('ort.umsetzung', 0);
  T.pruefe('Alles gelesen: beide Kopfzeilen nennen Zahlen', /\d/.test(z0.kopf) && /\d/.test(w0.kopf), z0.kopf + ' | ' + w0.kopf);
  const d1 = aus(P.d1), d2 = aus(P.d2); d1.bauStand = [0, []]; delete d2.m.kommt.k; d2.ng = [...(d2.ng || []), ['motor kommt', 'nicht gelesen']];
  await T.js(() => act('raus')); await T.app({ art: 'stand', gelesen: await iso(60000), quelle: 'direkt', d1: JSON.stringify(d1), d2: JSON.stringify(d2), nichtGelesen: [{ was: 'Vorausschau', grund: 'keine Antwort vom Server' }] }, 500);
  await T.p.waitForFunction(() => window.FERTIG && window.HAUS && /nicht gelesen/i.test(HAUS['ort.umsetzung'].a || ''), null, { timeout: 40000 }).catch(() => 0); await T.p.waitForTimeout(900);
  for (const [h, name] of [['ort.zeit', 'Zeit › Überfällig'], ['ort.umsetzung', 'Werkstatt › Noch nicht gebaut']]) { const q = await haus(h, 0); await T.bild('ohne-' + h.slice(4));
    T.pruefe(name + ' ohne Lesung: „Nicht gelesen“, keine 0, nicht „Hier liegt gerade nichts“', /nicht gelesen/i.test(q.tafel) && !/Hier liegt gerade nichts/.test(q.tafel) && !/\b0 (Sachen|Teile|Fristen)\b/.test(q.tafel), q.tafel.slice(0, 160)); T.pruefe(name + ': Die Kopfzeile nennt keine Zahl', /nicht gelesen/i.test(q.kopf) && !/\d/.test(q.kopf), q.kopf); }
});
process.exit(gut ? 0 : 1);
