// ============================================================
//  M40-T6AB (04.12) — lot T6a-bis « une seule vérité pour les seuils de rappel » (décisions M10 63 et 99). Fichier NEUF.
//  Sous la clé `zwilling:signal_regler_1204` AN (celle de T6a, lue aussi par le serveur), le gardien du NAVIGATEUR lit les
//  MÊMES seuils réglés et la MÊME priorité que les gardiens serveur de 20261204201960 :
//    · les seuils sont lus par netz_signal_regler_waechter_tage() (20261204202210) DANS la lecture du parc
//      (fuhrparkRepository.uebersicht) : `fp.geladen` ne passe vrai qu'une fois les seuils connus, et FuhrparkWaechter.jsx
//      garde sa forme à l'octet (107 lignes, tableau de dépendances, montage) — les gardes k3-fuhrpark-mittel-09,
//      ba05-tagestakt, vorrat-ruhe ④ et fz02-fristen-glocken restent vertes ;
//    · tuevGlocke.js#tuevGlockeStufen et fuehrerscheinWaechter.js lisent les jours ici ; la priorité réglée et le texte
//      du palier 1 (décision 62) passent par `reglerLot` (une ligne d'envoi de FuhrparkWaechter, non épinglée).
//  La règle est celle du serveur, mot pour mot : palier « 60 » = ]2e seuil ; 1er seuil], « 30 » = ]3e ; 2e], « 7 » = 3e seuil
//  et moins (et l'échéance dépassée) ; le jour J du TÜV garde son palier 0 ; J et « abgelaufen » restent kritisch ; les
//  LIBELLÉS des paliers (60 / 30 / 7) restent dans les ids des cloches (idempotence avec le serveur) ; les textes des paliers
//  30 / 7 restent ceux d'hier ; le texte du palier 1 suit le 1er seuil s'il n'est pas 60.
//  Priorités : le serveur écrit info / wichtig / kritisch ; le navigateur garde ses mots d'hier (normal / hoch / kritisch),
//  même classe (lib/aktionen.js#prioKlasse) — sous les seuils et la priorité standard, le lot AN = le lot d'hier à l'octet.
//  AUS (clé absente ou toute valeur autre que « an ») : rien n'est lu, rien n'est appelé, les fonctions rendent ce qu'elles
//  rendaient (même objet). Lecture tombée sous AN : les standards d'hier (une cloche du TÜV ne se perd jamais) — dit au rapport.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js"; import { warnTage, warnBasisLeser } from "../../lib/warnFristen1225.js";

export const REGLER_SEUILS_SCHALTER = "zwilling:signal_regler_1204";
export const TUEV_SIGNAL = "fahrzeug_tuev_laeuft_ab";
export const FS_SIGNAL = "fuehrerschein_laeuft_ab";
const LABEL = [60, 30, 7];
const WORT = Object.freeze({ info: "normal", wichtig: "hoch", kritisch: "kritisch" });

/** Vrai seulement si `zwilling:signal_regler_1204` dit exactement « an » (la clé que lit netz_signal_regler_an()). */
export function reglerSeuilsAn() {
  try { return schalterAn(REGLER_SEUILS_SCHALTER) === true; } catch { return false; }
}

let stand = null;          // { [signal]: { tage: [a, b, c], prio: [p1, p2, p3] } | null } — null : standards d'hier
let bancClient = null;
warnBasisLeser((signal) => (stand && reglerSeuilsAn() && stand[signal] ? stand[signal].tage : null));   // REGLER-100 n° 1 : la base des écrans et de la cloche
/** Bancs : poser l'état lu (ou null) sans appel. */
export function _bancSeuilsSetzen(s) { stand = s ? pruefen(s) : null; }
/** Bancs : un client simulé pour la lecture. */
export function _bancSeuilsClientSetzen(c) { bancClient = c || null; }

