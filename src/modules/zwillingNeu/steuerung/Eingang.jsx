// Z2-STEUERUNG — l'entrée du menu « Zwilling-Steuerung », clé zwilling:nach_planspiel_1223 AN (AUS : App.jsx charge la page d'hier, telle quelle).
// Les pages d'hier (Ziele, Szenarien, Fristen, Vertretung, Verlauf …) restent entières : chargées seulement au clic.
import { lazy, Suspense } from "react";
import { reglerAn } from "../../zwillingRegler/etape7/stand.js";
import { tt } from "../../../i18n.js";
import Host from "./Host.jsx";
const Bisher = lazy(() => import("../../zwillingRegler/etape7/ReglerSeite.jsx").then((m) => ({ default: m.ReglerAnsicht })));
export default function Eingang({ meinsAuf = null }) {
  if (!reglerAn()) return null;   // la même porte qu'hier
  return <Host meinsAuf={meinsAuf} bisher={<Suspense fallback={<p role="status">{tt("Wird geladen …")}</p>}><Bisher /></Suspense>} />;
}
