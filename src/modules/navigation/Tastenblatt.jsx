// ============================================================
//  LA FEUILLE DES RACCOURCIS, ouverte par « ? ». (Clause 407, lot N5 ;
//  clause 417 : 7A.) Elle ne montre que ce qui marche pour CE profil : un
//  « G puis lettre » vers un écran qu'il n'a pas n'y figure pas.
// ============================================================
import { useEffect } from "react";
import { tt } from "../../i18n.js";
import { GEHE_ZU } from "../../lib/navigation/tasten.js";
import "./zielZonen.css";   // M3.css-cibles (12.11.2026, wagon W5-cibles)

export default function Tastenblatt({ allow = [], onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const zeilen = [
    [["Ctrl", "K"], tt("Suche in der ganzen App")],
    [["Alt", "←"], tt("Zurück")],
    [["Alt", "→"], tt("Vor")],
    [["/"], tt("Suchfeld dieses Bildschirms")],
    ...GEHE_ZU.filter((g) => allow.includes(g.view)).map((g) => [["G", g.taste.toUpperCase()], tt(g.wort)]),
    [["?"], tt("Diese Übersicht")],
  ];
  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className="modal tasten-blatt" role="dialog" aria-modal="true" aria-label={tt("Tastenkürzel")} data-anker="nav.tasten">
        <div className="modal-h"><b>{tt("Tastenkürzel")}</b>
          <button type="button" className="m-x" autoFocus data-anker="nav.tasten-schliessen" aria-label={tt("Schließen")} onClick={onClose}>{tt("×")}</button></div>
        <div className="modal-b"><dl className="tasten-liste">
          {zeilen.map(([tasten, was]) => (
            <div className="tasten-zeile" key={tasten.join("+")}>
              <dt>{tasten.map((t, i) => <kbd key={i}>{t}</kbd>)}</dt>
              <dd>{was}</dd>
            </div>
          ))}
        </dl>
        <p className="tasten-hinweis">{tt("Im Eingabefeld gelten die Kürzel nicht. Alles bleibt auch mit Maus und Finger erreichbar.")}</p></div>
      </div>
    </div>
  );
}
