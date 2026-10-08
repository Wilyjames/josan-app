// ============================================================
//  08.10.2026 · WORTLAUT 474 — L'ORDRE DE LA PAGE DU WOCHENPLAN.
//
//  « C est quoi ca? L application n est pas responsive lorsque le  telephone
//  est en mode vertical.. » (Wilfrid, 4 h 12, capture du téléphone : les
//  panneaux de la Dispo empilés en pleine hauteur, la grille plusieurs écrans
//  plus bas).
//
//  UNE SEULE SOURCE DE VÉRITÉ pour l'ordre des blocs de la page, au bureau et
//  au téléphone en portrait. PlanEdit rend ses blocs dans cet ordre, la coque
//  décide par la même requête si la bande « Josan denkt mit » descend dans la
//  rangée des dépliants, et le banc wortlaut-474 lit cette liste.
//
//  Au bureau, rien ne bouge : les panneaux de la Dispo au-dessus de la grille,
//  comme avant. Au téléphone en portrait : le Nur-Lesen, la recherche (une
//  ligne, le filtre de la grille, collé à ce qu'il filtre), la grille et ce
//  qui s'ouvre sous elle (le Kasten), puis les gestes de la semaine, puis la
//  rangée des dépliants.
// ============================================================

/** La largeur du téléphone en portrait : la même borne que le tiroir du
 *  Planungsassistent (.pa2-koerper.pa2-auf) et que le pouce de la maison. */
export const TELEFON_HOCH = "(max-width:620px)";

/** Les blocs de la page, par leur nom. */
export const PLAN_BLOECKE = Object.freeze({
  WERKZEUG: "werkzeug",   // la barre des gestes de la semaine (+ Baustelle, copier, imprimer…)
  HINWEIS: "hinweis",     // « Nur Lesen »
  DISPO: "dispo",         // les panneaux de la Dispo (repliés en dépliants au téléphone)
  SUCHE: "suche",         // la recherche et ses filtres
  PLAN: "plan",           // la grille, puis ce qui s'ouvre sous elle
});

const B = PLAN_BLOECKE;
const BUERO = Object.freeze([B.WERKZEUG, B.HINWEIS, B.DISPO, B.SUCHE, B.PLAN]);
const TELEFON = Object.freeze([B.HINWEIS, B.SUCHE, B.PLAN, B.WERKZEUG, B.DISPO]);

/** L'ordre des blocs de la page du Wochenplan. */
export function blockReihenfolge(telefon) {
  return telefon ? TELEFON : BUERO;
}

/** Les panneaux de la Dispo, dans l'ordre de la rangée des dépliants au
 *  téléphone. Chaque clé est la `k` d'un <DispoFalte> de PlanEdit (ou, pour
 *  le Planungsassistent, la rangée que son panneau dessine lui-même). */
export const DISPO_FALTEN = Object.freeze([
  "josan",          // Josan denkt mit (descend de la coque au téléphone)
  "qualitaet",      // Planungsqualität
  "matrix",         // Entfernungs-Matrix, avec « Entfernung korrigieren »
  "assistent",      // Planungsassistent (sa rangée ouvre son tiroir)
  "reihenfolge",    // Reihenfolge der Vorschläge
  "fahrten",        // Fahrten
  "optimierbar",    // Optimierbar
  "unterkunft",     // Unterkunft-Fälle
  "planist",        // Plan / Ist
  "zwilling",       // Zwilling (Simulation)
  "kosten",         // le bandeau des heures et du Lohn de la semaine
  "frage",          // Frage an Josan
  "saat",           // la Saat (démo, master avec ?saat=1)
]);

/** La bande « Josan denkt mit » descend-elle dans la rangée ? Au téléphone en
 *  portrait, sur le Wochenplan seulement. */
export function bandInDerReihe(telefon, view) {
  return !!telefon && view === "plan";
}
