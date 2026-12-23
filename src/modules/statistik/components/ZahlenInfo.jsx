// A6 · 23.12.2026 — INFO-STANDARD : « Monat & Statistik » und « Eingegangen je Baustelle ». Schlüssel aus oder Lesart gefallen =
// die Kacheln von bisher (`children`), Wort für Wort. Nur Anzeige ; die Listen kommen fertig vom Schirm.
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { istEinsatz } from "../../../lib/lohn.js";
import { controllingInfoAn } from "../wirtschaftLage.js";
import { eingangLage, monatLage } from "../zahlenLage.js";
import InfoLage from "./InfoLage.jsx";

const sicher = (f) => { try { return f(); } catch (e) { console.warn("[controlling] Lage nicht lesbar, Kacheln bleiben:", e && e.message); return null; } };

export function MonatInfo({ zeitraum, liste, plan, agg, istVon, drole, goto, lohn, children }) {
  const lage = controllingInfoAn() ? sicher(() => {
    const je = {}; for (const e of liste) if (e.gm) { const k = `${e.gm}|${e.date.getFullYear()}-${e.date.getMonth()}-${e.date.getDate()}`; (je[k] = je[k] || []).push(e); }
    return { ...monatLage({ liste, plan, zeitraum, heute: heuteIso(), ohneIst: istVon ? (e) => !istEinsatz(e, istVon(e), e.date).ist : null, doppel: Object.values(je).filter((l) => l.length > 1).flat() }),
      zahlen: [{ was: "Mitarbeiter im Einsatz", wert: agg.maN }, { was: "Baustellen", wert: Object.keys(agg.perB).length }, { was: "Einsätze automatisch geplant", wert: agg.autoN, von: agg.count }] };
  }) : null;
  if (!lage) return children;
  return <InfoLage lage={lage} drole={drole} goto={goto}>{lohn && <button type="button" className="btn-ghost sm" onClick={lohn}>{tt("Lohnsumme im Lohn ansehen")}</button>}</InfoLage>;
}

export function EingangInfo({ zeitraum, zeilen, eingegangen, registerDa, drole, goto, children }) {
  const lage = controllingInfoAn() ? sicher(() => eingangLage({ zeilen: zeilen(), zeitraum, eingegangen, registerDa, heute: heuteIso() })) : null;
  return lage ? <InfoLage lage={lage} drole={drole} goto={goto} nackt /> : children;
}
