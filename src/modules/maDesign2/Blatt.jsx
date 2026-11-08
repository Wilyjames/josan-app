// ============================================================
//  MA-DESIGN-2 · das Blatt der Maquette (render() : .scrim + .sheet ;
//  sheetHtml() : H(i,c,t,s) = .sh-h, Fuß f(a,b) = .sh-f), Klassen md-* wie
//  die Rohkonvertierung. Als Portal über dem Fenster, im Bereich .mad.
// ============================================================
import { useEffect } from "react";
import { createPortal } from "react-dom";

const COL = { red: ["var(--red)", "var(--red-s)"], gold: ["var(--gold-d)", "var(--gold-p)"], blue: ["var(--blue)", "var(--blue-s)"], amber: ["var(--amber)", "var(--amber-s)"], green: ["var(--green)", "var(--green-s)"] };

/** H(i,c,t,s) der Maquette — `icon` ist das <svg> aus der Rohkonvertierung. */
export function BlattKopf({ icon, c = "gold", t, s, onClose }) {
  const [f, fs] = COL[c] || COL.gold;
  return (
    <div className="md-sh-h">
      <span className="md-tic" style={{ "--c": f, "--c-s": fs }}>{icon}</span>
      <span><b>{t}</b><small>{s}</small></span>
      <button className="md-x" onClick={onClose} aria-label="Schließen">
        <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>
  );
}

export function Blatt({ offen, onClose, children, label = "Details" }) {
  useEffect(() => {
    if (!offen) return undefined;
    const k = (ev) => { if (ev.key === "Escape" && onClose) onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [offen, onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="mad mq2-blatt" style={{ pointerEvents: offen ? "auto" : "none" }}>
      <div className={"md-scrim" + (offen ? " md-on" : "")} onClick={onClose} />
      <div className={"md-sheet" + (offen ? " md-on" : "")} role="dialog" aria-modal="true" aria-label={label} aria-hidden={!offen}>
        {offen ? children : null}
      </div>
    </div>,
    document.body,
  );
}
