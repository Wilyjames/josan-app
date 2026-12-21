// ============================================================
//  03.11.2026 · DER KOPF EINES MODULS — wie die « Lage » und das LN-Modul :
//  Überzeile (Modul · Woche), Titel, der Stand in einem Satz, eine Kennzahl
//  im Ring, und die nächsten Gesten. Zählt nichts selbst : das Modul gibt
//  seine Zahlen, schon gerechnet.
// ============================================================
import { tt } from "../../i18n.js";
import "./zentraleKopfKompakt.css";   // HF8 : règles seulement sous [data-kompakt] (ui:zentrale_kopf_kompakt)

// REFONTE 11.2026 (canvas v32, ModulKopf.dc.html) : la pastille du sigle du Ressort, a gauche.
// Le sigle est un attribut peint par la feuille (refonte/szene.js) : aucun texte ajoute au DOM.
const KURZ = Object.freeze({ material: "MA", "material-qr": "MA", kraftstoff: "KS", unterkunft: "UK", fg: "FG", projekte: "PJ", mitteilungen: "KM" });

export default function ModulKopf({ ueber = "", titel = "", satz = "", kennzahl = null, aktionen = [], anker = "modul", kompakt = false }) {
  const gesten = (aktionen || []).filter(Boolean);
  return (
    <header className="mod-kopf" data-anker={`${anker}.kopf`} {...(kompakt ? { "data-kompakt": "" } : {})}>
      {KURZ[anker] && <span className="mod-kopf-kurz" aria-hidden="true" data-kurz={KURZ[anker]} />}
      <div className="mod-kopf-text">
        {ueber && <span className="mod-kopf-ueber">{ueber}</span>}
        <h2 className="mod-kopf-titel">{tt(titel)}</h2>
        {satz && <p className="mod-kopf-satz">{satz}</p>}
      </div>
      <div className="mod-kopf-rechts">
        {kennzahl && (
          <div className="mod-kopf-ring" role="img" aria-label={`${kennzahl.wert} ${tt(kennzahl.label)}`}>
            <b>{kennzahl.wert}</b><span>{tt(kennzahl.label)}</span>
          </div>)}
        {gesten.length > 0 && (
          <div className="mod-kopf-aktionen no-print">
            {gesten.map((a, i) => (
              <button key={a.anker || i} type="button" className={a.art === "ghost" ? "btn-ghost" : a.art === "prim" ? "btn-prim" : "btn-dark"}
                data-anker={a.anker} onClick={a.onClick}>{a.text}</button>))}
          </div>)}
      </div>
    </header>);
}
