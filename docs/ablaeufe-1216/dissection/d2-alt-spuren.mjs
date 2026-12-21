// B1 (17.12) · pour chaque ancien Ablauf « veraltet » de d2-alt-zuordnung.json, écrit `spuren` : la liste exacte des
// fichiers de src/ et supabase/ (hors tests) qui portent encore l'id — c'est la liste d'effacement (B3/B4 ⑦).
// Idempotent. Usage : node docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs [--check]
// --check (C, 19.12, ordre COORD) : LECTURE SEULE — rien n'est écrit ; code de sortie 1 si l'écriture changerait le fichier.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
// PAIE (C, 19.12, ordre COORD) : les chemins de paie sont EXCLUS PAR PATHSPEC — git ne les lit pas. Règle de sécurité : une id
// sans aucune trace hors paie n'est JAMAIS mise sur la liste d'effacement ; elle va, id seule, dans
// `garder_nicht_pruefbar_ohne_paie` (« non vérifiable sans la paie : garder »).
export const PAIE_AUSSCHLUSS = [":(exclude,glob)**/lohn*", ":(exclude,glob)**/lohnsaetze*", ":(exclude)src/modules/lohn", ":(exclude,glob)src/lib/lohn*",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js",
  ":(exclude,glob)**/maLohnSicht.js", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/lib/woche.js"];   // + forme exigée par la garde resserrée (paie-garde.mjs grepPathspecsOk) : sinon git grep refusé → spuren vides
export const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
export const spurenVon = (id) => {
  let out = "";
  try { out = execFileSync("git", ["grep", "-l", "-w", id, "--", "src", "supabase", ...PAIE_AUSSCHLUSS], { cwd: RACINE, encoding: "utf8" }); } catch { out = ""; }
  return out.split("\n").filter(Boolean).filter((f) => !/__tests__|\.test\.|\/tests?\//.test(f)).filter((f) => !PAIE_NAME.test(f)).sort();
};
/** Le contenu que l'écriture produirait, à partir du texte actuel (`spuren` injectable pour un banc). */
export function neuerInhalt(alt, spuren = spurenVon) {
  const Z = JSON.parse(alt);
  const garder = [];
  for (const v of Z.verdikte) if (v.verdikt === "veraltet") {
    const s = spuren(v.id);
    if (s.length) v.spuren = s; else { delete v.spuren; garder.push(v.id); }   // aucune trace hors paie : jamais à effacer
  }
  if (garder.length) Z.garder_nicht_pruefbar_ohne_paie = garder.sort(); else delete Z.garder_nicht_pruefbar_ohne_paie;
  return { Z, text: JSON.stringify(Z, null, 1) + "\n" };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const P = path.join(HIER, "d2-alt-zuordnung.json");
  const alt = readFileSync(P, "utf8");
  const { Z, text } = neuerInhalt(alt);
  if (process.argv.includes("--check")) {
    if (text !== alt) { console.error("d2-alt-zuordnung.json n'est pas à jour : node docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs"); process.exit(1); }
    console.log("d2-alt-zuordnung.json à jour");
  } else {
    writeFileSync(P, text);
    console.log(Z.verdikte.filter((v) => v.spuren).map((v) => `${v.id} ${v.spuren.length}`).join(" · "));
  }
}
