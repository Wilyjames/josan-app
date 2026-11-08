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

/** B4 · Postfach › Aktionen — 20261108270100. Gardes : compte Dispo actif (team_dispo_konto ; GF = chefin et master en sont) ;
 *  les heures en plus durchfuehrung.write | zeitbefund.write ; la file « zu prüfen » schreiben.verwaltung | lohn.write.
 *  RPC (args) → rendu :
 *   team_checkin_protokoll(p_profil uuid, p_seit date = J-31)        → PROTOKOLL_ZEILE[] (Dispo : le MA ; MA : p_profil null = soi)
 *   team_checkin_korrigieren(p_id, p_profil, p_ref, p_feld, p_neu timestamptz, p_grund)
 *        p_feld ∈ KORREKTUR_FELDER              → { id, neu: bool, zeile: PROTOKOLL_ZEILE }  (+ cloche « zu prüfen » chez les Prüfer)
 *   team_checkin_pruefung_offen(p_alle bool = false)                  → PRUEFUNG_ZEILE[] (status offen | uebernommen | verworfen)
 *   team_checkin_pruefung_entscheiden(p_korrektur, p_ergebnis ∈ PRUEFUNG_ERGEBNISSE, p_notiz?) → PRUEFUNG_ENTSCHEIDEN
 *        (une décision par correction ; jamais par son auteur : 42501)
 *   team_abwesenheit_erfassen(p_id, p_profil, p_typ ∈ ABWESENHEIT_TYPEN, p_von date, p_bis date = p_von, p_notiz)
 *        → { id, neu: true, status: "eingereicht" } | { id, neu: false } (rejeu) | { id, neu: false, konflikt: <id> }
 *   team_anforderung_stellen(p_id, "dokument_anfordern", p_frist, p_an, { dokument: "…", text? })   (RPC existante)
 *   team_schulung_zuweisen(p_id, p_profil, p_thema, p_datum date?, p_notiz?)  → { id, neu }
 *        (zuweisen / archivieren : compte Dispo OU droit schulungen.write, jamais un Testkonto — A 1g2b)
 *   team_schulung_archivieren(p_id)                                            → { id, archiviert_am }
 *   team_schulungen_lesen(p_profil uuid?)                                      → SCHULUNG[] (MA : les siennes, non archivées)
 *   team_schulungen_verwaltung_lesen(p_seit date = J-366, p_mit_archiv = false) → SCHULUNG_VERWALTUNG[] (droit schulungen.select)
 *  Erreurs : 42501 (pas le droit), 22023 (refus nommé, message allemand), PT409 (state:antraege changé : relire). */
export const POSTFACH = Object.freeze({
  RPC: Object.freeze([
    "team_checkin_protokoll(uuid, date)",
    "team_checkin_korrigieren(text, uuid, text, text, timestamptz, text)",
    "team_abwesenheit_erfassen(text, uuid, text, date, date, text)",
    "team_checkin_pruefung_offen(boolean)",
    "team_checkin_pruefung_entscheiden(text, text, text)",
    "team_schulung_zuweisen(text, uuid, text, date, text)",
    "team_schulung_archivieren(text)",
    "team_schulungen_lesen(uuid)",
    "team_schulungen_verwaltung_lesen(date, boolean)",
  ]),
  // F1 (C.rel-trig kjyg) : unterwegsAm / vorOrtAm / feierabendAm / minuten / korrigiert = la dernière correction CONFIRMÉE
  // (übernommen) ; une ouverte ne compte pas et vient dans vorschlag (par champ : null ou VORSCHLAG) ; une verworfen jamais.
  PROTOKOLL_ZEILE: Object.freeze(["baustelle", "feierabendAm", "korrekturen", "korrigiert", "minuten", "original", "ref", "startAm", "unterwegsAm", "vorOrtAm", "vorschlag"]),
  VORSCHLAG_FELDER: Object.freeze(["feierabend", "unterwegs", "vor_ort"]),
  VORSCHLAG: Object.freeze(["am", "korrektur", "neu", "wer"]),
  PROTOKOLL_ORIGINAL: Object.freeze(["feierabendAm", "minuten", "unterwegsAm", "vorOrtAm"]),
  KORREKTUR: Object.freeze(["alt", "am", "feld", "grund", "id", "neu", "pruefung", "wer"]),   // pruefung : null | uebernommen | verworfen
  PRUEFUNG_ZEILE: Object.freeze(["alt", "am", "entschieden_am", "entschieden_von", "feld", "grund", "korrektur", "ma_name", "neu", "notiz", "profil", "ref", "status", "wer"]),
  PRUEFUNG_ENTSCHEIDEN: Object.freeze(["am", "ergebnis", "korrektur", "neu"]),
  PRUEFUNG_ERGEBNISSE: Object.freeze(["uebernommen", "verworfen"]),
  SCHULUNG_VERWALTUNG: Object.freeze(["am", "archiviert_am", "datum", "id", "ma_name", "mitarbeiter_id", "notiz", "profil", "thema", "von_name"]),
  KORREKTUR_FELDER: Object.freeze(["unterwegs", "vor_ort", "feierabend"]),
  ABWESENHEIT_TYPEN: Object.freeze(["krank", "abwesend"]),
  SCHULUNG: Object.freeze(["am", "archiviert_am", "datum", "id", "notiz", "thema", "von_name"]),
});

