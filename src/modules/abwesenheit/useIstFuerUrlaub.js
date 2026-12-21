// ============================================================
//  17.11.2026 · LOHN B1c — DAS IST FÜR « DIE ARBEIT GEHT VOR », FÜR SCHIRME OHNE IST.
//  Urlaubskonto (Verwaltung), Vorschau der Genehmigung und der Hinweis « Arbeit statt Urlaub » bekamen
//  das Ist nie gereicht. Unter lohn:urlaub_arbeit_mit_ist_1117 lesen sie `state:ist` selbst, wie sie
//  `state:buero` lesen (Zustand + Effekt, kein QueryClient nötig) ; AUS : keine Lesung, `null` — die
//  Rechnung von heute.
// ============================================================
import { useEffect, useState } from "react";
import { sGet } from "../../lib/storage.js";
import { urlaubArbeitMitIstAn } from "../../lib/lohnSchalter1117b1.js";

/** Das Ist (`state:ist`) oder `null` (Schalter AUS, noch nicht gelesen, Lesefehler). */
export function useIstFuerUrlaub() {
  const an = urlaubArbeitMitIstAn();
  const [ist, setIst] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let ok = true;
    sGet("state:ist", {}).then((v) => { if (ok) setIst(v && typeof v === "object" ? v : null); }).catch(() => {});
    return () => { ok = false; };
  }, [an]);
  return an ? ist : null;
}
