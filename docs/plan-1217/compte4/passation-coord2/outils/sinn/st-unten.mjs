// st-unten.mjs <ziel> <breite> <höhe> <weg,weg…> : stehen die Karten der Schlüssel wirklich ganz unten und zu? Druckt nur Anker und Maße, keine Namen.
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '1440', H = '900', WEGE = 'projekte'] = process.argv, DROLE = process.env.DROLE || 'chefin'; fs.mkdirSync(ZIEL, { recursive: true })
const { p, ende, fehler } = await oeffne({ drole: DROLE, W: +W, H: +H, sw: 'block' }); await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(2500)
for (const w of WEGE.split(',')) {
  await p.evaluate((x) => { history.pushState({}, '', '/' + x); dispatchEvent(new PopStateEvent('popstate')) }, w); await p.waitForTimeout(+(process.env.WARTE || 5500))
  const m = await p.evaluate(() => {
    const s = document.querySelector('.content,.macontent') || document.body, g = document.querySelector('.gu-platz'), y = (e) => Math.round(e.getBoundingClientRect().top + s.scrollTop + scrollY);
    const unten = [...s.children].filter((x) => x !== g && x.getClientRects().length && getComputedStyle(x).position !== 'fixed').map((x) => x.getBoundingClientRect().bottom + scrollY + 0).reduce((a, b) => Math.max(a, b), 0);
    const drin = g ? [...g.querySelectorAll('[data-anker]')].filter((x) => !x.parentElement.closest('.gu-platz [data-anker]')).map((x) => x.dataset.anker) : [];
    const lose = [...document.querySelectorAll('[data-anker*="lage-zuerst"],[data-anker="projekte.lage"],[data-anker="qm.tafel"],[data-anker="baustelle.karte"],.wl,.rt')].filter((x) => !x.closest('.gu-platz') && x.getClientRects().length).map((x) => x.dataset.anker || x.className).slice(0, 6);
    return { platz: g ? { oben: Math.round(g.getBoundingClientRect().top + scrollY), hoch: Math.round(g.getBoundingClientRect().height), daruber: Math.round(unten), drin, offen: g.querySelectorAll('[aria-expanded="true"],details[open]').length } : null, lose, quer: document.documentElement.scrollWidth - innerWidth, hoehe: Math.round(document.documentElement.scrollHeight) }
  })
  await p.evaluate(() => { const g = document.querySelector('.gu-platz'); if (g) g.scrollIntoView({ block: 'end' }) }); await p.waitForTimeout(400); if (m.platz) await p.screenshot({ path: `${ZIEL}/${DROLE}-${W}-${w}-unten.png` }); await p.evaluate(() => { scrollTo(0, 0); const s = document.querySelector('.content,.macontent'); if (s) s.scrollTop = 0 })
  console.log(w, JSON.stringify(m))
}
console.log('Fehler', fehler.length, fehler.slice(0, 3).join(' | ').slice(0, 300)); await ende?.(); process.exit(0)
