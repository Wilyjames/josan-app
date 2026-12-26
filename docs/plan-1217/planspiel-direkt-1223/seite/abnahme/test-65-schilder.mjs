// Jedes Gebäude trägt immer seinen Namen und seine Farbe (Ordre du Chef, 24.12.2026, 23:16 und 23:19).
//   PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-65-schilder.mjs      Ausgabe: nur Kennungen und Zahlen.
import { mitD3, probe } from './lib.mjs';
if (!process.env.PS_DIREKT) { console.log('Diese Probe läuft an der direkten Seite: PS_DIREKT und PS_APP_DATEN setzen (die Musterseite kennt die ruhige Karte nicht)'); process.exit(2); }
const ZAEHLE = () => {
  const b = document.getElementById('szene').getBoundingClientRect(), H = Object.values(O).filter(o => MUSS(o.id) && !(o.id === 'bs' && S.scale > 1.35)), s = [...document.querySelectorAll('#schilder button.s')], je = new Map(s.map(e => [e.dataset.ort, e]));
  const drauf = o => { const x = S.ox + o.x * S.scale, y = S.oy + o.y * S.scale, d = S.oy + (o.y - o.hh) * S.scale, bl = document.getElementById('tafelR').getBoundingClientRect(); return x > 8 && x < b.width - 8 && d > 70 && y < Math.min(b.height - 110, innerWidth < 700 ? bl.top - b.top - 10 : 1e4); };
  const ohne = H.filter(drauf).filter(o => { const e = je.get(o.id), n = e && e.querySelector('.n'); return !n || !n.checkVisibility() || n.getBoundingClientRect().width < 12; }).map(o => o.id);
  const R = s.filter(e => MUSS(e.dataset.ort) || e.classList.contains('h')).map(e => [e.dataset.ort, e.getBoundingClientRect()]), deck = []; for (let i = 0; i < R.length; i++) for (let j = 0; j < i; j++) { const [a, p] = R[i], [c, q] = R[j]; if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1.5 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1.5) deck.push(a + '×' + c); }
  return { ohne, deck, da: s.length, namen: R.length, prof: H.filter(o => o.id.startsWith('prof.')).filter(o => { const e = je.get(o.id); return e && e.querySelector('.n').checkVisibility(); }).length };
};
/* Unter Last malt die Stadt später: gelesen wird, wenn zwei Lesungen hintereinander gleich sind */
const fertig = async ({ p, js }) => { let v = '', z; for (let i = 0; i < 20; i++) { z = await js(ZAEHLE); const n = JSON.stringify([z.ohne, z.namen, z.prof]); if (n === v) return z; v = n; await p.waitForTimeout(300); } return z; };
const ok = await probe('test-65-schilder', null, async T => {
  const { p, js, pruefe } = T; mitD3.ruhe = true; await p.reload(); await p.waitForTimeout(1500);
  const PR = 'gf pm el tl ln lo st vw qm fp fg uk ma kr ad'.split(' '), ohne = [], deck = [], wenig = [];
  for (const k of PR) { await js(q => { act('profil:' + q); act('modus:0'); S.haus = ''; malen({ alles: true }); }, k); await p.waitForTimeout(350); const z = await fertig(T); if (z.ohne.length) ohne.push(k + ': ' + z.ohne.join(' ')); if (z.deck.length) deck.push(k + ': ' + z.deck.join(' ')); if (T.klein && z.prof < 8) wenig.push(k + ': ' + z.prof); if (k === 'gf') await T.bild('stadt-gf'); }
  if (!T.klein) pruefe(`${PR.length} Profile: kein Gebäude im Bild ohne Namen`, !ohne.length, ohne.join(' | ')); else pruefe('Telefon, ganze Stadt: mindestens acht Profile tragen ihren Namen', !wenig.length, wenig.join(' | '));
  pruefe('Kein Name deckt einen anderen', !deck.length, deck.join(' | '));
  if (!T.klein) for (const m of [1, 2, 3]) { await js(q => { act('profil:gf'); act('modus:' + q); }, m); await p.waitForTimeout(900); const z = await fertig(T); pruefe(['', 'Verlauf', 'Simulation', 'Vorschau'][m] + ': auch hier hat jedes Gebäude seinen Namen', !z.ohne.length && !z.deck.length, JSON.stringify([z.ohne, z.deck])); }
  await js(() => { act('profil:gf'); act('modus:0'); S.haus = ''; malen({ alles: true }); });
  const f = await js(() => { const l = Object.values(O).filter(o => o.id.startsWith('prof.')); return { n: new Set(l.map(o => o.f.toLowerCase())).size, von: l.length, licht: document.querySelectorAll('#boden .hlicht').length, falsch: [...document.querySelectorAll('#schilder button.s.nm')].filter(e => { const c = document.createElement('i'); c.style.color = O[e.dataset.ort].f; document.body.append(c); const soll = getComputedStyle(c).color; c.remove(); const q = getComputedStyle(e.querySelector('.ico,.nr')); return q.color !== soll && q.backgroundColor !== soll && !/^g\d$/.test(e.dataset.ort); }).map(e => e.dataset.ort) }; });
  pruefe('Jedes Profil hat seine eigene Farbe, am Haus und am Schild dieselbe', f.n === f.von && f.licht === f.von && !f.falsch.length, JSON.stringify(f));
  const h = await js(() => { const b = [...document.querySelectorAll('#schilder button.s[data-ort^="prof."]')].pop(), k = b.dataset.ort; b.focus(); malen({ alles: true }); return [k, document.activeElement.dataset.ort || document.activeElement.tagName]; });
  pruefe('Wer mit der Tastatur auf einem Haus steht, bleibt dort, wenn die Karte neu malt', h[0] === h[1], h.join(' → ')); await js(() => document.activeElement.blur());
  if (T.klein) { await js(() => { act('plus'); act('plus'); }); await p.waitForTimeout(900); const z = await fertig(T); await T.bild('stadt-nah'); pruefe('Telefon, herangeholt: jedes Haus im Bild hat seinen Namen', !z.ohne.length, z.ohne.join(' ')); }
});
process.exit(ok ? 0 : 1);
