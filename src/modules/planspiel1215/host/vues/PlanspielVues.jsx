// ============================================================
//  PLANSPIEL 1215 · O6 VUES — la porte LÉGÈRE des vues Leitstand (« Ausnahmen ») et Regler (« Einstellen »).
//  Leitstand.jsx et ReglerSeite.jsx l'importent ; elles ne la montent que clé AN (vuesAn()). L'implémentation (VuesInnen.jsx :
//  lecteurs, quellenLeser, ville) arrive PAR import() au premier montage : clé AUS, rien de tout cela n'entre dans les
//  morceaux de l'app (build 15.12 : sans cette porte, ≈ 520 ko de plus dans « geteilt »). Pendant le chargement : rien.
// ============================================================
import { lazy, Suspense } from "react";

const innen = () => import("../spaet.js");   // le même module que la ville (host/spaet.js)
const Ausnahmen = lazy(() => innen().then((m) => ({ default: m.PlanspielAusnahmen })));
const Einstellen = lazy(() => innen().then((m) => ({ default: m.PlanspielEinstellen })));

export function PlanspielAusnahmen(props) { return <Suspense fallback={null}><Ausnahmen {...props} /></Suspense>; }
export function PlanspielEinstellen(props) { return <Suspense fallback={null}><Einstellen {...props} /></Suspense>; }
