// Z1 · C16 (13.12.2026) — un monde INVENTÉ pour les bancs et les scènes du reste du concept. Aucune personne réelle.
export const JETZT = "2026-12-13T08:00:00.000Z";
export const HEUTE = "2026-12-13";

const tag = (uhr, sid) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });
function woche(tagName, monday, bloecke) {
  return { tag: tagName, monday, blocks: bloecke.map(({ titel, tage, personen }, bi) => ({
    titles: [titel, "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, (_, d) => tag(tage.includes(d) ? "06:00-14:00" : "", `${tagName}-b${bi}-d${d}`)),
    pers: personen.map((n) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: n, funktion: "150" }])) })),
  })) };
}

export const WOCHE_ALT = woche("KW50-erf", "2026-12-07", [
  { titel: "Baustelle Nord (erfunden)", tage: [0, 1, 2, 3, 4], personen: ["Person A (erfunden)", "Person B (erfunden)"] },
  { titel: "Baustelle Süd (erfunden)", tage: [0, 1], personen: ["Person C (erfunden)"] },
]);
export const WOCHE_NEU = woche("KW51-erf", "2026-12-14", [
  { titel: "Baustelle Nord (erfunden)", tage: [0, 1, 2], personen: ["Person A (erfunden)", "Person B (erfunden)"] },
  { titel: "Baustelle Süd (erfunden)", tage: [1, 2, 3], personen: ["Person C (erfunden)"] },
]);
export const WEEKS = [WOCHE_ALT, WOCHE_NEU];

/** LN : Nord lundi et mardi reçus (mardi contrôlé), Süd lundi reçu puis refusé. */
export const LN_STATE = {
  "KW50-erf|0|0": { st: "unterschrieben", ts: "2026-12-08T09:00:00Z" },
  "KW50-erf|0|1": { st: "geprueft", ts: "2026-12-10T08:00:00Z", pruefTs: "2026-12-11T08:00:00Z" },
  "KW50-erf|1|0": { st: "abgelehnt", ts: "2026-12-09T13:00:00Z", pruefTs: "2026-12-10T13:00:00Z" },
};
/** Durchführung : Person A lundi constatée le soir même (+3 h), mardi le lendemain (+19 h). */
export const DURCH_STATE = {
  "KW50-erf_person a (erfunden)": { schichten: {
    "b0:t0:p0": { st: "durchgefuehrt", ts: "2026-12-07T16:00:00Z", akteur: "Einsatzplanung" },
    "b0:t1:p0": { st: "durchgefuehrt", ts: "2026-12-09T08:00:00Z", akteur: "Einsatzplanung" },
  } },
};

/** La file (Kompass) : une Einweisung manquante sur une Schicht à venir, un Nachweis qui expire (personne), un LN qui manque. */
export const FAELLE = [
  { id: "f-einw", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "KW51-erf-b1-d1", baustelle: "Baustelle Süd (erfunden)", tag: "2026-12-15", schwere: "rot",
    verantwortlich: "qm", aktion: { view: "plan", anker: null }, rang: 400, beleg: { zeit: "2026-12-11T07:30:00Z" } },
  { id: "f-nachw", regel: "nachweis_laeuft_ab", text: "Nachweis läuft ab", person: "Person A (erfunden)", tag: "2026-12-14", frist: "2026-12-14", schwere: "orange",
    verantwortlich: "verwaltung", aktion: { view: "verwaltung", anker: null }, rang: 300 },
  { id: "f-ln", regel: "ln_fehlt", text: "Leistungsnachweis fehlt", baustelle: "Baustelle Nord (erfunden)", tag: "2026-12-09", schwere: "orange",
    verantwortlich: "lnb", aktion: { view: "ln", anker: null }, rang: 500 },
  { id: "f-ohne", regel: "kraftstoff_offen", text: "Tankbeleg prüfen", schwere: "info", verantwortlich: "kraftstoff", aktion: { view: "fuel", anker: null }, rang: 900 },
];

/** La file du serveur : une Planänderung sur la Schicht de l'Einweisung, un fait protégé (jamais cité). */
export const FAKTEN = { gelesenAm: "2026-12-13T07:58:00Z", fakten: [
  { id: "ereignis:planaenderung:schicht:kw51-erf-b1-d1", regel: "planaenderung", objekt_art: "schicht", objekt_ref: "KW51-erf-b1-d1", titel: "Plan geändert", erste_am: "2026-12-10T15:00:00Z" },
  { id: "f-einw", regel: "einweisung_fehlt", objekt_art: "schicht", objekt_ref: "KW51-erf-b1-d1", titel: "Einweisung fehlt", erste_am: "2026-12-10T16:00:00Z" },
  { id: "x-krank", regel: "krankmeldung", objekt_art: "person", objekt_ref: "Person A (erfunden)", titel: "GEHEIM", erste_am: "2026-12-09T05:00:00Z", geschuetzt: true },
] };
