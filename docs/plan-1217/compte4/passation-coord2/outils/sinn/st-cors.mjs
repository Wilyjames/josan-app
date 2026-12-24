import { oeffne } from './st-oeffnen.mjs'
const { p, ende } = await oeffne({ drole: 'einsatzleiter', W: 1440, H: 900, sw: 'block' }); const wer = {}
p.on('requestfailed', (r) => { const u = new URL(r.url()); if (!/supabase|josan/.test(u.host)) { const k = u.host + ' ' + (r.failure()?.errorText || ''); wer[k] = (wer[k] || 0) + 1 } }); p.on('request', (r) => { const u = new URL(r.url()); if (!/supabase|josan|^data|^blob/.test(u.host + u.protocol)) { const k = 'Anfrage ' + u.host; wer[k] = (wer[k] || 0) + 1 } })
await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(1500)
for (const w of ['fahrgemeinschaft', 'unterkunft', 'plan', 'fuel']) { const n = JSON.stringify(wer); await p.evaluate((x) => { history.pushState({}, '', '/' + x); dispatchEvent(new PopStateEvent('popstate')) }, w); await p.waitForTimeout(9000); console.log(w, JSON.stringify(wer) === n ? 'nichts Fremdes' : JSON.stringify(wer)) }
await ende?.(); process.exit(0)
