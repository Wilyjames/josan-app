// ============================================================
//  TAGESBERICHT · LA NAVIGATION DE PÉRIODE (lot A5, Stufe A).
//  ◀ ▶ et « Heute » ; le libellé suit l'onglet : année, mois, KW ou jour.
//  Composant sans état : le calcul des dates vit dans MeinTagesbericht,
//  ce fichier ne fait qu'afficher et rendre les trois clics.
// ============================================================
import { tt } from "../../../i18n.js";
import { DAYS, formatFuer } from "../../../lib/dates.js";
import { kwLabel, kwVon } from "../logic.js";

/** « 2026-11-24 » → [2026, 11, 24]. */
const teile = (iso) => String(iso || "").split("-").map(Number);

/** Le nom long du mois, en allemand (« November »). */
function monatsName(jahr, monat) {
  return formatFuer("de-DE", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(jahr, monat - 1, 1)));
}

/** « Dienstag, 24.11.2026 ». */
function tagText(iso) {
  const [j, m, t] = teile(iso);
  const wt = DAYS[(new Date(Date.UTC(j, m - 1, t)).getUTCDay() + 6) % 7];
  return `${tt(wt)}, ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.${j}`;
}

/** Le libellé de la période affichée, selon l'onglet. */
function periodenText(ansicht, datum) {
  const [j, m] = teile(datum);
  if (ansicht === "jahr") return String(j);
  if (ansicht === "monat") return `${tt(monatsName(j, m))} ${j}`;
  // « KW 53 · 28.12.2026 – 03.01.2027 » (logic.js) ; un libellé sans année reçoit
  // l'année ISO, celle du jeudi (le 01.01.2027 est en KW 53 de 2026).
  if (ansicht === "kw") {
    const l = String(kwLabel(datum) || "");
    if (/\d{4}/.test(l)) return l;
    const w = kwVon(datum);
    return `${l} · ${w && typeof w === "object" && w.jahr ? w.jahr : j}`;
  }
  return tagText(datum);
}

const ZURUECK = {
  jahr: "Vorheriges Jahr", monat: "Vorheriger Monat", kw: "Vorherige Kalenderwoche", tag: "Vorheriger Tag",
};
const VOR = {
  jahr: "Nächstes Jahr", monat: "Nächster Monat", kw: "Nächste Kalenderwoche", tag: "Nächster Tag",
};

/**
 * @param {{ ansicht:"jahr"|"monat"|"kw"|"tag", datum:string, istHeute?:boolean,
 *           onZurueck:()=>void, onVor:()=>void, onHeute:()=>void }} props
 */
export default function PeriodenNavi({ ansicht, datum, istHeute = false, onZurueck, onVor, onHeute }) {
  const text = periodenText(ansicht, datum);
  return (
    <nav className="tb-navi" aria-label={tt("Zeitraum wählen")}>
      <button type="button" className="tb-navi-pfeil" aria-label={tt(ZURUECK[ansicht] || ZURUECK.tag)} onClick={onZurueck}>
        <span aria-hidden="true">◀</span>
      </button>
      <strong aria-live="polite" data-periode={ansicht}>{text}</strong>
      <button type="button" className="tb-navi-pfeil" aria-label={tt(VOR[ansicht] || VOR.tag)} onClick={onVor}>
        <span aria-hidden="true">▶</span>
      </button>
      <button type="button" className="tb-navi-heute" aria-label={tt("Zu heute springen")}
        aria-current={istHeute ? "date" : undefined} onClick={onHeute}>
        {tt("Heute")}
      </button>
    </nav>
  );
}
