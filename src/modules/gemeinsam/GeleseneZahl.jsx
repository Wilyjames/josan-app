// 23.12.2026 · C4 — EINE ZAHL, DIE NUR DASTEHT, WENN SIE GEZÄHLT WURDE. Ist die Quelle gefallen, steht « – » statt 0 ; ein
// gelesenes 0 bleibt 0. `wochen` : eine Summe über den Plan ; fehlt eine Woche, ist auch eine kleinere Zahl falsch, also « – ».
import { useLeseFehler } from "../../lib/leseFehlerHook.js";
import { planWochenFehlen, zahlOderStrich } from "../../lib/planUngelesen.js";
import { usePlanUngelesen } from "../../lib/planUngelesenHook.js";
import { LeseFehlerHinweis } from "../../components/LeseFehler.jsx";
import { tt } from "../../i18n.js";

export default function GeleseneZahl({ n, quelle = null, wochen = null }) {
  usePlanUngelesen();
  if (wochen) return planWochenFehlen(wochen) ? "–" : n;
  return zahlOderStrich(n, quelle);
}

/** `leer` und die Quelle gefallen : der Hinweis mit « Erneut laden » ; sonst der Inhalt wie bisher. */
export function LeereListeStattZahl({ quelle, leer = false, text = null, className = "hint", children = null }) {
  const f = useLeseFehler(quelle);
  return leer && f ? <LeseFehlerHinweis quelle={quelle} className={className} text={text ? tt(text) : null} /> : children;
}
