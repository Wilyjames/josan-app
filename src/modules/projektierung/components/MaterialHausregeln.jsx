// ============================================================
//  PROJEKTIERUNG · LES RÈGLES DE LA MAISON POUR LE MATÉRIEL
//
//  Concept d'optimisation, Baustein 3 (« Go » du propriétaire, 17.11.2026) :
//  plus de « Angabe fehlt » dans le Material. Ce que le Sicherungsplan ne
//  chiffre pas et qu'aucune source publique ne fixe — les pièces que porte un
//  poste, la réserve, le matériel laissé en place entre deux Schichten — se
//  règle ICI une fois, pour toutes les Projektierungen. Chaque dossier garde
//  la main : une saisie sur le dossier passe devant la règle de la maison.
//
//  L'écran ne range rien lui-même : `onSpeichern(bedarf)` reçoit le champ
//  `bedarf` des réglages de la maison (bedarf.js `bedarfHausWerte` en garde
//  les bornes, repository.js les revérifie). Monté seulement quand la clé
//  `projektierung:material_hausregeln` est allumée.
// ============================================================
import { wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js";
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { BEDARF_FELD, BEDARF_PARAMETER, POSTEN_AUSRUESTUNG, WARNGEBER_ZUBEHOER, bedarfHausWerte, bedarfWertFehler } from "../bedarf.js";
import { POSITION_WORT } from "../hinweisTextBedarf.js";
import { JaNein, ZahlFeld } from "./felder.jsx";

const JA_NEIN = ["ja", "nein"];
const gleich = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});
const grenzen = (feld) => { const p = BEDARF_PARAMETER[feld]; return `${p.min} – ${p.max}`; };

/**
 * @param {object} p
 * @param {object} p.haus          les réglages de la maison (`haus.bedarf`)
 * @param {boolean} p.darfAendern
 * @param {(bedarf:object|undefined)=>Promise<boolean>} p.onSpeichern
 * @param {Function} [p.toast]
 */
