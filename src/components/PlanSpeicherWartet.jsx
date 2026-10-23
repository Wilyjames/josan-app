// ============================================================
//  PlanSpeicherWartet — l'attente du magasin du plan, DITE à l'écran.
//
//  SIM5 · TRAIN 5 (relecture Kraftstoff eefdb78e9 ②). Depuis 9d0963d99, les
//  portes du plan (`readWeek`, `listWeeks`, `wocheAblage.ablegen`) ATTENDENT
//  la décision d'équipe (`planungBackendBereit()`, magasin « kv » ou
//  « tables », bornée à 3 s) avant de lire ou d'écrire. Au démarrage, cette
//  attente se passait derrière le seul « wird geladen » de l'écran de boot :
//  l'utilisateur du Wochenplan ne savait pas ce qui l'arrêtait.
//
//  CE QUE FAIT CE COMPOSANT, ET RIEN D'AUTRE. Il pose la même question que
//  les portes (`planungBackendBereit`, la lecture est partagée : aucune
//  requête de plus) et, TANT QU'ELLE N'A PAS TRANCHÉ, il dit une phrase :
//  « Plan-Speicher wird geladen … ». La décision lue (ou la borne passée), la
//  phrase disparaît. Ni refus, ni blocage, ni bouton : le comportement des
//  portes ne change pas, il se voit.
//
//  PAS DE MOT POUR UNE ATTENTE QUI N'EN EST PAS UNE. Quand la décision est
//  déjà connue (drapeau lu, démo, poste hors équipe), la réponse arrive dans
//  la micro-tâche : la phrase ne s'allume qu'après `PLAN_SPEICHER_VERZUG_MS`
//  sans réponse, pour ne pas clignoter à chaque démarrage.
//
//  L'état vit en mémoire de module (src/lib/planSpeicherWarten.js, lu par
//  `useSyncExternalStore`) : il se lit au rendu serveur comme au navigateur,
//  et le banc mesure l'écran sans DOM.
// ============================================================
import { useSyncExternalStore } from "react";
import { tt } from "../i18n.js";
import { planSpeicherAbonnieren, planSpeicherZustand } from "../lib/planSpeicherWarten.js";

export default function PlanSpeicherWartet() {
  const z = useSyncExternalStore(planSpeicherAbonnieren, planSpeicherZustand, planSpeicherZustand);
  if (z !== "wartet") return null;
  return <div className="boot-sub" data-testid="plan-speicher-wartet" role="status" aria-live="polite">{tt("Plan-Speicher wird geladen …")}</div>;
}
