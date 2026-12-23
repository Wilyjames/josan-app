// EINE ZUSAGE IST KEINE ABFAHRT (Vertrag « direkt », Zeile 45). Probe an der wirklich geöffneten Seite, 1440 und 390.
//   python3 montieren.py <bus>/docs/plan-1217/planspiel-direkt-1223 <ordner> && node abfahrt.mjs <ordner>/seite.html [bilder-ordner]
// Die Zusage ist in jedem Fall da. Geändert wird nur das Urteil des Bauers « bew » (Z_bew.abfahrt, auf dieselben Gründe wie gesamtPruefen).
// Fehlt eine Bedingung: kein « unterwegs », keine Ankunft, keine zurückgewonnenen Stunden ; Abfahrt gesperrt und der Grund genannt.
// Gegenprobe « alles gut »: dann MUSS die Abfahrt aufgehen (sonst wäre « immer zu » auch grün).
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright');
const quelle = path.resolve(process.argv[2]), bilder = process.argv[3] ? path.resolve(process.argv[3]) : '', html = fs.readFileSync(quelle, 'utf8');
if (bilder) fs.mkdirSync(bilder, { recursive: true });
const RE = /(<script type="text\/plain" id="d3">)([^<]*)(<\/script>)/, d3 = JSON.parse(zlib.inflateRawSync(Buffer.from(RE.exec(html)[2], 'base64')).toString('utf8'));
const h = JSON.parse(zlib.inflateRawSync(Buffer.from(/id="d1">([^<]*)</.exec(html)[1], 'base64')).toString('utf8'));
const auto = h.o.findIndex((o) => o && o.a === 'wagen'), wagen = auto >= 0 ? auto : (typeof h.fz[0] === 'number' ? h.fz[0] : 0);
// K8, 23.12.: das Urteil des Bauers « bew ». Projekt ohne Zuordnung hält das Team nicht auf, bleibt aber sichtbar ; die Ankunft ist geschätzt, nie belegt.
const PROJEKT = [['Projekt', 'Projektzuordnung nicht gelesen'], ['Projekt', 'keine LV-Position angegeben']], REGEL = { kmh: 50, puffer: 15 };
const KM40 = { minuten: 48, vorlauf: 63, km: 40, art: 'anfrage', text: 'geschätzt aus 40 km' };
const urteil = (b, fahrt, zu = [], daneben = PROJEKT, o = {}) => { const g = [...zu, ...(fahrt ? [] : [['Fahrt', 'Fahrzeit nicht gelesen']])]; b.fahrtRegel = REGEL; b.fahrzeug = wagen; b.abfahrt = { offen: !g.length, zustand: 'zu_bestaetigen', gruende: g, daneben, fahrt, empfohlen: fahrt ? '04:57' : null }; b.ankunft = { belegt: false, stand: fahrt ? 'geschätzt' : 'nicht gelesen', uhr: fahrt ? '06:36' : null, spaetestens: b.schicht.von, ...o }; };
export const FAELLE = {
  'Urteil: km gelesen, Projekt offen': { offen: true, muss: [/geschätzt aus 40 km/, /hält die Abfahrt nicht auf \| Projekt: Projektzuordnung nicht gelesen/, /Ankunft geschätzt 06:36 Uhr/, /empfohlene Abfahrt 04:57 Uhr \(mit 15 Min\. Puffer\)/], nie: /belegt|Alles ist bereit/, setz: (b) => urteil(b, KM40) },
  'Urteil: bestätigte Fahrgemeinschaft': { offen: true, muss: [/bestätigte Fahrgemeinschaft, Abfahrt 04:10 Uhr/, /Ankunft geschätzt 07:38 Uhr/], nie: /belegt/, setz: (b) => urteil(b, { minuten: 110, km: null, art: 'fahrgemeinschaft', text: 'bestätigte Fahrgemeinschaft, Abfahrt 04:10 Uhr' }) },
  'Urteil: keine km': { grund: /Fahrzeit nicht gelesen/, muss: [/Projektzuordnung nicht gelesen/], nie: /geschätzt aus|Ankunft geschätzt|Ankunft um/, setz: (b) => urteil(b, null) },
  'alles gut': { offen: true, nie: /Projekt: /, setz: (b) => urteil(b, KM40, [], []) },
  'Bett fehlt': { grund: /Bett: Kein Bett/, setz: (b) => urteil(b, KM40, [['Bett', 'Kein Bett in den erfassten Unterkünften']]) },
  'Fahrzeug blockiert': { grund: /Fahrzeug: TÜV/, setz: (b) => { urteil(b, KM40, [['Fahrzeug', 'TÜV abgelaufen']]); b.fahrzeug = null; } },
  'länger als die Schicht': { grund: /länger als die Schicht/, setz: (b) => urteil(b, { ...KM40, minuten: 600, vorlauf: 615, km: 500, text: 'geschätzt aus 500 km' }, [['Fahrt', 'Die Fahrt dauert länger als die Schicht']]) },
  'ohne Urteil (alte Daten)': { grund: /Fahrzeug|Fahrt/, setz: (b) => { delete b.abfahrt; } },
};
const LOS = /macht sich auf den Weg|verlässt den Hof|Ersatz unterwegs|Probe · Abfahrt\b(?!.*gesperrt)|ist auf „[^“]*“ angekommen|Ankunft auf „|kommt an\b|sind wieder gedeckt|ist besetzt/;
const ZU = /Abfahrt[^.|]{0,40}(gesperrt|geschlossen|nicht frei|bleibt zu)|(kann|können|darf) (so )?(noch )?nicht (los|ab)fahren/i;
const CHROM = process.env.CHROMIUM || '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(CHROM) ? { executablePath: CHROM } : {}), aus = []; const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'abfahrt-'));
await Promise.all(Object.entries(FAELLE).map(async ([name, f], nr) => {
  const d = structuredClone(d3); f.setz(d.bew); const datei = path.join(tmp, nr + '.html'); fs.writeFileSync(datei, html.replace(RE, (_, a, x, z) => a + zlib.deflateRawSync(Buffer.from(JSON.stringify(d))).toString('base64') + z));
  for (const w of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700 }), fehler = []; p.on('pageerror', (e) => fehler.push('Seite: ' + String(e.message).slice(0, 160)));
    await p.goto('file://' + datei); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
    const lies = async (t) => { await p.evaluate((t) => act('bezugT:' + t), t); await p.waitForTimeout(450); return p.evaluate(() => ({ t: ['meldung', 'seite', 'schilder'].map((i) => (document.getElementById(i) || { innerText: '' }).innerText.replace(/\s*\n\s*/g, ' | ')).join(' ## '), w: document.getElementById('werte').innerText.replace(/\s+/g, ' ') })); };
    const bei = {}; for (const t of [40, 47, 57]) { bei[t] = await lies(t); if (bilder && t === 40) await p.screenshot({ path: path.join(bilder, `abfahrt-${nr}-${w}.png`) }); }
    const alles = Object.values(bei).map((x) => x.t).join(' ## '), los = [40, 47, 57].filter((t) => LOS.test(bei[t].t)), vor = d.bew.lage.nach.text.gedeckt;
    for (const m of f.muss || []) if (!m.test(alles)) fehler.push('fehlt: ' + m); if (f.nie && f.nie.test(alles)) fehler.push('darf nicht dastehen: ' + f.nie.exec(alles)[0]);
    if (f.offen) { if (!LOS.test(bei[40].t + bei[47].t)) fehler.push('Abfahrt geht nicht auf, obwohl alles da ist'); }
    else {
      for (const t of los) fehler.push(`Sekunde ${t}: « ${LOS.exec(bei[t].t)[0]} »`);
      if (!ZU.test(alles)) fehler.push('nirgends steht, dass die Abfahrt gesperrt ist'); else if (!f.grund.test(alles.slice(Math.max(0, alles.search(ZU) - 200), alles.search(ZU) + 300))) fehler.push('der Grund steht nicht dabei');
      if (!bei[47].w.includes(vor)) fehler.push(`gedeckte Stunden steigen ohne Abfahrt (${bei[47].w.slice(0, 40)}, vorher ${vor})`);
    }
    aus.push([name, w, fehler]); await p.close();
  }
}));
await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
for (const [n, w, f] of aus.sort((x, y) => (x[0] + x[1] < y[0] + y[1] ? -1 : 1))) console.log(f.length ? 'ROT  ' : 'GRÜN ', w, n, f.length ? '→ ' + f.join(' ; ') : '');
const rot = aus.filter((x) => x[2].length).length; console.log(`${aus.length - rot}/${aus.length} grün · ${/const VERSION="([^"]+)"/.exec(html)?.[1] || '?'}`); process.exitCode = rot ? 1 : 0;
