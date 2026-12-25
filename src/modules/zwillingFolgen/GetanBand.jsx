// 25.12.2026 · ZWILLING-SMART-2 — LA RÉPONSE D'UN APPUI QUAND SA LIGNE N'EST PLUS À L'ÉCRAN (la demande accordée a changé de liste) : ce qui est fait, « Rückgängig », « × ». Une racine à lui sous <body>.
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { fuerBand, beiGetan, merken } from "./getan.js";
import { direktZurueck } from "./direkt.js";

// les messages de l'app passent au-dessus de la réponse, jamais dessus (même règle que la feuille « Ersatzplan », zwillingNacht/Sofort.jsx)
const CSS = `html:has(.zgb) .toasts.toasts.toasts{top:auto;bottom:calc(var(--zgb-hoch,72px) + 28px + env(safe-area-inset-bottom,0px))}
.zgb{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:1002;width:min(720px,calc(100vw - 32px));max-height:50vh;overflow:auto;box-sizing:border-box;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);box-shadow:0 18px 48px -18px rgba(0,0,0,.45)}
.zgb-z{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;padding:12px 8px 12px 16px;font-size:var(--fs-md);line-height:1.45}.zgb-z+.zgb-z{border-top:1px solid var(--linie-weich)}
.zgb-z>svg{flex:none;color:var(--akzent-tx)}.zgb-z>span{flex:1 1 14rem;min-width:0;overflow-wrap:anywhere}.zgb-z button{min-height:44px;margin:0;justify-content:center;text-align:center}
.zgb-zu{flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--tx-body);font-size:var(--fs-xl);line-height:1;cursor:pointer}
@media (max-width:620px){html:has(.zgb) .toasts.toasts.toasts{top:auto;bottom:calc(var(--zgb-hoch,96px) + 88px + env(safe-area-inset-bottom,0px))}.zgb{width:calc(100vw - 24px);bottom:calc(76px + env(safe-area-inset-bottom,0px))}.zgb-z>span{flex-basis:calc(100% - 40px)}.zgb-z>.btn-ghost{flex:1 1 auto}}`;
export function GetanBand() {
  const [, neu] = useState(0); useEffect(() => beiGetan(() => neu((n) => n + 1)), []);
  const l = fuerBand(), ref = useRef(null), da = l.length > 0;
  useEffect(() => { const el = ref.current; if (!el || typeof ResizeObserver === "undefined") return undefined; const W = document.documentElement.style, o = new ResizeObserver(() => W.setProperty("--zgb-hoch", `${el.offsetHeight}px`)); o.observe(el); return () => { o.disconnect(); W.removeProperty("--zgb-hoch"); }; }, [da]);
  if (!da) return null;
  return <section ref={ref} className="zgb no-print" role="status" aria-live="polite" data-anker="zwilling.getan"><style>{CSS}</style>
    {l.map(([id, x]) => <div className="zgb-z" key={id}><LinienIcon name="check" size={18} /><span>{tt(x.text)}</span>
      {x.erg ? <button type="button" className="btn-ghost" data-geste="getan-zurueck" onClick={() => direktZurueck(id, x)}>{tt(x.knopf || "Rückgängig")}</button> : null}
      <button type="button" className="zgb-zu" aria-label={tt("Schließen")} onClick={() => merken(id, null)}>×</button></div>)}</section>;
}
let montiert = false;
export function bandZeigen() { if (montiert || typeof document === "undefined") return; montiert = true; const ort = document.createElement("div"); (document.querySelector(".shell") || document.body).appendChild(ort); createRoot(ort).render(<GetanBand />); }
