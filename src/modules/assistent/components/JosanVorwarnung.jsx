/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
//  JA7 · « JOSAN WARNT VOR » — la carte de la Lage (PLAN-SMART-1112 §5.c).
//
//  Les faits que `vorwarnungen()` a rangés chez CE profil, REGROUPÉS PAR NATURE :
//  la phrase UNE fois, son compte, « Warum? » et « Öffnen » une fois, puis une
//  ligne courte par fait (nom · jours · règle). Au-delà de trois, les autres
//  sont repliées sous « Alle anzeigen ». Rien à dire : rien n'est monté.
//  INTERRUPTEUR `josan.vorwarnen` lu ICI (AUS : rien n'est calculé, rien
//  n'est rendu) : l'hôte la monte sans condition, une seule ligne.
//
//  HOTFIX 13.11.2026 (Prod, Telefon, Inhaber) : la carte répétait la phrase et
//  les boutons à CHAQUE personne (cinq blocs « Arbeitszeitgesetz… » d'affilée),
//  sans polster. Le calcul (`vorwarnungen`) ne change pas ; seul l'affichage.
// ============================================================
import { tt } from "../../../i18n.js";
import Herkunft from "../../smart/components/Herkunft.jsx";
import { vorwarnungen, VORWARN_TEXT } from "../vorwarnen.js";
import { JOSAN_SCHALTER, josanSchalterAn } from "../josanSchalter.js";

/** Lignes visibles par nature avant le repli. */
export const VORWARN_SICHTBAR = 3;
/** Noms montrés dans la ligne compacte de « Heute zuerst » avant « +N ». */
export const VORWARN_NAMEN_KURZ = 2;
/** Le mot court de chaque nature, pour la ligne de « Heute zuerst ». */
export const VORWARN_KURZ = Object.freeze({
  arbzg: "Arbeitszeitgesetz verletzt",
  rueckstand: "Rückgaben, Pflichten und Kontrollen in Verzug",
  anomalie: "Auffälliger Wert in der Reihe",
  wache: "Deine Beobachtung ist eingetreten",
});

/**
 *  HOTFIX 13.11.2026 (2e passe, demande du propriétaire) : Josan warnt vor ne
 *  porte plus sa propre carte. Il donne UNE LIGNE PAR NATURE, que la Lage pose
 *  dans « Heute zuerst », au même dessin que les autres lignes de cette carte
 *  (pastille, phrase, noms courts, compte, chevron). AUS : [] (rien, au bit près).
 *  @returns {{art, text, anzahl, namen: string[], mehr: number, ziel: {view}, woher}[]}
 */
export function vorwarnZeilen({ drole = null, week = null, kennzahlenQuellen = null, anomalie = null,
  wachen = null, jetzt = null } = {}) {
  if (!josanSchalterAn(JOSAN_SCHALTER.VORWARNEN)) return [];
  const { saetze } = vorwarnungen({ drole, week, kennzahlenQuellen, anomalie, wachen, jetzt });
  const je = new Map();
  const zeilen = [];
  for (const s of saetze) {
    let z = je.get(s.art);
    if (!z) { z = { art: s.art, text: VORWARN_KURZ[s.art] || s.text, anzahl: 0, alle: [], ziel: s.ziel, woher: s.woher }; je.set(s.art, z); zeilen.push(z); }
    z.anzahl += typeof s.anzahl === "number" ? s.anzahl : 1;
    if (s.namen.length) z.alle.push(String(s.namen[0]));
  }
  return zeilen.map(({ alle, ...z }) => ({ ...z, namen: alle.slice(0, VORWARN_NAMEN_KURZ), mehr: Math.max(0, alle.length - VORWARN_NAMEN_KURZ) }));
}

function Zeile({ s }) {
  return (
    <li className="jv-zeile" data-anker="lage.josan-vorwarnung.satz" data-art={s.art}>
      {s.namen.length ? <span className="jv-namen">{s.namen.map((n) => tt(n)).join(" · ")}</span> : null}
      {typeof s.anzahl === "number" ? <b className="jv-n">{s.anzahl}</b> : null}
    </li>
  );
}

export default function JosanVorwarnung({ drole = null, week = null, kennzahlenQuellen = null, anomalie = null,
  wachen = null, jetzt = null, onGehZu = null }) {
  if (!josanSchalterAn(JOSAN_SCHALTER.VORWARNEN)) return null;
  const { saetze } = vorwarnungen({ drole, week, kennzahlenQuellen, anomalie, wachen, jetzt });
  if (!saetze.length) return null;
  const gruppen = [];
  const je = new Map();
  for (const s of saetze) {
    let g = je.get(s.art);
    if (!g) { g = { art: s.art, text: s.text, ziel: s.ziel, woher: s.woher, saetze: [] }; je.set(s.art, g); gruppen.push(g); }
    g.saetze.push(s);
  }
  return (
    <section className="sx-karte josan-vorwarnung" data-anker="lage.josan-vorwarnung" aria-label={tt(VORWARN_TEXT.titel)}>
      <div className="sx-karte-kopf jv-kopf"><h3 className="sx-h">{tt(VORWARN_TEXT.titel)}</h3>
        <span className="sx-zaehler" data-anker="lage.josan-vorwarnung.zahl">{saetze.length}</span></div>
      {gruppen.map((g) => {
        const sichtbar = g.saetze.slice(0, VORWARN_SICHTBAR);
        const rest = g.saetze.slice(VORWARN_SICHTBAR);
        return (
          <div key={g.art} className="jv-gruppe" data-anker="lage.josan-vorwarnung.gruppe" data-art={g.art}>
            <div className="jv-gruppe-kopf">
              <b className="jv-text">{tt(g.text)}</b>
              {g.saetze.length > 1 ? <span className="sx-zaehler jv-gruppe-n">{g.saetze.length}</span> : null}
            </div>
            <ul className="jv-liste">{sichtbar.map((s) => <Zeile key={s.id} s={s} />)}</ul>
            {rest.length ? (
              <details className="jv-mehr" data-anker="lage.josan-vorwarnung.mehr">
                <summary>{tt("Alle anzeigen")}</summary>
                <ul className="jv-liste">{rest.map((s) => <Zeile key={s.id} s={s} />)}</ul>
              </details>
            ) : null}
            <div className="jv-aktionen">
              <Herkunft herkunft={g.woher} titel="Woher kommt diese Warnung?" />
              {typeof onGehZu === "function" ? (
                <button type="button" className="jv-oeffnen" data-anker="lage.josan-vorwarnung.oeffnen"
                  onClick={() => onGehZu({ view: g.ziel.view, anker: null })}>{tt("Öffnen")}</button>
              ) : null}
            </div>
          </div>
        );
      })}
    </section>
  );
}
