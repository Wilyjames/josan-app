// ============================================================
//  PROJEKTIERUNG · LE PARCOURS EN CINQ ÉTAPES
//
//  Un dossier se fait dans un ordre : ① ce que le Sicherungsplan dit,
//  ② ce qu'il faut vérifier, ③ la Projektierung, ④ le Wochenplan (la
//  planification contrôlée contre le Sicherungsplan), ⑤ la sortie.
//  Ce fichier peint cet ordre : une ligne d'étapes numérotées, chacune avec
//  son état en clair (« 2 offen », « 1 Blatt »), puis les onglets de l'étape
//  ouverte. Les outils qu'on ne prend qu'à l'occasion sont rangés à part
//  (« Weitere Werkzeuge »), groupés par usage.
//
//  Aucune pastille : l'état est une phrase courte sous le titre de l'étape.
//  Les ancres sont celles de l'ancien en-tête (`projektierung.bereich-<id>`,
//  `projektierung-reiter-<onglet>`), pour que rien de ce qui y renvoie ne casse.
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

/**
 * Les onglets de l'étape ouverte. `gruppen` : pour les outils, des groupes nommés au lieu d'une seule ligne.
 * @param {object} p
 * @param {string[]} p.reiter                    les onglets disponibles, dans l'ordre
 * @param {string} p.aktiv
 * @param {Record<string,string>} p.wort         le libellé de chaque onglet
 * @param {Array<{titel:string, segs:string[]}>} [p.gruppen]
 * @param {(k:string)=>void} p.onWahl
 */
export function SchrittReiter({ reiter = [], aktiv, wort = {}, gruppen = null, onWahl }) {
  if (reiter.length < 2) return null;
  const knopf = (k) => (
    <button key={k} type="button" role="tab" aria-selected={aktiv === k} className={"pj-reiter-knopf" + (aktiv === k ? " an" : "")}
      data-anker={`projektierung-reiter-${k}`} onClick={() => onWahl && onWahl(k)}>{tt(wort[k] || k)}</button>);
  if (gruppen) {
    const teile = gruppen.map((g) => ({ ...g, segs: g.segs.filter((s) => reiter.includes(s)) })).filter((g) => g.segs.length);
    return (
      <div className="pj-reiter pj-reiter-gruppen no-print" role="tablist" data-anker="projektierung-reiter">
        {teile.map((g) => (
          <div key={g.titel} className="pj-reiter-gruppe">
            <span className="pj-reiter-gruppe-t">{tt(g.titel)}</span>
            <span className="pj-reiter-gruppe-k">{g.segs.map(knopf)}</span>
          </div>))}
      </div>);
  }
  return <div className="pj-reiter no-print" role="tablist" data-anker="projektierung-reiter">{reiter.map(knopf)}</div>;
}

/** Le pied d'une étape : où l'on va ensuite. Rien à la dernière étape. */
export function SchrittWeiter({ naechster = null, onWahl }) {
  if (!naechster) return null;
  return (
    <div className="pj-weiter no-print" data-anker="projektierung-weiter">
      <button type="button" className="btn-dark" data-anker="projektierung-weiter-knopf" onClick={() => onWahl && onWahl(naechster.id)}>
        {tt("Weiter")}: {naechster.nr != null ? `${naechster.nr} · ` : ""}{tt(naechster.titel)}
      </button>
    </div>
  );
}

export default Schritte;
