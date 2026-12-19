// pour un module : les chaînes d'import STATIQUES qui remontent jusqu'à un point d'entrée dynamique (import()) ou main.jsx
import fs from 'node:fs'
const I = JSON.parse(fs.readFileSync(process.argv[2]))
for (const ziel of process.argv.slice(3)) {
  const k = Object.keys(I).find((x) => x.endsWith(ziel)); if (!k) { console.log(ziel, 'absent'); continue }
  const vor = new Map([[k, null]]); const zu = [k]; const ein = []
  while (zu.length) { const m = zu.shift(); const i = I[m] || { s: [], d: [] }
    if (i.d.length || /src\/main\.jsx$/.test(m)) ein.push(m)
    for (const p of i.s) if (!vor.has(p)) { vor.set(p, m); zu.push(p) } }
  console.log(`== ${ziel} : ${ein.length} entrées dynamiques l'atteignent en statique`)
  for (const e of ein.slice(0, 8)) { const w = []; let x = e; while (x) { w.push(x.replace(/^src\//, '')); x = vor.get(x) } console.log('  ' + w.join(' → ') + `   [chargé par import() depuis ${(I[e].d[0] || 'main').replace(/^src\//, '')}]`) }
}
