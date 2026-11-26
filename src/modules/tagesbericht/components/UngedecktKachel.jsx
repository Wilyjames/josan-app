// ============================================================
//  TAGESBERICHT · D1 — LA TUILE « UNGEDECKT » DU COCKPIT (GF), SEULEMENT sous sa clé propre tagesbericht:ungedeckt ET
//  tagesbericht:vertretung ET tagesbericht:design (avec tagesbericht:modul ; R1 du k97p). Concept v7 §4 D (D1 rang : « ungedeckt ») ; audit TB.2 n° 1.
//  AUS (l'une absente) : jamais montée, aucune requête — le Cockpit d'hier aux mêmes octets.
//  Ce qu'elle montre : le nombre de fonctions NON COUVERTES aujourd'hui et cette semaine (la personne qui porte la
//  fonction est absente, personne ne la remplace), PAR FONCTION, jamais par personne (aucun nom, aucun id de profil),
//  et un lien vers l'onglet « Vertretung ». Données : la MÊME lecture que l'onglet Vertretung (useVertretungsplan sur
//  planZeitraum(heute), même clé de cache : aucune requête de plus en passant à l'onglet), projetée par
//  planProjizieren puis ungedecktJeFunktion (vertretungQuelle.js, pures). Classes tb-* existantes seulement.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { tagKurz } from "../erinnerung.js";
import { useVertretungsplan } from "../hooks.js";
import { tagesberichtUngedecktKachelAn } from "../schalter.js";
import { planProjizieren, ungedecktJeFunktion } from "../vertretungQuelle.js";
import { planZeitraum } from "./Vertretungsplan.jsx";

/** La vue pure (bancs). `lage` = ungedecktJeFunktion(…) ou null. */
export function UngedecktAnsicht({ lage, laedt = false, fehler = null, onVertretung }) {
  return (
    <section className="tb-funktion" aria-label={tt("Ungedeckte Funktionen")} data-anker="tagesbericht.ungedeckt.kachel">
      <header className="tb-funktion-kopf">
        <h3>{tt("Ungedeckte Funktionen")}</h3>
        <span className="tb-hinweis">{tt("Inhaber abwesend, niemand vertritt")}</span>
      </header>
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {laedt && !lage ? <p className="tb-hinweis" role="status">{tt("Lädt …")}</p> : null}
      {lage ? (
        <>
          <div className="tb-kachel-reihe" role="group" aria-label={tt("Ungedeckte Funktionen")}>
            <div className={"tb-kachel" + (lage.heute ? " tb-vertr-alarm" : "")} data-kachel="heute">
              <span className="tb-kachel-wert">{lage.heute}</span><span className="tb-kachel-label">{tt("Funktionen heute ungedeckt")}</span>
            </div>
            <div className={"tb-kachel" + (lage.woche ? " tb-vertr-alarm" : "")} data-kachel="woche">
              <span className="tb-kachel-wert">{lage.woche}</span><span className="tb-kachel-label">{tt("Funktionen diese Woche ungedeckt (ab heute)")}</span>
            </div>
          </div>
          {lage.funktionen.length ? (
            <ul className="tb-vertr-hinweise" aria-label={tt("Ungedeckt je Funktion")}>
              {lage.funktionen.map((f) => (
                <li key={f.funktion_id} className="tb-vertr-hinweis tb-vertr-hinweis--alarm" data-funktion={f.funktion_id}>
                  {`${f.name}: ${f.heute ? `${tt("heute ungedeckt")} · ` : ""}${f.tage.length} ${f.tage.length === 1 ? tt("Tag") : tt("Tage")} ${tt("diese Woche")} (${f.tage.map(tagKurz).join(", ")})`}
                </li>
              ))}
            </ul>
          ) : <p className="tb-hinweis">{tt("Jede Funktion ist diese Woche gedeckt.")}</p>}
        </>
      ) : null}
      {onVertretung ? <div className="tb-werkzeug"><button type="button" className="tb-knopf" data-ziel="vertretung" onClick={onVertretung}>{tt("Zum Vertretungsplan")}</button></div> : null}
    </section>
  );
}

/** Le conteneur : la lecture du Vertretungsplan (deux semaines depuis le lundi de `heute`), la semaine en cours seule. */
export default function UngedecktKachel({ heute, onVertretung }) {
  const { von, bis } = planZeitraum(heute);
  const an = (() => { try { return tagesberichtUngedecktKachelAn() === true; } catch { return false; } })();
  const { plan, laedt, fehler } = useVertretungsplan(von, bis, { an });
  const lage = useMemo(() => ungedecktJeFunktion(planProjizieren(plan, { heute }), heute), [plan, heute]);
  return <UngedecktAnsicht lage={lage} laedt={laedt} fehler={fehler} onVertretung={onVertretung} />;
}
