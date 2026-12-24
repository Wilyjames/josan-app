// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — L'AIGUILLAGE : quel contenu sous (ou au-dessus de) l'écran de Wily (plan 10-BAU-APP §4.1).
//   · « Start » → Start.jsx (« Heute im Blick ») ;
//   · « Smart » → SmartReiter.jsx (la proposition, « Auch bereit », les portes), chargé à la première ouverture ;
//   · les autres onglets ont leur contenu dans `AssistentFrage` (Heute, Unterhaltung, Aufträge, Verlauf, Favoriten) : rien ici.
//  Les props sont le contrat `ctx` (ctx.js#ctxBauen), passé tel quel.
// ============================================================
import { faul } from "../../components/FaulerBildschirm.jsx";
import Start from "./Start.jsx";

const TEIL = { start: Start, smart: faul(() => import("./SmartReiter.jsx")) };

export default function Inhalt(ctx) {
  const Teil = Object.hasOwn(TEIL, ctx.reiter) ? TEIL[ctx.reiter] : null;
  return Teil ? <Teil {...ctx} /> : null;
}