/** B5 · Markierte Nachrichten — 20261108270200. Compte Team actif (Dispo ou MA), jamais un Testkonto.
 *   team_nachricht_markieren(p_quelle ∈ QUELLEN, p_id)    → MARKIEREN  (22023 : message illisible, retiré ou inconnu)
 *   team_nachricht_entmarkieren(p_quelle, p_id)           → { quelle, id, markiert: false } (idempotent)
 *   team_markierte_lesen()                                → ZEILE[] (les plus récentes d'abord ; nachricht null + verfuegbar false
 *                                                            quand le message n'est plus lisible ou a été retiré)
 *   NACHRICHT.ort : { gruppe, name } pour quelle « gruppe », sinon null.
 *   270400 · quelle « dm » : p_id = l'id du message dans state:dispomsgs (stable : posé une fois par dispo_nachricht_senden) ;
 *     seul un participant (expéditeur, destinataire par toIds ou e-mail), compte Dispo actif, marque ; bulle retirée ou
 *     Erinnerung encore planifiée (pour le destinataire) → 22023 ; la marque reste quand le DM est retiré (verfuegbar false). */
export const MARKIERT = Object.freeze({
  RPC: Object.freeze(["team_nachricht_markieren(text, text)", "team_nachricht_entmarkieren(text, text)", "team_markierte_lesen()"]),
  QUELLEN: Object.freeze(["gruppe", "alle", "dispo_gruppe", "dm"]),   // dm : 270400 (id du message de state:dispomsgs)
  MARKIEREN: Object.freeze(["am", "id", "markiert", "quelle"]),
  ZEILE: Object.freeze(["am", "id", "nachricht", "quelle", "verfuegbar"]),
  NACHRICHT: Object.freeze(["ort", "text", "ts", "wer"]),
});

/** B10 · dringend non lu des groupes Team — 20261108270300. AJOUT seul (contrat A 98kp) :
 *   team_gruppen_meine() → GRUPPE_ZEILE gagne dringend_ungelesen : INTEGER ≥ 0 (jamais un bool) = le nombre de messages
 *     Dringend non lus par le profil dans ce groupe (d'autrui, non retirés, après son repère et son entrée ; ⊂ ungelesen) ;
 *     rien n'est retiré ;
 *   team_gruppe_lesen(p_gruppe) → chaque message gagne dringend (bool) ; rien n'est retiré ;
 *   team_gruppe_dringend_senden(p_gruppe uuid, p_id text, p_text text) → void : Verwalter du groupe seul (42501 sinon),
 *     mêmes règles que team_gruppe_senden (1-4000 caractères, idempotent par id). */
