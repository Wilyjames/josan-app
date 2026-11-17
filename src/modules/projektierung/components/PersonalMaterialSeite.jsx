// ============================================================
//  PROJEKTIERUNG · « PERSONAL UND MATERIAL »
//
//  Ordre du propriétaire, 17.11.2026 : « Où est-ce qu'on voit le matériel et
//  le personnel de la Projektierung ? Ça doit être premium et bien distinct,
//  plus confortable. Il doit y avoir juste un écran pour le matériel et le
//  personnel déduits du SiPla ou de la Projektierung. »
//
//  Un écran pour cela, et rien d'autre dessus : à gauche les ÉQUIPES (une
//  ligne par fonction : le nombre en grand, la qualification exigée, d'où
//  vient l'exigence), à droite le MATÉRIEL (rangé par famille, la quantité en
//  grand). Deux panneaux qu'on ne confond pas : un filet bleu pour les
//  personnes, un filet or pour le matériel. Sur un téléphone, ils se suivent.
//  L'écran ne calcule rien : besetzung.js (personnel), bedarf.js (matériel).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { Zeichen } from "./Zeichen.jsx";
import { personalMaterial } from "../ergebnis.js";

const zahl = (x) => String(x).replace(".", ",");

export function PersonalMaterialSeite({ dossier, bedarf, onZiel, onPdf }) {
  const [laeuft, setLaeuft] = useState(false);
  if (!dossier || !bedarf) return null;
  const l = personalMaterial(bedarf);
  const laden = async () => { if (laeuft || !onPdf) return; setLaeuft(true); try { await onPdf(); } finally { setLaeuft(false); } };
  const koepfe = `${l.koepfe.mindestens ? `${tt("mindestens")} ` : ""}${l.koepfe.zahl}`;

  return (
    <div className="pj-pm" data-anker="projektierung-personal-material">
      <section className="sec pj-pm-kopf">
        <div className="sec-b">
        <div className="pj-pm-kopf-text">
          <span className="pj-zf-ueber">{tt("Aus dem Sicherungsplan")} {dossier.nummer}</span>
          <span className="pj-pm-titel">{tt("Personal und Material")}</span>
          <span className="pj-pm-satz">{tt("Abgeleitet aus dem Sicherungsplan und seiner Projektierung. Das braucht jede Schicht, die diesen Plan nennt; die Kontrolle im Wochenplan vergleicht genau diese Liste.")}</span>
        </div>
        <div className="pj-pm-gesten no-print">
          {onPdf && <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-pm-pdf" disabled={laeuft} onClick={laden}><Zeichen art="herunter" />{laeuft ? tt("Die Liste wird erzeugt …") : tt("Liste herunterladen (PDF)")}</button>}
          {onZiel && <button type="button" className="pj-knopf" data-anker="projektierung-pm-bearbeiten" onClick={() => onZiel("bedarf")}>{tt("Reserve, Mengen und Schichten bearbeiten")}</button>}
        </div>
        </div>
      </section>

      <div className="pj-pm-spalten">
        <section className="sec pj-pm-feld pj-pm-personal" data-anker="projektierung-pm-personal">
          <div className="sec-b">
          <div className="pj-pm-feld-kopf">
            <span className="pj-pm-feld-t">{tt("Personal je Schicht")}</span>
            <span className="pj-pm-feld-zahl" data-anker="projektierung-pm-koepfe"><b className="tnum">{koepfe}</b> {tt(l.koepfe.zahl === 1 ? "Person" : "Personen")}</span>
          </div>
          {!l.personen.length && <div className="hint">{tt("Der Plan verlangt kein Sicherungspersonal.")}</div>}
          <ul className="pj-pm-liste">
            {l.personen.map((r) => (
              <li key={r.rolle} className="pj-pm-zeile" data-anker="projektierung-pm-rolle" data-rolle={r.rolle}>
                <span className="pj-pm-menge tnum">{r.anzahl == null ? "?" : `${r.mindestens ? "≥ " : ""}${r.anzahl}${r.offen ? " +" : ""}`}</span>
                <span className="pj-pm-was">
                  <span className="pj-pm-name">{tt(r.wort)}</span>
                  {r.qualifikation ? <span className="pj-pm-unter">{tt("Qualifikation")}: <b>{r.qualifikation}</b></span> : null}
                  {r.quelle ? <span className="pj-pm-quelle">{r.quelle}</span> : null}
                </span>
              </li>))}
          </ul>
          </div>
        </section>

        <section className="sec pj-pm-feld pj-pm-material" data-anker="projektierung-pm-material">
          <div className="sec-b">
          <div className="pj-pm-feld-kopf">
            <span className="pj-pm-feld-t">{tt("Material")}</span>
            <span className="pj-pm-feld-zahl"><b className="tnum">{l.positionen}</b> {tt(l.positionen === 1 ? "Position" : "Positionen")}{l.offen ? ` · ${l.offen} ${tt("ohne Menge")}` : ""}</span>
          </div>
          {!l.familien.length && <div className="hint">{tt("Für diesen Plan wurde kein Material berechnet.")}</div>}
          {l.familien.map((f) => (
            <div key={f.familie} className="pj-pm-gruppe" data-anker="projektierung-pm-familie" data-familie={f.familie}>
              <div className="pj-pm-gruppe-t">{tt(f.titel)}</div>
              <ul className="pj-pm-liste">
                {f.positionen.map((x, i) => (
                  <li key={`${x.bezeichnung}|${i}`} className={"pj-pm-zeile" + (x.offen ? " offen" : "")}>
                    <span className="pj-pm-was">
                      <span className="pj-pm-name">{tt(x.bezeichnung)}</span>
                      {x.herkunft ? <span className="pj-pm-quelle">{x.herkunft}</span> : null}
                    </span>
                    <span className="pj-pm-menge rechts tnum">
                      {x.offen ? <span className="pj-pm-offen">{tt("Menge offen")}</span> : <>{zahl(x.gesamt)} <span className="pj-pm-einheit">{tt(x.einheit)}</span></>}
                      {!x.offen && x.reserve > 0 ? <span className="pj-pm-quelle">{tt("davon Reserve")} {zahl(x.reserve)}</span> : null}
                    </span>
                  </li>))}
              </ul>
            </div>))}
          {l.offen > 0 && <div className="hint" data-anker="projektierung-pm-offen">{l.offen} {tt(l.offen === 1 ? "Position ohne Menge: Die Projektierung berechnet sie nicht. Sie lässt sich unter „Reserve, Mengen und Schichten bearbeiten“ eintragen." : "Positionen ohne Menge: Die Projektierung berechnet sie nicht. Sie lassen sich unter „Reserve, Mengen und Schichten bearbeiten“ eintragen.")}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}

export default PersonalMaterialSeite;
