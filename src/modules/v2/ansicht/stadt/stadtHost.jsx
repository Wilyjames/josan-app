// ============================================================
//  V2 · ÉCRANS · stadtHost.jsx — le relais de la couche V2 dans l'hôte du Planspiel (host/PlanspielTor.jsx).
//  Clé concept:v2_ecran_stadt_1217 AUS : null, et la couche n'est même pas chargée (import à la demande) : le morceau de
//  « Mein Zwilling » ne grossit pas. AN : la couche, chargée à la première ouverture de l'onglet Planspiel.
// ============================================================
//  ROUGES 1218 (audit2 F2) : par faul() et non React.lazy nu — un morceau introuvable passe par la Grenze et le rechargement ;
//  `still` : pendant le chargement, rien (comme hier). FaulerBildschirm.jsx est déjà dans le morceau d'entrée.
import { appFaul as faul } from "../../kern/appFaul.js";   /* A61 : FaulerBildschirm par la porte (kern/appTor.js), sans chaîne vers la paie */
import { v2StadtAn } from "../schalter.js"; import { lageOrtDazu } from "../../../planspiel1215/host/lage1221/lageOrtTor.jsx";   /* PLANSPIEL · LAGE 1221 (planspiel:v2_lage_1221 ; AUS : null, rien chargé, le rendu d'hier à l'octet) */

const Schicht = faul(() => import("./V2StadtSchicht.jsx").then((m) => ({ default: m.V2StadtSchicht })), { still: true });

export function V2StadtTor() {
  const lage = lageOrtDazu();   // PLANSPIEL · LAGE 1221 : la section « Lage » avant la couche V2 (après le Steuerpult) (AUS : null → les deux lignes d'hier)
  if (!v2StadtAn()) return lage;
  return lage ? <>{lage}<Schicht /></> : <Schicht />;
}
