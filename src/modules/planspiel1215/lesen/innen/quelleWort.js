// ============================================================
//  PLANSPIEL-2 · 19.12.2026 — LE MOT ALLEMAND D'UNE SOURCE NON LUE (QUELLE_WORT des intérieurs).
//  Vu par PLANSPIEL dans un intérieur de Baustelle : « material: nicht gelesen. », « ln: nicht gelesen. »
//  — des clés de code à l'écran. Un lecteur ne doit jamais voir une clé de machine.
//  Module PUR, sans import : une table { clé de source → mot allemand }. Une clé inconnue est RENDUE
//  TELLE QUELLE (rien n'est inventé) ; le banc exige que chaque source déclarée par un lecteur ait son mot.
//  (Même rôle que QUELLE_WORT de zwillingRegler/verhalten/appZwilling.js et de lib/smart/quellenWorte.js,
//  qui ne sont pas importables ici : autres clés, et appZwilling tire la semaine.)
// ============================================================
export const QUELLE_WORT = Object.freeze({
  ablaufStufen: "Stufen der Abläufe",
  antraege: "Anträge",
  auditmappen: "Auditmappen",
  auftraege: "Aufträge",
  baustellen: "Baustellen",
  dossiers: "Dossiers",
  einweisungen: "Einweisungen",
  faeden: "Gesprächsfäden",
  fahrgemeinschaft: "Fahrgemeinschaft",
  fahrgemeinschaften: "Fahrgemeinschaften",
  fahrten: "Fahrten",
  fahrzeuge: "Fahrzeuge",
  familie: "Zwilling-Familie",
  karte: "Karte",
  kw: "Kalenderwoche",
  lager: "Lager",
  leitstand: "Kraftstoff-Leitstand",
  live: "Live-Zustand",
  ln: "Leistungsnachweise",
  material: "Material",
  meldungen: "Meldungen",
  mitarbeiter: "Mitarbeiter",
  nachrichten: "Nachrichten",
  nachtraege: "Nachträge",
  nichtkonformitaeten: "Nichtkonformitäten",
  plan: "Plan",
  probleme: "Probleme",
  profilNamen: "Profilnamen",
  projekte: "Projekte",
  rechnreg: "Rechnungsregister",
  schichten: "Schichten",
  schulungen: "Schulungen",
  signale: "Signale",
  sperren: "Sperren",
  tagesberichte: "Tagesberichte",
  tankanfragen: "Tankanfragen",
  tbStand: "Stand der Tagesberichte",
  uebersicht: "Übersicht",
  unfaelle: "Unfälle",
  unterkuenfte: "Unterkünfte",
  unterkunft: "Unterkunft",
  verwaltung: "Verwaltung",
  vorschlaege: "Vorschläge",
  weeks: "Wochenplan",
});

const t = (v) => (v == null ? "" : String(v).trim());

/** Le mot d'une source ; la clé elle-même quand il n'y en a pas. */
export const quelleWort = (id) => {
  const k = t(id);
  return Object.prototype.hasOwnProperty.call(QUELLE_WORT, k) ? QUELLE_WORT[k] : k;
};

/** Le texte « <Mot>: nicht gelesen. » d'une source non lue. */
export const nichtGelesenText = (id) => `${quelleWort(id)}: nicht gelesen.`;

/** Pour l'écran : un texte encore à l'ancienne forme « <clé>: nicht gelesen. » prend le mot ; tout autre texte reste tel quel. */
export const nichtGelesenAnzeige = (n) => {
  const id = t(n && n.id);
  const text = t(n && n.text);
  if (!text) return id ? nichtGelesenText(id) : "";
  return id && text === `${id}: nicht gelesen.` ? nichtGelesenText(id) : text;
};
