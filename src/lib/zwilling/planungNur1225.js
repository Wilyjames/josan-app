// 25.12.2026 · ZWILLING-SMART-2 — Ordre du Chef, 13:18 : « Seul le Einsatzleiter peut planifier. » Der Server weist das Ja der anderen schon ab (Migration 20261224019800, dieselben zwei Profile) ;
// hier fällt für sie der Knopf weg, der etwas in den Plan schreiben würde. Der Vorschlag mit den Namen bleibt lesbar und geht als Aufgabe an die Einsatzleitung. Schalter aus : wie vorher. Kein Recht wird hier vergeben.
// Die Regel selbst steht in lib/planungNurEl1225.js (eine Quelle, S1 25.12.) ; diese Datei reicht sie weiter.
export { PLANUNG_NUR, ENTSCHEIDET, planungNurSetzen, planungNurAn, darfPlanen } from "../planungNurEl1225.js";
