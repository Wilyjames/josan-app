import { tt } from "../../i18n.js";

// ============================================================
//  SIM5 · X05 MISSING REASON — CE QUE DIT UNE RECHERCHE DE PROPOSITIONS.
//  O4, 22.10.2026.
//
//  `vorschlaegeErzeugen` (vorschlagLauf.js) pose les pointeurs qu'il peut et
//  COMPTE ceux que la porte a refusés : `zeigerSetzen` REND son refus au lieu
//  de le lever (registerRepository.js, `{ refus: … }`), le moteur l'empile
//  dans `abgelehnt` (vorschlagLauf.js:75) et le range même dans les détails
//  du Verlauf (:82). L'écran était le seul à ne pas le dire.
//
//  Le pire cas était le plus muet : douze portes disent non, et le
//  compte-rendu annonçait « Neue Vorschläge: 0 » sur le ton d'une info. Un
//  zéro par refus n'est pas un zéro par calme, et la phrase les sépare.
// ============================================================
export const vorschlagLaufMeldung = (r) => {
  if (r && r.aus) return { text: tt("Vorschläge sind ausgeschaltet."), ton: "warn" };
  const abgelehnt = ((r && r.abgelehnt) || []).length;
  const kopf = `${tt("Neue Vorschläge")}: ${r.gesetzt} · ${tt("geprüfte Dokumente")}: ${r.geprueft}`;
  return {
    text: abgelehnt ? `${kopf} · ${abgelehnt} ${tt("abgelehnt")}` : kopf,
    ton: abgelehnt ? "warn" : (r.gesetzt ? "ok" : "info"),
  };
};
