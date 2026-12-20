// ============================================================
//  V2 · ÉCRANS · tafelZusatz/TafelZusatz.jsx (compte 3, K-CONCEPT-TAFEL, 20.12.2026) — les ajouts du concept à la Tafel,
//  chacun derrière SA clé AUS, branchés dans tafel/V2Tafel.jsx par des lignes COMPLÉTÉES seulement (banc datum-anzeige-1219 :
//  aucune ligne ajoutée à l'hôte) :
//   · T2 concept:v2_distinkt_klick_1220 (concept 6.7 l.460) : heures menacées distinctes, et au clic les mêmes Einsätze
//     pour chaque service (distinktKlick.js).
//  Données réelles seulement : sur la copie 17.2 (echte_daten AUS), rien n'est calculé ni rendu.
//  Toutes les clés AUS : `useTafelZusatz` rend null (bild inchangé) et `ZusatzTeile` rend null → écran identique à l'octet.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { distinktKlickAn, distinktKlick } from "./distinktKlick.js";

/** Le hook de l'hôte : les champs ajoutés à `bild`, ou null si aucune clé n'est AN. */
export function useTafelZusatz({ quelle }) {
  const klick = distinktKlickAn();
  const distinkt = useMemo(() => (klick && quelle && !quelle.kopie ? distinktKlick(quelle.verdikte) : null), [klick, quelle]);
  return distinkt ? { distinkt } : null;
}

/** T2 (concept 6.7 l.460) : au clic, chaque service voit SES Einsätze, avec les MÊMES libellés que l'autre service. */
export function DistinktTeil({ d }) {
  return (
    <div data-v2t-distinkt={d.gelesen ? "gelesen" : "nicht"}>
      <h3>{tt("Bedrohte Stunden, jede nur einmal")}</h3>
      <p><b>{tt(d.text)}</b></p>
      {d.niveau ? <p className="v2e-leise">{tt(d.niveau)}</p> : null}
      {d.dienste.length ? <ul className="v2t-liste" data-v2t-dienste="">{d.dienste.map((x) => (
        <li key={x.dienst} className="v2t-zeile" data-v2t-dienst={x.dienst}>
          <details><summary>{tt(x.dienst)} · {tt(x.ursache)} · {tt(x.stunden)} · {x.einsaetze.length} {tt(x.einsaetze.length === 1 ? "Einsatz" : "Einsätze")}</summary>
            <ul className="v2t-bruch">{x.einsaetze.map((e) => <li key={e}>{tt(e)}</li>)}</ul></details>
        </li>))}</ul> : null}
      {d.gemeinsam.length ? <p className="v2e-leise" data-v2t-gemeinsam="">{tt("Dieselben Einsätze für mehrere Dienste")}: {d.gemeinsam.map((e) => tt(e)).join(" · ")}</p> : null}
      {d.nichtGeprueft.length ? <p className="v2e-leise" data-v2t-nicht-geprueft="">{tt("nicht geprüft")}: {d.nichtGeprueft.map((e) => tt(e)).join(", ")}</p> : null}
    </div>
  );
}

/** Rendu dans TafelAnsicht : rien si `bild` ne porte aucun champ ajouté (clés AUS). */
export function ZusatzTeile({ b }) {
  if (!b || !b.distinkt) return null;
  return <DistinktTeil d={b.distinkt} />;
}
