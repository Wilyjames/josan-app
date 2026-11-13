// AUDIT2-1113 A2-ma-03 — le Vorschuss encore à décider du MÊME homme, déposé le MÊME jour de Berlin (règle du formulaire du
// téléphone, décision 9). Fichier à part : la porte (repository.js) ne change d'aucune ligne. Pur.
import { berlinTag as berlinTagAntrag } from "../antraege/logic.js";
import { namensSchluessel } from "../../lib/format.js";
import { abwesenheitUnentschieden } from "./logic.js";

/** Le Vorschuss encore à décider du MÊME homme (nom normalisé, ou id de fiche quand les deux en portent),
 *  déposé le MÊME jour de Berlin que `neu` ; null sinon. Une date illisible ne refuse rien. Pur. */
export function offenerVorschussGleicherTag(liste, neu) {
  if (!neu || String(neu.typ || "").trim() !== "vorschuss") return null;
  const tag = berlinTagAntrag(neu.erstellt || neu.createdAt || new Date().toISOString());
  if (!tag) return null;
  const wer = namensSchluessel(neu.name || ""), maId = String(neu.maId || neu.mitarbeiterId || "").trim();
  if (!wer && !maId) return null;
  return (liste || []).find((x) => {
    if (!x || x.deletedAt || x.geloescht || x.id === neu.id) return false;
    if (String(x.typ || "").trim() !== "vorschuss" || !abwesenheitUnentschieden(x.status)) return false;
    const xId = String(x.maId || x.mitarbeiterId || "").trim();
    const gleich = maId && xId ? xId === maId : !!wer && namensSchluessel(x.name || "") === wer;
    return gleich && berlinTagAntrag(x.erstellt || x.createdAt || "") === tag;
  }) || null;
}
