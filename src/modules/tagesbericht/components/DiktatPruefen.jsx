// 25.12.2026 — FONCTIONS-2 : nach dem Diktat, die Wörter zum Nachsehen. Das Gehörte steht schon im Feld ; hier ist es noch einmal zu lesen,
// die unsicheren Wörter unterstrichen. Ein Druck auf ein Wort markiert es im Feld : die Person tippt darüber. Nichts wird geändert oder gespeichert.
import { tt } from "../../../i18n.js";
import { imFeldMarkieren, stueckeVon } from "../diktatPruefen.js";

/** Hier und nicht in der Feuille : deren Regeln ohne `data-design` sind Wort für Wort festgeschrieben. */
const SATZ = { fontSize: "var(--fs-md)", lineHeight: 2, whiteSpace: "pre-line" };
const UNSICHER = { display: "inline", margin: 0, padding: "var(--sp-1) 0", border: 0, background: "transparent", color: "inherit", font: "inherit", cursor: "pointer", textDecoration: "underline wavy", textUnderlineOffset: 4 };

export default function DiktatPruefen({ text = "", unsicher = [], feldId, zu }) {
  const l = stueckeVon(text, unsicher); if (!l.some((x) => x.frag)) return null;
  return (
    <div className="tb-diktat-frage" role="group" aria-label={tt("Unterstrichene Wörter bitte prüfen")} data-anker="tagesbericht.diktat.pruefen">
      <p className="tb-diktat-text">{tt("Unterstrichene Wörter bitte prüfen")}:</p>
      <p className="tb-diktat-text" style={SATZ}>{l.map((x) => (x.frag
        ? <button key={x.ab} type="button" style={UNSICHER} onClick={() => imFeldMarkieren(feldId, text, x.ab, x.t)}>{x.t}</button>
        : <span key={x.ab}>{x.t}</span>))}</p>
      <div className="tb-werkzeug"><button type="button" className="tb-knopf" onClick={zu}>{tt("Geprüft")}</button></div>
    </div>
  );
}
