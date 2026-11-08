// ============================================================
//  MA-DESIGN-2 · Schirme nach der Maquette
//  (coord/uebergabe : maquettes/ma-mitarbeiter-app.html).
//
//  MQ2 ist der Schalter je Schirm, den legacy/App.jsx an der Aufrufstelle
//  liest : an = Maquette, aus = der bisherige Schirm (unverändert, als
//  Rückfall). Eine Zeile, um zurückzukehren.
// ============================================================
export const MQ2 = Object.freeze({ stunden: true, plan: true, tank: true });   // tank : an Fenster B abgegeben, in App.jsx nicht angeschlossen
export { TankMaquette, MQ2_MANQUE_TANK } from "./tank/TankMaquette.jsx";
export { Stunden, MQ2_MANQUE_STUNDEN } from "./stunden/Stunden.jsx";
export { Plan, MQ2_MANQUE_PLAN } from "./plan/Plan.jsx";
