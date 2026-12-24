// ZWILLING NACH PLANSPIEL 1223 · Z3 — LA PORTE de la page « Entscheidungen » (vue « entscheidungen » de GfCockpit.jsx).
// Clé AUS : le cockpit d'aujourd'hui, inchangé. AN : les décisions du Planspiel, sans attendre les chiffres du cockpit ; la file d'avant reste à sa place, en haut (ordre du Chef, 24.12.).
// L'accès ne change pas : l'app n'ouvre cette vue qu'aux profils qui l'ont aujourd'hui (lib/roles.js).
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { zwillingNeuAn } from "../kern/schalter.js";

export const EntscheidungenNeu = faul(() => import("./Anschluss.jsx"));
 
export const entscheidungenNeuAn = (view, an = zwillingNeuAn) => view === "entscheidungen" && an() === true;
