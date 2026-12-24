// ============================================================
//  V2-TERRAIN · maModell.js — CE QUI CHANGE POUR LE MITARBEITER (concept 10.5, 1.3, 12.3, 10.7). PUR.
//  Le collaborateur reçoit SEULEMENT les changements qui le concernent : Schicht modifiée depuis sa confirmation, réponse
//  attendue, réponse donnée sur une version dépassée, réponse restée sur le téléphone. Chaque Meldung = UNE phrase et UNE
//  action ; jamais le dossier entier, jamais le motif d'autrui, jamais un coût (10.5). Les champs lus sont une liste
//  blanche : ce qui n'y est pas (grund d'un collègue, kollegen, kosten…) n'entre pas dans la vue.
//  La V2 ne crée rien : chaque action OUVRE la Schicht dans le Plan, où le circuit existant (bestaetigung) confirme.
//  Une réponse locale (« wartet auf Senden ») ne compte jamais comme confirmée (10.5 : « ne colore pas en vert »).
// ============================================================
import { tagText, beginnText } from "./zeitText.js";

export const FELDER = Object.freeze(["Datum", "Uhrzeit", "Baustelle", "Treffpunkt", "Funktion", "wichtige Bedingung"]);
export const MAX_MELDUNGEN = 3;
const ART_RANG = { lokal: 0, neue_version: 1, geaendert: 2, offen: 3, uhrzeit: 4 };
const txt = (x) => (typeof x === "string" || typeof x === "number" ? String(x).trim() : "");

/** La liste blanche d'une Schicht (ce que la vue peut dire au Mitarbeiter). */
export function nurEigenes(s) {
  if (!s || typeof s !== "object") return null;
  const aenderungen = (Array.isArray(s.aenderungen) ? s.aenderungen : [])
    .filter((a) => a && FELDER.includes(a.feld))
    .map((a) => ({ feld: a.feld, alt: tagDe(a.feld, txt(a.alt)), neu: tagDe(a.feld, txt(a.neu)) }));
  return {
    id: txt(s.id), datum: txt(s.datum), uhrzeit: txt(s.uhrzeit), baustelle: txt(s.baustelle),
    status: txt(s.status) || "offen", neueVersion: s.neueVersion === true, aenderungen,
    uhrzeitAlt: txt(s.uhrzeitAlt), uhrzeitNeu: txt(s.uhrzeitNeu), beginnMs: Number.isFinite(s.beginnMs) ? s.beginnMs : null,
    darfAntworten: s.darfAntworten !== false, ziel: s.ziel && typeof s.ziel === "object" ? { weekTag: s.ziel.weekTag ?? null, block: s.ziel.block ?? null, tag: s.ziel.tag ?? null } : null,
  };
}

const wann = (s) => [tagText(s.datum), beginnText(s.uhrzeit)].filter(Boolean).join(", ");
/** « am Mi 16.12., 07:00 » ; jour illisible → « (Datum nicht gelesen) », jamais « am — » (constat V2-TERRAIN 19.12). */
const amText = (s) => (tagText(s.datum) ? `am ${wann(s)}` : "(Datum nicht gelesen)");
/** MA-1 24.12 : « Datum 2026-12-27 → 2026-12-25 » se lit « 27.12.2026 → 25.12.2026 » ; les autres champs restent mot pour mot. */
const tagDe = (feld, x) => (feld === "Datum" ? x.replace(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/, "$3.$2.$1") : x);
const aenderungText = (a) => (a.alt && a.neu ? `${a.feld} ${a.alt} → ${a.neu}` : a.neu ? `${a.feld}: ${a.neu}` : `${a.feld} geändert`);

