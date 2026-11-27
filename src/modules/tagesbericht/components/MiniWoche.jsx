// ============================================================
//  TAGESBERICHT · LA SEMAINE EN MINIATURE (Design TB.2 lot 8, décision n° 1 ; clé tagesbericht:design).
//  Dans la colonne de CONTEXTE de la vue Tag (au bureau, après les Aufträge ; en une colonne, après le jour) :
//  les sept jours de la KW du jour affiché, chacun avec son état et ses heures, le jour affiché marqué.
//  AUCUNE LECTURE : le composant reçoit le `bericht` que la vue Tag a déjà lu (la grille du mois, du lundi de la
//  première semaine au dimanche de la dernière : la KW entière y est toujours). Les règles sont celles de la
//  KW-Leiste (kalenderZustand.js : wocheVon, tagZustand, wochenZahlen) : mêmes états, mêmes heures, mêmes chiffres.
//  Les quatre états montrés : erfasst · offen (passé dans le Soll, ou aujourd'hui) · frei (week-end, férié,
//  statut sans rapport, hors Soll : le motif ne se dit pas ici) · kommt noch (un jour ouvré à venir).
//  train11 (demande de la propriétaire, 27.11.2026) : chaque jour montre son VRAI statut (pastille teintée tb-status-*,
//  Urlaub, Krank, Schulung, Büro …) et l'état de son Bericht (erfasst · offen · kommt noch) ; « frei » ne reste que pour
//  un jour sans travail prévu et non saisi (week-end, férié). La somme compte ce que la liste montre (wocheAnsicht) :
//  « 3 von 5 Arbeitstagen erfasst · + 1 am Wochenende · 30 Std. ». `lokal` : le jour ouvert, tel qu'il est saisi dans
//  le TagEditor (statut, heures, saisi) — la carte suit un changement de statut tout de suite, sans relecture.
//  Accessibilité : ol > li > button (Entrée et Espace = clic), le jour affiché porte aria-current, chaque état a
//  son mot (la marque est cachée au lecteur d'écran), 44 px par ligne.
// ============================================================
import { useId } from "react";
import { tt } from "../../../i18n.js";
import { DAYS_S } from "../../../lib/dates.js";
import { statusLabel } from "../konstanten.js";
import { kwLabel, stundenText } from "../logic.js";
import { wocheAnsicht } from "../kalenderZustand.js";
// M3 · légende (27.11.2026 ; ce composant ne vit que sous la clé design) : le marqueur unique de l'état (✓, !, U, K, S, F, FT)
//  devant le mot ; « kommt noch » et un week-end libre gardent leur signe discret.
// M3 · hotfix « Diese Woche » (décision de la propriétaire, 27.11.2026 ; clé design seule) : UNE seule colonne d'état.
//  Un jour à statut propre (Urlaub, Krank, Schulung, Frei, Feiertag) : son marqueur + le libellé du statut ; un jour de
//  travail saisi (Büro, Homeoffice, Einsatz …) : ✓ + le libellé du statut ; sinon ✓ erfasst · ! offen · – frei · kommt
//  noch. La colonne de la date ne porte plus que le jour, la date (et « heute ») : plus de pastille à côté ni dessous.
import { MARKEN, MARKE_STATUS, markeVon } from "../legende.js";
import { TagMarke } from "./TagMarke.jsx";

const ZUSTAND = Object.freeze({
  erfasst: { text: "erfasst", marke: "●" },
  offen: { text: "offen", marke: "○" },
  frei: { text: "frei", marke: "–" },
  kommt: { text: "kommt noch", marke: "·" },
});

/** « 3 von 5 Arbeitstagen erfasst · + 1 am Wochenende · 30 Std. » — exactement ce que la liste montre. */
function wochenSatz(summe) {
  const teile = [`${summe.erfasst} ${tt("von")} ${summe.arbeitstage} ${tt("Arbeitstagen erfasst")}`];
  if (summe.zusaetzlich > 0) teile.push(`+ ${summe.zusaetzlich} ${tt("am Wochenende oder Feiertag")}`);
  teile.push(stundenText(summe.stunden));
  return teile.join(" · ");
}

/**
 * @param {{ bericht:object|null, datum:string, heute:string, onTagOeffnen:(datum:string)=>void,
 *           onKwOeffnen?:()=>void, lokal?:{datum:string,status:string,von:string|null,bis:string|null,erfasst:boolean}|null }} props
 */
export default function MiniWoche({ bericht, datum, heute, onTagOeffnen, onKwOeffnen, lokal = null }) {
  const titelId = useId();
  const { tage, summe } = wocheAnsicht(bericht, datum, heute, lokal);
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
      <ol className="tb-miniwoche-liste" aria-label={kwLabel(tage[0].datum)}>
        {tage.map((t) => {
          const [, m, d] = t.datum.split("-").map(Number);
          return (
            <li key={t.datum}>
              <button type="button" className="tb-miniwoche-tag" data-datum={t.datum} data-zustand={t.zustand}
                data-wochenende={t.wochenende ? "ja" : undefined}
                aria-current={t.datum === datum ? "true" : undefined} onClick={() => onTagOeffnen?.(t.datum)}>
                <span className="tb-miniwoche-datum">
                  <span className="tb-miniwoche-tagname">
                    <strong>{tt(DAYS_S[t.wt])}</strong>{` ${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.`}
                    {t.datum === heute ? <span className="tb-miniwoche-heute">{` ${tt("heute")}`}</span> : null}
                  </span>
                </span>
                {(() => {
                  const art = markeVon({ status: t.status, erfasst: t.zustand === "erfasst", offen: t.zustand === "offen", feiertag: t.feiertag });
                  const wort = MARKE_STATUS.includes(art) ? (t.status ? statusLabel(t.status) : MARKEN[art].label)
                    : art === "erfasst" && t.status ? statusLabel(t.status) : ZUSTAND[t.zustand].text;
                  return art
                    ? <span className="tb-miniwoche-zustand" data-marken="ja" data-art={art}><TagMarke art={art} />{tt(wort)}</span>
                    : <span className="tb-miniwoche-zustand"><span aria-hidden="true">{ZUSTAND[t.zustand].marke}</span>{` ${tt(wort)}`}</span>;
                })()}
                <span className="tb-miniwoche-stunden">{t.stunden != null ? stundenText(t.stunden) : ""}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="tb-miniwoche-summe" aria-live="polite">{wochenSatz(summe)}</p>
    </section>
  );
}
