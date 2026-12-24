// ============================================================
//  L7 · 30.11.2026 (C43) — L'ESCALADE PEUT PARTIR DU SERVEUR.
//  Sous read_from["koordination:eskalation_server_1130"] = "an", la Wächter-Uhr (aufgabe_eskalation_fuehren,
//  migration 20261130131000) pose et retire les cloches « aufgabe-eskal:* », avec les mêmes ids que
//  KoordinationWaechter : la sentinelle se tait alors, jamais deux émetteurs. AUS (défaut, toute autre
//  valeur, carte illisible) : rien ne change. Fiche docs/schalter/koordination-eskalation-server-1130.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { waechterUhrLesen } from "../notifications/waechterUhr.js";

export const ESKALATION_SERVER_SCHALTER = "koordination:eskalation_server_1130";
export function eskalationServerFuehrt() { try { return schalterAn(ESKALATION_SERVER_SCHALTER); } catch { return false; } }

/** JUMEAU-2 (24.12.2026) : le serveur mène-t-il VRAIMENT ? La clé ET l'horloge des gardiens en marche : waechter_uhr_ticken
 *  rend « aus » avant d'appeler aufgabe_eskalation_fuehren quand `aktiv` est faux. Sur la clé seule, la sentinelle se
 *  taisait alors que personne ne posait l'escalade. Horloge arrêtée ou illisible : faux, la sentinelle garde la famille
 *  (mêmes ids que le serveur : jamais deux cloches). */
export async function eskalationServerFuehrtEcht(lesen = waechterUhrLesen) {
  if (!eskalationServerFuehrt()) return false;
  try { const s = await lesen(); return !!(s && s.aktiv === true); } catch { return false; }
}
