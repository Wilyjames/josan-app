// Abnahme 95 · Der Leitstand in der ruhigen Stadt (zwilling:ruhe_1224 AN, wie in der App): der Satz ist zu sehen, die Entscheidungen stehen im Bild, neun Instrumente sind gleich breit. CSS-BUERO, 26.12.2026.
//   PS_NUR=390|1440 PS_DIREKT=<ordner> PS_APP_DATEN=<daten.json> node abnahme/test-95-leit-fein.mjs        Daten: erfundene Musterwoche.
import { direktDa, mitD3, probe } from './lib.mjs';
if (!direktDa) { console.log('test-95-leit-fein: nur mit PS_DIREKT'); process.exit(2); }
mitD3.dossier1225 = true; mitD3.leitstand1226 = true; mitD3.ruhe = true;
await probe('test-95-leit-fein', null, async T => {
  const { js, pruefe, p } = T; await js(() => { act('modus:0'); act('ueberblick'); }); await p.waitForTimeout(2500);
  const m = await js(() => {
    const k = e => { if (!e) return null; const b = e.getBoundingClientRect(), s = getComputedStyle(e); return { x: b.x, y: b.y, r: b.right, u: b.bottom, w: b.width, h: b.height, da: b.width > 0 && b.height > 0 && s.visibility === 'visible' }; };
    const oben = e => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!t && (t === e || e.contains(t)); };
    const satz = document.querySelector('#werte .ls-s'), karte = document.querySelector('.ls-k .ls-was');
    return { ruhe: document.documentElement.classList.contains('ruhe'), leit: document.documentElement.classList.contains('leit'), satz: k(satz), satzOben: !!satz && oben(satz), voll: satz ? satz.scrollHeight <= satz.clientHeight + 1 && satz.parentElement.scrollHeight <= satz.parentElement.clientHeight + 1 : false, wt: k(document.querySelector('#werkzeug')), karte: k(karte), motoren: [...document.querySelectorAll('#motoren button[data-motor]')].map(e => Math.round(e.getBoundingClientRect().width)), quer: document.documentElement.scrollWidth - innerWidth, hoch: innerHeight };
  });
  pruefe('ruhige Stadt und Leitstand sind beide an', m.ruhe && m.leit, JSON.stringify([m.ruhe, m.leit]));
  pruefe('der Satz zur Lage ist zu sehen, ganz, und nichts liegt darauf', !!m.satz && m.satz.da && m.satzOben && m.voll, JSON.stringify([m.satz, m.satzOben, m.voll]));
  pruefe('die Entscheidungen sind im Blatt zu sehen, nicht nur die Suche', !!m.karte && m.karte.da && m.karte.y < m.hoch, JSON.stringify(m.karte));
  if (!T.klein) pruefe('neun Instrumente, alle gleich breit', m.motoren.length === 9 && Math.max(...m.motoren) - Math.min(...m.motoren) <= 1, m.motoren.join());
  pruefe('nichts läuft aus der Seite', m.quer <= 0, String(m.quer));
});
