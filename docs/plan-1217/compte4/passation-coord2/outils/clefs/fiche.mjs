import fs from 'node:fs'; import path from 'node:path'
const [wurzel, liste] = process.argv.slice(2); const dir = path.join(wurzel, 'docs/schalter')
const namen = fs.readdirSync(dir).filter((n) => n.endsWith('.md')), text = new Map(namen.map((n) => [n, fs.readFileSync(path.join(dir, n), 'utf8')]))
for (const k of fs.readFileSync(liste, 'utf8').split(/\s+/).filter(Boolean)) { const slug = k.replace(/[:._]/g, '-') + '.md'; const n = text.has(slug) ? slug : namen.find((x) => text.get(x).includes(k)); if (!n) { console.log('## ' + k + ' : KEINE FICHE'); continue }
  const t = text.get(n).split('\n').filter((l) => l.trim()).map((l) => l.trim()); const w = t.filter((l) => /\bAN\b|allum|einschalt|Ein:|ein\b.*:|Was (sich|man)|sieht|Wirkung/i.test(l) && !/^#/.test(l)).slice(0, 2)
  console.log('## ' + k + (n === slug ? '' : ' (in ' + n + ')') + '\n' + [t[0], ...(w.length ? w : t.slice(1, 3))].map((l) => l.slice(0, 330)).join('\n')) }
