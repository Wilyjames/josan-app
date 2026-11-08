// B1-r2 · la bascule de l'onglet Team (exigée par A avec le jeton L663/L20012).
// 08.11.2026 23:40Z · HOTFIX A (Wilfrid, prod : « rien ne fonctionne sur Team Mitarbeiter, téléphone ») :
// le Team de prod d'avant ce soir (MaChat) redevient l'écran PAR DÉFAUT ; la nouvelle vue TeamMaB1 ne s'ouvre
// plus que si l'appareil porte localStorage « ma.team » = « neu » (essais), jusqu'à sa correction sur données réelles.
export const TEAM_SCHALTER = "ma.team";
export function teamAlt() {
  try { return !(typeof localStorage !== "undefined" && localStorage.getItem(TEAM_SCHALTER) === "neu"); } catch { return true; }
}
