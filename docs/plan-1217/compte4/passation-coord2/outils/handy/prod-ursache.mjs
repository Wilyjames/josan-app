// prod-tempo.mjs <ziel> <breite> <höhe> <bremse> : wie lange der Chef wirklich wartet. Testkonto, nur lesen, Telefon-Geschwindigkeit. Druckt nur Zeiten.
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , ZIEL, W = '360', H = '780', BREMSE = '4'] = process.argv, S = '/tmp/claude-0/s/431028195639/scratchpad', ref = 'uvtruhrykxkvjutbzkup', mail = /email:'([^']+)'/.exec(fs.readFileSync(S + '/login.mjs', 'utf8'))[1];
const F2 = (() => { const t = fs.readFileSync(S + '/prod/handy/fluechtig2.json', 'utf8'); return new Map(JSON.parse(t.slice(t.indexOf('['))).map((x) => [x.proname, x])) })(), LIEST = new Set(['zwilling_auftraege_schluessel_lesen', 'kv_tabellen_lesen', 'kv_tabellen_lesen_versioniert', 'zwilling_fakten_lesen', 'kv_zeilen_lesen']), zu = (fn) => { if (LIEST.has(fn)) return false; const x = F2.get(fn); return !!x && (x.schreibt || (x.ruft && !/lesen|stand|uebersicht|liste|lage|zahlen/.test(fn))) };
fs.mkdirSync(ZIEL, { recursive: true });
const keys = await (await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` } })).json(), sr = (Array.isArray(keys) ? keys : []).find((k) => k.name === 'service_role')?.api_key; if (!sr) { console.log('kein Dienstschlüssel'); process.exit(1) }
const r0 = await fetch(`https://${ref}.supabase.co/auth/v1/admin/generate_link`, { method: 'POST', headers: { apikey: sr, Authorization: `Bearer ${sr}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'magiclink', email: mail, redirect_to: 'https://josan-cockpit.de' }) }), j0 = await r0.json(), link = j0.action_link || j0.properties?.action_link;
const px = process.env.HTTPS_PROXY || process.env.https_proxy, b = await chromium.launch(px ? { proxy: { server: px } } : {}), c = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2, isMobile: +W < 700, hasTouch: +W < 700, ignoreHTTPSErrors: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
const gesperrt = {}, zeiten = []; await c.route(/supabase\.co\/(rest|functions|storage)\//, (r) => { const q = r.request(), m = q.method(), u = new URL(q.url()).pathname, fn = /\/rpc\/([a-z0-9_]+)/.exec(u); if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS' || (fn && !zu(fn[1]))) return r.continue(); const n = u.replace(/^\/(rest|functions|storage)\/v1\//, ''); gesperrt[n] = (gesperrt[n] || 0) + 1; return r.abort('blockedbyclient') });
await c.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ entryTypes: ['longtask'] }) } catch (e) { /* ohne */ } });
const p = await c.newPage(); p.on('requestfinished', async (q) => { if (!/supabase\.co\/(rest|functions)/.test(q.url())) return; const t = q.timing(); zeiten.push({ n: new URL(q.url()).pathname.replace(/^\/(rest|functions)\/v1\//, ''), ms: Math.round(t.responseEnd - t.requestStart), wann: Date.now() }) });
const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +BREMSE });
const T = Date.now(), t = () => ((Date.now() - T) / 1000).toFixed(1) + ' s', bild = (n) => p.screenshot({ path: `${ZIEL}/${W}-${n}.png` }).catch(() => {}), stau = async (n) => { const x = await p.evaluate(() => { const l = window.__lt.splice(0); return [l.length, l.reduce((a, b) => a + b[1], 0), Math.max(0, ...l.map((q) => q[1]))] }).catch(() => [0, 0, 0]); console.log(`${n}: blockiert ${(x[1] / 1000).toFixed(1)} s in ${x[0]} Stücken, längstes ${x[2]} ms`) };
await p.goto(link, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForSelector('nav, [role=navigation]', { timeout: 90000 }); console.log('App sichtbar', t());
await p.waitForFunction(() => /Kette der Stunde|KETTE DER STUNDE|Stunden zu prüfen/i.test(document.body.innerText), null, { timeout: 90000 }).then(() => console.log('Lage mit Zahlen', t()), () => console.log('Lage ohne Zahlen nach', t())); await stau('  bis dahin'); await bild('a-lage'); const n0 = zeiten.length; console.log('  Anfragen bis hier', n0);
await p.waitForTimeout(6000);
// zum Planspiel wie ein Mensch
const T1 = Date.now(), t1 = () => ((Date.now() - T1) / 1000).toFixed(1) + ' s', K = '[data-geste="planspiel-reiter-planspiel"]', zahl = () => zeiten.length;
await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')) });
await p.waitForSelector(K, { timeout: 90000 }).catch(() => {}); console.log('Mein Zwilling, Reiter da', t1()); await stau('  bis dahin'); await bild('b-mein-zwilling');
await p.waitForTimeout(3000); const n1 = zahl(), T2 = Date.now(), t2 = () => ((Date.now() - T2) / 1000).toFixed(1) + ' s'; await p.evaluate((k) => document.querySelector(k).click(), K);
const fz = () => ((Date.now() - T) / 1000).toFixed(1) + ' s', fu = (f) => f.url().replace(/^https:\/\/[^/]+/, '').replace(/\?.*$/, '').slice(0, 60);
p.on('frameattached', (f) => console.log('  Rahmen neu', fz(), fu(f))); p.on('framedetached', (f) => console.log('  Rahmen weg', fz(), fu(f))); p.on('framenavigated', (f) => console.log('  Rahmen lädt', fz(), f === p.mainFrame() ? 'HAUPT ' : '', fu(f)));
const stadt = () => p.frames().filter((f) => /\/planspiel-fassung\/stadt/.test(f.url())).pop();
const ruh = (ms) => p.waitForTimeout(ms);
// der Gastgeber tauscht den Rahmen, wenn neue Daten da sind : immer den sichtbaren nehmen, bei Tausch noch einmal
const sicht = async () => { const l = p.frames().filter((f) => /\/planspiel-fassung\/stadt/.test(f.url())); for (const f of l.reverse()) { const h = await f.frameElement().catch(() => null), k = h && await h.boundingBox().catch(() => null); if (k && k.width > 50 && await f.evaluate(() => window.FERTIG === 1).catch(() => false)) return f } return null };
const js = async (fn, a) => { for (let i = 0; i < 40; i++) { const f = await sicht(); if (f) { try { return await f.evaluate(fn, a) } catch (e) { if (!/detached|destroyed|closed/i.test(String(e))) throw e } } await ruh(500) } throw new Error('kein Rahmen') };
const T3 = Date.now(); let da = false; while (Date.now() - T3 < 150000) { if (await sicht()) { da = true; console.log('Stadt sichtbar', t2()); break } await ruh(300) } if (!da) { console.log('keine Stadt'); await bild('x-ohne'); process.exit(1) }
await ruh(+(process.env.RUHE || 9000));
const WORT = new Set(JSON.parse(fs.readFileSync(new URL('./woerter.json', import.meta.url), 'utf8')));
const maske = (t) => String(t || '').replace(/[A-Za-zÄÖÜäöüß]+/g, (x) => (WORT.has(x) || x.length < 3 ? x : '·')).replace(/\d+/g, '#').slice(0, 110);
for (const h of (process.env.HAEUSER || 'zwilling').split(',')) for (const u of (process.env.URSACHEN || 'niemand').split(',')) {
  const l = await js(([h, u]) => { act('haus:' + h); const H = STAU.haus(h); return H.u.filter((q) => q.u === u).flatMap((q) => q.l.map((d) => { const o = OBJ[d]; return { d: String(d).replace(/\d+/g, '#').slice(0, 24), a: o.a, z: o.z, n: o.n, g: o.g, k: o.k, v: o.v ? 1 : 0, m: STAU.mal ? STAU.mal(h, d) : 1 } })) }, [h, u]).catch((e) => String(e).slice(0, 200));
  if (!Array.isArray(l)) { console.log(h, u, l); continue }
  const m = new Map(); for (const x of l) { const s = [x.d.replace(/[^a-z:#_-].*$/i, '').slice(0, 14), x.a, x.z, maske(x.n), '|', maske(x.g), '|', maske(x.k)].join(' '); const e = m.get(s) || [0, 0]; e[0]++; e[1] += x.m; m.set(s, e) }
  console.log('==', h, u, l.length); for (const [s, e] of [...m].sort((a, b) => b[1][1] - a[1][1]).slice(0, 40)) console.log(e.join('/'), s)
}
await b.close(); process.exit(0)
