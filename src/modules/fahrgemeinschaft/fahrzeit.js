// ============================================================
//  FAHRGEMEINSCHAFT — LA RÈGLE DU TEMPS DE TRAJET DE LA MAISON, en un seul endroit (K8, 23.12.2026). PUR.
//  §6.6 et §12 : 50 km/h de moyenne, et 15 minutes de marge avant la Schicht. Une ESTIMATION, à dire « geschätzt » à l'écran.
//  L'analyse des Fahrgemeinschaften, leurs Szenarien et la visite du Planspiel la prennent ici ; personne ne la recopie.
// ============================================================
export const FAHRT_REGEL = Object.freeze({ kmh: 50, puffer: 15 });
/** Le trajet seul, en minutes. */
export const fahrMinuten = (km) => Math.round(km / FAHRT_REGEL.kmh * 60);
/** Du départ recommandé au début de la Schicht : le trajet et la marge. */
export const vorlaufMinuten = (km) => fahrMinuten(km) + FAHRT_REGEL.puffer;
