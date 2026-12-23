// EINE ZUSAGE IST KEINE ABFAHRT, zweiter Ort (Vertrag « direkt », Zeile 45): die Kette Übernehmen → Zusage → Abfahrt.
//   node abfahrt-uebernahme.mjs <ordner>/seite.html [bilder-ordner]      (Seite vorher mit montieren.py bauen)
// Kein fester Fall: Die Probe sucht in den gerechneten Fällen je einen Weg, dessen Prüfliste das Bett, das Fahrzeug oder den Weg offen lässt,
// und einen Weg ohne offenen Punkt (Gegenprobe). Alle sagen zu ; danach wird « Abfahrt » verlangt, über den Knopf der Seite, wenn es ihn gibt.
// Nur Kilometer DIESER Person zählen (Tankanfrage, gemessene Strecke) ; das Mittel der Kollegen und eine nicht gelesene Entfernung sperren (C4, 23.12.). « Weg unbekannt » nimmt der Seite die Entfernung (KOSTEN.fahrMin → null).
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const datei = path.resolve(process.argv[2]), bilder = process.argv[3] ? path.resolve(process.argv[3]) : ''; if (bilder) fs.mkdirSync(bilder, { recursive: true });
const { FAHRT_REGEL, fahrMinuten, vorlaufMinuten } = await import('../../src/modules/fahrgemeinschaft/fahrzeit.js');
const FAELLE = [['alles ok', null, 0], ['Bett nicht vergeben', 'Unterkunft', 0], ['Fahrzeug nicht bestätigt', 'Fahrzeug und Plätze', 0], ['Weg unbekannt', 'Weg', 1, 'nicht gelesen'], ['nur Mittel der Kollegen', 'Weg', 0, 'nur geschätzt']];
const CHROM = process.env.CHROMIUM || '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(CHROM) ? { executablePath: CHROM } : {}), aus = [];
await Promise.all([1440, 390].flatMap((w) => FAELLE.map(async ([name, punkt, ohneWeg, wort], nr) => {
  const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700 }), fehler = []; p.on('pageerror', (e) => fehler.push('Seite: ' + String(e.message).slice(0, 160)));
  await p.goto('file://' + datei); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
  const r = await p.evaluate(async ([punkt, ohneWeg, wort]) => {
    if (ohneWeg) KOSTEN.fahrzeit = KOSTEN.fahrMin = () => null;
    for (const f of REST.f) {
      if (!GERECHNET(f.id)) continue; act('fallId:' + f.id); for (let i = 0; i < 80 && (!RF() || R.laeuft); i++) await new Promise((z) => setTimeout(z, 200));
      const l = RF() && RF().gelesen ? ALT(RF()) : [];
      for (let i = 0; i < l.length; i++) {
        if (l[i].x.statisch || !l[i].x.wahl.length) continue; const offen = NEHMEN.pruefliste(l[i]).filter((q) => q[1] !== 'ok'), hat = offen.find((q) => q[0] === punkt);
        if (punkt ? !hat || (wort && !hat[2].includes(wort)) : offen.length) continue;
        const x = NEHMEN.los(f.id, i); if (!x.ok) continue; const g = AN.genommen[x.index]; g.per.forEach((q, k) => NEHMEN.antwort(x.index, k, true));
        return { fall: f.id, weg: i, index: x.index, offen: offen.map((q) => q[0] + ': ' + q[2]), zugesagt: g.per.every((q) => q.stand === 'ja') };
      }
    }
    return null;
  }, [punkt, ohneWeg, wort || '']);
  if (!r) fehler.push('in diesen Daten kein passender Weg: nicht geprüft'); else {
    if (!r.zugesagt) fehler.push('die Zusage ist nicht angekommen');
    await p.waitForTimeout(400); const vorher = await p.evaluate(() => document.getElementById('fenster').innerText);
    const knopf = p.locator(`#fenster [data-do^="nweiter:${r.index}:"]:not([disabled])`).first(), da = await knopf.count(); if (da) { await knopf.scrollIntoViewIfNeeded(); if (bilder) await p.screenshot({ path: path.join(bilder, `uebernahme-${nr}-${w}.png`) }); if (w < 700) await knopf.tap(); else await knopf.click(); }
    const los = await p.evaluate((i) => { const v = AN.genommen[i].ist.length; if (!v) NEHMEN.weiter(i, 0); return { knopf: v, text: (AN.genommen[i].ist[0] || {}).t || '' }; }, r.index);
    if (!punkt) { if (!los.knopf) fehler.push('Abfahrt geht nicht auf, obwohl nichts offen ist'); }
    else {
      if (los.knopf) fehler.push(`nach der Zusage: Knopf gedrückt, « ${los.text} », obwohl offen ist: ${r.offen.find((q) => q.startsWith(punkt)).slice(0, 130)}`);
      else if (los.text) fehler.push('Knopf gesperrt, aber die Handlung selbst geht durch: ' + los.text);
      if (!/(Abfahrt|losfahren)[^\n]{0,60}(gesperrt|geschlossen|nicht|erst)|vor der Abfahrt/i.test(vorher)) fehler.push('das Fenster sagt nicht, was vor der Abfahrt fehlt');
    }
  }
  aus.push([name, w, fehler, r]); await p.close();
})));
// die eine Regel: jede Fahrzeit der Seite ist die der App, für jede gelesene Entfernung ; ohne Regel: nicht gelesen
{ const p = await b.newPage(), f = []; await p.goto('file://' + datei); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
  const m = await p.evaluate(() => { const Z = ZUSATZ.kern, l = [], alle = [...new Set(Z.km.map((q) => q[1]))]; for (const pp of new Set(Z.km.map((q) => Z.p[+String(q[0]).slice(1)]))) for (const o of alle) { const s = KOSTEN.strecke(pp, o); l.push([s.art, s.km, KOSTEN.fahrzeit(pp, o)]); } const r = ZUSATZ.bew.fahrtRegel, v = AN.kmh; ZUSATZ.bew.fahrtRegel = null; AN.kmh = null; const q = Z.km[0], ohne = KOSTEN.fahrzeit(Z.p[+String(q[0]).slice(1)], q[1]); ZUSATZ.bew.fahrtRegel = r; AN.kmh = v; return { l, ohne, r }; });
  const eigen = m.l.filter((x) => x[0] === 'eigen' || x[0] === 'gemessen'), koll = m.l.filter((x) => x[0] === 'geschaetzt');
  if (JSON.stringify(m.r) !== JSON.stringify(FAHRT_REGEL)) f.push('Regel der Daten ist nicht die der App'); if (!eigen.length || !koll.length) f.push('nichts zu prüfen');
  for (const [, km, z] of eigen) if (z !== vorlaufMinuten(km)) f.push(`${km} km: Seite ${z}, App ${vorlaufMinuten(km)}`); if (m.ohne !== null) f.push('ohne Regel doch eine Fahrzeit'); if (fahrMinuten(50) !== 60) f.push('Regel');
  aus.push([`eine Regel (${eigen.length} eigene, ${koll.length} nur Kollegen)`, 1440, f, null]); await p.close(); }
await b.close();
for (const [n, w, f, r] of aus.sort((x, y) => (x[0] + x[1] < y[0] + y[1] ? -1 : 1))) console.log(f.length ? 'ROT  ' : 'GRÜN ', w, n, r ? `(Fall ${r.fall}, Weg ${r.weg + 1})` : '', f.length ? '→ ' + f.join(' ; ') : '');
const rot = aus.filter((x) => x[2].length).length; console.log(`${aus.length - rot}/${aus.length} grün`); process.exitCode = rot ? 1 : 0;
