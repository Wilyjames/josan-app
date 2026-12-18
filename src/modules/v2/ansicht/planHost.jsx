// ============================================================
//  V2 · ÉCRANS · planHost.jsx — le relais du Wochenplan. `PlanZwilling` (verhalten/AppZwilling.jsx, épinglé) est rendu
//  tel quel ; clé concept:v2_ecran_wochenplan_1217 AN : la bande V2 au-dessus. Clé AUS : exactement l'élément d'hier
//  (même type, mêmes props) — l'app est identique. Exporté par f5bAppHosts.js sous le même nom.
// ============================================================
import { PlanZwilling as PlanZwillingHeute } from "../../zwillingRegler/verhalten/AppZwilling.jsx";
import { v2WochenplanAn } from "./schalter.js";
import { V2WochenplanBand } from "./V2WochenplanBand.jsx";

export function PlanZwilling(p) {
  const heute = <PlanZwillingHeute {...p} />;
  return v2WochenplanAn() ? <><V2WochenplanBand />{heute}</> : heute;
}
