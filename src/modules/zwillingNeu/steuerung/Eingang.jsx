// Z2-STEUERUNG — l'entrée du menu « Zwilling-Steuerung », clé zwilling:nach_planspiel_1223 AN (AUS : App.jsx charge la page d'hier, telle quelle).
// Les pages d'hier (Ziele, Szenarien, Fristen, Vertretung, Verlauf …) restent entières, sous la nouvelle : Host.jsx les monte une fois la page lue.
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { reglerAn } from "../../zwillingRegler/etape7/stand.js";
import { einstellenDarf } from "../../../lib/planspielRecht1223.js";
import Host from "./Host.jsx";
import { zuDenVorschlaegen } from "./zuDenVorschlaegen.js";
const Bisher = faul(() => import("../../zwillingRegler/etape7/ReglerSeite.jsx").then((m) => ({ default: m.ReglerAnsicht })));
export default function Eingang({ meinsAuf = null }) {
  if (!reglerAn()) return null;   // la même porte qu'hier
  return <Host meinsAuf={meinsAuf ? () => { zuDenVorschlaegen(meinsAuf); } : null} bisher={einstellenDarf(true) ? <Bisher /> : null} />;   // Ziele, Fristen, Vertretung : au profil qui peut les régler (planspiel.einstellen)
}
