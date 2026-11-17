// ============================================================
//  PROJEKTIERUNG · LES HINWEISE D'UN DOSSIER, EN CARTES
//
//  Ordre du propriétaire, 17.11.2026 (capture de l'écran « Prüfen und
//  freigeben ») : « c'est quoi ce design des années 80 ? … rends-moi ça
//  extrêmement premium. » La liste était un empilement de lignes grises :
//  texte, champ sur toute la largeur, bouton dessous.
//
//  Ici : un bilan en trois chiffres, puis par groupe (zu korrigieren, zu
//  prüfen, zur Kenntnis) une carte par Hinweis — la phrase en titre, le texte
//  de la BzS en citation repliable, et une seule ligne de gestes : le bouton
//  qui ouvre l'endroit où l'on corrige (hinweisZiel.js), la remarque et
//  « Quittieren ». Aucune pastille. Les « zur Kenntnis » tiennent dans une
//  carte commune, une ligne chacun.
//
//  L'écran ne décide rien : les gestes sont ceux de DossierAblauf.jsx, les
//  ancres sont celles d'avant.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinZeit } from "../../../lib/dates.js";
import { HINWEIS_ART } from "../dossier.js";
import { infoMitZiel } from "../hinweisZiel.js";

const GRUPPE_TITEL = { [HINWEIS_ART.SPERREND]: "muss korrigiert werden", [HINWEIS_ART.ZU_QUITTIEREN]: "bitte prüfen", [HINWEIS_ART.INFO]: "zur Kenntnis" };
const GRUPPE_SATZ = {
  [HINWEIS_ART.SPERREND]: "Ohne diese Korrektur geht das Dossier nicht in die Planprüfung.",
  [HINWEIS_ART.ZU_QUITTIEREN]: "Ansehen, dann berichtigen oder mit Bemerkung quittieren.",
  [HINWEIS_ART.INFO]: "Nur zur Information, hier ist nichts zu tun.",
};
const BILANZ_WORT = { [HINWEIS_ART.SPERREND]: "zu korrigieren", [HINWEIS_ART.ZU_QUITTIEREN]: "zu prüfen", [HINWEIS_ART.INFO]: "zur Kenntnis" };
const LANG = 220;

/** Le texte cité (Vorgabe der BzS, Abschnitt du plan) : replié au-delà de quelques lignes. */
function Zitat({ text }) {
  const [offen, setOffen] = useState(false);
  const lang = text.length > LANG;
  return (
    <div className="pj-hw-zitat-rahmen">
      <blockquote className={"pj-hw-zitat" + (lang && !offen ? " zu" : "")}>{text}</blockquote>
      {lang && <button type="button" className="pj-hw-mehr no-print" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? tt("Weniger zeigen") : tt("Ganzen Text zeigen")}</button>}
    </div>
  );
}

/**
 * @param {object} p
 * @param {Array<{art:string, hinweise:Array}>} p.gruppen   `dossierAnsicht().gruppen`
 * @param {boolean} p.imEntwurf
 * @param {Record<string,string>} p.bemerkungen
 * @param {Function} p.onBemerkung        (schluessel, text)
 * @param {Function} p.onQuittieren       (schluessel)
 * @param {Function} p.onQuittungZurueck  (schluessel)
 * @param {Function} p.textVon            (code) → la phrase du Hinweis
 * @param {Function} p.bezugVon           (h) → ce qu'il vise, ou ""
 * @param {Function} [p.zielVon]          (h) → où il se corrige (hinweisZiel.js)
 * @param {Function} [p.onHinweisZiel]    (h) → ouvre cet endroit
 */
