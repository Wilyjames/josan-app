// ============================================================
//  03.11.2026 · LES BEREICHE DES PROJEKTE — Ressort « Projekte ».
//  Inhaber (03.11 soir) : « Projekte & Nachträge doit également avoir sa
//  centrale ». Même langage que Kraftstoff et Unterkunft : un Kopf (Ressort),
//  des Bereiche. L'étage 1 n'a pas d'onglets mais trois parties — la liste
//  des projets, le Baustellen-Register (avec les numéros du plan sans
//  projet), le Preiskatalog. Chaque partie est dans exactement un Bereich ;
//  AUCUNE n'est retirée (n°60) : le Bereich choisit ce qui se montre.
// ============================================================

export const PJ_BEREICHE = Object.freeze([
  { id: "projekte", icon: "doc", titel: "Projekte & Nachträge", unter: "Budget, Soll/Ist und Nachträge je Projekt.", segs: ["projekte"] },
  { id: "register", icon: "liste", titel: "Baustellen-Register", unter: "Nummern aus dem Plan, nach Kunde geordnet.", segs: ["register"] },
  { id: "katalog", icon: "euro", titel: "Preiskatalog", unter: "Verkaufspreise je Kunde und Funktion.", segs: ["katalog"] },
]);

export const PJ_REITER_LABEL = Object.freeze({
  projekte: "Projekte & Nachträge", register: "Baustellen-Register", katalog: "Preiskatalog",
});
