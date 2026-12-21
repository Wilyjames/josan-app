// ============================================================
//  PROJEKTIERUNG · « ALLE FUNKTIONEN »
//
//  Ordre du propriétaire, 17.11.2026 : « toutes les fonctions doivent être
//  faciles à trouver, la disposition doit être selbsterklärend. » Plus
//  d'onglets cachés derrière des étapes : une seule page nomme chaque
//  fonction du module, dit en une phrase ce qu'elle fait, et l'ouvre.
//  Une fonction sans objet dans ce dossier n'y figure pas.
//
//  Sans Projektierung ouverte (17.11.2026, le propriétaire devant la
//  production : « pourquoi il y a que 3 fonctions ? ») : la page nomme TOUT
//  le module. Ce qui exige un Sicherungsplan paraît en gris, dit pourquoi,
//  et son clic mène à la liste des Projektierungen. Rien n'est caché.
// ============================================================
import { tt } from "../../../i18n.js";
import { FUNKTIONEN, FUNKTION_SATZ } from "../ergebnis.js";

const ERST_PLAN = "Erst einen Sicherungsplan öffnen";

/**
 * @param {object} p
 * @param {(seg:string)=>boolean} p.da          la fonction existe-t-elle pour ce dossier ?
 * @param {Record<string,string>} p.wort        le nom de chaque fonction
 * @param {(seg:string)=>void} p.onWahl
 * @param {boolean} [p.mitDossier]              un dossier est ouvert
 * @param {(seg:string)=>boolean} [p.gibt]      la fonction existe-t-elle dans le module (son réglage est allumé) ?
 * @param {()=>void} [p.onListe]                ouvre la liste des Projektierungen
 * @param {()=>void} [p.onLesen]                ouvre le choix du PDF
 * @param {boolean} [p.liest]                   un Sicherungsplan est en cours de lecture
 */
export function FunktionenVerzeichnis({ da, wort = {}, onWahl, mitDossier = false, gibt, onListe, onLesen, liest = false }) {
  const frei = (s) => (da ? da(s) : true);
  const zeigt = (s) => frei(s) || (!mitDossier && (gibt ? gibt(s) : true));
  const gruppen = FUNKTIONEN.map((g) => ({ ...g, segs: g.segs.filter(zeigt) })).filter((g) => g.segs.length);
  const mitGrau = gruppen.some((g) => g.segs.some((s) => !frei(s)));
  return (
    <section className="sec" data-anker="projektierung-funktionen">
      <div className="sec-h"><span className="sec-t">{tt("ALLE FUNKTIONEN")}</span></div>
      <div className="sec-b">
        <div className="hint" data-anker="projektierung-funktionen-hinweis">{tt("Jede Karte öffnet ihre Funktion. Zurück geht es oben mit „Alle Funktionen“ oder „Zum Ergebnis“.")}</div>
        {mitGrau && <div className="pj-fn-erst" data-anker="projektierung-funktionen-erst">
          <span className="pj-fn-erst-satz">{tt("Die grauen Funktionen gehören zu einem Sicherungsplan. Öffnen Sie zuerst eine Projektierung oder lesen Sie einen Sicherungsplan ein, dann sind alle Funktionen frei.")}</span>
          <span className="pj-fn-erst-gesten">
            {onListe && <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-funktionen-zur-liste" onClick={onListe}>{tt("Projektierung öffnen")}</button>}
            {onLesen && <button type="button" className="pj-knopf" data-anker="projektierung-funktionen-lesen" disabled={liest} title={liest ? tt("Der Sicherungsplan wird gerade gelesen.") : ""} onClick={onLesen}>{liest ? tt("Der Sicherungsplan wird gelesen …") : tt("Sicherungsplan lesen (PDF)")}</button>}
          </span>
        </div>}
        {gruppen.map((g) => (
          <div key={g.titel} className="pj-fn-gruppe">
            <div className="pj-fn-gruppe-t">{tt(g.titel)}</div>
            <div className="pj-fn-liste">
              {g.segs.map((s) => (frei(s)
                ? <button key={s} type="button" className="pj-fn" data-anker={`projektierung-reiter-${s}`} title={`${tt(wort[s] || s)} ${tt("öffnen")}`} onClick={() => onWahl && onWahl(s)}>
                  <span className="pj-fn-titel">{tt(wort[s] || s)}</span>
                  <span className="pj-fn-satz">{tt(FUNKTION_SATZ[s] || "")}</span>
                </button>
                : <button key={s} type="button" className="pj-fn grau" data-anker={`projektierung-funktion-ohne-plan-${s}`} title={tt("Diese Funktion braucht einen Sicherungsplan. Der Klick führt zur Liste der Projektierungen.")} onClick={() => onListe && onListe()}>
                  <span className="pj-fn-titel">{tt(wort[s] || s)}</span>
                  <span className="pj-fn-satz">{tt(FUNKTION_SATZ[s] || "")}</span>
                  <span className="pj-fn-grund">{tt(ERST_PLAN)}</span>
                </button>))}
            </div>
          </div>))}
      </div>
    </section>
  );
}

export default FunktionenVerzeichnis;
