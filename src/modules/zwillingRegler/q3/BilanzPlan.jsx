// ============================================================
//  Z1 · Q3 · ligne 138 / O6 (13.12.2026, clé zwilling:q3_konzept_1213 ; AUS : aucun nœud, aucune lecture) — pour la carte
//  « Gerettete Stunden » (r36/BilanzStunden.jsx) : les Schichten du plan, lues une fois par séance par la même lecture que
//  le reste du concept (conceptReste/laden.js · conceptPlanLesen : Wochenplan −2 à +4 semaines, state:ln, Durchführung),
//  et la ligne qui dit d'où viennent les heures. Rien n'est écrit.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { planHerkunftText } from "./bilanzPlan.js";

async function echtLesen() {
  const { conceptPlanLesen } = await import("../conceptReste/laden.js");
  const d = await conceptPlanLesen();
  return d && Array.isArray(d.schichten) ? d.schichten : null;
}
let LESER = echtLesen;
let LESUNG = null;
/** Bancs et scènes : un lecteur sans réseau. Remet le cache à zéro. */
export function bilanzPlanLeserSetzen(fn) { LESER = typeof fn === "function" ? fn : echtLesen; LESUNG = null; }
function lesen() {
  if (!LESUNG) LESUNG = Promise.resolve().then(() => LESER()).then((s) => (Array.isArray(s) ? s : null)).catch(() => null);
  return LESUNG;
}

/** `an` faux : undefined, rien n'est lu. Sinon undefined pendant la lecture, puis la liste ou null (non lue). */
export function usePlanSchichten(an) {
  const [s, setS] = useState(undefined);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    lesen().then((x) => { if (lebt) setS(x); });
    return () => { lebt = false; };
  }, [an]);
  return an ? s : undefined;
}

const CSS = ".q3-bzp{margin:6px 0 0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}";

/** La ligne « Gemessen: … » sous la Bilanz. */
export function BilanzPlanZeile({ g }) {
  const t = planHerkunftText(g);
  if (!t) return null;
  return <><style>{CSS}</style><p className="q3-bzp" data-anker="zwilling.q3.bilanz-plan">{tt(t)}</p></>;
}
