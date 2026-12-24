// ============================================================
//  24.12.2026 · T5, lot 6c (COORD, 20:15) — « la carte Übernehmen va tout en haut » : devant « Bei dir », jamais au-dessus de la tête de la Lage
//  (ordre 556). Une carte par personne tombée, la Schicht la plus proche d'abord. « Ansehen » (MA-TELEFON) ouvre la feuille « Ersatzplan für … », qui rejoue
//  le plan et demande le Ja. Rien à décider : ce composant ne rend rien.
// ============================================================
import { useSyncExternalStore } from "react";
import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { eiltStand, eiltAbonnieren } from "./eilt.js";

const CSS = `.zee{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:12px 0 0;padding:12px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0}
.zee>svg{flex:none;color:var(--zn-rot)}
.zee p{flex:1 1 16rem;min-width:0;margin:0;font-size:var(--fs-md);line-height:1.4;overflow-wrap:anywhere}
.zee b{display:block;font-weight:700}
.zee button{flex:none;min-height:36px;margin:0;padding:0 16px;border-radius:8px;font-size:.875rem;white-space:nowrap}
.zee .zee-wer{display:block;font-weight:600}
@media (max-width:620px){.zee{padding:12px 14px}.zee button{flex:1 1 100%;min-height:44px;justify-content:center}}`;

export function ErsatzEiltBild({ liste, onPlan }) {
  if (!liste.length) return null;
  return (<><style>{CSS}</style>{liste.map((x) => (
    <section key={x.key} className="zee no-print" data-anker="lage.ersatz-eilt" aria-label={tt("Ersatz jetzt entscheiden")}>
      <LinienIcon name="schild" size={20} />
      <p role="status"><b>{tt("Ersatz jetzt entscheiden")}: {x.wer}</b>{(x.ersatz || []).map((z) => <span key={z} className="zee-wer">{tt(z)}</span>)}{tt(x.satz)}</p>
      <button type="button" className="btn-prim" data-geste="ersatz-eilt-uebernehmen" onClick={() => onPlan(x.panne)}>{tt("Ansehen")}</button>
    </section>))}</>);
}
export default function ErsatzEilt() {
  const liste = useSyncExternalStore(eiltAbonnieren, eiltStand, eiltStand);
  const auf = (panne) => { import("./sofortZeigen.jsx").then((m) => m.sofortZeigen({ panne })).catch((e) => console.warn("[ersatz] Ersatzplan nicht gezeigt", e)); };
  return <ErsatzEiltBild liste={liste} onPlan={auf} />;
}
