// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — LE LECTEUR COMMUN DE L'AUTOPILOTE (client).
//  Ordre de la propriétaire : « tout laufe automatiquement, von allein, sauf la paie ».
//  Clé maîtresse : zwilling:autopilot_1214 (posée par AUTO). Clés de domaine : autopilot:<domaine>_1214.
//  autopilotAn(domaine) = maîtresse « an » ET domaine « an ». Toute autre valeur, carte absente, lecteur en panne → faux.
//  Le jumeau serveur est public.autopilot_an(text) / public.autopilot_tx(text) (migration 20261214120000).
//  La paie n'a PAS de domaine : elle reste humaine, aucune clé ne l'allume.
// ============================================================
import { schalterAn } from "../schalterKarte.js";   // le lecteur pur de la carte (posé par backendFlag.js dans l'app ; carte vide = tout AUS)
import { leserAn, domaeneStufe } from "../vernetzung/leser.js";   // VERNETZUNG V2 (17.12) : clé vernetzung:leser_1217 AUS → aucun effet

export const AUTOPILOT_SCHALTER = "zwilling:autopilot_1214";
export const AUTOPILOT_DOMAENEN = Object.freeze(["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"]);
export const autopilotDomaeneSchalter = (domaene) => `autopilot:${domaene}_1214`;

let leser = (k) => schalterAn(k);
/** Bancs seulement : remplace le lecteur de la carte (null = le vrai). */
export function autopilotLeserSetzen(f) { leser = typeof f === "function" ? f : (k) => schalterAn(k); }

function an(k) { try { return leser(k) === true; } catch { return false; } }

/** La clé maîtresse seule (le Netz et les Abläufe, l'autonomie du Zwilling, le Cockpit). */
export function autopilotMeisterAn() { return an(AUTOPILOT_SCHALTER); }

/** Maîtresse AN et domaine AN. Domaine inconnu (ou « lohn », « paie ») → faux, toujours. */
// fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-2, 21.12) : AN → la paie devient un domaine comme les autres (clé autopilot:lohn_1214). AUS : inchangé.
export const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";
export function autopilotAn(domaene) {
  if (domaene === "lohn" && an(OHNE_DECKEL_SCHLUESSEL)) return autopilotMeisterAn() && an(autopilotDomaeneSchalter("lohn"));
  if (!AUTOPILOT_DOMAENEN.includes(domaene)) return false;
  if (domaene === "netz") return autopilotMeisterAn();   // le Netz suit la maîtresse seule (AUTO)
  return autopilotMeisterAn() && an(autopilotDomaeneSchalter(domaene));
}

// ============================================================
//  AUTO-1214 (14.12, interface du lecteur unique, migration 20261214120400) — LE NIVEAU 1–5 D'UN DOMAINE (réglage
//  « Selbstständigkeit »). Règle : ≤ 2 propose · 3 prépare et attend un Ja · ≥ 4 agit seul (avec les délais de son geste).
//  Les niveaux viennent du serveur (autopilot_stufen_lesen) : une lecture au démarrage, autopilotStufenLaden(). Non lus,
//  clé AUS, domaine inconnu → null / faux : le comportement d'aujourd'hui.
// ============================================================
export const AUTOPILOT_REGEL = Object.freeze({ VORSCHLAG: 2, NACH_JA: 3, ALLEIN: 4 });
let stufen = null;
/** Bancs et scènes : pose les niveaux lus (null = non lus). */
export function autopilotStufenSetzen(s) { stufen = s && typeof s === "object" && !Array.isArray(s) ? { ...s } : null; }
/** Lit les niveaux au serveur (une fois au démarrage, ou après un « Ja »). Échec → null (comportement d'aujourd'hui). */
export async function autopilotStufenLaden(rpc = null) {
  try {
    const call = rpc || (async (n, a) => { const { supabase } = await import("../../supabase.js"); const { data, error } = await supabase.rpc(n, a); if (error) throw error; return data; });
    const d = await call("autopilot_stufen_lesen", {});
    autopilotStufenSetzen(d && typeof d === "object" && Object.keys(d).length ? d : null);
  } catch { autopilotStufenSetzen(null); }
  return stufen;
}
/** Le niveau 1–5 du domaine, ou null (clé AUS, domaine inconnu, niveaux non lus). */
export function autopilotStufe(domaene) {
  if (!autopilotAn(domaene) || !stufen) return null;
  if (leserAn()) return domaeneStufe(domaene, stufen);   // VERNETZUNG V2 : le lecteur unique (même valeur tant que V3 n'est pas posé)
  const n = stufen[domaene];
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}
/** 25.12.2026 (ordre du Chef) : la planification et les Ressourcen n'agissent seules que si quelqu'un l'a réglé EXPRÈS (le serveur le dit, 20261224020700) ; un 4 seulement hérité du global ne suffit pas. */
export const autopilotGewollt = (domaene) => !!stufen && Array.isArray(stufen.gewollt) && stufen.gewollt.includes(domaene);
/** Vrai si le domaine peut faire ce geste qui exige `noetig` (3 = préparer et attendre un Ja, 4 = agir seul). */
export function autopilotDarf(domaene, noetig = AUTOPILOT_REGEL.ALLEIN) {
  const n = autopilotStufe(domaene);
  return n != null && Number.isInteger(noetig) && noetig >= 1 && noetig <= 5 && n >= noetig;
}
/** DOK (14.12, AUTO-PLAN) : l'appel CENTRAL des niveaux, une fois la carte des clés arrivée (backendFlag.konfigSetzen l'appelle,
 *  sans ligne dans App.jsx). Clé maîtresse AUS (ou carte absente) : AUCUN appel, niveaux oubliés. Passage à AN : UNE lecture ;
 *  les rafraîchissements suivants de la carte (toutes les 5 min) ne relisent pas tant que la clé reste AN. Hors navigateur : rien. */
let karteAn = false;
export function autopilotKarteGekommen(karte, laden = autopilotStufenLaden) {
  const jetzt = !!karte && typeof karte === "object" && karte[AUTOPILOT_SCHALTER] === "an";
  if (!jetzt) { if (karteAn) autopilotStufenSetzen(null); karteAn = false; return null; }
  if (karteAn) return leserAn() && !(typeof window === "undefined" && laden === autopilotStufenLaden) ? laden() : null;   // VERNETZUNG V2 : clé AN → relue à chaque carte, fin de la lecture unique
  karteAn = true;
  if (typeof window === "undefined" && laden === autopilotStufenLaden) return null;
  return laden();
}
/** VERNETZUNG V2 (17.12) : relit les niveaux après un « Ja » ou un réglage. Clé vernetzung:leser_1217 AUS, clé maîtresse de
 *  l'autopilote AUS, ou hors navigateur sans lecteur fourni → rien (null). */
export function autopilotNachReglung(laden = autopilotStufenLaden) {
  if (!leserAn() || !karteAn) return null;
  if (typeof window === "undefined" && laden === autopilotStufenLaden) return null;
  return laden();
}
