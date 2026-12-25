// 25.12.2026 (A6) · DER ZWILLING LÖST : was nach einem Druck kommt, wenn hier noch ein Mensch entscheidet (vertrag.js : `weiter`, `oeffnen`). Vorher stand nur der Satz da
//  (« 165 Schichten haben keinen Stundensatz »), und nichts ging auf.
//   · `weiter`  : die Sachen dahinter, jede mit ihrem eigenen Knopf (« Stundensatz eintragen » je Person) ; getan bleibt getan, mit « Rückgängig » ;
//   · `oeffnen` : ein Knopf, der genau diese Stelle öffnet, nur wenn das Profil den Schirm sieht.
import { useState } from "react";
import { tt } from "../../i18n.js";
import { ansichtenVon } from "../../lib/roles.js";

const ZUERST = 6;
async function hin(o) {
  const [{ schirmOeffnen }, { lohnSegmentMerken }, { lohnMonatWuenschen }, { zeigen }] = await Promise.all([import("../../modules/planspiel1215/host/plan1222/ablaeufe/gesten.js"), import("../../modules/lohn/lohnSegmentMerken.js"), import("../../modules/lohn/monatWunsch1223.js"), import("../../modules/zwillingNeu/kern/zeigen.js")]);
  if (o.lohnSeg) lohnSegmentMerken(o.lohnSeg); if (o.monat) lohnMonatWuenschen(o.monat); schirmOeffnen(o.view); if (o.anker) zeigen([], { stelle: o.anker });
}
const sieht = (view, drole) => { try { return (ansichtenVon(drole) || []).includes(view); } catch { return false; } };

/** @param Loesungen  die Knöpfe selbst (Loesungen.jsx hängt das hier ein ; so kein Kreis von Importen)  @param oeffne  nur für Bänke */
export default function WoWeiter({ weiter = null, oeffnen = null, drole = "", Loesungen, tueren, onNeu = null, oeffne = hin }) {
  const [alle, setAlle] = useState(false), l = weiter ? weiter.dinge : [], zeigt = alle ? l : l.slice(0, ZUERST);
  return (
    <>
      {l.length ? <ul className="loes-je" data-loesen="weiter">{zeigt.map((d) => <li key={d.id}><span>{d.name}</span><Loesungen klein ursache={weiter.ursache} dinge={[d]} tueren={tueren} onErledigt={onNeu || undefined} /></li>)}</ul> : null}
      {l.length > ZUERST ? <button type="button" className="loes-link" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${l.length})`}</button> : null}
      {oeffnen && sieht(oeffnen.view, drole) ? <div className="loes-haupt"><button type="button" className="loes-weg" data-loesen="oeffnen" onClick={(e) => { e.stopPropagation(); Promise.resolve(oeffne(oeffnen)).catch((x) => console.warn("[zwilling-loesen]", x && x.message)); }}>{tt(oeffnen.text)}</button></div> : null}
    </>
  );
}
