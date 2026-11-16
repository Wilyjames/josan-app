// ============================================================
//  PROJEKTIERUNG · LES QUATRE ÉTAPES DU MODULE, EN UNE BANDE
//
//  lesen → prüfen/quittieren → projektieren → in den Wochenplan/PDF.
//  La bande dit où l'on en est (`schritt` : 1 à 4, ou la clé de l'étape) ;
//  elle se replie d'un clic (<details>, sans rien garder : aucune clé de
//  stockage). `beispiel` : le dossier ouvert est un exemple — la dernière
//  étape dit alors qu'il ne part pas dans le Wochenplan. Les étapes et leur
//  rang sont du calcul pur : ils vivent dans beispiel.js.
// ============================================================
import { tt } from "../../../i18n.js";
import { SCHRITTE, schrittNummer, schrittStand } from "../beispiel.js";

const BEISPIEL_AUSGABE = "Ein Beispiel-Dossier lässt sich als PDF ansehen, wird aber nicht in den Wochenplan geschrieben.";

const MARKE = { erledigt: ["gruen", "erledigt"], jetzt: ["orange", "jetzt"], offen: ["grau", "offen"] };

export function ErsteSchritte({ schritt, beispiel = false, offen = true }) {
  const aktuell = schrittNummer(schritt);
  return (
    <details className="sec no-print" open={offen} data-anker="projektierung-erste-schritte" data-schritt={aktuell}>
      <summary className="sec-h">
        <span className="sec-n">{aktuell}/{SCHRITTE.length}</span><span className="sec-t">{tt("ERSTE SCHRITTE")}</span>
        <span className="sec-act"><span className="linkbtn">{tt("ein- / ausklappen")}</span></span>
      </summary>
      <div className="sec-b">
        <div className="kpis">
          {SCHRITTE.map((s, i) => {
            const stand = schrittStand(i + 1, aktuell);
            const [farbe, wort] = MARKE[stand];
            return (
              <div className="kpi" key={s.id} data-schritt-id={s.id} data-stand={stand}>
                <div className="kl">{tt("Schritt")} {i + 1} <span className={`kf-chip ${farbe}`}>{tt(wort)}</span></div>
                <div><strong>{tt(s.titel)}</strong></div>
                <div className="fns">{tt(s.id === "ausgabe" && beispiel ? BEISPIEL_AUSGABE : s.text)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </details>
  );
}

// L'audit de rendu de la maison (audit-schirm-rendu) peint le composant par défaut de chaque fichier d'écran.
export default ErsteSchritte;
