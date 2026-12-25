// 25.12.2026 · ZWILLING-SMART-2 — DIE EINE REGEL DER APP : ordre du Chef, 13:18, « Tout ce qui touche la planification, que ce soit les véhicules, le matériel, le personnel … Seul le Einsatzleiter peut planifier. »
// Der Server weist das Ja der anderen schon ab (Migration 20261224019800, dieselben zwei Profile). Hier fällt für sie der Knopf weg, der entscheidet, wer wohin geht ; der Vorschlag bleibt lesbar
// und geht als Aufgabe an die Einsatzleitung. Wer etwas ausführt oder pflegt (geplantes Material ausgeben, TÜV, Panne, Vertrag, Zustand), behält seine Knöpfe. Schalter aus : wie vorher. Kein Recht wird hier vergeben.
// Auch die Stadt fragt hier (planspielFassung/rechte/planspielRechte.js, JUMEAU-1).
import { darfSchreiben, schreibRechteAktuell } from "../roles.js";
import { schalterAn } from "../schalterKarte.js";

export const PLANUNG_NUR = "planung:nur_einsatzleitung_1225", ENTSCHEIDET = "Das entscheidet: Einsatzleitung.";
const PLANER = Object.freeze(["einsatzleiter", "master"]);
let forciert = null;
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export const planungNurSetzen = (an) => { forciert = an == null ? null : !!an; };
export function planungNurAn(an = schalterAn) { if (forciert !== null) return forciert; try { return an(PLANUNG_NUR) === true; } catch { return false; } }
/** Darf dieses Profil planen ? (zusätzlich zu seinem Schreibrecht) */
export const darfPlanen = (drole, an = schalterAn) => !planungNurAn(an) || PLANER.includes(drole);

/** Die Türen des Zwillings, die entscheiden, wer wohin geht → ihr Bereich. Eine neue Tür dieser Art gehört hier hinein. */
export const PLAN_TUEREN = Object.freeze({
  ersatzEinsetzen: "plan", planSakra: "plan", planSchichtenSenden: "plan", planUhrzeit: "plan", planZusageErsatz: "plan", vorgangErsatz: "plan", pbVormerken: "plan",
  btFreiesBett: "unterkunft", btUmzug: "unterkunft", btGilt: "unterkunft", wfBettBuchen: "unterkunft",
  faAuto: "fahrgemeinschaft", faNeuerFahrer: "fahrgemeinschaft", faPlatzFrei: "fahrgemeinschaft", faVorschlagWeg: "fahrgemeinschaft", rsFahrtWagen: "fahrgemeinschaft", wfFahrer: "fahrgemeinschaft", wfFahrten: "fahrgemeinschaft",
  faFahrzeugGeben: "fuhrpark", rsBedarfGeben: "fuhrpark", rsErsatzGeben: "fuhrpark", rsFahrzeugTauschen: "fuhrpark", rsWunschGeben: "fuhrpark", rsWunschNein: "fuhrpark",
  rsUmbuchen: "material",
});
/** Entscheidet hinter dieser Tür nur die Einsatzleitung ? Kann sie dort selbst nicht schreiben (Fuhrpark, Stand 25.12.), bleibt der Knopf beim Dienst : sonst könnte es niemand mehr, und die Aufgabe ginge im Kreis. */
export function nurPlaner(porte, rechte = schreibRechteAktuell()) {
  const b = Object.hasOwn(PLAN_TUEREN, String(porte)) ? PLAN_TUEREN[porte] : ""; if (!b || !planungNurAn()) return false; try { return darfSchreiben(b, "einsatzleiter", rechte || undefined) === true; } catch { return false; }
}
