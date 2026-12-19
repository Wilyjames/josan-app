// ============================================================
//  HOTFIX7 (19.12.2026, incident « Kopie en prod ») — avec concept:v2_echte_daten_1217 AN, AUCUN écran V2 ne montre la
//  copie de démonstration (« Kopie · alle Daten erfunden », Baustellen A/B/C, ids v2·…). Les écrans « copie par
//  construction » (Übung) se masquent ; s'il ne reste rien sur la page, cette ligne dit « nicht gelesen ».
//  Clé AUS : jamais appelé — les écrans sont ceux d'hier, à l'octet.
// ============================================================
import { tt } from "../../../i18n.js";
import { v2EchteDatenAn } from "./schalter.js";

/** La copie de démonstration est-elle interdite ici ? (= les données réelles sont demandées) */
export const kopieGesperrt = () => v2EchteDatenAn();

/** À la place d'un écran qui n'existe que sur la copie : « <was> · nicht gelesen ». */
export function OhneKopie({ was = "" }) {
  return <p className="v2e-leise" data-v2-ohne-kopie="">{tt(was ? `${was} · nicht gelesen` : "nicht gelesen")} · {tt("mit echten Daten noch nicht verfügbar")}</p>;
}
