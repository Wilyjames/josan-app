// M9 · 04.12.2026 — le repli de la carte « Plan geändert » (PlanVeraltetLeiste.jsx) : les ZEIGEN premières pièces tant
// que « Alle N anzeigen » n'est pas ouvert ; toutes ensuite ; rien de replié sous ZEIGEN + 1.
export const PVL_ZEIGEN = 3;
export const pvlSicht = (liste, alle) => (liste.length > PVL_ZEIGEN && !alle ? liste.slice(0, PVL_ZEIGEN) : liste);
