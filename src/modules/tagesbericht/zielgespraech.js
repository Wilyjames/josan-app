// ============================================================
//  TAGESBERICHT · E4 · ZIELGESPRÄCH — CONSTANTES ET LOGIQUE PURE (25.11.2026).
//  Concept v7 §0 Q1/Q4, §4 « E », axe T4 §2.4. Serveur : 20261125300000_tagesbericht_zielgespraech.sql
//  (clé tagesbericht:zielgespraech, effective seulement avec tagesbericht:modul ET tagesbericht:ziele).
//  Aucune dépendance à React, au réseau ni à l'horloge : « heute » est TOUJOURS passé par l'appelant.
//  Garde : le protocole est une STRUCTURE FERMÉE, sans échelle, sans note, sans classement, sans lien avec une
//  rémunération ; un Entwicklungsziel n'existe que CONVENU (la personne confirme le protocole).
//
//  EXPORTS
//  · ZIELGESPRAECH_SCHALTER — la clé
//  · PROTOKOLL_SCHLUESSEL — les quatre parties du protocole (= liste blanche du serveur)
//  · WER_WERTE, EZ_MESSARTEN — listes fermées (libellés allemands)
//  · FRIST_TAGE (14) ; ZG_ZWECK_SATZ — la finalité écrite à l'écran
//  · statusAnzeige(g) → { key, label } : geplant · vorbereitet · gefuehrt (zur Bestätigung) · bestaetigt ·
//      stellungnahme · nicht_bestaetigt · abgesagt
//  · protokollLeer(p) → bool ; protokollFehler(p, heute) → texte allemand | null (miroir du serveur, pour
//      répondre avant l'envoi ; le serveur juge de toute façon)
//  · planGrenzen(heute) → { min, max } ; ezBisGrenzen(heute) → { min, max }
//  · plusTage(datum, n) → "YYYY-MM-DD" ; datumDe(iso) → "TT.MM.JJJJ"
//  · zieleDerPerson(ziele, zuordnungen, profilId) → les objectifs que le protocole de CETTE personne peut citer
//      (= tagesbericht_zielgespraech_ziel_sichtbar du serveur : son Entwicklungsziel, ou un Funktionsziel d'une
//      fonction qu'elle tient ou remplace — affectation non archivée — pendant la période de l'objectif)
// ============================================================

export const ZIELGESPRAECH_SCHALTER = "tagesbericht:zielgespraech";
export const PROTOKOLL_SCHLUESSEL = Object.freeze(["rueckblick", "unterstuetzung", "entwicklungsziele", "vereinbarungen"]);
export const WER_WERTE = Object.freeze([
  { key: "leitung", label: "Geschäftsführung" },
  { key: "person", label: "Person" },
]);
export const EZ_MESSARTEN = Object.freeze([
  { key: "meilensteine", label: "Meilensteine" },
  { key: "janein", label: "Ja/Nein" },
]);
export const FRIST_TAGE = 14;
export const ZG_ZWECK_SATZ = "Das Zielgespräch dient der Unterstützung und der gemeinsamen Planung — ohne Urteil über die Person und ohne Bezug zur Vergütung.";

const STATUS_LABEL = Object.freeze({
  geplant: "geplant",
  vorbereitet: "vorbereitet",
  gefuehrt: "geführt — wartet auf Bestätigung",
  bestaetigt: "bestätigt",
  stellungnahme: "mit Stellungnahme",
  nicht_bestaetigt: "nicht bestätigt",
  abgesagt: "abgesagt",
});

const istTag = (x) => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
const leer = (s) => typeof s !== "string" || !s.trim();

/** "2026-11-24" → "24.11.2026" (autre chose : tel quel, ou « — »). */
export function datumDe(iso) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || "—";
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
}

/** Le jour n jours plus loin (n négatif : plus tôt). */
export function plusTage(datum, n) {
  if (!istTag(datum)) return null;
  const d = new Date(Date.UTC(+datum.slice(0, 4), +datum.slice(5, 7) - 1, +datum.slice(8, 10) + Number(n || 0)));
  return d.toISOString().slice(0, 10);
}

/** Les bornes d'une date d'entretien (serveur : 30 jours en arrière, un an devant). */
export function planGrenzen(heute) {
  return { min: plusTage(heute, -30), max: plusTage(heute, 365) };
}
/** Les bornes du « bis » d'un Entwicklungsziel proposé (14 jours de réponse, 400 jours de E). */
export function ezBisGrenzen(heute) {
  return { min: plusTage(heute, FRIST_TAGE), max: plusTage(heute, 386) };
}

