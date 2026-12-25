// ============================================================
//  28.10.2026 · R3.4 Q1 (Zwischenbericht ECRAN-TEST, 4) — LA LISTE NK/QM
//  RESTAIT FIGÉE APRÈS « erfassen » / « festhalten », ET SANS UN MOT.
//
//  L'écran attendait la RELECTURE du magasin pour se redessiner, et seul
//  « erfassen » disait quelque chose. Désormais la porte rend le dossier
//  écrit (`nichtkonformitaet`) et la liste le prend TOUT DE SUITE (le cache
//  de requête est mis à jour avant la relecture), puis chaque geste réussi
//  dit son mot. Pur : aucun React, aucune I/O.
// ============================================================

/** La liste après un geste réussi : le dossier rendu remplace le sien (même
 *  id) ou entre en tête (nouveau). Une liste non lue reste non lue. */
export function nkListeNachGeste(liste, ergebnis) {
  const n = ergebnis && ergebnis.nichtkonformitaet;
  if (!Array.isArray(liste) || !n || !n.id) return liste;
  const i = liste.findIndex((x) => x && x.id === n.id);
  if (i < 0) return [n, ...liste];
  const neu = liste.slice();
  neu[i] = { ...liste[i], ...n };
  return neu;
}

/** Le mot de chaque geste réussi (clé allemande, traduite à l'écran). */
export const NK_GESTE_WORT = Object.freeze({
  erfassen: "Abweichung erfasst",
  bewerten: "Bewertung festgehalten",
  sofortmassnahme: "Sofortmaßnahme festgehalten",
  ursacheFesthalten: "Ursachen festgehalten",
  massnahmeHinzufuegen: "Maßnahme festgehalten",
  massnahmeZurueckziehen: "Maßnahme zurückgezogen",
  korrekturMelden: "Korrektur gemeldet",
  ergebnisFesthalten: "Ergebnis eingetragen",
  fristSetzen: "Frist geändert",
  wirksamkeitPruefen: "Wirksamkeitsprüfung festgehalten",
  erklaerungAnfordern: "Erklärung angefordert",
  erklaerungZurueckziehen: "Anfrage zurückgezogen",
  erklaerungAbgeben: "Erklärung abgegeben",
  schliessen: "Abweichung geschlossen",
  wiedereroeffnen: "Abweichung wiedereröffnet",
});
export const nkGesteWort = (nom) => NK_GESTE_WORT[nom] || "Gespeichert";

// ============================================================
//  LÜCKE G20 · Audit 24 #7 — EIN SERVER-REFUS IN DEUTSCHEN WORTEN.
//  Die Wache der Teilrechte wirft « Keine Berechtigung — dieser Teil von
//  state:nichtkonformitaeten gehört nicht … (nichtkonformitaet_melden: Eintrag
//  NK-1: ergaenzungen: …) » : Schlüssel, Bereiche und Teilnamen. Das Register
//  zeigte diesen Text roh. Hier wird er zu einem Satz ; der Rohtext bleibt
//  der Konsole. Pur : nur die Form des Fehlers wird gelesen.
// ============================================================
export const NK_SCHREIB_REFUS = {
  keine_berechtigung: "Keine Berechtigung: dein Profil darf diesen Teil der Abweichung nicht ändern. Nichts wurde gespeichert.",
  kollision: "Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version.",
  abgelehnt: "Speichern abgelehnt – bitte neu laden.",
};
export function nkSchreibFehler(e) {
  const code = String((e && e.code) || "");
  const st = Number(e && e.status);
  const text = String((e && e.message) || e || "");
  if (e && e.kollision) return { code: "kollision", text: NK_SCHREIB_REFUS.kollision };
  if (code === "42501" || st === 403 || /Keine Berechtigung/i.test(text)) return { code: "keine_berechtigung", text: NK_SCHREIB_REFUS.keine_berechtigung };
  return { code: "abgelehnt", text: NK_SCHREIB_REFUS.abgelehnt };
}
