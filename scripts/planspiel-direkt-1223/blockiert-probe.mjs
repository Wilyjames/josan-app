// C4-ABNAHME-2 · « Geklärt (Probe) » auf etwas BLOCKIERTEM (nicht nur « noch zu bestätigen »), und der Umfang von « Material für diese Schichten ».
//   node blockiert-probe.mjs <seite.html>      Die Daten enthalten keinen solchen Weg: die Probe sperrt Fahrzeug, Material oder Bett selbst, nach der Zusage.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; const { chromium } = createRequire(import.meta.url)('playwright');
const C = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(C) ? { executablePath: C } : {}), aus = [];
for (const w of [1440, 390]) for (const was of ['Fahrzeug', 'Material', 'Unterkunft']) {
  const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700 }); await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
  const r = await p.evaluate(async (was) => { for (const f of REST.f) { if (!GERECHNET(f.id)) continue; act('fallId:' + f.id); for (let i = 0; i < 80 && (!RF() || R.laeuft); i++) await new Promise((z) => setTimeout(z, 200)); const l = RF() && RF().gelesen ? ALT(RF()) : [];
    for (let i = 0; i < l.length; i++) { if (l[i].x.statisch || !l[i].x.wahl.length || NEHMEN.vorAbfahrt(l[i]).length) continue; const x = NEHMEN.los(f.id, i); if (!x.ok) continue; const g = AN.genommen[x.index], o = JSON.parse(JSON.stringify(g.o)); g.o = o;
      if (was === 'Fahrzeug') for (const s of o.x.wahl) s.fz = { ...(s.fz || { f: 0, fahrer: 0 }), art: 'uebergabe', sicher: false, text: 'Fahrzeug blockiert: TÜV abgelaufen' }; else o.x.bed.find((q) => q.key === was.toLowerCase()).d = 'rot';
      g.per.forEach((q, k) => NEHMEN.antwort(x.index, k, true)); NEHMEN.zeig(x.index); return { fall: f.id, i, index: x.index, offen: NEHMEN.offenG(g) }; } } return null; }, was);
  if (!r) { aus.push([w, was, ['kein Weg ohne offenen Punkt: nicht geprüft']]); await p.close(); continue; } const f = []; if (!r.offen.length) f.push('blockiert, aber die Abfahrt ist frei');
  const k = p.locator('#fenster [data-do^="nklar:"]').first(); if (await k.count()) { await k.scrollIntoViewIfNeeded(); if (w < 700) await k.tap(); else await k.click(); await p.waitForTimeout(200); const los = await p.locator(`#fenster [data-do^="nweiter:${r.index}:"]:not([disabled])`).count(); if (los) f.push(`« ${r.offen[0].join(': ').slice(0, 90)} »: ein Klick auf « Geklärt (Probe) » öffnet die Abfahrt`); }
  aus.push([w, was, f]); await p.close();
}
await b.close(); for (const [w, n, f] of aus) console.log(f.length ? 'ROT  ' : 'GRÜN ', w, n, 'blockiert', f.length ? '→ ' + f.join(' ; ') : ''); const rot = aus.filter((x) => x[2].length).length; console.log(`${aus.length - rot}/${aus.length} grün`); process.exitCode = rot ? 1 : 0;
