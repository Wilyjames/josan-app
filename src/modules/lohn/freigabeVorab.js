// ============================================================
//  M1.ba-03b · 12.11.2026 (ordre M1 : « un bouton actif dans un état où la
//  porte refusera → griser AVANT avec la raison »).
//
//  La Freigabe d'UNE ligne du Lohn-Monat (LohnBereich `FragmentRow`) ne lisait
//  que le verrou des documents ; le mois clos, une Klärung ouverte et une
//  Schicht sans Stundensatz étaient laissés à la porte (`lohnRepository.
//  freigeben`) : une ou deux questions, PUIS le refus. Le bouton collectif
//  (SammelFreigabeKnopf) les lisait déjà. Ici, les MÊMES verrous, dans le MÊME
//  ordre que la porte, avec ses MÊMES phrases — la porte reste le seul juge.
//  PUR.
// ============================================================
import { tt } from "../../i18n.js";
import { clean } from "../../lib/format.js";
import { offeneFaelleFuerPerson } from "./klaerung.js";
import { lohnKlaerungSperrText, lohnOhneSatzSperrText } from "./repository.js";

/** La phrase de `repository.js#monatZu`, mot pour mot. */
export const lohnMonatZuText = (monat) =>
  `${tt("Der Monat")} ${clean(monat)} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`;

/** Le refus que la porte opposera à la Freigabe de CETTE ligne, ou `""`. */
export function freigabeVorabSperre({ monat, monatZu = false, faelle = [], name = "", maId = "", ohneSatz = 0 } = {}) {
  if (monatZu) return lohnMonatZuText(monat);
  const offen = offeneFaelleFuerPerson(faelle || [], monat, name, maId);
  if (offen.length) return lohnKlaerungSperrText(offen);
  if (+ohneSatz > 0) return lohnOhneSatzSperrText([clean(name)], +ohneSatz);
  return "";
}

/** Le refus que la porte opposera à la RÜCKNAHME de la Freigabe : le mois clos seul. */
export const ruecknahmeVorabSperre = ({ monat, monatZu = false } = {}) => (monatZu ? lohnMonatZuText(monat) : "");
