// M10-V5 (04.12) PORTE VISUELLE — la carte des clés de PROD posée PAR-DESSUS la carte d'une scène existante (même lecteur,
// même module) : ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an. DONNÉES INVENTÉES.
import { readFromKarte, schalterLeserSetzen } from "../../../lib/schalterKarte.js";

export const PROD = Object.freeze({ "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an" });
export function prodKarte(extra = {}) {
  const k = Object.freeze({ ...readFromKarte(), ...PROD, ...extra });
  schalterLeserSetzen(() => k);
  window.__karte = k;
  return k;
}
