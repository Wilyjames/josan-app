// ============================================================
//  05.12.2026 · M12 lot 3 · D9 — la cible d'une cloche Mietmaterial.
//  Le serveur (20261205100940, clé fuhrpark:glocke_lot3_1205) envoie
//  {view: "material", matSeg: "miete"} ; App.jsx (oeffneZiel, l.4735, GO M3)
//  dépose la cible ici, MaterialModulKopf la prend et ouvre l'onglet Mietmaterial.
//  Clé AUS : rien n'est déposé (et le serveur n'envoie pas matSeg). Mémoire de
//  page seulement : rien n'est écrit, rien n'est lu ailleurs.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const MAT_ZIEL_SCHALTER = "fuhrpark:glocke_lot3_1205";
const SEGMENTE = new Set(["miete", "bestand"]);

export function matZielAn() { try { return schalterAn(MAT_ZIEL_SCHALTER) === true; } catch { return false; } }

let zielOffen = null;
const zielHoerer = new Set();
/** Dépose l'onglet visé (`ziel.matSeg`). Vrai si déposé. */
export function matZielMerken(z) {
  if (!z || typeof z !== "object" || !matZielAn()) return false;
  const seg = typeof z.matSeg === "string" ? z.matSeg : "";
  if (!SEGMENTE.has(seg)) return false;
  zielOffen = seg;
  for (const f of zielHoerer) { try { f(); } catch { /* un lecteur tombé n'arrête pas les autres */ } }
  return true;
}
/** Prend (et retire) l'onglet déposé, ou null. */
export function matZielNehmen() { const z = zielOffen; zielOffen = null; return z; }
/** Écoute les dépôts (Material déjà ouvert quand la cloche est cliquée). Rend le désabonnement. */
export function matZielHoeren(f) { zielHoerer.add(f); return () => zielHoerer.delete(f); }
