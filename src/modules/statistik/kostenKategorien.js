// ------------------------------------------------------------
//  12.08 · DÉFAUT n°76 — UNE CATÉGORIE S'AFFICHAIT PAR SA CLÉ.
//
//  Mesuré à l'écran en simulant un coût de chaque sorte : l'inventaire
//  du Statistiker affichait
//
//      unterkunft — 1 pos · 666,00 €
//
//  …en minuscules, au milieu de « Leasing & Miete » et « PSA & Kleidung ».
//  `unterkunft` manquait à cette table, et `katLabel` retombe sur la clé
//  brute. Or le formulaire de la Verwaltung PROPOSE cette catégorie : on
//  pouvait donc la choisir et la voir revenir sous son nom de code.
//
//  `fremdleistung` et `verwaltung` — deux catégories d'`EIGEN_KATEGORIEN` —
//  étaient dans le même cas, sans qu'on les ait encore employées. Les
//  trois entrent, et un banc interdit désormais qu'une catégorie
//  choisissable n'ait pas son mot.
// ------------------------------------------------------------
export const KAT_LABEL = {
  steuern: "Steuern & Versicherungen (Kfz)",
  psa_kleidung: "PSA & Kleidung",
  verpflegung: "Verpflegung",
  ausbildung: "Ausbildung & Schulungen",
  leasing: "Leasing & Miete",
  unterkunft: "Unterkunft & Miete",
  material: "Material",
  fremdleistung: "Fremdleistung",
  verwaltung: "Verwaltung",
  kraftstoff: "Kraftstoff (tatsächlich ausgezahlt)",
  frei: "Freie Kategorien",
};
