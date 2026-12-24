// 24.12.2026 · La Lohnart de la Pfändung, dans les Konditionen (clé AUS `lohn:pfaendung_1224`, Lohnbuchhaltung seule).
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { queryClient } from "../../../data/queryClient.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { darfPfaendung, lohnartenBelegt, pfaendungAn, pfaendungRepository, PFAENDUNG_QK } from "../pfaendung.js";
import { lohnartBelegt } from "../pfaendungRegel.js";
import "./pfaendung.css";

export default function PfaendungLohnart({ sd, drole = null, toast }) {
  const an = pfaendungAn() && darfPfaendung(drole);
  const q = useQuery({ queryKey: PFAENDUNG_QK, queryFn: () => pfaendungRepository.stand(), enabled: an });
  const [w, setW] = useState(null);
  if (!an) return null;
  const jetzt = q.data ? String(q.data.lohnart) : "", wert = w == null ? jetzt : w;
  const fehler = !/^\d{1,5}$/.test(wert) || +wert < 1 ? "Lohnart muss eine ganze Zahl sein" : lohnartBelegt(wert, lohnartenBelegt(sd)) ? "Diese Lohnart ist schon vergeben" : "";
  const speichern = async () => {
    try { await pfaendungRepository.lohnartSetzen({ lohnart: +wert, sd, drole }); setW(null); toast && toast(tt("Gespeichert")); await queryClient.invalidateQueries({ queryKey: PFAENDUNG_QK }); }
    catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
  };
  return (
    <section className="sec" data-testid="pfaendung-lohnart">
      <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span><span className="sec-t">{tt("PFÄNDUNG")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Unter dieser Lohnart steht die Pfändung in der DATEV-Datei. Die Nummer nennt das Steuerbüro.")}</div>
        <div className="pfd-form">
          <label><span>{tt("Lohnart")}</span><input className="inp" inputMode="numeric" value={wert} disabled={!q.data} aria-label={tt("Lohnart der Pfändung")} onChange={(e) => setW(e.target.value.trim())} /></label>
          <div className="pfd-akt"><button className="btn" disabled={w == null || w === jetzt || !!fehler} title={fehler ? tt(fehler) : w == null || w === jetzt ? tt("Keine Änderung zu speichern") : ""} onClick={speichern}>{tt("Lohnart speichern")}</button>
            {w != null && fehler && <span className="hint">{tt(fehler)}</span>}</div>
        </div>
      </div>
    </section>
  );
}
