// ============================================================
//  N6 · 24.12.2026 — DIE FAHRZEUGLISTE LIEST, WAS SIE BISHER « NICHT GEMESSEN » NANNTE.
//  Kilometer, getankte Liter, besetzte Plätze und Stillstand stehen in der App, nur nicht im Fuhrpark :
//    · Kilometer         → die genehmigten Kraftstoff-Anfragen mit Fahrzeug (dieselbe Liste wie « Fahrten je Fahrzeug ») ;
//    · getankte Liter    → der echte Verbrauch aus Tankbelegen mit Kilometerstand (`echterVerbrauch`), auf diese Kilometer ;
//    · besetzte Plätze   → die Fahrgemeinschaften bis heute : Fahrer und Mitfahrer je Fahrt ;
//    · Stillstand        → die Status-Änderungen des Fahrzeugs im Verlauf (Werkstatt, stillgelegt), Tag für Tag.
//  Eine Quelle, die nicht antwortet, bleibt undefined (« nicht gelesen ») ; gelesen und nichts eingetragen = null. Nie eine 0
//  für etwas, das niemand eingetragen hat. Reine Funktionen ; gelesen wird in `useEffizienzQuellen`.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { useLeseFehler } from "../../lib/leseFehlerHook.js"; import { FUELREQ_KEY as FUELREQ } from "../kraftstoff/repository.js";
import { selbstLesen } from "../../lib/assistent/selbstLesen1224.js";
import { anfrageZeitpunkt, echterVerbrauch, istGenehmigt, kmDerAnfrage } from "../kraftstoff/logic.js";

const tag = (x) => { const s = String(x || ""); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : berlinTag(s) || s.slice(0, 10); };
const rund = (x) => Math.round(x * 10) / 10;
const RUHT = new Set(["werkstatt", "stillgelegt"]);
export const STATUS_AKTIONEN = Object.freeze(["fahrzeug_angelegt", "fahrzeug_geaendert"]);

/** Kilometer und Zahl der erfassten Fahrten des Monats je Fahrzeug : { [id]: { km, n } }. Ohne Anfrage mit Kilometern : kein Eintrag. */
export function kmImMonat(anfragen = [], monat = "", heute = "") {
  const out = {};
  for (const a of anfragen || []) {
    if (!a || !a.fahrzeugId || !istGenehmigt(a.status)) continue;
    const t = tag(anfrageZeitpunkt(a) || a.createdAt), km = +kmDerAnfrage(a);
    if (t.slice(0, 7) !== monat || (heute && t > heute) || !(km > 0)) continue;
    const o = out[a.fahrzeugId] || (out[a.fahrzeugId] = { km: 0, n: 0 }); o.km = rund(o.km + km); o.n += 1;
  }
  return out;
}

/** Personen je Fahrt im Schnitt : { [id]: schnitt }. */
export function plaetzeImMonat(fahrgemeinschaften = [], monat = "", heute = "") {
  const je = {};
  for (const f of fahrgemeinschaften || []) {
    const t = tag(f && f.datum);
    if (!f || !f.fahrzeugId || t.slice(0, 7) !== monat || (heute && t > heute) || /abgelehnt|storniert|vorschlag/i.test(String(f.status || ""))) continue;
    const n = (f.fahrer ? 1 : 0) + (Array.isArray(f.mitfahrer) ? f.mitfahrer.length : 0);
    if (n) (je[f.fahrzeugId] = je[f.fahrzeugId] || []).push(n);
  }
  return Object.fromEntries(Object.entries(je).map(([id, l]) => [id, rund(l.reduce((a, b) => a + b, 0) / l.length)]));
}

