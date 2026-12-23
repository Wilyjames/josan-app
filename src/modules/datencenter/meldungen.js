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
  if (r && r.nichtGelesen) return { text: tt("Nicht gesucht: Plan oder Tankbelege sind nicht gelesen."), ton: "warn" };
  const abgelehnt = ((r && r.abgelehnt) || []).length;
  const kopf = `${tt("Neue Vorschläge")}: ${r.gesetzt} · ${tt("geprüfte Dokumente")}: ${r.geprueft}`;
  // C2-BLOCKADEN 23.12 : la recherche au serveur dit aussi pourquoi elle n'a rien trouvé (les deux raisons les plus fréquentes)
  const ohne = ((r && r.ohne) || []).slice(0, 2).map((o) => `${o.anzahl} × ${tt(o.grund)}`).join(", ");
  if (ohne) return { text: `${kopf} · ${tt("kein Treffer")}: ${ohne}`, ton: r.gesetzt ? "ok" : "info" };
  return {
    text: abgelehnt ? `${kopf} · ${abgelehnt} ${tt("abgelehnt")}` : kopf,
    ton: abgelehnt ? "warn" : (r.gesetzt ? "ok" : "info"),
  };
};
