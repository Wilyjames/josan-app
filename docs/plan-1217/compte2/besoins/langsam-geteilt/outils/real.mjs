// pour un module source donné : le morceau qui le porte et la fermeture statique de ce morceau, en Ko gzip (fichiers de dist)
import fs from 'node:fs'; import zlib from 'node:zlib'
const [, , tree, ...mods] = process.argv
const S = '/tmp/claude-0/s/485174038031/scratchpad'
const g = JSON.parse(fs.readFileSync(`${S}/graph-${tree}.json`))
const gz = (f) => { try { return zlib.gzipSync(fs.readFileSync(`${S}/dist-${tree}/${f}`), { level: 9 }).length } catch { return 0 } }
const BOOT = new Set(); const zu = Object.keys(g).filter((f) => g[f].entry); while (zu.length) { const f = zu.shift(); if (BOOT.has(f)) continue; BOOT.add(f); for (const i of g[f].imports) zu.push(i) }
// App (chargé au boot dynamiquement) et sa fermeture
for (const f of Object.keys(g)) if (/\/App-/.test(f)) { const z = [f]; while (z.length) { const x = z.shift(); if (BOOT.has(x)) continue; BOOT.add(x); for (const i of g[x].imports) z.push(i) } }
for (const m of mods) {
  const c = Object.keys(g).find((f) => Object.keys(g[f].modules).some((k) => k.endsWith(m)))
  if (!c) { console.log(m, ': absent'); continue }
  const seen = new Set(); const z = [c]; while (z.length) { const x = z.shift(); if (seen.has(x)) continue; seen.add(x); for (const i of g[x].imports) z.push(i) }
  const neu = [...seen].filter((x) => !BOOT.has(x))
  const ko = (l) => Math.round(l.reduce((n, f) => n + gz(f), 0) / 102.4) / 10
  console.log(`${m} → ${c.replace('assets/', '')}${BOOT.has(c) ? ' (BOOT)' : ''} | hors boot : ${neu.length} fichiers, ${ko(neu)} Ko gz | ${neu.map((f) => f.replace('assets/', '').replace(/-[\w-]{8}\.js$/, '') + ':' + Math.round(gz(f) / 1024)).join(' ')}`)
}
