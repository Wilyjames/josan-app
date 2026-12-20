#!/usr/bin/env node
// C2-LANGUE (lot interne I10, compte 2) — contrôle de la langue des chaînes AFFICHÉES.
//
// L'interface de l'app est en allemand. Ce script lit SEULEMENT ce qui s'affiche :
//   - le texte JSX (<b>…</b>, {"…"} et `…` placés comme enfants JSX) ;
//   - les attributs title / aria-label / placeholder ;
//   - les chaînes rendues par les modules *Welt.js et par les fonctions anzeige(), texte(), satz()
//     (seulement les chaînes « de phrase » : un espace, ou une propriété label/titel/text/satz/hinweis…) ;
//   - toute autre chaîne « de phrase » d'un module (plusieurs mots : elle finit à l'écran, ex. regeln[] du mode expert).
//   Jamais : commentaires, imports, comparaisons, console.*, new Error(…), clés de Map/stockage.
// et y cherche les fautes de langue relevées par les audits :
//   FR   mot ou accent français à l'écran          EN   mot anglais à l'écran
//   CODE code brut (nicht_moeglich, ok_teilweise…)   ZITAT guillemets « » ou “ ” au lieu de „ “
//   DATUM date AAAA-MM-JJ au lieu de TT.MM.JJJJ      STD  « h » au lieu de « Std. »
//   TERM terme technique en minuscules (personal, fahrzeug, betten…) au lieu de Personal, Fahrzeug, Unterkunft
//
// Usage :
//   node scripts/c2-langue/pruefen.mjs --check            fichiers c2 (liste figée dateien.txt) ; code 1 si ≥ 1 faute
//   node scripts/c2-langue/pruefen.mjs --liste            régénère dateien.txt par
//        git diff --name-only origin/reprise/pose-1217-l...origin/reprise/c2-integration-1219 (sans tests)
//   node scripts/c2-langue/pruefen.mjs --dateien a.js b.jsx   contrôle d'autres fichiers (rapport, code 0)
//   --json  sortie JSON.
// Exception ponctuelle : un commentaire « sprache-ok » sur la ligne (ou la ligne au-dessus) ignore la ligne.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from '@babel/parser'

const HIER = dirname(fileURLToPath(import.meta.url))
const WURZEL = join(HIER, '..', '..')
const LISTE = join(HIER, 'dateien.txt')
const BASIS = 'origin/reprise/pose-1217-l'
const KOPF = 'origin/reprise/c2-integration-1219'

const ATTRIBUTE = new Set(['title', 'aria-label', 'placeholder'])
const FUNKTIONEN = new Set(['anzeige', 'texte', 'satz'])
const AUSGABE = new Set(['tt', 'anzeige', 'texte', 'satz'])
const TEXTSCHLUESSEL = /^(label|titel|title|text|satz|saetze|hinweis|etikett|zeile|zeilen|anzeige|beschreibung|unter|untertitel|kopf|leer|meldung|frage|antwort|grund|warum|kurz|lang|zusatz|knopf|aktion)$/i

// Clés de provenance (source d'une valeur par défaut, révision citée) : notes internes, jamais à l'écran.
const QUELLSCHLUESSEL = /^(quelle|quellen|schalterQuelle|herkunft|beleg|belegt|pfad|sha|ref|referenz|fiche|notiz|kommentar)$/
// Fichiers dont les chaînes vont dans un document de docs/ (rédigé en français par règle du dépôt), pas dans l'interface.
export const DOKUMENT_ERZEUGER = new Map([
  ['src/modules/v2/referenzen/referenzen20.js', 'écrit docs/v2-1216/REFERENZEN-20.md (document, pas l\'interface)'],
])
const istCss = (t) => /[{};]/.test(t) && /[a-z-]+\s*:\s*[^;{}]+;?/.test(t) && /[{}]/.test(t)

export function istTestdatei(p) {
  return /(^|\/)__tests__\//.test(p) || /\.(test|spec)\.[cm]?jsx?$/.test(p) || /(^|\/)tests?\//.test(p)
}

