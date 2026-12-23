// ============================================================
//  S7-EINS 23.12.2026 — JOSAN ET LA VILLE DANS L'APP ENTIÈRE (monde de banc PGlite, aucun hôte réel ; ville anonyme du bus).
//  La personne demande, Josan répond avec le jumeau, un doigt ouvre CE cas dans la ville ; de la ville, « Frage an Josan » porte le cas ouvert.
//    node scripts/planspiel-fassung/host-bank.mjs --bauen <dist> --bus <bus>/docs/plan-1217 --muster      (la page avec prets/S7-EINS-josan-seite.patch)
//    BANK_TMP=<d> node scripts/planspiel-fassung/josan-bank.mjs --dist <dist> --karte <CLES.tsv> [--breite 1440] [--dunkel] [--aus] [--bilder <d>]
//  --aus : la clé éteinte ; rien du jumeau ne doit se montrer ni être chargé.
// ============================================================
import fs from 'node:fs'; import path from 'node:path'
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1] }, AUS = process.argv.includes('--aus'), DUNKEL = process.argv.includes('--dunkel'), breite = +arg('breite', '1440'), SCHL = 'josan:zwilling_eins_1223'
const { bankStarten } = await import('../planspiel-abnahme-1222/bank.mjs')
const bank = await bankStarten({ karte: arg('karte'), an: ['planspiel:fassung_1223', 'planspiel:innen_modell_1222', ...(AUS ? [] : [SCHL])], ohne: AUS ? [SCHL] : [], dist: arg('dist') })
let rot = 0; const pruefe = (n, gut, mehr = '') => { if (!gut) rot++; console.log(`${gut ? 'ok  ' : 'ROT '} ${breite}${DUNKEL ? ' dunkel' : ''}${AUS ? ' AUS' : ''} · ${n} ${mehr}`) }
const s = await bank.sitzung({ drole: arg('drole', 'chefin'), breite, dunkel: DUNKEL, planspiel: false, skala: arg('bilder') ? 2 : 1 }), p = s.page

