// 25.12.2026 · ZwillingHier.jsx, der geladene Teil : Satz, Lösungen, « Im Zwilling ansehen ». Geschrieben wird nur durch ausfuehren.js (Loesungen.jsx).
import { tt } from "../../i18n.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { loesungenFuer } from "../../lib/zwilling/loesen/register.js";
import { dingeRein } from "../../lib/zwilling/loesen/vertrag.js";
import ImZwilling from "./ImZwilling.jsx";
import Loesungen from "./Loesungen.jsx";

/** @param onErledigt ({ getan, nicht, text }) nach jedem Druck : der Schirm liest seine Liste neu  @param stadt { ursache, dinge } : wenn die Stadt dieselbe Sache anders nennt (der Planungsfall ist dort die Schicht)  @param wer nur für Bänke */
export default function ZwillingHierTeil({ ursache, dinge, satz = "", titel = "", ort = "", onErledigt = null, stadt = null, wer = werJetzt }) {
  const loesbar = loesungenFuer(ursache, dingeRein(dinge), wer()).length > 0; if (!loesbar && !satz) return null;
  return (
    <section className="no-print" data-anker="zwilling.hier" data-ursache={ursache} aria-label={tt("Der Zwilling dazu")} onClick={(e) => e.stopPropagation()}>
      {satz ? <p className="loes-w">{tt(satz)}</p> : null}
      {loesbar ? <Loesungen einzeln ursache={ursache} dinge={dinge} onErledigt={onErledigt} neben={<ImZwilling loesen={stadt || { ursache, dinge }} titel={titel} ort={ort} klasse="loes-weg" />} /> : null}
    </section>
  );
}
