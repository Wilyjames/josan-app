// Gemeinsames Werkzeug der Abnahme-Proben (Audit V2, Seite 8). Jede Probe: node abnahme/test-0X.mjs [datei.html]
// Zwei Größen: 1440×900 und 390×844. Jedes Bild trägt unten die Fassung (am Telefon als Streifen). Bilder: abnahme/bilder/<test>-<breite>-<nn>-<name>.png
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import zlib from 'node:zlib'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
export const HIER = path.dirname(fileURLToPath(import.meta.url)), WURZEL = path.dirname(HIER);
// PS_NUR=1440 oder PS_NUR=390: nur diese eine Größe (zwei kurze Läufe nebeneinander statt eines langen). Das Ergebnis steht dann in <test>.<breite>.teil.json und wird mit dem anderen Teil zusammengelegt.
const NUR = +(process.env.PS_NUR || 0); export const GROESSEN = [[1440, 900], [390, 844], ...(NUR === 360 ? [[360, 780]] : []), ...(NUR === 1906 ? [[1906, 881]] : [])].filter(g => !NUR || g[0] === NUR); // PS_NUR=360: das schmalste Telefon ; PS_NUR=1906: der Bildschirm des Chefs ; beide nur auf Wunsch
// Dieselben Proben an der Fassung der App (Programm als Dateien unter den Regeln der App, Daten wie von der App nach der Anmeldung gelegt):
//   PS_APP_URL=http://127.0.0.1:<port>/planspiel-fassung/ PS_APP_DATEN=<daten.json> PS_BILDER=<ordner> node abnahme/test-0X.mjs
// Und an der DIREKTEN Seite, so wie sie in der App steht (App → Bühne direkt.html → stadt.html). Die Daten kommen als Nachricht der App, die Uhr des Browsers steht auf der Zeit der Lesung:
//   PS_DIREKT=<ordner-oeffentlich> PS_APP_DATEN=<daten.json> PS_BILDER=<ordner> node abnahme/test-0X.mjs
/** Der Name auf dem Bildschirm und sein Wesfall (name.py): Eine Probe, die einen Satz mit dem Namen sucht, nimmt ihn von hier. */
export const NAME = (m => (m ? [m[1], m[2]] : ['', '']))(fs.existsSync(path.join(WURZEL, 'name.py')) && /WORT, WESFALL(?:, WEN)? = '([^']+)', '([^']+)'/.exec(fs.readFileSync(path.join(WURZEL, 'name.py'), 'utf8')));
/** Ein Satz der Quellen („im Planspiel“), so wie er gebaut dasteht: mit dem Namen und dem richtigen Artikel aus name.py. Die Probe schreibt also nie einen eigenen Satz über den Namen. */
export const mitName = t => execFileSync('python3', ['-B', '-c', 'import sys; sys.path.insert(0, sys.argv[1]); import name; sys.stdout.write(name.setzen(sys.argv[2]))', WURZEL, t], { encoding: 'utf8' });
const DIREKT = process.env.PS_DIREKT || '', APP_URL = DIREKT ? '' : process.env.PS_APP_URL || '', APP_DATEN = APP_URL || DIREKT ? fs.readFileSync(process.env.PS_APP_DATEN, 'utf8') : '';
export const direktDa = !!DIREKT;
/** In der App heißt die „Kopie“ des Entwurfs „Lesung“ (direkt-bauen.py, WORTE). Diese Proben vergleichen mit den Sätzen des Hefts: Hier kommen die Worte der Seite zurück in die der Kopie. */
export const wieKopie = t => (direktDa ? String(t == null ? '' : t).replace(/Der letzte Stand bleibt erhalten/g, 'Die Kopie bleibt erhalten').replace(/mit demselben Stand/g, 'auf derselben Kopie').replace(/\bLesung\b/g, 'Kopie') : t);
const auspacken = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); };
const IM_RAHMEN = new Set(['evaluate', 'evaluateHandle', 'waitForFunction', 'waitForSelector', '$', '$$', '$eval', '$$eval', 'locator', 'click', 'dblclick', 'tap', 'fill', 'hover', 'focus', 'press', 'type', 'check', 'textContent', 'innerText', 'innerHTML', 'isVisible', 'dispatchEvent', 'getAttribute']);
let SERVER = null;
/* Teile des Überblicks unter dem Rand rechnet der Browser erst beim Hinkommen (stil-zz6-ueberblick.css) ; innerText wäre dort leer. Die Proben lesen alles, deshalb hier sichtbar, auf der direkten Seite und auf dem Muster. Die echte Seite prüft test-28, U10. */
const ALLES_LESBAR = () => { try { const s = new CSSStyleSheet(); s.replaceSync('.uebers>.teil,.uebers .uebs{content-visibility:visible!important}'); document.adoptedStyleSheets = [s]; } catch (e) { /* nur für die Probe */ } };
/** Was eine Probe den Daten hinzufügt (Schalter, die die App mit der Lesung schickt): mitD3.ruhe = true, dann T.p.reload(). */
export const mitD3 = {};
async function oeffneDirekt(p) {
  if (!SERVER) SERVER = await (await import('../direkt-pruefstand.mjs')).start(path.resolve(DIREKT));
  const P = JSON.parse(APP_DATEN), K = ['d1', 'd2', 'd3'].map(k => auspacken(P[k])).find(b => b.kern && b.kern.jetzt), ms = K.kern.jetzt * 6e4, gelesen = new Date(ms).toISOString();
  await p.addInitScript(t0 => { const D = Date, v = t0 - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + v); } static now() { return D.now() + v; } }; }, ms + 3000);
  await p.addInitScript(ALLES_LESBAR);
  let r = null;
  const suche = async () => { for (let i = 0; i < 900; i++) { for (const f of p.frames()) { if (!/\/stadt\.html$/.test(f.url().split('?')[0])) continue; try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === '')) return (r = f); } catch (e) { /* der alte Rahmen geht gerade */ } } await p.waitForTimeout(100); } throw new Error('die direkte Seite ist nicht aufgegangen'); };
  const auf = async () => { await p.waitForFunction(() => window.POST && POST.some(m => m.art === 'bereit'), null, { timeout: 30000 }); await p.evaluate(m => schick(m), { art: 'stand', gelesen, quelle: 'direkt', d1: P.d1, d2: P.d2, d3: Object.keys(mitD3).length ? JSON.stringify({ ...auspacken(P.d3), ...mitD3 }) : P.d3, nichtGelesen: [] }); return suche(); };
  await p.goto(SERVER.url); await auf();
  return new Proxy(p, { get(t, k) {
    if (k === 'reload') return async () => { await t.reload(); await auf(); };
    if (!IM_RAHMEN.has(k)) return typeof t[k] === 'function' ? t[k].bind(t) : t[k];
    return async (...a) => { try { return await r[k](...a); } catch (e) { if (!/detached|destroyed|navigation/i.test(String(e.message))) throw e; await suche(); return r[k](...a); } };
  } });
}
// Eine Bedingung als Text wird hier zur Funktion: Unter den Regeln der App darf die Seite keinen Text als Programm ausführen (kein eval),
// und die Probe soll diese Regeln nicht abschalten müssen.
export const alsFn = f => (typeof f === 'string' ? new Function('return (' + f + ')') : f);
/** Öffnet die Seite und gibt zurück, womit die Probe weiterarbeitet: die Seite selbst, bei PS_DIREKT dieselbe Seite mit dem Blick in den Rahmen der Stadt. */
export async function oeffne(p, html) {
  if (DIREKT) return oeffneDirekt(p);
  if (!APP_URL) { await p.addInitScript(ALLES_LESBAR); await p.goto('file://' + html); return p; }
  await p.addInitScript(d => { try { if (location.pathname.startsWith('/planspiel-fassung')) sessionStorage.setItem('josan-planspiel-fassung', d); } catch (e) { /* ohne Ablage zeigt die Seite ihre Meldung */ } }, APP_DATEN);
  await p.goto(APP_URL); return p;
}
export async function probe(test, datei, lauf) {
  const html = path.resolve(datei || process.argv[2] || path.join(WURZEL, 'JOSAN-Planspiel-echt.html')), aus = process.env.PS_BILDER || path.join(HIER, 'bilder'); fs.mkdirSync(aus, { recursive: true });
  const b = await chromium.launch(), alles = [];
  for (const [w, h] of GROESSEN) {
    const p0 = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700 }), fehler = [], ok = []; let nn = 0;
    p0.on('pageerror', e => fehler.push('Seite: ' + String(e.message).slice(0, 200))); p0.on('console', m => { if (m.type() === 'error') fehler.push('Konsole: ' + m.text().slice(0, 200)); });
    /* Am Telefon liegt, was nur informiert, in geschlossenen Gruppen (kurz.js) ; innerText wäre dort leer. Die Proben lesen alles, deshalb hier offen. Geschlossen, wie es die Person sieht, prüfen test-53, test-56 und test-58 */
    if (!/^test-(53-schmal|56|58)/.test(test)) await p0.addInitScript(() => { window.KURZ_OFFEN = 1; });
    const p = await oeffne(p0, html); await p.waitForFunction(alsFn('window.FERTIG===1'), null, { timeout: 90000 }); await p.waitForTimeout(400);
    const fassung = await p.evaluate('window.VERSION||""');
    const T = {
      p, w, h, klein: w < 700, fassung,
      tu: async (d, ms = 300) => { await p.evaluate((d) => act(d), await T.id(d)); await p.waitForTimeout(ms); },
      /* „fallId:~abgesagt“ heißt: der erste Fall dieser Art. In der App tragen die Fälle den Namen ihrer Baustelle, und der wechselt mit den Daten. */
      id: async (d) => { const m = /^(.*:)~([\w-]+)$/.exec(d); if (!m) return d; const id = await p.evaluate((a) => ((faelle().find(f => f.id.startsWith(a)) || FALL.find(f => f.id.startsWith(a)) || {}).id || ''), m[2]); if (!id) throw new Error('In diesen Daten gibt es keinen Fall der Art „' + m[2] + '“'); return m[1] + id; },
      js: (f, a) => p.evaluate(f, a),
      warte: (f, ms = 30000) => p.waitForFunction(alsFn(f), null, { timeout: ms }),
      /* In der App steht die Fassung im Blatt des Knopfs ⓘ. Auf den Beweisbildern liegt sie sichtbar unten (html.beweis): Jedes Bild trägt seine Fassung. */
      bild: async (name) => { await p.evaluate(() => document.documentElement.classList.add('beweis')); const f = path.join(aus, `${test}-${w}-${String(++nn).padStart(2, '0')}-${name}.png`); await p.screenshot({ path: f }); return f; },
      pruefe: (was, wahr, mehr = '') => { ok.push([!!wahr, was, mehr]); if (!wahr) { fehler.push('NICHT ERFÜLLT: ' + was + (mehr ? ' (' + mehr + ')' : '')); if (process.env.PS_LAUT) console.log('!! ' + was + (mehr ? ' (' + mehr + ')' : '')); } },
      text: (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel),
      rechnet: async (ms = 120000) => { await p.waitForFunction(alsFn('R.laeuft===0'), null, { timeout: ms }); await p.waitForTimeout(350); },
      /* ein Weg des offenen Falls, der Personen UND ein Fahrzeug braucht: Haben alle ein eigenes Auto, fallen in der Probe so lange die Autos der Wege aus, bis einer eins braucht. → Nummer des Wegs oder -1 */
      wegMitWagen: async (ms = 240000) => { for (let r = 0; r < 12; r++) { await p.waitForFunction(() => !!opts() && R.laeuft === 0, null, { timeout: ms }); const q = await p.evaluate(() => { const l = opts(), i = l.findIndex(o => o.x.f.length && o.x.p.length), o = l.find(o => o.x.p.length), s = o && o.x.wahl.find(s => s.fz && s.fz.art === 'bleibt' && s.fz.f >= 0); return { i, weg: s ? s.fz.f : -1 }; }); if (q.i >= 0 || q.weg < 0) return q.i; await T.tu('anSetz:fz:' + q.weg, 500); await T.rechnet(ms); } return -1; },
      klick: async (sel, ms = 350) => { await p.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error('nicht gefunden: ' + s); e.click(); }, sel); await p.waitForTimeout(ms); },
      zeig: async (sel, y = 0) => { await p.evaluate(([s, y]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); const a = document.getElementById('seite'); if (a) a.scrollTop = y; if (y && innerWidth < 951) scrollBy(0, y); }, [sel, y]); await p.waitForTimeout(200); },
      hin: async (sel, wo = 'center') => { await p.evaluate(([s, wo]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: wo }); }, [sel, wo]); await p.waitForTimeout(250); },
      /* nur an der direkten Seite: eine Nachricht der App schicken ; wie oft hat die Seite die App nach „art“ gefragt? ; Anfragen an fremde Rechner (die eigenen Dateien der Seite zählen nicht) */
      app: async (m, ms = 250) => { await p0.evaluate(m => schick(m), m); await p.waitForTimeout(ms); }, gefragt: art => p0.evaluate(a => POST.filter(m => m.art === a).length, art), letzte: art => p0.evaluate(a => POST.filter(m => m.art === a).pop() || null, art),
      fremd: () => p.evaluate(() => performance.getEntriesByType('resource').filter(r => !/^(data|blob|file):/.test(r.name) && !(/^https?:/.test(location.protocol) && r.name.startsWith(location.origin + '/'))).length),
      hat: async (sel, t) => (await p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel)).includes(t),
    };
    await lauf(T); alles.push({ breite: w, fassung, proben: ok.length, erfuellt: ok.filter(q => q[0]).length, fehler, liste: ok.map(q => [q[0], q[1]]) }); await p.close();
  }
  await b.close(); if (SERVER) { SERVER.zu(); SERVER = null; } const bericht = l => JSON.stringify({ test, datei: path.basename(html), am: new Date().toISOString(), ergebnis: l }, null, 1);
  if (!NUR) fs.writeFileSync(path.join(aus, test + '.json'), bericht(alles));
  else {
    const teil = w => path.join(aus, test + '.' + w + '.teil.json'); fs.writeFileSync(teil(NUR), bericht(alles));
    /* der andere Teil derselben Fassung ist schon da: zusammenlegen */
    const l = [1440, 390].map(w => { try { return JSON.parse(fs.readFileSync(teil(w), 'utf8')).ergebnis[0]; } catch (e) { return null; } }); if (l.every(Boolean) && l[0].fassung === l[1].fassung) fs.writeFileSync(path.join(aus, test + '.json'), bericht(l));
  }
  for (const r of alles) console.log(test, r.breite, r.fassung, r.erfuellt + '/' + r.proben, r.fehler.length ? 'FEHLER ' + JSON.stringify(r.fehler.slice(0, 6)) : 'in Ordnung');
  /* eine Probe mit einem Fehler endet auch als Programm mit einem Fehler */
  if (alles.some(r => r.fehler.length)) process.exitCode = 1;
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
/** Rechnet einen Fall der Bezugsminute mit dem vollen Rechenkern der Seite nach: Weg A oder B, Antwort um „um“, Fahrt von N Minuten. Rein lesend, nichts daran ändert die Seite.
    → { wer, ankunft, spaet, gerettet, verloren, gedeckt } oder { fehlt }. „wer“: Der Kern schlägt für diesen Fall dieselbe Person vor (Weg A als ersten Weg, Weg B unter seinen drei Wegen). */
