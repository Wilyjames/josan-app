// VAGUE 4 · G2 ⑤ (30.11.2026) — L'ENDROIT DE StammdatenSchirm.jsx : la checklist d'onboarding (C50, clé
// verwaltung:onboarding_checkliste_1130) reçoit les pièces de la Verwaltung et state:qualis pour sa 7e étape « Nachweise ».
// Comme design-stamm-5 : E1 ramène cet endroit, et SEULEMENT lui, à sa forme d'avant G2 (puis design-stamm-5 le ramène à
// la sienne) ; aucune fixture régénérée. Posée EN TÊTE (G2 est la dernière couche sur cette ligne). 1 fois exactement.
export const G2_STAMM_TEXT = [
  { neu: "kontoStand={(isAdmin||darfEinladen)?einladeStand:null} maDokumente={(vwFn.laedt||vwFn.lesefehler)?null:vwFn.maDokumente} qualis={qualis}/>",
    alt: "kontoStand={(isAdmin||darfEinladen)?einladeStand:null}/>", anzahl: 1 },
];
