// ============================================================
//  V2 · ÉCRANS · antwort1220/antwortHost.jsx (C3, 20.12.2026, RESTE-CONCEPT l.506) — le relais de « Antworten offen » sous le Dossier réel
//  (V2Dossier.jsx, ligne du retour complétée). Clé concept:v2_antwort_ecran_1220 AUS (absente, illisible, ≠ « an ») : `antwortDazu(el)`
//  rend `el` LUI-MÊME (même objet), l'écran n'est pas chargé → app identique à l'octet. Le moteur reste derrière concept:v2_antwort_1219.
//  Hôte : le Dossier ; la Steuerung (clé « steuerung », AUS par décision du Chef) n'est pas touchée.
//  Fiche : docs/schalter/concept-v2-antwort-ecran-1220.md.
// ============================================================
import { appFaul as faul } from "../../kern/appFaul.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ANTWORT_ECRAN_1220 = "concept:v2_antwort_ecran_1220";
export const antwortEcranAn = () => { try { return schalterAn(V2_ANTWORT_ECRAN_1220) === true; } catch { return false; } };
const Bildschirm = faul(() => import("./V2AntwortWirkung.jsx").then((m) => ({ default: m.V2AntwortWirkung })), { still: true });

export function antwortDazu(el) {
  if (!antwortEcranAn()) return el;
  return <>{el}<Bildschirm /></>;
}
