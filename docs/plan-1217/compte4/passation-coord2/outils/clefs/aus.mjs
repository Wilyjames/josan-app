// Jeder Schalter, den der Code eines Baums liest und der in der Produktion nicht an ist.
import fs from 'node:fs'; import path from 'node:path'
const [wurzel, stand, raus] = process.argv.slice(2)
const an = JSON.parse(fs.readFileSync(stand, 'utf8'))
const KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/
const wo = new Map(), leg = (k, f) => { if (!wo.has(k)) wo.set(k, new Set()); wo.get(k).add(f) }
const gehe = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== '__tests__' && e.name !== 'node_modules') gehe(p); continue }
  if (!/\.(js|jsx|mjs|ts|sql)$/.test(e.name) || /\.test\./.test(e.name)) continue
  const s = fs.readFileSync(p, 'utf8'), f = path.relative(wurzel, p)
  if (/\.sql$/.test(e.name)) { for (const m of s.matchAll(/value\s*->>\s*'([^']+)'/g)) if (KEY.test(m[1])) leg(m[1], 'SQL'); for (const m of s.matchAll(/(?:schalter|flag)_an\s*\(\s*'([^']+)'/g)) if (KEY.test(m[1])) leg(m[1], 'SQL'); continue }
  for (const m of s.matchAll(/["'`]([a-z][a-z0-9_]*[:.][a-z0-9_.:]+)["'`]/g)) if (/_(?:1[01]\d\d|12[0-3]\d)[a-z]?$/.test(m[1]) || /schalter/i.test(s.slice(Math.max(0, m.index - 60), m.index + m[0].length + 20))) leg(m[1], f)
} }
gehe(path.join(wurzel, 'src')); gehe(path.join(wurzel, 'supabase'))
const gut = new Set(['an', 'ein', 'tables', 'kv', 'dual', 'server', 'fiche', true, 'true', 'on'])
const aus = [...wo].filter(([k]) => !gut.has(an[k]) && !/^20\d\d-/.test(String(an[k] ?? ''))).map(([k, f]) => ({ k, stand: an[k] ?? '—', f: [...f] })).sort((a, b) => a.k < b.k ? -1 : 1)
fs.writeFileSync(raus, JSON.stringify(aus, null, 1)); console.log('gelesene Schalter', wo.size, '· nicht an', aus.length)
