// SURVEILLANT DE PAIE (C, 19.12.2026) — `node --import ./scripts/paie-garde.wache.mjs <script>` : toute LECTURE d'un chemin de paie
// (readFileSync, readFile, openSync, createReadStream, promises.readFile) lève, quel que soit le module qui la tente. Lister un
// dossier n'est pas lire. Les processus fils (git, grep, rg) sont gardés aussi (gardeKind). En sortie : « [wache] N lectures, 0 paie » sur stderr. Sert de preuve et de contre-épreuve.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import cp from "node:child_process";
import wt from "node:worker_threads";
import { istPaie, istPaieMigration, PaieGelesen, gardeKind, journalPfad, refusZahl, istPglitePfad, PgliteRefus, pgliteHooksSetzen } from "./paie-garde.mjs";
// K-GARDE 1219 : JOURNAL DES REFUS. Chaque refus écrit sur-le-champ (synchrone) chemin + pile dans journalPfad() ; le chemin est posé
// dans process.env.PAIE_GARDE_JOURNAL (absolu) pour que workers et processus fils écrivent dans le MÊME journal.
process.env.PAIE_GARDE_JOURNAL = journalPfad();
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
  if (typeof p !== "number" && istPglitePfad(p)) throw new PgliteRefus(p, "pglite-lecture");   // n°46 : wasm/data de PGlite jamais lus, même en modus laden
  if (istPaie(p) || (istPaieMigration(p) && globalThis[Symbol.for("paie-garde.anwenden")] !== true)) { /* C 1219d (COORD2 11:58Z) : une migration *lohn* n'est lue que pour être APPLIQUÉE (anwendenOhneLesen) */  if (LADEN && vomLader()) { geladen.add(String(p && p.href ? p.href : p)); return orig.call(this, p, ...r); } throw new PaieGelesen(p); }
  n++; return orig.call(this, p, ...r);
};
for (const f of ["readFileSync", "readFile", "openSync", "createReadStream"]) fs[f] = garde(fs[f]);
fs.promises.readFile = garde(fs.promises.readFile);
// n°46 : ouverture d'un chemin PGlite (fs.open, fs.promises.open) refusée aussi ; résolution « @electric-sql/pglite… » refusée (hook Node, ce fil)
for (const f of ["open"]) { const o = fs[f]; fs[f] = function (p, ...r) { if (typeof p !== "number" && istPglitePfad(p)) throw new PgliteRefus(p, "pglite-lecture"); return o.call(this, p, ...r); }; }
{ const o = fs.promises.open; fs.promises.open = function (p, ...r) { if (typeof p !== "number" && istPglitePfad(p)) return Promise.reject(new PgliteRefus(p, "pglite-lecture")); return o.call(this, p, ...r); }; }
pgliteHooksSetzen();
gardeKind(cp, () => true, { pathspecStreng: true });   // C 1219d : git grep sans exclusion de la paie refusé (COORD2 11:39Z)
// les processus fils node (npx vitest, node script) héritent du surveillant (COORD 07:27Z) : NODE_OPTIONS reçoit --import <ce fichier>
{ const selbst = new URL(import.meta.url).pathname; const no = process.env.NODE_OPTIONS || ""; if (!no.includes(selbst)) process.env.NODE_OPTIONS = `${no} --import ${selbst}`.trim(); }   // processus fils : git cat-file/show/grep… et grep/rg visant la paie refusés (07:14Z)
// K-GARDE 1219 : les WORKERS (worker_threads). Mesuré (node 22) : un worker « eval: true » NE reçoit PAS le --import (il lisait un fichier
// de paie fictif sans refus) ; un worker fichier avec execArgv explicite le perd aussi. Chaque Worker créé ici est donc gardé :
// le code eval commence par require(<ce fichier>) ; execArgv reçoit --import <ce fichier> s'il ne l'a pas.
{
  const selbst = new URL(import.meta.url).pathname; const Orig = wt.Worker;
  const GardeWorker = class Worker extends Orig {
    constructor(f, o) {
      const opt = o ? { ...o } : {};
      if (Array.isArray(opt.execArgv) && !opt.execArgv.some((a, i) => a.includes(selbst) && (opt.execArgv[i - 1] === "--import" || a.startsWith("--import")))) opt.execArgv = ["--import", selbst, ...opt.execArgv];
      if (opt.eval === true && typeof f === "string") {
        const args = Array.isArray(opt.execArgv) ? opt.execArgv : process.execArgv;
        const esm = args.some((a, i) => a === "--input-type=module" || (a === "--input-type" && args[i + 1] === "module")) || /^\s*(import\s*[\w{*"']|export\s)/m.test(f);
        // ESM : un import en TÊTE (les imports s'évaluent dans l'ordre : le surveillant avant tout autre) ; sinon un require valable partout.
        f = esm ? `import ${JSON.stringify(import.meta.url)};${f}` : `process.getBuiltinModule("node:module").createRequire(${JSON.stringify(selbst)})(${JSON.stringify(selbst)});${f}`;
      }
      super(f, opt);
    }
  };
  wt.Worker = GardeWorker;
}
syncBuiltinESMExports();
// K-REVUE-3 (R3) : AUCUNE relecture du journal (elle pouvait lire un chemin de paie si PAIE_GARDE_JOURNAL en visait un). Une ligne
// « [wache] » par fil (principal et chaque worker), avec les refus de CE fil ; le détail de tous est au journal.
process.on("exit", () => process.stderr.write(`[wache] ${n} lectures, ${refusZahl() ? `${refusZahl()} REFUS DE PAIE (journal : ${journalPfad()})` : "0 paie"}${LADEN ? ` ; modus laden : ${geladen.size} fichier(s) de paie chargé(s) par le chargeur de modules` : ""}\n`));
