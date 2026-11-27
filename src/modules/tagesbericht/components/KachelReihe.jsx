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
export default function KachelReihe({ kacheln = [], aktiv = null, onWahl, variante = null }) {
  // M8 design3c (clé tagesbericht:design, posée par TeamCockpit seulement) : « haupt » = les chiffres clés en grand,
  //  « neben » = la bande secondaire compacte. Aligné à gauche, libellé en surtitre, unité plus petite, aucune infobulle
  //  native (aria-pressed dit l'état). Sans `variante` : la rangée d'hier, au même octet.
  if (variante === "haupt" || variante === "neben") {
    const haupt = variante === "haupt";
    return (
      <div className={haupt ? "tb-kachel-reihe tb-cp-haupt" : "tb-kachel-reihe tb-cp-neben"} role="group"
        aria-label={haupt ? tt("Kennzahlen des Teams") : tt("Weitere Kennzahlen")} data-reihe={variante}>
        {kacheln.map((k) => {
          const an = aktiv === k.key;
          return (
            <button key={k.key} type="button" className={haupt ? "tb-kachel tb-cp-kachel" : "tb-cp-mini"} data-kachel={k.key}
              aria-pressed={an ? "true" : "false"} onClick={() => { if (onWahl) onWahl(an ? null : k.key); }}>
              <span className="tb-cp-ueber">{k.label}</span>
              <span className="tb-cp-wert"><span className="tb-cp-zahl">{k.zahl ?? k.wert}</span>{k.einheit ? <span className="tb-cp-einheit">{k.einheit}</span> : null}</span>
              {haupt && k.balken !== null && k.balken !== undefined
                ? <span className="tb-cp-balken" aria-hidden="true"><span style={{ width: Math.round(k.balken * 1000) / 10 + "%" }} /></span> : null}
              {k.hinweis ? <span className="tb-cp-unter">{k.hinweis}</span> : null}
            </button>
          );
        })}
      </div>
    );
  }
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
