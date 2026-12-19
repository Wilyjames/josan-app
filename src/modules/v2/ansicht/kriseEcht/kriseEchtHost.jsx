// ============================================================
//  V2 · ÉCRANS · kriseEcht/kriseEchtHost.jsx (K-KRISE-ECHT, compte 3, 19.12.2026) — le relais de l'écran de 16:40 sur un
//  dossier réel, sous l'écran Krise (krise/Krise1640.jsx `kriseVollDazu` : une ligne complétée ; V2Krise.jsx intouché).
//  Clé concept:v2_krise_echt_1219 AUS (absente, illisible, toute valeur ≠ « an ») : `kriseEchtDazu(el)` rend `el` LUI-MÊME
//  (même objet) et l'écran n'est même pas chargé (import à la demande, faul) → app identique à l'octet.
//  Indépendante des clés d'exercice (concept:v2_krise_voll_1218…), qui restent éteintes. Fiche : docs/schalter/concept-v2-krise-echt-1219.md.
// ============================================================
import { appFaul as faul } from "../../kern/appFaul.js";   /* A61 : FaulerBildschirm par la porte (kern/appTor.js), sans chaîne vers la paie */
import { kriseEchtAn } from "./kriseEcht1219.js";

const Bildschirm = faul(() => import("./KriseEcht1640.jsx").then((m) => ({ default: m.KriseEcht1640 })), { still: true });

/** Clé AUS : l'élément de l'hôte tel quel. AN : l'élément, puis la crise sur le dossier réel en dessous. */
export function kriseEchtDazu(el) {
  if (el == null || !kriseEchtAn()) return el;
  return <>{el}<Bildschirm /></>;
}
