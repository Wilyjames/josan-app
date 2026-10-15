// POURQUOI DEUX FENÊTRES COMPTENT 241 ET 247 — node _outils/ecart-de-socle.mjs [<ref git>]
//
// CET-S1 a relancé la détection réparée sur ses modules et rendu **247** ancres de groupe là où j'en
// mesure **241**, en signalant l'écart sans le réconcilier : « probablement le train 83 du socle déjà
// fusionné chez moi ». Un écart signalé vaut mieux qu'un chiffre lissé, et c'est à moi de le fermer :
// l'instrument est le mien, et deux comptes qui ne se réconcilient pas rendent les deux inutilisables.
//
// LE TEST EST LA SEULE FORME HONNÊTE : LA MÊME FONCTION, APPLIQUÉE AUX DEUX ARBRES. On ne compare pas
// deux nombres, on compare deux lectures — `groupesDansSource` est importée de `prise-de-groupe.mjs`
// (une seule définition), et on la passe sur CHAQUE fichier `.jsx` que la référence git change, dans
// ses deux versions. Le delta par fichier dit où le chiffre a bougé, et il explique l'écart ou le
// contredit. Sans navigateur, sans checkout : `git show <ref>:<chemin>`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const REF = process.argv[2] || "origin/v2-socle";
const { groupesDansSource } = await import(pathToFileURL(`${R}/docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-de-groupe.mjs`).href);
const git = (...a) => execFileSync("git", a, { cwd: R, maxBuffer: 1 << 28 }).toString();
const changes = git("diff", "--name-only", "HEAD", REF, "--", "src").trim().split("\n").filter((x) => /\.jsx$/.test(x));
let dIci = 0, dLa = 0;
const lignes = [];
for (const f of changes) {
  let ici = "", la = "";
  try { ici = readFileSync(join(R, f), "utf8"); } catch { ici = ""; }
  try { la = git("show", `${REF}:${f}`); } catch { la = ""; }
  const a = ici ? groupesDansSource(ici).groupe.length : 0;
  const b = la ? groupesDansSource(la).groupe.length : 0;
  dIci += a; dLa += b;
  if (a !== b) lignes.push({ f, a, b });
}
console.log(`${REF} — ${changes.length} fichier(s) .jsx changé(s) entre ma tête et la référence`);
console.log(`prises de groupe dans ces fichiers : ICI ${dIci} · ${REF} ${dLa} · ÉCART ${dLa - dIci >= 0 ? "+" : ""}${dLa - dIci}\n`);
for (const x of lignes) console.log(`  ${x.f}\n        ici ${x.a} · ${REF} ${x.b} · ${x.b - x.a >= 0 ? "+" : ""}${x.b - x.a}`);
if (!lignes.length) console.log(`  aucun fichier ne change de compte : l'écart ne vient PAS de cette référence.`);
