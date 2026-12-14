// ============================================================
//  AUTO-GELD (14.12.2026) · lot 2 — l'exécuteur des Vorschläge du domaine Geld.
//  Zuordnung Tankbeleg → Baustelle, Leistungszeitraum d'une Rechnung, Kosten-Zuordnung, archivage des semaines :
//  le Vorschlag est calculé dans l'écran et s'écrit par la porte de l'écran (même droit, même mois clos, même Verlauf).
//  Sous les deux clés (autopilot:geld_1214 + zwilling:autopilot_1214) et pour un profil qui a le droit, l'écran le
//  fait seul à l'ouverture, au lieu d'attendre le clic. Le serveur RÉSERVE chaque unité (20261214160100) :
//  une seule fois, jamais deux navigateurs, jamais après qu'un humain a défait la décision.
//  Clés AUS : rien n'est lu, rien n'est appelé — l'app d'aujourd'hui.
// ============================================================
import { useEffect, useRef } from "react";
import { geldAutopilotAn } from "./geldAutopilot1214.js";

export const GELD_AUTOPILOT_ARTEN = ["zuordnung_tankbeleg", "leistungszeitraum", "kosten_vorschlag", "woche_archiviert"];
const MAX = 25;

async function standardRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Un passage : réserve au serveur, exécute par la porte de l'écran, marque fait. Rend le nombre d'unités faites. */
export async function geldAutopilotLauf({ art, kandidaten, ausfuehren, rpc = standardRpc, an = geldAutopilotAn }) {
  if (!GELD_AUTOPILOT_ARTEN.includes(art) || !an()) return 0;
  const nachRef = new Map();
  for (const k of kandidaten || []) {
    const ref = k && typeof k.ref === "string" ? k.ref : "";
    if (ref && ref.length <= 420 && !nachRef.has(ref)) nachRef.set(ref, k);
    if (nachRef.size >= MAX) break;
  }
  if (!nachRef.size) return 0;
  let reserviert;
  try { reserviert = await rpc("geld_autopilot_vormerken", { p_art: art, p_refs: [...nachRef.keys()] }); }
  catch { return 0; }
  let n = 0;
  for (const ref of Array.isArray(reserviert) ? reserviert : []) {
    const k = nachRef.get(ref);
    if (!k) continue;
    try {
      await ausfuehren(k);
    } catch { continue; }   // la porte a refusé (mois clos, droit) : l'unité reste à la main, rejouable dans une heure
    try { if (await rpc("geld_autopilot_erledigt", { p_art: art, p_ref: ref })) n += 1; } catch { /* la trace manque, le geste est fait */ }
  }
  return n;
}

/**
 *  Un battement de l'écran (le corps de l'effet du hook, sans React) : `zustand` = { versucht: Set, laeuft: bool },
 *  propre à l'écran ouvert. Chaque ref n'est tentée qu'une fois ; un passage à la fois. Rend la promesse du passage, ou null.
 */
export function geldAutopilotTakt(zustand, { art, bereit, kandidaten, ausfuehren, fertig = null, an = geldAutopilotAn, rpc = standardRpc }) {
  if (!bereit || zustand.laeuft || !an()) return null;
  const liste = (kandidaten || []).filter((k) => k && k.ref && !zustand.versucht.has(k.ref)).slice(0, MAX);
  if (!liste.length) return null;
  for (const k of liste) zustand.versucht.add(k.ref);
  zustand.laeuft = true;
  return geldAutopilotLauf({ art, kandidaten: liste, ausfuehren, rpc, an })
    .then((n) => { if (n && fertig) fertig(n); return n; })
    .catch(() => 0)
    .finally(() => { zustand.laeuft = false; });
}

/**
 *  L'écran appelle ce hook avec ses Vorschläge du moment. `bereit` = l'écran a le droit et ses données sont lues.
 */
export function useGeldAutopilot({ art, kandidaten, ausfuehren, bereit, an = geldAutopilotAn, rpc = standardRpc, fertig = null }) {
  const zustand = useRef(null);
  const letzte = useRef({ kandidaten, ausfuehren, fertig, an, rpc });
  useEffect(() => { letzte.current = { kandidaten, ausfuehren, fertig, an, rpc }; });
  const schluessel = (kandidaten || []).map((k) => (k && k.ref) || "").filter(Boolean).join("|");
  useEffect(() => {
    if (!zustand.current) zustand.current = { versucht: new Set(), laeuft: false };
    const L = letzte.current;
    geldAutopilotTakt(zustand.current, { art, bereit, kandidaten: L.kandidaten, an: L.an, rpc: L.rpc,
      ausfuehren: (k) => letzte.current.ausfuehren(k), fertig: (n) => letzte.current.fertig && letzte.current.fertig(n) });
  }, [bereit, schluessel, art]);
}
