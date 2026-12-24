// st-band.mjs <ziel> <breite> <höhe> <wege,…> : die dunkle Zeile eines Moduls an der Testumgebung: Maße und ein Ausschnitt (nur die Zeile)
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'; const [, , ZIEL, W = '1440', H = '900', WEGE = '/koord,/lage,/mein_zwilling,/zwilling_regler'] = process.argv; fs.mkdirSync(ZIEL, { recursive: true });
const { b, p, fehler, ende } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H });
await p.waitForSelector('nav, [role=navigation]', { timeout: 90000 }); await p.waitForTimeout(2500);
for (const w of WEGE.split(',')) {
  await p.evaluate((x) => { history.pushState({}, '', x); dispatchEvent(new PopStateEvent('popstate')) }, w); await p.waitForTimeout(3500);
  const m = await p.evaluate(() => { const z = document.querySelector('.zentrale'); if (!z) return null; const s = getComputedStyle(z), r = z.getBoundingClientRect(), o = z.offsetParent; const f = (e) => { const c = getComputedStyle(e), q = e.getBoundingClientRect(); return `${e.className.toString().slice(0, 30)} ${Math.round(q.left)},${Math.round(q.top)} ${Math.round(q.width)}x${Math.round(q.height)} ${c.display} ${c.color} ${c.backgroundColor} fs${c.fontSize} fw${c.fontWeight} r${c.borderRadius} p${c.padding}` };
    return { rechteck: [r.left, r.top, r.width, r.height].map(Math.round), pos: s.position, anzeige: s.display, hoehe: s.height, min: s.minHeight, innen: s.padding, aussen: s.margin, grund: s.backgroundColor, bild: s.backgroundImage.slice(0, 120), rand: s.borderRadius, z: s.zIndex, eltern: o && o.className.toString().slice(0, 40), teile: [...z.querySelectorAll('.zentrale-kopf,.zentrale-titel,.zentrale-glied')].slice(0, 9).map(f), kompakt: z.dataset.kompakt || '' } });
  console.log(w, JSON.stringify(m, null, 1)); if (m) await p.screenshot({ path: `${ZIEL}/${w.slice(1)}-${W}.png`, clip: { x: 0, y: 0, width: +W, height: Math.min(+H, 260) } });
}
console.log('Seitenfehler', fehler.length); await ende(); process.exit(0);
