// ============================================================
//  08.10.2026 · WORTLAUT 474 — L'ORDRE DE LA PAGE DU WOCHENPLAN.
//
//  « C est quoi ca? L application n est pas responsive lorsque le  telephone
//  est en mode vertical.. » (le propriétaire, 4 h 12, capture du téléphone : les
//  panneaux de la Dispo empilés en pleine hauteur, la grille plusieurs écrans
//  plus bas).
//
//  UNE SEULE SOURCE DE VÉRITÉ pour l'ordre des blocs de la page, au bureau et
//  au téléphone en portrait. PlanEdit rend ses blocs dans cet ordre, la coque
//  décide par la même requête si la bande « Josan denkt mit » descend dans la
//  rangée des dépliants, et le banc wortlaut-474 lit cette liste.
//
//  Au bureau, rien ne bouge : les panneaux de la Dispo au-dessus de la grille,
//  comme avant.
//
//  08.10.2026, 10 h 45 · WORTLAUT 502 — AU TÉLÉPHONE AUSSI, LES PANNEAUX VONT
//  EN HAUT, AU-DESSUS DU PLAN.
//
//  « Qui t a demander de mettre ceci en bas du plannung  dans la version
//  mobile? Ca doit etre en haut du tel » (le propriétaire, devant deux captures de
//  son téléphone : les dépliants Josan denkt mit, Planungsqualität,
//  Entfernungs-Matrix, Planungsassistent, Reihenfolge, Optimierbar,
//  Unterkunft-Fälle, Plan / Ist, Zwilling, Kosten, Frage an Josan rendus
//  SOUS la grille).
//
//  Le lot 474 avait rangé au téléphone : Nur-Lesen, recherche, grille, gestes
//  de la semaine, puis la rangée des dépliants. Personne ne l'avait demandé,
//  et les clauses 338 (au téléphone, le Planungsassistent reste en haut,
//  avant le planning), 344 (au téléphone, tout l'ensemble est au-dessus du
//  plan) et 348 le disaient déjà. L'ordre du téléphone en portrait devient :
//  le Nur-Lesen, les gestes de la semaine, LA RANGÉE DES DÉPLIANTS (repliés,
//  une ligne de 48 px chacun, la bande Josan dedans), la recherche (une
//  ligne, le filtre de la grille, collé à ce qu'il filtre), la grille et ce
//  qui s'ouvre sous elle (le Kasten).
//
//  La grille reste atteignable parce que les dépliants sont REPLIÉS : la
//  rangée fait au plus treize lignes de 48 px (environ 620 px, un écran et
//  demi à 375 x 812). Mesuré le 08.10.2026 (docs/AUTOPILOT/DISPO-502/BERICHT.md),
//  haut de la grille en px de page : 341 après le lot 474, 1 203 à 375 x 812
//  (1,48 écran) et 1 111 à 412 x 915 (1,21 écran) après ce lot, onze lignes
//  en démo, aucune ouverte. Décision (456) : c'est dans la borne, la ligne
//  reste à 48 px (la cible du pouce de la maison, 443, 444) et il n'y a pas
//  de geste « Zum Plan » ; une rangée de 40 px gagnerait 88 px en rognant
//  la cible, et un raccourci vers la grille ferait sauter ce que le propriétaire
//  veut voir en premier.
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
// 502 : au téléphone, les dépliants AVANT la grille (338, 344), repliés.
const TELEFON = Object.freeze([B.HINWEIS, B.WERKZEUG, B.DISPO, B.SUCHE, B.PLAN]);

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
 *  portrait, sur le Wochenplan seulement — JUSQU'AU 01.11.2026.
 *
 *  r363.8 · JOSAN NIE OBEN (Wortlaut 556, Inhaber 01.11., über Deploy) :
 *  « Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en
 *  début de page. Jamais. … enlève ça sur toutes les fenêtres en haut de
 *  l'écran ». La rangée des dépliants est EN HAUT du Wochenplan au téléphone
 *  (Wortlaut 502) : la bande n'y descend donc plus. La coque la pose, repliée
 *  (`kompakt`), à la FIN de la page, après le contenu, sur chaque écran.
 *  La rangée garde sa place `josan` (DISPO_FALTEN), inemployée : rien n'est
 *  supprimé. `JOSAN_IN_DER_REIHE` rend l'ancien comportement réglable. */
export const JOSAN_IN_DER_REIHE = false;
export function bandInDerReihe(telefon, view) {
  return JOSAN_IN_DER_REIHE && !!telefon && view === "plan";
}

/** La bande se PLIE-t-elle en une ligne en tête d'écran ? Au téléphone en
 *  portrait, sur Material-QR (demande du propriétaire, 27.10.2026 : ses
 *  rappels « Rückgabe überfällig » prenaient tout le premier écran et
 *  repoussaient « Scannen » en bas). Une ligne « Josan denkt mit » avec le
 *  nombre de points ; un toucher l'ouvre. */
export const BAND_GEFALTET = Object.freeze(["matverfolgung"]);
export function bandGefaltet(telefon, view) {
  return !!telefon && BAND_GEFALTET.includes(view);
}
