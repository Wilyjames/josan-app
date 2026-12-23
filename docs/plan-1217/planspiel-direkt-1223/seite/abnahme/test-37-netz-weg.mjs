// Ohne Verbindung sagt die Seite es in Worten, in jeder Ansicht, ohne Antippen ; mit der Uhrzeit der letzten Lesung ; kommt die Verbindung wieder, steht wieder „Live“.
//   PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-37-netz-weg.mjs   (nur an der direkten Seite)
import { probe, direktDa } from './lib.mjs';
if (!direktDa) { console.log('test-37-netz-weg: nur an der direkten Seite'); process.exit(0); }
await probe('test-37-netz-weg', '', async T => {
  const { js, pruefe } = T;
  const sag = async v => { const seite = T.p; await js(v => window.parent.schick ? window.parent.schick({ art: 'puls', verbunden: v, laeuft: false }) : window.parent.parent.schick({ art: 'puls', verbunden: v, laeuft: false }), v); await seite.waitForTimeout(600); };
  const lies = () => js(() => { const z = document.getElementById('zband'), sicht = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0; }, l = [...z.querySelectorAll('b,span,i')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && sicht(e)), re = Math.max(...l.map(e => e.getBoundingClientRect().right)), li = Math.min(...l.map(e => e.getBoundingClientRect().left)), m = document.querySelector('.marke').getBoundingClientRect(), k = [...document.querySelectorAll('#rechts button')].map(b => b.getBoundingClientRect()).filter(r => r.width); return { t: z.innerText.replace(/\s+/g, ' '), frei: re <= Math.min(...k.map(r => r.left)) + 1 && li >= m.left }; });
  let q = await lies(); pruefe('Verbunden: „Live“', /Live/.test(q.t) && q.frei, JSON.stringify(q));
  await sag(false); q = await lies(); pruefe('Ohne Verbindung: in Worten, mit Uhrzeit, neben den Knöpfen', /Keine Verbindung|Verbindung unterbrochen/.test(q.t) && /Letzter Stand .*\d\d:\d\d/.test(q.t) && q.frei, JSON.stringify(q)); await T.bild('ohne');
  if (T.klein) for (const m of [1, 2, 3]) { await T.tu('modus:' + m, 500); q = await lies(); pruefe('Ansicht ' + m + ': sagt es auch', /Keine Verbindung/.test(q.t) && q.frei, JSON.stringify(q)); }
  await T.bild('andere-ansicht'); await T.tu('modus:0'); await sag(true); q = await lies(); pruefe('Verbindung wieder da: „Live“', /Live/.test(q.t) && !/Keine|unterbrochen/.test(q.t), JSON.stringify(q));
});
