import fs from 'node:fs'
const ref = process.argv[2], rx = new RegExp(process.argv[3] || '.', 'i')
const src = fs.readFileSync('/tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/outils/qfull.mjs','utf8')
const namen = [...new Set((src.match(/process\.env\.([A-Z_]+)/g) || []).map(x => x.replace('process.env.', '')))]
const tok = namen.map(n => [n, process.env[n]]).find(([n, v]) => v && /TOKEN|ACCESS/.test(n))
const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/functions`, { headers: { Authorization: 'Bearer ' + tok[1] } })
const j = await r.json()
for (const f of j.filter(x => rx.test(x.slug))) console.log(f.slug, 'v' + f.version, f.status, new Date(f.updated_at).toISOString().slice(0, 16), 'jwt', f.verify_jwt)
