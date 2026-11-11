// ============================================================
//  11.11.2026 · P067-3 / P057-1 — le chiffre de la pastille Team › Postfach, hors de Team.
//  « Jetzt erledigen » disait « Alle Nachrichten gelesen » alors que Team › Postfach portait
//  « 1 ungelesen » : l'hôte (App.jsx) ne lisait que l'ancien `state:msgs`. Il ajoute désormais
//  ce chiffre-ci, qui est CELUI de KommTeam (zahl.post) : même requête (useAbteilungPosteingang,
//  même clé de cache), même drole, même id de lecture (dispoIch, sinon le compte), même règle.
// ============================================================
import { useAbteilungPosteingang } from "../../chat/hooks.js";

// Un fil compte s'il n'est pas archivé et porte au moins un message non lu (la règle de KommTeam).
export function postfachUngelesen(faeden) {
  return (Array.isArray(faeden) ? faeden : []).filter((f) => f && !f.archiviert && Number(f.ungelesen) > 0).length;
}

// usePostfachUngelesen(drole, lesId) — lesId = (dispoIch && dispoIch.id) || compte.id, comme KommTeam.
export function usePostfachUngelesen(drole, lesId) {
  return postfachUngelesen(useAbteilungPosteingang(drole, lesId || null));
}
