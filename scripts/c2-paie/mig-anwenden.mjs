#!/usr/bin/env node
// C 1219d (COORD2 11:58Z) : une lecture de migration dont le texte part DIRECTEMENT au moteur (même ligne : exec(…)) est enveloppée
// dans anwendenOhneLesen (scripts/paie-garde.mjs) : seule forme permise de lire une migration *lohn* (l'appliquer, jamais l'afficher
// ni l'affirmer). Usage : node scripts/c2-paie/mig-anwenden.mjs <fichier> … ; n'ouvre jamais un fichier de paie.
import fs from "node:fs"; import path from "node:path";
import { istPaieStreng } from "../paie-garde.mjs";
const LESEN = /\b((?:fs\.)?readFileSync\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))/g;
for (const datei of process.argv.slice(2)) {
  if (istPaieStreng(datei) || /\.cjs$/.test(datei)) { console.log(`saute ${datei}`); continue; }
  const s = fs.readFileSync(datei, "utf8"); let n = 0;
  const zeilen = s.split("\n").map((z) => {
    if (!/\bexec\(/.test(z) || !/readFileSync\(/.test(z) || z.includes("__anwenden(")) return z;
    return z.replace(LESEN, (m) => { n++; return `__anwenden(() => ${m})`; });
  });
  if (!n) { console.log(`rien ${datei}`); continue; }
  let rel = path.relative(path.dirname(datei), "scripts/paie-garde.mjs").split(path.sep).join("/"); if (!rel.startsWith(".")) rel = `./${rel}`;
  const imp = `import { anwendenOhneLesen as __anwenden } from "${rel}";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE`;
  const i = zeilen.findIndex((z) => /^import\s/.test(z));
  if (i < 0) { console.log(`SANS-IMPORT ${datei}`); continue; }
  zeilen.splice(i, 0, imp);
  fs.writeFileSync(datei, zeilen.join("\n")); console.log(`ok ${n} ${datei}`);
}
