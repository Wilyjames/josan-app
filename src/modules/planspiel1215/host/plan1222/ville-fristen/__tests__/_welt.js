// Une petite semaine INVENTÉE pour les bancs de ville-fristen : aucun vrai nom, aucun montant.
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
export const JETZT = berlinMinuten("2026-12-22", "10:00");
export const posten = (x = {}) => ({ tag: 1, pi: 0, person: "Falk Demowski", maId: "m1", funktion: "100 SI", besetzt: true, fehlt: false, bestaetigt: true, stunden: 7.5, ...x });
export const dienst = (x = {}) => ({ id: "KW52|0|1", weekTag: "KW52", block: 0, iso: "2026-12-22", baustelle: "Musterstadt Gbf", von: "22:00", bis: "06:00", posten: [posten()], ...x });
export const GELESEN = { plan: true, abwesenheit: true, fahrten: true, unterkunft: true, nachweise: true, fuhrpark: true };
export const stand = (x = {}) => ({ jetzt: JETZT, namen: true, annahmen: undefined, dienste: [], fahrten: [], haeuser: [], nachweise: [], fahrzeuge: [], gelesen: GELESEN, gelesenAm: JETZT, ...x });
