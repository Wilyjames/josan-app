// ============================================================
//  V2 · R-C — L2 RESSOURCEN : la porte du lot. Clé `concept:v2_ressourcen_1216`, livrée AUS.
//  Aucun écran ne l'importe (CONTRAT §3 : pas d'UI avant la maquette validée) : clé AUS = l'app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-ressourcen-1216.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { fahrzeugePruefen } from "./fahrzeug.js";
import { bettenPruefen } from "./betten.js";
import { materialPruefen } from "./material.js";
import { bueroPruefen } from "./buero.js";
import { schlechtester } from "./vertrag.local.js";

export const V2_RESSOURCEN_SCHALTER = "concept:v2_ressourcen_1216";

/** La clé est-elle allumée ? Sans carte, carte illisible, autre valeur : éteinte. */
export function v2RessourcenAn() {
  try { return schalterAn(V2_RESSOURCEN_SCHALTER) === true; } catch { return false; }
}

export { fahrzeugePruefen, bettenPruefen, materialPruefen, bueroPruefen };

/**
 * Les quatre domaines sur le même état (une copie : rien n'est écrit). Chaque entrée absente n'est pas calculée.
 * → { verdikte: Verdikt[], zuteilungen: Zuteilung[], jeEngagement: { [engagementId]: zustand } }
 */
export function ressourcenPruefen({ fahrzeug = null, betten = null, material = null, buero = [] } = {}) {
  const verdikte = [], zuteilungen = [];
  for (const r of [fahrzeug && fahrzeugePruefen(fahrzeug), betten && bettenPruefen(betten), material && materialPruefen(material)]) {
    if (!r) continue;
    verdikte.push(...r.verdikte); zuteilungen.push(...r.zuteilungen);
  }
  for (const b of Array.isArray(buero) ? buero : []) verdikte.push(bueroPruefen(b));
  const je = new Map();
  for (const v of verdikte) {
    const e = v.engagementId || v.id;
    if (!je.has(e)) je.set(e, []);
    je.get(e).push(v.zustand);
  }
  return { verdikte, zuteilungen, jeEngagement: Object.fromEntries([...je].map(([k, l]) => [k, schlechtester(l)])) };
}
