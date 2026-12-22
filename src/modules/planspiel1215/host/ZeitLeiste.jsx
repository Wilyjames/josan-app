// ============================================================
//  PLANSPIEL 1215 · ZEIT 1218 (clé planspiel:zeit_1218) — la barre du temps dans l'en-tête de la ville.
//  Le Zeitregler du Leitstand LUI-MÊME (q6/Zeitregler.jsx : ‹ semaine ›, 12 en arrière, 4 en avant, mêmes mots) et, hors
//  « Jetzt », le bandeau permanent : « Vergangenheit · KW nn » ou « Vorschau · KW nn » (icône + mot + couleur : CV:1403, R34),
//  la phrase du Leitstand (zeitraumSatz), la source et l'heure de lecture (CV:931, CV:953), « Jetzt » en un geste.
//  Monté par l'hôte (appDaten.jsx) dans la place que la ville lui donne (PL.zeitPlatz, plan/p7b-zeit.js). Clé AUS : jamais importé.
//  Le raccourci « Diese Woche » du Zeitregler n'est pas montré ici : « Jetzt » ramène au départ du Leitstand.
// ============================================================
import { Zeitregler } from "../../zwillingRegler/q6/Zeitregler.jsx";
import { ZEIT_ART } from "./zeit.js";

export const ZEIT_TEXT = Object.freeze({
  vergangenheit: ZEIT_ART.vergangenheit,
  vorschau: ZEIT_ART.vorschau,
  quelle: "Zahlen dieser Woche wie im Leitstand · alles andere nicht gelesen · nur lesen",
  jetzt: "Jetzt",
});

// rem seulement (1px pour les traits), sous .ps1215 : la ville, toujours sombre (jetons NACHT de PlanspielTor.jsx). Le bandeau flotte
// sur la carte (en-tête premium) : fond OPAQUE (la teinte d'état sur --flaeche-hoch), jamais la ville lue à travers le texte
export const ZEIT_CSS = `
.ps1215 .pl-zeit{display:flex;align-items:center;flex:0 1 auto;min-width:0;max-width:100%}
.ps1215 .pl-zeitleiste{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;min-width:0;max-width:100%}
.ps1215 .pl-zeitleiste .zqz{display:inline-flex;flex-wrap:nowrap;align-items:center;gap:.25rem;padding:.25rem;border-radius:.875rem;background:var(--flaeche-hoch);border:1px solid var(--linie);max-width:100%;min-width:0}
.ps1215 .pl-zeitleiste .zqz-pfeil{display:inline-flex;align-items:center;justify-content:center;flex:none;width:2.5rem;min-height:2.5rem;padding:0;border:0;border-radius:.625rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-xl);font-weight:700;line-height:1;cursor:pointer}
.ps1215 .pl-zeitleiste .zqz-pfeil:hover:not(:disabled){background:var(--akzent-weich);color:var(--akzent)}
.ps1215 .pl-zeitleiste .zqz-pfeil:disabled{opacity:.4;cursor:default}
.ps1215 .pl-zeitleiste .zqz-pfeil:focus-visible,.ps1215 .pl-zeit-jetzt:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
.ps1215 .pl-zeitleiste .zqz-woche{display:flex;flex-direction:column;align-items:center;min-width:0;padding:0 .5rem;text-align:center}
.ps1215 .pl-zeitleiste .zqz-woche b{font-size:var(--fs-md);font-weight:750;color:var(--tinte);font-variant-numeric:tabular-nums;white-space:nowrap}
.ps1215 .pl-zeitleiste .zqz-woche small{font-size:var(--fs-xs);line-height:1.3;color:var(--tx-muted);white-space:nowrap}
.ps1215 .pl-zeitleiste .zqz-heute{display:none}
.ps1215 .pl-zeitband{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;flex:1 1 24rem;gap:.25rem .75rem;padding:.5rem .5rem .5rem .875rem;border-radius:.875rem;border:1px solid var(--st-warn);background:linear-gradient(var(--st-warn-fl),var(--st-warn-fl)),var(--flaeche-hoch);box-shadow:0 .5rem 1.5rem rgba(2,6,10,.45);color:var(--tx-body);min-width:0;max-width:44rem}
.ps1215 .pl-zeitband[data-art="vorschau"]{border-color:var(--st-info);background:linear-gradient(var(--st-info-fl),var(--st-info-fl)),var(--flaeche-hoch)}
.ps1215 .pl-zeitband-k{display:flex;flex-wrap:wrap;align-items:baseline;gap:.125rem .625rem;min-width:0}
.ps1215 .pl-zeitband-t{display:inline-flex;align-items:center;gap:.375rem;font-size:var(--fs-md);font-weight:800;color:var(--tinte);white-space:nowrap}
.ps1215 .pl-zeitband-t i{font-style:normal;color:var(--st-warn)}
.ps1215 .pl-zeitband[data-art="vorschau"] .pl-zeitband-t i{color:var(--st-info)}
.ps1215 .pl-zeitband-s{font-size:var(--fs-md);line-height:1.35;min-width:0}
.ps1215 .pl-zeitband-q{grid-column:1/-1;font-size:var(--fs-xs);line-height:1.35;color:var(--tx-muted)}
.ps1215 .pl-zeit-jetzt{display:inline-flex;align-items:center;justify-content:center;min-height:2.25rem;padding:0 .875rem;border-radius:999rem;border:1px solid var(--akzent);background:var(--akzent);color:var(--akzent-tinte);font:inherit;font-size:var(--fs-md);font-weight:800;cursor:pointer}
.ps1215 .pl-zeit-jetzt:hover{filter:brightness(1.08)}
@media (pointer:coarse){.ps1215 .pl-zeitleiste .zqz-pfeil{width:2.75rem;min-height:2.75rem}.ps1215 .pl-zeit-jetzt{min-height:2.75rem}}
@media (max-width:47.5rem){.ps1215 .pl-zeit{flex-basis:100%;order:5}.ps1215 .pl-zeitleiste,.ps1215 .pl-zeitleiste .zqz,.ps1215 .pl-zeitband{width:100%;max-width:none}.ps1215 .pl-zeitleiste .zqz-woche{flex:1}}
.ps1215 .pl-zeit-tempo{display:inline-flex;align-items:center;min-height:2.5rem;padding:0 .875rem;border-radius:.875rem;border:1px solid var(--linie);background:var(--flaeche-hoch);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:700;white-space:nowrap;cursor:pointer}
.ps1215 .pl-zeit-tempo:hover{border-color:var(--akzent)}
.ps1215 .pl-zeit-tempo:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
@media (pointer:coarse){.ps1215 .pl-zeit-tempo{min-height:2.75rem}}@media (max-width:47.5rem){.ps1215 .mit-tempo.mit-tempo.mit-tempo.mit-tempo .zqz{width:auto;flex:1 1 auto}.ps1215 .mit-tempo.mit-tempo.mit-tempo.mit-tempo .zqz-woche{padding:0}.ps1215 [data-plan1222] .mit-tempo.mit-tempo.mit-tempo.mit-tempo .zqz{flex-basis:0}.ps1215 [data-plan1222] .mit-tempo.mit-tempo.mit-tempo.mit-tempo .zqz-woche{flex-direction:column!important;flex-wrap:nowrap!important;align-items:center!important}.ps1215 .pl-zeit-tempo{min-height:2.875rem;padding:0 .625rem}.ps1215 .pl-zeit-tempo span{display:none}}
`;

