// T36 (12.11.2026, A.u-app1 ; décision A.chef-uniques) — LE TEXTE QU'UN BANC LISAIT DANS App.jsx.
// Les gros écrans sortent d'App.jsx vers src/modules (T36 : Stammdaten d'abord). Un banc qui lisait leur code
// dans App.jsx lit désormais `quelle()` : App.jsx PUIS chaque module sorti, concaténés. Les positives trouvent
// leur texte où qu'il vive ; les NÉGATIVES gardent leur sens (le texte banni n'est ni dans App.jsx ni dans le module).
// App.jsx vient en premier : un index de ligne d'App.jsx reste valable dans `quelleZeilen()`.
// Un banc qui vérifie une POSITION (numéro de ligne, ordre dans le fichier) ne passe PAS par ici : il est traité à la main.
import { readFileSync, existsSync } from "node:fs";

const WURZEL = new URL("../../", import.meta.url);
/** Les écrans sortis d'App.jsx, dans l'ordre de leur sortie. */
export const AUSGELAGERT = ["src/modules/stammdaten/StammdatenSchirm.jsx", "src/modules/ma/MaPlan.jsx", "src/modules/mitteilungen/MsgsView.jsx", "src/modules/dateien/SpeicherView.jsx", "src/modules/statistik/MonatView.jsx"];   // T36 : Stammdaten, puis MaPlan (train 36), puis MsgsView (W3, train 38), puis SpeicherView (W1, train 41) et MonatView (W2, train 41)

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

// T36 MaPlan (train 36, M2.u-app1-a) — deux aides pour les bancs qui lisaient une TRANCHE ou une LIGNE de MaPlan dans App.jsx.
/** La tranche de `text` qui commence à `start` et finit au PREMIER `ende` qui le suit (ou à la fin du texte). Avant T36,
 *  `APP.slice(APP.indexOf("function MaPlan("), APP.indexOf("function MaStunden("))` ; dans quelle(), MaStunden (App.jsx)
 *  vient AVANT MaPlan (module), d'où la recherche de `ende` APRÈS `start`. Même tranche, même contenu. */
export function bisNaechste(text, start, ende) {
  const i = text.indexOf(start); if (i < 0) return "";
  const j = text.indexOf(ende, i + start.length);
  return text.slice(i, j < 0 ? text.length : j);
}
/** Les lignes d'App.jsx (numérotation de la base) parties avec un écran : [von, bis] → fichier, et la ligne `anker` du module
 *  qui porte la ligne `von`. Le corps est identique octet pour octet (E1), donc l'écart est constant. */
export const VERSCHOBEN = [{ von: 20492, bis: 21218, datei: "src/modules/ma/MaPlan.jsx", anker: "export function MaPlan(" }];
/** L'index, dans quelleZeilen(), de la ligne `n` (1-based) d'App.jsx telle qu'elle était sur la base. */
export function zeilenIndex(n) {
  const app = appAllein().split("\n");
  for (const v of VERSCHOBEN) {
    if (n < v.von || n > v.bis) continue;
    let davor = app.length;
    for (const m of AUSGELAGERT) {
      const u = new URL(m, WURZEL); if (!existsSync(u)) continue;
      const z = readFileSync(u, "utf8").split("\n");
      if (m === v.datei) { const a = z.findIndex((l) => l.startsWith(v.anker)); return davor + a + (n - v.von); }
      davor += z.length;
    }
  }
  return n - 1;
}
