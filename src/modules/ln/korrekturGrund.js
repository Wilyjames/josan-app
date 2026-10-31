// ============================================================
//  30.10.2026 · COCKPIT-TEST K10.14s — le motif d'une demande de correction,
//  CHOISI par le manager (voir components/KorrekturGrundFeld.jsx).
// ============================================================
import { ABLEHNUNG_GRUENDE, grundLabel } from "./management.js";

/** Le texte envoyé à la porte, ou `null` tant qu'il manque quelque chose :
 *  aucun motif choisi, un motif inconnu, ou « Sonstiges » sans note. */
export function korrekturGrundText(grundId, notiz) {
  const id = String(grundId || "").trim();
  const n = String(notiz || "").trim();
  if (!id || !ABLEHNUNG_GRUENDE.some((g) => g.id === id)) return null;
  if (id === "sonstiges" && !n) return null;
  return n ? `${grundLabel(id)} — ${n}` : grundLabel(id);
}
