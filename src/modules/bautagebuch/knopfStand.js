// ============================================================
//  M3 · LOT L2 (30.11.2026, C13) — l'état de l'appareil pour UN jour de Schicht, lu par le bouton
//  Bautagebuch de Heute (components/BautagebuchKnopf.jsx). Pur, hors React : les deux magasins
//  locaux du repository (« abgelehnt », « ausstehend »), filtrés par compte comme ailleurs.
// ============================================================
import { abgelehnt, ausstehend, ortSchluessel } from "./repository.js";

/** « abgelehnt » (le serveur a refusé ce jour au rejeu), « wartet » (en attente de réseau) ou "". */
export function knopfStand(schicht) {
  if (!schicht || typeof schicht !== "object") return "";
  const k = ortSchluessel({ weekTag: schicht.weekTag, block: schicht.block, tag: schicht.tag });
  if (abgelehnt().some((x) => x && x.schluessel === k)) return "abgelehnt";
  if (ausstehend().some((x) => ortSchluessel(x) === k)) return "wartet";
  return "";
}
