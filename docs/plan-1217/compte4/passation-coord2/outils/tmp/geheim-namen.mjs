// nur NAMEN der Edge-Geheimnisse, nie Werte
import fs from 'node:fs'
const ref = process.argv[2]
const src = fs.readFileSync('/tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/outils/qfull.mjs','utf8')
const m = src.match(/process\.env\.([A-Z_]+)/g) || []
const namen = [...new Set(m.map(x => x.replace('process.env.', '')))]
const tok = namen.map(n => [n, process.env[n]]).find(([n, v]) => v && /TOKEN|ACCESS/.test(n))
if (!tok) { console.log('kein Zugang; Namen im Werkzeug:', namen.join(',')); process.exit(1) }
const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/secrets`, { headers: { Authorization: 'Bearer ' + tok[1] } })
if (!r.ok) { console.log('Antwort', r.status); process.exit(1) }
const j = await r.json()
console.log(ref.slice(0, 4), j.length, 'Geheimnisse:', j.map(x => x.name + (x.updated_at ? ' (' + String(x.updated_at).slice(0, 16) + ')' : '')).sort().join(' · '))
