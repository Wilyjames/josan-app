// ============================================================
//  22.11.2026 · M3.w13c, LOT PAIE — lohn:gruppe_maid_1122 : la puce Sonderfall de l'écran legacy (App.jsx,
//  Lohn-Monat > Verlauf, une ligne par Einsatz). L'écran choisit le Mitarbeiter par NOM ; chaque ligne porte le
//  `maId` de sa cellule. AUS, ou nom porté par une seule fiche : la clé du nom et le maId de `maByName`, comme
//  aujourd'hui. AN et nom partagé : la clé de la fiche de la LIGNE ; une ancienne entrée « nom|jour » (que la paie ne
//  lit plus) est montrée comme ANCIENNE (`alt: true`) pour être levée par le nom.
// ============================================================
import { lohnSonderfallKey } from "./logic.js";
import { lohnGruppeMaIdAn, fichenMitNamen } from "./lohnGruppeMaId.js";
import { maByName } from "../../lib/lohn.js";
import { clean } from "../../lib/format.js";

const geteiltAn = (sd, name) => !!sd && lohnGruppeMaIdAn() && fichenMitNamen(sd, name).length > 1;
const ficheDerZeile = (sd, name, maId) => { const id = clean(maId); return id && fichenMitNamen(sd, name).includes(id) ? id : null; };

/** La puce d'un jour : `{ eintrag, alt }` (`eintrag` null = pas de Sonderfall). */
export function sonderfallZelle(karte, sd, name, maId, tag) {
  const k = karte && typeof karte === "object" ? karte : {};
  const nachName = k[lohnSonderfallKey(name, tag)] || null;
  if (!geteiltAn(sd, name)) return { eintrag: nachName, alt: false };
  const id = ficheDerZeile(sd, name, maId);
  const eigen = id ? k[lohnSonderfallKey("#" + id, tag)] || null : null;
  if (eigen) return { eintrag: eigen, alt: false };
  return { eintrag: nachName, alt: !!nachName };
}

/** Le maId passé à `setzen` (cloche et clé). AUS / nom seul : `maByName(sd, name)?.id`, aujourd'hui.
 *  AN et nom partagé : la fiche de la ligne, sinon `null` (l'écriture refuse alors : jamais devinée). */
export function sonderfallMaId(sd, name, maId) {
  if (!geteiltAn(sd, name)) return (maByName(sd, name) || {}).id || null;
  return ficheDerZeile(sd, name, maId);
}
