// wachen-pruefen.mjs <migration> <ref…> : steht jede erwartete Wache genau einmal in der Datenbank ? (nur lesen, nur Funktionsnamen)
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'
const [, , datei, ...refs] = process.argv, t = fs.readFileSync(datei, 'utf8'), O = '/tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/outils/qfull.mjs'
const re = /\('([a-z0-9_]+)',\s*\$a\$([\s\S]*?)\$a\$,\s*\$a\$[\s\S]*?\$a\$\)/g, l = []; let m; while ((m = re.exec(t))) l.push([m[1], m[2]])
console.log(l.length, 'Wachen in', datei.split('/').pop())
for (const ref of refs) {
  const werte = l.map(([n, w]) => `('${n}', $x$${w}$x$)`).join(',')
  const q = `with w(n, t) as (values ${werte}) select w.n, count(p.oid) as funktionen, coalesce(sum((length(p.prosrc) - length(replace(p.prosrc, w.t, ''))) / length(w.t)), 0) as treffer from w left join pg_proc p on p.proname = w.n and p.pronamespace = 'public'::regnamespace group by w.n, w.t order by 1`
  const r = execFileSync('node', [O, ref, q], { encoding: 'utf8', maxBuffer: 1e8 }), j = JSON.parse(r.slice(r.indexOf('[')))
  console.log(ref.slice(0, 4), 'passt', j.filter((x) => +x.treffer === 1).length, '; passt nicht:', JSON.stringify(j.filter((x) => +x.treffer !== 1)))
}
