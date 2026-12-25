// Abnahme 30 · Das ganze Planspiel ohne Maus (Auftrag vom 23.12.2026)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-30-tastatur.mjs      1440×900 und 390×844
//   T1  Mit dem ersten Tab steht „Zum Inhalt“ da: Eingabetaste, und du bist in der Tafel, nicht erst nach hundert Knöpfen der Stadt.
//   T2  Wechselst du die Ansicht mit der Eingabetaste, bleibt der Fokus auf dem Knopf.
//   T3  Auch ein Knopf der Tafel, die neu gemalt wird, verliert den Fokus nicht an die leere Seite.
//   T4  Jede Station hat einen Namen und einen sichtbaren Ring.
//   T5  Ein Fenster geht mit Escape zu, und der Fokus steht wieder auf seinem Knopf.
//   T6  Mit der Maus ändert sich nichts: Kein Fokus springt.
import { probe } from './lib.mjs';
await probe('test-30', process.argv[2], async (T) => {
  const taste = async (k, ms = 80) => { await T.p.keyboard.press(k); await T.p.waitForTimeout(ms); };
  const wo = () => T.js(() => { const e = document.activeElement; if (!e || e === document.body || e === document.documentElement) return null; const c = getComputedStyle(e), b = e.getBoundingClientRect(); return { d: e.dataset.do || '', id: e.id, n: (e.getAttribute('aria-label') || e.innerText || e.title || e.placeholder || '').trim(), ring: (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== 'none', da: b.width > 1 && b.top >= 0 && b.left >= 0, tafel: !!e.closest('#tafelR') }; });
  const bis = async (re, max = 60) => { for (let i = 0; i < max; i++) { const q = await wo(); if (q && re.test(q.d)) return i; await taste('Tab', 15); } return -1; };
  await T.js(() => { act('profil:gf'); act('modus:0'); }); await T.rechnet();
  await T.js(() => { if (document.activeElement) document.activeElement.blur(); }); await taste('Tab'); const s = await wo(); await T.bild('sprung');
  T.pruefe('T1 Die erste Station heißt „Zum Inhalt“ und ist zu sehen', !!s && s.n === 'Zum Inhalt' && s.da, s ? s.n.slice(0, 40) : 'nichts');
  await taste('Enter', 250); await taste('Tab'); const t = await wo(); T.pruefe('T1 Danach ist die nächste Station in der Tafel', !!t && t.tafel, t ? t.d : 'nichts');

  await T.js(() => document.querySelector('#modi [data-do="modus:2"]').focus()); await taste('Enter', 500); await T.rechnet(); const m = await wo(), mo = await T.js(() => S.modus);
  T.pruefe('T2 „Simulation“ mit der Eingabetaste: Die Ansicht wechselt, der Fokus bleibt auf dem Knopf', mo === 2 && !!m && m.d === 'modus:2', m ? m.d : 'Fokus verloren');
  /* „Die Planempfehlung“ steht seit dem Band der neun Motoren oben (motoren-vorn.js). In seiner Ansicht wählt ein Knopf der Tafel, wonach sortiert wird, und die Tafel wird dabei neu gemalt. */
  await T.js(() => document.querySelector('#motoren [data-do="motor:3"]').focus()); await taste('Enter', 500); await T.rechnet(); const offen = await T.js(() => S.modus === 2 && S.sim === 3), band = await wo();
  await T.js(() => document.querySelector('#tafelR [data-do^="wert:"]:not(.an)').focus()); const vorher = await wo(); await taste('Enter', 500); await T.rechnet(); const v = await wo();
  T.pruefe('T3 „Die Planempfehlung“ mit der Eingabetaste: Die Ansicht ist offen, und nach einem Knopf der Tafel steht der Fokus noch darauf', offen && !!band && band.d === 'motor:3' && !!v && v.tafel && v.d === vorher.d, `${band ? band.d : 'nichts'} ; ${vorher ? vorher.d : 'nichts'} → ${v ? v.d || v.id : 'Fokus verloren'}`);
  await taste('Tab'); const v2 = await wo(); T.pruefe('T3 Der nächste Tab geht in der Tafel weiter', !!v2 && v2.tafel, v2 ? v2.d : 'nichts');

  await T.js(() => { act('modus:0'); document.activeElement.blur(); }); const l = []; let leer = 0; for (let i = 0; i < 160 && leer < 3; i++) { await taste('Tab', 5); const q = await wo(); if (q) l.push(q); else leer++; }
  const ohne = l.filter(q => !q.n || !q.ring).map(q => q.d || q.id); T.pruefe('T4 Jede Station hat einen Namen und einen Ring', l.length > 20 && !ohne.length, `${l.length} Stationen${ohne.length ? ' ; ohne: ' + [...new Set(ohne)].slice(0, 6).join(', ') : ''}`);

  await T.js(() => document.querySelector('#tafelR [data-do^="faelle"], #rechts button').focus()); const k = await wo(); await taste('Enter', 500); const auf = await T.js(() => document.getElementById('fenster').open); await taste('Escape', 400); const z = await wo(), zu = await T.js(() => !document.getElementById('fenster').open);
  T.pruefe('T5 Fenster mit Eingabetaste auf, mit Escape zu, der Fokus steht wieder auf dem Knopf', auf && zu && !!z && z.d === k.d, `${k.d} → ${z ? z.d : 'nichts'}`);

  await T.js(() => { act('modus:0'); if (document.activeElement) document.activeElement.blur(); }); await T.klick('#modi [data-do="modus:3"]'); const kl = await wo(); T.pruefe('T6 Ein Klick mit der Maus setzt keinen Fokus', !kl || kl.d === 'modus:3', kl ? kl.d || kl.id : '');
});
