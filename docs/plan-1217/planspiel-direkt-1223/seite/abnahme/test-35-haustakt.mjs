// Abnahme 35 · Pause und Tempo gelten auch im Haus (887-I4.2)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-35-haustakt.mjs
//   T1  Beim Betreten hebt sich das Dach, die Figur läuft bis ans Ziel, danach ruht der Takt.
//   T2  Pause mitten im Lauf: Die Zeit des Bildes und der Platz der Figur ändern sich nicht mehr. „Weiter“ läuft von derselben Stelle.
//   T3  Tempo 4× braucht deutlich weniger Zeit als 1×.
//   T4  In der Pause geöffnet: gleich der Endzustand, die Figur ist zu sehen, das Dach ist weg.
//   T5  Pause mit dem Knopf der Zeitleiste im offenen Haus hält ebenso an, und das Bild springt nicht.
//   T6  „Ruhige Ansicht“: kein bewegter Teil, nichts zu takten.
import { probe } from './lib.mjs';
const gut = await probe('test-35-haustakt', process.argv[2], async (T) => {
  const warte = ms => T.p.waitForTimeout(ms), stand = () => T.js(() => { const s = document.querySelector('#schnitt svg'), g = s && s.querySelector('ellipse[opacity=".28"]'), r = g && g.getBoundingClientRect(); return { ...HAUSTAKT.stand(), uhr: s ? s.getCurrentTime() : -1, x: r ? Math.round(r.x * 10) / 10 : null, y: r ? Math.round(r.y * 10) / 10 : null, da: g ? getComputedStyle(g).visibility : '' }; });
  const ziel = async () => { for (let i = 0; i < 60; i++) { const q = await stand(); if (!q.laeuft) return q; await warte(150); } return stand(); };
  /* Ein Haus, in dem der Fall gerade etwas bewegt: aus der Woche live, damit immer eine Figur läuft */
  const haus = await T.js(() => { act('live'); S.live.halt = false; for (let i = S.live.von; i < FAKT.length; i++) { const h = FAKT[i].nach; if (h && HAUS[h]) { S.live.i = i; return h; } } return ''; }); T.pruefe('Ein Haus mit Bewegung gefunden', !!haus);
  const nr = await T.js(() => S.live.i), auf = async (tempo, halt) => { await T.js(([n, t, h]) => { act('raus'); S.live.i = n; S.live.ph = -60; S.live.halt = h; S.tempo = t; }, [nr, tempo, !!halt]); await T.js(h => act('haus:' + h), haus); };
  await auf(1); const a0 = await stand(); T.pruefe('T1 Beim Betreten läuft etwas', a0.laeuft && a0.ende > 1, `${a0.ende} s`); const t0 = Date.now(), a1 = await ziel(), eins = Date.now() - t0; T.pruefe('T1 Die Figur kommt an', !a1.laeuft && a1.da === 'visible' && a1.x !== a0.x, `${eins} ms, ${a0.x} → ${a1.x}`);
  await auf(1); await warte(1200); await T.js(() => act('livehalt')); await warte(120); const p1 = await stand(); await warte(700); const p2 = await stand();
  T.pruefe('T2 Pause hält die Figur an', p1.laeuft && p1.steht && p1.uhr === p2.uhr && p1.x === p2.x && p1.y === p2.y, `${p1.uhr.toFixed(2)} / ${p2.uhr.toFixed(2)} s`);
  await T.js(() => act('livehalt')); await warte(60); const p3 = await stand(); T.pruefe('T2 Weiter von derselben Stelle', p3.t >= p2.t && p3.t < p2.t + 1.2, `${p2.t.toFixed(2)} → ${p3.t.toFixed(2)}`); const p4 = await ziel(); T.pruefe('T2 und kommt an', !p4.laeuft && p4.x === a1.x && p4.y === a1.y);
  await auf(4); const t1 = Date.now(); await ziel(); const vier = Date.now() - t1; T.pruefe('T3 4× ist deutlich schneller als 1×', vier < eins * .6, `${eins} ms gegen ${vier} ms`);
  await auf(1, true); const h0 = await stand(); await T.js(() => Promise.all(document.getElementById('innen').getAnimations().map(x => x.finished)).then(() => 1)); /* das Haus selbst wächst beim Öffnen erst auf seine Größe */ const h1 = await stand(); T.pruefe('T4 In der Pause geöffnet: gleich am Ziel', !h0.laeuft && h0.da === 'visible' && !h1.laeuft && h1.x === a1.x && h1.y === a1.y, `${h1.x} gegen ${a1.x}`);
  T.pruefe('T4 Das Dach ist weg', await T.js(() => { const d = document.querySelector('#schnitt svg animateTransform'); return !d || +getComputedStyle(d.parentNode).opacity === 0; }));
  /* der Fall selbst, mit dem Knopf der Zeitleiste */
  const fall = await T.js(() => { S.live = null; S.tempo = 1; for (const f of faelle()) { act('fallId:' + f.id); const w = schritt().h || {}, h = Object.keys(w).find(k => HAUS[k]); if (h) { act('raus'); S.spielt = true; act('haus:' + h); return h; } } return ''; });
  if (fall) { await T.js(() => { S.spielt = true; }); await warte(1000); await T.js(() => act('los')); await warte(120); const l1 = await stand(); await warte(600); const l2 = await stand(); T.pruefe('T5 Knopf der Zeitleiste hält an, nichts springt', l1.laeuft && l1.steht && l1.uhr === l2.uhr && l1.x === l2.x && l1.t < l1.ende, `${l1.t.toFixed(2)} von ${l1.ende}`); await T.bild('pause-im-haus'); await T.js(() => act('los')); T.pruefe('T5 Danach geht es weiter', await T.js(() => !HAUSTAKT.stand().steht)); }
  await T.js(h => { act('raus'); S.ruhig = true; act('haus:' + h); }, haus); const r = await stand(); T.pruefe('T6 Ruhige Ansicht: nichts bewegt sich', !r.laeuft && r.ende === 0); await T.js(() => { S.ruhig = false; act('raus'); });
});
process.exit(gut ? 0 : 1);
