// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — L'ONGLET « SMART » EN DONNÉES. PUR : les pièces lues (smartStand.js) → ce qui se montre.
//   · la carte de nuit : le meilleur plan de la semaine (smartPlan.js), une seule proposition en grand ;
//   · « Auch bereit » : les plans de rechange, les décisions, ce qui est fait seul (smartKarten.js).
//  Une pièce absente (clé éteinte, pas le droit) n'a pas de place ; pas lue : la phrase « Nicht gelesen: … ». Le nombre de l'onglet = les
//  propositions montrées avec un nombre ; tant qu'une pièce calcule encore, ou s'il n'y en a aucune : null, jamais 0.
// ============================================================
import { tt } from "../../../i18n.js";
import { uhrVon } from "./quellen.js";
import { berichtKarte, entscheidungKarte, nachtKarte, nichtGelesenKarte, rechnetKarte } from "./smartKarten.js";

const UEBER = "Smart · Vorschlag für diese Woche";
const planBild = (t) => (t.wert ? { ...t.wert.karte, um: uhrVon(t.um) }
  : { ueber: tt(UEBER), zahl: null, einheit: "", danach: "", schritte: [], liste: "", sicht: null, ohne: null, uebernehmbar: false, um: null, ...(t.stand === "laedt" ? { art: "laedt", satz: tt("Die Woche wird gerechnet …") } : { art: "nicht", satz: `${tt("Nicht gelesen")}: ${tt("Wochenplan")}` }) });

/** `jetzt` : l'heure de l'écran — ce qui a une fin (l'Einspruch d'un pas annoncé) se dit d'après elle. @returns { nacht, karten, zahl, laedt } */
export function smartBild(teile = {}, { jetzt = Date.now() } = {}) {
  const { plan, nacht, entscheidungen, bericht } = teile || {}, laedt = [plan, nacht, entscheidungen, bericht].some((t) => t && t.stand === "laedt"), oben = plan ? planBild(plan) : null;
  const karten = [
    nacht && (nacht.wert ? nachtKarte(nacht.wert.probe, nacht.wert.mangel) : nacht.stand === "laedt" ? rechnetKarte("nacht") : nichtGelesenKarte("nacht", "Wochenplan")),
    entscheidungen && (entscheidungen.stand === "laedt" ? null : entscheidungKarte(entscheidungen.wert)),
    bericht && bericht.wert ? berichtKarte(bericht.wert.sicht, { fristen: bericht.wert.fristen, jetzt }) : null,
  ].filter(Boolean);
  const n = (oben && oben.art === "besser" ? 1 : 0) + karten.filter((k) => k.stand === "gelesen" && k.zahl !== null).length;
  return { nacht: oben, karten, laedt, zahl: laedt || !n ? null : n };
}
