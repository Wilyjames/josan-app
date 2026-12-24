// A1 (24.12.2026, Schlüssel erfahrung:lehre_wirkt_1224) — die Lehren für die Vorschläge des Plans: dieselbe Lesung (derselbe Cache) wie « Lehren für diese Woche »,
// also liest der Vorschlag eine gerade geschriebene Lehre sofort. AUS: nichts gelesen, null.
import { useEffect, useState } from "react";
import { queryClient } from "../../data/queryClient.js";
import { LEHREN_QK } from "../../lib/erfahrung/lehren.js";
import { lehrenRepository } from "../../lib/erfahrung/repository.js";
import { lehreFuerVorschlag, lehreWirktAn } from "../../lib/erfahrung/lehreWirkt1224.js";
import { baustellenDerWoche } from "./lageQuellen.js";

const QK = [...LEHREN_QK, "lage"];

/** Nur useState/useEffect: das Planungspanel steht auch ohne Anbieter von Abfragen. Gelesen und aufgefrischt wird über den Cache des Hauses. */
export function useLehrenVorschlag() {
  const an = lehreWirktAn(), [daten, setDaten] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    const lesen = () => queryClient.fetchQuery({ queryKey: QK, queryFn: () => lehrenRepository.liste(), staleTime: 30000 }).then((d) => { if (lebt) setDaten(Array.isArray(d) ? d : null); }, () => { if (lebt) setDaten(null); });
    lesen();
    const ab = queryClient.getQueryCache().subscribe((e) => { if (e.type === "updated" && e.action && e.action.type === "invalidate" && e.query.queryKey[0] === QK[0] && e.query.queryKey[1] === QK[1]) lesen(); });
    return () => { lebt = false; ab(); };
  }, [an]);
  return an ? daten : null;
}
/** Außerhalb eines Bildschirms (Wily) ; nie ein Fehler: ohne Lehren rechnet der Vorschlag wie bisher. */
export async function lehrenHolen() { if (!lehreWirktAn()) return null; try { return await lehrenRepository.liste(); } catch { return null; } }

const klein = (v) => String(v == null ? "" : v).trim().toLowerCase();
/** Der Kunde einer Baustelle: aus der jüngsten Woche, die ihn nennt. `wochen` : Wochen in der Form des Hauses, die jüngste zuerst. */
export function kundeVon(wochen, baustelle) {
  const n = klein(baustelle); if (!n) return "";
  for (const w of Array.isArray(wochen) ? wochen : [wochen]) { const b = baustellenDerWoche(w).find((x) => klein(x.name) === n && x.kunde); if (b) return b.kunde; }
  return "";
}
export const lehreAmOrt = (lehren, wochen, baustelle, o = {}) => (Array.isArray(lehren) && lehren.length ? lehreFuerVorschlag(lehren, { ...o, kunde: kundeVon(wochen, baustelle) }) : null);
