// EINE ZUSAGE IST KEINE ABFAHRT (Vertrag « direkt », Zeile 45). Probe an der wirklich geöffneten Seite, 1440 und 390.
//   python3 montieren.py <bus>/docs/plan-1217/planspiel-direkt-1223 <ordner> && node abfahrt.mjs <ordner>/seite.html [bilder-ordner]
// Die Zusage ist in jedem Fall da. Geändert wird nur, was die App über Bett, Fahrzeug und Weg weiß (Z_bew der Seite).
// Fehlt eine Bedingung: kein « unterwegs », keine Ankunft, keine zurückgewonnenen Stunden ; Abfahrt gesperrt und der Grund genannt.
// Gegenprobe « alles gut »: dann MUSS die Abfahrt aufgehen (sonst wäre « immer zu » auch grün).
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright');
const quelle = path.resolve(process.argv[2]), bilder = process.argv[3] ? path.resolve(process.argv[3]) : '', html = fs.readFileSync(quelle, 'utf8');
if (bilder) fs.mkdirSync(bilder, { recursive: true });
const RE = /(<script type="text\/plain" id="d3">)([^<]*)(<\/script>)/, d3 = JSON.parse(zlib.inflateRawSync(Buffer.from(RE.exec(html)[2], 'base64')).toString('utf8'));
const h = JSON.parse(zlib.inflateRawSync(Buffer.from(/id="d1">([^<]*)</.exec(html)[1], 'base64')).toString('utf8'));
const auto = h.o.findIndex((o) => o && o.a === 'wagen'), wagen = auto >= 0 ? auto : (typeof h.fz[0] === 'number' ? h.fz[0] : 0);
const bruecke = (b, key, wert) => { const q = b.bruecken.find((x) => x.key === key); if (q) q.vorher = q.danach = wert; };
const gut = (b) => { b.bruecken.forEach((q) => { q.vorher = q.danach = 'gut'; }); b.nichtGelesen = []; b.fahrzeug = wagen; Object.assign(b.bett, { stand: 'nein', kandidat: false, gruende: [] }); (b.optionen[0] || {}).zuBestaetigen = []; };
export const FAELLE = {
  'alles gut': { offen: true, setz: gut },
  'Bett fehlt': { grund: /Bett|Unterkunft/, setz: (b) => { gut(b); Object.assign(b.bett, { stand: 'kandidat', kandidat: true, unterkuenfte: 0 }); bruecke(b, 'unterkunft', 'rot'); } },
  'Fahrzeug blockiert': { grund: /Fahrzeug|Fahrer/, setz: (b) => { gut(b); b.fahrzeug = null; bruecke(b, 'fahrzeug', 'rot'); } },
  'Weg unbekannt': { grund: /Fahrzeit|Weg|Strecke/, setz: (b) => { gut(b); b.nichtGelesen = ['Fahrzeiten']; bruecke(b, 'fahrt', null); } },
  'wie gelesen': { grund: /Fahrzeug|Fahrer/, setz: () => {} },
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
