// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — UNE PORTE de l'onglet « Smart » : « Ein Ziel, drei Pläne », « Was wäre, wenn … ».
//  Un titre, une phrase, UN bouton ; à côté, le dessin au fil d'or et ses mots. Toute la carte répond au bouton (un seul arrêt au clavier).
//
//  Props :
//   · titel, satz : deux textes déjà passés par tt() ;
//   · tat, onTat  : le mot du bouton et son geste ; l'un des deux manque → pas de bouton, la carte ne promet rien ;
//   · bild        : "drei" (fils pleins, des plans à choisir) ou "wenn" (fils pointillés, une probe) ;
//   · wege        : [{ zeichen?, wort, leise? }], trois au mieux — `zeichen` : une lettre en or (« A ») ; `leise` : le plan de maintenant.
//  Une rangée de portes se pose dans `<div className="wpl-tore">` : une, deux ou trois, la ligne est toujours pleine (stil/smart.css).
// ============================================================
import Faden from "./Faden.jsx";
import "../stil/grund.css";
import "../stil/smart.css";

export default function Tor({ titel, satz = "", tat = "", onTat = null, bild = "drei", wege = [] }) {
  const geht = !!tat && typeof onTat === "function";
  return (
    <article className="wpl-tor" data-bild={bild} data-geht={geht ? "" : undefined}>
      <div className="wpl-tor-wort">
        <h2 className="wpl-tor-titel">{titel}</h2>
        {satz ? <p className="wpl-tor-satz">{satz}</p> : null}
        {geht ? <button type="button" className="wpl-knopf wpl-knopf-voll" onClick={() => onTat()}>{tat}</button> : null}
      </div>
      {wege.length ? (
        <div className="wpl-tor-bild">
          <Faden bild={bild} wege={wege} />
          <ul className="wpl-tor-wege">{wege.map((w) => <li key={w.wort} data-leise={w.leise ? "" : undefined}>{w.zeichen ? <b>{w.zeichen}</b> : null}<span>{w.wort}</span></li>)}</ul>
        </div>
      ) : null}
    </article>
  );
}
