// JOSAN · source des questions FAHRGEMEINSCHAFT (S1-FRAGEN) : les trois listes de l'écran (Fahrgemeinschaften, von Hand eingetragene Fahrten, Regeln). Lecture seule.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";

export const QUELLEN = {
  async fahrtListe() {
    const R = await import("../../../fahrgemeinschaft/repository.js");
    const [gemeinschaften, hand, regeln] = await Promise.all([R.fahrgemeinschaftenRepository.liste(), R.fahrgemeinschaftRepository.liste(), R.fgRegelnRepository.lesen()]);
    if (!Array.isArray(gemeinschaften) || !Array.isArray(hand) || leseFehlerFuer(R.FAHRGN_KEY) || !frischGelesen(R.FAHRGN_KEY)) return null;
    return { gemeinschaften, hand, regeln };
  },
};
