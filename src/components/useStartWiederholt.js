// 23.12.2026 · K11 — le crochet d'AuthGate pour lib/startWiederholt.js (clé start_wiederholt_1223, AUS par défaut).
import { useEffect, useRef } from "react";
import { karteErneut, schalterAnGemerkt } from "../data/backendFlag.js";
import { START_WIEDERHOLT_SCHALTER, wasWiederholen, wiederholen } from "../lib/startWiederholt.js";

export function useStartWiederholt({ profil, sitzung, ...stand }) {
  const rufe = useRef({}); useEffect(() => { rufe.current = { profil, sitzung }; });
  const was = wasWiederholen(stand);
  useEffect(() => {
    const an = !!was && schalterAnGemerkt(START_WIEDERHOLT_SCHALTER) === true;
    return an ? wiederholen({ versuchen: () => { karteErneut(); rufe.current[was](); } }) : undefined;
  }, [was]);
}
