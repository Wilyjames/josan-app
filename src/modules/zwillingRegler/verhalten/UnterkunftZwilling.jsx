// ============================================================
//  Z1 · F5b (13.12.2026) — UNTERKUNFT à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé).
//  Règles : unterkunftZwilling.js. L'action ouvre la maison par la porte de l'écran (oeffneHaus).
// ============================================================
import { useMemo } from "react";
import { heuteIso, dayDate, isoDay } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { modulVerhaltenAn } from "./schalter.js";
import { unterkunftBefund } from "./unterkunftZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

/** Les Schichten du plan, à plat : [{ maId, name, datum }]. */
// eslint-disable-next-line react-refresh/only-export-components -- règle partagée (sans état), lue aussi par les bancs
export function planSchichten(weeks = []) {
  const out = [];
  for (const w of Array.isArray(weeks) ? weeks : []) {
    let l;
    try { l = weekEinsaetze(w); } catch { l = []; }
    for (const e of l) { const d = dayDate(w.monday, e.tag); if (d) out.push({ maId: e.maId || "", name: e.name || "", datum: isoDay(d), baustelle: e.baustelle || "" }); }
  }
  return out;
}

export default function UnterkunftZwillingPanel({ unterkuenfte, weeks, oeffnen = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => (ein && Array.isArray(unterkuenfte) ? { unterkuenfte, schichten: planSchichten(weeks), heute: heute || heuteIso(), oeffnen } : null), [ein, unterkuenfte, weeks, heute, oeffnen]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={unterkunftBefund} daten={daten} ueber="Zwilling · Unterkunft" anker="zwilling.unterkunft" />;
}
