// « Zuletzt gelöst » (Geloest.jsx, ZWILLING-SMART-3, 25.12.2026) : aus der gemerkten Liste die Zeilen des Schirms. PUR.
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schichtOrt, teile } from "../../lib/zwilling/loesen/geprueft.js";
import { AUFGABE_WORT } from "../../lib/zwilling/loesen/u-aufgabe.js";
import { uhr } from "../../lib/zwilling/loesen/vertrag.js";

const WORT = { person: "Schicht besetzt", zusage: "Zusage da", doppelt: "Nicht mehr doppelt geplant", ln: "Leistungsnachweis da", beleg: "Tankbeleg da", rechnung: "Rechnung eingetragen", zahlung: "Zahlung eingetragen", bett: "Bett eingetragen", durch: "Arbeitstag eingetragen", stunden: "Stunden entschieden", ja: "Antrag entschieden", abwesend: "Antrag entschieden" };
const wann = (am, jetzt) => { const d = new Date(am), t = berlinTag(d), h = berlinTag(jetzt); return `${t === h ? "heute" : t === berlinTagPlus(h, -1) ? "gestern" : `am ${anzeigeTag(t)}`} um ${uhr(d)}`; };
/** PUR. → [{ id, was, wann }], das Neueste zuerst ; dieselbe Stelle steht einmal da. */
export function zeilenVon(liste, weg, weeks, jetzt = new Date()) {
  const da = new Set(), aus = []; for (const e of [...liste].sort((a, b) => String(b.am).localeCompare(String(a.am)))) {
    if (weg.has(e.id)) continue; const { ursache, ding } = teile(e.id), o = schichtOrt(ding, weeks), was = [o ? [o.ort, o.tag && anzeigeTag(o.tag)].filter(Boolean).join(", ") : "", WORT[ursache] || AUFGABE_WORT[ursache]].filter(Boolean).join(": "), w = wann(e.am, jetzt); if (!was || da.has(`${was}|${w}`)) continue; da.add(`${was}|${w}`); aus.push({ id: e.id, was, wann: w }); }
  return aus;
}
