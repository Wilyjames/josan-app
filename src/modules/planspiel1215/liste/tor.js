// ============================================================
//  FENÊTRE P · H6 (clé planspiel:liste_1218) — le LÉGER : la clé et le bandeau de l'état de travail.
//  Pur, sans import : ListeTor (monté dans l'onglet Planspiel) n'emporte que ceci ; la liste et ses catalogues
//  (lesen/liste.js → lesen/innen/_innen.js, ≈ 2 Mo de JSON) ne se chargent qu'au premier clic sur « Liste ».
// ============================================================
export const LISTE_SCHALTER = "planspiel:liste_1218";
export const NICHT_GELESEN = "nicht gelesen";
export const SIMULATION_SATZ = "Simulation · keine Änderungen am Einsatzplan";
const txt = (v) => (v == null ? "" : String(v).trim());

/** La clé, lue par la fonction de l'hôte (schalterAn). Seul `true` allume. */
export function listeAn(an) {
  try { return typeof an === "function" && an(LISTE_SCHALTER) === true; } catch { return false; }
}

/** Le bandeau de l'état de travail : on regarde le réel, ou une simulation (« Was wäre », Probe, Spiel).
 *  modus "echt" | "simulation" | "probe" | "spiel" ; autre → « nicht gelesen » (jamais « Echt » par défaut). */
export function arbeitsStand({ modus = null, stand = null } = {}) {
  const m = txt(modus);
  if (m === "echt") return { art: "echt", zeichen: "●", wort: "Echt", satz: stand ? `Echte Daten · Stand ${txt(stand)}` : `Echte Daten · Stand: ${NICHT_GELESEN}` };
  if (m === "simulation" || m === "probe" || m === "spiel") {
    const was = { simulation: "Was wäre", probe: "Probe", spiel: "Spiel" }[m];
    return { art: "simulation", zeichen: "◐", wort: was, satz: SIMULATION_SATZ };
  }
  return { art: "nicht_gelesen", zeichen: "?", wort: "Arbeitsstand", satz: `Echt oder Simulation: ${NICHT_GELESEN}` };
}
