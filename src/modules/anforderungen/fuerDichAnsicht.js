// ============================================================
//  ma-v22-k4 · k4-1 — « FÜR DICH » DANS HEUTE : le modèle d'affichage.
//  Pur. Le SERVEUR porte tout (team_fuer_dich_lesen : groupe, étiquette,
//  surdélai) ; ici on ne fait que mettre en cartes, dans l'ordre du serveur.
//  Décision de Proprietaire : seules les Anforderungen AVEC Frist entrent (celles
//  dont `faelligkeit` est posée). Aucune règle d'échéance recopiée, aucun SQL.
//  Le Mitarbeiter ne lit JAMAIS « Aufgabe » (v23) : le titre est `ma`.
// ============================================================
import { ANFORDERUNG_TYP, fuerDichGruppiert } from "./anforderungen.js"; import { schalterAn } from "../../data/backendFlag.js";   // FAUTE-A2-partiels-09

/** Où mène chaque flux existant (onglet de l'app MA). `null` = répondre sur place. */
export const FLUSS_ZIEL = Object.freeze({
  bestaetigung: "plan",
  ln: "plan",
  kraftstoff: "tank",
  verfuegbarkeit: "profil",
  anschlaege: "heute",
  checkliste: null,
});

const s = (x) => (typeof x === "string" ? x.trim() : "");

/** 24.12. : « Kannst du einspringen? » : eine Verfügbarkeits-Anfrage zu EINER Schicht. Ein Tipp antwortet, statt das Profil zu öffnen. */
export const einspringenFrage = (a) => !!a && a.typ === "verfuegbarkeit_abfragen" && !!(a.details && a.details.bezug && s(a.details.bezug.schicht));
export const EINSPRINGEN_WORTE = Object.freeze(["Ja, ich kann", "Nein, ich kann nicht"]);

export function fuerDichKarte(a) {
  const t = ANFORDERUNG_TYP[a.typ];
  const f = a.faelligkeit;   // posé par team_fuer_dich_lesen (team_faelligkeit(frist), migration 20261108203000 l.435) : lu tel quel, aucun objet de remplacement
  const d = a.details && typeof a.details === "object" ? a.details : {};
  const von = s(a.von_name);
  const punkte = a.typ === "checkliste" && Array.isArray(d.punkte) ? d.punkte.map(s).filter(Boolean) : [];
  const erledigtePunkte = a.antwort && Array.isArray(a.antwort.punkte) ? a.antwort.punkte.filter((n) => Number.isInteger(n)) : []; const fluss = a.fluss || (t && t.fluss) || null;
  return {
    id: a.id,
    typ: a.typ,
    titel: einspringenFrage(a) ? "Kannst du einspringen?" : (t && t.ma) || s(a.titel) || "Anfrage",
    von: von ? "Von " + von : "Von der Disposition",
    text: [s(d.dokument), s(d.text)].filter(Boolean).join(" · "),   // 270100 dokument_anfordern : WELCHES Dokument steht in details.dokument
    etikett: s(f?.etikett),
    ueberfaellig: !!f?.ueberfaellig,
    dringend: f?.gruppe === "dringend",
    fluss,
    ziel: einspringenFrage(a) ? null : a.typ === "dokument_anfordern" ? "profil" : Object.prototype.hasOwnProperty.call(FLUSS_ZIEL, fluss) ? FLUSS_ZIEL[fluss] : null,   // derselbe Fluss wie oben ; TRANCHÉ D1 : « Dokument senden » → Profil (Meine Nachweise), nichts wird ohne Dokument geschlossen
    punkte,
    erledigtePunkte,
    erinnert: Number(a.erinnert_zahl) > 0, gesehen: a.typ === "erinnerung", jaNein: a.typ === "schicht_bestaetigen" || einspringenFrage(a), ...(einspringenFrage(a) ? { jaNeinWorte: EINSPRINGEN_WORTE } : {}), vorOrt: !antwortVorOrtAn() ? null : a.typ === "aushang_lesebestaetigung" ? { label: "Gelesen & verstanden", antwort: { ja: true } } : a.typ === "wochenplan_senden" ? { label: "Gesehen", antwort: { ja: true } } : null,   // FAUTE-A2-partiels-09 : répondre sur place, comme la carte du chat (todoKarten.js:66) — seule team_anforderung_antworten ferme l'Anforderung   /* FAUTE wochenplan_senden (13.11, OUI M1 …4q8n) : « Gesehen » ferme l'Anforderung, le lien Plan reste */   /* FAUTE-A2-partiels-09 (13.11, OUI M1) : sous EIN, l'Aushang se confirme SUR PLACE */   // TRANCHÉ D1 : eine Erinnerung (260100) beantwortet der MA mit « Gesehen » = team_anforderung_antworten(id, {})
  };
}

/** `lesung` = Antwort von team_fuer_dich_lesen (oder null/unlesbar). */
export function fuerDichAnsicht(lesung) {
  const gruppen = fuerDichGruppiert(lesung)
    .map((g) => ({ gruppe: g.gruppe, label: g.label, karten: g.punkte.map(fuerDichKarte) }))
    .filter((g) => g.karten.length);
  const n = gruppen.reduce((z, g) => z + g.karten.length, 0);
  const erledigt = Array.isArray(lesung && lesung.erledigt) ? lesung.erledigt.length : 0;
  return { gruppen, offen: n, erledigt, ueberfaellig: Number(lesung && lesung.ueberfaellig) || 0 };
}

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-09 (partie Aushang, OUI M1) — « Für dich »
//  et la carte du chat ne faisaient que MENER à l'Aushang : seule
//  team_anforderung_antworten ferme une Anforderung, elle restait offen,
//  passait überfällig, et la relance partait. Interrupteur
//  read_from["anforderungen.antwort_vor_ort"] = "an"
//  (docs/schalter/anforderungen-antwort-vor-ort.md) : un bouton
//  « Gelesen & verstanden » répond sur place (ja=true). Le lien reste.
// ============================================================
export const ANTWORT_VOR_ORT_SCHALTER = "anforderungen.antwort_vor_ort";
export function antwortVorOrtAn() { try { return schalterAn(ANTWORT_VOR_ORT_SCHALTER); } catch { return false; } }

