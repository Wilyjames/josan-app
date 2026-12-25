// 25.12.2026 · ZWILLING-SMART-2 — DIE EINE REGEL DER APP : ordre du Chef, 13:18, « Tout ce qui touche la planification, que ce soit les véhicules, le matériel, le personnel … Seul le Einsatzleiter peut planifier. »
// Der Server weist das Ja der anderen schon ab (Migration 20261224019800, dieselben zwei Profile). Hier fällt für sie der Knopf weg, der entscheidet, wer wohin geht ; der Vorschlag bleibt lesbar
// und geht als Aufgabe an die Einsatzleitung. Wer etwas ausführt oder pflegt (geplantes Material ausgeben, TÜV, Panne, Vertrag, Zustand), behält seine Knöpfe. Schalter aus : wie vorher. Kein Recht wird hier vergeben.
// Auch die Stadt fragt hier (planspielFassung/rechte/planspielRechte.js, JUMEAU-1).
import { schalterAn } from "../schalterKarte.js";

export const PLANUNG_NUR = "planung:nur_einsatzleitung_1225", ENTSCHEIDET = "Das entscheidet: Einsatzleitung.";
const PLANER = Object.freeze(["einsatzleiter", "master"]);
let forciert = null;
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export const planungNurSetzen = (an) => { forciert = an == null ? null : !!an; };
export function planungNurAn(an = schalterAn) { if (forciert !== null) return forciert; try { return an(PLANUNG_NUR) === true; } catch { return false; } }
/** Plant dieses Profil, gleich wie der Schalter steht ? (Wily fragt so und liest den Schalter selbst) */
export const planer = (drole) => PLANER.includes(drole);
/** Darf dieses Profil planen ? (zusätzlich zu seinem Schreibrecht) */
export const darfPlanen = (drole, an = schalterAn) => !planungNurAn(an) || planer(drole);

/** Die Türen des Zwillings, die entscheiden, wer wohin geht → was dort entschieden wird. Eine neue Tür dieser Art gehört hier hinein.
 *  Was ausführt oder pflegt, was schon geplant ist (Werkstatt, TÜV, Ausgabe aus dem Lager, Auszug, « Richtiges Bett wählen » bei zwei Buchungen), bleibt beim Dienst (FONCTIONS-1). */
export const PLAN_TUEREN = Object.freeze({
  ersatzEinsetzen: "plan", planSakra: "plan", planSchichtenSenden: "plan", planUhrzeit: "plan", planZusageErsatz: "plan", vorgangErsatz: "plan", pbVormerken: "plan",
  btFreiesBett: "bett", btUmzug: "bett", wfBettBuchen: "bett",
  faNeuerFahrer: "fahrt", faPlatzFrei: "fahrt", faVorschlagWeg: "fahrt", wfFahrer: "fahrt", wfFahrten: "fahrt",
  faAuto: "fahrzeug", faFahrzeugGeben: "fahrzeug", rsBedarfGeben: "fahrzeug", rsErsatzGeben: "fahrzeug", rsFahrtWagen: "fahrzeug", rsFahrzeugTauschen: "fahrzeug", rsWunschGeben: "fahrzeug", rsWunschNein: "fahrzeug",
  rsUmbuchen: "material",
});
const plantWas = (porte) => (Object.hasOwn(PLAN_TUEREN, String(porte)) ? PLAN_TUEREN[porte] : "");
/** Entscheidet hinter dieser Tür nur die Einsatzleitung ? Darf sie dort selbst nicht schreiben (Fuhrpark, Stand 25.12.), geht ihr Entscheid als Aufgabe an den Dienst (u-aufgabe.js), nicht im Kreis. */
export const nurPlaner = (porte) => !!plantWas(porte) && planungNurAn();
const KEINE_ZUTEILUNG = ["rsWunschNein", "faVorschlagWeg"];
/** Teilt diese Lösung etwas zu ? « fahrzeug », « bett », « fahrt » oder "". Ein Nein teilt nichts zu. */
export const teiltZu = (l) => { const w = l && !KEINE_ZUTEILUNG.includes(l.porte) ? plantWas(l.porte) : ""; return w === "plan" || w === "material" ? "" : w; };

/** Dieselbe Frage für die Türen von Wily (S1, voll1224) : « planung », « lohn » oder null. */
const WILY_PLANT = /^(?:planSchreiben|planSchichtAnlegen|planSatz\w*|planLetztes\w*|planSenden|planZuruecknehmen|planUhrzeit\w*|planSakra\w*|zielPlanUebernehmen|wochenzielSetzen|vorschlag(?:Uebernehmen|Korrigieren1225)|fahrzeug(?:Ab1225|Periode|Tausch1225|Wegnehmen|AnfrageEntscheiden)|fahrten(?:Planen|Anpassen)|fahrt(?:Bestaetigen|Anlegen|VonHandMitfahrer|(?:Angaben|Fahrer|Mitfahrer|Plaetze|Wagen)Setzen)|unterkunft(?:Belegen|BettSetzen|EinzugSetzen|Auszug|Verlaengern|AufenthaltStornieren|AufenthaltBestaetigen|Zuruecknehmen)|material(?:Ausgeben|Umlagern))$/u;
const LOHN = /^(?:(?:lohn|loehne|vorschuss|azk|einbehaltung|aufrechnung|abrechnung|pfaendung|stundensatz|stundenAbrechnen|istZeit|istNachPlan|istWocheFreigeben|vmaRegel|sonderfallSetzen|urlaubkuerzung|bueroStunden|bueroMonat)\w*|monat(?:Schliessen|Oeffnen|WiederOeffnen))$/u;
const NICHT = /(?:Erinnern|Anfragen|Aufgabe|Mitteilen|Fragen)$/u;
export const tuerArt = (porte) => { const p = String(porte || ""); return !p || NICHT.test(p) ? null : plantWas(p) || WILY_PLANT.test(p) ? "planung" : LOHN.test(p) ? "lohn" : null; };
/** Darf dieses Profil durch diese Tür ? Ohne Profil entscheidet der Server. */
export const tuerOffen = (porte, drole) => !drole || darfPlanen(drole) || tuerArt(porte) !== "planung";
