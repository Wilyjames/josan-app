// WILY ANTWORTET IN DER STADT (S2, 25.12.2026) — der echte Assistent, unsichtbar hinter der Stadt : er liest den Satz, prüft die Rechte, zeigt seine Karte und führt aus. Die Stadt spiegelt ihn (spiegel1225.js).
// Er steht bereit, sobald die Stadt sich gesetzt hat (NACH_MS) : was er lesen muss (Rechte, Selbstständigkeit), ist dann schon da. Kommt die erste Frage früher, liest er zuerst ERST_MS lang ; sonst hieße es « nur vorbereitet ».
// `wily(props)` : das Element des Assistenten, wie App.jsx es überall hinsetzt.
import { useEffect, useRef, useState } from "react";
import { durch } from "../../../lib/appRuht.js";
import { wilyAnmelden } from "./wilyBruecke.js";
export const NACH_MS = 6000, ERST_MS = 1800;

export default function WilyStadt({ wily }) {
  const wurzel = useRef(null), nr = useRef(0), seit = useRef(0), [da, setDa] = useState(false), [frage, setFrage] = useState(null);
  useEffect(() => {
    let uhr = 0; const auf = () => { if (!seit.current) { seit.current = Date.now(); setDa(true); durch(3000); } }, bald = setTimeout(auf, NACH_MS);
    const ab = wilyAnmelden({ wurzel: () => wurzel.current, fragen: (text) => { auf(); clearTimeout(uhr); nr.current += 1; const t = `stadt-${nr.current}`; uhr = setTimeout(() => { setFrage({ text, t }); durch(2000); }, Math.max(0, seit.current + ERST_MS - Date.now())); } });
    return () => { clearTimeout(bald); clearTimeout(uhr); ab(); };
  }, []);
  return <div ref={wurzel} hidden data-anker="wily-stadt">{da ? wily({ startFrage: frage, ohneBriefing: true }) : null}</div>;
}
