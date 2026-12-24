import fs from 'node:fs'; const [, , ref, datei, ziel] = process.argv
const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: fs.readFileSync(datei, 'utf8') }) })
let t = await r.text(); try { const j = JSON.parse(t); t = j.message || j.error || t } catch {}
fs.writeFileSync(ziel, t.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<id>').replace(/[\w.+-]+@[\w.-]+/g, '<mail>')); console.log(r.status, t.length, 'Zeichen')
