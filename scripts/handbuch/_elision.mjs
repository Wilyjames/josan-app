// Sonde jetable : elisions et contractions que le remplacement mot a mot ne
// pouvait pas produire — « la exploitation » au lieu de « l'exploitation ».
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "inhalt");
const V = "aàâäeéèêëiîïoôöuùûüyh";
const REGLES = [
  [new RegExp(`\\b(l)e ([${V}])`, "g"), "l'$2"],
  [new RegExp(`\\b(l)a ([${V}])`, "g"), "l'$2"],
  [new RegExp(`\\b(L)e ([${V}])`, "g"), "L'$2"],
  [new RegExp(`\\b(L)a ([${V}])`, "g"), "L'$2"],
  [new RegExp(`\\bce ([${V}])`, "g"), "cet $1"],
  [new RegExp(`\\bCe ([${V}])`, "g"), "Cet $1"],
  [/\bde le\b/g, "du"], [/\bDe le\b/g, "Du"],
  [/\bde les\b/g, "des"], [/\bà le\b/g, "au"], [/\bà les\b/g, "aux"],
  [/\bde l'([^ ]+) de l'/g, "de l'$1 de l'"],
];
let n = 0;
for (const f of readdirSync(DIR)) {
  if (!f.endsWith(".mjs")) continue;
  const p = resolve(DIR, f);
  let s = readFileSync(p, "utf8");
  const avant = s;
  for (const [re, rep] of REGLES) s = s.replace(re, rep);
  if (s !== avant) { writeFileSync(p, s, "utf8"); n++; }
}
console.log(`${n} modules retouches`);
