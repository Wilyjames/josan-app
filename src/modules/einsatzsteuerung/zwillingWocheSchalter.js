// SMART CH9 · 12.11.2026 — l'interrupteur read_from["smart.zwilling_woche"],
// seul dans son fichier : les hôtes le lisent sans charger le Zwilling.
import { readFromKarte } from "../../data/backendFlag.js";

export const ZWILLING_WOCHE_SCHALTER = "smart.zwilling_woche";

/** EIN seulement si la carte dit « an » ; illisible = AUS. */
export const zwillingWocheAn = () => {
  try { return (readFromKarte() || {})[ZWILLING_WOCHE_SCHALTER] === "an"; } catch { return false; }
};
