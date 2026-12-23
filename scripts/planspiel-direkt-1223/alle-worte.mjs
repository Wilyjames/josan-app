// C2-NICHT-GELESEN · 23.12.2026 — JEDER TEXT, DEN DAS PLANSPIEL ZEIGT: alle Ansichten, Häuser, Räume, Knöpfe werden angetippt und jede Zeile einmal aufgeschrieben.
//   KARTE=<Schalter>.tsv DIST=<gebaute App> BANK_TMP=<Ordner> node scripts/planspiel-direkt-1223/alle-worte.mjs <Ausgabe.txt> [Profil] [Breite]        erfundene Welt, kein Netz
import fs from 'node:fs'; import path from 'node:path'; import { bankStarten } from '../planspiel-abnahme-1222/bank.mjs'
const aus = process.argv[2], drole = process.argv[3] || 'chefin', breite = Number(process.argv[4] || 1440), K = '[data-geste="planspiel-reiter-planspiel"]'
const bank = await bankStarten({ karte: process.env.KARTE, dist: path.resolve(process.env.DIST), an: ['planspiel:fassung_1223', 'planspiel:innen_modell_1222', 'fix:v2_fahrzeug_kette_1223'] })
const s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page; const FEHLER = []; p.on('pageerror', (e) => FEHLER.push(String(e.message).slice(0, 200)))
await s.geh('/mein_zwilling'); await p.waitForSelector(K, { timeout: 60000 }); await p.click(K)
const stadt = async (bis = Date.now() + 150000) => { for (;;) { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === '' && !window.parent.PSBUEHNE.meta(window).ng.some((x) => /wird gelesen/.test(x.grund || '')))) return f } catch { /* wird getauscht */ } if (Date.now() > bis) throw new Error('keine ganze Lesung'); await p.waitForTimeout(250) } }
// Die Seite wird getauscht, sobald ein neuer Stand da ist: dann gilt der neue Rahmen, und was schon gelesen ist, bleibt hier.
const ALLE = new Map(); let f = null
const bereit = async () => { f = await stadt(); await f.evaluate(() => {
  if (window.__lies) return
  const Z = window.__zeilen = new Map(), sauber = (t) => t.replace(/\s+/g, ' ').trim()
  window.__lies = (wo) => { const nimm = (t) => { t = sauber(t || ''); if (t && !Z.has(t)) Z.set(t, wo) }; for (const z of (document.body.innerText || '').split('\n')) nimm(z); for (const e of document.querySelectorAll('[title],[aria-label],[placeholder]')) { nimm(e.getAttribute('title')); nimm(e.getAttribute('aria-label')); nimm(e.getAttribute('placeholder')) } }
  window.__lies('Start')
}) }
const holen = async () => { for (const [t, wo] of await f.evaluate(() => [...window.__zeilen])) if (!ALLE.has(t)) ALLE.set(t, wo) }
const tu = async (fn, arg) => { for (let n = 0; ; n++) try { const x = await f.evaluate(fn, arg); await holen(); return x } catch (e) { if (n > 2 || !/detached|destroyed|__zeilen|__lies|not iterable/.test(String(e.message))) throw e; await bereit() } }
await bereit()
const NIE = /^(voll|einApp|inapp|bApp|menue0|tour|live|ziel|simapp|bezugApp)(:|$)/
// in jeder Ansicht: jede Art von Knopf höchstens viermal, zwei Ebenen tief
const runde = async (wo, tief) => { const gesehen = new Map(); for (let n = 0; n < tief; n++) {
  const do_ = await tu((nie) => { const v = (e) => e.offsetParent !== null; return [...new Set([...document.querySelectorAll('[data-do]')].filter(v).map((e) => e.dataset.do))].filter((d) => !new RegExp(nie).test(d)) }, NIE.source), neu = do_.find((d) => { const a = d.split(':')[0]; return !gesehen.has(d) && [...gesehen.keys()].filter((x) => x.split(':')[0] === a).length < 4 }); if (!neu) break
  gesehen.set(neu, 1); try { await tu(({ d, wo }) => { const e = [...document.querySelectorAll('[data-do]')].find((x) => x.dataset.do === d && x.offsetParent !== null); if (e) e.click(); return new Promise((r) => setTimeout(() => { window.__lies(wo + ' › ' + d); r() }, 90)) }, { d: neu, wo }) } catch (e) { FEHLER.push(wo + ' ' + neu + ': ' + String(e.message).slice(0, 120)); break } } }
const haeuser = await tu(() => Object.keys(HAUS))
for (const h of haeuser) await tu(async (h) => { oeffnen(h); await new Promise((r) => setTimeout(r, 60)); window.__lies('Haus ' + h); for (let i = 0; i < HAUS[h].r.length; i++) { const b = document.querySelector(`#raumtabs [data-raum="${i}"]`); if (b) b.click(); await new Promise((r) => setTimeout(r, 30)); window.__lies(`Haus ${h}, Raum ${i + 1}`); const d = [...document.querySelectorAll('[data-d]')].filter((e) => e.offsetParent !== null).slice(0, 3); for (const e of d) { e.click(); await new Promise((r) => setTimeout(r, 30)); window.__lies(`Haus ${h}, Raum ${i + 1}, Ding`) } } if (typeof schliessen === 'function') schliessen() }, h).catch((e) => FEHLER.push(h + ': ' + String(e.message).slice(0, 160)))
const schreib = () => fs.writeFileSync(aus, [...ALLE].map(([t, wo]) => `${wo}\t${t}`).join('\n'))
await schreib(); for (const k of [0, 1, 2, 3]) { await tu((k) => document.querySelector(`[data-do="modus:${k}"]`)?.click(), k); await p.waitForTimeout(1500); await tu((k) => window.__lies('Ansicht ' + k), k); await runde('Ansicht ' + k, 110); await schreib() }
console.log(`${(fs.readFileSync(aus, 'utf8').match(/\n/g) || []).length + 1} Zeilen → ${aus}`); console.log([...new Set(FEHLER)].slice(0, 15).join('\n')); await s.zu(); await bank.zu(); process.exit(0)
