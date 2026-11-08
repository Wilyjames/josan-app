// B1-r2 · la bascule de l'onglet Team (exigée par A avec le jeton L663/L20012) :
// localStorage « ma.team » = « alt » rend MaChat de prod (repli) ; sinon TeamMaB1.
export const TEAM_SCHALTER = "ma.team";
export function teamAlt() {
  try { return typeof localStorage !== "undefined" && localStorage.getItem(TEAM_SCHALTER) === "alt"; } catch { return false; }
}
