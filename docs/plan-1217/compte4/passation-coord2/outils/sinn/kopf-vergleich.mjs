// kopf-vergleich.mjs <vorher.json> <nachher.json> : was sich an Kopf, Reitern, Menü, unterer Leiste bewegt hat. Zahlen aus Plaketten verschieben Breiten : Klassen badge/zahl werden getrennt gezählt.
import fs from 'node:fs'; const [a, b] = process.argv.slice(2, 4).map((f) => JSON.parse(fs.readFileSync(f, 'utf8'))); let n = 0
for (const w of Object.keys(a)) { const A = a[w], B = b[w] || [], sa = new Map(), sb = new Map(); for (const x of A) sa.set(x, (sa.get(x) || 0) + 1); for (const x of B) sb.set(x, (sb.get(x) || 0) + 1)
  const weg = [...sa].filter(([k, v]) => (sb.get(k) || 0) < v).map(([k]) => k), neu = [...sb].filter(([k, v]) => (sa.get(k) || 0) < v).map(([k]) => k); n += weg.length + neu.length
  console.log(`${w} : ${A.length} → ${B.length}, anders ${weg.length}/${neu.length}`); for (const x of weg.slice(0, 6)) console.log('   vorher  ' + x.slice(0, 200)); for (const x of neu.slice(0, 6)) console.log('   nachher ' + x.slice(0, 200)) }
console.log(n ? 'UNTERSCHIEDE ' + n : 'GLEICH')
