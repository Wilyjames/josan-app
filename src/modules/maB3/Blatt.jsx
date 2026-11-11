// Fenêtre palette : .mx-scrim.on + .mx-sheet.on (fixées par A1 ; fenêtre de 520 px centrée ≥ 1024 px).
import { useEffect, useRef } from "react"; import { blattEinrichten } from "./blattHilfe.js"; import { useRueckTaste } from "./rueckTaste.js";
export default function Blatt({ onClose, children }) {
  const ref = useRef(null); const rueck = useRueckTaste(true, onClose); const zu = useRef(rueck); useEffect(() => { zu.current = rueck; });   // Échap, focus, nom accessible : blattHilfe.js · PR-ma-f-03 : le Retour ferme la feuille
  useEffect(() => blattEinrichten(ref.current, typeof document !== "undefined" ? document : null, () => zu.current && zu.current()), []);
  return (
    <>
      <div className="mx-scrim on" onClick={rueck} />
      <div className="mx-sheet on" role="dialog" aria-modal="true" tabIndex={-1} ref={ref}>
        {children}
      </div>
    </>
  );
}
