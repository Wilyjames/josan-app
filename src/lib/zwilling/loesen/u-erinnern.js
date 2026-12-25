// ============================================================
//  DER ZWILLING LÖST · TANKBELEG UND LEISTUNGSNACHWEIS ANFORDERN (JUMEAU-1, 24.12.2026 ; Chef : « 6 Personen jetzt erinnern »). PUR. Türen : u-erinnern-tueren.js
//  Die anderen Wege (selbst eintragen, verloren, …) schreiben A4 (Beleg) und S2 (Nachweis) in ihren Dateien.
// ============================================================
import { personenZahl, viele } from "./vertrag.js"; import { lnNur, lnStand } from "./lnStand.js";

/** Was die Tür vorher gelesen hat : { [ding.id]: { an: [[id, Name]] } | { grund } }. Der Knopf nennt dann genau die Personen, die eine Nachricht bekommen (Sakra, sonst das Team), nicht alle in der Schicht. */
const WISSEN = new Map(); export const lnWissenSetzen = (je) => { for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); };
const gelesen = (dinge) => { const l = dinge.map((d) => WISSEN.get(d.id)); return l.length && l.every((w) => w && w.an) ? [{ leute: [...new Set(l.flatMap((w) => w.an.map(([id]) => id)))], namen: [...new Set(l.flatMap((w) => w.an.map(([, name]) => name)))] }] : dinge; };

const einName = (dinge) => { const s = new Set(dinge.flatMap((d) => d.namen || [])); return s.size === 1 ? [...s][0] : ""; };
/** « 6 Personen jetzt erinnern », « Mara Beispiel jetzt erinnern », ohne bekannte Person « 19 Tankbelege jetzt anfordern » */
const wort = (n, dinge, ein, mehr) => { const p = personenZahl(dinge); return p > 1 ? `${p} Personen jetzt erinnern` : p === 1 && einName(dinge) ? `${einName(dinge)} jetzt erinnern` : p === 1 ? "1 Person jetzt erinnern" : `${viele(n, ein, mehr)} jetzt anfordern`; };

/** Je Stand sein Wort (JUMEAU-3, 25.12.2026) : ein zurückgegebener Nachweis fehlt nicht, er braucht eine Korrektur ; ein ausgefüllter braucht nur die Unterschrift. */
const wen = (dinge) => { const p = personenZahl(dinge); return p === 1 && einName(dinge) ? einName(dinge) : p ? viele(p, "Person", "Personen") : ""; };
const lnWort = (n, d) => { const g = gelesen(d), w = wen(g), s = d.every((x) => /^lnanfrage:/.test(x.id)) ? "anfrage" : lnNur(d); return s === "abgelehnt" ? (w ? `${w} um Korrektur bitten` : `${viele(n, "Korrektur", "Korrekturen")} anfordern`) : s === "unterschrift" ? (w ? `${w} an die Unterschrift erinnern` : `${viele(n, "Unterschrift", "Unterschriften")} anfordern`) : s === "anfrage" ? (w ? `${w} noch einmal erinnern` : "Noch einmal erinnern") : wort(n, g, "Leistungsnachweis", "Leistungsnachweise"); };
const lnWirkung = (n, d) => { const s = lnNur(d); return s === "abgelehnt" ? "Wer ihn geschickt hat, bekommt den Grund noch einmal und schickt einen neuen." : s === "unterschrift" ? "Sakra, sonst das Team, bekommt eine Nachricht mit Baustelle und Tag: Der Nachweis ist ausgefüllt, nur die Unterschrift fehlt." : n === 1 ? "Wer den Nachweis schuldet, bekommt eine Nachricht mit Baustelle und Tag: Sakra, sonst das Team." : `Wer einen Nachweis schuldet, bekommt eine Nachricht mit allen seinen Baustellen und Tagen, zusammen ${n}.`; };
/** Liegt nur einer zur Prüfung da, hilft keine Erinnerung, sondern ein Urteil (« Geprüft, annehmen », u-nachweise.js). Eine gemischte Woche hat beides. */
const lnOffen = (d) => { const s = lnStand(d); return s.fehlt || s.abgelehnt || s.unterschrift; };

export const LOESUNGEN = Object.freeze([
  { id: "beleg-erinnern", ursache: "beleg", haupt: true, einzeln: true, kurz: "Erinnern", recht: ["kraftstoff", "lohn"], porte: "belegErinnern", passt: (d) => /^anfrage:/.test(d.id),
    knopf: (n, d) => wort(n, d, "Tankbeleg", "Tankbelege"), wirkung: (n) => (n === 1 ? "Die Person bekommt eine Nachricht mit Betrag und Tag." : `Jede Person bekommt eine Nachricht. Darin stehen alle ihre fehlenden Tankbelege, zusammen ${n}.`) },
  { id: "ln-erinnern", ursache: "ln", haupt: true, einzeln: true, kurz: (_n, d) => ({ abgelehnt: "Korrektur", unterschrift: "Unterschrift" })[lnNur(d)] || "Erinnern", recht: ["ln", "ln_anforderung"], porte: "lnErinnern", wissen: "lnWissen", passt: (d) => lnOffen(d) && !(WISSEN.get(d.id) || {}).grund && /^((ln|schicht):(\d{4}-\d\d-\d\d:)?\d+-\d$|ln-woche:\d{4}-\d\d-\d\d:\d+(:|$)|lnanfrage:.)/.test(d.id),
    knopf: lnWort, wirkung: lnWirkung },
]);
