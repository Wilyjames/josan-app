// ============================================================
//  DER ZWILLING LÖST · TANKBELEG UND LEISTUNGSNACHWEIS ANFORDERN (JUMEAU-1, 24.12.2026 ; Chef : « 6 Personen jetzt erinnern »). PUR. Türen : u-erinnern-tueren.js
//  Die anderen Wege (selbst eintragen, verloren, …) schreiben A4 (Beleg) und S2 (Nachweis) in ihren Dateien.
// ============================================================
import { personenZahl, viele } from "./vertrag.js";

/** Was die Tür vorher gelesen hat : { [ding.id]: { an: [[id, Name]] } | { grund } }. Der Knopf nennt dann genau die Personen, die eine Nachricht bekommen (Sakra, sonst das Team), nicht alle in der Schicht. */
const WISSEN = new Map(); export const lnWissenSetzen = (je) => { for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); };
const gelesen = (dinge) => { const l = dinge.map((d) => WISSEN.get(d.id)); return l.length && l.every((w) => w && w.an) ? [{ leute: [...new Set(l.flatMap((w) => w.an.map(([id]) => id)))], namen: [...new Set(l.flatMap((w) => w.an.map(([, name]) => name)))] }] : dinge; };

const einName = (dinge) => { const s = new Set(dinge.flatMap((d) => d.namen || [])); return s.size === 1 ? [...s][0] : ""; };
/** « 6 Personen jetzt erinnern », « Mara Beispiel jetzt erinnern », ohne bekannte Person « 19 Tankbelege jetzt anfordern » */
const wort = (n, dinge, ein, mehr) => { const p = personenZahl(dinge); return p > 1 ? `${p} Personen jetzt erinnern` : p === 1 && einName(dinge) ? `${einName(dinge)} jetzt erinnern` : p === 1 ? "1 Person jetzt erinnern" : `${viele(n, ein, mehr)} jetzt anfordern`; };

/** Da liegt schon einer : dann hilft keine Erinnerung, sondern ein Urteil (« Geprüft, annehmen », u-nachweise.js). */
const LIEGT = /nicht geprüft|wartet auf (?:die |eine )?Prüfung|zu prüfen/iu;

export const LOESUNGEN = Object.freeze([
  { id: "beleg-erinnern", ursache: "beleg", haupt: true, einzeln: true, kurz: "Erinnern", recht: ["kraftstoff", "lohn"], porte: "belegErinnern", passt: (d) => /^anfrage:/.test(d.id),
    knopf: (n, d) => wort(n, d, "Tankbeleg", "Tankbelege"), wirkung: (n) => (n === 1 ? "Die Person bekommt eine Nachricht mit Betrag und Tag." : `Jede Person bekommt eine Nachricht. Darin stehen alle ihre fehlenden Tankbelege, zusammen ${n}.`) },
  { id: "ln-erinnern", ursache: "ln", haupt: true, einzeln: true, kurz: "Erinnern", recht: ["ln", "ln_anforderung"], porte: "lnErinnern", wissen: "lnWissen", passt: (d) => !LIEGT.test(d.grund || "") && !(WISSEN.get(d.id) || {}).grund && /^((ln|schicht):(\d{4}-\d\d-\d\d:)?\d+-\d$|ln-woche:\d{4}-\d\d-\d\d:\d+(:|$))/.test(d.id),
    knopf: (n, d) => wort(n, gelesen(d), "Leistungsnachweis", "Leistungsnachweise"), wirkung: (n) => (n === 1 ? "Wer den Nachweis schuldet, bekommt eine Nachricht mit Baustelle und Tag: Sakra, sonst das Team." : `Wer einen Nachweis schuldet, bekommt eine Nachricht mit allen seinen Baustellen und Tagen, zusammen ${n}.`) },
]);
