// ============================================================
//  MA-DESIGN-2 · das Blatt der Maquette (scrim + .sheet, sheetHtml() :
//  H(i,c,t,s) = .sh-h, Körper .sh-b, Fuß f(a,b) = .sh-f) — als Portal über
//  dem Fenster, im Behälter des Schirms (.mq2 .mq2-<schirm>), damit die
//  Klassen des Schirms gelten.
// ============================================================
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Ic, Tic } from "./mq2Icons.jsx";

/** Kopf des Blatts : H(i,c,t,s) der Maquette. */
export function BlattKopf({ i, c, t, s, onClose }) {
  return (
    <div className="sh-h">
      {i ? <Tic n={i} c={c} /> : <span className="mq-flex1" />}
      {t != null && <span><b>{t}</b><small>{s}</small></span>}
      <button type="button" className="x" onClick={onClose} aria-label="Schließen"><Ic n="x" /></button>
    </div>
  );
}

/** Scrim + Blatt. `offen` steuert die Klasse `on` wie in der Maquette. */
export function Mq2Blatt({ schirm, offen, onClose, children, label = "Details" }) {
  useEffect(() => {
    if (!offen) return undefined;
    const k = (ev) => { if (ev.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [offen, onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className={`mq2 mq2-${schirm} mq2-blatt`} style={{ pointerEvents: offen ? "auto" : "none" }}>
      <div className={"scrim" + (offen ? " on" : "")} onClick={onClose} />
      <div className={"sheet" + (offen ? " on" : "")} role="dialog" aria-modal="true" aria-label={label} aria-hidden={!offen}>
        {offen ? children : null}
      </div>
    </div>,
    document.body,
  );
}
