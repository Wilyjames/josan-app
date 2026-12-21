// ============================================================
//  V2-MZ · LOT C · D (concept 16.8, E1-398) — anschluss/seitSimulation.js : « Données concurrentes : présenter les
//  différences depuis la simulation et les décisions restées valables ».
//  La simulation montrée (Vergleich, Krise) se recalcule à chaque nouvelle version de l'état de l'app ; ce modèle dit, à
//  l'écran, CE QUI a changé depuis la première lecture vue (le « point de la simulation ») et ce qui reste valable :
//  aenderungenErkennen / invalidierung (neuberechnen.js, tableau 16.8) sur les deux lectures réelles (echt.js `lauf`).
//  Rien que des comptes et les phrases du tableau 16.8 : aucun nom, aucun lieu, aucun id à l'écran. PUR (aucun React).
// ============================================================
import { lauf } from "./echt.js";
import { neuRechnenNoetig, aenderungenErkennen, invalidierung, ZEILEN_168 } from "./neuberechnen.js";

const ORDNUNG = ["zeit_quali", "bestand", "befund", "recht", "bezeichnung"];

/**
 * @param altStand  l'état de l'app au moment de la simulation (premier affichage)
 * @param neuStand  l'état de maintenant
 * @returns null (même état, ou un côté absent) | { gleich: true } (versions identiques) |
 *          { gleich: false, quellen: [noms de source changés], zeilen: [{ zeile, aenderung, entscheidung, anzahl }],
 *            neuRechnen, stabil, entfallen (comptes), nurAnzeige, gesten: "weiter" | "aussetzen" }
 */
export function seitSimulation(altStand, neuStand, { heute = "" } = {}) {
  if (!altStand || !neuStand || altStand === neuStand) return null;
  let alt, neu;
  try { alt = lauf(altStand, { heute }).a; neu = lauf(neuStand, { heute }).a; } catch { return null; }
  if (!alt || !neu) return null;
  const n = neuRechnenNoetig(alt.basis, neu.basis);
  if (!n.noetig) return { gleich: true };
  const aend = aenderungenErkennen(alt, neu);
  const inv = invalidierung(alt, neu, aend);
  const zaehlen = new Map();
  for (const x of aend) if (x && x.zeile) zaehlen.set(x.zeile, (zaehlen.get(x.zeile) || 0) + 1);
  const zeilen = ORDNUNG.filter((z) => zaehlen.has(z)).map((z) => ({ zeile: z, aenderung: ZEILEN_168[z].aenderung, entscheidung: ZEILEN_168[z].entscheidung, anzahl: zaehlen.get(z) }));
  return {
    gleich: false, quellen: [...(n.geaendert || [])], zeilen,
    neuRechnen: (inv.neuRechnen || []).length, stabil: (inv.stabil || []).length, entfallen: (inv.entfallen || []).length,
    nurAnzeige: !!inv.nurAnzeige, gesten: inv.gesten === "aussetzen" ? "aussetzen" : "weiter",
  };
}
