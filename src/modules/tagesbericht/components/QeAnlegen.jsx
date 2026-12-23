// ============================================================
//  TAGESBERICHT · NETZ — « Q-E ANLEGEN » (M9, 02.12, lot netz-qe-saisie ; clé netz:qe_saisie_1202 ; serveur 20261202000100).
//  UN bouton de l'onglet Abläufe, monté par AblaufVerwaltung seulement clé AN et pour la Leitung. Le geste de la propriétaire :
//  clic → confirmation (« Ja, Q-E anlegen » / « Abbrechen », le motif de NetzLeitung) → UN appel netz_qe_saisie_1202() (son JWT)
//  → le résultat en clair (Aufgaben, Abläufe, Ergänzungen, Fristen) ou le refus en allemand. « Q-E angelegt » (désactivé) se lit
//  sur la réponse idempotente du serveur : aucune lecture neuve, aucun appel au montage. Classes de l'écran, aucun style neuf.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { QE_TEXT, qeFehlerText, qeErgebnis } from "../qeSaisie.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";

//  M9 (02.12) css-feinschliff P4 : les lignes du résultat (Aufgaben, Abläufe, Ergänzungen, Fristen) étaient collées — le reset
//  `.tb-modul p{margin:0}` ; une colonne flex à --sp-2 les sépare, sans règle neuve (hier : sans style). Vide → aucun effet.
const MELDUNG = Object.freeze({ display: "flex", flexDirection: "column", gap: "var(--sp-2)" });

/** @param {{ repo: { qeAnlegen: () => Promise<object> }, onFertig?: () => any }} props */
export default function QeAnlegen({ repo, onFertig = null } = {}) {
  const [frage, setFrage] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [fertig, setFertig] = useState(false);
  const [meldung, setMeldung] = useState(null);   // { fehler, zeilen, pruefen }
  const [erster, setErster] = useState(true);     // réserve (2) de M3 : « Bitte prüfen » se juge sur le PREMIER appel abouti

  const anlegen = async () => {
    setFrage(false); setLaeuft(true); setMeldung(null);
    let r;
    try { r = await repo.qeAnlegen(); } catch { r = { fehler: QE_TEXT.fehler, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) { setMeldung({ fehler: true, zeilen: [qeFehlerText(r)] }); return; }
    const e = qeErgebnis(r, { erster });
    setErster(false);
    setMeldung({ fehler: false, zeilen: e.zeilen, pruefen: e.pruefen });
    if (e.fertig) setFertig(true);
    if (typeof onFertig === "function") { try { await onFertig(); } catch { /* la liste se relit au prochain geste */ } }
  };

  return (
    <section className="tb-ablauf" aria-label={tt("Q-E anlegen")} data-anker="tagesbericht.ablauf.qe">
      <div className="tb-ablauf-aktion">
        {!fertig && tiefZu() ? <NurAnsehen klasse="tb-hinweis" /> : fertig ? (
          <button type="button" className="tb-knopf" disabled title={tt(QE_TEXT.fertig)} data-qe-geste="fertig">{tt(QE_TEXT.fertig)}</button>
        ) : frage ? (
          <>
            <p className="tb-hinweis">{tt(QE_TEXT.frage)}</p>
            <button type="button" className="tb-knopf tb-knopf-prim" data-qe-geste="ja" disabled={laeuft} onClick={anlegen}>{tt(QE_TEXT.ja)}</button>{" "}
            <button type="button" className="tb-knopf" data-qe-geste="nein" disabled={laeuft} onClick={() => setFrage(false)}>{tt(QE_TEXT.nein)}</button>
          </>
        ) : (
          <button type="button" className="tb-knopf" data-qe-geste="frage" disabled={laeuft}
            onClick={() => { setMeldung(null); setFrage(true); }}>{laeuft ? tt(QE_TEXT.laeuft) : tt(QE_TEXT.knopf)}</button>
        )}
      </div>
      <div aria-live="polite" data-qe-meldung="" style={MELDUNG}>
        {meldung && meldung.pruefen ? (
          <p className="tb-hinweis" role="alert" data-qe-pruefen=""><span className="kf-chip orange">{tt(QE_TEXT.pruefen)}</span>{" "}{tt(QE_TEXT.pruefen_text)}</p>
        ) : null}
        {meldung ? meldung.zeilen.map((z, i) => (
          <p key={i} className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : undefined} data-qe-zeile="">{tt(z)}</p>
        )) : null}
      </div>
    </section>
  );
}
