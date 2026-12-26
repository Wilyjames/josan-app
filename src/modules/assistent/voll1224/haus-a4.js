// A4, 25.12.2026 (Ordre du Chef : fehlt eine Angabe, fragt Wily mit Knöpfen) — FAHRGEMEINSCHAFT : eine Verspätung ohne Minuten. Clé `josan:zwilling_eins_1223`, gerufen von haus.js.
// Diese Karte schreibt nichts : jeder Knopf sagt den ganzen Satz, den « Verspätung melden » (haus-a5c.js) liest.
import { txt, orteImSatz } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { antwortBauen } from "./rechnen.js"; import { projektFinden, projektName } from "./projektHilfe.js"; import { dauerNach } from "./bisDatum1225.js";
const RE = /^verspätung\s+melden\s+für\s+(die\s+fahrt\b.*?)[\s.!]*$/iu;
export function minutenFrage(satz) { const m = RE.exec(String(satz || "").trim()); if (!m) return null; const f = `D${m[1].slice(1)}`, was = m[1].slice(4).trim(); return { zeilen: [], antwort: antwortBauen(`Um wie viele Minuten verspätet sich ${was === "Fahrt" ? "die Fahrt" : `die ${was}`}?`, { mehr: ["Es ist noch nichts gemeldet."], chips: [10, 15, 30, 60].map((n) => ({ text: n === 60 ? "Eine Stunde" : `${n} Minuten`, frage: `${f} kommt heute ${n} Minuten später` })) }) }; }
/** Eine Baustelle verlängern, ohne Tag : Wily liest das Ende im Projekt und bietet vier Tage an. Jeder Knopf sagt den Satz von « Baustelle verlängern » (planOrdres.js). */
const RE_BAU = /^verlänger\S*\s+die\s+baustelle(?!.*\bbis\b)/iu;
async function laufzeitFrage(o) {
  const alle = await o.lesen.pjProjekte(); if (!alle) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts geändert." }; const lebt = alle.filter((p) => p && !p.archiviert && !p.geloescht), [ort] = orteImSatz(o.satz, o.welt), ende = (p) => txt((p.zeitraum || {}).bis).slice(0, 10);
  if (!ort) { const l = [...new Set(lebt.flatMap((p) => p.baustellen || []).map(txt).filter(Boolean))].slice(0, 4), d = (/\bum\s+.+$/iu.exec(o.satz) || [""])[0]; return { zeilen: [], antwort: antwortBauen("Welche Baustelle?", { mehr: [], chips: l.map((x) => ({ text: x, frage: `Verlängere die Baustelle ${x} ${d}`.trim() })) }) }; }
  const f = projektFinden(o.satz, lebt), heute = berlinTag(o.jetzt), alt = f.projekt ? ende(f.projekt) : "", ab = alt || heute, d = (/\bum\s+(.+)$/iu.exec(o.satz) || [])[1] || "", soll = d ? dauerNach(ab, d) : "", l = [...new Set([soll, dauerNach(ab, "1 Woche"), dauerNach(ab, "2 Wochen"), dauerNach(ab, "1 Monat")])].filter((x) => x && x > heute).slice(0, 4).map((x) => anzeigeTag(x));
  return { zeilen: [], antwort: antwortBauen(`Bis wann läuft ${ort}?`, { mehr: [alt ? `Bisher bis ${anzeigeTag(alt)}` : "Im Projekt steht noch kein Ende"], chips: l.map((x) => ({ text: `Bis ${x}`, frage: `Verlängere die Baustelle ${ort} bis ${x}` })) }) };
}
/** « Ordne einen Auftrag … zu » ohne Nummer : die Aufträge aus den Projekten stehen als Knöpfe da, zuerst die der genannten Baustelle. */
const RE_AUF = /^ordne\s+einen\s+auftrag(?:\s+aus\s+(\p{Lu}.*?))?(?:\s+dem\s+projekt\s+(.+?))?\s+zu\s*$/iu;
const vonOrt = (p, ort) => !!ort && (p.baustellen || []).some((b) => txt(b).toLowerCase().startsWith(txt(ort).toLowerCase()));
async function auftragFrage(o) {
  const alle = await o.lesen.pjProjekte(); if (!alle) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts geändert." }; const lebt = alle.filter((p) => p && !p.archiviert && !p.geloescht), aus = txt((RE_AUF.exec(o.satz) || [])[1]), wohin = txt((RE_AUF.exec(o.satz) || [])[2]), z = wohin ? projektFinden(wohin, lebt).projekt : null;
  const l = lebt.filter((p) => !z || p.id !== z.id).sort((a, b) => vonOrt(b, aus) - vonOrt(a, aus)).flatMap((p) => p.anrs || []).map(txt).filter(Boolean).slice(0, 4), nach = z ? z.pnr || projektName(z) : wohin;
  return { zeilen: [], antwort: antwortBauen(aus ? `Welcher Auftrag aus ${aus}?` : "Welcher Auftrag?", { mehr: z ? [`Er kommt zu ${projektName(z)}`] : ["Nenn die Nummer des Auftrags und das Projekt"], chips: nach ? l.map((x) => ({ text: x, frage: `Ordne den Auftrag ${x} dem Projekt ${nach} zu` })) : [] }) };
}
const PJ = { auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["projekte"] };
export const A4_HAUS_GESTEN = Object.freeze([{ id: "fg_spaet", titel: "Verspätung melden", auftrag: "nachricht-senden", ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], re: RE, passt: () => true, lesen: async (o) => minutenFrage(o.satz) },
  { id: "po_laufzeit_frage", titel: "Baustelle verlängern", ...PJ, re: RE_BAU, passt: () => true, lesen: laufzeitFrage }, { id: "auftrag_projekt_frage", titel: "Auftrag einem Projekt zuordnen", ...PJ, re: RE_AUF, passt: () => true, lesen: auftragFrage }]);
