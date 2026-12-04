// ============================================================
//  NETZ · T11 « LA VRAIE PAUSE » (M10-A10, 04.12 ; clé netz:pause_fragt_1204). Montée par le Cockpit de la Leitung
//  (NetzCockpit.jsx : un import, une ligne), avec le droit de la Steuerung et la clé AN seulement (pauseFragt.pauseFragtAn).
//  UNE lecture au montage (netz_pause_fragt_status) : en pause → ▶ « Automatik fortsetzen » (le plafond d'avant, à
//  l'identique) ; pausable → ⏸ « Automatik pausieren » (tout repasse à « fragt vorher », le réseau RESTE en réel) ; sinon la
//  raison en gris (Testbetrieb, ou le réseau demande déjà). Refus (42501 hors Leitung, 55000 clé ou Steuerung éteinte) : rien.
//  Chaque geste après une confirmation ; un geste à la fois ; relecture de l'état puis du Cockpit (onFertig).
//  Styles : classes existantes (tb-knopf…) et jetons du thème.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import Bestaetigen from "../../../components/Bestaetigen.jsx";
import { istFehler } from "../repository.js";
import { pauseFragtRepository, pauseSicht, pauseAntwort, PAUSE_FRAGT_TEXT as T } from "../pauseFragt.js";

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-2)", minWidth: 0, padding: "var(--sp-3) var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", overflowWrap: "anywhere" },
  h: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)" },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  knopf: { minHeight: "var(--tap)", justifySelf: "start", maxWidth: "100%" },
});

/** @param {{ onFertig?: Function, repo?: object, start?: object|null }} props — `start` : bancs (la réponse du statut). */
export default function NetzPauseFragtKarte({ onFertig = null, repo = pauseFragtRepository, start = null } = {}) {
  // undefined : pas encore lu ; "weg" : refus (rien n'est montré) ; null : illisible ; sinon la réponse
  const [roh, setRoh] = useState(() => (start ? start : undefined));
  const [frage, setFrage] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const sperre = useRef(false);
  const lebt = useRef(true);
  const lesen = useCallback(async () => {
    let r;
    try { r = await repo.status(); } catch { r = { fehler: "x", code: null }; }
    if (!lebt.current) return;
    if (istFehler(r)) setRoh(["42501", "55000"].includes(String(r.code || "")) ? "weg" : null);
    else setRoh(r);
  }, [repo]);
  useEffect(() => {
    lebt.current = true;
    if (!start) Promise.resolve().then(lesen);
    return () => { lebt.current = false; };
  }, [lesen, start]);

  const geste = async (art) => {
    setFrage(null);
    if (sperre.current) return;
    sperre.current = true;
    setLaeuft(true); setMeldung(null);
    try {
      let r;
      try { r = await (art === "pause" ? repo.setzen() : repo.fortsetzen()); } catch { r = { fehler: "x", code: null }; }
      if (lebt.current) setMeldung(pauseAntwort(art, r));
      await lesen();
      if (typeof onFertig === "function") { try { await onFertig(); } catch { /* le Cockpit relit à part */ } }
    } finally { sperre.current = false; if (lebt.current) setLaeuft(false); }
  };

  if (roh === undefined || roh === "weg") return null;
  const sicht = pauseSicht(roh);
  const knopf = (k, art, prim) => (
    <div style={{ display: "grid", gap: "var(--sp-1)", minWidth: 0 }}>
      <button type="button" className={prim ? "tb-knopf-prim" : "tb-knopf"} style={S.knopf} disabled={laeuft} data-pause-fragt-geste={art}
        onClick={() => setFrage(art)}>{k.ic} {tt(k.text)}</button>
      <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(k.unter)}</p>
    </div>);
  return (
    <div style={S.karte} data-cockpit="pause_fragt" data-pause-fragt={sicht ? sicht.art : "nicht"}>
      <h3 style={S.h}>{tt(T.titel)}</h3>
      {!sicht ? <p className="tb-hinweis" role="status">{tt(T.nicht_gelesen)}</p> : null}
      {sicht && sicht.satz ? <p style={{ ...S.text, fontWeight: 700 }} role="status">{tt(sicht.satz)}{sicht.seit ? ` (${tt(sicht.seit)})` : ""}</p> : null}
      {sicht && sicht.art === "pausierbar" ? knopf(T.pause, "pause", false) : null}
      {sicht && sicht.art === "pausiert" ? knopf(T.weiter, "weiter", true) : null}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"} data-pause-fragt-meldung="">{tt(meldung.text)}</p> : null}
      {frage === "pause" ? <Bestaetigen titel={tt(T.frage_pause_titel)} text={tt(T.frage_pause_text)} okLabel={tt(T.frage_pause_ok)} gefahr={false} ic="⏸️"
        onOk={() => geste("pause")} onAbbrechen={() => setFrage(null)} /> : null}
      {frage === "weiter" ? <Bestaetigen titel={tt(T.frage_weiter_titel)} text={tt(T.frage_weiter_text)} okLabel={tt(T.frage_weiter_ok)} gefahr={false} ic="▶️"
        onOk={() => geste("weiter")} onAbbrechen={() => setFrage(null)} /> : null}
    </div>
  );
}
