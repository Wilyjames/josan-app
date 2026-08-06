// ============================================================
//  Bestaetigen — la boîte de confirmation de la maison.
//
//  Wortlaut 25.07 (28) : « lorsqu'on clique sur un schicht (sa miniature) pour
//  le löschen on doit avoir un message pour se rassurer ; s'il clique sur ok
//  ça se löschen ».
//
//  Pourquoi pas le `confirm()` du navigateur, qui existait déjà :
//    · il DISPARAÎT dans une WebView native (iOS WKWebView le bloque dans
//      plusieurs configurations) — or l'app part vers l'App Store ;
//    · il ne peut afficher qu'une ligne de texte : impossible de dire CE QU'ON
//      PERD, ni de nommer le chantier et le jour concernés ;
//    · il fige tout le fil d'exécution et ne ressemble à rien du reste de l'app.
//
//  Un geste destructeur mérite d'être lu avant d'être commis. La boîte nomme
//  donc l'objet, liste ce qui disparaît, et met le bouton dangereux à droite —
//  jamais sous le pouce par défaut.
// ============================================================
import { useEffect, useRef } from "react";
import { tt } from "../i18n.js";
import { C } from "../styles.js";

export default function Bestaetigen({
  titel, text, details = null,
  okLabel = null, abbrechenLabel = null,
  gefahr = true,
  onOk, onAbbrechen,
}) {
  const okRef = useRef();

  // Échap = annuler. Le focus part sur ANNULER, jamais sur le bouton rouge :
  // une pression sur Entrée par réflexe ne doit rien détruire.
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onAbbrechen && onAbbrechen(); };
    window.addEventListener("keydown", onKey);
    okRef.current && okRef.current.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onAbbrechen]);

  return (
    <div className="modal-bg" role="dialog" aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onAbbrechen && onAbbrechen()}>
      <div className="modal" style={{ maxWidth: 460, width: "92vw" }}>
        <div className="modal-h">
          <span className="antrag-ic" style={{ background: gefahr ? C.red : C.prim }}>
            {gefahr ? "🗑" : "?"}</span>
          <b>{titel || tt("Wirklich löschen?")}</b>
          <button className="m-x" onClick={onAbbrechen}>{tt("×")}</button>
        </div>
        <div style={{ padding: "4px 22px 0" }}>
          {text && <p style={{ margin: "6px 0 0", fontSize: "var(--fs-lg)", lineHeight: 1.5 }}>{text}</p>}
          {details && (
            <div className="hint" style={{ marginTop: 10, whiteSpace: "pre-line" }}>{details}</div>
          )}
        </div>
        <div className="m-actions">
          {/* Annuler d'abord : c'est le choix sans conséquence. */}
          <button ref={okRef} className="btn-ghost" onClick={onAbbrechen}>
            {abbrechenLabel || tt("Abbrechen")}</button>
          <button className="btn-prim" style={gefahr ? { background: C.red } : undefined}
            onClick={onOk}>{okLabel || tt("OK, löschen")}</button>
        </div>
      </div>
    </div>
  );
}
