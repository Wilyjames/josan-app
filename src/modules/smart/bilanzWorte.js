// ============================================================
//  SMART v2 · LOT H2 — LES MOTS DE LA BOUCLE FERMÉE, à part du composant.
//  `react-refresh/only-export-components` refuse qu'un fichier de composant
//  exporte autre chose qu'un composant : les quatre tables vivent ici, et
//  l'écran comme le banc les importent de la même source (même raison que
//  `modules/erfahrung/anker.js`).
// ============================================================
export const BILANZ_LISTEN = Object.freeze([
  { id: "angenommen", titel: "Angenommen und erledigt", hinweis: "Verschwunden nach einer protokollierten Handlung." },
  { id: "verschwunden", titel: "Verschwunden, Ursache nicht gemessen", hinweis: "Keine protokollierte Handlung, oder die Quelle hat geschwiegen." },
  { id: "vertagt", titel: "Vertagt", hinweis: "Was aus dem Aufschub geworden ist." },
  { id: "abgelehnt", titel: "Abgelehnt", hinweis: "Mit Grund, und ob es trotzdem eingetreten ist." },
  { id: "geschlossen", titel: "Mit Entscheidung geschlossen", hinweis: "Von einer Person mit Grund geschlossen." },
]);

export const DANACH_WORT = Object.freeze({
  wieder_da: "wieder da", geloest: "erledigt", noch_vertagt: "noch vertagt",
  trotzdem_da: "trotzdem eingetreten", verschaerft: "verschärft", unklar: "unklar",
});
export const GRUND_WORT = Object.freeze({
  ohne_geste: "ohne protokollierte Handlung",
  quelle_stumm: "Quelle hat geschwiegen",
  verlauf_nicht_gelesen: "Verlauf nicht gelesen",
});

/** La SOURCE d'une ligne, dite par un mot de la maison : un identifiant de
 *  code (« aufschuebe ») ne s'affiche jamais. */
export const QUELLE_WORT = Object.freeze({
  verlauf: "Verlauf", aufschuebe: "Kompass", akten: "Entscheidung", entscheidungen: "Aufgabenliste",
});
