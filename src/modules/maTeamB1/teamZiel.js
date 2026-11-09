// 09.11 · APRÈS-A (audit de parité, point 2) — onTeam(arg) des écrans MA (Tank, Material) ouvre LE fil du service dans Team.
// Avant : App.jsx onTeam={()=>setTab("chat")} ignorait l'argument ; « Chat Kraftstoff » / « Chat Material » ouvraient la liste.
// Pur : aucune lecture, aucune écriture. Un argument inconnu rend null (Team s'ouvre sur sa liste, comme avant).
import { CHAT_ABTEILUNGEN } from "../chat/logic.js";

const ALIAS = Object.freeze({ kraftstoff: "kraftstoff", kraft: "kraftstoff", tank: "kraftstoff", mat: "material", material: "material" });

/** "kraftstoff" | "mat" | … → { id, label } de l'Abteilung, ou null. */
export function teamAbteilungZiel(arg) {
  const id = typeof arg === "string" ? ALIAS[arg] : null;
  const ab = id ? CHAT_ABTEILUNGEN.find((x) => x.id === id) : null;
  return ab ? { id: ab.id, label: ab.label } : null;
}
