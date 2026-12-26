// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — L'AIGUILLAGE : quel contenu sous (ou au-dessus de) l'écran de Wily (plan 10-BAU-APP §4.1).
//   · « Start » → Start.jsx (« Heute im Blick ») ;
//   · « Smart » → SmartReiter.jsx (la proposition, « Auch bereit », les portes), chargé à la première ouverture ;
//   · « Aufträge » → AuftraegeReiter.jsx (ce que Wily a fait, ce qui attend un « Ja », ce qui revient à heure fixe), de même ;
//   · les autres onglets ont leur contenu dans `AssistentFrage` (Heute, Unterhaltung, Verlauf, Favoriten) : rien ici.
//  Les deux écrans chargés à la demande partent quand l'app se repose : au premier clic ils sont là, rien ne saute. Quelques Ko, aucun calcul :
//  Smart ne lit et ne compte que son onglet ouvert (daten/smartStand.js).
//  Les props sont le contrat `ctx` (ctx.js#ctxBauen), passé tel quel.
// ============================================================
import { useEffect } from "react";
import { faul } from "../../components/FaulerBildschirm.jsx";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { wilySteht } from "../../lib/nachDerLage.js";
import Start from "./Start.jsx";

const SPAETER = { smart: faul(() => import("./SmartReiter.jsx")), auftraege: faul(() => import("./AuftraegeReiter.jsx")) }, TEIL = { start: Start, ...SPAETER };
/** Un téléchargement tombé se tait ici : à l'ouverture, `faul` réessaie et dit ce qui manque. */
const vorladen = () => { for (const F of Object.values(SPAETER)) F.vorladen().catch(() => {}); };

export default function Inhalt(ctx) {
  useEffect(() => { let halt = null, lebt = true; wilySteht().then(() => { if (lebt) halt = imLeerlauf(vorladen, 4000); }); return () => { lebt = false; if (halt) halt(); }; }, []);   // leurs morceaux tirent geteilt-spaet : après le catalogue de Wily, jamais devant (A5, 26.12.)
  const Teil = Object.hasOwn(TEIL, ctx.reiter) ? TEIL[ctx.reiter] : null;
  return Teil ? <Teil {...ctx} /> : null;
}
