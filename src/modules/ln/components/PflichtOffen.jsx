// ============================================================
//  PflichtOffen — W2 · 26.10.2026 : LES PFLICHTANGABEN D'UNE PÉRIODE, ET
//  COMMENT LES LEVER. Rendu hors de `LnwVorbereitung.jsx` (cité par numéro de
//  ligne dans docs) ; la logique est dans `../pflichtHilfe.js`.
//
//  `pflicht`        les points qui bloquent L'ENVOI (pièce déposée, sinon le
//                   brouillon du plan) ;
//  `vorschauPflicht` ceux du brouillon recalculé : ce que la source a levé
//                   depuis le dépôt s'y voit, et se reprend d'un geste.
// ============================================================
import { tt } from "../../../i18n.js";
import { letzterStandInhalt } from "../../../lib/lnwStand.js";
import { offenePflicht } from "../../../lib/dokument/objekt.js";
import { PFLICHT_TEXT, pflichtGruppen, behobeneAnzahl } from "../pflichtHilfe.js";

export default function PflichtOffen({
  v, schon = null, pflicht = [], vorschauPflicht = [], planStaende = null,
  darfSchreiben = false, laeuft = false, onUebernehmen = null,
}) {
  // `pflicht` est déjà l'union (pièce déposée + plan) ; on compare ici la
  // pièce SEULE au plan, dans les deux sens.
  const abgelegt = schon ? offenePflicht(schon) : [];
  const behoben = schon ? behobeneAnzahl(abgelegt, vorschauPflicht) : 0;
  const neu = schon ? behobeneAnzahl(vorschauPflicht, abgelegt) : 0;
  if (!pflicht.length && !behoben) return null;
  const gruppen = pflichtGruppen(pflicht);
  const uebernehmen = () => onUebernehmen && onUebernehmen(letzterStandInhalt({
    entwurf: v.entwurf, zeilen: v.zeilen, dokument: schon, planStaende: planStaende || [],
  }));
  return (
    <div data-testid="lnwv-pflicht" data-anker="lnw.pflicht-offen" data-anzahl={pflicht.length}>
      <p className="lnwv-warn-zeile">
        <b>{tt(PFLICHT_TEXT.titel)} ({pflicht.length})</b>{" — "}{tt(PFLICHT_TEXT.trotzdem)}
      </p>
      <ul className="lnwv-offen">
        {gruppen.map((g) => (
          <li key={g.schluessel} data-feld={g.feld} data-anzahl={g.anzahl}>
            <b>{tt(g.label)}{g.anzahl > 1 ? ` (${g.anzahl}×)` : ""}</b>
            {g.grund && <span>{tt(g.grund)}</span>}
            <span className="lnwv-quelle" data-testid="lnwv-pflicht-anleitung">{tt(g.anleitung)}</span>
          </li>
        ))}
      </ul>
      {(behoben > 0 || neu > 0) && darfSchreiben && onUebernehmen &&
        <p className="lnwv-quelle">
          {behoben > 0 && <span>{tt(PFLICHT_TEXT.behobenHinweis)}: {behoben}</span>}
          {behoben > 0 && neu > 0 && " · "}
          {neu > 0 && <span>{tt(PFLICHT_TEXT.neuHinweis)}: {neu}</span>}{" "}
          <button className="btn-ghost" disabled={laeuft} onClick={uebernehmen}
            data-testid={"lnwv-uebernehmen-" + v.periode.von}>
            {tt(behoben > 0 ? PFLICHT_TEXT.uebernehmen : PFLICHT_TEXT.aktualisieren)}</button>
        </p>}
    </div>
  );
}