export function MaterialHausregeln({ haus, darfAendern, onSpeichern, toast }) {
  const gespeichert = useMemo(() => { const r = bedarfHausWerte(haus && haus[BEDARF_FELD]); return (!r.fehler && r.rein) || {}; }, [haus]);
  const [entwurf, setEntwurf] = useState(null);
  const [speichert, setSpeichert] = useState(false);
  const stand = entwurf || gespeichert;
  const geaendert = !gleich(stand, gespeichert);
  const gesperrt = !darfAendern || !onSpeichern || speichert;

  /** Rend `false` quand la valeur sort des bornes : le champ reprend celle d'avant (felder.jsx). */
  const setze = (feld, pfad) => (wert) => {
    if (wert != null && feld !== "bleibtLiegen" && bedarfWertFehler(feld, wert)) return false;
    const neu = { ...stand };
    if (pfad.length === 1) { if (wert == null) delete neu[pfad[0]]; else neu[pfad[0]] = wert; }
    else {
      const teil = { ...(stand[pfad[0]] || {}) };
      if (wert == null) delete teil[pfad[1]]; else teil[pfad[1]] = wert;
      if (Object.keys(teil).length) neu[pfad[0]] = teil; else delete neu[pfad[0]];
    }
    setEntwurf(neu);
    return true;
  };
  async function speichern() {
    if (gesperrt || !geaendert) return;
    setSpeichert(true);
    try {
      const r = await onSpeichern(Object.keys(stand).length ? stand : undefined);
      if (r === false) { if (toast) toast(tt("Die Vorgaben wurden nicht gespeichert.")); } else { setEntwurf(null); if (toast) toast(tt(wortOderWartet("Die Vorgaben des Hauses für das Material sind gespeichert.", "state:projektierung_regelwerk"))); }
    } finally { setSpeichert(false); }
  }
  const warum = !darfAendern ? "Dieses Profil darf die Rechenregeln des Hauses nicht ändern." : speichert ? "Die Vorgaben werden gerade gespeichert." : !geaendert ? "Es gibt keine Änderung zu speichern." : "";
  const je = stand.jePosten || {};
  const jeW = stand.jeWarngeber || {};
  const offen = POSTEN_AUSRUESTUNG.filter((k) => je[k] == null).length + WARNGEBER_ZUBEHOER.filter((k) => jeW[k] == null).length;

  return (
    <section className="sec" data-anker="projektierung-material-hausregeln" data-offen={offen}>
      <div className="sec-h"><span className="sec-n">📦</span><span className="sec-t">{tt("MATERIAL: VORGABEN DES HAUSES")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Was der Sicherungsplan nicht beziffert und keine öffentliche Quelle festlegt, wird hier einmal für alle Projektierungen festgelegt: die Ausrüstung je Posten, das Zubehör je Warngeber (0 = wird nicht mitgeführt), die Reserve und ob das Material zwischen den Schichten liegen bleibt. Danach rechnet jede Projektierung die Mengen selbst. Eine Eingabe im einzelnen Dossier geht der Vorgabe des Hauses vor.")}</div>
        <div className="fgrid">
          {POSTEN_AUSRUESTUNG.map((k) => (
            <label key={k}>{tt(POSITION_WORT[k])}{" "}{tt("je Posten")} [{tt("Stück")}]
              <ZahlFeld anker={`projektierung-material-haus-posten-${k}`} wert={je[k]} platzhalter={grenzen("jePosten")} gesperrt={gesperrt} onWert={setze("jePosten", ["jePosten", k])} /></label>))}
          {WARNGEBER_ZUBEHOER.map((k) => (
            <label key={k}>{tt(POSITION_WORT[k])}{" "}{tt("je Warngeber")} [{tt("Stück")}]
              <ZahlFeld anker={`projektierung-material-haus-warngeber-${k}`} wert={jeW[k]} platzhalter={grenzen("jeWarngeber")} gesperrt={gesperrt} onWert={setze("jeWarngeber", ["jeWarngeber", k])} /></label>))}
          <label>{tt("Reserve [%]")}
            <ZahlFeld anker="projektierung-material-haus-reserve-prozent" wert={stand.reserveProzent} platzhalter={BEDARF_PARAMETER.reserveProzent.wert} gesperrt={gesperrt} onWert={setze("reserveProzent", ["reserveProzent"])} /></label>
          <label>{tt("Reserve je Position [Stück]")}
            <ZahlFeld anker="projektierung-material-haus-reserve-stueck" wert={stand.reserveStueck} platzhalter={BEDARF_PARAMETER.reserveStueck.wert} gesperrt={gesperrt} onWert={setze("reserveStueck", ["reserveStueck"])} /></label>
          <label>{tt("Material bleibt zwischen den Schichten liegen")}
            <JaNein anker="projektierung-material-haus-bleibt" wert={stand.bleibtLiegen} gesperrt={gesperrt} worte={JA_NEIN.map((w) => tt(w))} onWert={setze("bleibtLiegen", ["bleibtLiegen"])} /></label>
        </div>
        <div className="fns" data-anker="projektierung-material-haus-stand">{offen === 0
          ? tt("Ausrüstung je Posten und Zubehör je Warngeber sind vollständig festgelegt: Keine Projektierung meldet dafür mehr „Angabe fehlt“.")
          : `${offen} ${tt(offen === 1 ? "Vorgabe ist noch offen: Bis dahin trägt sie jeder Planer im Dossier ein." : "Vorgaben sind noch offen: Bis dahin trägt sie jeder Planer im Dossier ein.")}`}</div>
        <div className="no-print">
          <button type="button" className="btn-prim" data-anker="projektierung-material-haus-speichern" disabled={gesperrt || !geaendert} title={warum ? tt(warum) : ""} onClick={speichern}>{tt("Vorgaben speichern")}</button>
          {geaendert && !speichert ? <>{" "}<button type="button" className="btn-ghost" data-anker="projektierung-material-haus-verwerfen" onClick={() => setEntwurf(null)}>{tt("Änderung verwerfen")}</button></> : null}
        </div>
        {!darfAendern && <div className="fns">{tt("Nur mit Schreibrecht für die Rechenregeln des Hauses änderbar.")}</div>}
      </div>
    </section>
  );
}

export default MaterialHausregeln;
