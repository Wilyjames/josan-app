import { FRAGEN } from "../../lib/assistent/faktenraum.js";

/** BA-07 F2 (11.11.2026) — l'exemple du champ. La première question permise,
 *  sauf `was_fehlt` (la Schicht du Mitarbeiter, Sakra-Mappe) pour un profil
 *  qui n'a pas de Schicht : vu au banc, le Statistiker lisait « Was fehlt für
 *  meine Schicht? ». Seule question permise → elle reste l'exemple. */
export function platzhalterFrageId(liste, drole) {
  const bekannt = (liste || []).filter((id) => FRAGEN[id]);
  const ohneSchicht = drole === "mitarbeiter" ? bekannt : bekannt.filter((id) => id !== "was_fehlt");
  return ohneSchicht[0] || bekannt[0] || null;
}
