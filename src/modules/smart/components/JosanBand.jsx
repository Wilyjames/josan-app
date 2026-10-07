// ============================================================
//  SMART v2 · LOT A · 07.10.2026 — LA BANDE « JOSAN DENKT MIT ».
//  (Concept version 2, §2.2 ; clauses 381, 384 réponses 5 et 7, 385.)
//
//  CE QUE CE COMPOSANT EST : le rendu, et rien d'autre, de ce que
//  `lib/smart/beifahrer.js` a déjà rangé. Il ne lit aucun monde, ne juge
//  aucune règle, ne compte rien : il POSE des phrases, un signe par
//  dimension, et trois gestes par phrase. Un second juge dans un composant
//  diverge du premier au premier correctif (leçon du Kompass, S4).
//
//  UN GESTE SANS PORTE N'EST PAS RENDU (audit des gestes morts) : sans
//  `onGehZu`, pas de bouton « Erledigen » ; sans `onSpaeter`, pas de bouton
//  « Später » ; sans `onLage`, pas de ligne vers la Lage.
//
//  AUCUN NOMBRE DANS UNE PHRASE : le texte de la règle est une clé que
//  `tt()` traduit ; les noms (chantier, jour, personne) et les comptes
//  voyagent dans leurs propres éléments. Le jour de semaine est une clé
//  (il se traduit), le jour daté une valeur (il ne se traduit pas).
//
//  QUAND ELLE NE REND RIEN. Sur l'écran du Kompass, et quand il n'y a rien
//  nulle part : `null`. Le silence est une phrase du concept.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { dimension, dimensionWort } from "../../../lib/smart/dimensionen.js";
import { BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { SMART_ANKER as A } from "../anker.js";

/** L'emblème de la couche : un « J » dans un cercle, dessiné sur place pour
 *  qu'aucune image ne se charge et qu'il suive la couleur d'accent. */
export function JosanMarke({ gross = false }) {
  const s = gross ? 28 : 18;
  return (
    <svg className="jd-marke" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="11" fill="currentColor" opacity="0.14" />
      <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M14.6 6.5v7.2c0 2.3-1.4 3.8-3.6 3.8-1.9 0-3.1-1.1-3.4-2.9l1.9-.5c.2 1 .7 1.6 1.5 1.6.9 0 1.5-.7 1.5-2V6.5h2.1z" fill="currentColor" />
    </svg>
  );
}

function Satz({ s, offen, onWarum, onGehZu, onSpaeter }) {
  const d = dimension(s.dimension);
  const namen = [...s.namen];
  if (s.wochentag && !s.namen.length) namen.push(tt(s.wochentag));
  return (
    <li className={"jd-satz jd-" + (s.schwere || "info")} data-anker={A.SATZ}
      data-regel={s.regel} data-dimension={s.dimension} data-entscheidung={s.id}>
      <div className="jd-zeile">
        <span className="jd-dim" data-anker={A.DIMENSION} title={d ? tt(d.satz) : ""}>
          <span aria-hidden="true">{d ? d.ic : ""}</span> {tt(dimensionWort(s.dimension))}
        </span>
        {s.ic ? <span className="jd-ic" aria-hidden="true">{s.ic}</span> : null}
        <b className="jd-text">{tt(s.text)}</b>
        {s.anzahl != null ? <span className="sm-chip" data-anker="josan-satz-anzahl">{s.anzahl}</span> : null}
        {namen.length ? <span className="jd-namen">{namen.join(" · ")}</span> : null}
      </div>
      <div className="jd-gesten">
        <button type="button" className="jd-g" data-anker={A.WARUM} aria-expanded={offen}
          onClick={() => onWarum(offen ? null : s.id)}>{tt("Warum?")}</button>
        {onGehZu && s.aktion && s.aktion.view
          ? <button type="button" className="jd-g jd-g-tun" data-anker={A.ERLEDIGEN}
            onClick={() => onGehZu(s.aktion, s)}>{tt("Erledigen")}</button>
          : null}
        {onSpaeter
          ? <button type="button" className="jd-g" data-anker={A.SPAETER}
            onClick={() => onSpaeter(s)}>{tt("Später")}</button>
          : null}
      </div>
      {offen
        ? <div className="jd-warum" data-anker={A.WARUM + "-text"}>
          {s.ursache ? <p>{tt(s.ursache)}</p> : null}
          {d ? <p className="jd-warum-dim">{tt(d.satz)}</p> : null}
          {s.verantwortlichLabel
            ? <p><span className="jd-k">{tt("Verantwortlich")}:</span> {tt(s.verantwortlichLabel)}</p> : null}
          {s.frist ? <p><span className="jd-k">{tt("Frist")}:</span> <span className="jd-wert">{s.frist}</span></p> : null}
          {s.abschluss
            ? <p><span className="jd-k">{tt("Abgeschlossen, wenn")}:</span> {tt(s.abschluss)}</p> : null}
        </div>
        : null}
    </li>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.beifahrer  ce que `beifahrerFuer` a rendu
 * @param {Function} [p.onGehZu]  (aktion, satz) => void — la navigation de la coque
 * @param {Function} [p.onSpaeter] (satz) => void — le report sur l'appareil
 * @param {Function} [p.onLage]   () => void — ouvre la Lage (ou l'écran du Kompass)
 */
export default function JosanBand({ beifahrer, onGehZu = null, onSpaeter = null, onLage = null }) {
  const [offen, setOffen] = useState(null);
  const b = beifahrer || null;
  if (!b) return null;

  if (!b.gelesen) {
    return (
      <section className="jd-band jd-band-stumm no-print" data-anker={A.BAND} aria-label={tt("Josan denkt mit")}>
        <div className="jd-kopf" data-anker={A.BAND_KOPF}><JosanMarke /><b>{tt("Josan denkt mit")}</b></div>
        <p className="jd-leer" data-anker={A.NICHT_GELESEN}>{tt("Josan hat die Warteschlange noch nicht gelesen.")}</p>
      </section>
    );
  }
  if (b.grund === BEIFAHRER_GRUND.KOMPASS_HIER) return null;
  if (b.grund === BEIFAHRER_GRUND.NICHTS) return null;

  return (
    <section className="jd-band no-print" data-anker={A.BAND} aria-label={tt("Josan denkt mit")}>
      <div className="jd-kopf" data-anker={A.BAND_KOPF}>
        <JosanMarke /><b>{tt("Josan denkt mit")}</b>
        {b.weitere > 0 ? <span className="sm-chip" data-anker="josan-band-weitere" title={tt("Weitere Punkte auf diesem Bildschirm")}>+{b.weitere}</span> : null}
      </div>
      {b.saetze.length
        ? <ul className="jd-liste">
          {b.saetze.map((s) => (
            <Satz key={s.id} s={s} offen={offen === s.id} onWarum={setOffen}
              onGehZu={onGehZu} onSpaeter={onSpaeter} />
          ))}
        </ul>
        : null}
      {b.grund === BEIFAHRER_GRUND.ANDERSWO && onLage
        ? <p className="jd-leer jd-anderswo" data-anker={A.ANDERSWO}>
          <span>{tt("Hier ist nichts zu entscheiden; in deiner Lage wartet etwas.")}</span>
          <span className="sm-chip" data-anker="josan-anderswo-zahl">{b.anderswo}</span>
          <button type="button" className="jd-g jd-g-tun" onClick={onLage}>{tt("Lage öffnen")}</button>
        </p>
        : null}
    </section>
  );
}
