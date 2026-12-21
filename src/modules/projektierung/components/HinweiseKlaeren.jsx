// ============================================================
//  PROJEKTIERUNG · LES HINWEISE, TRAITÉS SUR LA PAGE DU RÉSULTAT
//
//  Ordre du propriétaire, 17.11.2026 : « il doit pouvoir bearbeiten les
//  Hinweise ou manuellement quittieren les Hinweise… mais à la fin ce qui en
//  ressort ne doit pas être un Entwurf. »
//
//  Tant qu'un Hinweis retient le document, il est listé ICI, sous le bouton
//  de téléchargement, avec son geste :
//    · « bitte prüfen »           → une remarque (obligatoire sur une borne
//                                    officielle) et « Quittieren » ;
//    · « muss korrigiert werden » → « Korrigieren » ouvre la saisie des voies ;
//    · depuis le 17.11.2026, CHAQUE Hinweis ouvert porte le bouton qui ouvre
//      l'endroit exact où l'information se corrige (hinweisZiel.js).
//  Plus aucun ouvert : une phrase le dit, et le PDF sort complet, sans tampon
//  (ausgabeStatus.js). L'écran ne décide rien : dossier.js (`quittieren`).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { HINWEIS_ART, ZUSTAND, hinweiseVon, offenVorPruefung } from "../dossier.js";
import { hinweisBezug, hinweisText as hinweisTextAllgemein } from "../hinweisText.js";
import { DOSSIER_TEXT } from "../hinweisTextDossier.js";
import { bemerkungPflicht, fehlerSatz, gleisName, hinweisQuittieren } from "./DossierAblauf.jsx";

const hinweisText = (code) => DOSSIER_TEXT[code] || hinweisTextAllgemein(code);
const jetzt = () => new Date().toISOString();
function bezugText(h) {
  const g = h.gleis ? gleisName(h.gleis) : null;
  return hinweisBezug({ ...h, gleis: g ? `${tt(g.wort)} ${g.nr}` : h.gleis });
}

/**
 * @param {object}   p
 * @param {object}   p.dossier
 * @param {{id:string,name:string}|null} p.akteur   le compte connecté
 * @param {object}   [p.haus]
 * @param {function} [p.onDossier]   reçoit le dossier modifié ; le parent enregistre
 * @param {function} [p.onZiel]      ouvre un écran du module (« dossier » : corriger, tout voir)
 * @param {function} [p.toast]
 * @param {boolean}  [p.nurLesen]    exemple ou dossier d'un autre : on lit, on n'acquitte pas
 */
