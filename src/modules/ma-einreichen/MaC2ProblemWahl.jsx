// « Problem melden » par catégorie (carte INTERACTIONS EI-07 / FZ-05, Proprietaire D1 A).
// Aucun chemin d'écriture neuf : chaque catégorie mène au geste qui existe déjà
// (fil Disposition « problem », Panne du véhicule et Problem du logement au
// Profil, fil Materialwirtschaft, Abweichung à Heute). Composants de la palette
// (mx-sheet, mx-sh-h, mx-card / mx-row) ; libellés de la feuille team.html
// (FORMS.problem : catégories et destinataires).
import { tippe, PROBLEM_KATEGORIEN, NUR_ANSICHT_EINREICHEN } from "./ma-c2-verdrahtung.js"; import { PROBLEM_UNFALL } from "../arbeitsunfall/logic.js"; import { useC2Escape } from "./c2Tasten.js";

const X = "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z";
const WARN = "M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z";
const ZURUECK = "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z";


// T01 : mitUnfall = schalter ma:arbeitsunfall (AUS : la liste d'aujourd'hui)
export function C2ProblemWahl({ onAktion, nurLesen = false, mitUnfall = false }) { useC2Escape(onAktion);
  return (
    <div className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onAktion) onAktion({ a: "hintergrund", v: null }); }}>
      <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true" aria-label="Problem melden">
        <div className="mx-sh-h mx-c2-gefahr">
          <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheet" data-v="menu" aria-label="Zurück">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={ZURUECK} /></svg>
          </button>
          <span className="mx-tic"><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={WARN} /></svg></span>
          <span><b>Problem melden</b><small>Worum geht es?</small></span>
          <button className="mx-x" onClick={(e) => tippe(e, onAktion)} data-a="w-sheetx" aria-label="Schließen">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={X} /></svg>
          </button>
        </div>
        {nurLesen ? <p className="mx-lead" data-anker="ma-einreichen.nur-ansicht">{NUR_ANSICHT_EINREICHEN}</p> : (<>
        <div className="mx-card mx-rows">
          {(mitUnfall ? [PROBLEM_UNFALL, ...PROBLEM_KATEGORIEN] : PROBLEM_KATEGORIEN).map((c) => (
            <button key={c.k} className="mx-row" onClick={(e) => tippe(e, onAktion)} data-a="w-problem" data-v={c.k}>
              <span className="mx-ri"><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={WARN} /></svg></span>
              <span className="mx-tx"><b>{c.t}</b><small>{c.s}</small></span>
              <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          ))}
        </div>
        <p className="mx-hint2">Bei Unfall bitte zusätzlich anrufen.</p>
        </>)}
      </div>
    </div>
  );
}
