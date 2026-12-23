// ============================================================
//  RECHTE-1223 (ordre du Chef, 23.12.2026, 14:53) — QUI RÈGLE LE PLANSPIEL, dit de la même façon sur chaque écran.
//  Clé `planspiel:rechte_1223` (celle du serveur, migration 20261223661000). AUS : chaque fonction rend la valeur d'hier, telle quelle.
//  AN : Soll, Abläufe (Stufen, Ketten, an / aus, Schutzregler) et moteurs → planspiel.tief (l'Administrator seul) ;
//       Fristen, Vertretung, Zuständigkeiten → planspiel.einstellen, déjà dit par le serveur (darf_regeln) ; Szenarien → planspiel.simulieren.
//  Le serveur juge ; ici on évite seulement un bouton qu'il refuserait. Là où sa lecture porte sa propre marque, c'est elle qui compte.
// ============================================================
import { schalterAn } from "./schalterKarte.js";   // le lecteur pur, posé par backendFlag.js : les règles (eskalationKette, rejeuReglage …) restent sans réseau ni écran
import { hatRecht } from "./rechte.js";
import { kontoProfile } from "./lohnKontoProfile.js";
import { verlaufAkteur } from "./akteurKarte.js";

export const PLANSPIEL_RECHTE_SCHALTER = "planspiel:rechte_1223";
export const NUR_ANSEHEN = "Nur ansehen. Freigeben kann der Administrator.";
const SIMULIEREN = Object.freeze(["master", "chefin", "einsatzleiter"]);

export function planspielRechteAn() { try { return schalterAn(PLANSPIEL_RECHTE_SCHALTER) === true; } catch { return false; } }

/** Les profils du compte, comme le serveur les compte ; hors session : le profil de l'onglet (hatRecht). */
function meine() { try { const a = verlaufAkteur(); return a && a.drole ? kontoProfile(a.drole) : undefined; } catch { return undefined; } }
const recht = (name, standard) => { try { return hatRecht(name, meine(), standard) === true; } catch { return false; } };

export const tiefRecht = () => recht("planspiel.tief", ["master"]);
/** Soll, Abläufe, moteurs. `gestern` : ce que l'écran croyait hier. */
export const tiefDarf = (gestern) => (planspielRechteAn() ? tiefRecht() : gestern);
/** Fristen, Vertretung, Zuständigkeiten : le même droit que le serveur lit (darf_regeln). */
export const einstellenDarf = (gestern) => (planspielRechteAn() ? recht("planspiel.einstellen", SIMULIEREN) : gestern);
/** Reprendre ou garder un Szenario. */
export const simulierenDarf = (gestern) => (planspielRechteAn() ? recht("planspiel.lesen", SIMULIEREN) && recht("planspiel.simulieren", SIMULIEREN) : gestern);
/** Le texte d'un refus ou d'une lecture seule : hier, ou la phrase commune. */
export const nurAnsehen = (gestern) => (planspielRechteAn() ? NUR_ANSEHEN : gestern);
/** Pour une carte qui porte déjà un état « gesperrt » : la phrase si la personne ne règle pas, sinon null. */
export const tiefZu = () => (planspielRechteAn() && !tiefRecht() ? NUR_ANSEHEN : null);
