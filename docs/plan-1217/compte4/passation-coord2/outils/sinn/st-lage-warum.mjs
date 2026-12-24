// st-lage-warum.mjs <breite> : worauf wartet die Kette der Stunde in der Test-App? Druckt nur Namen von Anfragen, Zeiten, Größen.
import { oeffne } from './st-oeffnen.mjs'
const W = +(process.argv[2] || 360); const { p, ende } = await oeffne({ drole: process.env.DROLE || 'chefin', W, H: W < 700 ? 780 : 900, sw: 'block' }); const t0 = Date.now(), z = [], lt = []
p.on('requestfinished', async (q) => { try { if (!/supabase\.co\/(rest|functions|storage)/.test(q.url())) return; const t = q.timing(), n = new URL(q.url()).pathname.replace(/^\/(rest|functions|storage)\/v1\//, ''); const s = await q.sizes().catch(() => null); let extra = ''; if (/kv_|app_state|plan_woche/.test(n)) { const b = q.postData() || ''; extra = (b.match(/"(p_tag|p_key|key|p_keys)":\s*("[^"]{0,40}"|\[[^\]]{0,80})/) || [])[0] || ''; extra = extra.replace(/[^\w:",\[\]. -]/g, '').slice(0, 60) } z.push({ n, e: extra, ende: (Date.now() - t0) / 1000, ms: Math.round(t.responseEnd - t.requestStart), kb: s ? Math.round(s.responseBodySize / 1024) : 0 }) } catch { /* zu */ } })
await p.evaluate(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(e.duration) }).observe({ entryTypes: ['longtask'] }) } catch { /* ohne */ } }).catch(() => {})
let da = null; while (Date.now() - t0 < 50000) { const x = await p.evaluate(() => /Jede beauftragte Stunde/.test(document.body.innerText)).catch(() => false); if (x) { da = (Date.now() - t0) / 1000; break } await p.waitForTimeout(200) }
const l = await p.evaluate(() => (window.__lt || []).reduce((a, b) => a + b, 0)).catch(() => 0)
console.log('Kette da nach', da, 's · Anfragen', z.length, '· lange Aufgaben', Math.round(l), 'ms'); const v = z.filter((x) => x.ende <= (da || 99))
console.log('die letzten 14 vor der Kette:'); for (const x of v.slice(-14)) console.log(`  ${x.ende.toFixed(1)} s  ${x.ms} ms  ${x.kb} KB  ${x.n} ${x.e}`)
console.log('die langsamsten 12:'); for (const x of [...v].sort((a, b) => b.ms - a.ms).slice(0, 12)) console.log(`  ${x.ms} ms  bis ${x.ende.toFixed(1)} s  ${x.kb} KB  ${x.n} ${x.e}`)
const m = new Map(); for (const x of v) { const e = m.get(x.n) || [0, 0]; e[0]++; e[1] += x.ms; m.set(x.n, e) } console.log('am häufigsten:', [...m].sort((a, b) => b[1][0] - a[1][0]).slice(0, 10).map(([n, e]) => `${n} ×${e[0]}`).join(', '))
await ende?.(); process.exit(0)
