// ============================================================
//  MOBIL-B (30.11.2026) · P2-8 — « Woche (KW) » : l'année et le numéro, deux
//  listes de la maison (JosanWahl), au lieu d'un `<input type="week">` que
//  iOS Safari ne connaît pas. La valeur rendue est celle d'un champ semaine
//  (« AAAA-Www ») : l'écran ne change rien d'autre. Règle : ../kwWahl.js.
// ============================================================
import { useState } from "react";   // M9 (01.12) : l'année choisie sans KW (hier : absent)
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { kwTeile, kwWert, kwAnzahl, kwJahre, kwJahrWechseln } from "../kwWahl.js";
import { fuenfMaengelAn } from "../../../lib/fuenfMaengel.js";   // M9 (01.12) : ui:fuenf_maengel_1201 (hier : rien)

export default function KwWahl({ value, onChange, heuteJahr = new Date().getFullYear(), ankerName = "verlauf.filter-kw" }) {
  const teile = kwTeile(value);
  const an = fuenfMaengelAn(); const [jahrOhneKw, setJahrOhneKw] = useState(null);   // M9 (01.12) : sous la clé, l'année se garde sans KW (hier : absent)
  const [eigen] = useState(() => ({ current: false })); const [vorher, setVorher] = useState(value);   // M9 (01.12) : réserve M3 (4), la valeur du rendu précédent (hier : absent)
  let ohneKw = jahrOhneKw; if (value !== vorher) { setVorher(value); if (!value && !eigen.current) { setJahrOhneKw(null); ohneKw = null; } eigen.current = false; }   // M9 (01.12) : le parent remet value à "" → l'année gardée s'efface (hier : elle restait)
  const jahr = teile ? teile.jahr : (an && ohneKw != null ? ohneKw : heuteJahr);   // M9 (01.12) : AN, l'année choisie sans KW, effacée si le parent a vidé value (hier : teile ? teile.jahr : heuteJahr)
  const geben = (wert) => { eigen.current = wert === ""; if (onChange) onChange({ target: { value: wert } }); };   // M9 (01.12) : marque un effacement venu d'ici (hier : onChange seul)
  const anzahl = kwAnzahl(jahr);
  const kws = Array.from({ length: anzahl }, (_, i) => i + 1);
  return (
    <span className="vlf-kw" data-anker={ankerName} style={{ display: "inline-flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
      <JosanWahl className="inp" aria-label={tt("Jahr der KW")} data-anker={ankerName + "-jahr"}
        value={String(jahr)} onChange={(e) => (an && !teile ? setJahrOhneKw(Number(e.target.value)) /* M9 (01.12) : AN, sans KW l'année change seule — plus de KW 1 posée (hier : kwJahrWechseln("", j) = KW 1) */ : geben(kwJahrWechseln(value, Number(e.target.value))))}>
        {kwJahre(heuteJahr, teile ? teile.jahr : (an ? jahr : null)).map((j) => <option key={j} value={String(j)}>{j}</option>)}
      </JosanWahl>
      <JosanWahl className="inp" aria-label={tt("Woche (KW)")} data-anker={ankerName + "-nummer"}
        value={teile ? String(teile.kw) : ""} onChange={(e) => { if (an && !e.target.value) setJahrOhneKw(jahr); geben(e.target.value ? kwWert(jahr, Number(e.target.value)) : ""); /* M9 (01.12) : AN, effacer garde l'année (hier : retour à l'année courante) */ }}>
        {(an || !teile) && <option value="">{tt("KW wählen")}</option> /* M9 (01.12) : AN, l'option vide reste pour effacer la KW (hier : !teile seulement) */}
        {kws.map((k) => <option key={k} value={String(k)}>{tt("KW")} {k}</option>)}
      </JosanWahl>
    </span>
  );
}
