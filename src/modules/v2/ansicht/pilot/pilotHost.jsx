// ============================================================
//  V2 · ÉCRANS · pilot/pilotHost.jsx (compte 2, fenêtre C2-PILOT) — L'HÔTE de l'écran « Pilot » (concept 17.3, 17.4).
//  Rendu par la Zwilling-Steuerung (zwillingRegler/etape7/ReglerSeite.jsx, onglet « Übersicht », ligne existante complétée).
//  Clé concept:v2_pilot_1219 AUS : null, et l'écran n'est même pas chargé (import à la demande, même règle que ergebnisHost).
// ============================================================
import { appFaul as faul } from "../../kern/appFaul.js";   /* A61 : FaulerBildschirm par la porte (kern/appTor.js), sans chaîne vers la paie */
import { v2PilotAn } from "../../pilot/schalter.js";

const Bildschirm = faul(() => import("./V2Pilot.jsx").then((m) => ({ default: m.V2Pilot })), { still: true });

export function V2PilotTor(props) {
  if (!v2PilotAn()) return null;
  return <Bildschirm {...props} />;
}
