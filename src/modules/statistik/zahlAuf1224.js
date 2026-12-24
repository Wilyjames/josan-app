// FONCTIONS-1, 24.12.2026 — welche Zahl offen ist (ZahlAuf.jsx) : eine je Tabelle. `zahlZeigen` : ein anderer Block derselben Seite, oder Wily, öffnet eine Zahl der Rentabilität.
import { useEffect, useRef, useState } from "react"; import { zahlOeffnetAn } from "./zahlTeile1224.js"; import { zahlPost, zahlPostHoeren, zahlMerken } from "../../lib/navigation/zielImFeld1224.js"; import { feldZiel } from "../../lib/navigation/feldZiel1224.js"; import { zielSetzen } from "../suche/ziel.js";

/** Zum Eintrag : Schirm, Zeile, Haus. `z` : das `ziel` eines Teils (positionZiel, rechnungZiel …). */
export function zumEintrag(goto, z) { if (z.haus) zielSetzen("unterkunft", "haus:fokus", { hausId: z.haus, seg: "haeuser" }); goto(z.view, z.opt); if (z.feld) feldZiel({ feld: z.feld, oeffner: z.oeffner || null }); }

export const zahlZeigen = (k, s) => zahlPost({ k, s });

/** → { an, auf: {k, s, z} | null, um(k, s, z), zu() }. `k` : Baustelle oder SUMME ; `s` : Spalte ; `z` : die Zeile, unter der es aufgeht (sonst `k`).
 *  `welt` (nur die Rentabilität) : { drole, periode, anker, … } ; die offene Zahl wird damit gemerkt, für Wily. `setze(periode, anker)` : Wily nennt eine andere Zeit. */
export function useZahlAuf({ hoert = false, welt = null, setze = null } = {}) {
  const [auf, setAuf] = useState(null), an = zahlOeffnetAn(), tun = useRef(null);
  useEffect(() => { tun.current = (z) => { if (setze && z.periode) setze(z.periode, z.anker ? new Date(z.anker) : null); setAuf({ k: z.k, s: z.s, z: z.k }); }; });
  useEffect(() => (hoert && an ? zahlPostHoeren((z) => tun.current(z)) : undefined), [hoert, an]);
  useEffect(() => { if (an && welt && auf) zahlMerken({ ...welt, k: auf.k, s: auf.s }); });
  return { an, auf: an ? auf : null, um: (k, s, z = k) => setAuf((a) => (a && a.k === k && a.s === s && a.z === z ? null : { k, s, z })), zu: () => setAuf(null) };
}
