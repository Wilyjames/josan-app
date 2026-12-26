// Abnahme 93 · Ein Vorschlag ist sofort als Vorschlag zu sehen: Schild, „Im Plan ist noch nichts geändert.“, „könnte einspringen“ statt „springt ein“. Nach dem Ja hält die App es als geschehen fest. Chef über COORD, 26.12.2026.
//   PS_NUR=390|1440 PS_DIREKT=<ordner> PS_APP_DATEN=<daten.json> node abnahme/test-93-vorschlag.mjs        Daten: erfundene Musterwoche.
import { direktDa, mitD3, probe } from './lib.mjs';
if (!direktDa) { console.log('test-93-vorschlag: nur mit PS_DIREKT'); process.exit(2); }
mitD3.dossier1225 = true;
await probe('test-93-vorschlag', null, async T => {
  const { js, pruefe, p } = T, SCHON = '\\bspring(?:t|en) (?!nicht|niemand)(?:[^.]{0,90} )?ein\\b|Fahrzeuge? wechsel(?:t|n)\\b';
  const ruhig = async () => { let v = null; for (let k = 0; k < 80; k++) { await p.waitForTimeout(200); const t = await js(() => (R.laeuft ? '…' : '') + document.querySelector('#tafelR').textContent); if (t === v && t[0] !== '…' && !/kürzesten Weg …/.test(t) && k > 2) return; v = t; } };
  /* oben: das Schild über der Überschrift, ohne Rollen zu sehen ; schon: Sätze, die einen Vorschlag als geschehen erzählen */
  const lies = () => js(re => { const t = document.querySelector('#tafelR'), a = [...t.querySelectorAll('.vs-noch')], s = a.find(e => !e.closest('.zp-mehr')), h = t.querySelector('.zp h2'), b = s && s.querySelector('b'), r = s && s.getBoundingClientRect(); return { n: a.length, oben: !!r && r.height > 0 && r.bottom <= innerHeight && (!h || r.bottom <= h.getBoundingClientRect().top + 1), text: s ? s.innerText.replace(/\s+/g, ' ') : '', farbe: b ? getComputedStyle(b).color + ' auf ' + getComputedStyle(b).backgroundColor : '', schon: (t.textContent.replace(/\s+/g, ' ').match(new RegExp('.{0,30}(?:' + re + ').{0,20}', 'g')) || []).slice(0, 3), kann: /könnten? [^.]{0,120}einspringen|würden? wechseln/.test(t.textContent), breit: t.scrollWidth <= t.clientWidth + 1 }; }, SCHON);
  await ruhig();
  for (const [i, n, oben] of [[0, 'Ziel', 1], [1, 'Machbarkeit', 0], [2, 'Wirkung', 0], [3, 'Empfehlung', 1], [4, 'Absicherung', null], [5, 'Fristen', 0], [6, 'Mehrkosten', 1], [7, 'Erfahrung', 0], [8, 'Autopilot', 0]]) {
    await js(i => { act('modus:0'); act('motor:' + i); }, i); await ruhig(); if (!i) { await js(() => act('zielA:0')); await ruhig(); }
    const z = await lies(); pruefe(`${n}: kein Vorschlag wird als geschehen erzählt`, !z.schon.length, z.schon.join(' | '));
    if (oben) pruefe(`${n}: Schild und Satz stehen über der Überschrift, lesbar`, z.oben && z.text === 'Vorschlag Im Plan ist noch nichts geändert.' && z.farbe === 'rgb(16, 29, 49) auf rgb(236, 211, 145)' && z.breit, JSON.stringify(z));
    else if (z.kann) pruefe(`${n}: Wo ein Vorschlag steht, steht das Schild, genau einmal`, z.n === 1, String(z.n));
    if (i === 3) { await T.bild('empfehlung'); pruefe('Empfehlung: Die Schritte sagen „könnte“, der Knopf heißt wie vorher', await js(() => /könnte .*einspringen/.test(document.querySelector('#tafelR .zp-l').textContent) && /^(Nach Bestätigung übernehmen|So machen)$/.test((document.querySelector('#tafelR .zp-fuss .haupt') || {}).textContent || ''))); }
  }
  /* Was die App bekommt: der Titel fragt noch, der Weg für den Verlauf steht als geschehen da */
  const m = await js(() => { const f = RE.f.find(x => { const r = R.fall(x.id), o = r && r.gelesen && r.opt[0]; return o && o.p.length; }); if (!f) return null; act('fallId:' + f.id); act('modus:2'); const o = opts()[0], b = INAPP.botschaft(o, 'Ersatz', f.id, 'el'); return { titel: b.titel, weg: b.weg || '' }; });
  pruefe('Botschaft an die App: Titel „könnte einspringen“, Weg für den Verlauf „springt ein“', !!m && /könnten? einspringen/.test(m.titel) && /spring(t|en) ein/.test(m.weg), JSON.stringify(m)); await ruhig();
  await js(() => act('nehmen')); await p.waitForTimeout(600); pruefe('Das Fenster vor dem Ja trägt das Schild', await js(re => { const f = document.querySelector('#fenster'); return f.open && !!f.querySelector('.vs-noch') && !new RegExp(re).test(f.textContent); }, SCHON)); await js(() => document.querySelector('#fenster').close());
  /* Dossier: die beste Lösung ist ein Vorschlag */
  await js(() => { act('modus:0'); const f = RE.f.find(x => (x.ob || []).some(d => OBJ[d] && OBJ[d].a === 'schicht')); DOSSIER.auf({ titel: 'Probe', art: 'person', modus: 'jetzt', ort: 'Baustelle · heute', dinge: [{ id: 'schicht:probe', name: 'Probe', baustelle: 'Baustelle', tag: KERN.tagVon(ZUSATZ.kern.jetzt) }], loesungen: [{ id: 'q', beste: true, wirkung: 'Ersatz eintragen.', knopf: 'Eintragen' }] }); }); await ruhig(); await p.waitForTimeout(500);
  const dt = await js(() => { const e = document.querySelector('#dossier'); return { da: !!e, best: !!e && !!e.querySelector('.do-best'), schild: !!e && [...e.querySelectorAll('.vs-noch')].length }; }); pruefe('Dossier: Über der besten Lösung steht das Schild', dt.da && dt.best && dt.schild === 1, JSON.stringify(dt)); await T.bild('dossier');
});
