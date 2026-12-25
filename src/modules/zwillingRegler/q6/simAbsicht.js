// ============================================================
//  Z1 · Q6 ligne 87 (13.12.2026) — « Et si ? » depuis n'importe quel écran (concept l.177) : le renvoi de la bande vers le
//  simulateur COMMUN (Regler, onglet « Szenarien » : un scénario sur une copie, à côté de la situation réelle).
//  Clé zwilling:q6_konzept_1213. AUS : simulatorFuer d'hier (le simulateur du module seul), rien n'est noté.
//  L'intention (l'onglet à ouvrir) voyage par sessionStorage, une seule fois ; illisible : le Regler s'ouvre comme d'habitude.
// ============================================================
import { q6An } from "./schalter.js"; import { ablaeufeNeuAn, REGLER_TABS_NEU } from "../ablaeufeNeu/schalter.js";   // HF-TEXTE Abläufe neu (14.12) : les liens vers Übersicht / Selbstständigkeit (AUS : rien)

export const SIM_GEMEINSAM = Object.freeze({ view: "zwilling_regler", text: "Im Simulator öffnen", tab: "szenarien", gemeinsam: true });
const KEY = "zwilling:sim_absicht";

/** Le renvoi commun pour un écran qui n'a pas de simulateur propre (ni vue du Zwilling, ni écran de paie). */
export function gemeinsamerSimulator(m, view, ansichten) {
  if (!q6An() || !m || m.ohneBand || m.schutz === "lohn") return null;
  return Array.isArray(ansichten) && ansichten.includes(SIM_GEMEINSAM.view) && view !== SIM_GEMEINSAM.view ? SIM_GEMEINSAM : null;
}

/** Au clic : noter l'onglet à ouvrir. */
export function simAbsichtSetzen(sim) {
  if (!sim || !sim.tab) return;
  try { sessionStorage.setItem(KEY, sim.tab); } catch { /* sans stockage : le Regler s'ouvre sur son premier onglet */ }
}

/** Un onglet est-il demandé ? Regarde sans le prendre. */
export function simAbsichtDa() { try { return !!sessionStorage.getItem(KEY); } catch { return false; } }

/** À l'ouverture du Regler : l'onglet noté (une fois), sous la clé ; sinon {}. */
export function simAbsichtNehmen() {
  try { if (sessionStorage.getItem(KEY) === "einstellungen") { sessionStorage.removeItem(KEY); return { tabStart: "einstellungen" }; } } catch { return {}; }   // REGLER-100 n° 4 : « Alle Einstellungen des Zwillings » (Stammdaten)
  if (!q6An() && !ablaeufeNeuAn()) return {};
  try {
    const t = sessionStorage.getItem(KEY);
    if (t) sessionStorage.removeItem(KEY);
    return t === "szenarien" && q6An() ? { tabStart: "szenarien" } : ablaeufeNeuAn() && REGLER_TABS_NEU.includes(t) ? { tabStart: t } : {};
  } catch { return {}; }
}
