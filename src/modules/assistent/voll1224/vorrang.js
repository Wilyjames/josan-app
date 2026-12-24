// MA-3 (24.12.2026) — Le fil (unterwegs.js) demande si un ordre du Mitarbeiter passe avant la réécriture d'une question, sans importer ma.js, qui lit lui-même unterwegs.js : pas de boucle au chargement.
let pruefer = null;
export const vorrangSetzen = (fn) => { pruefer = fn; };
export const maVorrang = (satz, M = null) => !!(pruefer && pruefer(satz, M));
