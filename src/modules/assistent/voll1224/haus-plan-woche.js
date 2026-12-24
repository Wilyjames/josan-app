// WILY · « NIMM X DIE GANZE WOCHE AUS DEM PLAN » (A5, 24.12.2026) — mehrere Tage auf einmal. Ein einzelner Tag gehört zu haus-plan.js (S5, planRaus1224.js). Tür : planSchreiben, was: "entferne" (lib/assistent/planEntfernen.js).
import { anzeigeTag, berlinTag, berlinTagPlus, dayDate, isoDay } from "../../../lib/dates.js"; import { entfernenPlaetze, entfernenStand } from "../../../lib/assistent/planEntfernen.js";
import { personenImSatz, wocheFinden } from "../handelnEmpfaenger.js"; import { txt, maVon, kwIm, TAGWORT, tagLesen, orteImSatz } from "../handelnBueroHilfe.js"; import { kurz } from "./haus-hilfe.js";
const NICHT = "Der Wochenplan ist nicht gelesen. Es wird nichts geändert.";
/** Nur ein Zeitraum : « diese Woche », « nächste Woche », « KW 3 ». */
const WOCHE = /\b(?:diese|nächste|kommende|ganze)[nr]?\s+woche\b|\bkw\s*\d{1,2}\b/iu;
const RAUS = /^(?:bitte\s+)?(?:(?:nimm|streich\S*|entfern\S*|lösch\S*|hol\S*|werf|wirf|schmeiß\S*)\s.*(?:\b(?:aus|von)\s+(?:dem|der|seiner|ihrer)\s+(?:\p{L}*plan|einsatzplan|schicht|schichten|einteilung|baustelle)|(?:^|\s)(?:raus|heraus)|\b(?:schicht(?:en)?|einteilung|einsatz)\s+(?:von|für)\s.*)|plane?\S*\s.*\saus)(?:\s+\S.*)?\s*[.!]*$/iu;
const ANDERES = /\b(?:auto|wagen|fahrgemeinschaft|fahrt|unterkunft|zimmer|bett|haus|gruppe|chat|projekt|team|lohn|stammdaten)\b|:\s|\?\s*$/iu;
async function rausLesen(o) {
  const weeks = ((o.welt || {}).data || {}).weeks, sd = ((o.welt || {}).data || {}).stammdaten; if (!Array.isArray(weeks)) return { halt: NICHT }; const heute = berlinTag(o.jetzt);
  const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: `Den Namen „${txt(mehrdeutig[0].name || mehrdeutig[0])}“ gibt es mehrmals. Nenn bitte Vor- und Nachnamen.` }; if (personen.length !== 1) return { halt: "Bitte nur eine Person auf einmal nennen." };
  const person = personen[0].name, orte = orteImSatz(o.satz, o.welt), ort = orte.length === 1 ? orte[0] : null, woche = (w) => (w ? Array.from({ length: 7 }, (_, t) => isoDay(dayDate(w.monday, t))) : []), m = new RegExp(`(?:^|[^\\p{L}\\d.])(${TAGWORT})(?=[\\s,;.!]|$)`, "iu").exec(o.satz); let isos = null;
  if (m) { const iso = tagLesen(m[1], o.jetzt); isos = iso ? [iso] : null; }
  else { const kw = kwIm(o.satz), naechste = /\b(?:nächste|kommende)[nr]?\s+woche\b/iu.test(o.satz), diese = /\b(?:diese|ganze)[nr]?\s+woche\b/iu.test(o.satz);
    if (kw != null || naechste || diese) { const w = wocheFinden(o.welt, kw != null ? { kw } : { naechsteWoche: naechste }, o.jetzt); if (!w) return { halt: "Diese Woche ist im Plan nicht geladen." }; isos = woche(w).filter((x) => x >= heute); } }
  const lage = (l) => entfernenPlaetze({ weeks, args: { person, isos: l, ort }, stammdaten: sd });
  if (!isos) { const kommend = Array.from({ length: 28 }, (_, i) => berlinTagPlus(heute, i)).filter((x) => { const r = lage([x]); return r.ok; }); if (!kommend.length) return { halt: `${person} ist in den nächsten vier Wochen nicht eingeplant.` };
    if (kommend.length > 1) return { halt: `An welchem Tag? Zum Beispiel: Nimm ${person} am ${anzeigeTag(kommend[0])} aus dem Plan`, zeilen: [["Person", person], ["Eingeplant", kurz(kommend.map(anzeigeTag))]] }; isos = kommend; }
  const r = lage(isos); if (!r.ok) return { halt: r.refus.text, zeilen: [["Person", person], ["Tag", kurz(isos.map(anzeigeTag))]] };
  const tage = r.plaetze.map((p) => anzeigeTag(p.iso)), vorbei = r.plaetze.some((p) => p.iso < heute);
  return { zeilen: [["Person", person], ...r.plaetze.map((p) => [anzeigeTag(p.iso), [p.baustelle, p.uhrzeit, p.funktion].filter(Boolean).join(", ")])], offen: [r.plaetze.length > 1 ? "Die Posten bleiben offen. Ersatz suchst du danach mit „Such Ersatz“." : "Der Posten bleibt offen. Ersatz suchst du danach mit „Such Ersatz“.", `Hat ${person} die Schicht schon bestätigt, bekommt die Person eine Nachricht.`, ...(vorbei ? ["Dieser Tag ist schon vorbei. Ohne Schicht zählt er nicht mehr für den Lohn."] : [])],
    schritt: { porte: "planSchreiben", args: { was: "entferne", person, isos: r.plaetze.map((p) => p.iso), ort, stand: entfernenStand(r) }, text: `${person} am ${kurz(tage)} aus dem Plan nehmen` } };
}
export const PW_GESTEN = Object.freeze([
  { id: "pl_raus_woche", titel: "Aus dem Plan nehmen", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: RAUS, passt: (s, welt) => { if (!WOCHE.test(s)) return false; const p = personenImSatz(s, maVon(welt)); return !ANDERES.test(s) && p.personen.length + p.mehrdeutig.length > 0; }, lesen: rausLesen },
]);
