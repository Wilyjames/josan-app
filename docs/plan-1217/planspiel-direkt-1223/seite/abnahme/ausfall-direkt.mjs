/* AUSFALL IM DIREKTEN (C2-NICHT-GELESEN, 23.12.2026): dieselbe Frage wie ausfall.mjs, aber auf der direkten Seite unter den Regeln der App.
   Erst eine Lesung mit Lücke als allererste (keine letzte gute Seite da), dann eine Lücke NACH einer vollen Lesung. Rot: keine Stadt, ein Fehler, „undefined/NaN/null“, oder die Lücke wird nicht gesagt.
   node abnahme/ausfall-direkt.mjs <ordner-oeffentlich> <Ordner mit d1.json d2.json d3.json> */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { start } from '../direkt-pruefstand.mjs';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright'), [, , OEFF, DAT] = process.argv, lies = k => JSON.parse(fs.readFileSync(path.join(DAT, k + '.json'), 'utf8'));
const LUECKE = { stunde: [b => { b.sh = null; b.ng = [['stunde', 'nicht gelesen']]; }], faelle: [b => { b.f = null; b.ng = [['faelle', 'nicht gelesen']]; }, /Fälle sind nicht gelesen/], signale: [b => { b.si = null; b.ng = [['signale', 'nicht gelesen']]; }, /Signale/, /Nicht gelesen|nicht gelesen/], profil: [(b, c) => { delete c.profil; }], kern: [(b, c) => { delete c.kern; }] };
const s = await start(path.resolve(OEFF)), br = await chromium.launch(); let rot = 0; const T0 = Date.now() - 6e4, zeit = i => new Date(T0 + i * 5e3).toISOString();
/* fragen statt warten lassen: Die Regeln der App erlauben im Browser keinen ausgewerteten Text */
const bis = async (p, f, ms = 15000) => { for (const e = Date.now() + ms; Date.now() < e; await p.waitForTimeout(80)) { const x = f(await p.evaluate(() => window.POST || [])); if (x) return x; } return null; };
const auf = async () => { const p = await br.newPage({ viewport: { width: 1440, height: 900 } }), err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 140))); await p.goto(s.url); await bis(p, l => l.some(m => m.art === 'bereit')); return { p, err }; };
const sende = async (p, i, b, c) => { await p.evaluate(m => { window.POST.length = 0; window.schick(m); }, { art: 'stand', gelesen: zeit(i), quelle: 'direkt', verbunden: true, d1: lies('d1'), d2: b, d3: c, nichtGelesen: (b.ng || []).map(q => ({ was: q[0][0].toUpperCase() + q[0].slice(1), grund: q[1] })) }); return await bis(p, l => l.find(m => m.art === 'gezeigt' || m.art === 'fehler')) || { art: 'stumm' }; };
const text = async p => (await Promise.all(p.frames().map(f => f.evaluate(() => document.body.innerText).catch(() => '')))).join('\n');
for (const [n, [f, ...soll]] of Object.entries(LUECKE)) for (const erst of [true, false]) {
  const { p, err } = await auf(); if (!erst) await sende(p, 1, lies('d2'), lies('d3')); const b = lies('d2'), c = lies('d3'); f(b, c); const r = await sende(p, 2, b, c); await p.waitForTimeout(900); const t = await text(p), w = /.{0,40}(?:undefined|NaN|\bnull\b).{0,20}/.exec(t), m = [];
  if (r.art !== 'gezeigt') m.push(r.art + ' ' + (r.grund || '')); if (err.length) m.push(err[0]); if (w) m.push(w[0]); if (soll.some(r => !r.test(t))) m.push('Lücke nicht gesagt'); if (m.length) rot++;
  console.log(m.length ? 'ROT ' : 'grün', n.padEnd(8), erst ? 'als erste Lesung' : 'nach einer vollen', m.join(' | ')); await p.close(); }
await br.close(); s.zu(); console.log(rot ? rot + ' rot' : 'alles grün'); process.exit(rot ? 1 : 0);
