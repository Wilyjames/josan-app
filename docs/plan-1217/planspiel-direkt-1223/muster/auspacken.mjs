// Die drei Datenblöcke der Seite in ihrer genauen Form, aus der ANONYMEN Fassung (V2 · 22.12.2026 23:00 · 010e7583; Nachweis: 1.258.293 Kontrollen, 0 Lecks).
//   node auspacken.mjs [ordner]     schreibt d1.json (haeuser), d2.json (rest), d3.json (zusatz)
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), AUS = path.resolve(process.argv[2] || HIER); fs.mkdirSync(AUS, { recursive: true });
for (const k of ['d1', 'd2', 'd3']) { const t = zlib.inflateRawSync(Buffer.from(fs.readFileSync(path.join(HIER, k + '.b64'), 'utf8').trim(), 'base64')).toString('utf8'); fs.writeFileSync(path.join(AUS, k + '.json'), t); console.log(k + '.json', Math.round(t.length / 1024) + ' KB', Object.keys(JSON.parse(t)).join(' ')); }
