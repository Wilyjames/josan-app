// T36 (12.11.2026, A.u-app1 ; décision A.chef-uniques) — LE TEXTE QU'UN BANC LISAIT DANS App.jsx.
// Les gros écrans sortent d'App.jsx vers src/modules (T36 : Stammdaten d'abord). Un banc qui lisait leur code
// dans App.jsx lit désormais `quelle()` : App.jsx PUIS chaque module sorti, concaténés. Les positives trouvent
// leur texte où qu'il vive ; les NÉGATIVES gardent leur sens (le texte banni n'est ni dans App.jsx ni dans le module).
// App.jsx vient en premier : un index de ligne d'App.jsx reste valable dans `quelleZeilen()`.
// Un banc qui vérifie une POSITION (numéro de ligne, ordre dans le fichier) ne passe PAS par ici : il est traité à la main.
import { readFileSync, existsSync } from "node:fs";

const WURZEL = new URL("../../", import.meta.url);
/** Les écrans sortis d'App.jsx, dans l'ordre de leur sortie. */
export const AUSGELAGERT = ["src/modules/stammdaten/StammdatenSchirm.jsx", "src/modules/dateien/SpeicherView.jsx", "src/modules/statistik/MonatView.jsx"];

export function quelle() {
  const teile = [readFileSync(new URL("src/legacy/App.jsx", WURZEL), "utf8")];
  for (const m of AUSGELAGERT) { const u = new URL(m, WURZEL); if (existsSync(u)) teile.push(readFileSync(u, "utf8")); }
  return teile.join("\n");
}
export const quelleZeilen = () => quelle().split("\n");
/** App.jsx SEUL — pour ce qui mesure le fichier lui-même (wc -l 22520, numéros de ligne, parse du module). */
export const appAllein = () => readFileSync(new URL("src/legacy/App.jsx", WURZEL), "utf8");
/** Chaque fichier à part (App.jsx d'abord) — pour qui PARSE le source : deux modules ne se concatènent pas. */
export function quellen() {
  const t = [appAllein()];
  for (const m of AUSGELAGERT) { const u = new URL(m, WURZEL); if (existsSync(u)) t.push(readFileSync(u, "utf8")); }
  return t;
}
