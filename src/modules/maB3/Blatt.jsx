// Fenêtre palette : .mx-scrim.on + .mx-sheet.on (fixées par A1 ; fenêtre de 520 px centrée ≥ 1024 px).
export default function Blatt({ onClose, children }) {
  return (
    <>
      <div className="mx-scrim on" onClick={onClose} />
      <div className="mx-sheet on" role="dialog" aria-modal="true">
        {children}
      </div>
    </>
  );
}
