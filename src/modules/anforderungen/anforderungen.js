// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 · T2-k — LA PORTE CLIENT DES ANFORDERUNGEN.
//  Le serveur (20261108203000_team_anforderungen.sql) porte tout : l'objet,
//  la Frist obligatoire, la réponse par destinataire, les relances, la
//  Fälligkeit « Für dich » recalculée à chaque lecture. Ce fichier n'ajoute
//  que les noms (Dispo / Mitarbeiter) et les appels RPC — aucune règle
//  recopiée côté client, aucun calcul d'échéance (le client ne devine rien).
//  Jamais en démo : sans session Supabase, l'appel échoue avec un message.
// ============================================================

/** Les 7 types de v13, dans l'ordre du menu « Anforderung an Mitarbeiter ».
 *  `dispo` = ce que lit la Disposition ; `ma` = ce que lit le Mitarbeiter
 *  (JAMAIS le mot « Aufgabe », v23) ; `fluss` = le flux existant relié. */
export const ANFORDERUNG_TYPEN = Object.freeze([
  Object.freeze({ typ: "schicht_bestaetigen", dispo: "Schicht bestätigen lassen", ma: "Schicht bestätigen", fluss: "bestaetigung" }),
  Object.freeze({ typ: "ln_anfordern", dispo: "Leistungsnachweis anfordern", ma: "Leistungsnachweis senden", fluss: "ln" }),
  Object.freeze({ typ: "tankbeleg_anfordern", dispo: "Tankbeleg anfordern", ma: "Tankbeleg senden", fluss: "kraftstoff" }),
  Object.freeze({ typ: "verfuegbarkeit_abfragen", dispo: "Verfügbarkeit abfragen", ma: "Verfügbarkeit angeben", fluss: "verfuegbarkeit" }),
  Object.freeze({ typ: "aushang_lesebestaetigung", dispo: "Aushang mit Lesebestätigung", ma: "Aushang lesen & bestätigen", fluss: "anschlaege" }),
  Object.freeze({ typ: "checkliste", dispo: "Baustellen-Checkliste", ma: "Baustellen-Checkliste", fluss: "checkliste" }),
  Object.freeze({ typ: "wochenplan_senden", dispo: "Wochenplan senden", ma: "Wochenplan ansehen", fluss: "bestaetigung" }),
]);

export const ANFORDERUNG_TYP = Object.freeze(Object.fromEntries(ANFORDERUNG_TYPEN.map((t) => [t.typ, t])));

/** Les trois groupes de « Für dich » (V12-4), dans l'ordre d'affichage — la
 *  clé `gruppe` vient du serveur (`faelligkeit.gruppe`). */
export const FUER_DICH_GRUPPEN = Object.freeze([
  Object.freeze({ gruppe: "dringend", label: "Dringend" }),
  Object.freeze({ gruppe: "heute_morgen", label: "Heute & morgen" }),
  Object.freeze({ gruppe: "spaeter", label: "Später" }),
]);

/** Regroupe la liste `offen` de team_fuer_dich_lesen par groupe serveur,
 *  dans l'ordre du serveur (par Frist). Rien n'est recalculé ici. */
export function fuerDichGruppiert(lesung) {
  const offen = Array.isArray(lesung && lesung.offen) ? lesung.offen : [];
  return FUER_DICH_GRUPPEN.map((g) => ({ ...g, punkte: offen.filter((x) => x && x.faelligkeit && x.faelligkeit.gruppe === g.gruppe) }));
}

/** Une nouvelle id d'Anforderung (idempotence : le même clic = la même id). */
export function neueAnforderungId(jetzt = Date.now(), zufall = Math.random) {
  return "anf-" + jetzt.toString(36) + "-" + Math.floor(zufall() * 36 ** 6).toString(36).padStart(6, "0");
}

import { geteiltLesen } from "../../data/leseGeteilt.js"; import { kommWelt } from "../../lib/demo/kommWelt.js";   // 08.11 KOMM-DESIGN-3 : monde « komm » (DEV seulement)
async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error, status } = await supabase.rpc(name, args);
  if (error) throw Object.assign(new Error(error.message || "Nicht gespeichert"), { code: error.code || undefined, status });   // 24.12 : une panne (503) ne se lit plus comme un refus
  return data;
}

export const anforderungenRepository = Object.freeze({
  /** Dispo : stellen. `an` = Profil-Ids ou « ma:<mitarbeiter_id> ». */
  stellen: ({ id, typ, frist, an, details = {} }) =>
    rpc("team_anforderung_stellen", { p_id: id, p_typ: typ, p_frist: frist, p_an: an, p_details: details }),
  /** Dispo : le panneau « Anforderungen » (toutes, Q11). */
  lesen: ({ mitZurueckgezogenen = false } = {}) => { const kw = kommWelt(); return kw ? Promise.resolve(kw.anforderungen) : rpc("team_anforderungen_lesen", { p_mit_zurueckgezogenen: mitZurueckgezogenen }); },
  /** Dispo : « Erinnern » (une) ou « Alle Überfälligen erinnern » (plusieurs). */
  erinnern: (ids) => rpc("team_anforderung_erinnern", { p_ids: Array.isArray(ids) ? ids : [ids] }),
  /** Dispo : retirer (l'auteur seul). */
  zurueckziehen: (id) => rpc("team_anforderung_zurueckziehen", { p_id: id }),
  /** Mitarbeiter : répondre ({ beleg, text, ja, punkte }). */
  antworten: (id, antwort) => rpc("team_anforderung_antworten", { p_id: id, p_antwort: antwort || {} }),
  /** Mitarbeiter : « Für dich » (offen / erledigt / ueberfaellig), échéances du serveur. */
  fuerDich: () => geteiltLesen(["team", "fuer-dich"], () => rpc("team_fuer_dich_lesen", {})),   // LOT M (11.11) : deux appels de la même vague (héros + liste de Team) = UNE requête ; rien n'est gardé après la réponse
});
