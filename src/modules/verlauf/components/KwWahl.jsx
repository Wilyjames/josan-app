// ============================================================
//  MOBIL-B (30.11.2026) · P2-8 — « Woche (KW) » : l'année et le numéro, deux
//  listes de la maison (JosanWahl), au lieu d'un `<input type="week">` que
//  iOS Safari ne connaît pas. La valeur rendue est celle d'un champ semaine
//  (« AAAA-Www ») : l'écran ne change rien d'autre. Règle : ../kwWahl.js.
// ============================================================
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { kwTeile, kwWert, kwAnzahl, kwJahre, kwJahrWechseln } from "../kwWahl.js";

export default function KwWahl({ value, onChange, heuteJahr = new Date().getFullYear(), ankerName = "verlauf.filter-kw" }) {
  const teile = kwTeile(value);
  const jahr = teile ? teile.jahr : heuteJahr;
  const geben = (wert) => { if (onChange) onChange({ target: { value: wert } }); };
  const anzahl = kwAnzahl(jahr);
  const kws = Array.from({ length: anzahl }, (_, i) => i + 1);
  return (
    <span className="vlf-kw" data-anker={ankerName} style={{ display: "inline-flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
      <JosanWahl className="inp" aria-label={tt("Jahr der KW")} data-anker={ankerName + "-jahr"}
        value={String(jahr)} onChange={(e) => geben(kwJahrWechseln(value, Number(e.target.value)))}>
        {kwJahre(heuteJahr, teile ? teile.jahr : null).map((j) => <option key={j} value={String(j)}>{j}</option>)}
      </JosanWahl>
      <JosanWahl className="inp" aria-label={tt("Woche (KW)")} data-anker={ankerName + "-nummer"}
        value={teile ? String(teile.kw) : ""} onChange={(e) => geben(e.target.value ? kwWert(jahr, Number(e.target.value)) : "")}>
        {!teile && <option value="">{tt("KW wählen")}</option>}
        {kws.map((k) => <option key={k} value={String(k)}>{tt("KW")} {k}</option>)}
      </JosanWahl>
    </span>
  );
}
