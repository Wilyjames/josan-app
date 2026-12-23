// Gemeinsames Werkzeug der Abnahme-Proben (Audit V2, Seite 8). Jede Probe: node abnahme/test-0X.mjs [datei.html]
// Zwei Größen: 1440×900 und 390×844. Jedes Bild trägt unten die Fassung (am Telefon als Streifen). Bilder: abnahme/bilder/<test>-<breite>-<nn>-<name>.png
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
export const HIER = path.dirname(fileURLToPath(import.meta.url)), WURZEL = path.dirname(HIER);
// PS_NUR=1440 oder PS_NUR=390: nur diese eine Größe (zwei kurze Läufe nebeneinander statt eines langen). Das Ergebnis steht dann in <test>.<breite>.teil.json und wird mit dem anderen Teil zusammengelegt.
const NUR = +(process.env.PS_NUR || 0); export const GROESSEN = [[1440, 900], [390, 844]].filter(g => !NUR || g[0] === NUR);
// Dieselben Proben an der Fassung der App (Programm als Dateien unter den Regeln der App, Daten wie von der App nach der Anmeldung gelegt):
//   PS_APP_URL=http://127.0.0.1:<port>/planspiel-fassung/ PS_APP_DATEN=<daten.json> PS_BILDER=<ordner> node abnahme/test-0X.mjs
const APP_URL = process.env.PS_APP_URL || '', APP_DATEN = APP_URL ? fs.readFileSync(process.env.PS_APP_DATEN, 'utf8') : '';
// Eine Bedingung als Text wird hier zur Funktion: Unter den Regeln der App darf die Seite keinen Text als Programm ausführen (kein eval),
// und die Probe soll diese Regeln nicht abschalten müssen.
export const alsFn = f => (typeof f === 'string' ? new Function('return (' + f + ')') : f);
export async function oeffne(p, html) {
  if (!APP_URL) return p.goto('file://' + html);
  await p.addInitScript(d => { try { if (location.pathname.startsWith('/planspiel-fassung')) sessionStorage.setItem('josan-planspiel-fassung', d); } catch (e) { /* ohne Ablage zeigt die Seite ihre Meldung */ } }, APP_DATEN);
  return p.goto(APP_URL);
}
export async function probe(test, datei, lauf) {
  const html = path.resolve(datei || process.argv[2] || path.join(WURZEL, 'JOSAN-Planspiel-echt.html')), aus = process.env.PS_BILDER || path.join(HIER, 'bilder'); fs.mkdirSync(aus, { recursive: true });
  const b = await chromium.launch(), alles = [];
  for (const [w, h] of GROESSEN) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700 }), fehler = [], ok = []; let nn = 0;
    p.on('pageerror', e => fehler.push('Seite: ' + String(e.message).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') fehler.push('Konsole: ' + m.text().slice(0, 200)); });
    await oeffne(p, html); await p.waitForFunction(alsFn('window.FERTIG===1'), null, { timeout: 90000 }); await p.waitForTimeout(400);
    const fassung = await p.evaluate('window.VERSION||""');
    const T = {
      p, w, h, klein: w < 700, fassung,
      tu: async (d, ms = 300) => { await p.evaluate((d) => act(d), d); await p.waitForTimeout(ms); },
      js: (f, a) => p.evaluate(f, a),
      warte: (f, ms = 30000) => p.waitForFunction(alsFn(f), null, { timeout: ms }),
      bild: async (name) => { const f = path.join(aus, `${test}-${w}-${String(++nn).padStart(2, '0')}-${name}.png`); await p.screenshot({ path: f }); return f; },
      pruefe: (was, wahr, mehr = '') => { ok.push([!!wahr, was, mehr]); if (!wahr) fehler.push('NICHT ERFÜLLT: ' + was + (mehr ? ' (' + mehr + ')' : '')); },
      text: (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel),
      rechnet: async (ms = 120000) => { await p.waitForFunction(alsFn('R.laeuft===0'), null, { timeout: ms }); await p.waitForTimeout(350); },
      klick: async (sel, ms = 350) => { await p.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error('nicht gefunden: ' + s); e.click(); }, sel); await p.waitForTimeout(ms); },
      zeig: async (sel, y = 0) => { await p.evaluate(([s, y]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); const a = document.getElementById('seite'); if (a) a.scrollTop = y; if (y && innerWidth < 951) scrollBy(0, y); }, [sel, y]); await p.waitForTimeout(200); },
      hin: async (sel, wo = 'center') => { await p.evaluate(([s, wo]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: wo }); }, [sel, wo]); await p.waitForTimeout(250); },
      hat: async (sel, t) => (await p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel)).includes(t),
    };
    await lauf(T); alles.push({ breite: w, fassung, proben: ok.length, erfuellt: ok.filter(q => q[0]).length, fehler, liste: ok.map(q => [q[0], q[1]]) }); await p.close();
  }
  await b.close(); const bericht = l => JSON.stringify({ test, datei: path.basename(html), am: new Date().toISOString(), ergebnis: l }, null, 1);
  if (!NUR) fs.writeFileSync(path.join(aus, test + '.json'), bericht(alles));
  else {
    const teil = w => path.join(aus, test + '.' + w + '.teil.json'); fs.writeFileSync(teil(NUR), bericht(alles));
    /* der andere Teil derselben Fassung ist schon da: zusammenlegen */
    const l = [1440, 390].map(w => { try { return JSON.parse(fs.readFileSync(teil(w), 'utf8')).ergebnis[0]; } catch (e) { return null; } }); if (l.every(Boolean) && l[0].fassung === l[1].fassung) fs.writeFileSync(path.join(aus, test + '.json'), bericht(l));
  }
  for (const r of alles) console.log(test, r.breite, r.fassung, r.erfuellt + '/' + r.proben, r.fehler.length ? 'FEHLER ' + JSON.stringify(r.fehler.slice(0, 6)) : 'in Ordnung');
  return alles.every(r => !r.fehler.length);
}
/** Die Uhr der Proben: Sie geht vom Stand der Daten aus (Tag und Uhrzeit in ZUSATZ.kern). Keine Uhrzeit steht fest im Skript, also gilt dieselbe Probe für jede Kopie.
    zeit(Minuten seit Mitternacht am Tag der Kopie) → „14:30“, an einem anderen Tag „23.12.2026, 00:15“ (so schreibt es auch die Seite). rx() macht aus einem Text einen Ausdruck. */
