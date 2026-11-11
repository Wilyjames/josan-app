// Fenêtre palette : .mx-scrim.on + .mx-sheet.on (fixées par A1 ; fenêtre de 520 px centrée ≥ 1024 px).
// rev-mab3 11.11 : « Échap » ferme la feuille comme le voile (clavier, bureau ≥ 1024 px).
import { useEffect } from "react";
export default function Blatt({ onClose, children }) {
  useEffect(() => {
    if (typeof window === "undefined" || !onClose) return undefined;
    const taste = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [onClose]);
  return (
    <>
      <div className="mx-scrim on" onClick={onClose} />
      <div className="mx-sheet on" role="dialog" aria-modal="true">
        {children}
      </div>
    </>
  );
}
