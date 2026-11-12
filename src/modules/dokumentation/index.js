// Dokumentation (ordre de le propriétaire, 11.09.2026) — façade du module.
export {
  DOKU_BEREICH, PERIODEN, PERIODE_LABEL, ABTEILUNGEN, ALLE_ABTEILUNGEN_PROFILE,
  EMPFAENGER, VERLAUF_SPALTEN, DATUM_FELDER, LEER_TEXT,
  abteilungVon, abteilungenFuer, darfDokumentieren, dokuFehler, empfaengerVon,
  periodeSpanne, imZeitraum, tagVon, tagLabel, datumVon, feldWert,
  tabelleAus, verlaufZeile, einsatzZeilen, dokumentBauen, dokuDateiname,
  archivName, postfachVerzeichnis,
  // 11.09.2026, reprise — la règle de l'Einsatzleitung couvre AUSSI le journal.
  MASKE_TEXT, namenMaskieren,
  // 11.09.2026, 16 h 35 — l'année rend le journal en résumé, et le dit.
  VERLAUF_JAHR_SPALTEN, JAHR_HINWEIS, verlaufZusammenfassung,
} from "./logic.js";
export {
  dokumentationRepository, DOKU_DOMAENE, faktenFuer, verlaufFuer,
  // 12.09.2026 — le livre de bord (Wortlaut 195, décisions 197 ① à ⑮).
  BUECHER, hatBuch, DOKU_REGELN_KEY,
} from "./repository.js";
export { neuesBuch, objekt, tabelle, absatz, untertitel, postenTabelle, buchZuDokument, chronikZeilen, fingerprint, versionsUnterschied, STAND_TEXT } from "./buch.js";
export { SCHWELLEN, SCHWELLEN_STANDARD, schwellen, schwellenFehler, auffaelligkeit, seitText, tageZwischen } from "./regeln.js";
export { bautagebuch, schichtenDerPeriode } from "./buecher/einsatzleitung.js";
export { tankbuch, vorgaengeAus } from "./buecher/kraftstoff.js";
export { bestandsbuch } from "./buecher/material.js";
export { fahrzeugakte } from "./buecher/fuhrpark.js";
export { zipStore, zipBauen, crc32, dosZeit, dataUrlBytes } from "./zip.js";