export const GRUPPE_ZEILE_VOR_270300 = Object.freeze(["bild", "id", "letzte", "mitglieder", "name", "offen", "typ", "ungelesen", "verwalter"]);
export const GRUPPE_NACHRICHT = Object.freeze(["am", "bestaetigt", "bestaetigt_von", "bestaetigt_zahl", "bestaetigung", "dringend", "id", "mein", "text", "wer", "zurueckgezogen"]);
export const GRUPPEN_DRINGEND = Object.freeze({ RPC: Object.freeze(["team_gruppe_dringend_senden(uuid, text, text)"]) });

// ============================================================
//  08.11.2026 · B.ks3 — KOMM E8 (A p9k5), pour KOMM-9. Ajout seul. 20261108270500 (définitif, A vg6i).
// ============================================================

/** E8 · le lien d'une Anforderung vers sa source (« Quelle · n von m »).
 *  CRÉER : team_anforderung_stellen(…, p_details) (RPC existante, signature inchangée) avec
 *    p_details.bezug.konv ∈ KONV_ARTEN : "brett" | "alle" | "dispo_gruppe" | "gruppe:<uuid team_gruppen>"
 *    (+ p_details.bezug.nachricht? = l'id du message source, ^[A-Za-z0-9._:-]{1,80}$, sinon ignorée).
 *    L'expéditeur doit POUVOIR LIRE la source (membre du groupe…) ; source inconnue / illisible / DM KV → 22023
 *    « Quelle nicht verfügbar », rien n'est créé. Le serveur pose bezug.konv (normalisé), bezug.quelle (l'art),
 *    bezug.nachricht. Sans konv : aucune de ces clés.
 *  LIRE : team_anforderungen_lesen() (Dispo) et team_fuer_dich_lesen().offen[] (MA) : chaque Anforderung gagne
 *    quelle = QUELLE | null. name = « Schwarzes Brett » | « Alle » | « Dispo-Gruppe » | le nom du groupe ;
 *    gruppe_typ = team_gruppen.typ (art gruppe) sinon null ; n / m = Empfänger erledigt / gesamt au panneau Dispo,
 *    null chez le MA. Lecteur qui ne peut pas lire la source MAINTENANT : quelle null ET details.bezug sans
 *    konv / quelle / nachricht. Affichage : `${quelle.name} · ${quelle.n} von ${quelle.m}` (Dispo). */
export const KOMM_E8 = Object.freeze({
  KONV_ARTEN: Object.freeze(["brett", "alle", "dispo_gruppe", "gruppe"]),
  BEZUG_SERVER: Object.freeze(["konv", "nachricht", "quelle"]),
  QUELLE: Object.freeze(["art", "gruppe_typ", "konv", "m", "n", "nachricht", "name"]),
});

/** B.ks2-r · Postfach › Aktionen par « ma:<mitarbeiter_id> » — 20261108270700 (A p9g3, pour KOMM-9). AJOUT seul :
 *  les mêmes RPC que POSTFACH, avec p_ma text au lieu de p_profil uuid (convention de team_anforderung_stellen p_an ;
 *  un uuid de profil y est aussi accepté). Le serveur résout le profil puis appelle la fonction uuid : mêmes gardes,
 *  mêmes refus, même rendu. ma inconnu ou mal formé → 22023 « Kein Mitarbeiter » pour qui a le droit, 42501 sinon.
 *  Aucun résolveur ma → uuid n'est ouvert au client. Appel PostgREST : par noms (p_ma), jamais par position. */
export const POSTFACH_MA = Object.freeze({
  RPC: Object.freeze([
    "team_checkin_protokoll(text, date)",
    "team_checkin_korrigieren(text, text, text, text, timestamptz, text)",
    "team_abwesenheit_erfassen(text, text, text, date, date, text)",
    "team_schulung_zuweisen(text, text, text, date, text)",
    "team_schulungen_lesen(text)",
  ]),
  // la fonction uuid que chaque surcharge appelle (même ordre)
  UUID: Object.freeze([
    "team_checkin_protokoll(uuid, date)",
    "team_checkin_korrigieren(text, uuid, text, text, timestamptz, text)",
    "team_abwesenheit_erfassen(text, uuid, text, date, date, text)",
    "team_schulung_zuweisen(text, uuid, text, date, text)",
    "team_schulungen_lesen(uuid)",
  ]),
  PRAEFIX: "ma:",
});
