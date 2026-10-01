// Après les fusions par union : toute clé qu'une branche d'agent porte dans un
// bloc de langue et que la tête n'a plus est REPOSÉE, avec la traduction de la
// branche (celle que l'agent a écrite et prouvée). Rien n'est inventé ici.
//   node i18n-nachtragen.mjs <branche> [<branche> ...]
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const R = "C:/Users/wilfr/josan-app";
const F = R + "/src/i18n.auto.js";
const LANG = ["fr", "en", "tr", "pl", "ro"];
const bloecke = (src) => {
  const out = {}; let b = null;
  for (const l of src.split("\n")) {
    const m = /^  "(fr|en|tr|pl|ro)": \{$/.exec(l);
    if (m) { b = m[1]; out[b] = new Map(); continue; }
    if (b && /^  \},?$/.test(l)) { b = null; continue; }
    const k = b ? /^    ("(?:[^"\\]|\\.)*"): (.*?),?$/.exec(l) : null;
    if (k && !out[b].has(k[1])) out[b].set(k[1], k[2]);
  }
  return out;
};
let kopf = readFileSync(F, "utf8");
const hier = bloecke(kopf);
const fehlend = {}; for (const l of LANG) fehlend[l] = new Map();
for (const br of process.argv.slice(2)) {
  const dort = bloecke(execFileSync("git", ["-C", R, "show", `${br}:src/i18n.auto.js`], { encoding: "utf8", maxBuffer: 64 << 20 }));
  for (const l of LANG) for (const [k, v] of dort[l] || []) if (!hier[l].has(k) && !fehlend[l].has(k)) fehlend[l].set(k, v);
}
let n = 0;
for (const l of LANG) {
  if (!fehlend[l].size) continue;
  const marque = `\n  "${l}": {\n`;
  const p = kopf.indexOf(marque);
  if (p < 0) throw new Error("bloc introuvable " + l);
  const lignes = [`    // 30.09.2026 — clés reposées après l'union des fusions E1–E4, F1, F2, W7 (perdues par un conflit git).`];
  for (const [k, v] of fehlend[l]) { lignes.push(`    ${k}: ${v},`); n++; }
  kopf = kopf.slice(0, p + marque.length) + lignes.join("\n") + "\n" + kopf.slice(p + marque.length);
}
writeFileSync(F, kopf, "utf8");
console.log("clés reposées :", n, LANG.map((l) => l + "=" + fehlend[l].size).join(" "));
for (const l of LANG) for (const k of fehlend[l].keys()) { if (l === "fr") console.log("   ", k); }
