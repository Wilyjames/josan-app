// ============================================================
//  Z0 · 24.12.2026 — UN ORDRE PRÉPARÉ AILLEURS (la Lage, « Dein Tag ») ARRIVE CHEZ JOSAN : la phrase est posée tout de suite, sa carte dit à qui et quoi, rien ne part sans le « Ja ».
//  `ergaenzen` : il manque un mot de la personne ; la phrase attend dans le champ.
//  L'assistant s'ouvre avant ses lectures : la phrase attend celles dont les ordres vivent (et la Selbstständigkeit que la Leitung a fixée), au plus WARTEN_MS ; sinon la carte dirait « nicht gelesen ».
//  En mémoire, une fois, 20 s : comme la question apportée (startFrage.js).
// ============================================================
import { useEffect, useRef } from "react";
const FRIST_MS = 20000, WARTEN_MS = 6000, QUELLEN = ["zwillingEineSkala", "zwillingAutonomie", "r_kraftstoff", "r_material", "r_verwaltung", "r_fahrgemeinschaften"];
let post = null;
export function auftragLegen(a, jetzt = Date.now()) { const satz = String((a && a.satz) || ""); post = satz.trim() ? { satz, ergaenzen: !!a.ergaenzen, ...(a.entwurfId ? { entwurfId: a.entwurfId } : {}), seit: jetzt } : null; return !!post; }
export function auftragNehmen(jetzt = Date.now()) { const p = post; post = null; return p && jetzt - p.seit <= FRIST_MS ? p : null; }

/** SMART-1 26.12 : la phrase d'un bouton est déjà l'ordre exact ; relue comme une phrase dite, « Informiere die Besatzung … » devenait un changement de véhicule. `entwurfId` : l'ordre qui attend revient avec SON brouillon, jamais un second. */
export const wieGelegt = (a) => (a && a.entwurfId ? { entwurfId: a.entwurfId } : { wortlaut: true, taste: true });

/** `text` : ce qui est dans le champ ; la personne l'a changé entre-temps : rien ne part tout seul. Rend la même porte pour les gestes de l'onglet « Heute ». */
export function useAuftragPost({ an, wissen, text, setText, stellen }) {
  const offen = useRef(null), jetzt = useRef(null), uhr = useRef(null), da = QUELLEN.every((q) => wissen && wissen[q] !== undefined);
  useEffect(() => { jetzt.current = { text, stellen, da }; });
  const los = () => { const a = offen.current; offen.current = null; clearTimeout(uhr.current); if (a && jetzt.current.text === a.satz) jetzt.current.stellen(a.satz, wieGelegt(a)); };
  const nimm = (a) => {
    if (!a) return; if (!a.ergaenzen && jetzt.current && jetzt.current.da) { jetzt.current.stellen(a.satz, wieGelegt(a)); return; }
    setText(a.satz); if (a.ergaenzen) return;
    offen.current = a; clearTimeout(uhr.current); uhr.current = setTimeout(los, WARTEN_MS);
  };
  useEffect(() => { if (an) nimm(auftragNehmen()); return () => clearTimeout(uhr.current); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (da && offen.current && text === offen.current.satz) los(); });
  return nimm;
}
