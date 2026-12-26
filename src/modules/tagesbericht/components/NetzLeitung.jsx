// ============================================================
//  TAGESBERICHT · NETZ — « ENTSCHEIDUNGEN DES MOTORS » (M9, 01.12, lot « netz-leitung-entscheid » ; clé client
//  netz:leitung_bildschirm_1201 ; serveur 20261201004200, clé netz:leitung_entscheid_1201).
//  Un bloc REPLIÉ de « Vorschläge des Netzes », monté pour la Leitung seule ; le serveur reste la garde (42501 / 55000).
//   · lu à l'ouverture seulement (netz_leitung_lesen) : la page d'hier ne fait aucun appel ;
//   · chaque proposition du moteur se décide SEULE, par un clic de la Leitung (son JWT) : « Ausführen » (ja ; gelé en mode
//     test), « Ablehnen » (nein) ; une étape ouverte dont la fermeture a été refusée : « Nicht mehr verfolgen », confirmé ;
//   · aucune décision groupée, aucun automatisme, aucun réglage, aucun passage en réel d'ici ;
//   · personnes : « ich » ou un rôle ; aucun uuid (jetons du serveur, masqués à l'affichage).
//  Textes en allemand ; aucun lien ; aucune liste native ; classes du module. Bancs : `start` (réponse), `startOffen`.
// ============================================================
import { useCallback, useEffect, useId, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { leitungRepository as LREPO } from "../netzVorschlaege.js";
import { LEITUNG_TEXT, ENTSCHEIDUNG_OK, leitungFehler, zaehlerText, vorschlagZeilen, schrittZeilen, entschiedenZeilen } from "../netzLeitung.js";

//  M9 (02.12) css-feinschliff P3 : le sous-titre h4 sous le h3 du bloc (.tb-ablauf-kopf>h3). Audit M3 : 16 px sous un h3 de 14 px,
//  sans marge (le reset `.tb-modul :is(h1,h2,h3,h4,p){margin:0}` de tagesbericht.js, non modifiable ici), collé au bloc précédent.
//  En ligne : --fs-sm (13 px sous un h3 de 14 ; 12 sous 13 à 1280), marge haute --sp-3. Banc : css-feinschliff-1202-chromium.test.js.
const H4 = Object.freeze({ fontSize: "var(--fs-sm)", fontWeight: 650, lineHeight: 1.35, marginTop: "var(--sp-3)" });
/** @param {{ modelle?: object[], funktionen?: object[], repo?: object, start?: object | null, startOffen?: boolean }} props */
export default function NetzLeitung({ modelle = [], funktionen = [], repo = LREPO, start = null, startOffen = false } = {}) {
  const basisId = useId();
  const [offen, setOffen] = useState(() => startOffen === true);
  const [antwort, setAntwort] = useState(() => start || null);
  const [gesperrt, setGesperrt] = useState(false);
  const [lesefehler, setLesefehler] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [frage, setFrage] = useState(null);   // le jeton dont « Nicht mehr verfolgen » attend la confirmation

  const laden = useCallback(async () => {
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: LEITUNG_TEXT.nicht_gespeichert, code: null }; }
    if (istFehler(r)) {
      const f = leitungFehler(r);
      if (f.gesperrt) setGesperrt(true); else setLesefehler(true);
      setMeldung({ fehler: true, text: tt(f.text) });
      return false;
    }
    setLesefehler(false); setAntwort(r);
    return true;
  }, [repo]);
  useEffect(() => {
    if (!offen || antwort !== null || start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [offen, antwort, start, laden]); useTabellenRuf(/^netz_|^tagesbericht_netz/, laden, offen && antwort !== null);

  /** UNE décision, UN geste : le clic de la Leitung, rien d'autre. */
  const entscheiden = async (ref, wahl) => {
    setLaeuft(true); setMeldung(null); setFrage(null);
    let r;
    try { r = await repo.entscheiden({ ref, wahl }); } catch { r = { fehler: LEITUNG_TEXT.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) {
      const f = leitungFehler(r);
      if (f.gesperrt) setGesperrt(true);
      if (f.neuLaden) await laden();
      setMeldung({ fehler: true, text: tt(f.text) });
      return;
    }
    const neuGelesen = await laden();   // M3 audit-fix 08.12 (25) : une relecture tombée ne se cache plus sous « gespeichert »
    setMeldung({ fehler: !neuGelesen, text: neuGelesen ? tt(ENTSCHEIDUNG_OK[wahl]) : `${tt(ENTSCHEIDUNG_OK[wahl])} ${tt("Die Liste wurde aber nicht neu gelesen — bitte „Erneut laden“.")}` });
  };
  const neuLaden = async () => {
    setLaeuft(true); setMeldung(null);
    const ok = await laden().finally(() => setLaeuft(false));
    if (ok) setMeldung({ fehler: false, text: tt("Neu geladen.") });
  };

  const listeId = `${basisId}-leitung`;
  const test = !!(antwort && antwort.testmodus !== false);
  const vz = antwort ? vorschlagZeilen(antwort, { modelle }) : [];
  const sz = antwort ? schrittZeilen(antwort, { modelle, funktionen }) : [];
  const ez = antwort ? entschiedenZeilen(antwort, { modelle }) : [];
  return (
    <div data-anker="tagesbericht.netz.leitung">
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf" aria-expanded={offen} aria-controls={listeId} onClick={() => setOffen((o) => !o)}>{tt(LEITUNG_TEXT.kopf)}</button>
      </div>
      {offen ? (
        <div id={listeId}>
          <p className="tb-hinweis">{tt(LEITUNG_TEXT.hinweis)}</p>
          <div aria-live="polite" aria-atomic="true">
            {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"}>{meldung.text}</p> : null}
          </div>
          {lesefehler && !gesperrt ? <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => { setMeldung(null); laden(); }}>{tt("Erneut laden")}</button> : null}
          {!antwort && !gesperrt && !lesefehler ? <p className="tb-hinweis">{tt(LEITUNG_TEXT.laedt)}</p> : null}
          {antwort && !gesperrt ? (
            <>
              {test ? <p className="tb-hinweis" data-leitung="testmodus">{tt(LEITUNG_TEXT.testmodus)}</p> : null}
              <p className="tb-hinweis" data-leitung="zaehler">{tt(zaehlerText(antwort))}</p>
              <h4 style={H4}>{tt("Offene Vorschläge")} ({vz.length})</h4>
              {!vz.length ? <p className="tb-hinweis">{tt(LEITUNG_TEXT.keine_vorschlaege)}</p> : null}
              {vz.length ? (
                <ul className="tb-ablauf-schritte">
                  {vz.map((v) => (
                    <li key={v.ref} className="tb-ablauf-schritt tb-ablauf-schritt--offen" data-leitung-vorschlag={v.aktion}>
                      <div className="tb-ablauf-titel">{v.titel}</div>
                      <div className="tb-ablauf-name">{tt("Anlass")}: {v.anlass || "—"} · {tt(v.zustand)}{v.seit ? ` · ${tt("seit")} ${v.seit}` : ""}{v.faellig ? ` · ${tt("fällig ab")} ${v.faellig}` : ""}{v.empfaenger ? ` · ${tt("Empfänger")}: ${v.empfaenger}` : ""}{v.grund ? ` · ${tt("Grund")}: ${v.grund}` : ""}{v.schutz ? ` · ${tt("Schutz")}: ${v.schutz}` : ""}</div>
                      <div className="tb-ablauf-aktion">
                        <button type="button" className="tb-knopf" data-leitung-geste="ja" disabled={laeuft || test}
                          title={test ? tt(LEITUNG_TEXT.test_refus) : undefined} onClick={() => entscheiden(v.ref, "ja")}>{tt("Ausführen")}</button>{" "}
                        <button type="button" className="tb-knopf" data-leitung-geste="nein" disabled={laeuft}
                          onClick={() => entscheiden(v.ref, "nein")}>{tt("Ablehnen")}</button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
              <h4 style={H4}>{tt("Offene Schritte mit abgelehntem Schließen")} ({sz.length})</h4>
              {!sz.length ? <p className="tb-hinweis">{tt(LEITUNG_TEXT.keine_schritte)}</p> : null}
              {sz.length ? (
                <ul className="tb-ablauf-schritte">
                  {sz.map((s) => (
                    <li key={s.aktionRef} className="tb-ablauf-schritt tb-ablauf-schritt--offen" data-leitung-schritt="offen">
                      <div className="tb-ablauf-titel">{s.titel}</div>
                      <div className="tb-ablauf-name">{tt("Anlass")}: {s.anlass || "—"} · {tt("Funktion")}: {s.funktion || "—"} · {tt("Träger")}: {tt(s.traeger)}{s.frist ? ` · ${tt("Frist")} ${s.frist}` : ""}</div>
                      {s.abgelehnt.map((b, i) => (
                        <div key={i} className="tb-hinweis">{tt("Schließen")} {tt(b.text)}{b.am ? ` ${tt("am")} ${b.am}` : ""} · {tt("von")} {tt(b.von)}{b.faktWeg ? ` · ${tt("Fakt seither weg gesehen am")} ${b.faktWeg}` : ""}</div>
                      ))}
                      <div className="tb-ablauf-aktion">
                        {frage === s.aktionRef ? (
                          <>
                            <span className="tb-hinweis">{tt(LEITUNG_TEXT.bestaetigen)}</span>{" "}
                            <button type="button" className="tb-knopf" data-leitung-geste="nicht_mehr_verfolgen" disabled={laeuft}
                              onClick={() => entscheiden(s.aktionRef, "nicht_mehr_verfolgen")}>{tt("Bestätigen")}</button>{" "}
                            <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => setFrage(null)}>{tt("Abbrechen")}</button>
                          </>
                        ) : (
                          <button type="button" className="tb-knopf" data-leitung-geste="frage" disabled={laeuft}
                            onClick={() => setFrage(s.aktionRef)}>{tt("Nicht mehr verfolgen")}</button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
              {ez.length ? (
                <div data-anker="tagesbericht.netz.leitung.entschieden">
                  <h4 style={H4}>{tt("Zuletzt entschieden")}</h4>
                  {ez.map((e) => <div key={e.key} className="tb-ablauf-name">{e.text} · {tt("von")} {tt(e.von)}</div>)}
                </div>
              ) : null}
              <div className="tb-ablauf-aktion">
                <button type="button" className="tb-knopf" disabled={laeuft} onClick={neuLaden}>{tt("Neu laden")}</button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
