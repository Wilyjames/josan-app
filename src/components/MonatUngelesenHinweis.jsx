// 24.12.2026 · Z5 (R30) — la phrase d'un refus sur un Monatsabschluss pas lu, avec « Erneut laden » (lib/monatUngelesen1224.js).
import { useState } from "react";
import { tt } from "../i18n.js";
import { UNGELESEN_SATZ, monatNeuLaden, nachLadenSatz } from "../lib/monatUngelesen1224.js";

const KNOPF = { pointerEvents: "auto", color: "inherit", background: "transparent", borderColor: "currentColor", marginLeft: "var(--sp-2)" };   // vu à l'écran : la pile des messages laisse passer les clics (styles.js, .toasts), le bouton non

export function MonatUngelesenHinweis({ monat = "" }) {
  const [laeuft, setLaeuft] = useState(false), [stand, setStand] = useState("");
  const erneut = async () => { setLaeuft(true); try { setStand(await monatNeuLaden(monat || undefined)); } finally { setLaeuft(false); } };
  return (<span data-testid="monat-ungelesen">{tt(stand ? nachLadenSatz(stand) : UNGELESEN_SATZ)}{" "}
    {stand === "offen" || stand === "zu" ? null : <button type="button" className="btn-ghost sm" style={KNOPF} onClick={erneut} disabled={laeuft}>{laeuft ? tt("Wird geladen …") : tt("Erneut laden")}</button>}</span>);
}
