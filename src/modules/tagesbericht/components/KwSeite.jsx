// ============================================================
//  TAGESBERICHT · LA COLONNE DE DROITE DE LA KW (M8 design3, 2e passe, audit n° 4 ; clé tagesbericht:design).
//  La planche « Woche » pose à droite de la KW : « Noch offen » (le prochain jour ouvré encore ouvert de la semaine,
//  un bouton qui l'ouvre) et « So wirkt der Vorrat » (trois phrases fixes, seulement quand le Wochenvorrat est monté) ;
//  « Meine Ziele » y descend par la feuille (case .tb-zwei-unten). Monté par MeinTagesbericht dans la case
//  .tb-zwei-woche, vue KW, sa propre saisie, clé design AN : clé AUS, ce fichier n'est jamais rendu.
//  AUCUNE LECTURE, AUCUNE ÉCRITURE : le composant reçoit le `bericht` que la KW a déjà lu, et les états viennent des
//  règles de la KW-Leiste (kalenderZustand.js : wocheVon, tagZustand, miniZustand) — mêmes jours ouverts qu'elle.
//  Les phrases de « So wirkt der Vorrat » disent ce que fait WochenVorrat.jsx (vérifié dans son en-tête et vorrat.js :
//  uebernahmeTage ne propose jamais un jour futur ; « Als Aufgabe » est absent si une tâche existe ; Erledigt n'est
//  jamais touché). Aucune donnée de paie.
// ============================================================
import { useId } from "react";
import { tt } from "../../../i18n.js";
import { DAYS, DAYS_S } from "../../../lib/dates.js";
import { miniZustand, tagZustand, wocheVon } from "../kalenderZustand.js";

const wochentag = (i, liste) => liste[i] || "";
const ddmm = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;

/** Le prochain jour ouvré encore ouvert de la semaine (passé dans le Soll, ou aujourd'hui), ou null. */
export function nochOffen(bericht, datum, heute) {
  const woche = wocheVon(datum);
  for (let i = 0; i < woche.length; i++) {
    const info = woche[i];
    let z = "frei";
    try { z = miniZustand(tagZustand(bericht, info, heute).klasse, info, heute); } catch { z = "frei"; }
    if (z === "offen") return { datum: info.datum, i };
  }
  return null;
}

/**
 * @param {{ bericht:object|null, datum:string, heute:string, vorrat?:boolean, onTagOeffnen:(datum:string)=>void }} props
 */
export default function KwSeite({ bericht, datum, heute, vorrat, onTagOeffnen }) {
  const offen = nochOffen(bericht, datum, heute);
  const id = useId();
  return (
    <div className="tb-kw-rechts">
      <section className="tb-kw-karte" aria-labelledby={id + "-offen"}>
        <h3 className="tb-kw-karte-titel" id={id + "-offen"}>{tt("Noch offen")}</h3>
        {offen ? <>
          <p className="tb-kw-offen-tag">{`${tt(wochentag(offen.i, DAYS))}, ${ddmm(offen.datum)}`}</p>
          <p className="tb-kw-karte-text">{tt("Nächster offener Arbeitstag dieser Woche")}</p>
          <button type="button" className="tb-knopf tb-knopf-prim" onClick={() => onTagOeffnen(offen.datum)}>
            {`${tt("Nächster offener Tag")}: ${tt(wochentag(offen.i, DAYS_S))} ${ddmm(offen.datum)}`}
          </button>
        </> : <p className="tb-kw-karte-text">{tt("In dieser Woche ist kein Arbeitstag offen.")}</p>}
      </section>
      {vorrat ? (
        <section className="tb-kw-karte" aria-labelledby={id + "-vorrat"}>
          <h3 className="tb-kw-karte-titel" id={id + "-vorrat"}>{tt("So wirkt der Vorrat")}</h3>
          <ol className="tb-kw-schritte">
            <li><strong>{tt("In Geplant übernehmen")}</strong>{" "}{tt("fügt eine Zeile in „Geplante Tätigkeiten“ des gewählten Tages ein — nie an einem künftigen Tag.")}</li>
            <li><strong>{tt("Als Aufgabe")}</strong>{" "}{tt("legt eine Aufgabe in Meine Aufgaben an, wenn es noch keine gibt.")}</li>
            <li>{tt("„Erledigt“ füllst du immer selbst.")}</li>
          </ol>
        </section>
      ) : null}
    </div>
  );
}
