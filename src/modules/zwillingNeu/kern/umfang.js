// ZWILLING NEU — ce que le calcul de la liste demande au moteur du direct : les mêmes réglages dans le Worker (rechner.js) et sur le fil de l'écran (anschluss.js).
/** Les maisons que les Fälle ouvrent (faelle_a, faelle_b, faelle/*.js : `haus`, `hausVon`, `linkHaus`) ou vers lesquelles leurs liens mènent. `bau` ne lit que celles-ci, pas les 34 ; Finanzen et Projekte n'y donnent qu'un lien. */
export const HAEUSER = Object.freeze(["wochenplan", "mitarbeiter", "baustelle", "fuhrpark", "unterkunft", "material", "kraftstoff", "berichte", "verwaltung", "qm", "antraege", "profil/einsatzleiter"]);
export const TAKT = Object.freeze({ gleichzeitig: 3, ruheMs: 2000, ruheMaxMs: 10000 });
