// RECHTE-1223 — la phrase commune sous un réglage que la personne ne fait que voir. Clé AUS, ou droit présent : rien.
import { tt } from "../../i18n.js";
import { planspielRechteAn, NUR_ANSEHEN } from "../../lib/planspielRecht1223.js";

export default function NurAnsehen({ darf, klasse = "zpl-leise" }) {
  return darf || !planspielRechteAn() ? null : <p className={klasse} data-nur-ansehen="">{tt(NUR_ANSEHEN)}</p>;
}
