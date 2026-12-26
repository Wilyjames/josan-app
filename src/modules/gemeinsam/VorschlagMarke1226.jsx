// 26.12.2026 · CSS-BUERO (ordre du Chef) — la même étiquette sur chaque proposition de Smart, de Wily et du Zwilling : « Vorschlag », et ce qui n'est pas encore fait.
//  Le cadre en pointillé vient de `data-vorschlag` sur la carte. Après le Ja, ni l'un ni l'autre.
import { tt } from "../../i18n.js";
import { PLAN_UNVERAENDERT } from "../../lib/zwilling/alsVorschlag1226.js";
import "./vorschlagMarke1226.css";

/** `falls` : la condition d'une proposition calculée « au cas où » (« falls die Zusage ausbleibt »). */
export default function VorschlagMarke({ noch = PLAN_UNVERAENDERT, falls = "" }) {
  return <span className="vsm" data-anker="vorschlag.marke"><b>{tt("Vorschlag")}</b><span>{falls ? `${((t) => t.charAt(0).toUpperCase() + t.slice(1))(tt(falls))}. ` : ""}{tt(noch)}</span></span>;
}
