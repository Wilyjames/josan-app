// ============================================================
//  Z1 · V394 (13.12.2026) — Kraftstoff (écran « Verlauf » du legacy) : la Prognose de la semaine et la puce « Anomalie »
//  reposent sur les semaines DÉJÀ calculées (state:fuelwk).
//  ORDRE DU CHEF, 24.12.2026 : aucun nombre minimal inventé (hier : 3 semaines sous zwilling:verlauf_ehrlich_1213). La Prognose vient dès la
//  première semaine ; l'écran dit déjà « Basis: n berechnete Wochen », et sans aucune semaine « Noch keine berechnete Woche ». Les deux noms
//  restent : src/legacy/App.jsx les appelle.
// ============================================================
/** fuelPrognose(…), tel quel : la base (`basisWochen`) est dans l'objet et à l'écran. */
export const fuelPrognoseEhrlich = (pg) => pg;

/** La puce « Anomalie +x % » : sa règle est à l'écran (30 % au-dessus de la moyenne des semaines calculées), sans nombre minimal. */
export const anomalieBasisReicht = () => true;
