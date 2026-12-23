// ============================================================
//  C2-ROUGES-SUITE 23.12.2026 — LA PREUVE DU DIRECT, DANS L'APP ENTIÈRE. Monde de banc (PGlite, toutes les migrations, RLS), aucun hôte réel,
//  les vrais Teile et Bauer, la vraie page de public/planspiel-fassung sous les vrais en-têtes de public/_headers.
//  Navigateur 1 : la Geschäftsführung se connecte, ouvre « Planspiel » ; la page dit « Live » et l'heure.
//  Navigateur 2 : une autre personne change UNE Zusage dans l'app ; la sonnette du serveur (app_state_signal, écrite par la base) est transmise
//  comme Supabase le fait ; le navigateur 1 doit montrer la nouvelle lecture. Les secondes sont mesurées.
//    BANK_TMP=<d> node scripts/planspiel-fassung/direkt-beweis.mjs --dist <dist> --karte <CLES.tsv> [--breite 1440] [--bilder <d>]
// ============================================================
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1] }, WURZEL = fileURLToPath(new URL('../../', import.meta.url))
const { bankStarten } = await import('../planspiel-abnahme-1222/bank.mjs')
const bank = await bankStarten({ karte: arg('karte'), an: ['planspiel:fassung_1223', ...String(arg('an', '')).split(',').filter(Boolean)], dist: arg('dist') }), breite = Number(arg('breite', 1440))
let rot = 0; const pruefe = (n, gut, mehr = '') => { if (!gut) rot++; console.log(`${gut ? 'ok  ' : 'ROT '} ${n} · ${mehr}`) }
/** Les en-têtes de Cloudflare : chaque règle qui couvre le chemin, dans l'ordre ; « ! » retire. */
const KOPF = (pfad) => { const h = {}; let da = false; for (const z of fs.readFileSync(path.join(WURZEL, 'public/_headers'), 'utf8').split('\n')) { if (!z.trim() || z.startsWith('#')) continue; if (!/^\s/.test(z)) { const m = z.trim(); da = m.endsWith('*') ? pfad.startsWith(m.slice(0, -1)) : pfad === m; continue } if (!da) continue; const t = z.trim(); if (t.startsWith('!')) { delete h[t.slice(1).trim().toLowerCase()]; continue } const i = t.indexOf(':'); h[t.slice(0, i).trim().toLowerCase()] = t.slice(i + 1).trim() } return h }
const bild = async (p, n) => { if (arg('bilder')) { fs.mkdirSync(arg('bilder'), { recursive: true }); await p.screenshot({ path: path.join(arg('bilder'), n + '.png') }) } }

