// Inventaire des branches c4/ : node inventar.mjs <dépôt> <production> [tête réunie …]   → JSON sur stdout. Lit git seulement, n'écrit rien.
// Pour chaque branche : contenue ? sinon, combien de lignes d'app ajoutées par elle (depuis son point de départ avec la production) manquent dans chaque tête.
// --verlust : lignes ajoutées par un commit simple, jamais retirées par un commit simple, et pourtant absentes de la tête : une fusion les a effacées.
import { execFileSync } from 'node:child_process'
const [dir, prod, ...rest] = process.argv.slice(2), verlust = rest.includes('--verlust'), tetes = [prod, ...rest.filter((x) => !x.startsWith('--'))]
const g = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 2 ** 31 - 1 })
const ok = (...a) => { try { execFileSync('git', ['-C', dir, ...a], { stdio: 'ignore' }); return true } catch { return false } }
const WAHL = ['--', 'src', 'public', 'supabase/migrations', 'supabase/functions', ':(exclude)**/__tests__/**', ':(exclude)**/*.test.*', ':(exclude)**/*.gen.js*', ':(exclude)**/_*.json', ':(exclude)**/fichenIndex.json', ':(exclude)**/schalterManifest.json', ':(exclude)src/modules/planspielFassung/seite/fassung/**', ':(exclude)public/planspiel/**', ':(exclude)public/planspiel-fassung/**', ':(exclude)**/.basis-*']
const gross = new Map(), datei = (t, f) => { const k = t + ':' + f; if (!gross.has(k)) { let s = ''; try { s = execFileSync('git', ['-C', dir, 'show', k], { encoding: 'utf8', maxBuffer: 2 ** 30, stdio: ['ignore', 'pipe', 'ignore'] }) } catch { /* absente */ } gross.set(k, new Set(s.split('\n').map((z) => z.trim()))) } return gross.get(k) }
const zaehlt = (z) => z.length >= 12 && !/^(\/\/|\/\*|\*|--|#|import\b)/.test(z)
if (verlust) {
  const add = new Map(), weg = new Set(), von = new Map(); let c = '', f = '', kopf = false
  for (const z of g('log', '-p', '--no-merges', '--no-color', '--no-renames', '--unified=0', '--since=2026-12-22T00:00:00Z', '--format=@@C %h %an %s', prod, ...WAHL).split('\n')) {
    if (z.startsWith('@@C ')) { c = z.slice(4); kopf = true } else if (z.startsWith('diff --git ')) { kopf = true; f = z.replace(/^diff --git a\/.* b\//, '') } else if (z.startsWith('@@ ')) kopf = false
    else if (kopf) continue
    else if (z[0] === '+') { const t = z.slice(1).trim(); if (zaehlt(t)) { von.set(c, (von.get(c) || 0) + 1); const k = f + '\0' + t; if (!add.has(k)) add.set(k, c) } } else if (z[0] === '-') weg.add(f + '\0' + z.slice(1).trim())
  }
  const nach = {}; for (const [k, cs] of add) { if (weg.has(k)) continue; const [fi, t] = k.split('\0'); if (datei(prod, fi).has(t)) continue; (nach[cs] ||= { von: von.get(cs), z: [] }).z.push(fi + (datei(prod, fi).size < 2 ? ' (Datei fehlt)' : '') + ' :: ' + t.slice(0, 200)) }
  console.log(JSON.stringify(nach, null, 1)); process.exit(0)
}
const aus = []
for (const z of g('for-each-ref', '--format=%(refname:short)%09%(objectname)%09%(committerdate:iso-strict)', 'refs/remotes/origin/c4').trim().split('\n')) {
  const [ref, sha, am] = z.split('\t'), r = { b: ref.slice(10), sha: sha.slice(0, 11), am, in: tetes.map((t) => ok('merge-base', '--is-ancestor', sha, t)) }
  if (!r.in[0]) {
    const mb = g('merge-base', sha, prod).trim(), neu = []; let f = ''
    for (const l of g('diff', '--no-color', '--unified=0', '--no-renames', mb, sha, ...WAHL).split('\n')) { if (l.startsWith('+++ ')) f = l.slice(6); else if (l[0] === '+') { const t = l.slice(1).trim(); if (zaehlt(t)) neu.push([f, t]) } }
    r.neu = neu.length; r.fehlt = tetes.map((t, i) => (r.in[i] ? 0 : neu.filter(([fi, x]) => !datei(t, fi).has(x)).length))
    const letzte = tetes.length - 1, off = neu.filter(([fi, x]) => tetes.every((t) => !datei(t, fi).has(x))); r.offen = off.length; r.wo = [...new Set(off.map((x) => x[0]))].slice(0, 12); r.probe = off.slice(0, 6).map((x) => x[1].slice(0, 140)); void letzte
  }
  aus.push(r)
}
console.log(JSON.stringify(aus, null, 1))
