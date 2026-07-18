// ============================================================
//  StellungnahmeBanner — rappel à la PLANIFICATION d'un chantier concerné
//  par une Stellungnahme ouverte (§2.6 : « rappel bandeau à la planif »).
//  Rendu dans le Kasten (PlanEdit). null s'il n'y a rien à signaler.
// ============================================================
import { tt } from "../../../i18n.js";
import { useNotation } from "../hooks.js";
import { stellungnahmenFuerBaustelle, verursacherFuerBaustelle } from "../logic.js";

export default function StellungnahmeBanner({ baustelle, mitarbeiter = [] }) {
  const no = useNotation();
  if (no.laedt || !baustelle) return null;
  const offen = stellungnahmenFuerBaustelle(no.stellungnahmen, baustelle);
  if (!offen.length) return null;
  const namen = verursacherFuerBaustelle(no.stellungnahmen, baustelle)
    .map((id) => (mitarbeiter.find((m) => m.id === id) || {}).name)
    .filter(Boolean);
  return (
    <div className="k2-strip st-banner">
      <span className="k2-ic">⚠</span>
      <div className="st-banner-b">
        <b>{tt("Offene Stellungnahme")}: {offen[0].betreff}</b>
        {namen.length > 0 && <span className="fns"> — {tt("Verursacher")}: {namen.join(", ")}</span>}
        {offen.length > 1 && <span className="fns"> (+{offen.length - 1})</span>}
      </div>
    </div>
  );
}
