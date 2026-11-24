// ============================================================
//  TAGESBERICHT · COCKPIT — LA RANGÉE DE TUILES (lot A6, transposition de la feuille « Cockpit »).
//  Composant PUR (aucun hook) : la valeur de chaque tuile est calculée par TeamCockpit
//  (teamKennzahlen, logic.js). Chaque tuile est un BOUTON : un clic choisit le filtre de la
//  liste sous la rangée, un second clic sur la même tuile le lève (aria-pressed le dit).
//  Aucune couleur ici : seulement les classes tb-* du contrat (§4).
// ============================================================
import { tt } from "../../../i18n.js";

/**
 * @param {{ kacheln: { key:string, label:string, wert:(string|number), hinweis?:string }[],
 *           aktiv?: string|null, onWahl?: (key:string|null)=>void }} props
 */
export default function KachelReihe({ kacheln = [], aktiv = null, onWahl }) {
  return (
    <div className="tb-kachel-reihe" role="group" aria-label={tt("Kennzahlen des Teams")}>
      {kacheln.map((k) => {
        const an = aktiv === k.key;
        return (
          <button
            key={k.key}
            type="button"
            className="tb-kachel"
            data-kachel={k.key}
            aria-pressed={an ? "true" : "false"}
            title={an ? tt("Filter aufheben") : tt("Liste nach dieser Kennzahl zeigen")}
            onClick={() => { if (onWahl) onWahl(an ? null : k.key); }}
          >
            <span className="tb-kachel-wert">{k.wert}</span>
            <span className="tb-kachel-label">{k.label}</span>
            {k.hinweis ? <span className="tb-hinweis">{k.hinweis}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
