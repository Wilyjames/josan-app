// ============================================================
//  MA-DESIGN-2 · das Blatt der Maquette (render() : .scrim + .sheet ;
//  sheetHtml() : H(i,c,t,s) = .sh-h, Fuß f(a,b) = .sh-f), Klassen der Palette (mx-) wie
//  die Rohkonvertierung. Als Portal über dem Fenster, im Bereich .mad.
// ============================================================
import { createContext, useContext, useEffect } from "react"; import { useRueckTaste } from "../maB3/rueckTaste.js";   // PR-ma-f-03 : le Retour ferme la feuille
import { createPortal } from "react-dom";
import { mq2StilEinsetzen } from "./stil.js";

const BlattZu = createContext(null);   // PR-ma-f-03 : la croix de BlattKopf ferme par la même entrée d'historique que le fond
const COL = { red: "mx-q-rot", gold: "mx-q-gold", blue: "mx-q-blau", amber: "mx-q-amber", green: "mx-q-ok" };

/** H(i,c,t,s) der Maquette — `icon` ist das <svg> aus der Rohkonvertierung. */
export function BlattKopf({ icon, c = "gold", t, s, onClose }) {
  mq2StilEinsetzen(); const blattZu = useContext(BlattZu);
  return (
    <div className="mx-sh-h">
      <span className={"mx-tic " + (COL[c] || COL.gold)}>{icon}</span>
      <span><b>{t}</b><small>{s}</small></span>
      <button className="mx-x" onClick={blattZu || onClose} aria-label="Schließen">
        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>
  );
}

export function Blatt({ offen, onClose, children, label = "Details" }) {
  const zu = useRueckTaste(!!offen, onClose);
  useEffect(() => {
    if (!offen) return undefined;
    const k = (ev) => { if (ev.key === "Escape" && onClose) zu(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [offen, onClose, zu]);
  if (typeof document === "undefined") return null;
  // PORTAIL VERS LA RACINE .maapp, JAMAIS LE CORPS (n°301, « un portail de plus se justifie par écrit ») :
  // la feuille (.mx-sheet, position:fixed, z-index 21) s'ouvre depuis une carte au fond de .macontent ; elle doit
  // couvrir toute la fenêtre MA, barre du bas (.mx-tabbar, fixe, z-index 8) comprise. Posée à la racine .maapp,
  // elle sort du contenu qui défile et passe au-dessus de la barre ; les styles `.maapp .mx-…` s'y appliquent
  // encore. Pas d'autre .maapp (la racine porte min-height 100vh : un second serait un écran vide) et jamais
  // le corps du document (hors .maapp, la feuille perdrait ses styles) : sans racine, la feuille reste en place.
  const blatt = (
    <>
      <div className={"mx-scrim" + (offen ? " on" : "")} onClick={zu} />
      <div className={"mx-sheet mx-q-blatt" + (offen ? " on" : "")} role="dialog" aria-modal="true" aria-label={label} aria-hidden={!offen}>
        {offen ? <BlattZu.Provider value={zu}>{children}</BlattZu.Provider> : null}
      </div>
    </>
  );
  const wurzel = document.querySelector(".maapp");
  return wurzel ? createPortal(blatt, wurzel) : blatt;
}
