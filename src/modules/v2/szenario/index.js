// ============================================================
//  V2 · R-B vague 2 — LA PORTE DU LOT SCÉNARIO. Clé `concept:v2_szenario_1216` (AUS) : éteinte, chaque entrée rend
//  `null` et rien n'est calculé. AUCUNE UI (maquette non validée). Personne n'importe ce fichier dans l'app :
//  clé AUS = l'app identique, à l'octet. Tout est calculé sur copie : rien n'est écrit, envoyé ni réservé.
// ============================================================
import { v2SzenarioAn, V2_SZENARIO_SCHALTER } from "./schalter.js";
import { gesamtPruefen, variante } from "./gesamt.js";
import { termineAusFenster, neueBaustellePruefen, vergleichAB } from "./neueBaustelle.js";
import { machbarkeitsNachweis, nachweisVeraltet } from "./nachweis.js";
import { kriseVerstehen, guenstigsterPlan, planBild, planeVergleichen, stresstest, expositionPruefen, chronik, entscheidungsBild } from "./krise.js";
import { ergebnisVerantwortung, ergebnisseAusGesamt, bueroZwilling, passationAnlegen, zugriff, rueckkehr, traegerWechsel } from "./profile.js";

export { V2_SZENARIO_SCHALTER, termineAusFenster };
const tor = (f) => (...a) => (v2SzenarioAn() ? f(...a) : null);
// §7.7
export const gesamtLage = tor(gesamtPruefen);
export const varianteBilden = tor(variante);
export const neueBaustelle = tor(neueBaustellePruefen);
export const abVergleich = tor(vergleichAB);
// §7.9
export const nachweis = tor(machbarkeitsNachweis);
export const nachweisPruefen = tor(nachweisVeraltet);
// §9
export const kriseLesen = tor(kriseVerstehen);
export const planSuchen = tor(guenstigsterPlan);
export const planZeigen = tor(planBild);
export const planeVergleich = tor(planeVergleichen);
export const belastungsprobe = tor(stresstest);
export const exposition = tor(expositionPruefen);
export const krisenChronik = tor(chronik);
export const entscheidung = tor(entscheidungsBild);
// §11
export const verantwortung = tor(ergebnisVerantwortung);
export const ergebnisse = tor(ergebnisseAusGesamt);
export const buero = tor(bueroZwilling);
export const vertretungAnlegen = tor(passationAnlegen);
export const vertretungZugriff = tor(zugriff);
export const vertretungRueckkehr = tor(rueckkehr);
export const traeger = tor(traegerWechsel);
