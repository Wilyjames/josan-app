// Z4 · 24.12.2026 — UNE PERSONNE « ohne Satz » OU « ohne Akte » N'EST VRAIE QUE SI LE PERSONNEL EST LU.
//  Lecture tombée (app:stammdaten, taux) : chaque Schicht sortait à 0,00 € « ohne Satz » et chaque nom du
//  Postfach « Keine Mitarbeiter-Akte ». Ici la seule question : les Stammdaten et les taux sont-ils lus ?
import { leseFehlerFuer } from "../../lib/leseFehler.js";

export const PERSONAL_QUELLEN = Object.freeze(["app:stammdaten"]);
export const SATZ_QUELLEN = Object.freeze(["app:stammdaten", "state:lohnsaetze"]);
export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_SICHTBAR = "nicht sichtbar";   // das Profil liest keine Sätze : kein Ausfall
export const PERSONAL_UNGELESEN = "Mitarbeiter nicht gelesen — ob ein Lohn gesperrt ist, steht erst danach hier.";
export const SATZ_UNGELESEN = "Mitarbeiter oder Stundensätze nicht gelesen — der Betrag steht erst danach hier.";

const ohnePersonal = (sd) => !((sd && sd.mitarbeiter) || []).length;
export const personalUngelesen = (sd) => ohnePersonal(sd) || !!leseFehlerFuer(PERSONAL_QUELLEN);
export const satzUngelesen = (sd) => ohnePersonal(sd) || !!leseFehlerFuer(SATZ_QUELLEN);
