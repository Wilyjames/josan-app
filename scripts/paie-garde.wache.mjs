// SURVEILLANT DE PAIE (C, 19.12.2026) — `node --import ./scripts/paie-garde.wache.mjs <script>` : toute LECTURE d'un chemin de paie
// (readFileSync, readFile, openSync, createReadStream, promises.readFile) lève, quel que soit le module qui la tente. Lister un
// dossier n'est pas lire. Les processus fils (git, grep, rg) sont gardés aussi (gardeKind). En sortie : « [wache] N lectures, 0 paie » sur stderr. Sert de preuve et de contre-épreuve.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import cp from "node:child_process";
import { istPaie, istPaieMigration, PaieGelesen, gardeKind } from "./paie-garde.mjs";
let n = 0; const geladen = new Set();
// MODUS « laden » (PAIE_GARDE_MODUS=laden, décision COORD 08:00Z / 08:05Z) : un fichier de paie que le CHARGEUR de modules de node
// ouvre (pile node:internal/modules/esm|cjs, au-dessus de tout code utilisateur) est toléré et compté (« paie chargée ») ; toute
// lecture explicite depuis du code utilisateur (readFileSync…, git grep/show) reste refusée. Par défaut : rien n'est toléré.
const LADEN = process.env.PAIE_GARDE_MODUS === "laden";
const vomLader = () => {
  const rahmen = String(new Error().stack).split("\n").slice(1).map((l) => l.trim()).filter((l) => l.startsWith("at "));
  const erster = rahmen.find((l) => !l.includes("paie-garde.wache.mjs") && !/[( ]node:(fs|internal\/fs\/)/.test(l));   // readFileSync → openSync : même lecture
  return !!erster && (/node:internal\/modules\/(esm|cjs)\//.test(erster) || /\/node_modules\/(vite|vitest|@vitest\/[^/]+|vite-node)\//.test(erster));   // + la transformation de vite/vitest (COORD 08:45Z)
};
const garde = (orig) => function (p, ...r) {
  if (istPaie(p) || (istPaieMigration(p) && globalThis[Symbol.for("paie-garde.anwenden")] !== true)) { /* C 1219d (COORD2 11:58Z) : une migration *lohn* n'est lue que pour être APPLIQUÉE (anwendenOhneLesen) */  if (LADEN && vomLader()) { geladen.add(String(p && p.href ? p.href : p)); return orig.call(this, p, ...r); } throw new PaieGelesen(p); }
  n++; return orig.call(this, p, ...r);
};
for (const f of ["readFileSync", "readFile", "openSync", "createReadStream"]) fs[f] = garde(fs[f]);
fs.promises.readFile = garde(fs.promises.readFile);
gardeKind(cp, () => true, { pathspecStreng: true });   // C 1219d : git grep sans exclusion de la paie refusé (COORD2 11:39Z)
// les processus fils node (npx vitest, node script) héritent du surveillant (COORD 07:27Z) : NODE_OPTIONS reçoit --import <ce fichier>
{ const selbst = new URL(import.meta.url).pathname; const no = process.env.NODE_OPTIONS || ""; if (!no.includes(selbst)) process.env.NODE_OPTIONS = `${no} --import ${selbst}`.trim(); }   // processus fils : git cat-file/show/grep… et grep/rg visant la paie refusés (07:14Z)
syncBuiltinESMExports();
process.on("exit", () => process.stderr.write(`[wache] ${n} lectures, 0 paie${LADEN ? ` ; modus laden : ${geladen.size} fichier(s) de paie chargé(s) par le chargeur de modules` : ""}\n`));
