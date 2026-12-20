// ============================================================
//  TAGESBERICHT · M9 point 6 — les noms des comptes Büro pour la leitung (RPC tagesbericht_konten_namen, 20261126200000).
//
//  « Tagesberichte · Team » (Stamm, Kalender, Lesen, Cockpit, Vertretungsplan) tient ses noms de `namenAus` : la liste
//  des comptes de la maison (dispo_team_konten, qui ne rend PAS profiles.name), sinon un nom tiré de l'adresse.
//  Sous la clé tagesbericht:design seulement, l'écran lit EN PLUS profiles.name par cette RPC (leitung seule, 42501
//  sinon) : un nom rempli remplace celui d'aujourd'hui, pour les seules personnes que l'écran connaît déjà ; sans nom,
//  ou si la lecture échoue (42501, 42883 avant la pose, réseau), le nom d'aujourd'hui reste. Lecture seule.
//  Démo et banc sans serveur : aucune lecture (null), les noms d'aujourd'hui.
// ============================================================
import { demoAktiv } from "./repository.js";

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancKontenNamenClientSetzen(c) { bancClient = c || null; }

/** { profil_id: name } des comptes Büro actifs au nom rempli, ou null (démo, refus, panne). Ne lève jamais. */
export async function kontenNamenLesen() {
  try {
    if (!bancClient && demoAktiv()) return null;
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    const { data, error } = (await supabase.rpc("tagesbericht_konten_namen", {})) || {};
    if (error || !Array.isArray(data)) return null;
    const out = {};
    for (const x of data) {
      const name = x && typeof x.name === "string" ? x.name.trim() : "";
      if (x && typeof x.profil_id === "string" && x.profil_id && name) out[x.profil_id] = name;
    }
    return out;
  } catch { return null; }
}

/** Les noms de l'écran, profiles.name d'abord quand il est rempli ; sans noms lus : `namen` TEL QUEL (le même objet). */
export function namenMitProfil(namen, profilNamen) {
  if (!profilNamen || typeof profilNamen !== "object" || !namen || typeof namen !== "object") return namen;
  let neu = null;
  for (const id of Object.keys(namen)) {
    const n = profilNamen[id];
    if (typeof n === "string" && n.trim() && n.trim() !== namen[id]) { if (!neu) neu = { ...namen }; neu[id] = n.trim(); }
  }
  return neu || namen;
}
