// ============================================================
//  T30 (12.11.2026) — DER LEERE PLAN HATTE NUR « ABMELDEN ».
//
//  Gelesen auf der Prod @bcf6e6d236 (App.jsx:3092-3093) : ein Konto, das NICHT
//  « disposition » ist und noch keine Daten hat, liest « Dein Plan ist noch
//  nicht verfügbar. Bitte später erneut versuchen. » — und der EINZIGE Knopf
//  des Schirms ist « Abmelden ». Wer warten und es noch einmal versuchen will,
//  hat keine Tür : er muss sich abmelden oder den Browser selbst neu laden.
//
//  Dieses Stück gibt ihm « Erneut laden » und einen Satz, der ohne Netz sagt,
//  was los ist. Die Regeln, das Warum und der Schalter : ./planLeerTuer.js.
//  Keine Hooks — so kann der Bank das Element ohne DOM auswerten.
// ============================================================
import { tt } from "../i18n.js";
import { planLeerAn, planLeerOhneNetz, planLeerHinweis, planLeerTuer } from "./planLeerTuer.js";

/**
 * « Erneut laden » für den leeren Plan-Schirm. Ohne Schalter : `null`.
 * @param {{an?:boolean|null, ohneNetz?:boolean|null, neuLaden?:Function|null}} p
 */
export default function PlanLeerNeuLaden({ an = null, ohneNetz = null, neuLaden = null }) {
  if (!(an === null ? planLeerAn() : an === true)) return null;
  const weg = ohneNetz === null ? planLeerOhneNetz() : ohneNetz === true;
  return (<>
    <button type="button" className="btn-ghost" data-anker="plan-leer.erneut" style={{ maxWidth: 240 }}
      onClick={() => (typeof neuLaden === "function" ? neuLaden : planLeerTuer)()}>{tt("Erneut laden")}</button>
    <div className="hint" data-anker="plan-leer.hinweis" style={{ maxWidth: 340, lineHeight: 1.55 }}>{tt(planLeerHinweis(weg))}</div>
  </>);
}
