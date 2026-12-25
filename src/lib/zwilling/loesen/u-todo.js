// ============================================================
//  DER ZWILLING LÖST · DIE AUFGABEN (JUMEAU-2, 25.12.2026) — Ursache `todo` : « aufgabe:<id> » (Kommunikation). Vorher standen sie alle unter « Leistungsnachweis fehlt ». PUR ; die Türen : u-todo-tueren.js.
//  Wer melden, prüfen oder weitergeben darf, sagt dieselbe Regel wie im Schirm Aufgaben (todo/aufgabe.js) ; ein Knopf, den sie ablehnt, steht nicht da.
// ============================================================
import { DIENST, viele } from "./vertrag.js";

const ist = (d) => /^aufgabe:./u.test(String((d && d.id) || "")), satz = (s) => () => s;
const T = { ursache: "todo", recht: null, passt: ist, einzeln: true }, namen = (dinge) => Object.fromEntries(dinge.map((d) => [d.id, d.name || ""]));
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), namen: namen(dinge), eingabe });
export const LOESUNGEN = Object.freeze([
  { ...T, id: "todo-erledigt", kann: "todoKannErledigen", args, haupt: true, porte: "todoErledigt", knopf: (n) => (n === 1 ? "Ist erledigt" : `Alle ${n} sind erledigt`), kurz: "Erledigt", wirkung: (n) => (n === 1 ? "Die Aufgabe gilt als erledigt. Wer sie gegeben hat, prüft sie." : "Die Aufgaben gelten als erledigt. Wer sie gegeben hat, prüft sie.") },
  { ...T, id: "todo-nachweis", kann: "todoKannNachweis", args, haupt: true, nurEinzeln: true, porte: "todoErledigt", eingabe: { art: "text", wort: "Was ist gemacht?" }, knopf: satz("Ist erledigt, mit Nachweis"), kurz: "Erledigt", wirkung: satz("Diese Aufgabe verlangt einen Nachweis. Dein Satz steht danach dabei.") },
  { ...T, id: "todo-erinnern", kann: "todoKannErinnern", args, haupt: true, porte: "todoErinnern", knopf: (n) => (n === 1 ? "Jetzt erinnern" : `An ${viele(n, "Aufgabe", "Aufgaben")} erinnern`), kurz: "Erinnern", wirkung: satz("Wer die Aufgabe hat, bekommt eine Nachricht. Jede Abteilung bekommt eine einzige, in der alles steht.") },
  { ...T, id: "todo-frist", kann: "todoKannAendern", args, haupt: false, nurEinzeln: true, porte: "todoFrist", eingabe: { art: "tag", wort: "Neue Frist" }, knopf: satz("Neue Frist geben"), wirkung: satz("Die Aufgabe bleibt, nur der Tag ändert sich.") },
  { ...T, id: "todo-weitergeben", kann: "todoKannAendern", args, haupt: false, nurEinzeln: true, porte: "todoWeiter", eingabe: { art: "wahl", wort: "An wen?", wahl: () => Object.entries(DIENST).map(([w, t]) => [w, t.replace(/^(die|das|den) /u, "")]) }, knopf: satz("Weitergeben"), wirkung: satz("Die Aufgabe gehört danach dieser Abteilung. Sie bekommt eine Nachricht.") },
]);
