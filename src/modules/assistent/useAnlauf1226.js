// Z2 26.12.2026 — der Anlauf am Schirm : beim Öffnen und bei jedem Tippen ins Feld. `da` : die Welt dieses Augenblicks ; `belegt` : im Feld steht schon etwas, dann nur noch kleine Schritte ; `buero` : das Büro oder die App des Mitarbeiters.
import { useCallback, useEffect, useRef } from "react"; import { anlaufen } from "../../lib/assistent/anlauf1226.js"; import { leserSchritte } from "./anlaufLeser1226.js";
/** Ohne den Plan hören die Leser sofort auf, und der Anlauf wäre umsonst. */
const planDa = (o) => { const w = (o && o.welt) || {}, l = (w.data && w.data.weeks) || w.maWochen; return Array.isArray(l) && l.length > 0; };
export function useAnlauf(da, belegt, buero) {
  const D = useRef(null); useEffect(() => { D.current = { da, belegt }; });
  const ruht = useCallback(() => anlaufen({ wer: buero ? "buero" : "ma", schritte: leserSchritte(() => D.current && D.current.da()), darf: () => !!D.current && (!planDa(D.current.da()) ? "warte" : D.current.belegt() ? "leicht" : true) }), [buero]);
  useEffect(() => { ruht(); return () => { D.current = null; }; }, [ruht]);
  return ruht;
}
