// SURVEILLANT DE PAIE (C, 19.12.2026) — `node --import ./scripts/paie-garde.wache.mjs <script>` : toute LECTURE d'un chemin de paie
// (readFileSync, readFile, openSync, createReadStream, promises.readFile) lève, quel que soit le module qui la tente. Lister un
// dossier n'est pas lire. En sortie : « [wache] N lectures, 0 paie » sur stderr. Sert de preuve et de contre-épreuve.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { istPaie, PaieGelesen } from "./paie-garde.mjs";
let n = 0;
const garde = (orig) => function (p, ...r) { if (istPaie(p)) throw new PaieGelesen(p); n++; return orig.call(this, p, ...r); };
for (const f of ["readFileSync", "readFile", "openSync", "createReadStream"]) fs[f] = garde(fs[f]);
fs.promises.readFile = garde(fs.promises.readFile);
syncBuiltinESMExports();
process.on("exit", () => process.stderr.write(`[wache] ${n} lectures, 0 paie\n`));
