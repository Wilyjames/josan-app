// ZWILLING NEU — LA FEUILLE ET « ZURÜCK » (23.12.2026). À l'ouverture : UNE entrée d'historique, même adresse ; « Zurück » du téléphone ferme la feuille.
// Fermée par un bouton, l'entrée RESTE et devient « libre » : la reprendre (history.back) ferait relire l'adresse à l'app pendant une seconde et demie, et l'endroit
// ouvert aussitôt après REMPLACERAIT la liste — « Zurück » sautait la liste (vu au banc). Une entrée libre sert à la feuille suivante ; quand « Zurück » en sort, il passe d'un coup.
const NAME = "znBlatt"; let offen = null, frei = null, nr = 0, hoert = false;
const hier = () => (window.history.state && window.history.state[NAME]) || null, ort = () => window.location.href;
/** Un popstate de l'app elle-même (pushState puis dispatchEvent : lien, retour du Planspiel) n'est pas un « Zurück » : l'y prendre pour tel renvoyait à l'écran d'avant. */
function zurueck(ev) {
  if (offen) { if (hier() === offen.id && !frei) return;   // `frei` : on sort d'une feuille déjà fermée, posée sur celle-ci ; un seul « Zurück » suffit
    const o = offen; offen = o.vor; frei = hier() && !(offen && hier() === offen.id) ? { id: hier(), ort: ort() } : null; o.zu(); return; }
  if (frei && !hier() && ort() === frei.ort && !(ev && ev.isTrusted === false)) { frei = null; window.history.back(); return; }
  frei = hier() ? { id: hier(), ort: ort() } : null;
}
/** @param zu  ferme la feuille ; → la fonction à appeler quand elle a disparu */
export function blattAuf(zu) {
  if (typeof window === "undefined" || !window.history || !window.history.pushState) return () => {};
  if (!hoert) { hoert = true; window.addEventListener("popstate", zurueck); }
  const id = frei && hier() === frei.id ? frei.id : `zn${++nr}-${Date.now().toString(36)}`, ich = { id, zu, vor: offen }; frei = null;
  try { if (hier() !== id) window.history.pushState({ ...(window.history.state || {}), [NAME]: id }, ""); } catch { return () => {}; }
  offen = ich;
  return () => { if (offen !== ich) return; offen = ich.vor; frei = hier() === id ? { id, ort: ort() } : null; };
}
