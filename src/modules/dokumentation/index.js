// Dokumentation (ordre de Wilfrid, 11.09.2026) — façade du module.
export {
  DOKU_BEREICH, PERIODEN, PERIODE_LABEL, ABTEILUNGEN, ALLE_ABTEILUNGEN_PROFILE,
  EMPFAENGER, VERLAUF_SPALTEN, DATUM_FELDER, LEER_TEXT,
  abteilungVon, abteilungenFuer, darfDokumentieren, dokuFehler, empfaengerVon,
  periodeSpanne, imZeitraum, tagVon, tagLabel, datumVon, feldWert,
  tabelleAus, verlaufZeile, einsatzZeilen, dokumentBauen, dokuDateiname,
  archivName, postfachVerzeichnis,
  // 11.09.2026, reprise — la règle de l'Einsatzleitung couvre AUSSI le journal.
  MASKE_TEXT, namenMaskieren,
} from "./logic.js";
export {
  dokumentationRepository, DOKU_DOMAENE, faktenFuer, verlaufFuer,
} from "./repository.js";
export { zipStore, zipBauen, crc32, dosZeit, dataUrlBytes } from "./zip.js";
