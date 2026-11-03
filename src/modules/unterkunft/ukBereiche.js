// ============================================================
//  03.11.2026 · LA UNTERKUNFT-ZENTRALE — les Bereiche du module Unterkunft.
//  Inhaber : « Unterkunft et Fahrgemeinschaft, ce sont deux profils
//  différents … tenir compte des accès de chaque profil ». La Zentrale du
//  profil Unterkunft est SON module ; la Fahrgemeinschaft garde le sien.
//  Les huit onglets sont rangés en quatre Bereiche ; AUCUN n'est retiré ni
//  renommé (n°60) ; chacun est dans exactement un Bereich (banc).
// ============================================================

export const UK_BEREICHE = Object.freeze([
  { id: "entscheiden", icon: "bett", titel: "Entscheidung & Bedarf", unter: "Wer braucht ein Bett, und was wird entschieden.", segs: ["entscheidung", "bedarf"] },
  { id: "bestand", icon: "haus", titel: "Unterkünfte & Belegung", unter: "Die Häuser, ihre Kapazität, die Woche.", segs: ["uebersicht", "haeuser", "woche"] },
  { id: "baustellen", icon: "pin", titel: "Baustellen & Adressen", unter: "Zuordnungen je Baustelle und ihre Adressen.", segs: ["zuordnungen", "adressen"] },
  { id: "vertraege", icon: "vertrag", titel: "Verträge & Zahlungen", unter: "Mietverträge, Fälligkeiten, Zahlungen.", segs: ["vertraege"] },
]);

export const UK_REITER_LABEL = Object.freeze({
  entscheidung: "Entscheidung", bedarf: "Bedarf", uebersicht: "Übersicht", haeuser: "Unterkünfte",
  woche: "Woche", zuordnungen: "Baustellen", adressen: "Baustellen-Adressen", vertraege: "Verträge & Zahlungen",
});
