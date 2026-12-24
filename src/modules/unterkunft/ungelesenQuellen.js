// 24.12.2026 · S2 — die Schlüssel hinter den Wörtern von ungelesen.js. Eigene Datei : nennt der Wächter sie selbst, hält
// scripts/echtzeit-karte.mjs seine Nachbar-Abfragen (Fahrgemeinschaft, Einsatzsteuerung) für Leser der Unterkunft und lädt sie bei jeder Änderung neu.
import { UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY, UNTERKUNFT_REGELN_KEY, UNTERKUNFT_ENTSCHEIDUNG_KEY, UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY } from "./repository.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { DISTANZ_KEY } from "../einsatzsteuerung/repository.js";
import { UK_EL_MARKE_KEY } from "./elMarke.js";
export const UK_QUELLEN = Object.freeze({ haus: UNTERKUNFT_KEY, zuordnung: UNTERKUNFT_ZUORDNUNG_KEY, vertrag: UNTERKUNFT_VERTRAG_KEY, zahlung: UNTERKUNFT_ZAHLUNG_KEY, regeln: UNTERKUNFT_REGELN_KEY,
  entscheidung: UNTERKUNFT_ENTSCHEIDUNG_KEY, entscheidungRegeln: UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY, kraftstoff: FUELREQ_KEY, distanz: DISTANZ_KEY, elMarke: UK_EL_MARKE_KEY });
