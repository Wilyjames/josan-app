// ============================================================
//  PROJEKTIERUNG · LA BARRE DES ENTRÉES DU MODULE
//
//  17.11.2026 · trois entrées, pas plus : « Ergebnis » (tout sur un écran),
//  « Prüfen und freigeben » avec son état en clair (« 2 offen »), et, à
//  droite, « Alle Funktionen » (FunktionenVerzeichnis.jsx). Une entrée peut
//  porter un numéro (`nr`), elle n'y est pas obligée.
//
//  Aucune pastille : l'état est une phrase courte sous le titre de l'étape.
//  Les ancres sont celles de l'ancien en-tête (`projektierung.bereich-<id>`),
//  pour que rien de ce qui y renvoie ne casse.
// ============================================================
import { tt } from "../../../i18n.js";

/**
 * @param {object} p
 * @param {Array<{id:string, nr?:number, titel:string}>} p.schritte   les étapes visibles, dans l'ordre
 * @param {{id:string, titel:string}|null} p.werkzeuge                l'entrée des outils rangés à part, ou null
 * @param {string} p.aktiv                                            l'étape ouverte
 * @param {Record<string,string>} [p.stand]                           l'état de chaque étape, en clair
 * @param {(id:string)=>void} p.onWahl
 */
export function Schritte({ schritte = [], werkzeuge = null, aktiv, stand = {}, onWahl }) {
  return (
    <nav className="pj-schritte no-print" aria-label={tt("Schritte")} data-anker="projektierung.bereiche">
      <ol className="pj-schritt-liste">
        {schritte.map((b) => {
          const an = b.id === aktiv;
          return (
            <li key={b.id} className="pj-schritt-li">
              <button type="button" className={"pj-schritt" + (an ? " an" : "")} aria-current={an ? "step" : undefined}
                data-anker={`projektierung.bereich-${b.id}`} onClick={() => onWahl && onWahl(b.id)}>
                {b.nr != null && <span className="pj-schritt-nr">{b.nr}</span>}
                <span className="pj-schritt-text">
                  <span className="pj-schritt-titel">{tt(b.titel)}</span>
                  {stand[b.id] ? <span className="pj-schritt-stand">{stand[b.id]}</span> : null}
                </span>
              </button>
            </li>);
        })}
      </ol>
      {werkzeuge && <button type="button" className={"pj-werkzeuge" + (werkzeuge.id === aktiv ? " an" : "")} aria-pressed={werkzeuge.id === aktiv}
        data-anker={`projektierung.bereich-${werkzeuge.id}`} onClick={() => onWahl && onWahl(werkzeuge.id)}>{tt(werkzeuge.titel)}</button>}
    </nav>
  );
}

export default Schritte;
