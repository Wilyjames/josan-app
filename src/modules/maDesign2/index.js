// ============================================================
//  MA-DESIGN-2 · Schirme nach der Maquette
//  (coord/uebergabe : maquettes/ma-mitarbeiter-app.html).
//
//  MQ2 ist der Schalter je Schirm, den legacy/App.jsx an der Aufrufstelle
//  liest : an = Maquette, aus = der bisherige Schirm (unverändert, als
//  Rückfall). Eine Zeile, um zurückzukehren.
// ============================================================
export const MQ2 = Object.freeze({ stunden: true, plan: true });   // Tank : à la fenêtre B (B3) ; l'ébauche non montée est retirée (historique : 88ffc4ed47)
export { Stunden, MQ2_MANQUE_STUNDEN } from "./stunden/Stunden.jsx";
export { Plan, MQ2_MANQUE_PLAN } from "./plan/Plan.jsx";
