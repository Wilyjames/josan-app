// ============================================================
//  TAGESBERICHT · ThemaKarte — une tâche du jour (lot A4, 24.11.2026, SUIVI 1065n).
//
//  Le numéro et le titre de la tâche, puis les trois champs du classeur (FELDER de konstanten.js :
//  erledigt, geplant, zielbezug), chacun avec son label LIÉ, son hinweis et un compteur jusqu'à
//  TEXT_MAX (le serveur refuse au-delà). En lecture (nurLesen, la GF), aucun champ éditable :
//  le texte seul, ou un tiret.
//
//  Props : { thema:{id,titel}, nr, eintrag:{erledigt,geplant,zielbezug}|null, onAendern(feldKey, text),
//            nurLesen, fehler:{[feldKey]:text}|null, idPraefix,
//            rest:{[feldKey]:text}|null, onRest(feldKey, uebernehmen:bool), zusatz?:node }
//  `zusatz` (B · Dialog, sous la clé tagesbericht:dialog) : le fil et les gestes de la tâche, sous les champs ;
//  (E2, 25.11.2026) : « Bezug zu Ziel » et « Hindernis » SOUS la clé tagesbericht:ziele ;
//  absent (clés AUS) : la carte de la Stufe A au bit près.
//  `rest` : une saisie NON enregistrée (après un 40001 relu, ou un brouillon local plus vieux que le
//  serveur). Elle n'est jamais appliquée seule : on la montre sous son champ, avec « Übernehmen ».
//
//  A11 (24.11.2026, ordre du propriétaire : écrire confortablement, paragraphes, souligner, feutres) :
//  chaque champ est un SchreibFeld (grande zone, barre de mise en forme, « Groß schreiben ») ; la
//  valeur reste du TEXTE (syntaxe de textFormat.js). En lecture et sous « Deine nicht gespeicherte
//  Eingabe », le texte est rendu par TextAnzeige (formaté, jamais de HTML).
// ============================================================
import { useId } from "react";
import { tt } from "../../../i18n.js";
import { FELDER, TEXT_MAX } from "../konstanten.js";
import SchreibFeld from "./SchreibFeld.jsx";
import TextAnzeige from "./TextAnzeige.jsx";

/** Une saisie non enregistrée, montrée sous son champ : la reprendre d'un geste, ou l'écarter. */
export function EingabeRest({ ziel, wert, onRest, formatiert = false }) {
  return (
    <div className="tb-hinweis" data-anker={"tagesbericht.rest." + ziel}>
      <span>{tt("Deine nicht gespeicherte Eingabe")}:</span>{" "}
      {formatiert ? <TextAnzeige text={wert} /> : <span>{wert}</span>}{" "}
      <button type="button" className="tb-knopf" onClick={() => onRest && onRest(true)}>{tt("Übernehmen")}</button>{" "}
      <button type="button" className="tb-knopf" onClick={() => onRest && onRest(false)}>{tt("Verwerfen")}</button>
    </div>
  );
}

export default function ThemaKarte({ thema, nr, eintrag = null, onAendern, nurLesen = false, fehler = null, idPraefix = "", rest = null, onRest, zusatz = null }) {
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
              <TextAnzeige text={wert} role="group" aria-labelledby={feldId + "-label"} />
            </div>
          );
        }
        return (
          <div key={f.key} className="tb-feld">
            <label className="tb-feld-label" htmlFor={feldId}>{tt(f.label)}</label>
            <span id={hinweisId} className="tb-hinweis">{tt(f.hinweis)}</span>
            <SchreibFeld
              id={feldId}
              titel={tt(f.label)}
              max={TEXT_MAX}
              value={wert}
              zaehlerId={zaehlerId}
              aria-invalid={meldung ? "true" : undefined}
              aria-describedby={[hinweisId, zaehlerId, meldung ? fehlerId : ""].filter(Boolean).join(" ")}
              onChange={(text) => { if (typeof onAendern === "function") onAendern(f.key, text); }}
            />
            {meldung ? <span id={fehlerId} className="tb-fehler" role="alert">{meldung}</span> : null}
            {rest && rest[f.key] != null ? (
              <EingabeRest ziel={String(thema && thema.id) + ":" + f.key} wert={rest[f.key]} formatiert
                onRest={(nehmen) => { if (typeof onRest === "function") onRest(f.key, nehmen); }} />
            ) : null}
          </div>
        );
      })}
      {zusatz != null ? zusatz : null}
    </article>
  );
}
