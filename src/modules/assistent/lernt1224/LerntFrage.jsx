// Sous la réponse : « Meintest du das auch mit „…“? » — deux boutons, une ligne après.
import "./lernt.css";
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
const DANACH = { alle: "Gemerkt. Ab jetzt versteht Wily das bei allen.", gemerkt: "Gemerkt für dich. Die Administration kann es für alle übernehmen.", hier: "Gemerkt, bis du die App schließt." };
export default function LerntFrage({ paar, ja, nein }) {
  const hier = useRef(null), da = paar ? paar.stand : null;
  useEffect(() => { if (da && hier.current && hier.current.scrollIntoView) hier.current.scrollIntoView({ block: "nearest", behavior: "instant" }); }, [da]);   // la question vient après la réponse : elle se voit
  if (!paar) return null;
  return (
    <div ref={hier} className="ja-lernt" data-anker="assistent.lernt" role="status">
      {DANACH[paar.stand] ? <p>{tt(DANACH[paar.stand])}</p> : <>
        <p>{tt("Meintest du das auch mit")} „{paar.erst}“?</p>
        <div className="ja-gesten">
          <button type="button" className="ja-btn" data-anker="assistent.lernt.ja" disabled={paar.stand === "laeuft"} title={paar.stand === "laeuft" ? tt("Wird gespeichert") : ""} onClick={ja}>{tt("Ja, merk dir das")}</button>
          <button type="button" className="ja-btn" data-anker="assistent.lernt.nein" disabled={paar.stand === "laeuft"} title={paar.stand === "laeuft" ? tt("Wird gespeichert") : ""} onClick={nein}>{tt("Nein")}</button>
        </div></>}
    </div>
  );
}
