// ============================================================
//  V2 · OHNE KOPIE · NichtGelesen.jsx (C2-SANS-KOPIE, I159) — ce qu'un écran montre À LA PLACE d'une Übung ou d'une
//  copie quand fix:v2_sans_kopie_1219 ET concept:v2_echte_daten_1217 sont AN : une phrase, « nicht gelesen », aucun
//  chiffre, aucun nom, aucun lieu. Rien n'est lu, écrit ni envoyé.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

export function NichtGelesen({ titel, anker }) {
  return (
    <section className="v2e" aria-label={tt(titel)} data-anker={anker} data-v2-ohne-kopie="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)}</p>
        <p className="v2e-satz">{tt("nicht gelesen")}: {tt("für diese Ansicht gibt es noch keine echten Daten. Die Übung auf erfundenen Daten wird nicht gezeigt.")}</p>
      </div>
    </section>
  );
}
