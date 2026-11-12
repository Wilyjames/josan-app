// 09.11.2026 · KOMM-12 — le propriétaire : « ceux qui sont planifiés, on doit pouvoir cliquer sur leur nom et ça mène à un chat dans Team ».
// Pur : du Plan (feuille d'une Schicht) au fil PRIVÉ dans Team. La Schicht porte l'id du fil Baustelle (baustelleKonvId, comme
// les lignes « bau » de Team) : TeamMaB1.oeffneDirekt la passe telle quelle à chatRepository.direktOeffnen (même chemin serveur).
import { baustelleKonvId } from "../chat/logic.js";

/** (week, einsatz, partnerName) → { direkt: { partner, schicht } } pour startAbteilung de TeamMaB1, ou null. */
export function planChatZiel(week, e, partner) {
  const p = String(partner || "").trim();
  if (!week || !week.tag || !e || e.block == null || !p) return null;
  return { direkt: { partner: p, schicht: { id: baustelleKonvId(week.tag, e.block), baustelle: e.baustelle || "", weekTag: week.tag, block: e.block } } };
}
