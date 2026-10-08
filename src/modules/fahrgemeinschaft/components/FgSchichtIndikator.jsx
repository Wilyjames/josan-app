// ============================================================
//  L INDICATEUR PAR SCHICHT, A L ECRAN (concept FAHRGEMEINSCHAFT §20).
//  « Mitarbeiter 12 · Fahrzeuge geplant 7 · empfohlen 3 · Potenzial 184 km ».
//  N affecte pas les quatre statuts de la Schicht : c est une information.
//
//  Rien n est devine : sans analyse, la puce dit « noch nicht analysiert » ;
//  une distance inconnue dit « nicht berechnet », jamais un petit nombre.
//  Le calcul vit dans `indikator.js` (pur) ; ici seulement la mise en mots.
// ============================================================
import { tt } from "../../../i18n.js";
import { schichtFgIndikator, INDIKATOR_ZUSTAND } from "../indikator.js";

const kmDe = (x) => String(Math.round(x * 10) / 10).replace(".", ",");

export default function FgSchichtIndikator({ datumIso, baustelle, mitarbeiterZahl, autoNamen,
  fahrgemeinschaften, vorschlaege }) {
  const ind = schichtFgIndikator({ datumIso, baustelle, mitarbeiterZahl, autoNamen,
    fahrgemeinschaften, vorschlaege });
  if (ind.zustand === INDIKATOR_ZUSTAND.KEIN_PLAN) return null;
  let wort;
  let farbe = "slate";
  if (ind.zustand === INDIKATOR_ZUSTAND.NICHT_GELESEN) wort = tt("Fahrgemeinschaft: nicht gelesen");
  else if (ind.zustand === INDIKATOR_ZUSTAND.KEINE_ANALYSE) wort = tt("Fahrgemeinschaft: noch nicht analysiert");
  else {
    farbe = ind.vorschlaege > 0 ? "blue" : "green";
    const pot = ind.vorschlaege === 0 ? null
      : ind.potenzialKm == null ? tt("nicht berechnet") : `${kmDe(ind.potenzialKm)} km`;
    wort = `${tt("Fahrzeuge")} ${ind.geplant} ${tt("geplant")} · ${ind.empfohlen} ${tt("empfohlen")}`
      + (pot ? ` · ${tt("Potenzial")} ${pot}` : "")
      + (ind.bestaetigt > 0 ? ` · ${ind.bestaetigt} ${tt("bestätigt")}` : "");
  }
  return (
    <span className={"wchip " + farbe} data-anker="plan.fg-indikator"
      title={tt("Information der Fahrgemeinschaft, kein Status der Schicht.")}>
      🧩 {wort}
    </span>
  );
}
