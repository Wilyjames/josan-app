// ============================================================
//  V2 · §4.2 [T11] (clé concept:v2_parcours_1222) — L'ORIGINE DU DIAGNOSTIC au Leitstand.
//  Concept : « Conserver l'origine du diagnostic quand l'utilisateur ouvre puis referme un maillon. »
//  Avant : refermer un maillon, en ouvrir un autre ou changer de période effaçait d'où l'on venait. Ici : le dernier maillon
//  regardé, avec sa période, et un bouton pour y revenir. État d'écran seulement, rien n'est écrit.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { spurMit, herkunftZiel } from "./herkunft1222.js";
import { std } from "../premium/zahlen.js";

export default function GliedHerkunft({ offen, setOffen, zeitraum, setZeitraum, glieder, zeitraumName }) {
  const [spur, setSpur] = useState([]);
  const neu = spurMit(spur, offen, zeitraum);
  if (neu !== spur) setSpur(neu);
  const z = herkunftZiel(neu, offen);
  const g = z && glieder.find((x) => x.nr === z.nr);
  if (!g) return null;
  const hier = z.zeitraum === zeitraum;
  return (
    <p className="zp-leise" data-anker="zwilling.leitstand.herkunft" data-glied={g.key} data-zeitraum={z.zeitraum}>
      {tt("Diagnose von")}: {g.nr}. {tt(g.label)} · {tt(zeitraumName(z.zeitraum))}{hier && g.gemessen && g.nr > 1 && g.verlust ? ` · − ${std(g.verlust)}` : ""}{" "}
      <button type="button" className="linkbtn" data-geste="herkunft-oeffnen" onClick={() => { if (!hier) setZeitraum(z.zeitraum); setOffen(z.nr); }}>{tt("Wieder öffnen")}</button>
    </p>
  );
}
