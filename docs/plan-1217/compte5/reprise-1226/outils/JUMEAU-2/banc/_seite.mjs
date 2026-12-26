import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
function seiteBauen(bus, dist) {
  const w = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-seite-')), q = path.join(bus, 'planspiel-direkt-1223'), haut = path.join(bus, 'maquette-1222/echt'), bau = path.join(w, 'echt/bau'), m = path.join(w, 'm'), lauf = (c, a) => execFileSync(c, a, { stdio: ['ignore', 'pipe', 'inherit'] })
  fs.cpSync(path.join(q, 'seite'), w, { recursive: true }); for (const f of ['module.json', 'stadt.webp', 'stadt.json', 'logo-gold.png', 'inter-latin.woff2']) if (!fs.existsSync(path.join(w, f))) fs.copyFileSync(path.join(haut, f), path.join(w, f))
  fs.mkdirSync(bau, { recursive: true }); lauf('node', [path.join(q, 'muster/auspacken.mjs'), m]); const lies = (n) => JSON.parse(fs.readFileSync(path.join(m, n + '.json'), 'utf8')), d1 = lies('d1'), d2 = lies('d2'), d3 = lies('d3')
  if (!d3.profil) d3.profil = { liste: Object.keys(d2.pr.l).map((c) => [c, (d2.f.find((f) => f.p.includes(c)) || d2.f[0]).id]) }
  fs.writeFileSync(path.join(bau, 'haeuser.json'), JSON.stringify(d1)); fs.writeFileSync(path.join(bau, 'rest.json'), JSON.stringify(d2)); for (const [k, v] of Object.entries(d3)) fs.writeFileSync(path.join(bau, `zusatz-${k}.json`), JSON.stringify(v))
  const py = path.join(w, 'bauen.py'); fs.writeFileSync(py, fs.readFileSync(py, 'utf8').replace('/WERKSTATT/maq/stadt.json', path.join(w, 'stadt.json'))); const d = path.join(dist, 'planspiel-fassung'); fs.mkdirSync(d, { recursive: true })
  lauf('python3', [py, 'fassung.html']); lauf('python3', [path.join(w, 'bauen-app.py'), path.join(w, 'fassung.html'), d, path.join(w, 'daten.json')]); lauf('python3', [path.join(w, 'direkt-bauen.py'), d]); fs.rmSync(w, { recursive: true }); return { d1, d2, d3 }
}
seiteBauen(process.argv[2], process.argv[3]);
