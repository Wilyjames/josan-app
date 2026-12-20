// ============================================================
//  V2 · ANSCHLUSS · zuordnungServer1220.js (compte 3, lot c3/v2-zuordnung-server-1220, ordre n°119, 20.12.2026)
//  « Zuordnung bestätigen » (concept 12.2, 16.5) GARDÉ CÔTÉ SERVEUR, sous la clé fix:v2_zuordnung_server_1220 (livrée AUS).
//  Stockage EXISTANT, aucune migration : la table public.v2_signal_marken (20261218170000 + 20261218595400 + 20261219681900),
//  déjà lue et écrite par la Leitung (RLS : hat_recht('ansicht.plan') ET profil porté par le compte ; l'heure est celle de la
//  base ; une marque ne recule jamais ; geaendert_von = le compte). Une confirmation = UNE ligne
//    dossier_id = "zuordnung-1220:<schluessel>" (empreinte fnv64 de sichtbarkeit.js, ni texte ni identifiant d'événement),
//    profil = le profil, gelesen_am = l'heure (posée par la base).
//  Aucun dossier réel ne porte ce préfixe : marken.js / l1.js / zyklus.js / kreislauf.js indexent par dossier et ne lisent ni
//  « gelesen » de ces lignes (getanAusMarken ne retient que ausgefuehrt / ergebnisGeprueft).
//  Clé AUS : rien n'est lu, rien n'est écrit, l'état reste vide (le geste local d'hier, à l'octet).
//  Clé AN : le serveur passe d'abord ; s'il manque (table absente, droit refusé, réseau), localStorage sert de repli.
//  Fiche : docs/schalter/fix-v2-zuordnung-server-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { appSupabase } from "../kern/appTor.js";

export const V2_ZUORDNUNG_SERVER = "fix:v2_zuordnung_server_1220";
export const zuordnungServerAn = () => { try { return schalterAn(V2_ZUORDNUNG_SERVER) === true; } catch { return false; } };
export const ZUORDNUNG_PRAEFIX = "zuordnung-1220:";

const txt = (v) => (v == null ? "" : String(v)).trim();
let STAND = Object.freeze({});
const GELADEN = new Set();
let TOR = null;
const HOERER = new Set();
const melden = () => HOERER.forEach((f) => { try { f(); } catch { /* un abonné ne casse pas les autres */ } });

export const zuordnungServerStand = () => STAND;
export function zuordnungServerAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }

/** La porte : { lesen(profil) → lignes, schreiben(zeile) }. Injectée par les bancs ; sinon celle de la base (kern/appTor.js). */
export function zuordnungTorSetzen(t) { TOR = t && typeof t.lesen === "function" && typeof t.schreiben === "function" ? t : null; }
function tor() {
  if (TOR) return TOR;
  const sb = appSupabase();
  if (!sb) return null;
  return {
    lesen: async (profil) => { const { data, error } = await sb.from("v2_signal_marken").select("dossier_id,profil,gelesen_am").eq("profil", profil).like("dossier_id", `${ZUORDNUNG_PRAEFIX}%`); if (error) throw error; return data || []; },
    schreiben: async (zeile) => { const { error } = await sb.from("v2_signal_marken").upsert(zeile, { onConflict: "dossier_id,profil" }); if (error) throw error; return true; },
  };
}

/** Les lignes lues → { "<profil>|<schluessel>": ISO }. Une ligne hors préfixe, sans profil ou sans heure est ignorée. */
export function zuordnungAusZeilen(zeilen = []) {
  const out = {};
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const d = txt(z && z.dossier_id), p = txt(z && z.profil), am = txt(z && z.gelesen_am);
    if (!d.startsWith(ZUORDNUNG_PRAEFIX) || !p || !am) continue;
    const s = d.slice(ZUORDNUNG_PRAEFIX.length);
    if (s) out[`${p}|${s}`] = am;
  }
  return out;
}

/** Lit les confirmations d'un profil (une fois). Clé AUS, sans porte ou sans profil : rien (false). Une erreur : repli local. */
export async function zuordnungServerLaden(profil, { an = zuordnungServerAn, neu = false } = {}) {
  const p = txt(profil);
  if (!an() || !p || (GELADEN.has(p) && !neu)) return false;
  const t = tor();
  if (!t) return false;
  GELADEN.add(p);
  try {
    const zeilen = await t.lesen(p);
    if (!Array.isArray(zeilen)) return false;
    STAND = Object.freeze({ ...Object.fromEntries(Object.entries(STAND).filter(([k]) => !k.startsWith(`${p}|`))), ...zuordnungAusZeilen(zeilen) });
    melden();
    return true;
  } catch { GELADEN.delete(p); return false; }
}

/** Écrit UNE confirmation au serveur. → { ok, grund? }. Clé AUS : rien (ok false, grund « aus »). */
export async function zuordnungServerSchreiben(profil, schluessel, jetztIso, { an = zuordnungServerAn } = {}) {
  const p = txt(profil), s = txt(schluessel);
  if (!an()) return { ok: false, grund: "aus" };
  if (!p || !s || !txt(jetztIso)) return { ok: false, grund: "unbekannt" };
  if (STAND[`${p}|${s}`]) return { ok: true, schon: true };
  const t = tor();
  if (!t) return { ok: false, grund: "keine Verbindung" };
  try { await t.schreiben({ dossier_id: `${ZUORDNUNG_PRAEFIX}${s}`, profil: p, gelesen_am: jetztIso, version: 0 }); }
  catch (e) { return { ok: false, grund: String((e && e.message) || e) }; }
  STAND = Object.freeze({ ...STAND, [`${p}|${s}`]: jetztIso });
  melden();
  return { ok: true };
}

/** Bancs seulement. */
export function _zuordnungServerLeeren() { STAND = Object.freeze({}); GELADEN.clear(); TOR = null; melden(); }
