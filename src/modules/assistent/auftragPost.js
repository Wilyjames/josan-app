// ============================================================
//  Z0 · 24.12.2026 — UN ORDRE PRÉPARÉ AILLEURS (la Lage, « Dein Tag ») ARRIVE CHEZ JOSAN : la phrase est posée tout de suite, sa carte dit à qui et quoi, rien ne part sans le « Ja ».
//  `ergaenzen` : il manque un mot de la personne ; la phrase attend dans le champ.
//  L'assistant s'ouvre avant ses lectures : la phrase attend celles dont les ordres vivent, au plus WARTEN_MS ; sinon la carte dirait « nicht gelesen ».
//  En mémoire, une fois, 20 s : comme la question apportée (startFrage.js).
// ============================================================
import { useEffect, useRef } from "react";
const FRIST_MS = 20000, WARTEN_MS = 6000, QUELLEN = ["r_kraftstoff", "r_material", "r_verwaltung", "r_fahrgemeinschaften"];
let post = null;
export function auftragLegen(a, jetzt = Date.now()) { const satz = String((a && a.satz) || ""); post = satz.trim() ? { satz, ergaenzen: !!a.ergaenzen, seit: jetzt } : null; return !!post; }
export function auftragNehmen(jetzt = Date.now()) { const p = post; post = null; return p && jetzt - p.seit <= FRIST_MS ? p : null; }

/** `text` : ce qui est dans le champ ; la personne l'a changé entre-temps : rien ne part tout seul. */
export function useAuftragPost({ an, wissen, text, setText, stellen }) {
  const offen = useRef(null), jetzt = useRef(null), da = QUELLEN.every((q) => wissen && wissen[q] !== undefined);
  useEffect(() => { jetzt.current = { text, stellen }; });
  useEffect(() => {
    if (!an) return undefined;
    const p = auftragNehmen(); if (!p) return undefined;
    setText(p.satz); if (p.ergaenzen) return undefined;
    offen.current = p.satz; const t = setTimeout(los, WARTEN_MS); return () => clearTimeout(t);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  function los() { const s = offen.current; offen.current = null; if (s && jetzt.current.text === s) jetzt.current.stellen(s); }
  useEffect(() => { if (da && offen.current && text === offen.current) los(); }, [da, text]);
}