/** La barre : le curseur, puis, hors « Jetzt », le bandeau. `stand` : l'heure de lecture du Leitstand (« 18.12. 21:40 ») ou null. */
export function ZeitLeiste({ lage, heute, setzen, stand = null, tempo = null }) {
  if (!lage || typeof setzen !== "function") return null;
  const t = ZEIT_TEXT[lage.art];
  return (
    <div className={typeof tempo === "function" ? "pl-zeitleiste mit-tempo" : "pl-zeitleiste"} data-zeit={lage.art}>
      <Zeitregler wert={lage.wert} heute={heute} zu={lage.zu} setzen={setzen} />
      {typeof tempo === "function" ? <button type="button" className="pl-zeit-tempo" data-geste="zeit-tempo" aria-label="Zeit und Tempo" onClick={tempo}><span>Zeit und&nbsp;</span>Tempo</button> : null}
      {lage.jetzt || !t ? null : (
        <div className="pl-zeitband" role="status" aria-live="polite" data-art={lage.art}>
          <span className="pl-zeitband-k">
            <span className="pl-zeitband-t"><i aria-hidden="true">{t.zeichen}</i><b>{`${t.wort} · ${lage.kw}`}</b></span>
            {lage.satz ? <span className="pl-zeitband-s">{lage.satz}</span> : null}
          </span>
          <button type="button" className="pl-zeit-jetzt" data-geste="zeit-jetzt" onClick={() => setzen(lage.start)}>{ZEIT_TEXT.jetzt}</button>
          <small className="pl-zeitband-q">{`${ZEIT_TEXT.quelle} · ${stand ? `Stand ${stand}` : "Stand nicht gelesen"}`}</small>
        </div>
      )}
    </div>
  );
}
