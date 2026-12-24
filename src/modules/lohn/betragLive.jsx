// ============================================================
//  24.12.2026 · A6 (Auftrag COORD4) — DER BETRAG ÄNDERT SICH, WÄHREND DIE FRAGE OFFEN IST.
//
//  A5 lehnt das Ja dann ab ; gesagt wurde es aber erst danach. Jetzt steht es in der Frage selbst, sobald die neue Zahl
//  auf dem Schirm ist : « Inzwischen geändert: … 640,00 € → 256,00 €. Bitte neu prüfen. » Hier wird nichts gerechnet und
//  nichts geschrieben : `satz` ist dieselbe Prüfung wie die nach dem Ja (LohnBereich.jsx#betragAnders).
// ============================================================
import { useEffect, useState } from "react";

const FRISCH_MS = 10000;
const hoerer = new Set();
/** Der Schirm hat seine Zeilen neu gemalt. */
export const standGemalt = () => { for (const f of [...hoerer]) f(); };

/** `frisch` : liest Abwesenheiten und Abzüge neu, beim Öffnen und solange die Frage offen ist. */
export default function BetragLive({ satz, frisch = null }) {
  const lesen = () => (typeof satz === "function" && satz()) || "";
  const [text, setText] = useState(lesen);
  useEffect(() => { const neu = () => setText(lesen()); hoerer.add(neu); neu(); return () => { hoerer.delete(neu); }; }, [satz]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (typeof frisch !== "function") return undefined; frisch(true); const t = setInterval(() => frisch(), FRISCH_MS); return () => clearInterval(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div role="alert" data-anker="lohn.betrag_geaendert">{text ? <p className="hint rot">⚠ {text}</p> : null}</div>;
}
