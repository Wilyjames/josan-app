// setzen-baum.mjs <staging|prod> <slug> <worktree> [trocken] : spielt EINE Server-Funktion samt allen Dateien auf, die sie aus dem Repo lädt (relative Wege bleiben gleich) ; behält verify_jwt. Druckt nie ein Geheimnis.
import { readFileSync, existsSync } from 'node:fs'; import path from 'node:path'
const REF = { staging: 'sbiwnyrmfroabvnbjslj', prod: 'uvtruhrykxkvjutbzkup' }, [, , WELT, SLUG, WT, TROCKEN] = process.argv
if (!REF[WELT] || !SLUG || !WT) { console.log('node setzen-baum.mjs <staging|prod> <slug> <worktree> [trocken]'); process.exit(1) }
const H = { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` }, API = `https://api.supabase.com/v1/projects/${REF[WELT]}/functions`
const start = `supabase/functions/${SLUG}/index.ts`, da = new Map(), offen = [start]
while (offen.length) { const f = offen.pop(); if (da.has(f)) continue; const p = path.join(WT, f); if (!existsSync(p)) { console.log('fehlt:', f); process.exit(1) } const t = readFileSync(p, 'utf8'); da.set(f, t)
  for (const m of t.matchAll(/(?:from|import)\s*\(?\s*["'](\.\.?\/[^"']+)["']/g)) offen.push(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1]))) }
console.log(da.size, 'Dateien:', [...da.keys()].join(' ')); if (TROCKEN === 'trocken') process.exit(0)
const lies = async () => { const r = await fetch(`${API}/${SLUG}`, { headers: H }); return r.ok ? r.json() : null }, vor = await lies(); if (!vor && !process.argv.includes('neu')) { console.log('die Funktion gibt es dort nicht:', SLUG); process.exit(1) }
const form = new FormData(); for (const [f, t] of da) form.append('file', new Blob([t], { type: f.endsWith('.ts') ? 'application/typescript' : 'text/javascript' }), f)
form.append('metadata', JSON.stringify({ name: (vor && vor.name) || SLUG, entrypoint_path: start, verify_jwt: vor ? vor.verify_jwt : true }))
const r = await fetch(`${API}/deploy?slug=${encodeURIComponent(SLUG)}`, { method: 'POST', headers: H, body: form }), t = await r.text(); if (!r.ok) { console.log('GEHT NICHT', r.status, t.slice(0, 500)); process.exit(1) }
const nach = await lies(); console.log(`${WELT} ${SLUG} : v${vor ? vor.version : 0} → v${nach.version}, jwt=${nach.verify_jwt} (vorher ${vor ? vor.verify_jwt : "-"})`)