/** Le statut montré : la « vorbereitung » freigegeben et le « nicht bestätigt » se lisent du serveur. */
export function statusAnzeige(g) {
  if (!g || typeof g !== "object") return { key: null, label: "" };
  let key = g.status;
  if (key === "geplant" && g.vorbereitet) key = "vorbereitet";
  if (key === "gefuehrt" && g.nicht_bestaetigt) key = "nicht_bestaetigt";
  return { key, label: STATUS_LABEL[key] || "" };
}

/** Le protocole n'a-t-il rien ? (le serveur refuse de clore un protocole vide) */
export function protokollLeer(p) {
  const x = p && typeof p === "object" ? p : {};
  return !(Array.isArray(x.rueckblick) && x.rueckblick.length)
    && !(Array.isArray(x.unterstuetzung) && x.unterstuetzung.length)
    && !(Array.isArray(x.entwicklungsziele) && x.entwicklungsziele.length)
    && leer(x.vereinbarungen);
}

/** La première faute d'un protocole (texte allemand), ou null. Même liste fermée que le serveur. */
export function protokollFehler(p, heute) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return "Protokoll ungültig";
  for (const k of Object.keys(p)) if (!PROTOKOLL_SCHLUESSEL.includes(k)) return "Protokoll ungültig — Feld nicht vorgesehen: " + k;
  const rb = p.rueckblick || [], us = p.unterstuetzung || [], ez = p.entwicklungsziele || [];
  if (!Array.isArray(rb) || rb.length > 20) return "Rückblick: eine Liste (höchstens 20)";
  for (const e of rb) if (!e || leer(e.text) || e.text.trim().length > 500 || !e.ziel_id) return "Rückblick: ein Ziel und ein Satz (1 bis 500 Zeichen)";
  if (!Array.isArray(us) || us.length > 10) return "Unterstützung: eine Liste (höchstens 10)";
  for (const e of us) {
    if (!e || leer(e.text) || e.text.trim().length > 300) return "Unterstützung: Maßnahme (1 bis 300 Zeichen)";
    if (!WER_WERTE.some((w) => w.key === e.wer)) return "Unterstützung: wer = Geschäftsführung oder Person";
  }
  if (!Array.isArray(ez) || ez.length > 3) return "Entwicklungsziele: höchstens 3";
  const g = ezBisGrenzen(heute);
  for (const e of ez) {
    if (!e || leer(e.titel) || e.titel.trim().length > 120) return "Entwicklungsziel: Titel (1 bis 120 Zeichen)";
    if (!EZ_MESSARTEN.some((m) => m.key === e.messart)) return "Entwicklungsziel: Meilensteine oder Ja/Nein";
    if (!istTag(e.bis) || (g.min && e.bis < g.min) || (g.max && e.bis > g.max)) return "Entwicklungsziel: bis frühestens in 14 Tagen, höchstens in 386 Tagen";
  }
  if (p.vereinbarungen != null && (typeof p.vereinbarungen !== "string" || p.vereinbarungen.length > 2000)) return "Vereinbarungen: höchstens 2000 Zeichen";
  return null;
}

/** Les objectifs que le protocole de `profilId` peut citer — la règle du serveur (tagesbericht_zielgespraech_ziel_sichtbar,
 *  20261125300000) : SON Entwicklungsziel, ou le Funktionsziel d'une fonction qu'elle tient ou remplace (affectation non
 *  archivée de `zuordnungen`, la liste du Stamm) pendant la période de l'objectif. Audit 28.11 (lot D) : le Rückblick
 *  de la GF proposait TOUS les Funktionsziele du trimestre, et le serveur refusait tout le brouillon (« Rückblick: ein
 *  Ziel dieser Person »). Sans liste d'affectations : seulement ses Entwicklungsziele. */
export function zieleDerPerson(ziele, zuordnungen, profilId) {
  const zu = (Array.isArray(zuordnungen) ? zuordnungen : []).filter((a) => a && a.profil_id === profilId && !a.archiviert);
  return (Array.isArray(ziele) ? ziele : []).filter((z) => z && (
    (z.art === "person" && profilId != null && z.profil_id === profilId)
    || (z.art === "funktion" && zu.some((a) => a.funktion_id === z.funktion_id
      && istTag(a.gueltig_ab) && istTag(z.bis) && a.gueltig_ab <= z.bis
      && (!a.gueltig_bis || (istTag(z.von) && a.gueltig_bis >= z.von))))));
}
