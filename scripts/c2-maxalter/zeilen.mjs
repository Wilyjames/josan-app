#!/usr/bin/env node
// C4-GARDES (23.12.2026) — RECALE les lignes citées par maxalter.mjs (`ort: "fichier:ligne"`) et par docs/v2-1216/quellen/MAXALTER.md quand le code a
// glissé. La preuve reste le texte `muss` : il doit se trouver sur une seule ligne du fichier, sinon rien n'est écrit et le script sort en 1.
//   node scripts/c2-maxalter/zeilen.mjs && node scripts/c2-maxalter/maxalter.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BELEGE } from "./maxalter.mjs";
const W = join(dirname(fileURLToPath(import.meta.url)), "..", ".."), S = join(W, "scripts/c2-maxalter/maxalter.mjs"), D = join(W, "docs/v2-1216/quellen/MAXALTER.md");
let s = readFileSync(S, "utf8"), d = readFileSync(D, "utf8");
const paare = [];
for (const [k, b] of Object.entries(BELEGE)) {
  const i = b.ort.lastIndexOf(":"), datei = b.ort.slice(0, i), z = readFileSync(join(W, datei), "utf8").split("\n");
  if ((z[+b.ort.slice(i + 1) - 1] || "").includes(b.muss)) continue;
  const da = z.flatMap((x, n) => (x.includes(b.muss) ? [n + 1] : []));
  if (da.length !== 1) { console.error(`${k} : « ${b.muss} » trouvé ${da.length} fois dans ${datei} : à lire à la main`); process.exit(1); }
  paare.push([b.ort, `${datei}:${da[0]}`]);
}
// en deux temps : une ligne neuve peut porter le numéro d'une ancienne
for (const teil of [0, 1]) paare.forEach(([alt, neu], n) => { const [x, y] = teil ? [`\u0000${n}\u0000`, neu] : [alt, `\u0000${n}\u0000`]; const re = new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?!\\d)", "g"); s = s.replace(re, () => y); d = d.replace(re, () => y); });
if (paare.length) { writeFileSync(S, s); writeFileSync(D, d); }
console.log(paare.length ? paare.map((p) => p.join(" → ")).join("\n") : "rien à recaler");
