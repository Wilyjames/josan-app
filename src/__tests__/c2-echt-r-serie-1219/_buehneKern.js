// ============================================================
//  C2-BUEHNE-KERN (compte 2, I158h, 19.12.2026) — les aides PURES de _buehne.jsx, sans aucun import de l'app.
//  Pourquoi : _buehne.jsx monte les écrans V2 ; en les important, il atteint la paie (FaulerBildschirm.jsx → fehlerKlartext →
//  rechteKatalog → roles.js → lohnKontoProfile.js, lohnEntscheide1111.js ; et lib/woche.js, lib/lohn.js). Règle C1 07:44Z : un banc
//  qui lit la paie est refusé. Un banc qui n'a besoin que de lire du HTML prend ses aides ICI.
//  Contenu : ECHT, KOPIE_SPUR, text, kopieMarken — COPIE EXACTE du texte de _buehne.jsx (banc _buehneKern.test.js : ligne à ligne) ;
//  plus la porte A61 lue SUR LE TEXTE de components/FaulerBildschirm.jsx (`a61AusText`), pour les bancs qui ne montent rien.
//  Imports : node:fs et node:path seulement. Aucun fichier de src/ n'est importé ; un seul est lu (FaulerBildschirm.jsx, pas la paie).
//  Recette : docs/plan-1217/compte2/audit/BUEHNE-KERN.md.
// ============================================================
import fs from "node:fs";
import path from "node:path";

export const ECHT = "concept:v2_echte_daten_1217";
// Les marques de la Kopie (reprises du banc I159, sans-kopie-1219.test.js).
export const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];
export const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
export const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));

/** Porte A61 SANS charger l'app : `faul` exporté par components/FaulerBildschirm.jsx et déposé dans kern/appTor.js
 *  (appTorSetzen({ faul, h })). Même verdict que _buehne.jsx (A61.faul, faulImTor() = « function »), lu sur le texte.
 *  `wurzel` = racine du dépôt (défaut : process.cwd()). → { A61: { faul }, faulImTor } */
export function a61AusText(wurzel = process.cwd()) {
  const src = fs.readFileSync(path.join(wurzel, "src/components/FaulerBildschirm.jsx"), "utf8");
  const A61 = { faul: /\nexport function faul\(/.test(src) ? "function" : "fehlt" };
  const faulImTor = () => (/appTorSetzen\(\{ faul\b/.test(src) ? "function" : "fehlt");
  return { A61, faulImTor };
}
