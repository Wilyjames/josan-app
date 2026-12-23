// ============================================================
//  AUTO-GELD (14.12.2026) · lot 2 — l'exécuteur des Vorschläge du domaine Geld.
//  Zuordnung Tankbeleg → Baustelle et archivage des semaines (Leistungszeitraum, Kosten-Zuordnung : retirés, DOK 14.12) :
//  le Vorschlag est calculé dans l'écran et s'écrit par la porte de l'écran (même droit, même mois clos, même Verlauf).
//  Sous les deux clés (autopilot:geld_1214 + zwilling:autopilot_1214) et pour un profil qui a le droit, l'écran le
//  fait seul à l'ouverture, au lieu d'attendre le clic. Le serveur RÉSERVE chaque unité (20261214160100) :
//  une seule fois, jamais deux navigateurs, jamais après qu'un humain a défait la décision.
//  Clés AUS, ou niveau du domaine geld < 4 (lecteur unique d'AUTO), ou lecteur absent : rien n'est appelé — l'app d'aujourd'hui.
//  La Zuordnung Tankbeleg ne passe plus par l'écran : elle est libérée à la Prüfung, dans belegAutoZuordnen (DOK, C).
// ============================================================
import { useEffect, useRef } from "react"; import { useAutomatikDarf } from "../../lib/automatikTor.js";
import { geldAutopilotDarf } from "./geldAutopilot1214.js";

export const GELD_AUTOPILOT_ARTEN = ["zuordnung_tankbeleg", "woche_archiviert"];
const MAX = 25;
/** Un exécuteur n'agit seul qu'au niveau ≥ 4 du domaine geld (AUTOPILOT_REGEL.ALLEIN, lecteur unique d'AUTO). */
const allein = () => geldAutopilotDarf(4);

async function standardRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Un passage : réserve au serveur, exécute par la porte de l'écran, marque fait. Rend le nombre d'unités faites. */
export async function geldAutopilotLauf({ art, kandidaten, ausfuehren, rpc = standardRpc, an = allein }) {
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
export function geldAutopilotTakt(zustand, { art, bereit, kandidaten, ausfuehren, fertig = null, an = allein, rpc = standardRpc }) {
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
export function useGeldAutopilot({ art, kandidaten, ausfuehren, bereit, an = allein, rpc = standardRpc, fertig = null }) {
  const automatik = useAutomatikDarf(); const zustand = useRef(null);
  const letzte = useRef({ kandidaten, ausfuehren, fertig, an, rpc });
  useEffect(() => { letzte.current = { kandidaten, ausfuehren, fertig, an, rpc }; });
  const schluessel = (kandidaten || []).map((k) => (k && k.ref) || "").filter(Boolean).join("|");
  useEffect(() => {
    if (!zustand.current) zustand.current = { versucht: new Set(), laeuft: false };
    const L = letzte.current;
    geldAutopilotTakt(zustand.current, { art, bereit: bereit && automatik, kandidaten: L.kandidaten, an: L.an, rpc: L.rpc,
      ausfuehren: (k) => letzte.current.ausfuehren(k), fertig: (n) => letzte.current.fertig && letzte.current.fertig(n) });
  }, [bereit, schluessel, art, automatik]);
}

/**
 *  C (DOK, 14.12) — à la fin de la Prüfung, belegAutoZuordnen vient d'écrire le Vorschlag de la Schicht-Baustelle
 *  (« la machine propose ») : au niveau ≥ 4, il est libéré tout de suite par la porte d'hier
 *  (lnManagementRepository.tankbelegZuordnungFreigeben : mois clos, trace — SANS sa cloche par Beleg), réservé au serveur ; la cloche est UNE par profil et par jour, groupée au serveur (geld_autopilot_erledigt → geld_autopilot_zuordnung_glocke). Sinon rien.
 */
export async function geldZuordnungAutopilot({ belegId, an = allein, rpc = standardRpc, freigeben = null }) {
  if (!belegId || !an()) return false;
  const n = await geldAutopilotLauf({ art: "zuordnung_tankbeleg", kandidaten: [{ ref: String(belegId) }], an, rpc,
    ausfuehren: async () => {
      if (freigeben) return freigeben({ belegId, akteur: "Geld-Autopilot (automatisch)", ohneGlocke: true });
      const { lnManagementRepository } = await import("../ln/managementRepository.js");
      return lnManagementRepository.tankbelegZuordnungFreigeben({ belegId, akteur: "Geld-Autopilot (automatisch)", ohneGlocke: true });
    } });
  return n > 0;
}
