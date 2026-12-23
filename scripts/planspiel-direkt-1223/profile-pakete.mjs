// C2-KONZEPT-RECHTE · 23.12.2026 — LA PAGE AVEC LE VRAI PAQUET DE CHAQUE PROFIL. Paquets écrits par `profile.mjs --pakete <dossier>` (monde inventé, RLS du profil).
//   node scripts/planspiel-direkt-1223/profile-pakete.mjs <dossier seite> <dossier public> <dossier pakete> [images]
// Un « € » seul sur sa ligne est l’icône des Finanzen, pas un montant : le nombre et le signe doivent se suivre.
// Le profil arrive chez lui, sans erreur ; toutes ses maisons et tous ses Fälle s'ouvrent ; aucun montant hors direction ; un refus se lit « nicht sichtbar ».
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'
import { SEITE_VON } from '../../src/modules/planspielFassung/direkt/ich.js'
const { chromium } = createRequire(import.meta.url)('playwright'), [SEITE, OEFF, PAK, BILD] = process.argv.slice(2).map((p) => path.resolve(p)), { start } = await import(pathToFileURL(path.join(SEITE, 'direkt-pruefstand.mjs')).href)
let gut = 0, rot = 0; const ok = (was, w, m = '') => { if (w) gut++; else { rot++; console.log('ROT  ' + was, m) } }, S0 = await start(OEFF), b = await chromium.launch()
for (const [app, k] of Object.entries(SEITE_VON)) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const N = `${w} ${app}: `, dir = path.join(PAK, app); if (!fs.existsSync(dir)) { ok(N + 'Paket fehlt', false); continue }
  const lies = (n) => fs.readFileSync(path.join(dir, n + '.json'), 'utf8'), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: BILD ? 2 : 1, isMobile: w < 700, hasTouch: w < 700 }), fehler = []; p.on('pageerror', (e) => fehler.push(String(e.message).slice(0, 200)))
  await p.goto(S0.url); await p.waitForFunction(() => POST.some((m) => m.art === 'bereit')); const g = new Date().toISOString()
  await p.evaluate((m) => schick(m), { art: 'stand', gelesen: g, d1: lies('d1'), d2: lies('d2'), d3: lies('d3') })
  const da = await p.waitForFunction((g) => POST.find((m) => (m.art === 'gezeigt' || m.art === 'fehler') && m.gelesen === g), g, { timeout: 60000 }).then((x) => x.jsonValue(), () => null)
  ok(N + 'die Stadt steht', da && da.art === 'gezeigt', JSON.stringify(da) + ' ' + fehler.join(' | ')); if (!da || da.art !== 'gezeigt') { await p.close(); continue }
  let f = null; for (const r of p.frames().slice(2)) { try { if (await r.evaluate(() => window.FERTIG === 1 && window.frameElement && window.frameElement.className === '')) f = r } catch { /* ancien cadre */ } }
  const r = await f.evaluate((k) => {
    const aus = { profil: S.profil, haeuser: 0, raeume: 0, faelle: 0, kaputt: [], geld: [], zu: [] }, GELD = /\d[\d.]*(,\d+)?[ \u00a0\u202f]?€/, text = () => document.body.innerText, pruef = (was) => { const t = text(); if (GELD.test(t)) aus.geld.push(was + ' ' + t.match(GELD)[0]) }
    pruef('Ankunft')
    for (const h of Object.keys(HAUS)) { try { act('haus:' + h); aus.haeuser++; pruef(h); if (/für dein Profil nicht sichtbar/i.test(text())) aus.zu.push(h) } catch (e) { aus.kaputt.push(h + ': ' + e.message) } }
    // chaque pièce des maisons, avec ses dix premières choses : c'est là que vivent les montants ; puis quatre personnes et quatre chantiers
    const alle = Object.keys(HAUS), innen = [...alle.filter((h) => !/^(ma|bs)\./.test(h)), ...alle.filter((h) => /^ma\./.test(h)).slice(0, 4), ...alle.filter((h) => /^bs\./.test(h)).slice(0, 4)]
    for (const h of innen) { try { oeffnen(h); HAUS[h].r.forEach((r, i) => { aus.raeume++; S.raum = i; S.seite = 0; for (let d = 0; d < Math.max(1, Math.min(10, r[3].length)); d++) { S.ding = r[3].length ? i + ':' + d : ''; malen({}); pruef(h + ' Raum ' + (i + 1)) } }); S.ding = ''; act('raus') } catch (e) { aus.kaputt.push(h + ' innen: ' + e.message) } }
    for (const x of faelle()) { try { act('fallId:' + x.id); aus.faelle++; pruef(x.id) } catch (e) { aus.kaputt.push(x.id + ': ' + e.message) } }
    try { const d = document.createElement('div'); d.innerHTML = EINST.tafel(); aus.einst = d.innerText || d.textContent } catch (e) { aus.kaputt.push('Einstellungen: ' + e.message) }
    return aus
  }, k)
  ok(N + 'eigenes Profil', r.profil === k, r.profil); ok(N + 'Häuser und Fälle öffnen', r.haeuser > 15 && !r.kaputt.length, r.kaputt.slice(0, 3).join(' | ')); ok(N + 'keine Fehler', !fehler.length, fehler.slice(0, 3).join(' | '))
  const leitung = ['gf', 'ad'].includes(k); if (k !== 'gf') ok(N + 'kein Betrag', !r.geld.length, r.geld.slice(0, 3).join(' | ')); else ok(N + 'Gegenprobe: die Leitung sieht Beträge', r.geld.length > 0)
  ok(N + (leitung ? 'Einstellungen offen' : 'Einstellungen: nicht sichtbar'), leitung ? r.einst.length > 500 : /Für dein Profil nicht sichtbar/.test(r.einst), r.einst.slice(0, 80)); ok(N + (leitung ? 'nichts verborgen' : 'Verborgenes ist gesagt'), leitung ? !r.zu.length : r.zu.length > 0, r.zu.join(','))
  if (w === 1440) console.log(`${app}: ${r.haeuser} Häuser, ${r.raeume} Räume, ${r.faelle} Fälle, nicht sichtbar in: ${r.zu.join(', ') || '—'}`); if (BILD) await p.screenshot({ path: path.join(BILD, `${app}-${w}.png`) }); await p.close()
}
console.log(`${gut} gut, ${rot} rot`); await b.close(); process.exit(rot ? 1 : 0)
