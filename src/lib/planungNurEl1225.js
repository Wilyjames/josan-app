// ============================================================
//  NUR DIE EINSATZLEITUNG PLANT (Chef, 25.12.2026) — welche TÜR plant, welche den Lohn berührt, und wer planen darf. Eine Liste für Wily (voll1224/nurVorschlag1225.js)
//  und für die Knöpfe des Zwillings (zwilling/loesen/register.js). Schlüssel `planung:nur_einsatzleitung_1225`, derselbe wie auf dem Server ; aus : wie gestern. PUR.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

/** Der eine Schlüssel und die zwei Profile. Wer diese Regel braucht, liest sie hier (zwilling/planungNur1225.js, autopilotPlanung, planspielFassung, vernetzung reichen sie nur weiter). */
export const PLANUNG_NUR = "planung:nur_einsatzleitung_1225", ENTSCHEIDET = "Das entscheidet: Einsatzleitung.", PLANER = Object.freeze(["einsatzleiter", "master"]);
let forciert = null;
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export const planungNurSetzen = (an) => { forciert = an == null ? null : !!an; };
export function planungNurAn(lies = schalterAn) { if (forciert !== null) return forciert; try { return lies(PLANUNG_NUR) === true; } catch { return false; } }
/** Darf dieses Profil in den Plan schreiben ? (zusätzlich zu seinem Schreibrecht ; Schlüssel aus : ja) */
export const darfPlanen = (drole, lies = schalterAn) => !planungNurAn(lies) || PLANER.includes(drole);

const PLANUNG = /^(?:planSchreiben|planSchichtAnlegen|planSatz\w*|planLetztes\w*|planSenden|planSchichtenSenden|planZuruecknehmen|planZusageErsatz|planUhrzeit\w*|planSakra\w*|pbVormerken|ersatzEinsetzen|zielPlanUebernehmen|wochenzielSetzen|fahrzeug(?:Ab1225|Periode|Tausch1225|Wegnehmen|AnfrageEntscheiden)|fahrten(?:Planen|Anpassen)|fahrt(?:Bestaetigen|Anlegen|VonHandMitfahrer|(?:Angaben|Fahrer|Mitfahrer|Plaetze|Wagen)Setzen)|unterkunft(?:Belegen|BettSetzen|EinzugSetzen|Auszug|Verlaengern|AufenthaltStornieren|AufenthaltBestaetigen|Zuruecknehmen)|rs(?:BedarfGeben|ErsatzGeben|WunschGeben|FahrtWagen|FahrzeugTauschen)|fa(?:Auto|FahrzeugGeben|NeuerFahrer|PlatzFrei)|bt(?:FreiesBett|Umzug|Gilt))$/u;
const LOHN = /^(?:(?:lohn|loehne|vorschuss|azk|einbehaltung|aufrechnung|abrechnung|pfaendung|stundensatz|stundenAbrechnen|istZeit|istNachPlan|istWocheFreigeben|vmaRegel|sonderfallSetzen|urlaubkuerzung|bueroStunden|bueroMonat)\w*|monat(?:Schliessen|Oeffnen|WiederOeffnen))$/u;
/** Ausgeben, was schon geplant ist, umlagern, mieten (20261224020300) : immer eine Karte mit eigenem Druck ; das Ja bleibt beim Fach. */
const NEBENAN = /^(?:material(?:Ausgeben|Umlagern)|vorschlag(?:Uebernehmen|Korrigieren1225)|mieteAnlegen|pbAusgeben|rs(?:Ausgeben|MeldungAusgeben|Umbuchen|UebergabeNeu))$/u;
const NICHT = /(?:Erinnern|Anfragen|Aufgabe|Mitteilen|Fragen)$/u;

/** « planung », « lohn », « nebenan » oder null. */
export const tuerArt = (porte) => { const p = String(porte || ""); return !p || NICHT.test(p) ? null : PLANUNG.test(p) ? "planung" : LOHN.test(p) ? "lohn" : NEBENAN.test(p) ? "nebenan" : null; };
/** Darf dieses Profil durch diese Tür ? Ohne Profil entscheidet der Server. */
export const tuerOffen = (porte, drole) => !drole || darfPlanen(drole) || tuerArt(porte) !== "planung";
