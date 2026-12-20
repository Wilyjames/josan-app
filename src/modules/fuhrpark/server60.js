// ============================================================
//  M10 · LOT T4a (04.12.2026) — LE PALIER 60 JOURS (TÜV, permis) MENÉ PAR LE SERVEUR.
//  20261204200100 (fuhrpark_tuev60_ticken) et 20261204200110 (fuhrpark_fs60_ticken) posent le palier 60 quand leur clé
//  est AN ET que l'horloge des gardiens tourne (waechter_uhr.aktiv) : c'est EXACTEMENT la condition du serveur, donc
//  jamais deux porteurs, jamais aucun. FuhrparkWaechter / FuehrerscheinWaechter lisent ceci : sous cette condition ils
//  n'ENVOIENT plus le palier 60 (même id que le serveur) et le gardent dans leur soll (ils ne retirent pas ce que le
//  serveur pose ; ils le retirent quand le palier passe, comme hier). Clé AUS (état livré) : la question n'est même pas
//  posée — aucune lecture de l'horloge, le lot d'hier, octet pour octet.
//  Fiches : docs/schalter/fuhrpark-tuev-60-server-1204.md, docs/schalter/fuhrpark-fuehrerschein-60-server-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { waechterUhrLesen } from "../notifications/waechterUhr.js";

export const TUEV_60_SERVER_SCHALTER = "fuhrpark:tuev_60_server_1204";
export const FS_60_SERVER_SCHALTER = "fuhrpark:fuehrerschein_60_server_1204";

/** La clé seule (sans lire l'horloge) ; toute erreur = AUS. */
export function server60SchalterAn(schluessel) {
  try { return schalterAn(schluessel) === true; } catch { return false; }
}

/** Le serveur mène-t-il le palier 60 de cette famille ? La clé ET l'horloge des gardiens en marche. Clé AUS : faux,
 *  sans aucune lecture. Horloge illisible : faux (le navigateur garde le palier : jamais aucun porteur). */
export async function server60Fuehrt(schluessel) {
  if (!server60SchalterAn(schluessel)) return false;
  try { const s = await waechterUhrLesen(); return !!(s && s.aktiv === true); } catch { return false; }
}

/** Le lot sans les cloches du palier 60 (`ids60` : leurs ids), quand le serveur le mène ; sinon le MÊME lot. */
export async function lotOhne60(lot, ids60, schluessel) {
  if (!ids60 || !ids60.size || !server60SchalterAn(schluessel)) return lot;
  return (await server60Fuehrt(schluessel)) ? lot.filter((n) => !ids60.has(n.id)) : lot;
}
