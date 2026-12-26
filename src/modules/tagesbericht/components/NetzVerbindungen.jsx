// ============================================================
//  TAGESBERICHT · NETZ — « VERBINDUNGEN (STUFE) » (M9, 30.11) : la GF décide elle-même, depuis SA session, quelle
//  Verbindung du réseau peut proposer. Un bloc REPLIÉ de « Vorschläge des Netzes », sous la ligne « Netz-Stand »,
//  monté pour la Leitung seule (`darfEntscheiden` de la page) ; le serveur reste la garde (42501).
//   · lu à l'ouverture du bloc (tagesbericht_draehte_lesen), jamais au montage : la page d'hier ne fait aucun appel neuf ;
//   · les liens dans les groupes du catalogue (chacun replié, avec ses comptes) ; l'état, la raison d'un plafond ;
//   · « Ja » (ja, 1) après une confirmation, si le plafond le permet ; « Nein » (nein, 0) ; « Zurücknehmen » (offen, 0)
//     quand une décision existe (M3, 30.11) ; plafond 0 : aucun « Ja », la raison (« Lohn: bleibt aus ») ;
//   · un geste à la fois (tous les boutons désactivés pendant l'appel) ; message dans une région aria-live ;
//   · PT409 : relu, et dit ; 42501 : « Nur die Geschäftsführung entscheidet über Verbindungen. », plus aucun bouton.
//  Les classes : celles des cartes Abläufe (la feuille du module est gelée). Aucun lien, aucune liste native, aucun nom.
//  Bancs : `start` (lignes du serveur, aucune lecture), `startOffen`, `startGruppen` (groupes dépliés).
// ============================================================
import { useCallback, useEffect, useId, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { verbindungenRepository as VREPO } from "../netzVorschlaege.js";
import { verbindungenSicht, verbindungArgs, verbindungFehler, verbindungErfolg, VERBINDUNG_TEXT } from "../netzVerbindungen.js";

import { VB_PREMIUM, VbZeile } from "../../zwillingRegler/cockpitFuenf/VerbindungZeile.jsx"; const GELESEN_NICHT = "Verbindungen konnten nicht geladen werden."; import { duSatz } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216) : le « du » ; AUS : tel quel */   // HF-TEXTE premium (14.12) : la ligne d'une Verbindung au Cockpit (prop `premium` seulement)

