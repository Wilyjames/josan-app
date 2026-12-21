// ============================================================
//  PROJEKTIERUNG · LES PHRASES DE LA LISTE DE CONTRÔLE (pruefliste.js)
//
//  Une phrase par code. Textes d'écran, en allemand. L'intégrateur étale
//  PRUEFLISTE_TEXT dans HINWEIS_TEXT (hinweisText.js).
// ============================================================

const punkt = (h) => (h && h.rubrik ? ` (${h.rubrik})` : "");
const wert = (h) => (h && h.wert ? ` Gefunden: ${h.wert}.` : "");

export const PRUEFLISTE_TEXT = Object.freeze({
  pruefliste_abweichung_sperrend: (h) => `Prüfliste${punkt(h)}: Der Plan weicht ab und muss korrigiert werden.${wert(h)}`,
  pruefliste_abweichung: (h) => `Prüfliste${punkt(h)}: Der Plan weicht ab, die Abweichung ist zu bestätigen.${wert(h)}`,
  pruefliste_angabe_fehlt_sperrend: (h) => `Prüfliste${punkt(h)}: Eine Angabe fehlt, ohne sie wird die Prüfung nicht abgeschlossen.${wert(h)}`,
  pruefliste_angabe_fehlt: (h) => `Prüfliste${punkt(h)}: Eine Angabe fehlt, das Fehlen ist zu bestätigen.${wert(h)}`,
  pruefliste_pruefer_offen: (h) => `Prüfliste: ${h && h.anzahl != null ? h.anzahl : "Einige"} Punkte sind noch vom Planprüfer abzuhaken.`,
  pruefliste_nicht_gelesen: "Unterschriften, Ausschlusskriterien und die Grenzen der Betriebsstelle liest das Modul nicht, diese Punkte hakt der Planprüfer am Plan ab.",
});

/** Les mots de l'écran pour les états, les gravités et les modes. */
export const ZUSTAND_WORT = Object.freeze({ erfuellt: "erfüllt", offen: "offen", nicht_zutreffend: "nicht zutreffend", abweichung: "Abweichung" });
export const SCHWERE_WORT = Object.freeze({ sperrend: "sperrend", zu_quittieren: "zu bestätigen", info: "Information" });
export const MODUS_WORT = Object.freeze({ automatisch: "automatisch", pruefer: "vom Prüfer abzuhaken" });
