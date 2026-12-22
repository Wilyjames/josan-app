// zwillingMa · la porte d'un geste, sortie de ZwillingMaAnsicht.jsx (PLAN 22.12, AU-4.2c) : la liste commune s'en sert sans tirer la vue.
import { adresseBauen, maAdresseBauen } from "../../lib/navigation/adresse.js";

/** Ouvre l'écran du geste : un onglet MA (/ma/<tab>) ou une vue du bureau ; la coque relit l'adresse (popstate) et juge. */
export function geheZu(ziel, fenster = typeof window !== "undefined" ? window : null) {
  if (!ziel || !fenster) return false;
  const pfad = ziel.tab ? maAdresseBauen(ziel.tab) : ziel.view ? adresseBauen({ view: ziel.view }) : null;
  if (!pfad) return false;
  try { fenster.history.pushState(fenster.history.state, "", pfad); } catch { /* la coque lit quand même */ }
  try { fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null })); } catch { return false; }
  return true;
}
