// ============================================================
//  BA-07 F9 (12.11.2026) — L'IST À CÔTÉ DU PLAN, POUR « MONAT & STATISTIK ».
//  Décision M1 (23:27Z) : la Geschäftsführung doit voir l'Ist. AFFICHAGE
//  SEUL : aucun taux, aucune porte de paie, aucun euro. Une Schicht se lit
//  comme la paie la lit (`lib/lohn.js#istEinsatz` : décompte du Lohn-Manager,
//  sinon Ist confirmé) ; sans Ist, elle garde son plan — « bis dahin zählt
//  der Plan », le mot de la vue MA — et elle est comptée à part (`ohneIst`),
//  pour que l'écran dise combien d'heures sont encore du plan.
//  Clé : `namensSchluessel(e.name)`, la clé de MonatView (n°321).
// ============================================================
import { istEinsatz } from "../../lib/lohn.js";
import { namensSchluessel } from "../../lib/format.js";

/** La source de l'Ist, dans l'ordre de la paie : le Zeitbefund (`befund.istFuer`)
 *  quand l'appelant l'a, sinon `state:ist` (`ist[e.id]`). */
export function istVonQuelle(befund, istMap) {
  if (befund && typeof befund.istFuer === "function") return (e) => befund.istFuer(e);
  const m = istMap || {};
  return (e) => (e ? m[e.id] : null);
}

/** Minutes nettes PLAN et IST par Mitarbeiter (et au total) pour une liste d'Einsätze
 *  déjà filtrée sur la période (celle que MonatView compte). */
export function istStundenJeMitarbeiter(einsaetze, istVon) {
  const perMA = {};
  let plan = 0, ist = 0, ohneIst = 0;
  for (const e of einsaetze || []) {
    if (!e) continue;
    const r = istEinsatz(e, istVon ? istVon(e) : null, e.date);
    const p = +e.net || 0;
    const i = r.ist ? (+r.e.net || 0) : p;
    const k = namensSchluessel(e.name);
    const A = perMA[k] || (perMA[k] = { plan: 0, ist: 0, mitIst: 0, ohneIst: 0 });
    A.plan += p; A.ist += i;
    if (r.ist) A.mitIst++; else { A.ohneIst++; ohneIst++; }
    plan += p; ist += i;
  }
  return { perMA, plan, ist, ohneIst };
}
