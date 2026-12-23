// JOSAN · source des questions MATERIAL (S1-FRAGEN) : la porte de l'écran Material. Lecture seule.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";

export const QUELLEN = {
  async material() {
    const { materialRepository } = await import("../../../material/repository.js");
    const d = await materialRepository.uebersicht();
    if (!d || !Array.isArray(d.inventar) || !Array.isArray(d.bewegungen) || leseFehlerFuer("state:material") || !frischGelesen("state:material")) return null;
    return { inventar: d.inventar, bewegungen: d.bewegungen, rueckgaben: d.rueckgaben || [], nichtErhalten: Array.isArray(d.nichtErhalten) ? d.nichtErhalten : null };
  },
};
