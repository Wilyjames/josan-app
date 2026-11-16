// ============================================================
//  La section de l'écran LN (sortie de LnManagementView.jsx:91-99, telle
//  quelle). HF9 (16.11.2026) : avec `premium` ET la clé ui:ln_zentrale_premium,
//  la section porte data-lnp et son paragraphe d'aide se replie derrière
//  « Mehr » ; sans eux, le rendu d'avant à l'octet.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { lnZentralePremiumAn } from "../lnZentralePremium.js";

export function LnSec({ n, t, sub, actions, children, anker, rf, premium = false, _offen = false }) {
  const [auf, setAuf] = useState(!!_offen);
  if (premium && lnZentralePremiumAn()) {
    return (
      <section className={"sec" + (rf ? " " + rf : "")} data-anker={anker || undefined} data-lnp="">
        <div className="sec-h"><span className="sec-n">{secIkone(n)}</span><span className="sec-t">{tt(t)}</span>
          {sub && <button type="button" className="lnp-mehr" aria-expanded={auf} onClick={() => setAuf((x) => !x)} data-anker="ln.zentrale.erklaerung">{tt(auf ? "Weniger" : "Mehr")}</button>}
          {actions && <span className="sec-act">{actions}</span>}</div>
        {sub && auf && <div className="sec-sub">{tt(sub)}</div>}
        <div className="sec-b">{children}</div>
      </section>);
  }
  return (
    <section className={"sec" + (rf ? " " + rf : "")} data-anker={anker || undefined}>
      <div className="sec-h"><span className="sec-n">{secIkone(n)}</span><span className="sec-t">{tt(t)}</span>
        {actions && <span className="sec-act">{actions}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}
export default LnSec;   // audit-schirm-rendu peint le défaut de chaque composant
