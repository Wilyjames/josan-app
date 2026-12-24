// 24.12.2026 — L'écart d'un LN préparé avec le Wochenplan d'aujourd'hui, calculé par petites tranches (l'écran reste libre). Lecture seule.
import { useEffect, useState } from "react";
import { inSchritten } from "../../lib/inSchritten1223.js";
import { planEntwurfSchritte, planAbgleich, planGesteMoeglich } from "../../lib/dokument/planAbgleich1224.js";

/** L'écart d'un LN avec le plan d'aujourd'hui : `{ a, entwurf }`, ou `null` tant qu'il se calcule ou qu'il n'y a rien à comparer. */
export function usePlanAbgleich(dok, data, bueroProjekte) {
  const [stand, setStand] = useState(null), weeks = data && data.weeks, sd = data && data.stammdaten;
  useEffect(() => {
    if (!dok || !dok.tabellen || !Array.isArray(weeks) || !planGesteMoeglich(dok)) return undefined;
    let lebt = true;
    inSchritten(planEntwurfSchritte({ weeks, stammdaten: sd }, dok, bueroProjekte), { ms: 12, lebt: () => lebt })
      .then((entwurf) => { if (lebt) setStand({ dok, a: planAbgleich(dok, entwurf), entwurf }); }, () => { if (lebt) setStand(null); });
    return () => { lebt = false; };
  }, [dok, weeks, sd, bueroProjekte]);
  return stand && dok && stand.dok.id === dok.id ? stand : null;
}
