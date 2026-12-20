// V2 · K-EXPERTE (compte 3, 19.12.2026) — le volet « Wie gerechnet » sous un verdict réel (concept §10.7 l. 822). Repliable, fermé à
// l'ouverture ; rendu seulement par EchtAnsicht.jsx quand concept:v2_experte_1219 ET concept:v2_echte_daten_1217 sont AN.
// Aucun nom, aucun id, aucun montant ; « Std. », dates TT.MM.JJJJ ; aucun nouveau CSS (classes v2e existantes).
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { expertenSicht } from "./modell.js";

export function Experte({ l, engagementId, zeiten = {}, jetzt = null, L = null, funktion, offen = false }) {
  const s = useMemo(() => expertenSicht(l, engagementId, { zeiten, jetzt, L, funktion }), [l, engagementId, zeiten, jetzt, L, funktion]);
  if (!s.gelesen) return <p className="v2e-leise" data-v2-experte="">{tt(s.text)}</p>;
  return (
    <details data-v2-experte="" {...(offen ? { open: true } : {})}>
      <summary>{tt(s.titel)}</summary>
      <div className="v2e-stapel">
        {s.teile.map((t) => (
          <div key={t.titel} className="v2e-block" data-teil={t.titel}>
            <b>{tt(t.titel)}</b>
            <ul>{t.zeilen.map((z, i) => <li key={i}>{tt(z)}</li>)}</ul>
          </div>
        ))}
      </div>
    </details>
  );
}