const ganz = (x) => Number.isInteger(x) && x >= 1 && x <= 180;
function eins(x) {
  if (!x || typeof x !== "object" || !Array.isArray(x.tage) || !Array.isArray(x.prio)) return null;
  const [a, b, c] = x.tage;
  if (x.tage.length !== 3 || ![a, b, c].every(ganz) || !(a > b && b > c)) return null;
  if (x.prio.length !== 3 || !x.prio.every((p) => p in WORT)) return null;
  return { tage: [a, b, c], prio: [...x.prio] };
}
function pruefen(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;
  return { [TUEV_SIGNAL]: eins(d[TUEV_SIGNAL]), [FS_SIGNAL]: eins(d[FS_SIGNAL]) };
}

/** Lit les seuils réglés (clé AN seulement) ; ne jette jamais. AUS : aucun appel, état vidé. */
export async function seuilsLaden() {
  if (!reglerSeuilsAn()) { stand = null; return null; }
  let demo; try { demo = !!DEMO && !bancClient; } catch { demo = false; }
  if (demo) { stand = null; return null; }   // la démo : les standards (comme T6a : « nicht verfügbar in der Demo »)
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    const { data, error } = await supabase.rpc("netz_signal_regler_waechter_tage");
    stand = error ? null : pruefen(data);
  } catch { stand = null; }
  return stand;
}

/** La lecture du parc avec les seuils : AUS → la promesse reçue TELLE QUELLE ; AN → la même donnée, une fois les seuils lus. */
export function mitSeuils(lesen) {
  if (!reglerSeuilsAn()) return lesen;
  return Promise.all([lesen, seuilsLaden()]).then(([d]) => d);
}

/** Les réglages en vigueur d'un signal, ou null (clé AUS, rien lu, ou la règle d'hier). */
export function seuilsVon(signal) {
  if (!stand || !reglerSeuilsAn()) return null;
  const s = stand[signal];   // une Frist réglée (zwilling_frist) remplace son palier, comme au serveur (zwilling_frist_waechter_tage)
  return s ? { tage: warnTage(signal), prio: s.prio } : null;
}

/** Le libellé du palier atteint selon les seuils réglés (60 / 30 / 7), ou null (aucun palier). `tage` ≥ 0. */
export function labelNach(tage, tage3) {
  const [a, b, c] = tage3;
  if (tage <= c) return 7;
  if (tage <= b) return 30;
  if (tage <= a) return 60;
  return null;
}

/** La priorité réglée d'un palier (libellé 60 / 30 / 7) en mot du navigateur, ou null (standards). */
export function prioNach(signal, label) {
  const s = seuilsVon(signal);
  const i = LABEL.indexOf(Number(label));
  return s && i >= 0 ? WORT[s.prio[i]] : null;
}

/** Le texte du palier 1 (décision M10 62) : « in weniger als N Tagen » si le 1er seuil réglé n'est pas 60, sinon null. */
export function text60Nach(signal) {
  const s = seuilsVon(signal);
  return s && s.tage[0] !== 60 ? `in weniger als ${s.tage[0]} Tagen` : null;
}

/** Le lot du gardien TÜV, réglé : priorité du palier (60 / 30 / 7, hors J et abgelaufen) et texte du palier 60.
 *  Clé AUS ou standards : le MÊME tableau, intact. */
export function reglerLot(lot) {
  if (!seuilsVon(TUEV_SIGNAL) || !Array.isArray(lot)) return lot;
  const t60 = text60Nach(TUEV_SIGNAL);
  return lot.map((n) => {
    if (!n || typeof n.id !== "string" || typeof n.an !== "string" || !n.id.endsWith(":" + n.an)) return n;
    const label = n.id.slice(0, n.id.length - n.an.length - 1).split(":").pop();
    const p = prioNach(TUEV_SIGNAL, label);
    if (!p) return n;
    const text = label === "60" && t60 && typeof n.text === "string" ? n.text.replace("in weniger als 2 Monaten", t60) : n.text;
    return p === n.prioritaet && text === n.text ? n : { ...n, prioritaet: p, text };
  });
}
