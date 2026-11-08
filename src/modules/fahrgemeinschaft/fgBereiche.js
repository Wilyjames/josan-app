// ============================================================
//  03.11.2026 · LES BEREICHE DE LA FAHRGEMEINSCHAFT — Ressort « Fahrgemeinschaften ».
//  Inhaber (03.11 soir) : « où est la Fahrgemeinschaft avec son vêtement et
//  décor ? ». Même langage que Kraftstoff et Unterkunft : un Kopf (Ressort),
//  des Bereiche, puis les onglets du Bereich.
//  Les cinq onglets sont rangés en quatre Bereiche ; AUCUN n'est retiré ni
//  renommé (n°60) ; chacun est dans exactement un Bereich (banc).
// ============================================================

export const FG_BEREICHE = Object.freeze([
  { id: "planen", icon: "ziel", titel: "Vorschläge & Optimierung", unter: "Wer mit wem fährt, und was noch nicht optimiert ist.", segs: ["vorschlaege", "nichtoptimiert"] },
  { id: "fahrten", icon: "auto", titel: "Fahrten", unter: "Die Fahrten des Tages: Fahrer, Mitfahrer, Plätze.", segs: ["fahrten"] },
  { id: "probleme", icon: "alert", titel: "Probleme", unter: "Was gemeldet ist und eine Lösung braucht.", segs: ["probleme"] },
  { id: "statistik", icon: "chart", titel: "Statistik", unter: "Ersparnis, Kilometer, Auslastung.", segs: ["statistik"] },
]);

export const FG_REITER_LABEL = Object.freeze({
  vorschlaege: "Vorschläge", fahrten: "Fahrten", nichtoptimiert: "Nicht optimiert", probleme: "Probleme", statistik: "Statistik",
});
