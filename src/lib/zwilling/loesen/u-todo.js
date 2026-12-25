// ============================================================
//  DER ZWILLING LÖST · DIE AUFGABEN (JUMEAU-2, 25.12.2026) — Ursache `todo` : « aufgabe:<id> » (Kommunikation). Vorher standen sie alle unter « Leistungsnachweis fehlt ». PUR ; die Tür : u-todo-tueren.js.
//  Erledigt, Erinnern, Frist und Weitergeben stehen für jede Aufgabe in u-vorgang.js. Hier nur, was dort fehlt : die Aufgabe, die einen Nachweis verlangt.
//  Wer melden, prüfen oder weitergeben darf, sagt dieselbe Regel wie im Schirm Aufgaben (todo/aufgabe.js) ; ein Knopf, den sie ablehnt, steht nicht da.
// ============================================================
const ist = (d) => /^aufgabe:./u.test(String((d && d.id) || "")), satz = (s) => () => s;
const T = { ursache: "todo", recht: null, passt: ist, einzeln: true }, namen = (dinge) => Object.fromEntries(dinge.map((d) => [d.id, d.name || ""]));
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), namen: namen(dinge), eingabe });
export const LOESUNGEN = Object.freeze([
  { ...T, id: "todo-nachweis", kann: "todoKannNachweis", args, haupt: true, nurEinzeln: true, porte: "todoErledigt", eingabe: { art: "text", wort: "Was ist gemacht?" }, knopf: satz("Ist erledigt, mit Nachweis"), kurz: "Erledigt", wirkung: satz("Diese Aufgabe verlangt einen Nachweis. Dein Satz steht danach dabei.") },
]);
