// scripts/name-zwilling.mjs [<arbre>] [--schreiben] [--alles]
//   Chef, 24.12.2026, 00:00 : « le mot Leitwerk ne me plaît pas … c'est cela que tu vas appeler digital zwilling » (l'ancien Planspiel, la ville) ;
//   et la page du Ressort (Übersicht, Kalender, Berichte, Entscheidungen & Abläufe …), qui portait ce nom, s'appelle « Leitwerk ».
//   Remplace dans tout ce qui SE LIT (chaînes, texte JSX) l'ancien nom de la ville (« Planspiel », « Leitwerk ») par « Digitaler Zwilling », avec l'article et la terminaison justes ;
//   jamais les identifiants, chemins, clés (planspiel:…), noms de fichiers ni commentaires. Les textes qui parlent de la page « Leitwerk » sont dans RESSORT : ils restent.
//   À rejouer après chaque fusion. Sans --schreiben : dit ce qui resterait à changer ; sortie 1 s'il en reste dans l'app (banc : src/__tests__/name-zwilling-1224.test.js).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { parse } from '@babel/parser'
const arg = process.argv.slice(2), W = path.resolve(arg.find((a) => !a.startsWith('--')) || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')), SCHREIBEN = arg.includes('--schreiben')
/** Ici « Leitwerk » veut dire la page du Ressort (vue tagesberichte_team). */
export const RESSORT = [/^Leitwerk$/, /„Leitwerk(“| ›)/, /\b(zum|im|ins) Leitwerk(\.| unter „|$)/i, /, das Leitwerk, den Digitalen Zwilling/, /^So wird der Betrieb geführt/, /zeigt der Geschäftsführung das Leitwerk\./, /aus dem Leitwerk\./, /^Im Leitwerk ist noch keine Funktion/]
/** Les fichiers où le mot seul « Leitwerk » nomme cette page ; partout ailleurs, seul, il nommait la ville. */
export const RESSORT_DATEIEN = ['src/lib/assistent/wissen/fragen/leser/fuehrtNicht.js', 'src/lib/assistent/wissen/fragen/leser/leitwerk1225.js', 'src/modules/tagesbericht/schalter.js', 'src/modules/notifications/glockeWeg.js', 'src/modules/zwillingRegler/etape5/modulKarte.js', 'src/modules/planspiel1215/host/plan1222/ville-modi/modell.js', 'src/modules/planspielFassung/direkt/gesten/tabelle.js', 'src/lib/fixProfileSicht1216.js', 'src/modules/koordination/components/GfCockpit.jsx', 'src/modules/v2/ansicht/zwilling/modell.js', 'src/modules/rechte/BaustellenJeKonto.jsx', 'src/modules/planspiel1215/host/wennR3Modell1221.js', 'src/modules/smart/components/KettenKlar1226.jsx']
const V = '(?<![A-Za-z0-9_$/\\\\.-])', N = '(?![A-Za-z0-9_$])', A = '(?:Planspiel|Leitwerk)', D = 'Digitale'
const R = (s, n) => [new RegExp(V + s + N, 'g'), n]
/** D'abord les accusatifs, puis les cas marqués par l'article, puis le nominatif, puis le mot seul. */
export const FORMEN = [
  R(`${A}-(Worker|Schicht|Stand|Seite)`, 'Zwilling-$1'),
  R(`(für|durch|ohne|gegen|um|über|zeigt nur|du|lade|Lade|öffne|Öffne|öffnest du|Schließe|Schließe dafür|Stellt|Stelle|Sieht|sieht|öffnet) das ${A}`, `$1 den ${D}n Zwilling`),
  R(`das ganze ${A}`, `den ganzen ${D}n Zwilling`), R(`ins ${A}`, `in den ${D}n Zwilling`), R(`Ins ${A}`, `In den ${D}n Zwilling`),
  R(`(des|eines|dieses) ${A}(?:e?s)?`, `$1 ${D}n Zwillings`), R(`(dem|im|Im|zum|Zum|vom|Vom|am|beim|Beim|diesem|Dem) ${A}`, `$1 ${D}n Zwilling`),
  R(`${A} (ansehen|öffnen|einstellen|zeigen|bedienen|nutzen|laden|schließen)`, `${D}n Zwilling $1`),
  R(`Das ${A}`, `Der ${D} Zwilling`), R(`das ${A}`, `der ${D} Zwilling`), R(`(neues|Neues) ${A}`, (_, a) => `${a[0] === 'N' ? 'Neuer' : 'neuer'} ${D}r Zwilling`),
  R(`${A}s`, `${D}n Zwillings`), R(A, `${D}r Zwilling`),
]
export const umbenennen = (s) => FORMEN.reduce((t, [m, n]) => t.replace(m, n), s)
const ALT = /Planspiel|Leitwerk/, istPruef = (f) => /__tests__|\.test\./.test(f)
const TECHNISCH = (s) => /[\\/]\S*(Planspiel|Leitwerk)|(Planspiel|Leitwerk)\S*\.(jsx?|mjs|css|json|html)|\b[a-zA-Z0-9_$]+(Planspiel|Leitwerk)|(Planspiel|Leitwerk)[A-Z0-9_(]|import\(|\bfrom\s/.test(s) && !new RegExp(`(^|[\\s„“"»«(>·:;,.!?–—-])${A}(s|e|en)?($|[\\s„“"»«)<·:;,.!?–—-])`).test(s)
const kern = (s) => s.replace(/^["'`]|["'`]$/g, '').trim(), bleibt = (f, s) => RESSORT_DATEIEN.includes(f) && RESSORT.some((m) => m.test(kern(s)))
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dateien = execFileSync('git', ['-C', W, 'grep', '-l', '-E', 'Planspiel|Leitwerk', '--', 'src', 'supabase/functions', ':(exclude)src/**/*.gen.js', ':(exclude)src/**/*.gen.json'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter((f) => /\.(jsx?|mjs|ts|tsx)$/.test(f))
  dateien.sort((a, b) => istPruef(a) - istPruef(b))
  let n = 0, m = 0; const liste = [], ALTE = new Set()
  for (const f of dateien) {
    const p = path.join(W, f), t = fs.readFileSync(p, 'utf8'); let baum
    try { baum = parse(t, { sourceType: 'unambiguous', plugins: ['jsx', ...(/\.tsx?$/.test(f) ? ['typescript'] : [])], errorRecovery: true, tokens: false }) } catch (e) { liste.push(['NICHT GELESEN', f, String(e.message).slice(0, 80)]); continue }
    const stellen = []
    const geh = (k, eltern) => {
      if (!k || typeof k !== 'object') return
      if (Array.isArray(k)) { for (const x of k) geh(x, eltern); return }
      if (typeof k.type !== 'string' || k.type === 'ImportDeclaration' || k.type === 'ExportAllDeclaration') return
      if (istPruef(f) && k.type === 'CallExpression' && /^(it|test|describe)$/.test((k.callee && (k.callee.name || (k.callee.object && k.callee.object.name))) || '') && k.arguments && k.arguments.length > 1 && /Literal/.test(k.arguments[0].type)) { for (const x of k.arguments.slice(1)) geh(x, k); return }
      if (k.type === 'StringLiteral' || k.type === 'DirectiveLiteral') { if (!(eltern && /^(Import|Export)/.test(eltern.type || ''))) stellen.push([k.start, k.end, eltern && eltern.type === 'ObjectProperty' && eltern.value === k && eltern.key && (eltern.key.name === 'quelle' || eltern.key.value === 'quelle')]) }
      else if (k.type === 'TemplateElement' || k.type === 'JSXText') stellen.push([k.start, k.end, false])
      for (const [s, x] of Object.entries(k)) if (s !== 'loc' && !/Comments$/.test(s) && s !== 'extra' && x && typeof x === 'object') geh(x, k)
    }
    geh(baum.program, null)
    let neu = t; const ein = []
    for (const [a, b, quelle] of stellen.sort((x, y) => y[0] - x[0])) {
      const s = neu.slice(a, b); if (!ALT.test(s) || quelle) continue
      if (TECHNISCH(s) || bleibt(f, s)) { liste.push([bleibt(f, s) ? 'Ressort' : 'gelassen', f, s.slice(0, 120)]); continue }
      const x = umbenennen(s); if (x === s) { liste.push(['gelassen', f, s.slice(0, 120)]); continue }
      if (istPruef(f) && (/\/\/ |\/\*/.test(s) || ![...ALTE].some((z) => z === kern(s) || (kern(s).length > 7 && z.includes(kern(s))) || (z.length > 11 && kern(s).includes(z))))) { liste.push(['Prüfung?', f, s.slice(0, 160)]); continue }
      if (!istPruef(f)) ALTE.add(kern(s)); ein.push([s, x]); neu = neu.slice(0, a) + x + neu.slice(b)
    }
    if (ein.length) { n += ein.length; m++; for (const [, x] of ein) liste.push(['neu', f, x.slice(0, 170).replace(/\s+/g, ' ')]); if (SCHREIBEN) fs.writeFileSync(p, neu) }
  }
  for (const l of arg.includes('--alles') ? liste : liste.filter((l) => l[0] !== 'neu')) console.log(l.join(' | '))
  const inApp = liste.filter((l) => l[0] === 'neu' && !istPruef(l[1])).length
  console.log(`${n} Texte in ${m} Dateien ${SCHREIBEN ? 'ersetzt' : 'würden ersetzt'}, davon ${inApp} in der App`); if (!SCHREIBEN && inApp) process.exitCode = 1
}
