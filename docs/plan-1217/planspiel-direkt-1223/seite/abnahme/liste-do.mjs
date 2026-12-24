// Alle Handgriffe (data-do) der Seite und der kürzeste Weg zu jedem. Ordre 24.12.: nichts geht verloren, zwei Klicks genügen.
//   PS_NUR=1440|390 PS_DIREKT=… PS_APP_DATEN=… node abnahme/liste-do.mjs <aus.json>          Liste aufnehmen
//   node abnahme/liste-do.mjs --vergleich <vorher.json> <nachher.json>                      was fehlt, was weiter weg liegt
// Ein Handgriff ist das Wort vor dem Doppelpunkt. Von jedem wird je Tiefe ein Vertreter geklickt (modus, seite, mehr, menue, ebenen: jeder Wert). Jeder Weg beginnt auf einer frischen Seite.
import fs from 'node:fs';
const a = process.argv.slice(2);
if (a[0] === '--vergleich') {
  const [v, n] = [a[1], a[2]].map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), rot = [];
  for (const [k, e] of Object.entries(v.griffe)) { const m = n.griffe[k]; if (!m) rot.push(`${k} FEHLT (vorher: ${e.weg.join(' › ') || 'sofort'})`); else if (m.tiefe > Math.max(2, e.tiefe)) rot.push(`${k} ${m.tiefe} Klicks (vorher ${e.tiefe}): ${m.weg.join(' › ')}`); }
  for (const r of rot) console.log('ROT ' + r);
  console.log(`${v.breite}: vorher ${Object.keys(v.griffe).length}, nachher ${Object.keys(n.griffe).length}, neu ${Object.keys(n.griffe).filter(k => !v.griffe[k]).join(' ') || 'keiner'}\n${Object.keys(v.griffe).length - rot.length}/${Object.keys(v.griffe).length} in Ordnung`);
  process.exit(rot.length ? 1 : 0);
}
const aus = a[0], TIEF = +(process.env.LISTE_TIEFE || 2), JEDER = new Set(['modus', 'seite', 'mehr', 'menue', 'ebenen', 'ansicht']);
process.argv[2] = 'muster.html'; const { probe } = await import('./lib.mjs');
await probe('liste-do', 'muster.html', async T => {
  // sichtbar = hat Fläche und ist nicht versteckt ; auch was man erst durch Rollen sieht. Titel, die auf- und zuklappen (summary, aria-expanded ohne data-do), sind Wege, keine Handgriffe.
  const sieht = () => T.p.evaluate(() => {
    const ok = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true, opacityProperty: true })); };
    const name = e => (e.getAttribute('aria-label') || e.innerText || e.title || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const o = []; for (const e of document.querySelectorAll('[data-do]')) if (ok(e)) o.push([e.dataset.do, name(e)]);
    const klapp = [...document.querySelectorAll('summary,button[aria-expanded="false"]:not([data-do])')].filter(ok).map((e, i) => ['§' + i, name(e)]); return [...o, ...klapp];
  });
  const klick = d => T.p.evaluate(d => {
    const ok = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
    const e = d[0] === '§' ? [...document.querySelectorAll('summary,button[aria-expanded="false"]:not([data-do])')].filter(e => ok(e) && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true, opacityProperty: true })))[+d.slice(1)] : [...document.querySelectorAll('[data-do]')].find(e => e.dataset.do === d && ok(e));
    if (!e) return false; e.click(); return true;
  }, d);
  const wort = d => (d[0] === '§' ? d : d.split(':')[0]), griffe = {}, geklickt = new Set(); let frisch = true, wege = 0, daneben = 0;
  const geh = async weg => { if (!frisch) { await T.p.reload(); await T.p.waitForTimeout(500); } frisch = !weg.length; for (const d of weg) { if (!await klick(d)) return null; await T.p.waitForTimeout(450); } return sieht(); };
  let ebene = [[]];
  for (let t = 0; t <= TIEF && ebene.length; t++) {
    const naechste = [];
    for (const weg of ebene) {
      let liste = null; try { liste = await geh(weg.map(w => w[0])); } catch (e) { frisch = false; }
      wege++; if (!liste) { daneben++; continue; }
      for (const [d, n] of liste) {
        const w = wort(d); if (d[0] !== '§') { if (!griffe[w]) griffe[w] = { tiefe: t, weg: weg.map(x => x[1] || x[0]), beispiel: d, name: n }; }
        const kl = d[0] === '§' ? 'auf:' + n : JEDER.has(w) ? d : w; if (t < TIEF && !geklickt.has(kl)) { geklickt.add(kl); naechste.push([...weg, [d, n]]); }
      }
    }
    console.log(`${T.w} Tiefe ${t}: ${ebene.length} Wege, ${Object.keys(griffe).length} Handgriffe`); ebene = naechste;
  }
  fs.writeFileSync(aus, JSON.stringify({ breite: T.w, fassung: T.fassung, wege, daneben, griffe }, null, 1));
  T.pruefe('Handgriffe gefunden', Object.keys(griffe).length > 50, String(Object.keys(griffe).length));
});
