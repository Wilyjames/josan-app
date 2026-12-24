// st-startet.mjs <ziel> : startet die App der Test-Adresse wirklich ? Telefon und Rechner, angemeldet ; keine Seitenfehler, Navigation da, Telefon-Menü gemessen. Keine Namen in der Ausgabe.
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'; const [, , ZIEL] = process.argv; fs.mkdirSync(ZIEL, { recursive: true }); let schlecht = 0
for (const [W, H] of [[360, 780], [1440, 900]]) {
  const { p, fehler, ende } = await oeffne({ drole: process.env.DROLE || 'chefin', W, H }); const T = Date.now()
  const da = await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).then(() => true, () => false); console.log(W, da ? 'Navigation da nach ' + ((Date.now() - T) / 1000).toFixed(1) + ' s' : 'KEINE NAVIGATION'); if (!da) schlecht++
  await p.waitForTimeout(6000); await p.screenshot({ path: `${ZIEL}/${W}-start.png` })
  if (da && W < 700) {
    const auf = await p.evaluate(() => { const b = document.querySelector("[data-anker=schale-mobbar-mehr]"); if (!b) return null; b.click(); return b.getAttribute('aria-label') || b.title }); await p.waitForTimeout(1500)
    const m = await p.evaluate(() => { const s = document.querySelector('.side'); if (!s) return null; const r = s.getBoundingClientRect(), g = [...s.querySelectorAll('button, a')].filter((e) => e.getClientRects().length), x = new Set(g.map((e) => Math.round(e.getBoundingClientRect().left / 40))); return { links: Math.round(r.left), oben: Math.round(r.top), breite: Math.round(r.width), hoehe: Math.round(r.height), eintraege: g.length, spalten: x.size, laeuftUeber: g.filter((e) => e.scrollWidth > e.clientWidth + 1).length } }); console.log(W, 'Menü', auf, JSON.stringify(m)); await p.screenshot({ path: `${ZIEL}/${W}-menue.png` }); if (!m || m.links > 2 || m.oben > 2) schlecht++
  }
  console.log(W, 'Seitenfehler', fehler.length, JSON.stringify(fehler.slice(0, 2))); schlecht += fehler.length; await ende().catch(() => {})
}
console.log(schlecht ? 'STARTET NICHT SAUBER' : 'STARTET SAUBER'); process.exit(schlecht ? 1 : 0)
