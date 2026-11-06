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
import { quittiertePflicht } from "../../../lib/dokument/quittung.js";
import { frage } from "../../../lib/frage.js";
import { berlinDatum } from "../../../lib/dates.js";
import { PFLICHT_TEXT, pflichtGruppen, behobeneAnzahl } from "../pflichtHilfe.js";

export default function PflichtOffen({
  v, schon = null, pflicht = [], vorschauPflicht = [], planStaende = null,
  darfSchreiben = false, laeuft = false, onUebernehmen = null,
  // W2 · quittance : (auftrag {feld,label,motiv|grund}, zurueck) → geste de l'hôte ; `null` sans droit.
  onQuittieren = null,
}) {
  // `pflicht` est déjà l'union (pièce déposée + plan) ; on compare ici la
  // pièce SEULE au plan, dans les deux sens.
  const abgelegt = schon ? offenePflicht(schon) : [];
  const behoben = schon ? behobeneAnzahl(abgelegt, vorschauPflicht) : 0;
  const neu = schon ? behobeneAnzahl(vorschauPflicht, abgelegt) : 0;
  const quittiert = schon ? pflichtGruppen(quittiertePflicht(schon)) : [];
  if (!pflicht.length && !behoben && !quittiert.length) return null;
  const gruppen = pflichtGruppen(pflicht);
  // On ne quittance que ce que la pièce DÉPOSÉE porte : un point que seul le
  // plan connaît s'y range d'abord (« Vorbereitung aktualisieren »).
  const imDokument = new Set(abgelegt.map((o) => `${o.feld}\u0000${o.label}`));
  const quittieren = async (g) => {
    const a = await frage({
      titel: tt(PFLICHT_TEXT.quittierenTitel), text: `${tt(g.label)} — ${tt(PFLICHT_TEXT.quittierenText)}`,
      eingabe: { label: tt(PFLICHT_TEXT.begruendung), pflicht: true, mehrzeilig: true },
      okLabel: tt(PFLICHT_TEXT.quittieren), gefahr: false,
    });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    onQuittieren({ feld: g.feld, label: g.label, motiv: a.text.trim() }, false);
  };
  const zuruecknehmen = async (g) => {
    const a = await frage({
      titel: tt(PFLICHT_TEXT.zuruecknehmenTitel), text: `${tt(g.label)} — ${tt(PFLICHT_TEXT.zuruecknehmenText)}`,
      eingabe: { label: tt("Begründung"), pflicht: false },
      okLabel: tt(PFLICHT_TEXT.zuruecknehmen), gefahr: false,
    });
    if (!a || !a.ok) return;
    onQuittieren({ feld: g.feld, label: g.label, grund: String(a.text || "").trim() }, true);
  };
  const uebernehmen = () => onUebernehmen && onUebernehmen(letzterStandInhalt({
    entwurf: v.entwurf, zeilen: v.zeilen, dokument: schon, planStaende: planStaende || [],
  }));
  return (
    <div className="rf-lnw-pflicht-offen" data-testid="lnwv-pflicht" data-anker="lnw.pflicht-offen" data-anzahl={pflicht.length}>
      {pflicht.length > 0 && <p className="lnwv-warn-zeile">
        <b>{tt(PFLICHT_TEXT.titel)} ({pflicht.length})</b>{" — "}{tt(PFLICHT_TEXT.trotzdem)}
      </p>}
      <ul className="lnwv-offen">
        {gruppen.map((g) => (
          <li key={g.schluessel} data-feld={g.feld} data-anzahl={g.anzahl}>
            <b>{tt(g.label)}{g.anzahl > 1 ? ` (${g.anzahl}×)` : ""}</b>
            {g.grund && <span>{tt(g.grund)}</span>}
            <span className="lnwv-quelle" data-testid="lnwv-pflicht-anleitung">{tt(g.anleitung)}</span>
            {onQuittieren && imDokument.has(`${g.feld}\u0000${g.label}`) &&
              <span><button className="btn-ghost" disabled={laeuft} onClick={() => quittieren(g)}
                data-testid="lnwv-quittieren">{tt(PFLICHT_TEXT.quittieren)}</button></span>}
          </li>
        ))}
      </ul>
      {quittiert.length > 0 &&
        <div data-testid="lnwv-quittiert" data-anker="lnw.pflicht-quittiert">
          <p className="lnwv-quelle"><b>{tt(PFLICHT_TEXT.quittiertListe)} ({quittiert.length})</b></p>
          <ul className="lnwv-offen pflicht-ok">
            {quittiert.map((g) => {
              const q = (quittiertePflicht(schon).find((z) => z.feld === g.feld && z.label === g.label) || {}).quittung || {};
              return (
                <li key={"q|" + g.schluessel} data-feld={g.feld}>
                  <b>✓ {tt(g.label)}{g.anzahl > 1 ? ` (${g.anzahl}×)` : ""}</b>
                  <span>{tt(PFLICHT_TEXT.quittiertVon)} {q.von || "—"}{q.am ? `, ${berlinDatum(q.am)}` : ""} — {tt("Begründung")}: {q.motiv}</span>
                  <span className="lnwv-quelle" data-testid="lnwv-quelle-noch">{tt(PFLICHT_TEXT.quelleNoch)}: {tt(g.anleitung.replace(/^So beheben Sie das: /, ""))}</span>
                  {onQuittieren &&
                    <span><button className="btn-ghost" disabled={laeuft} onClick={() => zuruecknehmen(g)}
                      data-testid="lnwv-quittung-zurueck">{tt(PFLICHT_TEXT.zuruecknehmen)}</button></span>}
                </li>
              );
            })}
          </ul>
        </div>}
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
