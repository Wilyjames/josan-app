// ============================================================
//  JA7 · « JOSAN WARNT VOR » — la carte de la Lage (PLAN-SMART-1112 §5.c).
//
//  Une ligne par fait que `vorwarnungen()` a rangé chez CE profil : la phrase,
//  ses noms, son compte, « Warum? » (la provenance) et « Öffnen ». Rien à dire :
//  rien n'est monté (pas de carte vide qui promettrait une alerte).
//  INTERRUPTEUR `josan.vorwarnen` lu ICI (AUS : rien n'est calculé, rien
//  n'est rendu) : l'hôte la monte sans condition, une seule ligne.
// ============================================================
import { tt } from "../../../i18n.js";
import Herkunft from "../../smart/components/Herkunft.jsx";
import { vorwarnungen, VORWARN_TEXT } from "../vorwarnen.js";
import { JOSAN_SCHALTER, josanSchalterAn } from "../josanSchalter.js";

export default function JosanVorwarnung({ drole = null, week = null, kennzahlenQuellen = null, anomalie = null,
  wachen = null, jetzt = null, onGehZu = null }) {
  if (!josanSchalterAn(JOSAN_SCHALTER.VORWARNEN)) return null;
  const { saetze } = vorwarnungen({ drole, week, kennzahlenQuellen, anomalie, wachen, jetzt });
  if (!saetze.length) return null;
  return (
    <section className="sx-karte josan-vorwarnung" data-anker="lage.josan-vorwarnung" aria-label={tt(VORWARN_TEXT.titel)}>
      <div className="sx-karte-kopf"><h3 className="sx-h">{tt(VORWARN_TEXT.titel)}</h3>
        <span className="sx-zaehler" data-anker="lage.josan-vorwarnung.zahl">{saetze.length}</span></div>
      <ul className="sx-zeilen">
        {saetze.map((s) => (
          <li key={s.id} className="sx-zeile-li" data-anker="lage.josan-vorwarnung.satz" data-art={s.art}>
            <b>{tt(s.text)}</b>
            {s.namen.length ? <span className="sx-tun-sub"> {s.namen.map((n) => tt(n)).join(" · ")}</span> : null}
            {typeof s.anzahl === "number" ? <> <b className="sx-tun-n">{s.anzahl}</b></> : null}
            {" "}<Herkunft herkunft={s.woher} titel="Woher kommt diese Warnung?" />
            {typeof onGehZu === "function" ? (
              <button type="button" className="ja-chip" data-anker="lage.josan-vorwarnung.oeffnen"
                onClick={() => onGehZu({ view: s.ziel.view, anker: null })}>{tt("Öffnen")}</button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
