// A1 (24.12.2026, Schlüssel erfahrung:lehre_wirkt_1224) — die Lehren für die Vorschläge des Plans: dieselbe Lesung (derselbe Cache) wie « Lehren für diese Woche »,
// also liest der Vorschlag eine gerade geschriebene Lehre sofort. AUS: nichts gelesen, null.
import { useEffect, useState } from "react";
import { queryClient } from "../../data/queryClient.js";
import { LEHREN_QK } from "../../lib/erfahrung/lehren.js";
import { lehreWirktAn } from "../../lib/erfahrung/lehreWirkt1224.js";

const QK = [...LEHREN_QK, "lage"];
/** Erst beim Lesen geladen: der Speicher liest die Rechte (lib/roles.js), deren Kette die Lohnabrechnung erreicht; « Vergleich » zeigt die drei Pläne und lädt sie nicht (Wache c2-vergleich-ng-1219). */
const liste = async () => (await import("../../lib/erfahrung/repository.js")).lehrenRepository.liste();

/** Nur useState/useEffect: das Planungspanel steht auch ohne Anbieter von Abfragen. Gelesen und aufgefrischt wird über den Cache des Hauses. */
export function useLehrenVorschlag() {
  const an = lehreWirktAn(), [daten, setDaten] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    const lesen = () => queryClient.fetchQuery({ queryKey: QK, queryFn: liste, staleTime: 30000 }).then((d) => { if (lebt) setDaten(Array.isArray(d) ? d : null); }, () => { if (lebt) setDaten(null); });
    lesen();
    const ab = queryClient.getQueryCache().subscribe((e) => { if (e.type === "updated" && e.action && e.action.type === "invalidate" && e.query.queryKey[0] === QK[0] && e.query.queryKey[1] === QK[1]) lesen(); });
    return () => { lebt = false; ab(); };
  }, [an]);
  return an ? daten : null;
}
/** Außerhalb eines Bildschirms (Wily) ; nie ein Fehler: ohne Lehren rechnet der Vorschlag wie bisher. */
export async function lehrenHolen() { if (!lehreWirktAn()) return null; try { return await liste(); } catch { return null; } }

/** Der reine Teil steht für sich: der Worker der drei Pläne liest ihn, ohne Speicher und ohne Bildschirm. */
export { kundeVon, lehreAmOrt } from "./lehreOrt1224.js";
