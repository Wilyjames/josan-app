// Fenêtre palette : .mx-scrim.on + .mx-sheet.on (fixées par A1 ; fenêtre de 520 px centrée ≥ 1024 px).
import { useEffect, useRef } from "react"; import { blattEinrichten } from "./blattHilfe.js";
export default function Blatt({ onClose, children }) {
  const ref = useRef(null); const zu = useRef(onClose); useEffect(() => { zu.current = onClose; });   // Échap, focus, nom accessible : blattHilfe.js
  useEffect(() => blattEinrichten(ref.current, typeof document !== "undefined" ? document : null, () => zu.current && zu.current()), []);
  return (
    <>
      <div className="mx-scrim on" onClick={onClose} />
      <div className="mx-sheet on" role="dialog" aria-modal="true" tabIndex={-1} ref={ref}>
        {children}
      </div>
    </>
  );
}
