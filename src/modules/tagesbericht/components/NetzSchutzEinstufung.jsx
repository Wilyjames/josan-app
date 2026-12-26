// ============================================================
//  TAGESBERICHT · NETZ — « EINSTUFUNG » (M9, 02.12, lot netz-schutz-erweitert, décision M3 ; clé client netz:schutz_liste_1202 ;
//  serveur netz_schutz_einstufung / netz_schutz_einstufen, 20261202000480). Un bloc REPLIÉ sous la « Steuerung des Netzes »,
//  à côté de « Automatisch ohne Schutz ». Règle : le niveau 3 ne s'obtient QUE par un classement explicite « frei » ; un
//  élément non classé reste à 1 (« neu — noch nicht eingestuft »). Ce bloc liste les éléments NON CLASSÉS (sans ligne, ou
//  ligne périmée : le modèle a changé depuis le classement), chacun avec un choix de catégorie, PUIS les éléments classés
//  « frei » (relecture M3 : pour les descendre vers un garde-fou, sans confirmation). MONTER vers « frei » passe par une
//  confirmation écrite (il tourne ensuite en automatique).
//  Écriture : UN appel versionné par élément (version lue, PT409 si changée), tracé au serveur ; Leitung seule
//  (42501 sinon), 55000 si la clé serveur est AUS. Lu à l'ouverture seulement. Classes du module (aucune CSS neuve) ;
//  ids longs coupables (<wbr>) : rien ne déborde à 320 px. Aucun nom de personne : titres des modèles et ids.
// ============================================================
import { useCallback, useEffect, useId, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native (<select>)
import { einstufungRepository } from "../netzVorschlaege.js";
import { steuerungFehler, SCHUTZ_TEXT } from "../netzSteuerung.js";
import { umbrechbar, schutzListeTitel } from "./NetzSchutzListe.jsx"; import { tiefZu } from "../../../lib/planspielRecht1223.js";

/** Les catégories, dans l'ordre du serveur (la plus stricte d'abord), « frei » en dernier. */
export const EINSTUFUNG_KATEGORIEN = Object.freeze([
  { wert: "paie", text: "Lohn (Stufe 0)" }, { wert: "plan", text: "Plan" }, { wert: "person", text: "Person" },
  { wert: "signatur", text: "Unterschrift" }, { wert: "kunde", text: "Kunde" }, { wert: "geld", text: "Geld" },
  { wert: "unumkehrbar", text: "nicht umkehrbar" }, { wert: "frei", text: "frei (automatisch)" }]);
export const EINSTUFUNG_TEXT = Object.freeze({
  hinweis: "Nur ausdrücklich als „frei“ eingestufte Elemente dürfen automatisch laufen (Stufe 3). Nicht eingestufte Elemente bleiben auf Stufe 1: „neu — noch nicht eingestuft“.",
  neu: "neu — noch nicht eingestuft",
  aus: "Die Einstufung ist am Server ausgeschaltet: Speichern wird abgelehnt.",
  leer: "Alle Elemente sind eingestuft.",
  frei_frage: "„frei“ heißt: Dieses Element läuft danach automatisch (Stufe 3), ohne Vorschlag und ohne Rückfrage. Wirklich als „frei“ einstufen?",
  frei_ja: "Ja, als „frei“ einstufen",
  abbrechen: "Abbrechen",
  speichern: "Einstufen",
  gespeichert: "Eingestuft",
  bleibt: "bleibt geschützt (Wortliste oder Ablauf)",
  frei: "eingestuft: frei (automatisch)",
  veraltet: "Modell geändert seit der Einstufung",
  schutz_jetzt: "Schutz jetzt",
  geaendert: "Die Einstufung wurde inzwischen geändert — bitte neu laden.",
  nicht: "Die Einstufung konnte nicht gespeichert werden.",
  gelesen_nicht: "Die Einstufung konnte nicht geladen werden.",
});
const ART_TEXT = Object.freeze({ ablauf: "Ablauf", schritt: "Schritt", signal: "Signal" });
const kategorieText = (k) => (EINSTUFUNG_KATEGORIEN.find((x) => x.wert === k) || { text: k }).text;
/** Le texte d'une erreur d'écriture. */
export function einstufungFehler(r) {
  if (r && r.code === "PT409") return EINSTUFUNG_TEXT.geaendert;
  if (r && r.code === "22023" && /Bestätigung/.test(String(r.fehler || ""))) return EINSTUFUNG_TEXT.frei_frage;
  return steuerungFehler(r).text || EINSTUFUNG_TEXT.nicht;
}

/** @param {{ modelle?: object[], repo?: object, startOffen?: boolean, start?: object | null, startWahl?: object | null, startFrage?: string | null }} props
 *  startWahl / startFrage : bancs seulement (la scène du navigateur montre une question ouverte). */
export default function NetzSchutzEinstufung({ modelle = [], repo = einstufungRepository, startOffen = false, start = null, startWahl = null, startFrage = null, oeffnen = 0 } = {}) {   // M9 (02.12) netz-cockpit-1202 r2 (L5) : + oeffnen (hier : sans)
  const id = `${useId()}-einstufung`;
  const [offen, setOffen] = useState(() => startOffen === true);
  const [daten, setDaten] = useState(() => start || null);
  const [fehler, setFehler] = useState(null);
  const [wahl, setWahl] = useState(() => ({ ...(startWahl || {}) }));   // schlüssel → catégorie choisie
  const [frage, setFrage] = useState(() => startFrage || null);         // schlüssel en attente de la confirmation « frei »
  const [laeuft, setLaeuft] = useState(null);           // schlüssel en cours d'écriture
  const [ergebnis, setErgebnis] = useState(() => ({})); // schlüssel → { text, fehler }
  const laden = useCallback(async () => {
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: EINSTUFUNG_TEXT.gelesen_nicht, code: null }; }
    if (istFehler(r)) { setFehler(tt(steuerungFehler(r).text)); return; }
    setFehler(null); setDaten(r);
  }, [repo]); useTabellenRuf(/^netz_schutz_klassen$/, laden, !!daten);
  // M9 (02.12) netz-cockpit-1202 r2 (L5) : « Alles prüfen » rouvre, sans remontage — état ajusté au rendu (hier : sans)
  const [oeffnenAlt, setOeffnenAlt] = useState(oeffnen);
  if (oeffnen !== oeffnenAlt) { setOeffnenAlt(oeffnen); if (oeffnen) setOffen(true); }
  useEffect(() => {
    if (!offen || daten !== null || fehler) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [offen, daten, fehler, laden]);
  const schreiben = useCallback(async (z, kategorie, bestaetigt) => {
    const k = `${z.art}:${z.element}`;
    setFrage(null); setLaeuft(k);
    let r;
    try { r = await repo.einstufen({ art: z.art, element: z.element, kategorie, version: z.version || 0, bestaetigt: bestaetigt === true }); }
    catch { r = { fehler: EINSTUFUNG_TEXT.nicht, code: null }; }
    setLaeuft(null);
    if (istFehler(r)) { setErgebnis((e) => ({ ...e, [k]: { fehler: tt(einstufungFehler(r)) } })); return; }
    const text = `${tt(EINSTUFUNG_TEXT.gespeichert)}: ${tt(kategorieText(r.kategorie))}${r.kategorie === "frei" && r.schutz_jetzt ? ` · ${tt(EINSTUFUNG_TEXT.bleibt)}` : ""}`;
    setErgebnis((e) => ({ ...e, [k]: { text } }));
  }, [repo]);
  const liste = daten && Array.isArray(daten.offen) ? daten.offen : [];
  const offenZahl = liste.filter((z) => z.kategorie !== "frei" && !(ergebnis[`${z.art}:${z.element}`] || {}).text).length;
  const freiZahl = liste.filter((z) => z.kategorie === "frei").length;
  return (
    <div data-anker="tagesbericht.netz.steuerung.einstufung">
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf" aria-expanded={offen} aria-controls={id} onClick={() => setOffen((o) => !o)}>
          {tt("Einstufung")}{daten ? ` (${offenZahl} ${tt("offen")}${freiZahl ? ` · ${freiZahl} ${tt("frei")}` : ""})` : ""}
        </button>
      </div>
      {offen ? (
        <div id={id}>
          <p className="tb-hinweis">{tt(tiefZu() || EINSTUFUNG_TEXT.hinweis)}</p>
          <div aria-live="polite" aria-atomic="true">{fehler ? <p className="tb-fehler">{fehler}</p> : null}</div>
          {fehler ? <button type="button" className="tb-knopf" onClick={() => { setFehler(null); laden(); }}>{tt("Erneut laden")}</button> : null}
          {!daten && !fehler ? <p className="tb-hinweis">{tt("Liste wird geladen …")}</p> : null}
          {daten && daten.an === false ? <p className="tb-hinweis">{tt(EINSTUFUNG_TEXT.aus)}</p> : null}
          {daten && !liste.length ? <p className="tb-hinweis">{tt(EINSTUFUNG_TEXT.leer)}</p> : null}
          {liste.map((z) => {
            const k = `${z.art}:${z.element}`;
            const e = ergebnis[k] || {};
            const gewaehlt = wahl[k] || "";
            const istFrei = z.kategorie === "frei";   // déjà « frei » : seulement descendre (aucune confirmation)
            return (
              <div key={k} className="tb-ablauf-schritt" data-einstufung-element={k}>
                <div className="tb-ablauf-titel">{tt(ART_TEXT[z.art] || z.art)}: {umbrechbar(schutzListeTitel(z, modelle))}</div>{/* M9 (02.12) css-feinschliff P4 : le titre de l'élément se lit en premier (hier : tb-ablauf-name, 12 px, sous « Kategorie ») */}
                <div className="tb-hinweis">
                  {tt(istFrei ? EINSTUFUNG_TEXT.frei : EINSTUFUNG_TEXT.neu)}
                  {!istFrei && z.vorher ? ` · ${tt(EINSTUFUNG_TEXT.veraltet)} (${tt(kategorieText(z.vorher))})` : ""}
                  {z.schutz_jetzt ? ` · ${tt(EINSTUFUNG_TEXT.schutz_jetzt)}: ${tt(SCHUTZ_TEXT[z.schutz_jetzt] || z.schutz_jetzt)}` : ""}
                </div>
                {e.text ? <p className="tb-hinweis">{e.text}</p> : tiefZu() ? null : (
                  <>
                    <label className="tb-feld">
                      <span className="tb-feld-label">{tt("Kategorie")}</span>{/* M9 (02.12) css-feinschliff P4 : libellé de champ, secondaire (hier : span nu, 14 px) */}
                      <JosanWahl className="tb-feld-text" name={`einstufung-${k}`} aria-label={`${tt("Kategorie")}: ${schutzListeTitel(z, modelle)}`} value={gewaehlt}
                        onChange={(ev) => { const v = ev.target.value; setWahl((w) => ({ ...w, [k]: v })); if (frage === k) setFrage(null); }}>
                        <option value="">{tt("— wählen —")}</option>
                        {EINSTUFUNG_KATEGORIEN.filter((o) => !istFrei || o.wert !== "frei").map((o) => <option key={o.wert} value={o.wert}>{tt(o.text)}</option>)}
                      </JosanWahl>
                    </label>
                    {frage === k ? (
                      <div data-einstufung-frage={k}>
                        <p className="tb-hinweis">{tt(EINSTUFUNG_TEXT.frei_frage)}</p>
                        <div className="tb-ablauf-aktion">
                          <button type="button" className="tb-knopf" disabled={laeuft === k} onClick={() => schreiben(z, "frei", true)}>{tt(EINSTUFUNG_TEXT.frei_ja)}</button>
                          <button type="button" className="tb-knopf" onClick={() => setFrage(null)}>{tt(EINSTUFUNG_TEXT.abbrechen)}</button>
                        </div>
                      </div>
                    ) : (
                      <div className="tb-ablauf-aktion">
                        <button type="button" className="tb-knopf" disabled={!gewaehlt || laeuft === k} title={!gewaehlt ? tt("Bitte zuerst eine Einstufung wählen") : undefined} data-einstufung-speichern={k}
                          onClick={() => (gewaehlt === "frei" ? setFrage(k) : schreiben(z, gewaehlt, false))}>{tt(EINSTUFUNG_TEXT.speichern)}</button>
                      </div>
                    )}
                    {e.fehler ? <p className="tb-fehler">{e.fehler}</p> : null}
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
