// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D1, tour 2 (M1) — LA MARQUE « NICHT GESENDET »,
//  UNE SEULE, POUR LA GRILLE DE SEMAINE ET POUR LA TABLE DU KASTEN.
//  Deux motifs, deux mots (planSenden.js, nichtGesendeteSchichten) :
//   · « neu »       — la personne n'a jamais reçu le plan de cette semaine ;
//   · « geaendert » — le jour du Kasten (la Schicht ou son équipe) a changé
//                     après son envoi : elle a reçu un plan qui n'est plus le vrai.
// ============================================================
import { tt } from "../../../i18n.js"; import { namenUngelesen } from "../../verwaltung/nameUngelesen1223.js";
import KannNichtMarke from "../../bestaetigung/components/KannNichtMarke1223.jsx";

//  Tour 7 (MJ1) · « ohneAkte » — la cellule ne peut partir vers personne (sans maId
//  ni fiche) : elle ne bloque plus l'envoi des autres, elle se DIT ici.
//  HF8 (17.11.2026, ordre du propriétaire : « les Kasten doivent avoir la même taille uniforme ») —
//  LA MARQUE EST UNE ICÔNE SEULE, sur la ligne du nom ; ses mots sont dans `aria-label` (lecteur
//  d'écran) et `title` (survol). Elle n'ajoute plus de ligne, ni dans la carte ni dans la table.
export default function NichtGesendetMarke({ grund }) {
  if (grund && typeof grund === "object") return <KannNichtMarke absage={grund} karte/>;   // Z5 23.12 (planung:absage_im_plan_1223) : une Absage reçue passe avant « nicht gesendet »
  if (grund === "ohneAkte" && namenUngelesen()) return null;   /* A4 24.12 : Personal nicht gelesen ≠ « ohne Akte » */ if (grund === "ohneAkte") { const wort = tt("nicht zustellbar (ohne Akte)"); return (
    <span className="wchip red" data-nicht-gesendet="ohneAkte" role="img" aria-label={wort}
      title={wort + " — " + tt("Keine Mitarbeiter-Akte: diese Schicht kann an niemanden gesendet werden.")}>📵</span>); }
  if (grund !== "neu" && grund !== "geaendert") return null;
  const neu = grund === "neu";
  const wort = neu ? tt("nicht gesendet") : tt("Änderung nicht gesendet");
  return (
    <span className="wchip amber" data-nicht-gesendet={grund} role="img" aria-label={wort}
      title={wort + " — " + (neu
        ? tt("Nach dem letzten „Plan senden“ hinzugefügt — noch nicht an den Mitarbeiter gesendet.")
        : tt("Die Schicht oder ihr Team wurde nach dem letzten Senden geändert — der Mitarbeiter hat den neuen Stand noch nicht."))}>📨</span>);
}
