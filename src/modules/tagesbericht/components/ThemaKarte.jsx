// ============================================================
//  TAGESBERICHT · ThemaKarte — une tâche du jour (lot A4, 24.11.2026, SUIVI 1065n).
//
//  Le numéro et le titre de la tâche, puis les trois champs du classeur (FELDER de konstanten.js :
//  erledigt, geplant, zielbezug), chacun avec son label LIÉ, son hinweis et un compteur jusqu'à
//  TEXT_MAX (le serveur refuse au-delà). En lecture (nurLesen, la GF), aucun champ éditable :
//  le texte seul, ou un tiret.
//
//  Props : { thema:{id,titel}, nr, eintrag:{erledigt,geplant,zielbezug}|null, onAendern(feldKey, text),
//            nurLesen, fehler:{[feldKey]:text}|null, idPraefix }
// ============================================================
import { useId } from "react";
import { tt } from "../../../i18n.js";
import { FELDER, TEXT_MAX } from "../konstanten.js";

export default function ThemaKarte({ thema, nr, eintrag = null, onAendern, nurLesen = false, fehler = null, idPraefix = "" }) {
  const eigen = useId();
  const basis = (idPraefix || "tb-thema-" + eigen) + "-" + String((thema && thema.id) || nr);
  const titelId = basis + "-titel";
  const werte = eintrag || {};

  return (
    <article className="tb-thema" aria-labelledby={titelId}>
      <header className="tb-thema-kopf">
        <span className="tb-thema-nr" aria-hidden="true">{nr}</span>
        <h4 id={titelId}>{thema && thema.titel}</h4>
      </header>
      {FELDER.map((f) => {
        const feldId = basis + "-" + f.key;
        const hinweisId = feldId + "-hinweis";
        const zaehlerId = feldId + "-zaehler";
        const fehlerId = feldId + "-fehler";
        const wert = werte[f.key] == null ? "" : String(werte[f.key]);
        const meldung = fehler && fehler[f.key];
        if (nurLesen) {
          return (
            <div key={f.key} className="tb-feld">
              <span className="tb-feld-label" id={feldId + "-label"}>{tt(f.label)}</span>
              <p className="tb-feld-text" aria-labelledby={feldId + "-label"}>{wert || "—"}</p>
            </div>
          );
        }
        return (
          <div key={f.key} className="tb-feld">
            <label className="tb-feld-label" htmlFor={feldId}>{tt(f.label)}</label>
            <textarea
              id={feldId}
              className="tb-feld-text"
              rows={3}
              maxLength={TEXT_MAX}
              value={wert}
              aria-invalid={meldung ? "true" : undefined}
              aria-describedby={[hinweisId, zaehlerId, meldung ? fehlerId : ""].filter(Boolean).join(" ")}
              onChange={(e) => { if (typeof onAendern === "function") onAendern(f.key, e.target.value); }}
            />
            <span id={hinweisId} className="tb-hinweis">{tt(f.hinweis)}</span>{" "}
            <span id={zaehlerId} className="tb-hinweis">{wert.length} / {TEXT_MAX}</span>
            {meldung ? <span id={fehlerId} className="tb-fehler" role="alert">{meldung}</span> : null}
          </div>
        );
      })}
    </article>
  );
}
