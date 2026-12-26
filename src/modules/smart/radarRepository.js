// ============================================================
//  SMART CH6 · 12.11.2026 — LE RADAR DEVIENT UNE DIMENSION VIVANTE
//  (PLAN-SMART-1112 §2 CH6 ; V5 §3 ligne 7, §15 réponse 2).
//
//  La dernière Audit-Probe de chaque chantier est rangée côté serveur
//  (`audit_probe_ablegen`, migration 20261112420200) quand elle se calcule
//  dans l'Akte ; la Lage de GF, Teamleiter, QM, LN-Management, Projektmanager
//  et Administrator — le droit réglable `sonder.smart_radar` — la relit (`audit_probe_lage`) et dit
//  « Radar : <score> %, <n> Lücken », ou « nicht gemessen ».
//
//  INTERRUPTEUR `read_from["smart.radar_lage"]` (AUS par défaut) : AUS →
//  aucun appel, aucune carte, la Lage au bit près comme hier.
//
//  Trois états, comme partout : `undefined` = rien à montrer (AUS, ou profil
//  hors des six) ; `null` = le serveur n'a pas répondu (« nicht gemessen ») ;
//  une liste = lu (vide : « noch keine Probe »).
// ============================================================
import { useEffect, useState } from "react";
import { readFromKarte } from "../../data/backendFlag.js";
import { rechtOderStandard, serverSagtNein } from "../../lib/rechteSpeicher.js"; import { kontoProfile } from "../../lib/lohnKontoProfile.js"; import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { queryClient } from "../../data/queryClient.js"; import { aufTabellen } from "../../data/tabellenRuf1226.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { berlinTag } from "../../lib/dates.js";

export const RADAR_SCHALTER = "smart.radar_lage";
/** Les six profils du plan CH6 : le STANDARD du droit réglable
 *  `sonder.smart_radar` (Rechte-Editor). Le serveur juge sur le droit
 *  (hat_recht) ; l'écran aussi, par la table lue, et ce standard tant
 *  qu'elle ne l'est pas. */
export const RADAR_RECHT = "sonder.smart_radar";
/** La clé d'antémémoire des probes rangées : l'écran « Audit-Probe » et le volet « Verbunden » lisent la même. */
export const RADAR_LAGE_QK = Object.freeze(["smart", "audit-probe-lage"]);
export const radarRecht = (drole) => rechtOderStandard(RADAR_RECHT, String(drole || ""), ["master", "chefin", "teamleiter", "qm", "lnb", "projektmanager"]);

export function radarAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[RADAR_SCHALTER] === "ein"; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Le verdict des six points, et lui seul : aucune ligne détaillée ne part. */
export function radarPunkte(probe) {
  const zeilen = probe && Array.isArray(probe.zeilen) ? probe.zeilen : [];
  return zeilen.map((z) => ({ punkt: String((z && z.punkt) || ""), gedeckt: z && typeof z.gedeckt === "boolean" ? z.gedeckt : null }));
}

/** Range la probe qui vient d'être calculée. AUS : ne fait rien (`undefined`).
 *  EIN : la réponse du serveur, ou `null` s'il a refusé (profil hors des six,
 *  réseau) — l'Akte n'en change pas, elle a déjà montré la probe. */
export async function radarAblegen(probe, { rpc = echtesRpc, karte = null, drole = (verlaufAkteur() || {}).drole || null } = {}) {
  if (!radarAn(karte)) return undefined;
  if (drole && serverSagtNein([RADAR_RECHT], kontoProfile(drole))) return undefined;   // C2-ROLLEN16 (23.12) : sans le droit (Einsatzleiter …) le serveur dit 403 à chaque Audit-Probe — la demande ne part plus
  const ziel = (probe && probe.ziel) || {};
  try {
    const r = await rpc("audit_probe_ablegen", {
      p_ziel_art: ziel.art || null, p_ziel_id: ziel.id || null,
      p_bezeichnung: ziel.bezeichnung || null, p_punkte: radarPunkte(probe),
    });
    queryClient.invalidateQueries({ queryKey: RADAR_LAGE_QK });   // l'écran « Audit-Probe » et « Verbunden » suivent sans recharger
    return r;
  } catch { return null; }
}

export async function radarLageLesen({ rpc = echtesRpc } = {}) {
  try { const r = await rpc("audit_probe_lage", {}); return Array.isArray(r) ? r : null; } catch { return null; }
}

/** Ce que la Lage dit, tiré des probes rangées. Le score d'ensemble est la
 *  part des points couverts sur tous les points examinés : un point non
 *  évalué compte comme une lacune, jamais comme un succès. */
export function radarZusammenfassung(liste) {
  if (liste === undefined) return undefined;
  if (!Array.isArray(liste)) return { gelesen: false };
  if (!liste.length) return { gelesen: true, gemessen: false };
  const n = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
  const gedeckt = liste.reduce((s, x) => s + n(x.gedeckt), 0);
  const gesamt = liste.reduce((s, x) => s + n(x.gesamt), 0);
  return {
    gelesen: true, gemessen: gesamt > 0,
    score: gesamt > 0 ? Math.round((100 * gedeckt) / gesamt) : null,
    luecken: liste.reduce((s, x) => s + n(x.luecken), 0), gedeckt, gesamt,
    baustellen: liste.length,
    schwaechste: [...liste].sort((a, b) => n(a.score) - n(b.score)).slice(0, 3),
  };
}

/** La plus faible Baustelle, pour la carte (smart:radar_1226) : quel dossier s'ouvre, et de quel jour est la mesure. AUS : null, la carte d'hier. */
export function radarZiel(x) {
  try { if (!x || schalterAn("smart:radar_1226") !== true) return null; } catch { return null; }
  return { akteVon: { id: String(x.ziel_id || ""), name: String(x.bezeichnung || "") }, am: berlinTag(x.gemessen_am) || "" };
}

/** La Lage d'un profil : `undefined` tant que rien n'est à montrer. Le
 *  lecteur est fixé au premier rendu (un banc l'injecte). */
export function useRadarLage(drole, { laden = radarLageLesen, karte = null } = {}) {
  const zeigen = radarRecht(drole) && radarAn(karte);
  const [liste, setListe] = useState(undefined);
  const [lesen] = useState(() => laden);
  useEffect(() => {
    if (!zeigen) return undefined;
    let lebt = true;
    const neu = (nochmal) => Promise.resolve(lesen()).then((r) => { if (lebt && (!nochmal || Array.isArray(r))) setListe(Array.isArray(r) ? r : null); }, () => { if (lebt && !nochmal) setListe(null); });
    neu(false);
    const ab = aufTabellen(/^audit_probe_ablage$/, () => { neu(true); });   // une probe faite ailleurs se voit ici tout de suite (echtzeit:tabellen_1226) ; une relecture manquée garde l'image d'avant
    return () => { lebt = false; ab(); };
  }, [zeigen, lesen]);
  return zeigen ? radarZusammenfassung(liste === undefined ? null : liste) : undefined;
}
