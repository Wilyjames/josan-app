// ============================================================
//  08.11.2026 · B.k7-s — y6dp, BANC DE CONTRAT (C.rel-k4, a6ww 8) : les clés
//  EXACTES des réponses serveur que le client KOMM lit. Le banc
//  vertrag-pglite.test.js les compare aux réponses réelles (PGlite) : un champ
//  renommé, ajouté ou retiré met le banc au rouge. KOMM importe ce module pour
//  comparer de son côté. Clés triées.
// ============================================================

/** team_gruppen_meine() → { darf_anlegen, gruppen: [ … ] } — 260950. */
export const GRUPPEN_MEINE = Object.freeze(["darf_anlegen", "gruppen"]);
export const GRUPPE_ZEILE = Object.freeze(["bild", "id", "letzte", "mitglieder", "name", "offen", "typ", "ungelesen", "verwalter"]);
export const GRUPPE_LETZTE = Object.freeze(["am", "mein", "text", "wer"]);

/** dispo_gruppe_lesen() → nachrichten[] : l'enveloppe ; inhalt selon l'art — 260500 (e), 260970 (erledigt). */
export const FADEN_NACHRICHT = Object.freeze(["id", "inhalt", "ts", "von", "zurueckgezogen_am"]);
export const FADEN_NACHRICHT_ERINNERUNG = Object.freeze([...FADEN_NACHRICHT, "erledigt"].sort());
export const FADEN_INHALT = Object.freeze({
  erinnerung: Object.freeze(["art", "dringend", "sichtbarAb", "text"]),        // dringend : seulement quand vrai
  frage: Object.freeze(["antworten", "art", "text"]),
  aufgabe: Object.freeze(["art", "faellig", "text", "titel"]),
});

/** dispo_status_lesen() → [{ id, wer, status: { text, emoji, bis } }] — 260960. */
export const STATUS_ZEILE = Object.freeze(["id", "status", "wer"]);
export const STATUS_STATUS = Object.freeze(["bis", "emoji", "text"]);
