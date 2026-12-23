// A3-PERSONAL (23.12.2026) — « +5 für 2027 » neben « Genommen » : die Regeln stehen in ../urlaubVoraus1223.js, hier wird nur gezeigt.
import { tt } from "../../../i18n.js";
import { urlaubVoraus, zahl } from "../urlaubVoraus1223.js";

export function UrlaubVoraus({ konto }) {
  return urlaubVoraus(konto).map((x) => <span key={x.jahr} className="kf-chip grau" style={{ marginLeft: 6 }} data-testid="urlaub-voraus"
    title={`${tt("Schon zugesagt. Zählt beim Konto")} ${x.jahr}.`}>+{zahl(x.tage)} {tt("für")} {x.jahr}</span>);
}
export default UrlaubVoraus;
