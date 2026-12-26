// Abnahme 57 · „Zur Betankung wurde kein Beleg nachgereicht“ ist ein fehlender Tankbeleg und keine Prüfung (COORD2, 23.12.2026: 19 Fälle). Alles ERFUNDEN.
import { probe } from './lib.mjs';
await probe('test-57-tankbeleg', process.argv[2], async (T) => {
  await T.rechnet();
  /* beide Wege der App: als Signal aus einem Haus und als Uhr ohne Schritt eines Ablaufs */
  for (const art of ['signal', 'uhr']) {
  const r = await T.js(art => { const sag = (g, v, n = 'Probe') => { OBJ.push({ a: art, n, g, k: '', z: 'w', v }); return STAU.von(OBJ.length - 1).u; };
    return { titel: sag('Tankbeleg fehlt', 'Kraftstoff'), satz: sag('Zur Betankung wurde kein Beleg nachgereicht.', 'Kraftstoff'), da: sag('Ein Beleg wurde nachgereicht', 'Kraftstoff'), pruef: sag('Der Tankbeleg ist noch nicht geprüft', 'Kraftstoff'), auff: sag('Auffälligkeit im Dokument', 'Teamleiter'), wer: STAU.wer([OBJ.length - 5, OBJ.length - 4]), name: STAU.name(OBJ.length - 4) }; }, art);
  T.pruefe(`${art}: 1 Der fehlende Beleg steht unter „Tankbeleg fehlt“, bei Kraftstoff`, r.titel === 'beleg' && r.satz === 'beleg' && r.name === 'Tankbeleg fehlt' && r.wer.startsWith('Kraftstoff'), JSON.stringify(r));
  T.pruefe(`${art}: 2 Was wirklich auf eine Prüfung wartet, bleibt dort`, r.da === 'pruefen' && r.pruef === 'pruefen' && r.auff === 'pruefen', JSON.stringify(r));
  }
});
