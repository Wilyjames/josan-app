// ============================================================
//  C2-AUS-OCTET (I148d, compte 2, 19.12.2026) — QUI A ÉCRIT CHAQUE CLÉ V2 ?
//  Pour chaque chaîne « concept:v2_… » de src/ (hors tests, hors paie), l'auteur du PREMIER commit (sans les fusions)
//  qui l'ajoute à src/ : COMPTE2 → clé c2 ; tout autre auteur → clé d'avant c2 / clé C1.
//  Un seul passage de `git log --reverse -p` (rapide et déterministe : même tête → même liste).
//  Les fichiers de paie sont EXCLUS du passage par pathspec (leur contenu n'est jamais lu, pas même par ce script).
//  Usage : node scripts/c2-aus-octet/c2-schluessel.mjs [rev]   → JSON { rev, c2: [...], c1: [...] } sur la sortie
// ============================================================
import { execFileSync } from "node:child_process";

const AUSSCHLUSS = ["**/__tests__/**", "**/*.test.*", "**/lohn*", "**/lohn*/**", "src/modules/lohn/**", "src/lib/lohn*",
  "**/AbwesenheitenView.jsx", "**/woche.js", "**/vertretungQuelle.js", "**/lohnPruefung.js", "**/maLohnSicht.js"]
  .map((g) => `:(exclude,glob)${g}`);

export function schluesselAutoren(rev = "HEAD") {
  const out = execFileSync("git", ["log", "--reverse", "--no-merges", "--format=@@COMMIT %H %an", "-G", "concept:v2_", "-p", "--unified=0",
    rev, "--", "src", ...AUSSCHLUSS], { encoding: "utf8", maxBuffer: 1 << 30 });
  const erst = new Map();
  let wer = null;
  for (const z of out.split("\n")) {
    if (z.startsWith("@@COMMIT ")) { wer = z.split(" ").slice(2).join(" "); continue; }
    if (!z.startsWith("+") || z.startsWith("+++")) continue;
    for (const m of z.matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) if (!erst.has(m[0])) erst.set(m[0], wer);
  }
  return erst;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rev = process.argv[2] || "HEAD";
  const e = schluesselAutoren(rev);
  const c2 = [...e].filter(([, w]) => w === "COMPTE2").map(([k]) => k).sort();
  const c1 = [...e].filter(([, w]) => w !== "COMPTE2").map(([k]) => k).sort();
  process.stdout.write(`${JSON.stringify({ c2, c1 }, null, 1)}\n`);
}
