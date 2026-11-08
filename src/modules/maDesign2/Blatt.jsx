// ============================================================
//  MA-DESIGN-2 · das Blatt der Maquette (render() : .scrim + .sheet ;
//  sheetHtml() : H(i,c,t,s) = .sh-h, Fuß f(a,b) = .sh-f), Klassen der Palette (mx-) wie
//  die Rohkonvertierung. Als Portal über dem Fenster, im Bereich .mad.
// ============================================================
import { useEffect } from "react";
import { createPortal } from "react-dom";

const COL = { red: ["var(--st-gefahr)", "var(--st-gefahr-fl)"], gold: ["var(--mx-gold-tief)", "var(--akzent-weich)"], blue: ["var(--st-info)", "var(--mx-info-fl)"], amber: ["var(--st-warn)", "var(--st-warn-fl)"], green: ["var(--st-ok)", "var(--st-ok-fl)"] };

/** H(i,c,t,s) der Maquette — `icon` ist das <svg> aus der Rohkonvertierung. */
export function BlattKopf({ icon, c = "gold", t, s, onClose }) {
  const [f, fs] = COL[c] || COL.gold;
  return (
    <div className="mx-sh-h">
      <span className="mx-tic" style={{ "--c": f, "--c-s": fs }}>{icon}</span>
      <span><b>{t}</b><small>{s}</small></span>
      <button className="mx-x" onClick={onClose} aria-label="Schließen">
        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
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
  // Portal in die Wurzel .maapp der App (die Palette hängt an .maapp) — kein eigenes
  // .maapp : die Wurzel trägt min-height 100vh, ein zweites wäre ein leerer Bildschirm.
  const ziel = document.querySelector(".maapp") || document.body;
  return createPortal(
    <>
      <div className={"mx-scrim" + (offen ? " on" : "")} onClick={onClose} />
      <div className={"mx-sheet" + (offen ? " on" : "")} role="dialog" aria-modal="true" aria-label={label} aria-hidden={!offen}>
        {offen ? children : null}
      </div>
    </>,
    ziel,
  );
}
