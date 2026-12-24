// 24.12.2026 · A5 — EINE LESUNG IST GEFALLEN : das Band im Lohn-Monat sagt welche, von wann die Beträge sind, und liest neu.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { leseFehlerListe } from "../../../lib/leseFehler.js";
import { quelleNeuLaden } from "../../../lib/leseFehlerHook.js";
import { lohnStandLesen, lohnStandText } from "../lohnStand.js";

export default function LohnSperreBand({ sperre = null, toast = null }) {
  const qc = useQueryClient();
  const [laeuft, setLaeuft] = useState(false);
  if (!sperre || sperre.art !== "fehler") return null;
  const nochmal = async () => {
    setLaeuft(true);
    try {
      const offen = await quelleNeuLaden(leseFehlerListe().map((f) => f.key));   // alles Gefallene, auch die Wochen
      await qc.refetchQueries({ type: "active", predicate: (q) => q.state.status === "error" });
      if (offen && toast) toast(tt("Noch nicht gelesen. Bitte gleich noch einmal versuchen."), "err");
    } catch (e) { console.warn("[lohn] neu laden", e); if (toast) toast(tt("Noch nicht gelesen. Bitte gleich noch einmal versuchen."), "err"); } finally { setLaeuft(false); }
  };
  return (
    <div className="hint rot" role="alert" data-testid="lohn-sperre-band">
      ⚠ <b>{tt(sperre.text)}</b> {tt(lohnStandText(lohnStandLesen()))}{" "}
      <button type="button" className="btn-ghost sm" data-anker="lohn-noch-einmal-laden" onClick={nochmal} disabled={laeuft}>
        {laeuft ? tt("Wird geladen …") : tt("Noch einmal laden")}</button>
    </div>);
}
