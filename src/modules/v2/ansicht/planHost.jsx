// ============================================================
//  V2 · ÉCRANS · planHost.jsx — le relais du Wochenplan. `PlanZwilling` (verhalten/AppZwilling.jsx, épinglé) est rendu
//  tel quel ; clé concept:v2_ecran_wochenplan_1217 AN : la bande V2 au-dessus. Clé AUS : exactement l'élément d'hier
//  (même type, mêmes props) — l'app est identique. Exporté par f5bAppHosts.js sous le même nom.
// ============================================================
import { PlanZwilling as PlanZwillingHeute } from "../../zwillingRegler/verhalten/AppZwilling.jsx";
import { werIstDaAn } from "../../verfuegbarkeit1226/schalter.js"; import { WerIstDaZeile } from "../../verfuegbarkeit1226/WerIstDaZeile.jsx"; import { v2WochenplanAn } from "./schalter.js"; import { wochenplanV2UntenAn } from "./wochenplanUnten1220Schalter.js"; import { AnalyseUnten } from "./wochenplanUnten1220.jsx";   /* P-WOCHENPLAN-V2-UNTEN (fix:wochenplan_v2_unten_1220 ; AUS : rien) */
import { V2WochenplanBand } from "./V2WochenplanBand.jsx"; import { v2TerrainLeitungDazu } from "./terrain/V2TerrainLeitung.jsx"; import { appStandMelden } from "../anschluss/appStand.js"; import { libellenAn } from "./libellen/schalter.js"; import { PlanMitAbdeckung } from "./libellen/PlanAbdeckung.jsx";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 AN → l'état déjà chargé va aux écrans V2 (AUS : rien) */

/** « Wer ist da? » (A4, 26.12.2026, plan:verfuegbarkeit_woche_1226) : la ligne au début du contenu ; AUS : l'élément d'hier, le même. */
export function PlanZwilling(p) { const gestern = PlanWieGestern(p); return werIstDaAn() ? <><WerIstDaZeile {...p} />{gestern}</> : gestern; }
function PlanWieGestern(p) { appStandMelden(p); if (wochenplanV2UntenAn()) return <AnalyseUnten hinweise={() => (libellenAn() ? <PlanMitAbdeckung {...p} /> : <PlanZwillingHeute {...p} />)} />;   /* P-WOCHENPLAN-V2-UNTEN AN : la pile d'hier SOUS le planning, repliée, montée à l'ouverture (AUS : rien) */
  const heute = libellenAn() ? <PlanMitAbdeckung {...p} /> : <PlanZwillingHeute {...p} />;   /* V2-TERRAIN 3b-2 : concept:v2_libellen_1218 AN → la ligne Deckung, la prévision calculée une fois ; AUS : l'élément d'hier */
  return v2TerrainLeitungDazu(v2WochenplanAn() ? <><V2WochenplanBand />{heute}</> : heute, { ort: "plan" });   /* V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 AN → les verdicts du jour en cartes, au téléphone ; AUS : l'élément tel quel */
}
