// st-josan-projekt.mjs <ziel> <b> <h> : Test-App, Stadt : Josan fragen (Antwort im selben Fenster?), „Als Projekt vorbereiten“ (Knopf, Formular der App offen?), altes Wort in den Fenstern. Druckt keine Namen.
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '1440', H = '900'] = process.argv; fs.mkdirSync(ZIEL, { recursive: true })
const { p, ende, fehler } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, sw: 'block' })
const ruh = (ms) => p.waitForTimeout(ms), bild = (n) => p.screenshot({ path: `${ZIEL}/${W}-${n}.png` }).catch(() => {}), K = '[data-geste="planspiel-reiter-planspiel"]'
await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {}); await ruh(1500)
await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')) }); await p.waitForSelector(K, { timeout: 40000 }).catch(() => console.log('kein Reiter')); await p.evaluate((k) => { const x = document.querySelector(k); x && x.click() }, K)
const sicht = async () => { const l = p.frames().filter((f) => /\/planspiel-fassung\/stadt/.test(f.url())); for (const f of l.reverse()) { const h = await f.frameElement().catch(() => null), k = h && await h.boundingBox().catch(() => null); if (k && k.width > 100 && await f.evaluate(() => window.FERTIG === 1).catch(() => false)) return f } return null }
const js = async (fn, a) => { for (let i = 0; i < 30; i++) { const f = await sicht(); if (f) { try { return await f.evaluate(fn, a) } catch (e) { if (!/detached|destroyed|closed/i.test(String(e))) throw e } } await ruh(400) } throw new Error('kein Rahmen') }
const T = Date.now(), t = () => ((Date.now() - T) / 1000).toFixed(1) + ' s'; while (Date.now() - T < 60000 && !(await sicht())) await ruh(300); console.log('Stadt sichtbar', t()); await ruh(5000)
console.log('Marken', JSON.stringify(await js(() => ({ josan: sessionStorage.getItem('josan-planspiel-josan-an'), projekt: sessionStorage.getItem('josan-planspiel-projekt-an'), hier: typeof JOSANHIER }))))
const maske = (s) => String(s || '').replace(/\s+/g, ' ').replace(/\b[A-ZÄÖÜ][\wäöüß-]+ [A-ZÄÖÜ][\wäöüß-]+\b/g, 'X X').slice(0, 260)
for (const frage of ['Welche Schichten sind unbesetzt?', 'Wie alt sind die Daten?', 'Wer kann morgen einspringen?']) {
  const a = Date.now(); await js((x) => { JOSAN.schicken(x); return 1 }, frage).catch((e) => console.log('Weg Fehler', String(e).slice(0, 120)))
  let r = ''; while (Date.now() - a < 9000) { r = await js(() => { const e = document.querySelector('[data-jo="da"]'); return e ? e.innerText : '' }).catch(() => 'Assistent der App'); if (r) break; await ruh(150) }
  console.log('Frage', JSON.stringify(frage), 'nach', ((Date.now() - a) / 1000).toFixed(1), 's :', maske(r)); await bild('josan-' + frage.replace(/\W+/g, '').slice(0, 14)); if (/^Assistent/.test(r)) break
}
await js(() => { const t = KERN.plusTage(ZUSATZ.kern.heute, 1), x = { tage: [t, KERN.plusTage(t, 1)], von: '06:00', bis: '14:30', posten: [{ funktion: '100', anzahl: 2 }], fz: 1, bett: 0 }; AN.wenn = [{ id: 'e1', art: 'neu', bn: 'Probe Nord', v: 'A', A: x, B: { ...x, tage: [t] } }]; AN.geaendert(); act('wasWaere'); return 1 }).catch((e) => console.log('wasWaere', String(e).slice(0, 160)))
await ruh(4000); console.log('Knöpfe „Als Projekt vorbereiten“', await js(() => document.querySelectorAll('[data-do^="projektVor"]').length)); await bild('projekt-knopf')
await js(() => { const k = document.querySelector('[data-do^="projektVor"]'); k && k.click(); return !!k }); await ruh(6000); await bild('projekt-form')
console.log('App danach', JSON.stringify(await p.evaluate(() => ({ weg: location.pathname, neuesProjekt: /Neues Projekt/.test(document.body.innerText), titel: [...document.querySelectorAll('input')].filter((x) => /Probe Nord/.test(x.value)).length, anlegen: [...document.querySelectorAll('button')].filter((x) => /^Anlegen/.test((x.innerText || '').trim())).length }))))
console.log('Fehler der Seite', fehler.length, fehler.slice(0, 3).map((x) => String(x).slice(0, 160))); await ende().catch(() => {}); process.exit(0)
