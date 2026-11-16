// ============================================================
//  paie E3 (10.11.2026) — LE NUMÉRO D'UN CAS DE KLÄRUNG, DEMANDÉ AU SERVEUR,
//  AVEC REPLI SUR LE NUMÉRO DU CLIENT.
//
//  HIER : « K-AAAA-MM-NNN » naissait chez le client (`klaerung.js#naechsteNummer`,
//  le plus haut du mois + 1 dans SA copie de la liste). Deux appareils qui
//  ouvrent chacun un cas du même mois sur la même copie calculent le MÊME
//  numéro ; seul le gardien unique du domaine (la seconde écriture refusée)
//  empêchait le doublon.
//
//  ICI : la RPC `lohn_klaerung_nummer_vergeben(fall_id, monat)` (migration
//  20261110121000 — écrite, posée seulement sur ordre du propriétaire) rend un
//  numéro que personne d'autre ne recevra. Tant qu'elle ne répond pas
//  (migration pas posée, hors ligne, démonstration, compte sans droit, plus de
//  4 s), le cas garde le numéro du client — exactement le comportement d'hier.
//
//  LE NUMÉRO DU SERVEUR N'EST PRIS QUE S'IL EST SÛR POUR CETTE LISTE : la bonne
//  forme, le bon mois, pas déjà porté par un cas, et jamais SOUS le numéro que
//  le client aurait donné (la règle « après le plus haut » de la décision 26b
//  tient). Sinon : le numéro du client.
// ============================================================
import { DEMO, istGlobalDemo, istTeamModus } from "../../lib/storage.js";

const FORM = /^K-(\d{4}-\d{2})-(\d{3,})$/;
export const NUMMER_FRIST_MS = 4000;

/** Pure. `lokal` : le numéro que le client donnerait ; `vomServer` : la réponse
 *  de la RPC (ou null) ; `belegt` : les numéros déjà portés par les cas lus. */
export function nummerWaehlen(lokal, vomServer, belegt = []) {
  const l = FORM.exec(String(lokal || ""));
  const s = FORM.exec(String(vomServer || ""));
  if (!l || !s) return lokal;
  if (s[1] !== l[1]) return lokal;
  if (Number(s[2]) < Number(l[2])) return lokal;
  if ((belegt || []).includes(vomServer)) return lokal;
  return vomServer;
}

/** Le numéro du serveur pour CE cas (`fallId`) et ce mois, ou `null` — jamais
 *  une exception : un cas doit pouvoir naître sans réseau. */
export async function serverNummer(fallId, monat, fristMs = NUMMER_FRIST_MS) {
  if (DEMO || istGlobalDemo() || !istTeamModus()) return null;
  if (!fallId || !/^\d{4}-\d{2}$/.test(String(monat || ""))) return null;
  let uhr = null;
  try {
    const { supabase } = await import("../../supabase.js");
    if (!supabase) return null;
    const frist = new Promise((ok) => { uhr = setTimeout(() => ok({ data: null, error: { message: "frist" } }), fristMs); });
    const { data, error } = await Promise.race([supabase.rpc("lohn_klaerung_nummer_vergeben", { p_fall_id: String(fallId), p_monat: String(monat) }), frist]);
    // `42883` (fonction inconnue : migration pas posée) et tout autre refus : on ne sait pas.
    return !error && typeof data === "string" && FORM.test(data) ? data : null;
  } catch {
    return null;
  } finally {
    if (uhr) clearTimeout(uhr);
  }
}
