// Abnahme 27 · Nach einer neuen Fassung der App stehst du wieder dort, wo du warst (Durchsicht 05, Punkt 5)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-27-zurueck.mjs      1440×900 und 390×844
//   Z1  Haus, Raum und offenes Ding stehen nach dem Neuladen wieder da, und die Seite sagt, warum neu geladen wurde.
//   Z2  In der Simulation bleiben Fall, Ansicht und die Annahme „fällt aus“ erhalten.
//   Z3  Lädst du selbst neu, ohne neue Fassung, beginnt die Stadt wie beim Öffnen: Nichts Altes taucht auf.
// In der Ausgabe steht kein Name: nur Kennungen der Häuser, Anzahl, wahr oder falsch.
import { probe, direktDa } from './lib.mjs';
if (!direktDa) { console.log('test-27: nur an der direkten Seite (PS_DIREKT)'); process.exit(0); }
const LANG = 420000;
await probe('test-27', process.argv[2], async (T) => {
  const wo = () => T.js(() => { const [r, k] = (S.ding || '').split(':').map(Number), h = S.haus && HAUS[S.haus]; return { haus: S.haus, raum: S.haus ? S.raum : 0, ding: h && S.ding && h.r[r] ? OBJ[h.r[r][3][k]].n : S.karte >= 0 ? OBJ[S.karte].n : '', modus: S.modus, profil: S.profil, fall: S.fall, ab: Object.keys(AN.ab).sort().join() , toast: (document.getElementById('toast') || {}).innerText || '' }; });
  const neu = async (fassung) => { await T.js((f) => { if (f) sessionStorage.setItem('josan:pwa:aktualisiert', 'probe'); else sessionStorage.removeItem('josan:pwa:aktualisiert'); }, fassung); await T.p.reload(); await T.p.waitForTimeout(900); const q = await wo(); await T.js(() => sessionStorage.removeItem('josan:pwa:aktualisiert')); return q; };
  const gleich = (a, b, k) => k.filter(x => a[x] !== b[x]);

  await T.js(() => { const h = Object.keys(HAUS).find(h => HAUS[h].r.length > 2 && HAUS[h].r[1][3].length > 1); oeffnen(h, 1); S.ding = '1:1'; malen({ alles: true }); }); await T.p.waitForTimeout(400);
  const a = await wo(), a2 = await neu(true), fa = gleich(a, a2, ['haus', 'raum', 'ding', 'modus', 'profil']); await T.bild('haus');
  T.pruefe('Z1 Haus, Raum und Ding stehen wieder da', a.haus && a.ding && !fa.length, `Haus ${a2.haus || 'keines'}, Raum ${a2.raum}${fa.length ? ' ; anders: ' + fa.join(', ') : ''}`);
  T.pruefe('Z1 Die Seite sagt, dass die App aktualisiert wurde', /aktualisiert/.test(a2.toast), a2.toast ? 'es steht ein anderer Satz da' : 'es steht nichts da');

  await T.js(() => { S.haus = ""; S.ding = ""; S.karte = -1; const l = faelle(); if (l[1]) fallSetzen(l[1].id, null, false); modus(2); }); await T.rechnet(LANG);
  await T.js(() => { AN.ab[0] = 1; malen({ alles: true }); }); await T.p.waitForTimeout(400);
  const b = await wo(), b2 = await neu(true), fb = gleich(b, b2, ['fall', 'modus', 'profil', 'ab']); await T.bild('simulation');
  T.pruefe('Z2 Fall, Ansicht „Simulation“ und die Annahme bleiben erhalten', b.modus === 2 && b.ab !== '' && !fb.length, `Ansicht ${b2.modus}, ${b2.ab ? b2.ab.split(',').length : 0} Person fällt aus${fb.length ? ' ; anders: ' + fb.join(', ') : ''}`);

  await T.js(() => { oeffnen(Object.keys(HAUS)[2], 0); }); await T.p.waitForTimeout(300); const c2 = await neu(false);
  T.pruefe('Z3 Ohne neue Fassung beginnt die Stadt von vorn', !c2.haus && !c2.ab && !/aktualisiert/.test(c2.toast), `Haus ${c2.haus || 'keines'}, ${c2.ab ? 'Annahme da' : 'keine Annahme'}`);
});
