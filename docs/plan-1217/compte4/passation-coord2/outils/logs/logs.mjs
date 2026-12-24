// logs.mjs <ref> <stunden> <datei.sql> <nr> : liest eine Zaehlung aus den Server-Protokollen (nur lesen, nur Arten und Anzahlen)
import fs from 'node:fs'
const [, , ref, std, datei, nr] = process.argv
const t = fs.readFileSync(datei, 'utf8').replace(/^--.*$/gm, ''), sql = t.split(';').map((x) => x.trim()).filter(Boolean)[+nr - 1]
const ende = new Date(), start = new Date(ende - +std * 3600e3)
const u = new URL(`https://api.supabase.com/v1/projects/${ref}/analytics/endpoints/logs`)
u.searchParams.set('sql', sql); u.searchParams.set('iso_timestamp_start', start.toISOString()); u.searchParams.set('iso_timestamp_end', ende.toISOString())
const r = await fetch(u, { headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` } }); const x = await r.text()
let j; try { j = JSON.parse(x) } catch { console.log(r.status, x.slice(0, 300)); process.exit(1) }
if (!j.result) { console.log(r.status, JSON.stringify(j).slice(0, 600)); process.exit(1) }
const maske = (s) => String(s ?? '').replace(/[\w.+-]+@[\w.-]+/g, '<mail>').replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, '<ip>').replace(/"[^"]*"/g, '"…"').replace(/\b[0-9a-f]{8}-[0-9a-f-]{20,}\b/g, '<id>')
console.log(r.status, j.result.length, 'Zeilen'); for (const z of j.result) console.log(Object.values(z).map(maske).join(' | ').slice(0, 260))
