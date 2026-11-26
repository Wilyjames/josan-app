// ============================================================
//  TAGESBERICHT · LA SEMAINE EN MINIATURE (Design TB.2 lot 8, décision n° 1 ; clé tagesbericht:design).
//  Dans la colonne de CONTEXTE de la vue Tag (au bureau, après les Aufträge ; en une colonne, après le jour) :
//  les sept jours de la KW du jour affiché, chacun avec son état et ses heures, le jour affiché marqué.
//  AUCUNE LECTURE : le composant reçoit le `bericht` que la vue Tag a déjà lu (la grille du mois, du lundi de la
//  première semaine au dimanche de la dernière : la KW entière y est toujours). Les règles sont celles de la
//  KW-Leiste (kalenderZustand.js : wocheVon, tagZustand, wochenZahlen) : mêmes états, mêmes heures, mêmes chiffres.
//  Les quatre états montrés : erfasst · offen (passé dans le Soll, ou aujourd'hui) · frei (week-end, férié,
//  statut sans rapport, hors Soll : le motif ne se dit pas ici) · kommt noch (un jour ouvré à venir).
//  Accessibilité : ol > li > button (Entrée et Espace = clic), le jour affiché porte aria-current, chaque état a
//  son mot (la marque est cachée au lecteur d'écran), 44 px par ligne.
// ============================================================
import { useId } from "react";
import { tt } from "../../../i18n.js";
import { DAYS_S } from "../../../lib/dates.js";
import { kwLabel, stundenText } from "../logic.js";
import { miniZustand, tagZustand, wochenZahlen, wocheVon } from "../kalenderZustand.js";

const ZUSTAND = Object.freeze({
  erfasst: { text: "erfasst", marke: "●" },
  offen: { text: "offen", marke: "○" },
  frei: { text: "frei", marke: "–" },
  kommt: { text: "kommt noch", marke: "·" },
});

/**
 * @param {{ bericht:object|null, datum:string, heute:string, onTagOeffnen:(datum:string)=>void,
 *           onKwOeffnen?:()=>void }} props
 */
export default function MiniWoche({ bericht, datum, heute, onTagOeffnen, onKwOeffnen }) {
  const titelId = useId();
  const woche = wocheVon(datum);
  const zahlen = wochenZahlen(bericht, woche, heute);
  const satz = `${zahlen.erfasst} ${tt("von")} ${zahlen.arbeitstage} ${tt("Arbeitstagen erfasst")} · ${stundenText(zahlen.stunden)}`;
  return (
    <section className="tb-miniwoche" aria-labelledby={titelId} data-anker="tagesbericht.miniwoche">
      <header className="tb-miniwoche-kopf">
        <h3 className="tb-miniwoche-titel" id={titelId}>{tt("Diese Woche")}</h3>
        {typeof onKwOeffnen === "function" ? (
          <button type="button" className="tb-knopf tb-miniwoche-kw" data-anker="tagesbericht.miniwoche.kw" onClick={() => onKwOeffnen()}>
            {tt("Woche öffnen")}
          </button>
        ) : null}
      </header>
      <ol className="tb-miniwoche-liste" aria-label={kwLabel(woche[0].datum)}>
        {woche.map((info) => {
          const z = tagZustand(bericht, { ...info, imMonat: true }, heute);
          const zustand = miniZustand(z.klasse, info, heute);
          const [, m, t] = info.datum.split("-").map(Number);
          const wt = (new Date(Date.UTC(Number(info.datum.slice(0, 4)), m - 1, t)).getUTCDay() + 6) % 7;
          return (
            <li key={info.datum}>
              <button type="button" className="tb-miniwoche-tag" data-datum={info.datum} data-zustand={zustand}
                aria-current={info.datum === datum ? "true" : undefined} onClick={() => onTagOeffnen?.(info.datum)}>
                <span className="tb-miniwoche-datum">
                  <strong>{tt(DAYS_S[wt])}</strong>{` ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.`}
                  {info.datum === heute ? <span className="tb-miniwoche-heute">{` ${tt("heute")}`}</span> : null}
                </span>
                <span className="tb-miniwoche-zustand"><span aria-hidden="true">{ZUSTAND[zustand].marke}</span>{` ${tt(ZUSTAND[zustand].text)}`}</span>
                <span className="tb-miniwoche-stunden">{z.stunden != null ? stundenText(z.stunden) : ""}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="tb-miniwoche-summe">{satz}</p>
    </section>
  );
}
