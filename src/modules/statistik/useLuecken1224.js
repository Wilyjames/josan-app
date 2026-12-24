// 24.12.2026 — was der Rentabilität fehlt, als Hook (Regeln : quellenGelesen1224.js).
import { useEffect, useMemo, useState } from "react";
import { useRechteStand } from "../../lib/kvLeseRecht.js";
import { aufLeseFehler, leseFehlerFuer } from "../../lib/leseFehler.js";
import { schaetzungFehlt } from "./quellenGelesen1224.js";
import { dreiQuellenNeuLesen } from "./hooks.js";

const KOSTEN_QUELLEN = ["state:statistik", "state:verwaltung", "state:fuhrpark", "state:material", "state:fuelreq", "state:unterkunft", "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen", "state:finanzen"];

/** → { schaetzung, gefallen, lohn } für `mitLuecken`. Folgt der Tabelle der Rechte und dem Register der gefallenen Lesungen. */
export function useLuecken({ fuelwk, ungelesen = null, lohn = false }) {
  useRechteStand(); const [, neu] = useState(0);
  useEffect(() => aufLeseFehler(() => neu((n) => n + 1)), []);
  // Eine gefallene Quelle ist wieder da : die Statistik liest sich neu, der Vermerk geht mit der Lücke.
  const offen = !!ungelesen && Object.keys(ungelesen).length > 0;
  useEffect(() => (offen ? aufLeseFehler(() => { if (!leseFehlerFuer(KOSTEN_QUELLEN)) dreiQuellenNeuLesen(); }) : undefined), [offen]);
  const schaetzung = schaetzungFehlt(fuelwk);
  return useMemo(() => ({ schaetzung, gefallen: ungelesen, lohn }), [schaetzung, ungelesen, lohn]);
}
