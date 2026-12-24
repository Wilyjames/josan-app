// ============================================================
//  Z1 · F5b (13.12.2026) — UNTERKUNFT à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé).
//  Règles : unterkunftZwilling.js. L'action ouvre la maison par la porte de l'écran (oeffneHaus).
// ============================================================
import { nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo } from "react";
import { heuteIso, dayDate, isoDay } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { modulVerhaltenAn } from "./schalter.js";
import { useAusSpeicher } from "./ausSpeicher1223.js"; import { infoAn } from "./ressourcenInfo1223.js"; import { unterkunftBefund } from "./unterkunftZwilling.js"; import { monatsKostenAm } from "../../unterkunft/logic.js";
import ZwillingBefund from "./ZwillingBefund.jsx"; import { queryClient } from "../../../data/queryClient.js"; import { UNTERKUNFT_QK, UNTERKUNFT_KEY } from "../../unterkunft/repository.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { planZeitraumUngelesen } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js";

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
  const ein = an === undefined ? modulVerhaltenAn() : !!an; usePlanUngelesen();
  const vertraege = useAusSpeicher(["unterkunft", "vertraege"], ein && infoAn());   // ressourcen:info_1223 : le prix d'une nuit vide
  const daten = useMemo(() => (ein && Array.isArray(unterkuenfte) ? { unterkuenfte, schichten: planSchichten(weeks), heute: heute || heuteIso(), oeffnen, kosten: vertraege ? (u) => monatsKostenAm(u, vertraege) : null } : null), [ein, unterkuenfte, vertraege, weeks, heute, oeffnen]);
  const lf = useLeseFehler(UNTERKUNFT_KEY); const stand = queryClient.getQueryState?.(UNTERKUNFT_QK); if (!daten || nichtAllesGeladen(QUELLE.plan) || (lf && !daten.unterkuenfte.length) || (stand && stand.data === undefined)) return null; if (planZeitraumUngelesen(weeks, new Date(), new Date(Date.now() + 14 * 864e5))) return null;   /* C4 23.12 : une semaine des 14 jours non lue ≠ « keine Schicht mehr — Buchung beenden? » ; le bandeau du plan le dit */   // A4 (23.12) : les maisons pas encore lues (ou lecture tombée) ≠ rien à signaler ; MA-3 : sans le plan, jamais « Buchung beenden? »
  return <ZwillingBefund an rechne={unterkunftBefund} daten={daten} ueber="Zwilling · Unterkunft" anker="zwilling.unterkunft" />;
}
