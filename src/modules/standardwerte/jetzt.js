// C2-EINSTELLEN W8 — ce qui vaut maintenant, sans réseau ni React : les moteurs (material/logic.js, statistik/sammler.js, la page du Planspiel) ne lisent que ceci.
// repository.js y dépose les valeurs de la Leitung et `laden`. Sans lui : les valeurs de l'app.
import { standardAn, standardSatz } from "./katalog.js";

export const halter = { satz: standardSatz(null), laden: null };
/** null = clé éteinte. */
export function standardJetzt() { if (!standardAn()) return null; if (halter.laden) halter.laden(); return halter.satz; }
