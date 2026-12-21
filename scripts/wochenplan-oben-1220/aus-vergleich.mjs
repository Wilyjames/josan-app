// ============================================================
//  fix:wochenplan_assistent_oben_1220 — clé AUS : le <main> du Wochenplan, rendu par l'app réelle, contre le même rendu à
//  053f28f7a9 (la prod). Deux bruits neutralisés, et seulement eux (les mêmes que scripts/hotfix-wochenplan-1215/aus-vergleich.mjs) :
//   · ` style=""` : laissé sur les champs par la capture d'écran Playwright ;
//   · le compteur « +N » du JosanBand (`josan-band-weitere`) : semence asynchrone du monde factice, il bouge d'un cran entre
//     deux ouvertures, base comme tête.
//  Usage : node scripts/wochenplan-oben-1220/aus-vergleich.mjs <dossier .main-* de la base> <dossier .main-* de la tête>
//  (produits par captures.mjs : la tête normalement, la base avec WURZEL_APP=<arbre 053f28f7a9> NUR_AUS=1).
// ============================================================
import fs from "node:fs";
import path from "node:path";

const [a, b] = process.argv.slice(2);
const norm = (t) => t.replace(/ style=""/g, "").replace(/(data-anker="josan-band-weitere">\+)\d+/g, "$1N");
let fehler = 0;
for (const n of ["390", "1280"]) {
  const f = `.main-plan-${n}-aus.html`;
  const x = fs.readFileSync(path.join(a, f), "utf8"), y = fs.readFileSync(path.join(b, f), "utf8");
  const gleich = norm(x) === norm(y);
  if (!gleich) fehler++;
  console.log(`${n} : ${gleich ? "identique" : "DIFFÉRENT"} (${x.length} octets)`);
}
process.exit(fehler ? 1 : 0);
