// ============================================================
//  V2 · ÉCRANS · ergebnis/ergebnisHost.jsx (fenêtre V2, R9.3) — L'HÔTE de l'écran « Ergebniskontrolle ».
//  Celui qui y mène (P, D2-1 Steuerung, choix « Ergebniskontrolle ») rend <V2ErgebnisTor onGehZu={…} /> à l'endroit voulu.
//  Clé concept:v2_ergebnis_1218 AUS : null, et l'écran n'est même pas chargé (import à la demande, même règle que stadtHost).
// ============================================================
import { appFaul as faul } from "../../kern/appFaul.js";   /* A61 : FaulerBildschirm par la porte (kern/appTor.js), sans chaîne vers la paie */
import { v2ErgebnisAn } from "./schalter.js";

const Bildschirm = faul(() => import("./V2Ergebniskontrolle.jsx").then((m) => ({ default: m.V2Ergebniskontrolle })), { still: true });

export function V2ErgebnisTor(props) {
  if (!v2ErgebnisAn()) return null;
  return <Bildschirm {...props} />;
}
