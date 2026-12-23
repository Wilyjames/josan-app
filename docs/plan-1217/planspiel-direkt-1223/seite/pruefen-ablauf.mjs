// Prüft „Durchspielen“ und die Umlaute an der fertigen Seite: node pruefen-ablauf.mjs <seite.html> [namen.json: Liste der Namen im Katalog der App]
// Jeder Ablauf wird gestartet und Halt für Halt durchgegangen (ohne Bewegung) ; am Ende muss die Ansicht von vorher wieder da sein.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; const { chromium } = createRequire(import.meta.url)('playwright')
const b = await chromium.launch(); let rot = 0; const sag = (ok, t) => { if (!ok) rot++; console.log(ok ? 'gut ' : 'ROT ', t) }
for (const w of [1440, 390]) {
  const kurz = process.env.KURZ; const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : 900 }, reducedMotion: 'reduce' }), err = [], netz = []; p.on('pageerror', e => err.push(e.message.slice(0, 200))); p.on('request', r => { if (/^https?:/.test(r.url())) netz.push(r.url()) })
  await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForFunction('window.FERTIG===1')
  const r = await p.evaluate(kurz => {
    const A = REST.ab, bild = () => JSON.stringify([S.profil, S.modus, S.fall, S.haus, S.raum, S.karte, Math.round(S.zoom * 100)]), aus = { n: 0, halte: 0, schlecht: [], lohn: [], zurueck: 0, ohneKnopf: 0 };
    const text = () => document.getElementById('tafelR').innerText, l = OBJ.map((o, d) => d).filter(d => OBJ[d].ab != null || (OBJ[d].a === 'uhr' && OBJ[d].w.length && (OBJ[d].ml != null || A.m.some(m => m[0] === OBJ[d].n))));
    for (const d of kurz ? l.filter((_, i) => i % +kurz === 0) : l) {
      const o = OBJ[d], zu = o.ab != null && A.k[o.ab][6]; act('ding:' + d); const k = document.querySelector('[data-do^="ablS:"]'); if (zu) { if (k) aus.lohn.push(o.n); continue; } if (!k) { aus.ohneKnopf++; aus.schlecht.push('ohne Knopf: ' + o.n); continue; }
      const vor = bild(); act('ablS:' + d); const T = S.tour; if (!T) { aus.schlecht.push('startet nicht: ' + o.n); continue; } aus.n++;
      for (let i = 0; i < T.l.length; i++) { const x = T.l[i]; aus.halte++; if (T.i !== i || !T.in) { aus.schlecht.push(`Halt ${i} fehlt: ${o.n}`); break; } if (x.h && S.haus !== x.h) aus.schlecht.push('falsches Haus: ' + o.n); if (/undefined|NaN|\[object/.test(text())) aus.schlecht.push('Text: ' + o.n); if (S.haus === 'lohn') aus.lohn.push(o.n); if (i < T.l.length - 1) act('tourVor'); }
      act('tourEnde'); if (bild() === vor) aus.zurueck++; else aus.schlecht.push('Ansicht: ' + o.n + ' ' + vor + ' ' + bild());
    }
    return aus;
  }, kurz);
  sag(!r.schlecht.length && r.n > 0, `${w}: ${r.n} Abläufe durchgespielt, ${r.halte} Halte, ${r.zurueck}-mal zurück zur Ansicht ${r.schlecht.slice(0, 5).join(' | ')} ${r.schlecht.length}`); sag(!r.lohn.length, `${w}: Lohn bleibt geschlossen ${r.lohn.slice(0, 3)}`)
  const ohne = await p.evaluate(() => [...REST.ab.k.flatMap(q => [q[0], ...q[2].map(x => x[0])])].flatMap(t => t.match(/(?<![\p{L}_])(?:\p{L}*(?:ae|oe|(?<![aeq])ue(?!ll)|chliess)\p{L}*)(?![\p{L}_])/giu) || []).filter(x => !/^zuerst$/i.test(x)).join(' ')); sag(!ohne, `${w}: kein Wort ohne Umlaut in den Abläufen ${ohne}`)
  if (process.argv[3]) { const f = await p.evaluate(N => { act('suche'); const i = document.getElementById('suche'); return N.filter(n => { i.value = n; i.dispatchEvent(new Event('input', { bubbles: true })); return !document.querySelector('#treffer button'); }); }, JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))); sag(!f.length, `${w}: jeder Name des Katalogs wird gefunden ; nicht: ${f.length} ${f.slice(0, 20).join(' | ')}`) }
  sag(!err.length && !netz.length, `${w}: Fehler ${err.length} ${err[0] || ''}, Anfragen ins Netz ${netz.length}`); await p.close()
}
await b.close(); process.exit(rot ? 1 : 0)
