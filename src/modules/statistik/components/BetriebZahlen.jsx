// Z2, 25.12.2026 (COORD) — « Monat & Statistik » : Krankenstand, Unfälle, Kosten je Fahrzeug, Zahlungsdauer und die Schichtliste des gezeigten Zeitraums. Ein Klick zeigt, woraus eine Zahl besteht ; ein Loch trägt seinen Knopf.
// Jede Zahl nur, wenn das Profil sie heute schon irgendwo sieht (betriebLesen1225.js) ; dieselben Zahlen wie Wily (wi-f36). Die Schichtliste nimmt die Schichten, die der Schirm gerade zeigt.
import { useMemo, useState } from "react"; import { useQuery, useQueryClient } from "@tanstack/react-query"; import { tt } from "../../../i18n.js"; import { euro } from "../../../lib/format.js"; import { heuteIso, isoDay } from "../../../lib/dates.js";
import ZahlTeile, { Zahl } from "./ZahlAuf.jsx"; import { useZahlAuf } from "../zahlAuf1224.js"; import { betriebLesen, betriebRechte, schichtlisteSpeichern } from "../betriebLesen1225.js"; import { betriebTeile, prozentWort, tageWort } from "../betriebTeile1225.js"; import { schichtZeilen } from "../betriebZahlen1225.js"; import "./wirtschaftLageStil.js";

const WORT = { krank: "Krankenstand", unfall: "Unfälle", fahrzeug: "Kosten je Fahrzeug", zahlung: "Zahlungsdauer" }, THEMEN = Object.keys(WORT);
/** Die Monate, die der Schirm zeigt, als eine Zeit. */
export function zeitDerListe(liste) { const l = [...new Set((liste || []).filter((e) => e && e.date).map((e) => isoDay(e.date).slice(0, 7)))].sort(); if (!l.length) return null; const m = l.map((mk) => ({ art: "monat", anker: `${mk}-15`, key: `monat:${mk}` })); return m.length === 1 ? m[0] : { art: "monate", key: m.map((x) => x.key).join("+"), teile: m }; }
function wertVon(t, d) {
  if (t === "krank") return d.quote == null ? null : { wert: prozentWort(d.quote), klein: d.tage ? `${d.tage} ${tt(d.tage === 1 ? "Krankheitstag" : "Krankheitstage")}` : tt("Kein Krankheitstag"), leer: !d.tage && !d.offen.length };
  if (t === "unfall") return { wert: String(d.n), klein: d.offen.length ? `${d.offen.length} ${tt("noch offen")}` : d.arbeit && d.fahrzeug ? tt("Personen und Fahrzeuge") : tt(d.arbeit ? "Arbeitsunfälle" : d.nurMitKosten ? "Fahrzeuge, mit Kosten" : "Fahrzeuge"), leer: !d.n };
  if (t === "fahrzeug") return { wert: d.schnitt == null ? "—" : euro(d.schnitt), klein: d.zeilen.length ? `${tt("im Schnitt")}, ${d.zeilen.length} ${tt(d.zeilen.length === 1 ? "Fahrzeug" : "Fahrzeuge")}${d.ohneKraftstoff ? `, ${tt("ohne Kraftstoff")}` : ""}` : tt("Keine Kosten eingetragen"), leer: !d.zeilen.length };
  if (d.schnitt == null) return { wert: d.ueberfaellig.length ? `${d.ueberfaellig.length} ${tt("überfällig")}` : "—", klein: tt("Noch keine Zahlung mit Tag"), leer: !d.ueberfaellig.length };
  return { wert: tageWort(d.schnitt), klein: `${tt("im Schnitt")}, ${d.n} ${tt(d.n === 1 ? "Rechnung" : "Rechnungen")}${d.ueberfaellig.length ? `, ${d.ueberfaellig.length} ${tt("überfällig")}` : ""}`, leer: !d.n && !d.ueberfaellig.length };
}

export default function BetriebZahlen({ plan, liste, istVon = null, zeitraum, drole, goto }) {
  const R = betriebRechte(drole), themen = THEMEN.filter((t) => R[t]), zeit = useMemo(() => zeitDerListe(plan && plan.length ? plan : liste), [plan, liste]), heute = heuteIso(), qc = useQueryClient(), za = useZahlAuf(), [stand, setStand] = useState("");
  const q = useQuery({ queryKey: ["statistik", "betrieb", drole, zeit && zeit.key, heute], enabled: !!zeit && themen.length > 0, staleTime: 60000, queryFn: () => betriebLesen({ drole, themen, zeiten: [zeit], heute }) });
  if (!zeit) return null; const b = q.data ? Object.fromEntries(themen.map((t) => [t, q.data[t] && !q.data[t].verborgen ? q.data[t][zeit.key] : null])) : null;
  const speichern = async () => { setStand("laeuft"); try { await schichtlisteSpeichern(schichtZeilen({ einsaetze: liste, istVon }), zeitraum); setStand(""); } catch (e) { console.warn("[statistik] Schichtliste", e); setStand("panne"); } };
  return (
    <section className="bz no-print" data-anker="statistik.betrieb" aria-label={tt("Betrieb")}>
      {themen.length ? <dl>{themen.map((t) => { const w = b && b[t] ? wertVon(t, b[t]) : null; return (
        <div key={t}><dt>{tt(WORT[t])}</dt><dd>{w ? <Zahl za={za} k={t} s={t} z="oben" leer={w.leer}>{w.wert}</Zahl> : "—"}<small>{w ? w.klein : tt(q.isLoading ? "Wird gelesen …" : "Nicht gelesen")}</small></dd></div>); })}</dl> : null}
      {b ? <ZahlTeile key={za.auf ? `${za.auf.k}|${za.auf.s}` : "zu"} za={za} k="oben" z="oben" fest drole={drole} goto={goto} rechne={(a, darf) => betriebTeile(a, b, darf)} nachher={() => qc.invalidateQueries({ queryKey: ["statistik", "betrieb"] })} /> : null}
      {R.schichten && liste && liste.length ? <p><button type="button" className="btn sm" disabled={stand === "laeuft"} title={stand === "laeuft" ? tt("Wird erstellt …") : ""} onClick={speichern}>{tt(stand === "laeuft" ? "Wird erstellt …" : "Schichtliste als Excel")}</button><span role="status">{stand === "panne" ? tt("Das hat nicht geklappt. Bitte noch einmal tippen.") : `${liste.length} ${tt(liste.length === 1 ? "Schicht" : "Schichten")}, ${tt("ohne Löhne")}`}</span></p> : null}
    </section>
  );
}