/** Une Schicht → sa Meldung (ou null : rien à dire au Mitarbeiter). */
export function meldungFuer(s) {
  if (!s || !s.darfAntworten) return null;
  const w = amText(s);
  const ziel = s.ziel;
  if (s.status === "geaendert") {
    const [erste, ...rest] = s.aenderungen;
    const was = erste ? aenderungText(erste) + (rest.length ? ` (+${rest.length} weitere)` : "") : "Einzelheiten geändert";
    return { id: s.id, art: "geaendert", satz: `Deine Schicht ${w} wurde geändert: ${was}. Bitte bestätige neu.`, aktion: "Änderung ansehen", ziel, frist: s.beginnMs };
  }
  if (s.status === "offen" && s.neueVersion) {
    return { id: s.id, art: "neue_version", satz: `Deine Antwort galt einer früheren Fassung der Schicht ${w}. Bitte antworte auf die neue.`, aktion: "Neue Fassung ansehen", ziel, frist: s.beginnMs };
  }
  if (s.status === "offen" || s.status === "pendeln") {
    return { id: s.id, art: "offen", satz: `Bitte bestätige deine Schicht ${w}${s.baustelle ? ` · ${s.baustelle}` : ""} vor Beginn.`, aktion: "Schicht bestätigen", ziel, frist: s.beginnMs };
  }
  if (s.status === "bestaetigt" && s.uhrzeitAlt && s.uhrzeitNeu) {
    return { id: s.id, art: "uhrzeit", satz: `Uhrzeit deiner Schicht ${tagText(s.datum) ? `am ${tagText(s.datum)}` : "(Datum nicht gelesen)"} geändert: ${s.uhrzeitAlt} → ${s.uhrzeitNeu}. Deine Bestätigung bleibt gültig.`, aktion: "Schicht ansehen", ziel, frist: s.beginnMs };
  }
  return null;
}

/**
 * La vue du Mitarbeiter.
 * @param schichten  ses Schichten (liste blanche appliquée ici)
 * @param gelesen    la source des confirmations a-t-elle répondu ? (false → « noch nicht vollständig geprüft », jamais « nichts »)
 * @param online     navigator.onLine
 * @param lokal      une réponse attend dans la file du téléphone (ausstehendeSchreibungen)
 * @param standMs    l'heure de la dernière lecture réussie (gardée, datée, hors ligne — 10.7 « Chargement »)
 * @param jetztMs    maintenant (une Schicht déjà commencée n'est plus « à confirmer » par lui)
 * → { zustand: "bereit"|"nicht_gelesen", online, standMs, meldungen[], weitere, leer }
 */
export function maSicht({ schichten = [], gelesen = true, online = true, lokal = false, standMs = null, jetztMs = null } = {}) {
  const eigene = (Array.isArray(schichten) ? schichten : []).map(nurEigenes).filter(Boolean)
    .filter((s) => !(Number.isFinite(jetztMs) && Number.isFinite(s.beginnMs) && s.beginnMs <= jetztMs && s.status !== "geaendert"));
  const alle = eigene.map(meldungFuer).filter(Boolean)
    .sort((a, b) => (ART_RANG[a.art] - ART_RANG[b.art]) || ((a.frist ?? Infinity) - (b.frist ?? Infinity)) || (a.id < b.id ? -1 : 1));
  if (lokal) alle.unshift({ id: "lokal", art: "lokal", satz: "Deine letzte Antwort ist noch auf dem Telefon und wartet auf Senden. Sie zählt erst, wenn das Büro sie hat.", aktion: null, ziel: null, frist: null });
  const zustand = gelesen ? "bereit" : "nicht_gelesen";
  const meldungen = alle.slice(0, MAX_MELDUNGEN);
  return {
    zustand, online: online !== false, standMs: Number.isFinite(standMs) ? standMs : null,
    meldungen, weitere: Math.max(0, alle.length - meldungen.length),
    leer: zustand === "bereit" && alle.length === 0,
  };
}

export const MA_TEXTE = Object.freeze({
  titel: "Was sich für dich geändert hat",
  leer: "Keine Änderung für dich.",
  nichtGelesen: "Deine Schichten sind noch nicht vollständig geprüft.",
  erneut: "Erneut prüfen",
  offline: "Offline",
  weitere: (n) => `${n} weitere im Plan`,
  plan: "Plan öffnen",
});
