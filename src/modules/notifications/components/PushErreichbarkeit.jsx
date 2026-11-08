// ============================================================
//  06.11.2026 · notif-bout-en-bout D1 — « 📵 N Mitarbeiter ohne
//  verbundenes Handy » in der Glocke der Dispo. Zugeklappt eine Zeile ;
//  aufgeklappt die Namen, getrennt nach « kein Handy verbunden » und « kein
//  App-Konto » (dessen Glocken gehen an die Verwaltung). Ohne Zahlen (Demo,
//  Funktion nicht gesetzt, kein Recht) : nichts — die Glocke bleibt, wie sie war.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { ERREICHBARKEIT_KEY, erreichbarkeitLesen, erreichbarkeitSatz, ohneGeraet, ohneKonto } from "../erreichbarkeit.js";

export default function PushErreichbarkeit({ aktiv = false }) {
  const q = useQuery({ queryKey: ERREICHBARKEIT_KEY, queryFn: erreichbarkeitLesen, enabled: !!aktiv,
    staleTime: 10 * 60 * 1000, refetchOnWindowFocus: false });
  if (!aktiv) return null;
  const satz = erreichbarkeitSatz(q.data);
  if (!satz) return null;
  const geraet = ohneGeraet(q.data);
  const konto = ohneKonto(q.data);
  return (
    <details className="nc-erreichbarkeit" data-anker="glocke.push-erreichbarkeit">
      <summary>📵 {tt(satz.text)}</summary>
      {geraet.length > 0 && (<div className="nc-x"><b>{tt("Kein Handy verbunden")}</b> ({geraet.length}) : {geraet.map((e) => e.name).join(", ")}</div>)}
      {konto.length > 0 && (<div className="nc-x"><b>{tt("Kein App-Konto")}</b> ({konto.length}) : {konto.map((e) => e.name).join(", ")} — {tt("ihre Benachrichtigungen gehen an die Verwaltung")}</div>)}
    </details>
  );
}
