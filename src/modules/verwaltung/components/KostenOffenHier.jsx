// A6, 25.12.2026 · CONCEPTS-100, Konzept 1 Nr. 1 — Kosten, über deren Baustelle noch niemand entschieden hat : die Lösung steht über der Liste.
// Welche offen sind, sagt die eine Regel (statistik/offeneKosten1225.js), gelesen wie von den Türen der Stadt. Nicht gelesen : es steht nichts da.
import { useEffect, useState } from "react";
import ZwillingHier from "../../../components/loesen/ZwillingHier.jsx";
import { loestAn } from "../../../components/loesen/schalter.js";
import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js";

async function lesen() {
  const [{ GELD_HAUS }, { offeneKosten }, { allEinsaetze }] = await Promise.all([import("../../../lib/zwilling/loesen/u-geld-tueren.js"), import("../../statistik/offeneKosten1225.js"), import("../../../lib/woche.js")]);
  const [st, weeks] = await Promise.all([GELD_HAUS.kosten(), GELD_HAUS.wochen()]); return st && weeks ? offeneKosten(st, allEinsaetze({ weeks })) : [];
}
/** Nur was in dieser Liste steht : { id, name }. PUR. */
export const offenIn = (offen, rows) => { const da = new Map((rows || []).map((r) => [String(r.id), r])); return (offen || []).filter((k) => da.has(String(k.id))).map((k) => ({ id: `kosten:${k.id}`, name: String((da.get(String(k.id)) || {}).bezeichnung || k.bezeichnung || "Kosten") })); };   // eslint-disable-line react-refresh/only-export-components -- pur, für die Bank
export default function KostenOffenHier({ rows }) {
  const an = loestAn() && folgenVorGesteAn(), [offen, setOffen] = useState([]);
  useEffect(() => { if (!an || !rows.length) return undefined; let da = true; lesen().then((l) => { if (da) setOffen(l); }).catch(() => {}); return () => { da = false; }; }, [an, rows]);
  const dinge = offenIn(offen, rows); if (!an) return null;
  return <ZwillingHier ursache="zuordnung" dinge={dinge} satz={dinge.length === 1 ? `Für „${dinge[0].name}“ ist noch keine Baustelle entschieden.` : `Für ${dinge.length} Kosten ist noch keine Baustelle entschieden.`} titel="Kosten zuordnen" onErledigt={() => { lesen().then(setOffen).catch(() => {}); }} />;
}
