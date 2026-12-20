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
import { lnStrukturAn, ersterSatz } from "../lnStruktur.js";   // M9 (03.12) LN-STRUKTUR C-2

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
  //  M9 (03.12) LN-STRUKTUR C-2 — sous AN de ln:struktur_1203 : la phrase d'aide tient sur UNE ligne (sa première phrase) ;
  //  le texte entier s'ouvre derrière « ⓘ ». AUS : le rendu d'avant, à l'octet.
  if (sub && lnStrukturAn()) {
    const ganz = tt(sub); const kurz = ersterSatz(ganz);
    return (
      <section className={"sec" + (rf ? " " + rf : "")} data-anker={anker || undefined}>
        <div className="sec-h"><span className="sec-n">{secIkone(n)}</span><span className="sec-t">{tt(t)}</span>
          {actions && <span className="sec-act">{actions}</span>}</div>
        <div className="sec-sub ln-struktur-sub"><span className="ln-struktur-sub-kurz">{kurz}</span>
          {kurz !== ganz && <button type="button" className="ln-struktur-info" aria-expanded={auf} aria-label={tt("Erklärung")} title={tt("Erklärung")} onClick={() => setAuf((x) => !x)} data-anker="ln.struktur.info">ⓘ</button>}</div>
        {auf && kurz !== ganz && <div className="sec-sub" data-anker="ln.struktur.info-text">{ganz}</div>}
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
