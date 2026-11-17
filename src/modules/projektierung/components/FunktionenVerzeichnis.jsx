// ============================================================
//  PROJEKTIERUNG · « ALLE FUNKTIONEN »
//
//  Ordre du propriétaire, 17.11.2026 : « toutes les fonctions doivent être
//  faciles à trouver, la disposition doit être selbsterklärend. » Plus
//  d'onglets cachés derrière des étapes : une seule page nomme chaque
//  fonction du module, dit en une phrase ce qu'elle fait, et l'ouvre.
//  Une fonction sans objet dans ce dossier n'y figure pas.
// ============================================================
import { tt } from "../../../i18n.js";
import { FUNKTIONEN, FUNKTION_SATZ } from "../ergebnis.js";

/**
 * @param {object} p
 * @param {(seg:string)=>boolean} p.da          la fonction existe-t-elle pour ce dossier ?
 * @param {Record<string,string>} p.wort        le nom de chaque fonction
 * @param {(seg:string)=>void} p.onWahl
 * @param {boolean} [p.mitDossier]              un dossier est ouvert (sinon, seules les fonctions de la maison paraissent)
 */
export function FunktionenVerzeichnis({ da, wort = {}, onWahl, mitDossier = false }) {
  const gruppen = FUNKTIONEN.map((g) => ({ ...g, segs: g.segs.filter((s) => (da ? da(s) : true)) })).filter((g) => g.segs.length);
  return (
    <section className="sec" data-anker="projektierung-funktionen">
      <div className="sec-h"><span className="sec-t">{tt("ALLE FUNKTIONEN")}</span></div>
      <div className="sec-b">
        <div className="hint" data-anker="projektierung-funktionen-hinweis">{tt("Jede Karte öffnet ihre Funktion. Zurück geht es oben mit „Alle Funktionen“ oder „Zum Ergebnis“.")}</div>
        {!mitDossier && <div className="hint">{tt("Ohne geöffnete Projektierung stehen nur die Funktionen des Hauses bereit. Alle übrigen erscheinen, sobald ein Sicherungsplan gelesen ist.")}</div>}
        {gruppen.map((g) => (
          <div key={g.titel} className="pj-fn-gruppe">
            <div className="pj-fn-gruppe-t">{tt(g.titel)}</div>
            <div className="pj-fn-liste">
              {g.segs.map((s) => (
                <button key={s} type="button" className="pj-fn" data-anker={`projektierung-reiter-${s}`} title={`${tt(wort[s] || s)} ${tt("öffnen")}`} onClick={() => onWahl && onWahl(s)}>
                  <span className="pj-fn-titel">{tt(wort[s] || s)}</span>
                  <span className="pj-fn-satz">{tt(FUNKTION_SATZ[s] || "")}</span>
                </button>))}
            </div>
          </div>))}
      </div>
    </section>
  );
}

export default FunktionenVerzeichnis;