export function HinweiseKlaeren({ dossier, akteur, haus, onDossier, onZiel, zielVon = null, onHinweisZiel = null, toast, nurLesen = false }) {
  const [bemerkungen, setBemerkungen] = useState({});
  const [meldung, setMeldung] = useState(null);
  const optionen = useMemo(() => ({ haus: haus || {} }), [haus]);
  const { offen, quittiert } = useMemo(() => {
    if (!dossier || !dossier.modell) return { offen: [], quittiert: 0 };
    const alle = hinweiseVon(dossier, optionen);
    const schluessel = new Set(offenVorPruefung(dossier, optionen).map((o) => o.schluessel));
    return { offen: alle.filter((h) => schluessel.has(h.schluessel)), quittiert: alle.filter((h) => h.quittiert).length };
  }, [dossier, optionen]);
  if (!dossier || !dossier.modell) return null;
  const imEntwurf = dossier.zustand === ZUSTAND.ENTWURF;
  const kontrolliert = dossier.zustand === ZUSTAND.GEPRUEFT || dossier.zustand === ZUSTAND.EXPORTIERT;
  const darfQuittieren = imEntwurf && !nurLesen && Boolean(onDossier);

  function quittierenKlick(h) {
    const r = hinweisQuittieren(dossier, { schluessel: h.schluessel, bemerkung: bemerkungen[h.schluessel], akteur, zeit: jetzt() }, optionen);
    if (!r || r.fehler) { const satz = fehlerSatz(r && r.fehler); setMeldung({ schluessel: h.schluessel, satz }); if (toast) toast(tt(satz)); return; }
    setMeldung(null);
    setBemerkungen((alt) => { const neu = { ...alt }; delete neu[h.schluessel]; return neu; });
    onDossier(r.dossier);
  }

  if (!offen.length) {
    return (
      <div className="pj-geklaert" data-anker="projektierung-hinweise-geklaert" data-stand={kontrolliert ? "geprueft" : "vollstaendig"}>
        <span className="pj-geklaert-text">
          <b>{kontrolliert ? tt("Die Projektierung ist geprüft.") : tt("Die Planung ist abgeschlossen.")}</b>{" "}
          {kontrolliert ? tt("Das PDF gibt den geprüften Stand aus.") : tt("Alle Hinweise sind geklärt, das PDF ist vollständig.")}
          {quittiert > 0 ? <>{" "}<span className="pj-geklaert-zahl">{quittiert === 1 ? tt("1 Hinweis quittiert.") : `${quittiert} ${tt("Hinweise quittiert.")}`}</span></> : null}
        </span>
        {onZiel && <button type="button" className="pj-knopf no-print" data-anker="projektierung-hinweise-ansehen" onClick={() => onZiel("dossier")}>{tt("Hinweise ansehen")}</button>}
      </div>);
  }

  return (
    <div className="pj-klaeren" data-anker="projektierung-hinweise-klaeren" data-offen={offen.length}>
      <div className="pj-klaeren-kopf" data-anker="projektierung-naechster-schritt" data-ziel="dossier">
        <span className="pj-klaeren-titel">{offen.length === 1 ? tt("1 Hinweis ist noch zu klären.") : `${offen.length} ${tt("Hinweise sind noch zu klären.")}`}</span>
        <span className="pj-klaeren-satz">{tt("Danach ist das PDF vollständig. Bis dahin trägt es den Vermerk „Entwurf“.")}</span>
      </div>
      <ul className="pj-klaeren-liste">
        {offen.map((h, i) => {
          const sperrend = h.art === HINWEIS_ART.SPERREND;
          const pflicht = !sperrend && bemerkungPflicht(h.code);
          const bezug = bezugText(h);
          const fehler = meldung && meldung.schluessel === h.schluessel ? meldung.satz : null;
          const ziel = zielVon && onHinweisZiel ? zielVon(h) : null;
          return (
            <li key={`${h.schluessel}#${i}`} className={"pj-klaeren-zeile" + (sperrend ? " sperrend" : "")} data-anker="projektierung-hinweis-offen" data-art={h.art}>
              <div className="pj-klaeren-was">
                <span className="pj-klaeren-art">{sperrend ? tt("Zu korrigieren") : tt("Zu prüfen")}</span>
                <span className="pj-klaeren-text">{tt(hinweisText(h.code))}</span>
                {bezug ? <span className="pj-klaeren-bezug">{bezug}</span> : null}
                {fehler ? <span className="pj-klaeren-fehler" role="alert">{tt(fehler)}</span> : null}
              </div>
              <div className="pj-klaeren-geste no-print">
                {/* Le geste qui corrige : il ouvre l'endroit exact (hinweisZiel.js) ; sans lui, l'écran « Prüfen und freigeben ». */}
                {ziel && !nurLesen
                  ? <button type="button" className="pj-knopf" data-anker={`projektierung-hinweis-korrigieren-${i}`} data-ziel={ziel.reiter} onClick={() => onHinweisZiel(h)}>{tt(ziel.knopf)}</button>
                  : (sperrend || !darfQuittieren) && onZiel ? <button type="button" className="pj-knopf" data-anker={`projektierung-hinweis-korrigieren-${i}`} onClick={() => onZiel("dossier")}>{sperrend ? tt("Korrigieren") : tt("Öffnen")}</button> : null}
                {sperrend || !darfQuittieren
                  ? null
                  : <>
                    <input className="inp pj-klaeren-bemerkung" aria-label={tt("Bemerkung")} placeholder={pflicht ? tt("Bemerkung (erforderlich)") : tt("Bemerkung (freiwillig)")}
                      data-anker={`projektierung-hinweis-bemerkung-${i}`} value={bemerkungen[h.schluessel] ?? ""}
                      onChange={(e) => setBemerkungen((alt) => ({ ...alt, [h.schluessel]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === "Enter") quittierenKlick(h); }} />
                    <button type="button" className="pj-knopf stark" data-anker={`projektierung-hinweis-quittieren-${i}`} onClick={() => quittierenKlick(h)}>{tt("Quittieren")}</button>
                  </>}
              </div>
            </li>);
        })}
      </ul>
    </div>
  );
}

export default HinweiseKlaeren;
