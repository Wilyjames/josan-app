// Espion de PAIE (I154l) : `node --import scripts/c2-gate-sweep/paie-spion.mjs <script>`.
// Il enveloppe node:fs (lectures, stat, existence) et la résolution des modules AVANT tout le reste, et compte
// chaque chemin de paie (scripts/lib/paie-pfad.mjs) qui les atteint. Il n'ouvre rien lui-même. Une LECTURE DE TEXTE
// (un outil qui ouvre le fichier) et un IMPORT DE MODULE (le chargeur ESM, pile node:internal/modules) sont comptés à part.
// Dernière ligne sur stderr : « PAIE-SPION <lectures> imports <imports> ».
import fs from "node:fs";
import { syncBuiltinESMExports, registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { istPaie } from "../lib/paie-pfad.mjs";
let n = 0, m = 0;
const ausLader = () => /node:internal\/modules/.test(new Error().stack);
const pfad = (p) => (p instanceof URL ? fileURLToPath(p) : typeof p === "string" ? p : null);
const huelle = (obj, k) => {
  const f = obj[k];
  if (typeof f !== "function") return;
  obj[k] = function (p, ...r) { const s = pfad(p); if (s !== null && istPaie(s)) { if (ausLader()) m++; else { n++; process.stderr.write(`PAIE LUE ${k} ${s}\n`); } } return f.call(this, p, ...r); };
};
for (const k of Object.keys(fs)) if (/^(read|stat|lstat|open|exists|access|createReadStream|realpath)/.test(k)) huelle(fs, k);
for (const k of Object.keys(fs.promises)) if (/^(read|stat|lstat|open|access|opendir|realpath)/.test(k)) huelle(fs.promises, k);
syncBuiltinESMExports();
registerHooks({ resolve(s, c, next) { const r = next(s, c); if (r.url.startsWith("file:") && istPaie(fileURLToPath(r.url))) { process.stderr.write(`PAIE IMPORT ${r.url}\n`); } return r; } });
process.on("exit", () => process.stderr.write(`PAIE-SPION ${n} imports ${m}\n`));