const bild = async (n, voll) => { if (!arg('bilder')) return; if (!/stadt/.test(n)) await p.evaluate(() => { const e = [...document.querySelectorAll('[data-anker="assistent.antwort"]')].at(-1); if (e) { e.scrollIntoView({ block: 'start', behavior: 'instant' }); scrollBy(0, -110) } }); await p.waitForTimeout(200); fs.mkdirSync(arg('bilder'), { recursive: true }); await p.screenshot({ path: path.join(arg('bilder'), `josan-${breite}${DUNKEL ? '-dunkel' : ''}-${n}.png`), fullPage: !!voll }) }
const geladen = () => p.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /planspiel-fassung\/|\/(rechenwerk|lesung|antwort)-/.test(n)).length)
const letzte = () => p.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="assistent.antwort"],[data-anker="assistent.refus"],[data-anker="assistent.praezisierung"]')]; const e = l.at(-1); return e ? e.innerText.replace(/\s+/g, ' ') : '' })
const frage = async (t) => { const feld = p.locator('[data-anker="assistent.frage"] input, [data-anker="assistent.eingabe"]').last(); await feld.fill(t); const t0 = Date.now(); await feld.press('Enter'); await p.waitForTimeout(150); let x = await letzte(), erst = 0; while (Date.now() - t0 < 60000 && /Ich schaue in den Zwilling/.test(x = await letzte())) { erst = erst || Date.now() - t0; await p.waitForTimeout(100) } return { x, ms: Date.now() - t0 } }
const knopf = (t) => p.locator('[data-anker="assistent.geste-zwilling"]', t ? { hasText: t } : {}).last()
const stadt = async () => { for (let i = 0; i < 600; i++) { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === '')) return f } catch { /* il part */ } await p.waitForTimeout(100) } return null }
const inStadt = async (was) => { const f = await stadt(); if (!f) return pruefe(was, false, 'die Stadt kommt nicht'); return f }
try {
  await s.ruhig(20000, 2500); await s.geh('/assistent'); await s.ruhig(15000, 1500);   // l'app a fini son démarrage : on mesure Josan, pas elle
  const w0 = s.schreiben.length
  const a = await frage('Was brennt heute?'); await bild('1-brennt')
  if (AUS) { pruefe('kein Wort des Zwillings, nichts geladen', !/Fälle sind blockiert|Planspiel öffnen|Zwilling …/.test(a.x) && await geladen() === 0, a.x.slice(0, 160)); const b = await frage('Wie viele Leistungsnachweise fehlen?'); await bild('2-zahl'); pruefe('die Zahl kommt von gestern', !/Gelesen \d/.test(b.x), b.x.slice(0, 160)) } else {
    pruefe('„Was brennt heute?“ nennt Fälle, Stunden, Wege', /10 Fälle sind blockiert,? 24 sind insgesamt offen/.test(a.x) && /Weg A: /.test(a.x) && /Fahrt: /.test(a.x) && /Bett: /.test(a.x), `${a.ms} ms · ${a.x.slice(0, 200)}`)
    for (const [t, m, n] of [['Wer kann einspringen?', /Weg A: .*Wer: /, '2-einspringen'], ['Welche Schichten sind diese Woche unbesetzt?', /6 Schichten sind diese Woche nicht besetzt/, '3-zahl'], ['Was passiert, wenn Wencke Wencke ausfällt?', /reißt das \d[\d,]* Std\. auf/, '4-wenn']]) { const r = await frage(t); await bild(n); pruefe(t, m.test(r.x), `${r.ms} ms · ${r.x.slice(0, 220)}`) }
    pruefe('nichts läuft seitlich hinaus', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); if (breite < 500) pruefe('jeder Knopf ist groß genug für einen Finger', await p.evaluate(() => [...document.querySelectorAll('[data-anker="assistent.geste-zwilling"]')].every((b) => b.getBoundingClientRect().height >= 40)))
    const t0 = Date.now(); await knopf('fällt aus').click(); let f = await inStadt('„Wenn?“ öffnet die Stadt')
    if (f) { const da = await f.waitForFunction(() => /* global S, R, NM */ S.modus === 2 && S.sim === 4 && R.halt() && NM(R.halt().p[S.schock].i) === 'Wencke Wencke', null, { timeout: 60000 }).then(() => true, () => false); pruefe('ein Fingertipp: DIESER Ausfall steht in der Simulation', da, `${Date.now() - t0} ms`); await p.waitForTimeout(1200); await bild('5-stadt-wenn') }
    await p.goBack(); await p.waitForTimeout(800); pruefe('Zurück führt zu Josan', await p.evaluate(() => location.pathname === '/assistent'))
    const c = await frage('Was brennt heute?'), zweiter = p.locator('[data-anker="assistent.geste-zwilling"]').nth(await p.locator('[data-anker="assistent.geste-zwilling"]').count() - 2), wort = (await zweiter.innerText()).replace(/^Im Planspiel öffnen: /, ''); pruefe('zweite Frage', /Fälle sind blockiert/.test(c.x), `${c.ms} ms`); await zweiter.click(); f = await inStadt('ein Fall öffnet die Stadt')
    if (f) { const da = await f.waitForFunction((w) => /* global F */ S.modus === 0 && F().f.ti === w, wort, { timeout: 20000 }).then(() => true, () => false); pruefe('ein Fingertipp: DIESER Fall ist offen', da, wort); await p.waitForTimeout(1200); await bild('6-stadt-fall')
      await f.evaluate(() => { /* global act */ act('josan') }); await f.locator('#josanText').fill('Wie viele Tankbelege fehlen?'); await bild('7-stadt-frage'); await f.locator('[data-do="josanFrage:eigen"]').click(); await p.waitForFunction(() => location.pathname === '/assistent', null, { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(800)
      const feld = p.locator('[data-anker="assistent.frage"] input, [data-anker="assistent.eingabe"]').last(), steht = await feld.inputValue(); pruefe('die Frage steht im Feld, nichts ist abgeschickt', steht === 'Wie viele Tankbelege fehlen?', steht); const r = await frage(steht); await bild('8-offener-fall'); pruefe('die Antwort nennt die Zahl UND den offenen Fall', /42 Tankbelege fehlen/.test(r.x) && r.x.includes(wort), r.x.slice(0, 300)) }
  }
  const w = s.schreiben.slice(w0).filter((x) => !x.pfad.startsWith('/rest/v1/rpc/') && !/admin-accounts$/.test(x.pfad) && !(/^\/rest\/v1\/app_state/.test(x.pfad) && /beleg[_-]mahnung|aufgabenerinnerung/.test(x.body)));   // les rappels de l'app écrivent quand ils veulent (host-bank.mjs)
  pruefe('keine Tabelle geschrieben', w.length === 0, [...new Set(w.map((x) => x.methode + ' ' + x.pfad + ' ' + x.body.slice(0, 80)))].join(' | ')); const fremd = s.konsole.filter((x) => !/status of (400|404)/.test(x)); pruefe('keine Fehler in der Konsole', !fremd.length, fremd.slice(0, 3).join(' | ')); if (s.http4.length) console.log('     von der Probe-Datenbank abgelehnt: ' + [...new Set(s.http4.map((x) => x.replace(/\{.*"message":"([^"]*).*/, '$1').slice(0, 150)))].join('\n       '))
} finally { await bank.zu() }
console.log(rot ? `${rot} rot` : 'alles gut'); process.exit(rot ? 1 : 0)
