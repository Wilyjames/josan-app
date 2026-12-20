// ============================================================
//  TAGESBERICHT · LE MARQUEUR D'UN JOUR ET SA LÉGENDE (hotfix légende, 27.11.2026 ; clé tagesbericht:design seule).
//  Un seul dessin partout : Kalender Team (Jahr, Monat, KW, liste du téléphone), Mein / Lesen (KW, Monat),
//  « Diese Woche ». La légende montre EXACTEMENT les mêmes marqueurs, en plus grand (22 px), avec le libellé.
//  Le marqueur est caché au lecteur d'écran (aria-hidden) : le libellé est dans l'aria-label et le title de la case.
//  Règle et signes : ../legende.js. Feuille : src/styles/tagesbericht.js, bloc « M3 · légende ».
// ============================================================
import { tt } from "../../../i18n.js";
import { MARKEN, MARKEN_REIHE } from "../legende.js";

/** Le marqueur d'un état (`art` : une clé de MARKEN) ; rien pour un état sans marqueur. */
export function TagMarke({ art, gross = false }) {
  const m = art ? MARKEN[art] : null;
  if (!m) return null;
  return (
    <span className={"tb-marke tb-marke--" + art + (gross ? " tb-marke--gross" : "")} data-marke={art} aria-hidden="true">
      {m.zeichen}
    </span>
  );
}

/** La légende : chaque marqueur avec son libellé, puis le week-end (colonne teintée) et Heute (filet or). */
export function MarkenLegende({ arten = MARKEN_REIHE, wochenende = true, heute = true, className = "" }) {
  return (
    <ul className={("tb-legende tb-marken-legende " + className).trim()} aria-label={tt("Legende")} data-marken="ja">
      {arten.filter((a) => MARKEN[a]).map((a) => (
        <li key={a} data-legende={a}><TagMarke art={a} gross />{tt(MARKEN[a].label)}</li>
      ))}
      {wochenende ? <li data-legende="we"><span className="tb-marke-flaeche tb-marke-flaeche--we" aria-hidden="true" />{tt("Wochenende")}</li> : null}
      {heute ? <li data-legende="heute"><span className="tb-marke-flaeche tb-marke-flaeche--heute" aria-hidden="true" />{tt("Heute")}</li> : null}
    </ul>
  );
}
