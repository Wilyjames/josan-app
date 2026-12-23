// Die Regel der Wache für die Seite: aus der Datei der App gebaut, nie von Hand kopiert.
//   node seite-bauen.mjs <ziel/autopilot-wache.js>          schreibt
//   node seite-bauen.mjs <ziel/autopilot-wache.js> pruefen  sagt, ob die Kopie noch gleich ist (Ausgang 1, wenn nicht)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const quelle = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/modules/planspielFassung/direkt/autopilotWache.js')
export function seiteText(t = fs.readFileSync(quelle, 'utf8')) {
  const n = [...t.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1])
  if (/^import /m.test(t) || !n.length) throw new Error('Die Regel darf nichts importieren und muss etwas liefern.')
  return `/* GEBAUT aus src/modules/planspielFassung/direkt/autopilotWache.js (scripts/planspiel-direkt-autopilot-1223/seite-bauen.mjs). Nicht von Hand ändern. */\nconst WACHE = (() => {\n${t.replace(/^export /gm, '')}return { ${n.join(', ')} };\n})();\n`
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ziel = process.argv[2], neu = seiteText(); if (!ziel) { console.error('Aufruf: node seite-bauen.mjs <ziel/autopilot-wache.js> [pruefen]'); process.exit(2) }
  if (process.argv[3] === 'pruefen') { const gleich = fs.existsSync(ziel) && fs.readFileSync(ziel, 'utf8') === neu; console.log(gleich ? 'gleich' : 'VERSCHIEDEN: neu bauen'); process.exit(gleich ? 0 : 1) }
  fs.writeFileSync(ziel, neu); console.log('geschrieben:', ziel)
}
