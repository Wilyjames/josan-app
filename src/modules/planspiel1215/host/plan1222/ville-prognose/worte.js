// PLANSPIEL 1222 · VILLE-PROGNOSE — les phrases communes à la carte et au bâtiment. PUR. « rund » et « erwartet » : jamais un fait.
import { minutenText } from "./modell.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";

/** Une estimation : à 5 minutes près sous 2 heures, à la demi-heure sous 10 heures, à l'heure ensuite ; « rund » le dit. 0 reste 0. */
export function rund(m) { if (m == null) return "nicht geschätzt"; if (m < 1) return "0 Std."; const x = m < 120 ? Math.max(5, Math.round(m / 5) * 5) : m < 600 ? Math.round(m / 30) * 30 : Math.round(m / 60) * 60; return `rund ${minutenText(x)}`; }
export const profilName = (p) => (p === "lohn" ? "Lohn" : DROLE_LABEL[p] || p);
/** La fiabilité, en clair : combien de fois vérifiée, et de combien on se trompait. */
export function guete(s) {
  if (s.nr === 1) return s.wert == null ? s.grund : "Rechnung aus dem Vertrag, keine Schätzung aus der Vergangenheit.";
  if (s.wert == null) return s.grund;
  if (!s.geprueft) return "Noch nie geprüft: Behandle die Zahl als Hinweis.";
  return `${s.geprueft} Mal nachgerechnet, im Mittel ${minutenText(s.fehler)} daneben${s.geprueft < 4 ? ". Für eine Spanne noch zu wenig." : "."}`;
}
export const spanne = (s) => (s.spanne ? `${minutenText(s.spanne.von)} bis ${minutenText(s.spanne.bis)}` : null);
/** La phrase d'un horizon : l'estimation d'abord, puis ce qui manque déjà, puis ce qu'on ne peut pas estimer. */
export function horizontSatz(h) {
  const { wert, sichtbar, ungewiss } = h.summe;
  if (h.art === "schicht" && h.bis <= h.von) return "Für danach ist noch kein Plan gelesen.";
  if (wert == null && !sichtbar && !ungewiss) return h.stationen.some((s) => s.schichten) || h.art === "woche" ? "Dafür gibt es noch keine Schätzung." : "In dieser Zeit ist nichts fällig.";
  const t = []; if (wert != null) t.push(wert < 1 ? (sichtbar || ungewiss ? "Soweit vergleichbar, ist kein Verlust erwartet." : "Kein Verlust erwartet.") : `${rund(wert).replace(/^r/, "R")} gehen erwartet verloren.`);
  if (sichtbar) t.push(`${minutenText(sichtbar)} sind heute schon offen.`); if (ungewiss) t.push(`Bei ${minutenText(ungewiss)} fehlt der Vergleich.`);
  return t.join(" ");
}
