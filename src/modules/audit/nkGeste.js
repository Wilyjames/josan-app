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
  wirksamkeitPruefen: "Wirksamkeitsprüfung festgehalten",
  erklaerungAnfordern: "Erklärung angefordert",
  erklaerungZurueckziehen: "Anfrage zurückgezogen",
  erklaerungAbgeben: "Erklärung abgegeben",
  schliessen: "Abweichung geschlossen",
  wiedereroeffnen: "Abweichung wiedereröffnet",
});
export const nkGesteWort = (nom) => NK_GESTE_WORT[nom] || "Gespeichert";
