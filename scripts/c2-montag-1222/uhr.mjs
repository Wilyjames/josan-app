// C2-LUECKEN-A · 22.12.2026 — L'HORLOGE DU BANC « LUNDI 05:40 ». À importer EN PREMIER : PGlite prend Date au chargement ;
// décaler Date ici décale aussi now() et clock_timestamp() de la base d'essai. Rien hors de ce processus n'est touché.
const Echt = globalThis.Date, echtJetzt = Echt.now.bind(Echt);
/** Le lundi du banc, heure de Berlin (hiver) : ISO avec décalage. */
export const MONTAG = "2026-12-28", zeit = (hhmm, tag = MONTAG) => Echt.parse(`${tag}T${hhmm}:00+01:00`);
let versatz = zeit("05:40") - echtJetzt();
globalThis.Date = class Date extends Echt { constructor(...a) { if (a.length) super(...a); else super(echtJetzt() + versatz); } static now() { return echtJetzt() + versatz; } };
/** Avance l'horloge du processus (base comprise) ; rend le nombre de ms sautées. Jamais en arrière. */
export function stellen(hhmm, tag) { const z = zeit(hhmm, tag), sprung = z - Date.now(); if (sprung < 0) return 0; versatz += sprung; return sprung; }