export async function bezugKern(T, weg, um, N) {
  return T.js(([weg, um, N]) => {
    const D = ZUSATZ.bew, K = ZUSATZ.kern, id = Object.keys(K.eo).find(k => K.eo[k] === D.schicht.obj[0]), e = K.welt.engagements.find(x => x.engagementId === id); if (!e) return { fehlt: 'Die Schicht liegt nicht in der gelesenen Woche' };
    const P = m => 'p' + String(K.p.indexOf(m)).padStart(3, '0'), t = String(D.schicht.tag), TAG = /^\d\d\./.test(t) ? t.split('.').reverse().join('-') : t, A = P(D.kandidaten[0].ma), wer = weg === 'B' ? (D.kandidaten[1] ? P(D.kandidaten[1].ma) : null) : A;
    RECHNER.los({ kern: K, bs: BS.map(b => b.n), ma: MA.map(m => m.n) });
    const q = KERN.rechnen({ heute: K.heute, jetzt: KERN.berlinMinuten(TAG, um), gruppen: null, huellen: K.huellen, ln: null, katalog: null, stand: { weeks: [{ tag: 'x' }], ...(weg === 'B' ? { fremdPlus: [A] } : {}) }, wege: (p, en) => (en.engagementId === id ? { minuten: N, km: null, quelle: 'Probe' } : null) },
      [{ art: 'ausfall', personId: P(D.aus), von: TAG, bis: TAG }], { anzahl: 3 });
    if (!q.gelesen || !q.optionen.length) return { fehlt: q.grund || 'kein Vorschlag' };
    const o = q.optionen.find(x => x.schritte[0].personId === wer) || q.optionen[0], w = o._o.wahl.find(x => x.engagementId === id), b = w && w.besetzung.find(x => x.neu); if (!w || !b) return { fehlt: 'Die Schicht steht nicht im Weg' };
    return { wer: o.schritte[0].personId === wer, minuten: N, ankunft: b.fahrt.ankunft == null ? null : KERN.berlinTeile(b.fahrt.ankunft).uhr, spaet: w.beginn - e.segment.von, gerettet: o.minutenGerettet, verloren: D.zeit.minuten - o.minutenGerettet, gedeckt: o.lage.minutenGedeckt };
  }, [weg, um, N]);
}
/* Eine Welt, in der zwei Baustellen dieselbe Person verlangen: Seit bei Gleichstand die Person mit weniger offenen Punkten vorgeht, streitet sich in der Musterwoche niemand mehr.
   Die Probe sucht dann einen Ausfall, der den Streit schafft, und setzt ihn als Annahme. Gibt die Nummer der Person zurück, oder -1. */
export const streitSetzen = async (T) => { const n = 120;
  for (let i = 0; i < n; i++) { let q = null; for (let k = 0; k < 200 && !q; k++) { q = await T.js(i => { const e = R.hole({ art: 'einzeln' }, { ...AN.s(), aus: [i] }, 1); return e ? { dp: e.l && e.doppelt ? e.doppelt.length : 0, weg: e.naiv ? e.naiv.weg : 0, mehr: e.naiv ? e.zusammen > e.naiv.summe : false } : null; }, i); if (!q) await T.p.waitForTimeout(40); }
    if (q && q.dp && q.weg && q.mehr) { await T.js(i => act('anSetz:aus:' + i), i); await T.rechnet(240000); return i; } } return -1; };
