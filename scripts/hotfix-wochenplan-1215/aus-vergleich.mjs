// ============================================================
//  hotfix:wochenplan_karten_1215 + hotfix:rund_um_die_uhr_1215 — clé AUS : le <main> du Wochenplan, rendu par l'app réelle,
//  contre le même rendu à 8483d8f83e (la prod). Deux bruits neutralisés, et seulement eux :
//   · ` style=""` : laissé sur les champs par la capture d'écran Playwright (masquage du curseur) ;
//   · le compteur « +N » du JosanBand (`josan-band-weitere`) : semence asynchrone du monde factice, il bouge d'un cran entre
//     deux ouvertures, base comme tête (déjà noté par scripts/einsatz-ruhig-1215/captures.mjs).
//  Usage : node scripts/hotfix-wochenplan-1215/aus-vergleich.mjs <dossier .main-* de la base> <dossier .main-* de la tête>
//  (produits par captures.mjs : la tête normalement, la base avec WURZEL_APP=<arbre 8483d8f83e> NUR_AUS=1).
// ============================================================
import fs from "node:fs";
import path from "node:path";

const [a, b] = process.argv.slice(2);
const norm = (t) => t.replace(/ style=""/g, "").replace(/(data-anker="josan-band-weitere">\+)\d+/g, "$1N");
let fehler = 0;
for (const n of ["1440-clair", "1440-sombre", "390-clair", "390-sombre"]) {
  const f = `.main-plan-${n}-aus.html`;
  const x = fs.readFileSync(path.join(a, f), "utf8"), y = fs.readFileSync(path.join(b, f), "utf8");
  const gleich = norm(x) === norm(y);
  if (!gleich) fehler++;
  console.log(`${n} : ${gleich ? "identique" : "DIFFÉRENT"} (${x.length} octets)`);
}
process.exit(fehler ? 1 : 0);