// ---------------------------------------------------------------- règles
const FR_WOERTER = /(^|[^\p{L}])(le|la|les|est|pas|avec|pour|sur|dans|une|aucun|aucune|oui|non|chantier|équipe|semaine|jour|jours|voir|ouvrir|fermer|personne|retour|mois|heure|heures)(?=$|[^\p{L}])/u
const FR_AKZENT = /[éèêëàâçùûôîïœ]/i
const EN_WOERTER = /(^|[^\p{L}])(the|and|with|none|loading|error|save|cancel|yes|missing|unknown|undefined|null|NaN|true|false|is|are|available|from|this|not|of|to|for|open|close|today|week|shift|team lead|Loading|Error|Save|Cancel|Yes|Missing|Unknown|None|Close|Today|Week|Shift|Undefined|Null)(?=$|[^\p{L}])/u
const CODE = /(^|[^\p{L}\p{N}_.\/:-])([a-zäöüß]+_[a-zäöüß0-9_]+)(?=$|[^\p{L}\p{N}_])/u
const ZITAT = /[«»]|“[^”„]*”|"[^"\n]{1,80}"/
const DATUM = /(^|[^\d])\d{4}-\d{2}-\d{2}(?!\d)/
const STD_LIT = /\d\s?h(?=$|[^\p{L}])/u
const TERM = /(^|[^\p{L}])(personal|fahrzeug|fahrzeuge|betten|bett|unterkunft|material|werkzeug)(?=$|[^\p{L}])/u

function pruefeText(text, { vorAusdruck = false } = {}, art = '') {
  const f = []
  const einWort = !/\s/.test(text.trim()) // une valeur d'un seul mot sous une clé = un code interne, pas une phrase
  if (!text || !/\p{L}|\d/u.test(text)) return f
  if (FR_AKZENT.test(text)) f.push(['FR', 'accent français'])
  const fr = text.match(FR_WOERTER); if (fr) f.push(['FR', `mot français « ${fr[2]} »`])
  const en = text.match(EN_WOERTER); if (en) f.push(['EN', `mot anglais « ${en[2]} »`])
  const co = !(einWort && art === 'cle') && text.match(CODE); if (co) f.push(['CODE', `code brut « ${co[2]} »`])
  const zi = text.match(ZITAT); if (zi) f.push(['ZITAT', `guillemets ${zi[0].slice(0, 30)}`])
  const da = text.match(DATUM); if (da) f.push(['DATUM', 'date AAAA-MM-JJ'])
  if (STD_LIT.test(text) || (vorAusdruck && /^\s?h(?=$|[^\p{L}])/u.test(text))) f.push(['STD', '« h » au lieu de « Std. »'])
  const te = text.match(TERM); if (te) f.push(['TERM', `terme technique « ${te[2]} »`])
  return f
}

// ---------------------------------------------------------------- parcours AST
function kinder(n) {
  const out = []
  for (const k of Object.keys(n)) {
    if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'leadingComments' || k === 'trailingComments' || k === 'innerComments') continue
    const v = n[k]
    if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') out.push(x) } else if (v && typeof v.type === 'string') out.push(v)
  }
  return out
}

