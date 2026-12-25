// ============================================================
//  NUR DIE EINSATZLEITUNG PLANT (Chef, 25.12.2026) — welche TÜR plant, welche den Lohn berührt, und wer planen darf. Eine Liste für Wily (voll1224/nurVorschlag1225.js)
//  und für die Knöpfe des Zwillings (zwilling/loesen/register.js). Schlüssel `planung:nur_einsatzleitung_1225`, derselbe wie auf dem Server ; aus : wie gestern. PUR.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const NUR_EL_SCHALTER = "planung:nur_einsatzleitung_1225";
export const nurVorschlagAn = () => { try { return schalterAn(NUR_EL_SCHALTER) === true; } catch { return false; } };
export const darfPlanen = (drole) => drole === "einsatzleiter" || drole === "master";

const PLANUNG = /^(?:planSchreiben|planSchichtAnlegen|planSatz\w*|planLetztes\w*|planSenden|planSchichtenSenden|planZuruecknehmen|planZusageErsatz|planUhrzeit\w*|planSakra\w*|pbVormerken|pbAusgeben|ersatzEinsetzen|zielPlanUebernehmen|wochenzielSetzen|vorschlag(?:Uebernehmen|Korrigieren1225)|fahrzeug(?:Ab1225|Periode|Tausch1225|Wegnehmen|AnfrageEntscheiden)|fahrten(?:Planen|Anpassen)|fahrt(?:Bestaetigen|Anlegen|VonHandMitfahrer|(?:Angaben|Fahrer|Mitfahrer|Plaetze|Wagen)Setzen)|unterkunft(?:Belegen|BettSetzen|EinzugSetzen|Auszug|Verlaengern|AufenthaltStornieren|AufenthaltBestaetigen|Zuruecknehmen)|material(?:Ausgeben|Umlagern)|rs(?:BedarfGeben|ErsatzGeben|WunschGeben|FahrtWagen|FahrzeugTauschen|Ausgeben|MeldungAusgeben|Umbuchen|UebergabeNeu)|fa(?:Auto|FahrzeugGeben|NeuerFahrer|PlatzFrei)|bt(?:FreiesBett|Umzug|Gilt))$/u;
const LOHN = /^(?:(?:lohn|loehne|vorschuss|azk|einbehaltung|aufrechnung|abrechnung|pfaendung|stundensatz|stundenAbrechnen|istZeit|istNachPlan|istWocheFreigeben|vmaRegel|sonderfallSetzen|urlaubkuerzung|bueroStunden|bueroMonat)\w*|monat(?:Schliessen|Oeffnen|WiederOeffnen))$/u;
const NICHT = /(?:Erinnern|Anfragen|Aufgabe|Mitteilen|Fragen)$/u;

/** « planung », « lohn » oder null. */
export const tuerArt = (porte) => { const p = String(porte || ""); return !p || NICHT.test(p) ? null : PLANUNG.test(p) ? "planung" : LOHN.test(p) ? "lohn" : null; };
/** Darf dieses Profil durch diese Tür ? Ohne Profil entscheidet der Server. */
export const tuerOffen = (porte, drole) => !drole || darfPlanen(drole) || !nurVorschlagAn() || tuerArt(porte) !== "planung";
