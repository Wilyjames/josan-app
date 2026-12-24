// Z4 · 24.12.2026 — UNE PERSONNE « ohne Satz » OU « ohne Akte » N'EST VRAIE QUE SI LE PERSONNEL EST LU.
//  Lecture tombée (app:stammdaten, taux) : chaque Schicht sortait à 0,00 € « ohne Satz » et chaque nom du
//  Postfach « Keine Mitarbeiter-Akte ». Ici la seule question : les Stammdaten et les taux sont-ils lus ?
import { leseFehlerFuer } from "../../lib/leseFehler.js";

export const PERSONAL_QUELLEN = Object.freeze(["app:stammdaten"]);
export const SATZ_QUELLEN = Object.freeze(["app:stammdaten", "state:lohnsaetze"]);
export const NICHT_GELESEN = "nicht gelesen";
export const PERSONAL_UNGELESEN = "Mitarbeiter nicht gelesen — ob ein Lohn gesperrt ist, steht erst danach hier.";
export const SATZ_UNGELESEN = "Mitarbeiter oder Stundensätze nicht gelesen — der Betrag steht erst danach hier.";

/** N6 24.12 : der Server verweigert die Sätze (403) — das ist kein Ausfall, sondern der Bereich des Lohnbüros. Nochmal laden hilft nicht, und der Schirm sagt es. */
export const satzOhneRecht = () => { const f = leseFehlerFuer("state:lohnsaetze"); return !!f && (f.abgelehnt === true || f.status === 403 || /42501|permission denied|kein (lese)?recht|keine berechtigung/i.test(f.roh || "")); };
export const NUR_LOHNBUERO = "nur Lohnbüro";
export const SATZ_OHNE_RECHT = "Stundensätze sieht nur das Lohnbüro. Hier stehen die Stunden; nach einem Betrag fragst du dort.";
export const satzWort = () => (satzOhneRecht() ? NUR_LOHNBUERO : NICHT_GELESEN);
export const satzSatz = () => (satzOhneRecht() ? SATZ_OHNE_RECHT : SATZ_UNGELESEN);

const ohnePersonal = (sd) => !((sd && sd.mitarbeiter) || []).length;
export const personalUngelesen = (sd) => ohnePersonal(sd) || !!leseFehlerFuer(PERSONAL_QUELLEN);
export const satzUngelesen = (sd) => ohnePersonal(sd) || !!leseFehlerFuer(SATZ_QUELLEN);
