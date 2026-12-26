// Z1, 25.12.2026 (COORD : « une faute dans une Tafel ne doit plus jamais rendre Wily muet ») — DAS NETZ UNTER DEN LESERN.
// Bricht ein Leser an einem Satz oder an einem Namen aus den Daten, liest der nächste weiter. Der Bruch wird nicht verschwiegen : er steht einmal je Leser und Sitzung im Fehlerjournal, ohne den Satz und ohne Namen.
const GEMELDET = new Set(), BRUECHE = [];
export function gebrochen(leser, e) {
  BRUECHE.push({ leser, text: String((e && e.message) || e) }); if (BRUECHE.length > 50) BRUECHE.shift(); if (GEMELDET.has(leser)) return; GEMELDET.add(leser);
  console.warn(`[wily] der Leser « ${leser} » bricht ab :`, e);
  if (typeof window !== "undefined") import("../diagnose/errorLog.js").then((m) => m.grenzeMelden(new Error(`Wily: Leser ${leser}: ${(e && e.name) || "Fehler"}`), "Wily-Leser")).catch(() => {});   // nur Leser und Art : die Meldung selbst kann einen Namen tragen
}
/** Für die Prüfstände : was gebrochen ist, seit dem letzten Leeren. */
export const brueche = () => [...BRUECHE]; export const bruecheLeeren = () => { BRUECHE.length = 0; GEMELDET.clear(); };
/** f, aber ein Bruch gibt `sonst` (oder sonst(...argumente)). */
export const fest = (name, f, sonst = null) => (...a) => { try { return f(...a); } catch (e) { gebrochen(name, e); return typeof sonst === "function" ? sonst(...a) : sonst; } };
/** Was einen Satz nur umschreibt, gibt im Bruch den Satz zurück, wie er kam. */
export const satzBleibt = (q) => q;
export const alleFest = (leser, sonst) => Object.fromEntries(Object.entries(leser).map(([n, f]) => [n, fest(n, f, sonst)]));
