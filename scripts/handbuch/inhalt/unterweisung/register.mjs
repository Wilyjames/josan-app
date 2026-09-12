// ============================================================
//  Unterweisungen — le registre des quatorze profils.
//  L'ordre de ce tableau est l'ordre du sommaire.
// ============================================================
import U_MITARBEITER from "./u-mitarbeiter.mjs";
import U_SAKRA from "./u-sakra.mjs";
import U_EINSATZLEITER from "./u-einsatzleiter.mjs";
import U_TEAMLEITER from "./u-teamleiter.mjs";
import U_CHEFIN from "./u-chefin.mjs";
import U_MASTER from "./u-master.mjs";
import U_KRAFTSTOFF from "./u-kraftstoff.mjs";
import U_FUHRPARK from "./u-fuhrpark.mjs";
import U_MATERIAL from "./u-material.mjs";
import U_LNB from "./u-lnb.mjs";
import U_VERWALTUNG from "./u-verwaltung.mjs";
import U_LOHN from "./u-lohn.mjs";
import U_STATISTIKER from "./u-statistiker.mjs";
import U_PROJEKTMANAGER from "./u-projektmanager.mjs";
// 11.09.2026 : deux profils a part entiere oublies au premier jet, parce que
// la collection des notices les traite en modules transversaux.
import U_UNTERKUNFT from "./u-unterkunft.mjs";
import U_FAHRGEMEINSCHAFT from "./u-fahrgemeinschaft.mjs";

export const PROFILE_UNTERWEISUNG = [
  U_MITARBEITER, U_SAKRA, U_EINSATZLEITER, U_TEAMLEITER, U_CHEFIN, U_MASTER,
  U_KRAFTSTOFF, U_FUHRPARK, U_MATERIAL, U_LNB, U_VERWALTUNG, U_LOHN,
  U_STATISTIKER, U_PROJEKTMANAGER, U_UNTERKUNFT, U_FAHRGEMEINSCHAFT,
];