/** @param {{ modelle?: object[], repo?: object, start?: object[] | null, startOffen?: boolean, startGruppen?: string[] }} props */
export default function NetzVerbindungen({ modelle = [], repo = VREPO, start = null, startOffen = false, startGruppen = [], premium = false } = {}) {   // HF-TEXTE premium (14.12) : `premium` (Cockpit, zwilling:cockpit_fuenf_offen_1214) — « du », une ligne par Verbindung (défaut : l'écran d'hier)
  const basisId = useId();
  const [offen, setOffen] = useState(() => startOffen === true);
  const [gruppenOffen, setGruppenOffen] = useState(() => new Set(Array.isArray(startGruppen) ? startGruppen : []));
  const [zeilen, setZeilen] = useState(() => (Array.isArray(start) ? start : null));
  const [gesperrt, setGesperrt] = useState(false);     // 42501 : aucun bouton
  const [lesefehler, setLesefehler] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(null);           // « <id>:<geste> » en cours (un geste à la fois)
  const [frage, setFrage] = useState(null);             // l'id dont l'autorisation attend la confirmation
  const fokus = useRef(null);                           // après un geste : le focus revient sur la carte (au rendu suivant)
  const knoepfe = useRef({});

  const laden = useCallback(async () => {
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: GELESEN_NICHT, code: null }; }
    if (istFehler(r)) {
      if (String(r.code) === "42501") { setGesperrt(true); return false; }
      setLesefehler(true); return false;
    }
    setLesefehler(false);
    setZeilen(Array.isArray(r) ? r : []);
    return true;
  }, [repo]);
  useEffect(() => {
    if (!offen || zeilen !== null || Array.isArray(start)) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [offen, zeilen, start, laden]); useTabellenRuf(/^tagesbericht_draht/, laden, offen && zeilen !== null);
  useEffect(() => {
    const id = fokus.current;
    if (!id) return;
    fokus.current = null;
    const k = knoepfe.current;
    const el = k[`${id}:ja`] || k[`${id}:nein`] || k[`${id}:zuruecknehmen`] || null;
    if (el && typeof el.focus === "function") el.focus();
  });

  const entscheiden = async (e, aktion) => {
    const args = verbindungArgs(e, aktion);
    setFrage(null);
    if (!args) { setMeldung({ fehler: true, text: tt(VERBINDUNG_TEXT.ungueltig) }); return; }
    setLaeuft(`${e.id}:${aktion}`); setMeldung(null);
    let r;
    try { r = await repo.entscheiden(args); } catch { r = { fehler: VERBINDUNG_TEXT.nicht_gespeichert, code: null }; }
    if (istFehler(r)) {
      const f = verbindungFehler(r);
      if (f.gesperrt) setGesperrt(true);
      if (f.neuLaden) await laden();
      setLaeuft(null);
      setMeldung({ fehler: true, text: tt(f.text) });
      return;
    }
    if (r && typeof r === "object" && !Array.isArray(r) && r.draht_id === e.id) {
      setZeilen((alt) => [...(Array.isArray(alt) ? alt : []).filter((z) => z && z.draht_id !== e.id), r]);
    } else await laden();
    setLaeuft(null);
    setMeldung({ fehler: false, text: tt(verbindungErfolg(e.id, aktion)) });
    fokus.current = e.id;
  };
  const abbrechen = (id) => {
    setFrage(null);
    const el = knoepfe.current[`${id}:ja`];
    if (el && typeof el.focus === "function") el.focus();
  };
  const neuLaden = async () => {
    setLaeuft("*"); setMeldung(null);
    await laden();
    setLaeuft(null);
  };
  const gruppeUmschalten = (key) => setGruppenOffen((alt) => {
    const n = new Set(alt);
    if (n.has(key)) n.delete(key); else n.add(key);
    return n;
  });
  const knopfRef = (id, geste) => (el) => { knoepfe.current[`${id}:${geste}`] = el; };

  const warten = laeuft !== null ? tt("Bitte warten — eine Entscheidung wird gespeichert.") : "";   // le motif d'un bouton désactivé (S38)
  const sicht = Array.isArray(zeilen) ? verbindungenSicht(zeilen, { modelle }) : null;
  const listeId = `${basisId}-liste`;

  const eintrag = (e) => {
    const fragId = `${basisId}-frage-${e.id}`;
    const knoepfeDa = !gesperrt && (e.kannJa || e.kannNein || e.kannZuruecknehmen);
    const busy = (g) => laeuft === `${e.id}:${g}`;
    return (
      <li key={e.id} className="tb-ablauf-schritt" data-verbindung={e.id} data-verbindung-stand={e.stand}>
        <div className="tb-ablauf-titel"><span className="tb-ablauf-stand">{e.id}</span>{" · "}{tt(e.titel)}</div>
        {e.wenn ? <div className="tb-ablauf-name">{tt("Bedingung")}: {e.wenn}</div> : null}
        <div className="tb-ablauf-name">{tt("Stand")}: {tt(e.standText)}{e.neu && e.stand === "offen" ? ` · ${tt("neu")}` : ""}</div>
        {e.grenzeText ? <div className="tb-hinweis" data-verbindung-grenze={e.maxStufe}>{tt(e.grenzeText)}</div> : null}
        {knoepfeDa ? (
          <div className="tb-ablauf-aktion">
            {e.kannJa ? (
              <button type="button" className="tb-knopf" data-verbindung-geste="ja" disabled={laeuft !== null} title={warten}
                aria-label={`${tt("Ja, Vorschlagen erlauben")}: ${e.id}`} aria-expanded={frage === e.id} aria-controls={fragId}
                ref={knopfRef(e.id, "ja")}
                onClick={() => setFrage((f) => (f === e.id ? null : e.id))}>{busy("ja") ? tt("Wird gespeichert …") : tt("Ja")}</button>
            ) : null}{" "}
            {e.kannNein ? (
              <button type="button" className="tb-knopf" data-verbindung-geste="nein" disabled={laeuft !== null} title={warten}
                aria-label={`${tt("Nein, ausschalten")}: ${e.id}`} ref={knopfRef(e.id, "nein")}
                onClick={() => entscheiden(e, "nein")}>{busy("nein") ? tt("Wird gespeichert …") : tt("Nein")}</button>
            ) : null}{" "}
            {e.kannZuruecknehmen ? (
              <button type="button" className="tb-knopf" data-verbindung-geste="zuruecknehmen" disabled={laeuft !== null} title={warten}
                aria-label={`${tt("Zurücknehmen")}: ${e.id}`} ref={knopfRef(e.id, "zuruecknehmen")}
                onClick={() => entscheiden(e, "zuruecknehmen")}>{busy("zuruecknehmen") ? tt("Wird gespeichert …") : tt("Zurücknehmen")}</button>
            ) : null}
          </div>
        ) : null}
        {knoepfeDa && e.kannJa && frage === e.id ? (
          <div className="tb-ablauf-aktion" id={fragId} role="group" aria-label={`${tt("Bestätigen")}: ${e.id}`}
            onKeyDown={(ev) => { if (ev && ev.key === "Escape") abbrechen(e.id); }}>
            <p className="tb-hinweis">{tt(premium ? VB_PREMIUM.frage : duSatz("Diese Verbindung darf dann Vorschläge machen. Nichts startet von allein: jeder Vorschlag wartet auf Ihr „Annehmen“."))}</p>
            <button type="button" className="tb-knopf" data-verbindung-geste="bestaetigen" disabled={laeuft !== null} title={warten}
              onClick={() => entscheiden(e, "ja")}>{tt("Ja, Vorschlagen erlauben")}</button>{" "}
            <button type="button" className="tb-knopf" data-verbindung-geste="abbrechen" onClick={() => abbrechen(e.id)}>{tt("Abbrechen")}</button>
          </div>
        ) : null}
      </li>
    );
  };

  return (
    <div data-anker="tagesbericht.netz.verbindungen">
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf" aria-expanded={offen} aria-controls={listeId}
          onClick={() => setOffen((o) => !o)}>{tt("Verbindungen (Stufe)")}</button>
      </div>
      {offen ? (
        <div id={listeId}>
          <p className="tb-hinweis">{tt(premium ? VB_PREMIUM.satz : duSatz("Hier entscheiden Sie, welche Verbindung des Netzes Vorschläge machen darf. Höchstens „Vorschlagen“: nichts startet von allein."))}</p>
          <div aria-live="polite" aria-atomic="true">
            {gesperrt ? <p className="tb-fehler">{tt(VERBINDUNG_TEXT.kein_recht)}</p> : null}
            {meldung && !(gesperrt && meldung.text === tt(VERBINDUNG_TEXT.kein_recht))
              ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"}>{meldung.text}</p> : null}
          </div>
          {lesefehler && !gesperrt ? (
            <p className="tb-fehler" role="alert">{tt(GELESEN_NICHT)}{" "}
              <button type="button" className="tb-knopf" disabled={laeuft !== null} title={warten} onClick={neuLaden}>{tt("Erneut laden")}</button>
            </p>
          ) : null}
          {sicht === null && !lesefehler && !gesperrt ? <p className="tb-hinweis">{tt("Verbindungen werden geladen …")}</p> : null}
          {sicht && !gesperrt ? sicht.gruppen.map((g) => {
            const gid = `${basisId}-gruppe-${g.key}`;
            const auf = gruppenOffen.has(g.key);
            return (
              <div key={g.key} data-verbindung-gruppe={g.key}>
                <div className="tb-ablauf-aktion">
                  <button type="button" className={premium ? "zcf-vb-zeile" : "tb-knopf"} aria-expanded={auf} aria-controls={gid} onClick={() => gruppeUmschalten(g.key)}>
                    {premium ? <VbZeile g={g} auf={auf} /> : <>{tt(g.titel)} ({g.zahlen.alle} · {tt("erlaubt")} {g.zahlen.an} · {tt("offen")} {g.zahlen.offen} · {tt("aus")} {g.zahlen.aus})</>}
                  </button>
                </div>
                {auf ? <ul className="tb-ablauf-schritte" id={gid}>{g.eintraege.map(eintrag)}</ul> : null}
              </div>
            );
          }) : null}
          {sicht && !gesperrt && sicht.verwaist.length
            ? <p className="tb-hinweis">{tt("Entscheidungen ohne Verbindung im Code")}: {sicht.verwaist.length}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
