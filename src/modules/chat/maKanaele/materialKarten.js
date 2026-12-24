// 23.12.2026 — P106 (repris de m4/t42-p106-1114) : le matériel à rendre, lu pour les cartes du fil Material seulement.
import { materialRepository } from "../../material/repository.js";
import { meinMaterialOhneUnterwegs } from "../../material/logic.js";
import { rueckgabeKartenAus } from "./todoKarten.js";

/** Les cartes « Jetzt zurückbringen » de CETTE personne ; un autre fil ne lit rien, une lecture tombée ne montre rien. */
export async function materialKartenLesen({ abteilung, name, id = null, repo = materialRepository }) {
  if (abteilung !== "material") return [];
  try {
    const u = await repo.uebersicht();
    const inventar = (u && u.inventar) || [], bewegungen = (u && u.bewegungen) || [];
    return rueckgabeKartenAus(meinMaterialOhneUnterwegs(inventar, bewegungen, name, id), bewegungen, name);
  } catch { return []; }
}