function funktionsName(n, eltern) {
  if ((n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression') && n.id) return n.id.name
  if (eltern && eltern.type === 'VariableDeclarator' && eltern.id && eltern.id.type === 'Identifier') return eltern.id.name
  if (eltern && (eltern.type === 'ObjectProperty' || eltern.type === 'ObjectMethod') && eltern.key) return eltern.key.name || eltern.key.value
  if (n.type === 'ObjectMethod' && n.key) return n.key.name
  return null
}

// Chaînes d'un nœud littéral/template (avec drapeau « juste après une expression » pour « ${x} h »)
function stuecke(n) {
  if (n.type === 'StringLiteral') return [{ text: n.value, line: n.loc.start.line }]
  if (n.type === 'TemplateLiteral') return n.quasis.map((q, i) => ({ text: q.value.cooked ?? q.value.raw, line: q.loc.start.line, vorAusdruck: i > 0 }))
  return []
}

const istSatz = (t) => /\s/.test(t.trim()) && /\p{L}{2,}/u.test(t)

export function pruefeQuelle(code, datei) {
  const ast = parse(code, { sourceType: 'module', plugins: ['jsx'], errorRecovery: true })
  const zeilen = code.split('\n')
  const fehler = []
  const welt = /Welt\.[cm]?jsx?$/.test(basename(datei))
  const gesehen = new Set()

  function melden(stueck, art) {
    for (const [regel, was] of pruefeText(stueck.text, stueck, art)) {
      const z = zeilen[stueck.line - 1] || ''
      const davor = zeilen[stueck.line - 2] || ''
      if (/sprache-ok/.test(z) || /sprache-ok/.test(davor)) continue
      const key = `${stueck.line}|${regel}|${stueck.text}`
      if (gesehen.has(key)) continue
      gesehen.add(key)
      fehler.push({ datei, zeile: stueck.line, regel, was, art, text: stueck.text.trim().slice(0, 90) })
    }
  }

  // contexte : inFn = dans anzeige/texte/satz ; elternKey = clé de propriété parente
  function gehe(n, eltern, ctx) {
    if (!n) return
    let c = ctx
    if (/Function|ArrowFunction|ObjectMethod/.test(n.type)) {
      const name = funktionsName(n, eltern)
      if (name && FUNKTIONEN.has(name)) c = { ...c, inFn: true }
    }
    // pas de faute dans : imports, clés, comparaisons, appels de journal, require, new Date('…'), propriétés calculées
    if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration' || n.type === 'ExportNamedDeclaration' && n.source) {
      if (n.type !== 'ExportNamedDeclaration') return
    }
    if (n.type === 'BinaryExpression' && /^(===|!==|==|!=)$/.test(n.operator)) return
    if (n.type === 'SwitchCase') { for (const s of n.consequent) gehe(s, n, c); return }
    if (n.type === 'CallExpression') {
      const cal = n.callee
      const nm = cal.type === 'Identifier' ? cal.name : cal.type === 'MemberExpression' && cal.property ? cal.property.name : ''
      // tt("…") (i18n.js) et anzeige/texte/satz("…") : leurs arguments s'affichent
      if (AUSGABE.has(nm)) { for (const x of n.arguments) gehe(x, n, { ...c, jsxKind: true }); return }
      if (/^(require|includes|startsWith|endsWith|get|has|set|getItem|setItem|split|replace|replaceAll|match|test|indexOf|join|querySelector|getElementById|addEventListener|removeEventListener|ist|istAn|schalter|from|select|eq|in|order|rpc|error|warn|log|debug|info)$/.test(nm) && !FUNKTIONEN.has(nm)) {
        if (cal.type === 'MemberExpression') gehe(cal.object, n, { ...c, jsxKind: false, attr: false, textKey: false })
        return
      }
    }
    if (n.type === 'NewExpression') return
    if (n.type === 'MemberExpression' && n.computed) { gehe(n.object, n, c); return }

    if (n.type === 'JSXText') { melden({ text: n.value, line: n.loc.start.line }, 'jsx'); return }
    if (n.type === 'JSXAttribute') {
      const name = n.name && (n.name.name?.name ? `${n.name.namespace?.name}:${n.name.name.name}` : n.name.name)
      if (!ATTRIBUTE.has(name)) { if (n.value && n.value.type === 'JSXExpressionContainer') gehe(n.value.expression, n, { ...c, attr: false }); return }
      const v = n.value
      if (!v) return
      if (v.type === 'StringLiteral') { melden({ text: v.value, line: v.loc.start.line }, 'attr'); return }
      if (v.type === 'JSXExpressionContainer') { gehe(v.expression, n, { ...c, attr: true }); return }
      return
    }
    if (n.type === 'JSXExpressionContainer' && eltern && (eltern.type === 'JSXElement' || eltern.type === 'JSXFragment')) {
      gehe(n.expression, n, { ...c, jsxKind: true }); return
    }
    if (n.type === 'JSXElement' || n.type === 'JSXFragment') { for (const k of kinder(n)) gehe(k, n, { ...c, jsxKind: false, attr: false }); return }

    if (n.type === 'ObjectProperty') {
      const key = n.key && (n.key.name ?? n.key.value)
      if (typeof key === 'string' && QUELLSCHLUESSEL.test(key)) return
      gehe(n.value, n, { ...c, textKey: typeof key === 'string' && TEXTSCHLUESSEL.test(key) })
      return
    }

    if (n.type === 'StringLiteral' || n.type === 'TemplateLiteral') {
      const anzeigend = true // phrases : toute chaîne « de phrase » d'un module (rendue tôt ou tard, ex. regeln[] du mode expert)
      if (anzeigend) {
        for (const s of stuecke(n)) {
          if (istCss(s.text)) continue // feuille de style (<style>{CSS}</style>)
          // dans *Welt.js et anzeige()/texte()/satz(), seulement les chaînes de phrase (ou une clé de texte)
          if (!(c.attr || c.jsxKind || c.textKey) && !istSatz(s.text)) continue
          melden(s, c.attr ? 'attr' : c.jsxKind ? 'jsx' : c.textKey ? 'cle' : welt ? 'welt' : c.inFn ? 'fonction' : 'phrase')
        }
      }
      if (n.type === 'TemplateLiteral') for (const e of n.expressions) gehe(e, n, c)
      return
    }
    // un ternaire/logique garde le contexte d'affichage ; tout autre nœud le perd (sauf welt/inFn)
    const garde = /^(ConditionalExpression|LogicalExpression|ParenthesizedExpression|SequenceExpression|ArrayExpression|ReturnStatement|ArrowFunctionExpression|BlockStatement|ExpressionStatement)$/.test(n.type)
    const nc = garde ? c : { ...c, jsxKind: false, attr: false, textKey: n.type === 'ArrayExpression' ? c.textKey : false }
    for (const k of kinder(n)) {
      // test d'un ternaire = condition, pas affichée
      if (n.type === 'ConditionalExpression' && k === n.test) { gehe(k, n, { ...c, jsxKind: false, attr: false, textKey: false }); continue }
      gehe(k, n, nc)
    }
  }
  gehe(ast.program, null, { inFn: false, attr: false, jsxKind: false, textKey: false })
  return fehler
}

// ---------------------------------------------------------------- fichiers
export function c2Dateien() {
  if (!existsSync(LISTE)) return []
  return readFileSync(LISTE, 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'))
}

function listeErzeugen() {
  const out = execFileSync('git', ['diff', '--name-only', `${BASIS}...${KOPF}`], { cwd: WURZEL, encoding: 'utf8' })
  const d = out.split('\n').filter((p) => /\.(jsx?|mjs)$/.test(p) && !istTestdatei(p)).sort()
  writeFileSync(LISTE, `# généré par node scripts/c2-langue/pruefen.mjs --liste — ne pas éditer à la main\n# git diff --name-only ${BASIS}...${KOPF}, sans fichiers de test, .js/.jsx/.mjs\n${d.join('\n')}\n`)
  return d
}

export function pruefeDateien(dateien) {
  const alle = []
  for (const p of dateien) {
    const abs = join(WURZEL, p)
    if (!existsSync(abs)) continue
    if (p.startsWith('scripts/')) continue // scripts : sortie console, pas l'interface
    if (DOKUMENT_ERZEUGER.has(p)) continue
    alle.push(...pruefeQuelle(readFileSync(abs, 'utf8'), p))
  }
  return alle
}

const istHaupt = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (istHaupt) {
  const a = process.argv.slice(2)
  const json = a.includes('--json')
  let dateien
  let check = false
  if (a.includes('--liste')) { dateien = listeErzeugen(); console.log(`dateien.txt : ${dateien.length} fichiers`); process.exit(0) }
  const di = a.indexOf('--dateien')
  if (di >= 0) dateien = a.slice(di + 1).filter((x) => !x.startsWith('--'))
  else { dateien = c2Dateien(); check = a.includes('--check') }
  const f = pruefeDateien(dateien)
  if (json) console.log(JSON.stringify(f, null, 1))
  else {
    for (const x of f) console.log(`${x.datei}:${x.zeile}  ${x.regel}  ${x.was}  [${x.art}]  ${JSON.stringify(x.text)}`)
    console.log(`c2-langue : ${dateien.length} fichiers, ${f.length} faute(s)`)
  }
  if (check && f.length) process.exit(1)
}
