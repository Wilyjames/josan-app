// A6 · 23.12.2026 — INFO-STANDARD : « Monat & Statistik » und « Eingegangen je Baustelle ». Schlüssel aus oder Lesart gefallen =
// die Kacheln von bisher (`children`), Wort für Wort ; mit dem Schlüssel stehen sie genauso da, und die Lage liegt ganz unten, zu. Nur Anzeige ; die Listen kommen fertig vom Schirm.
import { heuteIso } from "../../../lib/dates.js"; import { useNichtGelesen } from "../../../lib/planUngelesenHook.js"; import { LUECKE_TEXT } from "../../../lib/planUngelesen.js";
import { istEinsatz } from "../../../lib/lohn.js";
import { controllingInfoAn } from "../wirtschaftLage.js";
import { eingangLage, monatLage } from "../zahlenLage.js";
import InfoLage from "./InfoLage.jsx"; import { zahlOeffnetAn } from "../zahlTeile1224.js"; import { faul } from "../../../components/FaulerBildschirm.jsx";

const BetriebZahlen = faul(() => import("./BetriebZahlen.jsx"), { still: true });   // Z2 25.12 : Krankenstand, Unfälle, Fahrzeuge, Zahlungsdauer, Schichtliste

const GELD_QUELLEN = ["state:rechnreg", "state:finanzen"];
const sicher = (f) => { try { return f(); } catch (e) { console.warn("[controlling] Lage nicht lesbar, Kacheln bleiben:", e && e.message); return null; } };

export function MonatInfo({ zeitraum, liste, plan, agg, istVon, drole, goto, children }) {
  const lage = controllingInfoAn() ? sicher(() => {
    const je = {}; for (const e of liste) if (e.gm) { const k = `${e.gm}|${e.date.getFullYear()}-${e.date.getMonth()}-${e.date.getDate()}`; (je[k] = je[k] || []).push(e); }
    return { ...monatLage({ liste, plan, zeitraum, heute: heuteIso(), ohneIst: istVon ? (e) => !istEinsatz(e, istVon(e), e.date).ist : null, gemeldet: istVon ? (e) => { const r = istVon(e); return !!(r && r.von && r.bis); } : null, doppel: Object.values(je).filter((l) => l.length > 1).flat() }),
      zahlen: [{ was: "Mitarbeiter im Einsatz", wert: agg.maN }, { was: "Baustellen", wert: Object.keys(agg.perB).length }, { was: "Einsätze automatisch geplant", wert: agg.autoN, von: agg.count }] };
  }) : null;
  return <>{children}{zahlOeffnetAn() ? <BetriebZahlen plan={plan} liste={liste} istVon={istVon} zeitraum={zeitraum} drole={drole} goto={goto} /> : null}<InfoLage lage={lage} drole={drole} goto={goto} /></>;
}

export function EingangInfo({ zeitraum, zeilen, eingegangen, registerDa, drole, goto, children }) {
  const gefallen = useNichtGelesen(GELD_QUELLEN), da = controllingInfoAn() ? sicher(() => eingangLage({ zeilen: zeilen(), zeitraum, eingegangen, registerDa, heute: heuteIso() })) : null;
  const lage = da && gefallen ? { ...da, faelle: [], satz: LUECKE_TEXT, stand: "", ruhig: "" } : da;   // K7 26.12 : « 0,00 € eingegangen, 0 von 27 bezahlt » war nicht gelesen
  return <>{children}<InfoLage lage={lage} drole={drole} goto={goto} titel="Eingegangen je Baustelle: was jetzt zählt" /></>;
}