/** Die Tage des Monats bis heute, an denen das Fahrzeug in der Werkstatt stand oder stillgelegt war (Verlauf + heutiger Status). */
export function stillstandImMonat(fahrzeug, verlauf = [], monat = "", heute = "") {
  if (!fahrzeug || !monat || !heute) return null;
  const eigen = (verlauf || []).filter((e) => e && STATUS_AKTIONEN.includes(e.aktion) && String((e.ref && e.ref.id) || e.ref || "") === fahrzeug.id && e.details && e.details.status)
    .map((e) => ({ t: tag(e.ts), ts: String(e.ts || ""), status: e.details.status, vorher: String(e.vorher || "").split(" · ").pop() || null })).sort((a, b) => (a.ts < b.ts ? -1 : 1));
  const am = (t) => { const bis = eigen.filter((e) => e.t <= t); if (bis.length) return bis[bis.length - 1].status; return eigen.length ? eigen[0].vorher : fahrzeug.status; };
  let n = 0; const ab = tag(fahrzeug.createdAt || "");
  for (let t = `${monat}-01`; t <= heute && t.slice(0, 7) === monat; t = berlinTagPlus(t, 1)) if ((!ab || t >= ab) && RUHT.has(String(am(t) || ""))) n += 1;
  return n;
}

/** Legt die vier Messwerte zu den Fuhrpark-Daten. Quelle undefined = nicht gelesen (kein Feld) ; gelesen und leer = null. */
export function mitGelesenem(daten = {}, { fahrzeuge = [], anfragen, fahrgemeinschaften, verlauf, preisEurL = null, monat = "", heute = "" } = {}) {
  const km = anfragen ? kmImMonat(anfragen, monat, heute) : null, sitz = fahrgemeinschaften ? plaetzeImMonat(fahrgemeinschaften, monat, heute) : null;
  const vb = anfragen ? new Map(echterVerbrauch({ anfragen }, { preisEurL, fahrzeuge }).map((z) => [z.fahrzeugId, z.istVerbrauch])) : null;
  const out = {};
  for (const f of fahrzeuge || []) {
    const d = { ...(daten[f.id] || {}) };
    if (km) { const k = km[f.id]; d.km = k ? k.km : null; d.kmFahrten = k ? k.n : 0; const v = vb.get(f.id); d.liter = d.km && v ? rund((d.km * v) / 100) : null; }
    if (sitz) d.personenSchnitt = sitz[f.id] ?? null;
    if (verlauf) d.stillstandTage = stillstandImMonat(f, verlauf, monat, heute);
    out[f.id] = d;
  }
  return out;
}

const oder = (q) => (q.data && q.data.da ? q.data.wert : undefined);
/** Die drei Quellen, geteilt mit ihren Schirmen ; `laedt` : noch unterwegs. */
export function useEffizienzQuellen({ anfragen, anfragenLaedt }) {
  const weg = !!useLeseFehler(FUELREQ) && !(anfragen || []).length;   // gefallen und kein früherer Stand : nicht gelesen, nicht « nicht eingetragen »
  const qf = useQuery({ queryKey: ["fahrgemeinschaft", "effizienz"], staleTime: 60000, queryFn: () => selbstLesen(async () => { const m = await import("../fahrgemeinschaft/repository.js"), l = await m.fahrgemeinschaftenRepository.liste(); return leseFehlerFuer(m.FAHRGN_KEY) ? null : l; }) });
  const qv = useQuery({ queryKey: ["fuhrpark", "statusverlauf"], staleTime: 60000, queryFn: () => selbstLesen(async () => (await import("../../lib/verlauf.js")).verlaufListeGezielt({ aktionen: [...STATUS_AKTIONEN] }), { gut: (v) => Array.isArray(v) && !v.unvollstaendig }) });
  const fg = oder(qf), vl = oder(qv);
  return useMemo(() => ({ anfragen: anfragenLaedt || weg ? undefined : anfragen, fahrgemeinschaften: fg, verlauf: vl, laedt: !!anfragenLaedt || qf.isLoading || qv.isLoading }), [anfragen, anfragenLaedt, weg, fg, vl, qf.isLoading, qv.isLoading]);
}
