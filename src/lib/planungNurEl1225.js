// ============================================================
//  PLANUNG UND LOHN (Chef, 25.12.2026, 14:56) — niemandem wird das Recht an seiner eigenen Arbeit genommen, und ein Auftrag an Wily IST die Bitte : jedes Fach plant wie
//  bisher, ein « Ja » führt aus. Der Schlüssel `planung:nur_einsatzleitung_1225` steuert nur noch, was ALLEIN läuft (Server, vernetzung/stufe.js). Hier : der eine Name des Schlüssels
//  und welche TÜR plant, welche den Lohn berührt (für die Listen und die Bänke). PUR.
// ============================================================

export const PLANUNG_NUR = "planung:nur_einsatzleitung_1225", ENTSCHEIDET = "Das entscheidet: Einsatzleitung.", PLANER = Object.freeze(["einsatzleiter", "master"]);
let forciert = null;
/** Nur für Bänke : true erzwingt die Regel vom Vormittag des 25.12. (nur die Einsatzleitung plant), null gibt die geltende zurück. */
export const planungNurSetzen = (an) => { forciert = an == null ? null : !!an; };
export const planungNurAn = () => forciert === true;
/** Darf dieses Profil in den Plan schreiben ? Sein Schreibrecht entscheidet, sonst nichts. */
export const darfPlanen = (drole) => !planungNurAn() || PLANER.includes(drole);

const PLANUNG = /^(?:planSchreiben|planSchichtAnlegen|planSatz\w*|planLetztes\w*|planSenden|planSchichtenSenden|planZuruecknehmen|planZusageErsatz|planUhrzeit\w*|planSakra\w*|pbVormerken|ersatzEinsetzen|zielPlanUebernehmen|wochenzielSetzen|fahrzeug(?:Ab1225|Periode|Tausch1225|Wegnehmen|AnfrageEntscheiden)|fahrten(?:Planen|Anpassen)|fahrt(?:Bestaetigen|Anlegen|VonHandMitfahrer|(?:Angaben|Fahrer|Mitfahrer|Plaetze|Wagen)Setzen)|unterkunft(?:Belegen|BettSetzen|EinzugSetzen|Auszug|Verlaengern|AufenthaltStornieren|AufenthaltBestaetigen|Zuruecknehmen)|rs(?:BedarfGeben|ErsatzGeben|WunschGeben|FahrtWagen|FahrzeugTauschen)|fa(?:Auto|FahrzeugGeben|NeuerFahrer|PlatzFrei)|bt(?:FreiesBett|Umzug|Gilt))$/u;
const LOHN = /^(?:(?:lohn|loehne|vorschuss|azk|einbehaltung|aufrechnung|abrechnung|pfaendung|stundensatz|stundenAbrechnen|istZeit|istNachPlan|istWocheFreigeben|vmaRegel|sonderfallSetzen|urlaubkuerzung|bueroStunden|bueroMonat)\w*|monat(?:Schliessen|Oeffnen|WiederOeffnen))$/u;
/** Ausgeben, was schon geplant ist, umlagern, mieten (20261224020300) : das Fach. */
const NEBENAN = /^(?:material(?:Ausgeben|Umlagern)|vorschlag(?:Uebernehmen|Korrigieren1225)|mieteAnlegen|pbAusgeben|rs(?:Ausgeben|MeldungAusgeben|Umbuchen|UebergabeNeu))$/u;
const NICHT = /(?:Erinnern|Anfragen|Aufgabe|Mitteilen|Fragen)$/u;

/** « planung », « lohn », « nebenan » oder null. */
export const tuerArt = (porte) => { const p = String(porte || ""); return !p || NICHT.test(p) ? null : PLANUNG.test(p) ? "planung" : LOHN.test(p) ? "lohn" : NEBENAN.test(p) ? "nebenan" : null; };