// le monde d'avant : la personne du deuxième navigateur n'a pas encore répondu pour UNE Schicht à venir de cette semaine (sinon elle a déjà tout confirmé)
{ const roh = (await bank.db.query("select value from public.app_state where key = 'state:conf2'")).rows[0].value, c = typeof roh === 'string' ? JSON.parse(roh) : roh, ma = (await bank.db.query("select mitarbeiter_id m from public.profiles where role = 'mitarbeiter' and mitarbeiter_id is not null limit 1")).rows[0].m
  const heute = new Date(), diese = (k) => { const m = /^(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)/.exec(k); return !!m && Math.abs(new Date(2000 + +m[5], +m[4] - 1, +m[3], 23) - heute) < 7 * 864e5 && new Date(2000 + +m[5], +m[4] - 1, +m[3], 23) >= heute }, tag = (heute.getDay() + 6) % 7
  const k = Object.keys(c).find((x) => diese(x) && [`#${ma}`, `_${ma}`, `_${ma.replace(/-/g, ' ')}`].some((n) => x.toLowerCase().endsWith(n))), z = k && Object.keys(c[k].schichten).filter((x) => +(/:t(\d)/.exec(x) || [])[1] > tag).sort().at(-1); if (!z) { console.log('Welt: keine Schicht zum Offenlassen', ma, Object.keys(c).slice(-3)); await bank.zu(); process.exit(1) }
  delete c[k].schichten[z]; await bank.db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:conf2'", [JSON.stringify(c)]) }
const A = await bank.sitzung({ drole: 'chefin', breite, planspiel: false }), p = A.page
await A.ctx.route((u) => u.href.startsWith(bank.APP), async (r) => { if (r.request().resourceType() !== 'document') return r.continue(); const a = await r.fetch({ url: r.request().url().replace('bank.staging.localhost', '127.0.0.1') }), h = KOPF(new URL(r.request().url()).pathname); if (h['content-security-policy']) h['content-security-policy'] = h['content-security-policy'].replace(/;?\s*upgrade-insecure-requests/, '').replace("connect-src 'self'", "connect-src 'self' https://bank.supabase.co wss://bank.supabase.co"); return r.fulfill({ response: a, headers: { ...a.headers(), ...h } }) })
await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('nav', { timeout: 90000 }); await A.ruhig(15000); await A.geh('/mein_zwilling')
const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 60000 }); await A.ruhig(6000)
const warn = []; p.on('console', (c) => { if (/planspiel-fassung|Teil|direkt/i.test(c.text())) warn.push(c.text().slice(0, 1500)) }); A.http4.length = 0; const t0 = Date.now(); await p.click(K)
const auf = await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: Number(arg('geduld', 90000)) }).then(() => true, () => false), oeffnen = Date.now() - t0
pruefe('die Seite ist offen', auf, `${(oeffnen / 1000).toFixed(1)} s bis zum ersten Bild`)
if (!auf) { console.log(await p.evaluate(() => document.querySelector('.pfh')?.innerText), '\n' + warn.join('\n'), '\n' + [...new Set(A.http4)].join('\n')); await bild(p, 'nicht-offen'); await bank.zu(); process.exit(1) }
const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?/.test(new URL(f.url(), bank.APP).pathname)) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === '')) return f } catch { /* il part */ } return null }
const warte = async (f, ms) => { const bis = Date.now() + ms; for (;;) { try { const x = await f(); if (x) return x } catch { /* le cadre change */ } if (Date.now() > bis) return null; await p.waitForTimeout(100) } }
const meta = async () => { const f = await stadt(); return f ? f.evaluate(() => window.parent.PSBUEHNE.meta(window)) : null }, lies = async () => { const f = await stadt(); return f ? f.evaluate(() => ['d1', 'd2', 'd3'].map((k) => window.parent.PSBUEHNE.block(window, k)).join('\n')) : null }
const m = await warte(async () => { const x = await meta(); return x && x.quelle === 'direkt' ? x : null }, 180000)
// h96k : la page s'ouvre par étapes et dit « Live wird gelesen … » tant qu'une étape manque ; l'état jugé est celui d'après la dernière étape
const LIVE = /(Live|Direkt)[\s·]*(vollständig gelesen\s*)?(Stand\s*)?\d\d:\d\d/; let text = ''; const tLive = Date.now()
await warte(async () => { const f = await stadt(); if (!f) return null; text = await f.evaluate(() => document.body.innerText); return LIVE.test(text) }, 60000)
const zeiten = await p.evaluate(() => performance.getEntriesByType('measure').filter((e) => e.name.startsWith('psf:')).map((e) => [e.name.slice(4), Math.round(e.startTime), Math.round(e.duration)])); { const l = zeiten.slice().sort((a, b) => b[2] - a[2]).slice(0, 14); console.log('     längste Teile (ms):', l.map(([n, , d]) => `${n} ${d}`).join(' · '), '· Teile', zeiten.length) }
// h96e : l'état s'appelle « Live · Stand hh:mm » (avant : « Direkt »)
pruefe('sagt « Live » mit der Uhrzeit', !!m && LIVE.test(text), `${((Date.now() - tLive) / 1000).toFixed(1)} s nach der ersten Stufe · ${(text.match(/[^\n]*(?:Live|Direkt)[^\n]*(\n[^\n]*){0,2}/) || [''])[0].replace(/\n/g, ' ')} · nicht gelesen: ${m ? ((await meta()) || m).ng.map((x) => x.was + (x.grund ? ` (${x.grund})` : '')).join(', ') || 'nichts' : '?'}`)
await A.ruhig(20000); await p.waitForTimeout(2000); await bild(p, 'direkt')

