// 25.12.2026 · alleErinnern1225.js, die ruhige Zeile nach dem Druck : wer erinnert ist, ob es nachgelesen ist, « Rückgängig ».
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { uhr, viele } from "../../../lib/zwilling/loesen/vertrag.js";
import { erinnertPruefen, erinnertZurueck } from "../alleErinnern1225.js";
import "../../smart/loesen1224.css"; import "../../../components/loesen/loesungen.css";

/** @param stand { add, tag, namen, ts, whatsapp } ; onZurueck() : das Board liest neu */
export default function ErinnertStand({ stand, setMsgs, onZurueck, pruefen = erinnertPruefen, zurueck = erinnertZurueck }) {
  const [beweis, setBeweis] = useState(""), [laeuft, setLaeuft] = useState(false), [fertig, setFertig] = useState(null), [auf, setAuf] = useState(false);
  useEffect(() => { if (!stand) return undefined; let da = true; pruefen(stand.add.map((m) => m.id)).then((b) => { if (da) setBeweis(b); }); return () => { da = false; }; }, [stand, pruefen]);
  const zurueckNehmen = async () => { if (laeuft) return; setLaeuft(true); const nein = await zurueck(stand, setMsgs); setLaeuft(false); setFertig(nein || `Erinnerung zurückgezogen, ${uhr()}`); if (!/^Die Erinnerung ließ/u.test(nein)) onZurueck(); };
  if (!stand) return null;
  if (fertig) return <p className="loes-w" role="status" data-anker="bestaetigung.erinnert">{tt(fertig)}</p>;
  return (
    <div className="loes fertig no-print" role="status" data-anker="bestaetigung.erinnert" data-beweis={beweis}><i aria-hidden="true" /><p><b>{viele(stand.namen.length, "Person", "Personen")} {tt("erinnert")}, {uhr(new Date(stand.ts))}</b>
      {beweis === "geprueft" ? <span className="loes-gelesen" data-beweis="geprueft">{tt("geprüft")}</span> : beweis === "fehlt" ? <small>{tt("Nicht jede Mitteilung liegt schon in der Ablage.")}</small> : beweis === "ungelesen" ? <small>{tt("Noch nicht nachgelesen.")}</small> : null}
      <span className="loes-links"><button type="button" className="loes-link" aria-expanded={auf} onClick={() => setAuf(!auf)}>{tt("Wer?")}</button><button type="button" className="loes-link" disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : ""} aria-busy={laeuft || undefined} onClick={zurueckNehmen}>{tt("Rückgängig")}</button></span>
      {auf ? <small>{stand.namen.join(", ")}</small> : null}{stand.whatsapp ? <small>{tt("Was du in WhatsApp selbst gesendet hast, bleibt dort.")}</small> : null}</p></div>
  );
}
