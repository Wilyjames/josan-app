// 09.11 · APRÈS-A (audit de parité, point 2) — onTeam(arg) des écrans MA (Tank, Material) ouvre LE fil du service dans Team.
// Avant : App.jsx onTeam={()=>setTab("chat")} ignorait l'argument ; « Chat Kraftstoff » / « Chat Material » ouvraient la liste.
// Pur : aucune lecture, aucune écriture. Un argument inconnu rend null (Team s'ouvre sur sa liste, comme avant).
import { CHAT_ABTEILUNGEN } from "../chat/logic.js";

const ALIAS = Object.freeze({ kraftstoff: "kraftstoff", kraft: "kraftstoff", tank: "kraftstoff", mat: "material", material: "material", lohn: "lohn" });

/** "kraftstoff" | "mat" | … → { id, label } de l'Abteilung, ou null. */
export function teamAbteilungZiel(arg) {
  const id = typeof arg === "string" ? ALIAS[arg] : null;
  const ab = id ? CHAT_ABTEILUNGEN.find((x) => x.id === id) : null;
  return ab ? { id: ab.id, label: ab.label } : null;
}

// 11.11 · M1.ba-01 (Vidéo V-18) — Heute → « Unterweisung lesen und bestätigen » / Aushang « Lesen » ouvrait la LISTE de
// Team : la personne cherchait elle-même le groupe ou le Brett. La cible de départ { gruppe: id } ouvre le sous-écran du
// groupe (le même que le tap sur sa ligne, unterSchirmZiel), { brett: true } celui du Schwarzes Brett. En vue empruntée
// (Nur-Ansicht) le groupe ne s'ouvre pas (team_gruppe_lesen répond pour auth.uid) : la liste, comme avant. Pur.
/** La cible de départ → { art, id } du sous-écran de B2, ou null. */
export function teamStartUnter(start, { nurLesen = false } = {}) {
  if (!start || typeof start !== "object") return null;
  if (start.gruppe) return nurLesen ? null : { art: "gruppe", id: String(start.gruppe) };
  if (start.brett) return { art: "brett", id: null };
  if (start.dispo) return { art: "dispo", id: null };   // MA-3 23.12 : « Antworten » / « Nachfragen » sous une demande ouvre le fil de la Disposition, plus la liste
  if (start.alle) return { art: "alle", id: null };   // 18.11 HF-GLOCKE-ZIEL : la cloche d'Alle ouvre le fil Alle
  return null;
}