// ---- la sonnette : la base écrit app_state_signal elle-même ; le banc transmet chaque clé qui a bougé, comme Supabase
const signal = async () => new Map((await bank.db.query('select * from public.app_state_signal')).rows.map((z) => [z.key, JSON.stringify(z)])); let S0 = await signal(), klingelt = true; const gehoert = []
const kling = (async () => { while (klingelt) { const n = await signal(); for (const [k, v] of n) if (S0.get(k) !== v) { A.klingel(k); B.klingel(k); gehoert.push([Date.now(), k]) } S0 = n; await new Promise((r) => setTimeout(r, 60)) } })
// la Zusage vit dans app_state ou dans les tables, selon les clés : la donnée elle-même est relue, où qu'elle soit
const CONF = (await bank.db.query("select table_name t from information_schema.tables where table_schema = 'public' and table_name in ('schicht_bestaetigungen', 'bestaetigung_kv_eintraege')")).rows.map((z) => z.t)
const conf = async () => { const l = [(await bank.db.query("select value from public.app_state where key = 'state:conf2'")).rows]; for (const x of CONF) l.push((await bank.db.query(`select to_jsonb(x) - 'updated_at' z from public.${x} x order by 1`)).rows); return JSON.stringify(l) }
const B = await bank.sitzung({ drole: arg('zweiter', 'mitarbeiter'), breite: arg('zweiter', 'mitarbeiter') === 'mitarbeiter' ? 390 : 1440, planspiel: false }), q = B.page; const laeuft = kling()
await bild(q, 'zweiter-vor'); if (arg('nur-zeigen')) { console.log(await q.evaluate(() => document.body.innerText.slice(0, 3000)), await q.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ')).filter(Boolean).slice(0, 60))) }
// la personne ouvre SA Schicht de demain et l'annule (« kann nicht »), ou l'inverse : un geste de l'app, pas une écriture du banc
const knoepfe = () => q.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => x.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean))
for (const w of String(arg('weg', '')).split('|').filter(Boolean)) { await q.locator('button', { hasText: new RegExp(w.replace(/ /g, '\\s*'), 'i') }).first().click({ timeout: 15000 }).catch((e) => console.log('     Weg: ' + String(e).slice(0, 120))); await q.waitForTimeout(700); await B.ruhig(4000, 300) }
const feld = q.locator('textarea:visible').first(); if (await feld.count()) await feld.fill('Probe des Bancs')
if (arg('nur-zeigen')) console.log(JSON.stringify(await knoepfe())); await bild(q, 'zweiter-schicht')
await A.ruhig(20000); await p.waitForTimeout(3000)
const vorC = await conf(), vorA = await lies(), t1 = Date.now()
const geklickt = await q.locator('button', { hasText: new RegExp(arg('knopf', 'Zusagen|Bestätigen|Ich komme|Ja'), 'i') }).first().click({ timeout: 15000 }).then(() => true, (e) => String(e).slice(0, 200))
const inBasis = geklickt === true && await warte(async () => (await conf()) !== vorC, 20000), t2 = Date.now(); pruefe('zweiter Browser: die Zusage ist in der Datenbank', !!inBasis, geklickt === true ? `${((t2 - t1) / 1000).toFixed(1)} s nach dem Klick` : geklickt)
if (!inBasis) { console.log('     geschrieben: ' + B.schreiben.filter((x) => x.wann >= t1).map((x) => `${x.pfad} ${x.body.slice(0, 160)}`).join('\n       '), '\n     geklingelt: ' + gehoert.map((x) => x[1]).join(', '), JSON.stringify(await knoepfe())); await bild(q, 'zweiter-nein'); await bank.zu(); process.exit(1) }
// seulement une lecture commencée APRÈS l'écriture compte : une autre relecture en route ne prouve rien
const neu = await warte(async () => { const x = await lies(); return x && x !== vorA && Date.parse((await meta()).gelesen) >= t2 - 100 ? x : null }, 60000), t3 = Date.now()
pruefe('erster Browser: die neue Zusage steht in der Seite, ohne Neuladen', !!neu, neu ? `${((t3 - t1) / 1000).toFixed(1)} s nach dem Klick, ${((t3 - t2) / 1000).toFixed(1)} s nach der Datenbank` : 'nichts angekommen; geklingelt: ' + gehoert.map((x) => x[1]).join(', '))
if (neu) { const a = vorA.split('\n').map(JSON.parse), n = neu.split('\n').map(JSON.parse), ab = []; const gleich = (x, y, w) => { if (ab.length > 400 || x === y) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) gleich(x[k], y[k], `${w}.${k}`) } else ab.push(`${w}: ${JSON.stringify(x)} → ${JSON.stringify(y)}`.slice(0, 160)) }; a.forEach((x, i) => gleich(x, n[i], 'd' + (i + 1))); const z = ab.filter((x) => !/jetzt|gelesen|\.t:|\.um:/.test(x)); console.log(`     ${ab.length} Werte anders, zum Beispiel:\n       ` + (z.filter((x) => /zusag|bestaet|bestät|offen|wartet|abgesagt/i.test(x)).concat(z)).slice(0, 12).join('\n       ')) }
await p.waitForTimeout(1500); await bild(p, 'nach-zusage'); await bild(q, 'zweiter-nach'); klingelt = false; await laeuft
console.log('     Fehler der Seite: ' + (A.konsole.filter((x) => /pageerror/.test(x)).join('; ') || 'keine') + ' · 4xx/5xx: ' + JSON.stringify([...new Set(A.http4)].slice(0, 6)) + ' · fremde Hosts: ' + A.fremd.length)
await bank.zu(); console.log(rot ? `ROT: ${rot}` : 'GRÜN'); process.exit(rot ? 1 : 0)
