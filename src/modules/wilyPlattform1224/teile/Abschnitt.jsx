// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — UN CHAPITRE : son titre, un mot à côté (la date), une porte à droite, son contenu.
//  Aucun cadre autour : le blanc sépare. Une rangée de cartes se pose dans `.wpl-blick` (stil/karten.css : la ligne est toujours pleine).
// ============================================================
import Zeichen from "./Zeichen.jsx";
import "../stil/grund.css";
import "../stil/karten.css";

export default function Abschnitt({ titel, neben = "", tat = "", onTat = null, children = null }) {
  return (
    <section className="wpl-abschnitt">
      <div className="wpl-abschnitt-kopf">
        <h2 className="wpl-abschnitt-titel">{titel}</h2>
        {neben ? <span className="wpl-abschnitt-neben">{neben}</span> : null}
        {tat && onTat ? <button type="button" className="wpl-textlink" onClick={() => onTat()}>{tat}<Zeichen name="chevron" /></button> : null}
      </div>
      {children}
    </section>
  );
}
