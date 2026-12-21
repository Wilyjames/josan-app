// ============================================================
//  PROJEKTIERUNG · LE PLAN « AUF- UND ABBAU FESTE ABSPERRUNG » : RIEN À PROJETER
//
//  faFall.js, cas AUF_ABBAU. Le propriétaire, 17.11.2026 : « Pas de
//  Projektierung » pour les Feste Absperrungen. L'écran le dit, et renvoie au
//  plan des travaux quand il est rangé (planBezug.js).
// ============================================================
import { tt } from "../../../i18n.js";

/**
 * @param {{nummer:string, bezug?:{zu:Array<{nummer:string,id:string|null}>}, onPlanOeffnen?:function}} props
 */
export default function FaOhneProjektierung({ nummer, bezug, onPlanOeffnen }) {
  const zu = (bezug && bezug.zu) || [];
  return (
    <section className="sec" data-anker="projektierung-fa-ohne">
      <div className="sec-h"><span className="sec-n">🚧</span><span className="sec-t">{tt("AUF- UND ABBAU FESTE ABSPERRUNG")}</span></div>
      <div className="sec-b">
        <p data-anker="projektierung-fa-ohne-satz">{tt("Der Sicherungsplan")} <b className="tnum">{nummer}</b> {tt("regelt den Auf- und Abbau einer Festen Absperrung. Für ihn ist keine Projektierung nötig.")}</p>
        {zu.length > 0 && <p data-anker="projektierung-fa-ohne-bezug">{tt("Er gehört zum Sicherungsplan")}{" "}
          {zu.map((b, i) => (
            <span key={b.nummer}>{i > 0 ? ", " : ""}{b.id && onPlanOeffnen
              ? <button type="button" className="linkbtn" data-anker={`projektierung-fa-ohne-oeffnen-${i}`} onClick={() => onPlanOeffnen(b.id)}>{b.nummer}</button>
              : <span className="tnum">{b.nummer}</span>}</span>))}.</p>}
      </div>
    </section>
  );
}
