// RECHTE-1223 · la clé et la phrase, sans aucun import : pour les lecteurs purs du Planspiel, qui ne reçoivent que la carte des clés.
// Le jugement (droits du compte connecté) est dans planspielRecht1223.js.
export const PLANSPIEL_RECHTE_SCHALTER = "planspiel:rechte_1223";
export const PLANSPIEL_PULT_SCHALTER = "planspiel:rechte_pult_1223";   // la page du Planspiel elle-même : clé à part, AUS
export const NUR_ANSEHEN = "Nur ansehen. Freigeben kann der Administrator.";
/** Les deux clés lues dans une carte read_from déjà donnée (`quellen.karte`). */
export const rechteInKarte = (karte) => !!karte && typeof karte === "object" && karte[PLANSPIEL_RECHTE_SCHALTER] === "an" && karte[PLANSPIEL_PULT_SCHALTER] === "an";
/** Qui règle Soll, Abläufe et moteurs, pour un profil et une carte donnés ; clé AUS : la Geschäftsführung, comme hier. */
export const tiefProfil = (karte, profil) => profil === (rechteInKarte(karte) ? "master" : "chefin");
/** Qui règle Fristen, Vertretung et Zuständigkeiten, clé AN (planspiel.einstellen, au départ). */
export const EINSTELLEN_PROFILE = Object.freeze(["master", "chefin", "einsatzleiter"]);
/** La phrase d'une lecture seule : hier, ou la phrase commune. */
export const satzAus = (karte, gestern) => (rechteInKarte(karte) ? NUR_ANSEHEN : gestern);
