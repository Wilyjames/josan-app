// ============================================================
//  V2 · LAGE · gruppen4.js — A49 (fix:v2_fermeture_1219, AUS = GRUPPEN de modell.js) : les quatre états du concept 1.2.
//  « zu prüfen » = à confirmer ; « fragil » = prêt avec points isolés (`einzelpunkte`) ; « bereit » = prêt sans point isolé.
//  Sans aucune mesure des points isolés (aucun Einsatz ne porte `einzelpunkte`), « fragil » dit « nicht gemessen » :
//  hier `gemessen: false` ; LAGE KLAR 23.12 : le groupe sans mesure n'est pas montré (jamais un 0 inventé). PUR, aucun import.
// ============================================================
export const GRUPPEN_FERMETURE = Object.freeze([
  { key: "blockiert", zustand: "nicht_moeglich", text: "nicht möglich" },
  { key: "zu_pruefen", zustand: "zu_bestaetigen", text: "zu prüfen" },
  { key: "fragil", zustand: "bereit", fragil: true, text: "fragil" },
  { key: "bereit", zustand: "bereit", fragil: false, text: "bereit" },
]);
const hatPunkte = (v) => Array.isArray(v.einzelpunkte) && v.einzelpunkte.length > 0;

/** Les Einsätze déjà ordonnés → les quatre groupes, chacun avec `gemessen`. */
export function fermetureGruppen(geordnet = []) {
  const gemessen = !geordnet.length || geordnet.some((v) => Array.isArray(v.einzelpunkte));
  return GRUPPEN_FERMETURE.filter((g) => gemessen || g.fragil !== true).map((g) => ({ ...g, gemessen: g.fragil === true ? gemessen : true,
    eintraege: geordnet.filter((v) => v.zustand === g.zustand && (g.fragil === undefined || hatPunkte(v) === g.fragil)) }));
}
