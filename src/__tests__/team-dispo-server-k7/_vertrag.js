// ============================================================
//  08.11.2026 · B.k7-s — y6dp, BANC DE CONTRAT (C.rel-k4, a6ww 8) : les clés
//  EXACTES des réponses serveur que le client KOMM lit. Le banc
//  vertrag-pglite.test.js les compare aux réponses réelles (PGlite) : un champ
//  renommé, ajouté ou retiré met le banc au rouge. KOMM importe ce module pour
//  comparer de son côté. Clés triées.
// ============================================================

/** team_gruppen_meine() → { darf_anlegen, gruppen: [ … ] } — 260950. */
export const GRUPPEN_MEINE = Object.freeze(["darf_anlegen", "gruppen"]);
// 270300 (B.ks2, B10) : + dringend_ungelesen (nombre) ; aucune clé retirée.
export const GRUPPE_ZEILE = Object.freeze(["bild", "dringend_ungelesen", "id", "letzte", "mitglieder", "name", "offen", "typ", "ungelesen", "verwalter"]);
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

// ============================================================
//  08.11.2026 · B.ks2 — lot komm-serveur-2 (A jin9), pour KOMM-7. Ajout seul.
// ============================================================

/** B4 · Postfach › Aktionen — 20261108270100. Garde : compte Dispo actif (team_dispo_konto).
 *  RPC (args) → rendu :
 *   team_checkin_protokoll(p_profil uuid, p_seit date = J-31)        → PROTOKOLL_ZEILE[] (Dispo : le MA ; MA : p_profil null = soi)
 *   team_checkin_korrigieren(p_id, p_profil, p_ref, p_feld, p_neu timestamptz, p_grund)
 *        p_feld ∈ KORREKTUR_FELDER              → { id, neu: bool, zeile: PROTOKOLL_ZEILE }
 *   team_abwesenheit_erfassen(p_id, p_profil, p_typ ∈ ABWESENHEIT_TYPEN, p_von date, p_bis date = p_von, p_notiz)
 *        → { id, neu: true, status: "eingereicht" } | { id, neu: false } (rejeu) | { id, neu: false, konflikt: <id> }
 *   team_anforderung_stellen(p_id, "dokument_anfordern", p_frist, p_an, { dokument: "…", text? })   (RPC existante)
 *   team_schulung_erfassen(p_id, p_profil, p_thema, p_datum date?, p_notiz?)  → { id, neu }
 *   team_schulung_archivieren(p_id)                                            → { id, archiviert_am }
 *   team_schulungen_lesen(p_profil uuid?)                                      → SCHULUNG[] (MA : les siennes, non archivées)
 *  Erreurs : 42501 (pas le droit), 22023 (refus nommé, message allemand), PT409 (state:antraege changé : relire). */
export const POSTFACH = Object.freeze({
  RPC: Object.freeze([
    "team_checkin_protokoll(uuid, date)",
    "team_checkin_korrigieren(text, uuid, text, text, timestamptz, text)",
    "team_abwesenheit_erfassen(text, uuid, text, date, date, text)",
    "team_schulung_erfassen(text, uuid, text, date, text)",
    "team_schulung_archivieren(text)",
    "team_schulungen_lesen(uuid)",
  ]),
  PROTOKOLL_ZEILE: Object.freeze(["baustelle", "feierabendAm", "korrekturen", "korrigiert", "minuten", "original", "ref", "startAm", "unterwegsAm", "vorOrtAm"]),
  PROTOKOLL_ORIGINAL: Object.freeze(["feierabendAm", "minuten", "unterwegsAm", "vorOrtAm"]),
  KORREKTUR: Object.freeze(["alt", "am", "feld", "grund", "id", "neu", "wer"]),
  KORREKTUR_FELDER: Object.freeze(["unterwegs", "vor_ort", "feierabend"]),
  ABWESENHEIT_TYPEN: Object.freeze(["krank", "abwesend"]),
  SCHULUNG: Object.freeze(["am", "archiviert_am", "datum", "id", "notiz", "thema", "von_name"]),
});

/** B5 · Markierte Nachrichten — 20261108270200. Compte Team actif (Dispo ou MA), jamais un Testkonto.
 *   team_nachricht_markieren(p_quelle ∈ QUELLEN, p_id)    → MARKIEREN  (22023 : message illisible, retiré ou inconnu)
 *   team_nachricht_entmarkieren(p_quelle, p_id)           → { quelle, id, markiert: false } (idempotent)
 *   team_markierte_lesen()                                → ZEILE[] (les plus récentes d'abord ; nachricht null + verfuegbar false
 *                                                            quand le message n'est plus lisible ou a été retiré)
 *   NACHRICHT.ort : { gruppe, name } pour quelle « gruppe », sinon null. Les DM (KV) ne sont pas couverts. */
export const MARKIERT = Object.freeze({
  RPC: Object.freeze(["team_nachricht_markieren(text, text)", "team_nachricht_entmarkieren(text, text)", "team_markierte_lesen()"]),
  QUELLEN: Object.freeze(["gruppe", "alle", "dispo_gruppe"]),
  MARKIEREN: Object.freeze(["am", "id", "markiert", "quelle"]),
  ZEILE: Object.freeze(["am", "id", "nachricht", "quelle", "verfuegbar"]),
  NACHRICHT: Object.freeze(["ort", "text", "ts", "wer"]),
});

/** B10 · dringend non lu des groupes Team — 20261108270300. AJOUT seul :
 *   team_gruppen_meine() → GRUPPE_ZEILE gagne dringend_ungelesen (nombre ⊂ ungelesen) ; rien n'est retiré ;
 *   team_gruppe_lesen(p_gruppe) → chaque message gagne dringend (bool) ; rien n'est retiré ;
 *   team_gruppe_dringend_senden(p_gruppe uuid, p_id text, p_text text) → void : Verwalter du groupe seul (42501 sinon),
 *     mêmes règles que team_gruppe_senden (1-4000 caractères, idempotent par id). */
export const GRUPPE_ZEILE_VOR_270300 = Object.freeze(["bild", "id", "letzte", "mitglieder", "name", "offen", "typ", "ungelesen", "verwalter"]);
export const GRUPPE_NACHRICHT = Object.freeze(["am", "bestaetigt", "bestaetigt_von", "bestaetigt_zahl", "bestaetigung", "dringend", "id", "mein", "text", "wer", "zurueckgezogen"]);
export const GRUPPEN_DRINGEND = Object.freeze({ RPC: Object.freeze(["team_gruppe_dringend_senden(uuid, text, text)"]) });
