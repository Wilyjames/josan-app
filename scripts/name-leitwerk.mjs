// scripts/name-leitwerk.mjs [<arbre>] [--schreiben] [--alles] [--name=Leitwerk]
//   Chef, 23.12.2026 : le mot « Planspiel » est « très dégradant », « pas adapté » ; il veut « un mot très beau et technique ». Nouveau nom : « Leitwerk ».
//   Remplace le mot dans tout ce qui SE LIT (chaînes et texte JSX) ; jamais les identifiants, chemins, clés (planspiel:…), noms de fichiers ni commentaires.
//   « Das Leitwerk » est neutre comme « das Planspiel » : chaque phrase reste juste (im, zum, des …s, ins). À rejouer après chaque fusion.
//   Sans --schreiben : dit seulement ce qui resterait à changer ; sortie 1 s'il en reste dans l'app (banc : src/__tests__/name-leitwerk-1223.test.js).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { parse } from '@babel/parser'
const arg = process.argv.slice(2), W = path.resolve(arg.find((a) => !a.startsWith('--')) || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')), SCHREIBEN = arg.includes('--schreiben'), ALT = 'Planspiel', NEU = (arg.find((a) => a.startsWith('--name=')) || '--name=Leitwerk').slice(7)
const dateien = execFileSync('git', ['-C', W, 'grep', '-l', '-F', ALT, '--', 'src', 'supabase/functions', ':(exclude)src/**/*.gen.js', ':(exclude)src/**/*.gen.json'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter((f) => /\.(jsx?|mjs|ts|tsx)$/.test(f))
// was kein lesbarer Text ist : Pfade, Dateinamen, Bezeichner, CSS-Klassen, Anker
const TECHNISCH = (s) => /[\\/]\S*Planspiel|Planspiel\S*\.(jsx?|mjs|css|json|html)|\b[a-zA-Z0-9_$]+Planspiel|Planspiel[A-Z0-9_(]|import\(|\bfrom\s/.test(s) && !/(^|[\s„“"»«(>·:;,.!?–—-])Planspiel(s|e|en)?($|[\s„“"»«)<·:;,.!?–—-])/.test(s)
const WORT = /(?<![A-Za-z0-9_$/\\.-])Planspiel(?=(s|e|en|-[A-ZÄÖÜ][a-zäöü])?(?![A-Za-z0-9_$]))/g
let n = 0, m = 0; const liste = [], ALTE = new Set(); const istPruef = (f) => /__tests__|\.test\./.test(f), kern = (s) => s.replace(/^["'`]|["'`]$/g, '').trim()
// erst die App, dann die Prüfungen : in einer Prüfung ändert sich nur, was in der App wirklich anders heißt
dateien.sort((a, b) => istPruef(a) - istPruef(b))
for (const f of dateien) {
  const p = path.join(W, f), t = fs.readFileSync(p, 'utf8'); let baum
  try { baum = parse(t, { sourceType: 'unambiguous', plugins: ['jsx', ...(f.endsWith('.ts') || f.endsWith('.tsx') ? ['typescript'] : [])], errorRecovery: true, tokens: false }) } catch (e) { liste.push(['NICHT GELESEN', f, String(e.message).slice(0, 80)]); continue }
  const stellen = []
  const PRUEF = /__tests__|\.test\./.test(f)
  const geh = (k, eltern) => {
    if (PRUEF && k && k.type === 'CallExpression' && /^(it|test|describe)$/.test((k.callee && (k.callee.name || (k.callee.object && k.callee.object.name))) || '') && k.arguments && k.arguments.length > 1 && /Literal/.test(k.arguments[0].type)) { for (const x of k.arguments.slice(1)) geh(x, k); geh(k.callee, k); return }
    if (!k || typeof k !== 'object') return
    if (Array.isArray(k)) { for (const x of k) geh(x, eltern); return }
    if (typeof k.type !== 'string') return
    if (k.type === 'ImportDeclaration' || k.type === 'ExportAllDeclaration') return
    if (k.type === 'StringLiteral' || k.type === 'DirectiveLiteral') { if (eltern && eltern.type === 'ObjectProperty' && eltern.value === k && eltern.key && (eltern.key.name === 'quelle' || eltern.key.value === 'quelle') && k.value === ALT) return; if (!(eltern && (eltern.type === 'ImportExpression' || (eltern.type === 'CallExpression' && eltern.callee && eltern.callee.type === 'Import')))) stellen.push([k.start, k.end]) }
    else if (k.type === 'TemplateElement' || k.type === 'JSXText') stellen.push([k.start, k.end])
    for (const [s, x] of Object.entries(k)) if (s !== 'loc' && s !== 'leadingComments' && s !== 'trailingComments' && s !== 'innerComments' && s !== 'extra' && x && typeof x === 'object') geh(x, k)
  }
  geh(baum.program, null)
  let neu = t; const ein = []
  for (const [a, b] of stellen.sort((x, y) => y[0] - x[0])) {
    const s = neu.slice(a, b); if (!s.includes(ALT) || TECHNISCH(s)) { if (s.includes(ALT)) liste.push(['gelassen', f, s.slice(0, 120)]); continue }
    const x = s.replace(/\bin den Planspiel\b/g, 'ins ' + NEU).replace(/\bDer Planspiel\b(?!-)/g, 'Das ' + NEU).replace(/\bder Planspiel\b(?!-)/g, 'das ' + NEU).replace(WORT, NEU); if (x !== s && istPruef(f) && (/\/\/ |\/\*/.test(s) || !(ALTE.has(kern(s)) || [...ALTE].some((a) => a.length >= 12 && s.includes(a))))) { liste.push(['Prüfung gelassen', f, s.slice(0, 120)]); continue }
    if (x !== s) { if (!istPruef(f)) ALTE.add(kern(s)); ein.push([s, x]); neu = neu.slice(0, a) + x + neu.slice(b) }
  }
  if (ein.length) { n += ein.length; m++; for (const [s, x] of ein) liste.push(['neu', f, x.slice(0, 160).replace(/\s+/g, ' ')]); if (SCHREIBEN) fs.writeFileSync(p, neu) }
}
const nach = arg.includes('--alles') ? liste : liste.filter((l) => l[0] !== 'neu'); for (const l of nach) console.log(l.join(' | '))
const inApp = liste.filter((l) => l[0] === 'neu' && !istPruef(l[1])).length
console.log(`${n} Texte in ${m} Dateien ${SCHREIBEN ? 'ersetzt' : 'würden ersetzt'}, davon ${inApp} in der App`); if (!SCHREIBEN && inApp) process.exitCode = 1
