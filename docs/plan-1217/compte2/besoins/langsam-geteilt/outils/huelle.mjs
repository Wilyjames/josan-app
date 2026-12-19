import fs from 'node:fs'
const I = JSON.parse(fs.readFileSync(process.argv[2]))
const kinder = {}; const dyn = {}
for (const [m, i] of Object.entries(I)) { for (const p of i.s) (kinder[p] ||= []).push(m); for (const p of i.d) (dyn[p] ||= []).push(m) }
const huelle = (wurzeln) => { const vor = new Map(); const zu = []; for (const w of wurzeln) if (!vor.has(w)) { vor.set(w, null); zu.push(w) }
  while (zu.length) { const m = zu.shift(); for (const k of kinder[m] || []) if (!vor.has(k)) { vor.set(k, m); zu.push(k) } } return vor }
const START = huelle(['src/main.jsx', 'src/lib/rechte.js'])
const startDyn = [...START.keys()].flatMap((m) => dyn[m] || [])
const DAZU = ['src/lib/dokument/planFolger.js', 'src/modules/gemeinsam/ZentraleBand.jsx', 'src/modules/dispoteam/components/DispoTeamLeiste.jsx']
const H = huelle([...START.keys(), ...startDyn, ...DAZU])
console.log('START', START.size, 'HÜLLE', H.size, 'racines dyn du boot', startDyn.length)
for (const z of process.argv.slice(3)) { const k = Object.keys(I).find((x) => x.endsWith(z)); if (!H.has(k)) { console.log(z, ': HORS hülle'); continue }
  const w = []; let x = k; while (x) { w.push(x.replace(/^src\//, '')); x = H.get(x) } console.log(z, ':', w.reverse().join(' → ')) }
// bilan : octets bruts de geteilt rangés par la PORTE (1er module après legacy/App.jsx ou la racine) qui les tire dans la Hülle
if (process.env.GRAPH) { const g = JSON.parse(fs.readFileSync(process.env.GRAPH)); const f = Object.keys(g).find((k) => /assets\/geteilt-[A-Za-z0-9_-]{8}\.js$/.test(k));
  const tor = {}; for (const [m, v] of Object.entries(g[f].modules)) { if (!H.has(m)) { tor['(hors hülle)'] = (tor['(hors hülle)'] || 0) + v; continue }
    const w = []; let x = m; while (x) { w.push(x); x = H.get(x) } w.reverse(); const i = w.findIndex((y) => /legacy\/App\.jsx$/.test(y)); const t = (i >= 0 ? w[i + 1] : w[0]) || m; tor[t] = (tor[t] || 0) + v }
  console.log(Object.entries(tor).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([t, v]) => `${Math.round(v / 1024)} Ko brut ← ${t.replace(/^src\//, '')}`).join('\n')) }
