// ============================================================
//  C2-AUS-OCTET (I148d, compte 2, 19.12.2026) — QUI A ÉCRIT CHAQUE CLÉ V2 ?
//  Pour chaque chaîne « concept:v2_… » de src/ (hors tests, hors paie), l'auteur du PREMIER commit (sans les fusions)
//  qui l'ajoute à src/ : COMPTE2 → clé c2 ; tout autre auteur → clé d'avant c2 / clé C1.
//  Un seul passage de `git log --reverse -p` (rapide et déterministe : même tête → même liste).
//  Les fichiers de paie sont EXCLUS du passage par pathspec (leur contenu n'est jamais lu, pas même par ce script).
//  ANOMALIE AUTEUR : un commit signé « Claude… » (hook mal armé, ex. 7fc159a50d) n'est rangé ni c2 ni C1 en silence :
//  la clé est listée à part (`anomalie`, avec le commit) et traitée comme c2 (le plus strict : vérifiée éteinte).
//  Usage : node scripts/c2-aus-octet/c2-schluessel.mjs [rev]   → JSON { c2, c1, anomalie } sur la sortie
// ============================================================
import { execFileSync } from "node:child_process";

const AUSSCHLUSS = ["**/__tests__/**", "**/*.test.*", "**/lohn*", "**/lohn*/**", "src/modules/lohn/**", "src/lib/lohn*",
  "**/AbwesenheitenView.jsx", "**/woche.js", "**/vertretungQuelle.js", "**/lohnPruefung.js", "**/maLohnSicht.js"]
  .map((g) => `:(exclude,glob,icase)${g}`);   // I164e : icase — un fichier « Lohn… » (majuscule) n'entre plus dans la sortie

export function schluesselAutoren(rev = "HEAD") {
  const out = execFileSync("git", ["log", "--reverse", "--no-merges", "--format=@@COMMIT %H %an", "-G", "concept:v2_", "-p", "--unified=0",
    rev, "--", "src", ...AUSSCHLUSS], { encoding: "utf8", maxBuffer: 1 << 30 });
  const erst = new Map();
  let wer = null; let commit = null;
  for (const z of out.split("\n")) {
    if (z.startsWith("@@COMMIT ")) { const t = z.split(" "); commit = t[1].slice(0, 10); wer = t.slice(2).join(" "); continue; }
    if (!z.startsWith("+") || z.startsWith("+++")) continue;
    for (const m of z.matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) if (!erst.has(m[0])) erst.set(m[0], wer);
    for (const m of z.matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) if (!ERST_COMMIT.has(m[0])) ERST_COMMIT.set(m[0], commit);
  }
  return erst;
}
const ERST_COMMIT = new Map();
export const istAnomalie = (wer) => /^Claude\b/.test(wer);
/** { c2, c1, anomalie: [{ schluessel, wer, commit }] } — une clé en anomalie est AUSSI dans c2 (le plus strict). */
export function einteilen(erst) {
  const anomalie = [...erst].filter(([, w]) => istAnomalie(w)).map(([k, w]) => ({ schluessel: k, wer: w, commit: ERST_COMMIT.get(k) })).sort((a, b) => a.schluessel.localeCompare(b.schluessel));
  const c2 = [...erst].filter(([, w]) => w === "COMPTE2" || istAnomalie(w)).map(([k]) => k).sort();
  const c1 = [...erst].filter(([, w]) => w !== "COMPTE2" && !istAnomalie(w)).map(([k]) => k).sort();
  return { c2, c1, anomalie };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rev = process.argv[2] || "HEAD";
  process.stdout.write(`${JSON.stringify(einteilen(schluesselAutoren(rev)), null, 1)}\n`);
}
