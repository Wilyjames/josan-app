// L'union de deux hunks qui commencent par la MÊME ligne (« /* ===== ») laisse
// cette ligne hors du conflit : le second bloc perd l'ouverture de son
// commentaire et son texte devient du CSS (« Unknown word ANKER-… », déjà vu
// par E4 sur ANKER-Z5-BUEROKALENDER). On relit chaque branche fusionnée : pour
// chaque en-tête « == ANKER-… == », l'ouverture qui le précède là-bas doit le
// précéder ici aussi. Puis la feuille est parsée par postcss, comme au banc.
// 01.10.2026 · LE VERT QUI PARLAIT D'UN AUTRE FICHIER (trouvé par l'agent I1).
//  La racine était le dépôt PRINCIPAL en dur : lancé depuis un arbre d'agent,
//  ce script réparait et parsait la feuille du dépôt principal, pas celle de
//  l'arbre, et rendait un vert qui ne parlait pas du travail en cours. La
//  racine est maintenant l'arbre COURANT (ou le premier argument), et elle est
//  annoncée.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const R = (process.argv[2] || process.cwd()).replace(/\\/g, "/").replace(/\/$/, "");
const F = R + "/src/styles.js";
console.log("styles-kommentar travaille dans " + R);
let hier = readFileSync(F, "utf8").split("\n");
let repariert = 0;
// une ouverture VRAIE : « /* » sans « */ » derrière sur la même ligne.
const offen = (l) => { const a = l.lastIndexOf("/*"); return a >= 0 && l.indexOf("*/", a) < 0; };
const fehlendeBloecke = [];
for (const br of process.argv.slice(2)) {
  const dort = execFileSync("git", ["-C", R, "show", `${br}:src/styles.js`], { encoding: "utf8", maxBuffer: 64 << 20 }).split("\n");
  for (let i = 0; i < dort.length; i++) {
    if (!/^\s*== ANKER-[A-Z0-9-]+ ==/.test(dort[i])) continue;
    // l'ouverture du commentaire, là-bas : la dernière ligne avant l'en-tête
    // qui contient « /* » (au plus trois lignes au-dessus).
    let oeff = -1;
    for (let k = i - 1; k >= Math.max(0, i - 3); k--) if (offen(dort[k])) { oeff = k; break; }
    if (oeff < 0) continue;
    const j = hier.findIndex((l) => l === dort[i]);
    if (j < 0) { fehlendeBloecke.push(`${br} : ${dort[i].trim().slice(0, 70)}`); continue; }
    let hatOeffnung = false;
    for (let k = j - 1; k >= Math.max(0, j - 3); k--) if (offen(hier[k])) { hatOeffnung = true; break; }
    if (hatOeffnung) continue;
    hier.splice(j, 0, ...dort.slice(oeff, i));
    repariert++;
    console.log("ouverture reposée devant :", dort[i].trim().slice(0, 70));
  }
}
writeFileSync(F, hier.join("\n"), "utf8");
console.log("commentaires réparés :", repariert);
if (fehlendeBloecke.length) console.log("BLOCS ABSENTS DE LA TÊTE :\n  " + fehlendeBloecke.join("\n  "));
const m = await import(pathToFileURL(F).href + "?x=" + Date.now());
const postcss = (await import(pathToFileURL(R + "/node_modules/postcss/lib/postcss.mjs").href)).default;
try { postcss.parse(m.css); console.log("postcss : la feuille se parse"); }
catch (e) { console.log("postcss : ERREUR", e.reason, "ligne", e.line); const l = m.css.split("\n"); for (let i = e.line - 6; i < e.line + 2; i++) console.log(String(i + 1).padStart(6), "|", (l[i] || "").slice(0, 110)); process.exit(1); }
