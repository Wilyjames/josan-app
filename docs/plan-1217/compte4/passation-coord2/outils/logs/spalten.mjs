const ref = process.argv[2], sql = process.argv[3], std = +(process.argv[4] || 1), nurNamen = process.argv[5] !== 'zeilen'
const ende = new Date(), start = new Date(ende - std * 3600e3), u = new URL(`https://api.supabase.com/v1/projects/${ref}/analytics/endpoints/logs`)
u.searchParams.set('sql', sql); u.searchParams.set('iso_timestamp_start', start.toISOString()); u.searchParams.set('iso_timestamp_end', ende.toISOString())
const r = await fetch(u, { headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` } }), x = await r.text(); let j; try { j = JSON.parse(x) } catch { console.log(r.status, x.slice(0, 200)); process.exit(1) }
if (!j.result) { console.log(r.status, JSON.stringify(j).slice(0, 500)); process.exit(1) }
const maske = (s) => String(s ?? '').replace(/[\w.+-]+@[\w.-]+/g, '<mail>').replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, '<ip>').replace(/"[^"]*"/g, '"…"').replace(/\b[0-9a-f]{8}-[0-9a-f-]{20,}\b/g, '<id>')
if (nurNamen) { const f = (o, p = '') => Object.entries(o || {}).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? f(v, p + k + '.') : [p + k + ':' + (Array.isArray(v) ? 'liste' : typeof v)]); console.log(j.result.length, f(j.result[0]).join(', ').slice(0, 1500)) }
else for (const z of j.result) console.log(Object.values(z).map(maske).join(' | ').slice(0, 240))
