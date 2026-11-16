// ============================================================
//  StellungnahmeBanner — rappel à la PLANIFICATION d'un chantier concerné
//  par une Stellungnahme ouverte (§2.6 : « rappel bandeau à la planif »).
//  Rendu dans le Kasten (PlanEdit). null s'il n'y a rien à signaler.
// ============================================================
import { tt } from "../../../i18n.js";
import { useNotation } from "../hooks.js";
import { stellungnahmenFuerBaustelle, schuldStand } from "../logic.js";

export default function StellungnahmeBanner({ baustelle, mitarbeiter = [] }) {
  const no = useNotation();
  if (no.laedt || !baustelle) return null;
  const offen = stellungnahmenFuerBaustelle(no.stellungnahmen, baustelle);
  if (!offen.length) return null;
  // Nommé ≠ fautif : le bandeau distingue ce qui est établi de ce qui reste
  // à trancher, au lieu de désigner tout le monde comme « Verursacher ».
  const genannt = [], zuKlaeren = [];
  for (const s of offen)
    for (const maId of s.verursacher || []) {
      const name = (mitarbeiter.find((m) => m.id === maId) || {}).name;
      if (!name) continue;
      const stand = schuldStand(s, maId, no.bewertungEreignisse);
      if (stand.status === "verschuldet") genannt.push(name);
      else if (stand.status === "offen") zuKlaeren.push(name);
    }
  return (
    <div data-anker="einsatzleiter-plan-stellungnahme-banner" className="k2-strip st-banner">
      <span className="k2-ic">⚠</span>
      <div className="st-banner-b">
        <b>{tt("Offene Stellungnahme")}: {offen[0].betreff}</b>
        {genannt.length > 0 && <span className="fns"> — {tt("Verschulden festgestellt")}: {[...new Set(genannt)].join(", ")}</span>}
        {zuKlaeren.length > 0 && <span className="fns"> — {tt("Schuldfrage offen")}: {[...new Set(zuKlaeren)].join(", ")}</span>}
        {offen.length > 1 && <span className="fns"> (+{offen.length - 1})</span>}
      </div>
    </div>
  );
}
