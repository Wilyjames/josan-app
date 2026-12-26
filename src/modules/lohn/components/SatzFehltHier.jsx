// A6, 25.12.2026 · CONCEPTS-100, Konzept 1 Nr. 1 — « 3× ohne Satz » : die Lösung steht in der aufgeklappten Zeile. Eintragen, « Rückgängig », Rechte : ausfuehren.js.
import { useState } from "react";
import ZwillingHier from "../../../components/loesen/ZwillingHier.jsx";
import { isoDay } from "../../../lib/dates.js";

/** Der Erste des Monats, in dem der Satz zuerst fehlt. PUR. */
export const satzAb = (rows) => { const l = (rows || []).map((r) => (r && r.date ? (r.date instanceof Date ? isoDay(r.date) : String(r.date)).slice(0, 7) : "")).filter((x) => /^\d{4}-\d{2}$/u.test(x)).sort(); return l.length ? `${l[0]}-01` : ""; };   // eslint-disable-line react-refresh/only-export-components -- pur, für die Bank
/** `fehlt` false : der Satz ist da. Die Zeile bleibt nur, solange « Rückgängig » vom letzten Druck darin steht (ZwillingHier hält es). */
export default function SatzFehltHier({ A, fehlt }) {
  const ab = satzAb(A && A.rows), id = String((A && A.maId) || ""), [war, setWar] = useState(false), [je, setJe] = useState(!!fehlt); if (fehlt && !je) setJe(true); if (!ab || !id || !je) return null;   // der Lohn wird neu gelesen, bevor der Druck fertig ist : das Stück bleibt da, unsichtbar, und trägt danach « Rückgängig »
  return (
    <tr className="lm-det no-print" data-anker="lohn.satz-fehlt-hier" style={fehlt || war ? undefined : { display: "none" }}><td colSpan={40}>
      <ZwillingHier ursache="lohn" dinge={fehlt ? [{ id: `lohnschritt:satz:${id}:${ab}`, name: A.name, leute: [id], namen: [A.name], grund: "Stundensatz fehlt" }] : []} satz="Ohne Stundensatz kann dieser Lohn nicht freigegeben werden." titel="Stundensatz fehlt" ort={A.name} onErledigt={(e) => setWar(!!(e && !e.zurueckgenommen && (e.getan || []).length))} />
    </td></tr>);
}
