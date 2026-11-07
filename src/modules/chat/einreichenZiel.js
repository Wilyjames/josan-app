// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 — LA table de routage « Einreichen »
//  (MJ-D1, C.rel-dt 8d6a ; décision B : une seule source, celle de T2-b).
//
//  Partie ① de teamRechte.js (B.t2droits), mot pour mot, dans un fichier PUR
//  — aucun appel serveur — pour que l'écran T2-a (B.dispo) l'importe avant
//  que les migrations T2-b ne soient en prod. teamRechte.js la ré-exporte.
//
//  Routage v16 (TEAM-CHAT-ECARTS.md §6.7) : la demande part vers CETTE
//  Abteilung. Ids = CHAT_ABTEILUNGEN (logic.js:555) ou « disposition » (le
//  fil Disposition, D3). Urlaub/Krank → Verwaltung : elle REÇOIT ; la
//  décision reste ENTSCHEID_RECHT (D10). Miroir de
//  public.team_einreichen_ziel — banc t2b.
// ============================================================
import { CHAT_ABTEILUNGEN } from "./logic.js";

export const TEAM_DISPOSITION = "disposition";

export const EINREICHEN_ZIEL = Object.freeze({
  urlaub: "verwaltung",
  krank: "verwaltung",
  gespraech: "verwaltung",
  sonstiges: "verwaltung",
  vorschuss: "lohn",
  material: "material",
  problem: TEAM_DISPOSITION,
  schicht_tausch: TEAM_DISPOSITION,
  ln: "ln",
  tankbeleg: "kraftstoff",
});

/** L'Abteilung qui reçoit une demande « Einreichen », ou null (art inconnue). */
export function einreichenAbteilung(art) {
  const a = String(art || "").trim();
  return Object.prototype.hasOwnProperty.call(EINREICHEN_ZIEL, a) ? EINREICHEN_ZIEL[a] : null;
}

/** Libellé de l'Abteilung cible (celui des chats, même nom que CHAT_ABTEILUNGEN). */
export function einreichenAbteilungLabel(art) {
  const id = einreichenAbteilung(art);
  if (!id) return "";
  if (id === TEAM_DISPOSITION) return "Disposition";
  const a = CHAT_ABTEILUNGEN.find((x) => x.id === id);
  return a ? a.label : "";
}
