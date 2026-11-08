// ============================================================
//  LnPlanLuecken — K3-LN-MITTEL · 30.10.2026 (Audit 12-4, 12-7).
//
//  Les Baustellen du plan pour lesquelles AUCUN Leistungsnachweis ne naît,
//  et pourquoi : un Kunde « LN mit Istzeiten » (le LN attend les Ist-Zeiten
//  et « Vorbereitung anlegen » dans le LnwTab), ou une préparation refusée.
//  Avant, seul le `console.info` de la session Disposition le savait.
//
//  Lecture seule : `planLuecken` (lib/lnwPlanEingaben.js) relit le plan avec la
//  même fassung que le planFolger, et n'écrit rien. Rien à dire : rien ne
//  s'affiche. Classes existantes (`warn-gross`, `hint`), comme le bandeau
//  voisin « Schicht(en) ohne LN in ANDEREN Wochen ».
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { planLuecken, planLueckeText } from "../../../lib/lnwPlanEingaben.js";

export default function LnPlanLuecken({ data }) {
  const weeks = data && data.weeks;
  const stammdaten = data && data.stammdaten;
  const liste = useMemo(() => planLuecken({ weeks, stammdaten }), [weeks, stammdaten]);
  if (!Array.isArray(liste) || !liste.length) return null;
  return (
    <div className="warn-gross" role="status" data-anker="ln-mgmt.plan-luecken">
      📋 {liste.length} {tt("Baustelle(n) ohne Leistungsnachweis aus dem Wochenplan")}
      <ul className="hint" style={{ marginTop: 4 }}>
        {liste.map((x) => (
          <li key={`${x.baustelle}|${x.grund}`} data-grund={x.grund}>
            {x.baustelle}{x.kunde ? ` (${x.kunde})` : ""}: {tt(planLueckeText(x.grund))}
          </li>
        ))}
      </ul>
    </div>
  );
}
