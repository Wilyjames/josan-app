// 24.12.2026 — « ohne Kraftstoff » unter jeder Summe, der eine nicht gelesene Quelle fehlt ; « nicht gelesen » an der Stelle ihrer 0 (../quellenGelesen1224.js).
import { tt } from "../../../i18n.js"; import "./wirtschaftLageStil.js";
import { NICHT_DEIN_BEREICH, NICHT_GELESEN, kraftstoffOhneRecht, fehltSpalte, ohneText } from "../quellenGelesen1224.js";

/** Der Vermerk unter einer Summe. Alles gelesen : nichts. */
export default function Ohne({ von }) { const s = ohneText(von, tt); return s ? <small className="muted rent-ohne" data-anker="rentab.ohne-quelle">{s}</small> : null; }

/** Eine Spalte : ihr Betrag, oder « nicht gelesen » statt 0. Ein Teilbetrag bleibt stehen und sagt, dass etwas fehlt. */
export function SpalteOderLuecke({ von, spalte, children }) {
  if (!fehltSpalte(von, spalte)) return children;
  return von[spalte] ? <>{children}<small className="muted rent-ohne">{tt("nicht alles gelesen")}</small></> : <span className="muted">{tt(spalte === "kraftstoff" && kraftstoffOhneRecht() ? NICHT_DEIN_BEREICH : NICHT_GELESEN)}</span>;
}
