// Bureau ≥ 1024 : deux colonnes ÉQUILIBRÉES du Profil (08.11, constat k4 c1q). Mesuré à 1440 (scripts/maquette/spalten-hoehe.cjs) :
// 2003 / 2211 px, écart 208 px (avant : 2459 / 1691 = 768 px, et « Meine Unterschriften » seul dessous). Le téléphone garde l'ordre linéaire.
// FIX-TANK 08.11 (n°26) : « Meine Unterschriften » devient une carte du Profil (pf-unters, 119 px à 1440, mesurés) au bas de la
// colonne de gauche ; mesure navigateur 2318 / 2321 px, écart 3 px.
export const BUERO_SPALTEN = [
  ["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-fz", "pf-unterk", "pf-unters"],
  ["pf-anz", "pf-notf", "pf-verf", "pf-push", "pf-pw", "pf-fg", "fuss"],
];
// Hauteurs mesurées à 1440 (px, carte seule ; l'écart entre cartes s'ajoute en bloc, identique des deux côtés).
export const HOEHEN_1440 = { "pf-foto": 135, "pf-folgen": 125, "pf-lohn": 95, "pf-daten": 244, "pf-nachw": 665, "pf-schul": 158, "pf-fz": 198, "pf-unterk": 244, "pf-unters": 119,
  "pf-anz": 278, "pf-notf": 394, "pf-verf": 371, "pf-push": 142, "pf-pw": 301, "pf-fg": 500, fuss: 105 };
export const SPALTEN_BORNE = 250;
