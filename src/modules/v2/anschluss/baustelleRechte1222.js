// ============================================================
//  V2 · ANSCHLUSS · baustelleRechte1222.js (C2-KONZEPT-RECHTE P1, 22.12.2026) — §16.5 : la clé des droits par chantier POSÉS À LA
//  MAIN, et la mémoire du dernier droit lu.
//  Clé concept:v2_baustelle_rechte_1222 (AUS : ce fichier ne lit ni n'écrit rien ; baustelleSicht1220.js juge comme hier).
//  AN : « l'app n'enferme personne dehors ». Hier, une lecture en cours ou une panne réseau cachait TOUS les chantiers à TOUT LE
//  MONDE (fermé par défaut). Maintenant : le dernier droit lu pour CE compte sur cet appareil ; jamais lu → la règle d'aujourd'hui
//  (tout est visible). Un compte restreint garde donc sa restriction pendant une panne ; un compte libre reste libre.
//  Mémoire : un seul compte (empreinte, jamais le nom) et les noms des chantiers qu'il a le droit de voir.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { fnv64 } from "../kern/verdikt.js";

export const V2_BAUSTELLE_RECHTE = "concept:v2_baustelle_rechte_1222";
export const MERK_KEY = "josan:v2_baustelle_sicht_1222";
export const baustelleRechteAn = () => { try { return schalterAn(V2_BAUSTELLE_RECHTE) === true; } catch { return false; } };

const speicherDesGeraets = () => { try { return globalThis.localStorage || null; } catch { return null; } };

/** Garde le droit lu : `z` = { offen: true } ou une Map (chantiers visibles). */
export function rechtMerken(wer, z, speicher = speicherDesGeraets()) {
  if (!speicher || !z) return;
  try { speicher.setItem(MERK_KEY, JSON.stringify({ k: fnv64(wer), offen: z.offen === true, liste: z instanceof Map ? [...z.keys()] : [] })); } catch { /* mémoire pleine ou interdite : rien */ }
}

/** Le dernier droit lu pour ce compte, sinon `offen` (la règle d'aujourd'hui). */
export function rechtErinnern(wer, offen, speicher = speicherDesGeraets()) {
  try {
    const m = speicher ? JSON.parse(speicher.getItem(MERK_KEY) || "null") : null;
    if (m && m.k === fnv64(wer) && m.offen === false && Array.isArray(m.liste)) return new Map(m.liste.map((b) => [String(b), true]));
  } catch { /* illisible : comme jamais lu */ }
  return offen;
}

/** Une réponse du serveur qui dit vraiment quelque chose (sinon : panne, refus, forme inconnue). */
export const antwortGilt = (r) => !!r && !r.error && !!r.data && typeof r.data === "object" && typeof r.data.eingeschraenkt === "boolean";
