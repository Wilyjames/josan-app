// WILY ANTWORTET IN DER STADT · WAS AUF DEM SCHIRM STEHT (S2, 25.12.2026). PUR. Das berührte Gebäude, der offene Fall, der gewählte Tag : « was fehlt hier? », « nimm die zweite ».
import { dossierRein } from "../../../lib/zwilling/dossier1225.js";
const T = (x, n) => (typeof x === "string" ? x.replace(/\s+/gu, " ").trim().slice(0, n) : ""), L = (x) => (Array.isArray(x) ? x : []);
/** Relu champ par champ : { haus, name, raum, tag, dossier, faelle } ; jamais autre chose. */
export function hierRein(h) {
  if (!h || typeof h !== "object") return null; const haus = /^[a-z0-9._]{1,40}$/iu.test(T(h.haus, 60)) ? T(h.haus, 40) : "", tag = /^\d{4}-\d{2}-\d{2}$/u.test(T(h.tag, 10)) ? h.tag : "";
  const d = h.dossier && typeof h.dossier === "object" ? dossierRein(h.dossier) : null, faelle = L(h.faelle).slice(0, 12).map((x) => (x && typeof x === "object" ? dossierRein(x) : null)).filter(Boolean);
  return haus || tag || d || faelle.length ? { haus, name: haus ? T(h.name, 120) : "", raum: T(h.raum, 80), tag, dossier: d, faelle } : null;
}
const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const TAG = /\b(?:heute|morgen|übermorgen|gestern|vorgestern|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|woche|monat|kw)\b|\b\d{1,2}\.\d{1,2}\./iu;
const NR = [/\b(?:erste[nrs]?|nummer\s+(?:1|eins))\b/iu, /\b(?:zweite[nrs]?|nummer\s+(?:2|zwei))\b/iu, /\b(?:dritte[nrs]?|nummer\s+(?:3|drei))\b/iu], WAHL = /^(?:bitte\s+)?(?:(?:nimm|mach|zeig|öffne|und|dann|jetzt|lieber|mir|bitte)\s+)*(?:(?:die|den|das)\s+)?(?:(?:erste|zweite|dritte)[nrs]?|nummer\s+\S+)(?:\s+(?:fall|sache|bitte))*[.!?]*$/iu;
/** Der Fall der Liste, den der Satz meint : « nimm die zweite ». -1 : keiner. */
export const wahlNr = (text, h) => { if (!h || !h.faelle.length || !WAHL.test(String(text || "").trim())) return -1; const i = NR.findIndex((r) => r.test(text)); return i >= 0 && i < h.faelle.length ? i : -1; };
const baustelle = (h) => !!h && /^bs\./iu.test(h.haus) && !!h.name, person = (h) => !!h && /^ma\./iu.test(h.haus) && !!h.name;
/** « hier » bekommt den Namen, den der Mensch vor sich hat ; der gewählte Tag kommt dazu, wenn er keinen nennt. Ohne « hier » bleibt der Satz, wie er ist. */
export function satzHier(text, h) {
  const t = String(text || "").replace(/\s+/gu, " ").trim(); if (!h || !/(?:^|\s)hier(?![\p{L}])/iu.test(t) || !(baustelle(h) || person(h) || h.name)) return t;
  const frage = /\?\s*$/u.test(t) || /^(?:was|wer|wie|wo|wann|warum|welche\p{L}*|ist|sind|fehlt)(?!\p{L})/iu.test(t), kern = t.replace(/[?.!\s]+$/u, ""), wann = h.tag && !TAG.test(t) ? ` am ${datum(h.tag)}` : "";
  if (/^was\s+(?:fehlt|ist\s+(?:hier\s+)?offen|ist\s+hier\s+los)(?:\s+(?:hier|noch|alles))*$/iu.test(kern)) return baustelle(h) ? `Was fehlt für ${h.name}${wann}?` : person(h) ? `Was fehlt ${h.name} noch${wann}?` : `Was ist im Bereich ${h.name} offen${wann}?`;
  return `${kern.replace(/(^|\s)hier(?![\p{L}])/iu, (_, v) => `${v}${baustelle(h) ? "in" : person(h) ? "bei" : "im Bereich"} ${h.name}`)}${wann}${frage ? "?" : ""}`;
}

/** Drei Fragen, die zu dem passen, was offen ist : der offene Fall, das Gebäude, sonst das Profil. */
const PROFIL = Object.freeze({
  chefin: ["Was muss ich entscheiden?", "Was brennt gerade?", "Wer fehlt heute?"], master: ["Was brennt gerade?", "Wer fehlt heute?", "Welche Nachweise laufen bald ab?"], einsatzleiter: ["Welche Schichten sind unbesetzt?", "Wer hat noch nicht bestätigt?", "Wer fehlt heute?"], teamleiter: ["Wer fehlt heute?", "Wer hat noch nicht bestätigt?", "Welche Leistungsnachweise fehlen?"],
  verwaltung: ["Welche Nachweise laufen bald ab?", "Wer ist krank?", "Welche Anträge sind offen?"], lohn: ["Welche Stunden fehlen noch?", "Wer ist krank?", "Welche Anträge sind offen?"], fuhrpark: ["Welche Fahrzeuge sind in der Werkstatt?", "Bei welchen Fahrzeugen läuft der TÜV ab?", "Wer fährt heute welches Fahrzeug?"], kraftstoff: ["Welche Tankbelege fehlen?", "Welche Kraftstoffanfragen sind offen?", "Was haben wir diesen Monat getankt?"],
  material: ["Was muss nachbestellt werden?", "Welches Material ist draußen?", "Welche Rückgaben sind offen?"], lnb: ["Welche Leistungsnachweise fehlen?", "Welche Leistungsnachweise warten auf Prüfung?", "Wo fehlt die Unterschrift?"], qm: ["Welche Mängel sind offen?", "Welche Maßnahmen sind überfällig?", "Welche Unterweisungen fehlen?"], unterkunft: ["Wer hat noch keine Unterkunft?", "Welche Betten sind heute frei?", "Welche Verträge laufen bald aus?"],
  fahrgemeinschaft: ["Wer fährt morgen mit wem?", "Wer hat noch keine Mitfahrt?", "Wann fahren wir morgen los?"], projektmanager: ["Welche Projekte laufen gerade?", "Welche Nachträge sind offen?", "Welches Projekt endet als Nächstes?"], statistiker: ["Wie viele Schichten gibt es diese Woche?", "Wie viele Ausfälle hatten wir?", "Welche Baustelle hat die meisten Leute?"],
});
export function dreiFragen(profil, h = null) {
  if (h && h.dossier) return ["Mach das", "Was ändert sich dadurch?", "Bis wann?"];
  const l = PROFIL[profil] || ["Was brennt gerade?", "Wer fehlt heute?", "Was ist offen?"]; if (baustelle(h)) return [`Was fehlt für ${h.name}?`, `Wer arbeitet heute in ${h.name}?`, l[0]]; if (person(h)) return [`Wo arbeitet ${h.name} heute?`, `Was fehlt ${h.name} noch?`, l[0]];
  return h && h.faelle.length ? ["Nimm die erste", ...l.slice(0, 2)] : l;
}
