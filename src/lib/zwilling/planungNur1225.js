// 25.12.2026 · ZWILLING-SMART-2 — Ordre du Chef, 13:18 : « Seul le Einsatzleiter peut planifier. » Der Server weist das Ja der anderen schon ab (Migration 20261224019800, dieselben zwei Profile) ;
// hier fällt für sie der Knopf weg, der etwas in den Plan schreiben würde. Der Vorschlag mit den Namen bleibt lesbar und geht als Aufgabe an die Einsatzleitung. Schalter aus : wie vorher. Kein Recht wird hier vergeben.
import { schalterAn } from "../schalterKarte.js";

export const PLANUNG_NUR = "planung:nur_einsatzleitung_1225", ENTSCHEIDET = "Das entscheidet: Einsatzleitung.";
const PLANER = Object.freeze(["einsatzleiter", "master"]);
let forciert = null;
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export const planungNurSetzen = (an) => { forciert = an == null ? null : !!an; };
export function planungNurAn() { if (forciert !== null) return forciert; try { return schalterAn(PLANUNG_NUR) === true; } catch { return false; } }
/** Darf dieses Profil einen Vorschlag des Zwillings in den Plan übernehmen ? (zusätzlich zu seinem Schreibrecht) */
export const darfPlanen = (drole) => !planungNurAn() || PLANER.includes(drole);
