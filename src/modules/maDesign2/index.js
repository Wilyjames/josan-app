// ============================================================
//  MA-DESIGN-2 · Schirme nach der Maquette
//  (coord/uebergabe : maquettes/ma-mitarbeiter-app.html).
//
//  MQ2 ist der Schalter je Schirm, den legacy/App.jsx an der Aufrufstelle
//  liest : an = Maquette, aus = der bisherige Schirm (unverändert, als
//  Rückfall). Eine Zeile, um zurückzukehren.
// ============================================================
export { MQ2 } from "./mq.js";   // 08.11 MA-DESIGN-2c (ma-weg-direkt) : le schalter vit dans mq.js, App.jsx l'importe directement
export { Stunden, MQ2_MANQUE_STUNDEN } from "./stunden/Stunden.jsx";
export { Plan, MQ2_MANQUE_PLAN } from "./plan/Plan.jsx";
