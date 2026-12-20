// ============================================================
//  L7 · 30.11.2026 (C43) — L'ESCALADE PEUT PARTIR DU SERVEUR.
//  Sous read_from["koordination:eskalation_server_1130"] = "an", la Wächter-Uhr (aufgabe_eskalation_fuehren,
//  migration 20261130131000) pose et retire les cloches « aufgabe-eskal:* », avec les mêmes ids que
//  KoordinationWaechter : la sentinelle se tait alors, jamais deux émetteurs. AUS (défaut, toute autre
//  valeur, carte illisible) : rien ne change. Fiche docs/schalter/koordination-eskalation-server-1130.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ESKALATION_SERVER_SCHALTER = "koordination:eskalation_server_1130";
export function eskalationServerFuehrt() { try { return schalterAn(ESKALATION_SERVER_SCHALTER); } catch { return false; } }
