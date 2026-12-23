// MA-1 · 23.12.2026 — à la place de « Ich bin vor Ort », quand l'app ne sait pas si l'équipe a déjà noté l'arrivée (maHeute/praesenzUngelesen.js).
import { useState } from "react";
import { tt } from "../../i18n.js";
import { PRAESENZ_FEHLT, praesenzNeuLesen } from "../maHeute/praesenzUngelesen.js";
export function PraesenzFehlt({ lesen = praesenzNeuLesen }) {
  const [laeuft, setLaeuft] = useState(false);
  const tun = async () => { setLaeuft(true); try { await lesen(); } finally { setLaeuft(false); } };
  return <>
    <p style={{ flex: "1 1 100%", margin: 0 }} data-anker="heute.praesenz-fehlt" role="status">{tt(PRAESENZ_FEHLT)}</p>
    <button type="button" className="mx-btn gold" style={{ flex: "1 1 100%", marginBottom: "var(--sp-2)" }} data-anker="heute.praesenz-laden" disabled={laeuft} onClick={tun}>{tt("Erneut laden")}</button></>;
}
