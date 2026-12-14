// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — le dépôt : trois RPC (20261214100000). Le serveur est la garde
//  (55000 clé éteinte, 42501 droit, 22023 forme, PT409 conflit, 55006 figé). Aucun message technique brut ne
//  remonte à l'écran : chaque refus a son texte allemand.
// ============================================================
import { DEMO } from "../../lib/storage.js";

export const PROJEKT_DOKU_QK = ["projekte", "dokumentation-1214"];
const TEXTE = Object.freeze({
  "55000": "Die Projekt-Dokumentation ist noch nicht freigeschaltet.",
  "42501": "Dafür fehlt Ihnen das Recht.",
  "55006": "Diese Fassung ist unterschrieben und eingefroren. Für eine Korrektur: „Neu erstellen“.",
  PT409: "Die Dokumentation wurde inzwischen geändert. Bitte neu laden.",
  "22023": "Die Angaben sind unvollständig.",
});
export const DEMO_TEXT = "Die Projekt-Dokumentation ist in der Demo nicht verfügbar.";
export const OHNE_NETZ = "Keine Verbindung — bitte erneut versuchen.";
const ALLGEMEIN = "Nicht gespeichert — bitte erneut versuchen.";
// Les messages de nos RPC sont écrits pour l'écran (allemand, sans code) ; on les montre tels quels quand ils le sont.
const LESBAR = /^(Bereits unterschrieben|Die Fassung hat sich geändert|Noch nicht unterschrieben|Diese Zone ist bereits|Diese Fassung ist abgeschlossen|Ungültige Unterschrift|Unbekannte Unterschriftszone|Dokumentation nicht gefunden)/;

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancDokuClientSetzen(c) { bancClient = c || null; }

export class DokuFehler extends Error {
  constructor(text, code) { super(text); this.name = "DokuFehler"; this.code = code || null; }
}
export function fehlerText(error) {
  const code = error && error.code != null ? String(error.code) : "";
  const roh = error && typeof error.message === "string" ? error.message.trim() : "";
  if (LESBAR.test(roh)) return roh;
  if (TEXTE[code]) return TEXTE[code];
  if (/fetch|network|Failed to|NetworkError|Load failed/i.test(roh)) return OHNE_NETZ;
  return ALLGEMEIN;
}
async function rufen(fn, args) {
  if (DEMO && !bancClient) throw new DokuFehler(DEMO_TEXT, "demo");
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await supabase.rpc(fn, args);
  } catch (e) { throw new DokuFehler(fehlerText(e), e && e.code); }
  const { data, error } = res || {};
  if (error) throw new DokuFehler(fehlerText(error), error.code);
  return data;
}

export const projektDokuRepository = Object.freeze({
  /** Toutes les fassungen du projet (vivantes et ersetzt). */
  lesen: async (projektId) => { const d = await rufen("projekt_doku_lesen", { p_projekt: String(projektId) }); return Array.isArray(d) ? d : []; },
  /** « Speichern » (id = la vivante, ou null) ; « Neu erstellen » (ersetzt = la signée remplacée). */
  speichern: ({ projektId, baustelle, kw, inhalt, zonen, id = null, ersetzt = null, grund = null }) => rufen("projekt_doku_speichern", {
    p_projekt: String(projektId), p_baustelle: baustelle, p_kw: kw, p_inhalt: inhalt, p_zonen: zonen, p_id: id, p_ersetzt: ersetzt, p_grund: grund }),
  /** Une zone, par la personne qui a dessiné son trait. */
  unterschreiben: ({ id, zone, name, funktion, bild }) => rufen("projekt_doku_unterschreiben", { p_id: id, p_zone: zone, p_name: name, p_funktion: funktion, p_bild: bild }),
});

/** Le texte d'écran d'un échec : celui du dépôt (allemand, déjà traduit), sinon un texte général — jamais un message brut. */
export const fehlerFuerSchirm = (err, generisch = "Die Dokumentation konnte nicht geladen werden.") =>
  (err instanceof DokuFehler && err.message ? err.message : generisch);
