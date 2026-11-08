// 08.11.2026 · lot kopfzeile-viewas : la garde de l'en-tête MA. En vue
// empruntée (nurLesen = viewAs), nicht_stoeren_lesen lirait le réglage du
// COMPTE CONNECTÉ (le Dispo), pas du MA regardé : aucune lecture, rien d'affiché.
import { nichtStoerenLesen } from "../notifications/nichtStoeren.js";

// Pure : sous nurLesen, `lesen` n'est jamais appelé.
export function kopfNichtStoerenLaden({ nurLesen = false, lesen = nichtStoerenLesen } = {}) {
  if (nurLesen) return Promise.resolve(null);
  return lesen();
}

export function kopfNichtStoerenSichtbar(ns, nurLesen = false) {
  return !nurLesen && !!(ns && ns.moeglich && ns.an);
}
