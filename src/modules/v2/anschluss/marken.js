// ============================================================
//  V2 · ANSCHLUSS · marken.js (plan 1217, V2-RACCORD R4) — LES QUATRE MARQUES DES SIGNAUX V2 (concept 12.3 règle 3).
//  « Gelesen », « Übernommen », « Ausgeführt », « Ergebnis geprüft » : quatre états distincts, par dossier et par PROFIL
//  (un signal V2 s'adresse à un profil, jamais à une personne). Gardés par la table public.v2_signal_marken
//  (migration 20261218170000 : droits « plan » + profil porté par le compte ; une marque ne recule jamais).
//  Ce module ne lit ni n'écrit rien lui-même : la porte (`tor` : { lesen(profil), schreiben(zeile) }) est INJECTÉE par
//  l'écran (SignalMarken.jsx), qui charge le client de la base à la demande. Ici : l'état en mémoire, la forme lue par le
//  moteur (benachrichtigung.js `signaleBilden` : { "dossierId|profil": { gelesen, uebernommen, ausgefuehrt,
//  ergebnisGeprueft } }), et la règle « vers l'avant seulement » côté client aussi.
//  Clé concept:v2_signal_zustaende_1218 AUS : rien n'est lu, rien n'est écrit, l'état reste vide (signaux « neu », à l'octet).
//  PUR : aucune horloge (l'heure est passée), aucun import hors de la V2.
// ============================================================
import { v2SignalZustaendeAn } from "./schalter.js";

/** Les quatre gestes, dans l'ordre, avec leur colonne et leur mot. */
export const MARKEN = Object.freeze([
  Object.freeze({ art: "gelesen", spalte: "gelesen_am", wort: "Gelesen" }),
  Object.freeze({ art: "uebernommen", spalte: "uebernommen_am", wort: "Übernommen" }),
  Object.freeze({ art: "ausgefuehrt", spalte: "ausgefuehrt_am", wort: "Ausgeführt" }),
  Object.freeze({ art: "ergebnisGeprueft", spalte: "ergebnis_geprueft_am", wort: "Ergebnis geprüft" }),
]);
/** Le mot d'un état du moteur (ZUSTAENDE de benachrichtigung.js). */
export const ZUSTAND_WORT = Object.freeze({ neu: "neu", gelesen: "gelesen", uebernommen: "übernommen", ausgefuehrt: "ausgeführt", ergebnis_geprueft: "Ergebnis geprüft" });

const txt = (v) => (v == null ? "" : String(v)).trim();
let STAND = Object.freeze({});
let TOR = null;
const HOERER = new Set();
const LAGE = new Map();   // JUMEAU-2 24.12 : profil → "gelesen" | "fehler"
const melden = () => HOERER.forEach((f) => { try { f(); } catch { /* un abonné ne casse pas les autres */ } });

/** Les lignes de la table → la forme du moteur. Une ligne sans dossier ou sans profil est ignorée. */
export function markenAusZeilen(zeilen = []) {
  const out = {};
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const d = txt(z && z.dossier_id), p = txt(z && z.profil);
    if (!d || !p) continue;
    out[`${d}|${p}`] = Object.freeze(Object.fromEntries(MARKEN.map((m) => [m.art, !!z[m.spalte]])));
  }
  return Object.freeze(out);
}

export const markenStand = () => STAND;
export function markenAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
/** La porte de la base (posée par l'écran). */
export function markenTorSetzen(t) { TOR = t && typeof t.lesen === "function" && typeof t.schreiben === "function" ? t : null; }
export const markenTorDa = () => !!TOR;

/** Lit les marques d'un profil. Clé AUS, sans porte ou sans profil : rien (false). Une erreur laisse l'état tel quel. */
export async function markenLaden(profil, { an = v2SignalZustaendeAn } = {}) {
  const p = txt(profil);
  if (!an() || !TOR || !p) return false;
  // JUMEAU-2 24.12 : une lecture tombée est refaite une fois toute seule ; l'état de la lecture est gardé par profil (markenLage)
  for (const versuch of [1, 2]) {
    try {
      const zeilen = await TOR.lesen(p);
      if (Array.isArray(zeilen)) {
        const neu = { ...Object.fromEntries(Object.entries(STAND).filter(([k]) => !k.endsWith(`|${p}`))), ...markenAusZeilen(zeilen) };
        STAND = Object.freeze(neu); LAGE.set(p, "gelesen");
        melden();
        return true;
      }
    } catch { /* deuxième essai */ }
    if (versuch === 2) { LAGE.set(p, "fehler"); melden(); }
  }
  return false;
}
/** JUMEAU-2 24.12 — où en est la lecture des marques d'un profil : « gelesen » (lu, même vide), « fehler » (deux essais tombés), « laedt » (pas encore lu). */
export const markenLage = (profil) => LAGE.get(txt(profil)) || "laedt";

/**
 * Pose UNE marque (« vers l'avant » : une marque posée ne se retire pas ; la base le garantit aussi).
 * @returns { ok, grund? }
 */
export async function markeSetzen(dossierId, profil, art, { an = v2SignalZustaendeAn, jetztIso, version = 0 } = {}) {
  const d = txt(dossierId), p = txt(profil);
  const m = MARKEN.find((x) => x.art === art);
  if (!an()) return { ok: false, grund: "aus" };
  if (!TOR) return { ok: false, grund: "Signale nicht gelesen" };
  if (!d || !p || !m) return { ok: false, grund: "unbekannt" };
  if (!txt(jetztIso)) return { ok: false, grund: "keine Uhrzeit" };
  const alt = STAND[`${d}|${p}`];
  if (alt && alt[m.art]) return { ok: true, schon: true };
  try {
    await TOR.schreiben({ dossier_id: d, profil: p, [m.spalte]: jetztIso, version: Number.isInteger(version) && version >= 0 ? version : 0 });
  } catch (e) {
    return { ok: false, grund: String((e && e.message) || e) };
  }
  STAND = Object.freeze({ ...STAND, [`${d}|${p}`]: Object.freeze({ ...(alt || Object.fromEntries(MARKEN.map((x) => [x.art, false]))), [m.art]: true }) });
  melden();
  return { ok: true };
}

/** Bancs seulement. */
export function _markenLeeren() { STAND = Object.freeze({}); TOR = null; LAGE.clear(); melden(); }
