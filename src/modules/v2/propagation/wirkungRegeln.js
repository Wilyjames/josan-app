// ============================================================
//  V2 · PROPAGATION · wirkungRegeln.js (compte 2, fenêtre C2-ZYKLUS-PUR, lot I32, 19.12.2026) — VOISIN PUR.
//  Pourquoi : propagation/zyklus.js importait ausfuehrung/wirkung.js → banc architektur-16-1-2 ④ « calculer n'exécute
//  pas » (ARCHITEKTUR-16 §1b règle 4) ROUGE. Ici, dans la couche « calculer », la SEULE partie dont zyklus a besoin :
//  l'échelle des niveaux de preuve (NIVEAUX, NIVEAU_TEXT) et `aktionUndErgebnis`, recopiées ligne pour ligne de
//  ausfuehrung/wirkung.js (moteur aktiviert : NON modifié, « ajoute, ne modifie pas »). Même méthode que
//  v2/kanal/einmal.js (C2-RELECTURE F29). Banc d'égalité : __tests__/wirkung-regeln-1219.test.js.
//  PUR : aucun import, aucun appel réseau, aucune écriture.
// ============================================================

export const NIVEAUX = Object.freeze(["keine_ausfuehrung", "angefragt", "attestiert", "antwort", "ergebnis_geprueft"]);
export const NIVEAU_TEXT = Object.freeze({
  keine_ausfuehrung: "Keine Ausführung belegt", angefragt: "Angefragt", attestiert: "Vom Modul bestätigt",
  antwort: "Antwort erhalten", ergebnis_geprueft: "Ergebnis geprüft",
});

/** = ausfuehrung/wirkung.js `aktionUndErgebnis` (niveau de preuve d'une opération ; `relesen` vient de la relecture métier). */
export function aktionUndErgebnis(op, relesen = {}) {
  if (!op || !op.antworten || !op.antworten.some((a) => a.status === "gesendet" || a.status === "bestaetigt"))
    return { niveau: "keine_ausfuehrung", text: NIVEAU_TEXT.keine_ausfuehrung, gewinn: null };
  if (op.status !== "bestaetigt") return { niveau: "angefragt", text: NIVEAU_TEXT.angefragt, gewinn: null };
  if (!relesen.antwort) return { niveau: "attestiert", text: NIVEAU_TEXT.attestiert, gewinn: null };
  if (relesen.ergebnis !== true) return { niveau: "antwort", text: NIVEAU_TEXT.antwort, gewinn: null };
  return { niveau: "ergebnis_geprueft", text: NIVEAU_TEXT.ergebnis_geprueft, gewinn: relesen.gewinn ?? null };
}
