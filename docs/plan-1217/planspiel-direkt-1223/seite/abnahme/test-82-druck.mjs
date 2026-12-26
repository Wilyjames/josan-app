// Ein Tipp am Telefon misst nichts in der neuen Tafel (kurz.js, blatt.js, ruhe.js): Messen mitten im Tipp zwingt den Browser, alles zweimal zu setzen. Gezählt wird, nicht gestoppt: Die Probe hängt nicht an der Geschwindigkeit des Rechners.
//   PS_NUR=390 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-82-druck.mjs
import { mitD3, probe } from './lib.mjs';
if (!process.env.PS_DIREKT) { console.log('Diese Probe läuft an der direkten Seite: PS_DIREKT und PS_APP_DATEN setzen'); process.exit(2); }
const ok = await probe('test-82-druck', null, async T => {
  if (!T.klein) return; const { p, js, pruefe } = T; mitD3.ruhe = mitD3.dossier1225 = mitD3.zeitfilm1225 = true; await p.reload(); await p.waitForTimeout(2500);
  await js(() => { window.MESS = null; const t = document.getElementById('tafelR'), z = (o, n) => { const d = Object.getOwnPropertyDescriptor(o, n), alt = d.get || d.value, neu = function (...a) { if (window.MESS && t.contains(this)) window.MESS.push(n); return alt.apply(this, a); }; Object.defineProperty(o, n, d.get ? { ...d, get: neu } : { ...d, value: neu }); };
    for (const n of ['offsetHeight', 'offsetTop', 'offsetWidth']) z(HTMLElement.prototype, n); for (const n of ['getBoundingClientRect', 'getClientRects', 'clientHeight', 'scrollHeight']) z(Element.prototype, n);
    window.tippe82 = d => { const b = document.createElement('button'); b.dataset.do = d; document.body.append(b); window.MESS = []; b.click(); const m = window.MESS; window.MESS = null; b.remove(); return m; }; });
  for (const d of ['modus:1', 'modus:0', 'modus:2', 'modus:3', 'modus:0', 'haus:kraftstoff', 'raus', 'haus:lohn', 'raus']) { const m = await js(d => window.tippe82(d), d); await p.waitForTimeout(500); pruefe(`${d}: der Tipp misst nichts in der Tafel`, !m.length, `${m.length}: ${[...new Set(m)].join(' ')}`); }
  const h = await js(() => { const v = e => getComputedStyle(document.getElementById(e)).getPropertyValue('--blh').trim(); return [v('zeit'), v('meldung'), v('innen'), v('tafelR'), document.getElementById('seite').offsetHeight]; });
  pruefe('die Höhe des Blatts kommt nur dort an, wo sie gebraucht wird', parseFloat(h[0]) > 100 && h[0] === h[1] && h[1] === h[2] && h[3] === '0px', h.join(' | '));
  pruefe('die Leiste der Zeit liegt über dem Blatt', await js(() => { const z = document.getElementById('zeit'), s = document.getElementById('seite').getBoundingClientRect(), r = z.getBoundingClientRect(); return !r.height || r.bottom <= s.top + 1; }));
  delete mitD3.ruhe; delete mitD3.dossier1225; delete mitD3.zeitfilm1225;
});
process.exit(ok ? 0 : 1);
