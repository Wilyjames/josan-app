// 24.12.2026 · « ZU VIEL ABGEZOGEN » — ein Beleg wurde nach dem Lohnabzug korrigiert. Der Lohn gibt das Geld mit einem Klick
// zurück ; nichts geschieht von selbst. Schlüssel `lohn:abzug_erstattung_1224` ; AUS : nichts (null), auch keine Abfrage.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx";
import { euroTausend as euro } from "../../../lib/format.js";
import { heuteMonat, monthLabel } from "../../../lib/dates.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { queryClient } from "../../../data/queryClient.js";
import { erstattungAn } from "../../kraftstoff/abzugZuViel1224.js";
import { kraftstoffErstattung } from "../../kraftstoff/repository.js";

export default function ZuVielAbgezogenTeil({ bearbeiter = null, toast, drole = null, schreibRechte = null, darf = false }) {
  const an = erstattungAn();
  const q = useQuery({ queryKey: ["kraftstoff", "zu_viel_abgezogen"], queryFn: () => kraftstoffErstattung.zuViel(), enabled: an });
  const [busy, setBusy] = useState(false);
  if (!an || !(q.isError || (q.data || []).length)) return null;
  const zahlen = async (x) => {
    if (busy) return;
    setBusy(true);
    try {
      const ja = await frage({ titel: tt("Zu viel abgezogen: zurückzahlen?"), text: `${x.maName} · ${euro(x.betrag)}`,
        details: <>{tt("Die Person bekommt den Betrag mit dem ersten Lohn zurück, der noch nicht abgeschlossen und nicht freigegeben ist. Sie wird benachrichtigt.")}<FolgenLohnTor geste="auszahlung" drole={drole} daten={{ maId: x.maId, name: x.maName, betrag: -x.betrag, monat: heuteMonat() }} /></>, okLabel: tt("Zurückzahlen") });
      if (!ja) return;
      const r = await kraftstoffErstattung.abzugErstatten({ maId: x.maId, betrag: x.betrag, bearbeiter, rolle: drole || null, schreibRechte });
      toast && toast(`✓ ${euro(r.betrag)} ${tt("zurück mit Lohn")} ${monthLabel(r.monat)}`);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally {
      setBusy(false);
      queryClient.invalidateQueries({ queryKey: ["kraftstoff"] }); queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  };
  return (
    <section className="sec" data-anker="lohn-zu-viel-abgezogen">
      <div className="sec-h"><span className="sec-n">{secIkone("↩")}</span><span className="sec-t">{tt("ZU VIEL ABGEZOGEN")} ({q.isError ? "?" : q.data.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Ein Tankbeleg wurde nach dem Lohnabzug korrigiert. Das Geld geht nur zurück, wenn du es hier bestätigst.")}</div>
        {q.isError && <div className="hint rot" role="alert">{tt("Nicht geladen — bitte neu laden.")}</div>}
        {(q.data || []).map((x) => (
          <div key={x.maId} className="kf-saldozeile" data-id={x.maId}>
            <b className="kf-saldozeile-n">{x.maName}</b><b className="kf-bew-b">{euro(x.betrag)}</b>
            {darf && <button className="btn-prim sm no-print" data-anker="lohn-zu-viel-zurueckzahlen" data-id={x.maId} disabled={busy} onClick={() => zahlen(x)}>↩ {tt("Zu viel abgezogen: zurückzahlen")}</button>}
          </div>))}
      </div>
    </section>);
}