export default function HinweisKarten({ gruppen = [], imEntwurf = false, bemerkungen = {}, onBemerkung, onQuittieren, onQuittungZurueck, textVon, bezugVon, zielVon = null, onHinweisZiel = null }) {
  if (!gruppen.length) return <div className="hint">{tt("Keine Hinweise zu diesem Plan.")}</div>;
  const offenIn = (g) => (g.art === HINWEIS_ART.INFO ? g.hinweise.length : g.hinweise.filter((h) => !h.quittiert).length);
  return (
    <div className="pj-hw-alle">
      <div className="pj-hw-bilanz" data-anker="projektierung-dossier-hinweise-bilanz">
        {[HINWEIS_ART.SPERREND, HINWEIS_ART.ZU_QUITTIEREN, HINWEIS_ART.INFO].map((art) => {
          const g = gruppen.find((x) => x.art === art);
          const n = g ? offenIn(g) : 0;
          return (
            <div key={art} className="pj-hw-bilanz-teil" data-art={art} data-zahl={n}>
              <span className="pj-hw-bilanz-zahl tnum">{n}</span>
              <span className="pj-hw-bilanz-wort">{tt(BILANZ_WORT[art])}</span>
            </div>);
        })}
      </div>
      {onHinweisZiel && <p className="pj-hw-wie" data-anker="projektierung-dossier-hinweise-wie">{tt("Jeder Hinweis nennt, wo er sich klären lässt: Der Knopf am Hinweis öffnet die Stelle, an der die Angabe berichtigt oder ergänzt wird. Was sich nicht ändern lässt, wird mit Bemerkung quittiert.")}</p>}
      {gruppen.map((g) => (
        <div key={g.art} className="pj-hw-gruppe" data-art={g.art} data-anker={`projektierung-dossier-hinweise-${g.art}`}>
          <div className="pj-hw-gruppe-kopf">
            <span className="pj-hw-gruppe-titel">{tt(GRUPPE_TITEL[g.art])}</span>
            <span className="pj-hw-gruppe-zahl tnum">{g.hinweise.length}</span>
            <span className="pj-hw-gruppe-satz">{tt(GRUPPE_SATZ[g.art])}</span>
          </div>
          <ul className="pj-hw-liste">
            {g.hinweise.map((h, i) => {
              const bezug = bezugVon(h) || "";
              const ziel = onHinweisZiel && zielVon && !h.quittiert && (h.art !== HINWEIS_ART.INFO || infoMitZiel(h)) ? zielVon(h) : null;
              const quittierbar = imEntwurf && h.art === HINWEIS_ART.ZU_QUITTIEREN && !h.quittiert;
              return (
                <li key={`${h.schluessel}#${i}`} className="pj-hw" data-anker="projektierung-dossier-hinweis" data-art={h.art} data-stand={h.quittiert ? "quittiert" : "offen"}>
                  <div className="pj-hw-haupt">
                    <div className="pj-hw-kopf">
                      <span className="pj-hw-text">{tt(textVon(h.code))}</span>
                      {h.quittiert && <span className="pj-hw-erledigt">{tt("quittiert")}</span>}
                    </div>
                    {bezug && (bezug.length > 60 ? <Zitat text={bezug} /> : <span className="pj-hw-bezug">{bezug}</span>)}
                    {h.quittiert && <div className="pj-hw-quittung">
                      <b>{h.quittiert.von && h.quittiert.von.name}</b>{" · "}<span className="tnum">{berlinZeit(h.quittiert.zeit)}</span>{h.quittiert.bemerkung && <>{" · "}{h.quittiert.bemerkung}</>}
                      {imEntwurf && <>{" "}<button type="button" className="pj-hw-mehr no-print" data-anker={`projektierung-dossier-quittung-zurueck-${g.art}-${i}`}
                        onClick={() => onQuittungZurueck(h.schluessel)}>{tt("Quittung zurücknehmen")}</button></>}
                    </div>}
                  </div>
                  {(ziel || quittierbar) && <div className="pj-hw-gesten no-print">
                    {ziel && <button type="button" className="pj-knopf" data-anker={`projektierung-dossier-hinweis-ziel-${g.art}-${i}`} data-ziel={ziel.reiter} onClick={() => onHinweisZiel(h)}>{tt(ziel.knopf)}</button>}
                    {quittierbar && <div className="pj-hw-quittieren">
                      <input className="inp pj-hw-bemerkung" aria-label={tt("Bemerkung")} placeholder={h.pflicht ? tt("Bemerkung (erforderlich)") : tt("Bemerkung (freiwillig)")}
                        data-anker={`projektierung-dossier-bemerkung-${g.art}-${i}`} data-pflicht={h.pflicht ? "ja" : undefined} value={bemerkungen[h.schluessel] ?? ""}
                        onChange={(e) => onBemerkung(h.schluessel, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") onQuittieren(h.schluessel); }} />
                      <button type="button" className="pj-knopf stark" data-anker={`projektierung-dossier-quittieren-${g.art}-${i}`} onClick={() => onQuittieren(h.schluessel)}>{tt("Quittieren")}</button>
                    </div>}
                  </div>}
                </li>);
            })}
          </ul>
        </div>))}
    </div>
  );
}
