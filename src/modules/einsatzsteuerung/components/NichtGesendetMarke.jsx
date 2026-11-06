// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D1, tour 2 (M1) — LA MARQUE « NICHT GESENDET »,
//  UNE SEULE, POUR LA GRILLE DE SEMAINE ET POUR LA TABLE DU KASTEN.
//  Deux motifs, deux mots (planSenden.js, nichtGesendeteSchichten) :
//   · « neu »       — la personne n'a jamais reçu le plan de cette semaine ;
//   · « geaendert » — le jour du Kasten (la Schicht ou son équipe) a changé
//                     après son envoi : elle a reçu un plan qui n'est plus le vrai.
// ============================================================
import { tt } from "../../../i18n.js";

//  Tour 7 (MJ1) · « ohneAkte » — la cellule ne peut partir vers personne (sans maId
//  ni fiche) : elle ne bloque plus l'envoi des autres, elle se DIT ici.
export default function NichtGesendetMarke({ grund }) {
  if (grund === "ohneAkte") return (
    <span className="wchip red" data-nicht-gesendet="ohneAkte"
      title={tt("Keine Mitarbeiter-Akte: diese Schicht kann an niemanden gesendet werden.")}>
      📵 {tt("nicht zustellbar (ohne Akte)")}</span>);
  if (grund !== "neu" && grund !== "geaendert") return null;
  const neu = grund === "neu";
  return (
    <span className="wchip amber" data-nicht-gesendet={grund}
      title={neu
        ? tt("Nach dem letzten „Plan senden“ hinzugefügt — noch nicht an den Mitarbeiter gesendet.")
        : tt("Die Schicht oder ihr Team wurde nach dem letzten Senden geändert — der Mitarbeiter hat den neuen Stand noch nicht.")}>
      📨 {neu ? tt("nicht gesendet") : tt("Änderung nicht gesendet")}</span>);
}
