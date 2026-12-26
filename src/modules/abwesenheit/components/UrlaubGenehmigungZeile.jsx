// 30.10.2026 · K3-FIX W1-e (Audit 18-H2, 02-H2) — die Zeile auf der Antragskarte:
// „Rest vorher → nachher“ und das Warnschild „bezahlt, nicht vom Konto“.
// Die Regeln stehen in ../urlaubGenehmigung.js; hier wird nur gelesen und gezeigt.
import { tt } from "../../../i18n.js";
import { zeichen } from "../../gemeinsam/SecIkone.jsx";
import { vorschauZeile } from "../urlaubGenehmigung.js";

export function UrlaubVorschauZeile({ v, id }) {
  if (!v) return null;
  const warn = v.art === "bezahltNichtVomKonto" || v.art === "nichtGelesen" || v.insMinus;
  return (
    <div className="fns" data-testid="antrag-urlaub-vorschau" data-id={id} data-art={v.art}
      style={{ marginTop: 4, ...(warn ? { color: "var(--amber, #b45309)", fontWeight: 600 } : {}) }}>
      {zeichen("🏖")} {tt(vorschauZeile(v))}
    </div>
  );
}
export default UrlaubVorschauZeile;
