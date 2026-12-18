// ============================================================
//  V2 · ÉCRANS · planHost.jsx — le relais du Wochenplan. `PlanZwilling` (verhalten/AppZwilling.jsx, épinglé) est rendu
//  tel quel ; clé concept:v2_ecran_wochenplan_1217 AN : la bande V2 au-dessus. Clé AUS : exactement l'élément d'hier
//  (même type, mêmes props) — l'app est identique. Exporté par f5bAppHosts.js sous le même nom.
// ============================================================
import { PlanZwilling as PlanZwillingHeute } from "../../zwillingRegler/verhalten/AppZwilling.jsx";
import { v2WochenplanAn } from "./schalter.js";
import { V2WochenplanBand } from "./V2WochenplanBand.jsx"; import { v2TerrainLeitungDazu } from "./terrain/V2TerrainLeitung.jsx"; import { appStandMelden } from "../anschluss/appStand.js";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 AN → l'état déjà chargé va aux écrans V2 (AUS : rien) */

export function PlanZwilling(p) { appStandMelden(p);
  const heute = <PlanZwillingHeute {...p} />;
  return v2TerrainLeitungDazu(v2WochenplanAn() ? <><V2WochenplanBand />{heute}</> : heute, { ort: "plan" });   /* V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 AN → les verdicts du jour en cartes, au téléphone ; AUS : l'élément tel quel */
}
