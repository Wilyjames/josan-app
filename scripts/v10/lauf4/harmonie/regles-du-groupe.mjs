// ============================================================
//  OÙ LA COULEUR D'UN GROUPE EST-ELLE DÉCLARÉE ?
//
//  M3 mesure, M6 corrige (tranché le 12.10). Pour que M6 n'ait pas à refaire la
//  recherche, chaque groupe de contraste reçoit la LISTE des déclarations qui
//  posent sa couleur dans `src/styles.js` : le sélecteur, la ligne, si la règle
//  est sous `[data-theme=dark]`, sous un `@media`, et si la valeur est une
//  variable ou une couleur en dur.
//
//  CE QUE CET OUTIL NE FAIT PAS : dire laquelle GAGNE. La cascade se résout
//  avec l'instrument de M6, qui sait ce qu'un `!important`, une spécificité et
//  un ordre de média font ensemble. Ici on donne l'entrée, pas le verdict —
//  un outil qui devinerait le gagnant tromperait sur un cas tordu.
//
//   node scripts/v10/lauf4/harmonie/regles-du-groupe.mjs [--ecrire]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const GROUPES = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE-GROUPES.jsonl");
const STYLES = join(W, "src/styles.js");
const ECRIRE = process.argv.includes("--ecrire");

if (!existsSync(GROUPES) || !existsSync(STYLES)) { console.log("il manque les groupes ou styles.js"); process.exit(0); }

const lignesCss = readFileSync(STYLES, "utf8").split("\n");

/** Les classes et ancres d'un sélecteur mesuré : `div.sec-sub` → ["sec-sub"]. */
const cibles = (sel) => {
  const out = [];
  for (const m of String(sel || "").matchAll(/\.([A-Za-z][\w-]*)/g)) out.push("." + m[1]);
  for (const m of String(sel || "").matchAll(/\[data-anker="([^"]+)"\]/g)) out.push(`[data-anker="${m[1]}"]`);
  const id = String(sel || "").match(/#([\w-]+)/);
  if (id) out.push("#" + id[1]);
  return [...new Set(out)];
};

const declarations = (cible) => {
  const out = [];
  for (const [i, l] of lignesCss.entries()) {
    if (!l.includes(cible)) continue;
    // Seules les règles qui posent une COULEUR nous intéressent ici.
    if (!/(^|[;{\s])(color|background|background-color|border-color|fill|stroke)\s*:/.test(l)) continue;
    const valeurs = [...l.matchAll(/(color|background|background-color|border-color|fill|stroke)\s*:\s*([^;}]+)/g)]
      .map((m) => m[1] + ": " + m[2].trim().slice(0, 44));
    out.push({
      ligne: i + 1,
      sous_theme_sombre: /\[data-theme=dark\]/.test(l),
      sous_media: (() => { // le dernier @media ouvert avant cette ligne
        let prof = 0, media = null;
        for (let k = 0; k <= i; k++) {
          const t = lignesCss[k];
          const ouvre = t.match(/@media([^{]*)\{/);
          if (ouvre) { media = ouvre[1].trim().slice(0, 40); prof += 1; }
          prof += (t.match(/\{/g) || []).length - (ouvre ? 1 : 0) - (t.match(/\}/g) || []).length;
          if (prof <= 0) { media = null; prof = 0; }
        }
        return media;
      })(),
      en_dur: /:\s*[^;}]*(#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()/.test(l),
      par_variable: /var\(--/.test(l),
      par_constante_js: /\$\{C\./.test(l),
      valeurs,
      extrait: l.trim().slice(0, 120),
    });
  }
  return out;
};

const brut = readFileSync(GROUPES, "utf8").split("\n").filter((s) => s.trim()).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
let enrichis = 0;
for (const g of brut) {
  if (g.art !== "contraste_faible" && g.art !== "texte_tronque") continue;
  const trouve = [];
  for (const c of cibles(g.sel)) for (const d of declarations(c)) trouve.push({ cible: c, ...d });
  if (!trouve.length) continue;
  g.declarations_dans_styles_js = trouve.slice(0, 8);
  g.pour_m6 = "les declarations qui posent cette couleur, dans l'ordre du fichier. LAQUELLE GAGNE se resout avec ton instrument de cascade, pas ici : specificite, !important et ordre de media jouent ensemble.";
  enrichis += 1;
}
console.log(`${brut.length} groupes lus · ${enrichis} enrichis d'une entree dans styles.js`);
for (const g of brut.filter((x) => x.declarations_dans_styles_js).slice(0, 6)) {
  console.log(`  ${g.art} ${g.sel} (ratio ${g.ratio_pire ?? "-"}) :`);
  for (const d of g.declarations_dans_styles_js) {
    const quoi = [d.sous_theme_sombre ? "SOMBRE" : null, d.sous_media ? "@media " + d.sous_media : null, d.par_constante_js ? "constante JS" : d.par_variable ? "variable" : d.en_dur ? "EN DUR" : null].filter(Boolean).join(" · ");
    console.log(`      styles.js:${String(d.ligne).padStart(5)}  ${d.cible.padEnd(18)} ${quoi}`);
  }
}
if (ECRIRE) {
  writeFileSync(GROUPES, brut.map((g) => JSON.stringify(g)).join("\n") + "\n", "utf8");
  console.log("groupes reecrits avec leur entree dans styles.js");
}
