// ============================================================
//  PROJEKTIERUNG · CHOISIR UN PLAN D'EXEMPLE (état vide de l'écran)
//
//  Qui ouvre le module sans PDF sous la main choisit ici un plan inventé
//  (beispiel.js) et parcourt tout le chemin. Une carte par exemple : son
//  titre, ce qu'il montre, son numéro fictif, un bouton.
//
//  `onWahl(modell, titel, beispiel)` reçoit une COPIE libre du modèle (marquée
//  `beispiel: true`), le titre, puis l'exemple entier : ses `optionen` sont
//  les réglages du dossier que l'exemple suppose (p. ex. planKmAbsteigend).
//  Le composant n'écrit rien lui-même.
// ============================================================
import { tt } from "../../../i18n.js";
import { BEISPIELE, beispielModell } from "../beispiel.js";

export function BeispielWahl({ onWahl, beispiele = BEISPIELE }) {
  const liste = Array.isArray(beispiele) ? beispiele : [];
  if (!liste.length) return null;
  const waehlen = (b) => { if (typeof onWahl === "function") onWahl(beispielModell(b), b.titel, b); };
  return (
    <div className="sec" data-anker="projektierung-beispiele">
      <div className="sec-h">
        <span className="sec-n">★</span><span className="sec-t">{tt("OHNE EIGENES DOKUMENT AUSPROBIEREN")}</span>
        <span className="kf-chip grau" data-anker="projektierung-beispiele-marke">{tt("Beispiele")}</span>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Diese Sicherungspläne sind frei erfunden (Bf Musterstadt, Strecke 0000). Ein Beispiel öffnen und den ganzen Weg ausprobieren: lesen, prüfen, projektieren, ausgeben. Ein Beispiel-Dossier bleibt als Beispiel gekennzeichnet und wird nicht in den Wochenplan geschrieben.")}</div>
        <div className="kpis">
          {liste.map((b, i) => (
            <div className="kpi" key={b.id} data-beispiel={b.id}>
              <div className="kl">{tt("Beispiel")} {i + 1} · <span className="tnum">{b.modell && b.modell.kopf ? b.modell.kopf.nummer : ""}</span></div>
              <div><strong>{tt(b.titel)}</strong></div>
              <div className="fns">{tt(b.zeigt)}</div>
              <button type="button" className="btn-ghost no-print" data-anker={`projektierung-beispiel-${b.id}`} disabled={typeof onWahl !== "function"} title={typeof onWahl !== "function" ? tt("Das Beispiel wird hier nur gezeigt, es lässt sich an dieser Stelle nicht öffnen.") : ""} onClick={() => waehlen(b)}>{tt("Beispiel öffnen")}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// L'audit de rendu de la maison (audit-schirm-rendu) peint le composant par défaut de chaque fichier d'écran.
export default BeispielWahl;
