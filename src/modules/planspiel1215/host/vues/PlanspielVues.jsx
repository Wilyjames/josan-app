// ============================================================
//  PLANSPIEL 1215 · O6 VUES — la porte LÉGÈRE des vues Leitstand (« Ausnahmen ») et Regler (« Einstellen »).
//  Leitstand.jsx et ReglerSeite.jsx l'importent ; elles ne la montent que clé AN (vuesAn()). L'implémentation (VuesInnen.jsx :
//  lecteurs, quellenLeser, ville) arrive PAR import() au premier montage : clé AUS, rien de tout cela n'entre dans les
//  morceaux de l'app (build 15.12 : sans cette porte, ≈ 520 ko de plus dans « geteilt »). Pendant le chargement : rien.
// ============================================================
//  ROUGES 1218 (audit2 F2) : par faul() et non React.lazy nu — un morceau introuvable (hors ligne, après un déploiement) passe
//  par la Grenze et le rechargement du chunk au lieu de faire tomber l'écran ; `still` : pendant le chargement, rien (comme hier).
//  FaulerBildschirm.jsx est déjà dans le morceau d'entrée (App.jsx) : la porte reste légère.
import { faul } from "../../../../components/FaulerBildschirm.jsx"; import { ladenNachDerLage } from "../../../../lib/nachDerLage.js";

const innen = () => import("../spaet.js");   // le même module que la ville (host/spaet.js)
export const PlanspielAusnahmen = faul(() => ladenNachDerLage(innen).then((m) => ({ default: m.PlanspielAusnahmen })), { still: true });   // A5 26.12 : unten im Leitstand, sein Code nach dessen Zahlen
export const PlanspielEinstellen = faul(() => innen().then((m) => ({ default: m.PlanspielEinstellen })), { still: true });