export async function probeUhr(T) {
  const [datum, um] = await T.js(() => [ZUSATZ.kern.heute.split('-').reverse().join('.'), KERN.berlinTeile(ZUSATZ.kern.jetzt).uhr]), pad = n => String(n).padStart(2, '0'), min = u => +u.slice(0, 2) * 60 + +u.slice(3, 5), t0 = min(um);
  const tag = n => { const d = new Date(Date.UTC(+datum.slice(6), +datum.slice(3, 5) - 1, +datum.slice(0, 2) + n)); return pad(d.getUTCDate()) + '.' + pad(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear(); };
  const zeit = m => { const t = Math.floor(m / 1440), r = m - t * 1440; return (t ? tag(t) + ', ' : '') + pad(Math.floor(r / 60)) + ':' + pad(r % 60); };
  const abs = z => { const m = /(\d\d:\d\d)$/.exec(z)[1]; return min(m) + (z.includes(',') ? 1440 : 0); }, rx = (s, f = '') => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), f);
  /* der Autopilot: erster Durchgang wie in der Kopie, danach alle 15 Minuten ; ab 60 Minuten gelten die Daten als veraltet */
  const plan = naechster => { const p1 = abs(naechster), um2 = n => p1 + 15 * (n - 1), alt = n => um2(n) - t0; let nv = 1; while (alt(nv) < 60) nv++; return { um: um2, alt, nv, frische: a => (a <= 5 ? 'frisch' : a < 60 ? 'alternd' : 'veraltet') }; };
  return { datum, um, t0, tag, zeit, min, abs, rx, plan };
}
