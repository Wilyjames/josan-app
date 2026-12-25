// 25.12.2026 — Der Hinweis auf andere Wochen und die Karte des Zwillings, für jeden Reiter außer « Zu prüfen » und « Fehlend » :
// dort stehen sie unter der Arbeit. Oben schoben sie jede Liste 800 px nach unten ; am 17.12. begann jeder Reiter mit seinem Inhalt.
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import LnPruefPanel from "./LnPruefPanel.jsx";

/** Die Hinweise stehen oben, wo sie die Arbeit selbst sind. */
export const hinweiseOben = (seg, strukturAn) => !strukturAn || seg === "pruefen" || seg === "fehlend";

export default function LnHinweise({ andere = [], liste = [], alleWochen = [] }) {
  return (
    <>
      {andere.length > 0 && <div className="warn-gross" role="alert" data-anker="ln.hinweise-unten">
        <LinienIcon name="alert" size={16} className="warn-ic" /> {andere.length} {tt("Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.")}
        <div className="hint" style={{ marginTop: 4 }}>{[...new Set(andere.map((x) => x.weekTag))].slice(0, 6).join(" · ")}</div>
      </div>}
      <LnPruefPanel liste={liste} alleWochen={alleWochen} />
    </>);
}
