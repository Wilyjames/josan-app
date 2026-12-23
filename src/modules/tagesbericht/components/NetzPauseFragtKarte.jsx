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
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (04.12) porte visuelle : l'icône au trait du design system (hier : l'emoji du texte)
import { netzLinienAn, netzIc } from "../netzLinien.jsx";   // M9 (05.12) lot E : les emoji → icônes au trait sous netz:audit_bild_1205 (AUS : l'octet d'hier)
import { istFehler } from "../repository.js";
import { pauseFragtRepository, pauseSicht, pauseAntwort, PAUSE_FRAGT_TEXT as T } from "../pauseFragt.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";

// M10-V5 (04.12) porte visuelle : la coque des cartes du Cockpit (même marge, même ombre), DEUX graisses (400 / --fw-text),
// l'échelle --t-*, le bouton à la hauteur des champs (--tap), jamais de px en dur.
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "var(--bd)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  h: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25, minWidth: 0 },
  status: { margin: 0, display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "var(--sp-1) var(--sp-2)", padding: "var(--sp-2) var(--sp-3)",
    borderRadius: "var(--r-s)", background: "var(--st-info-fl)", borderInlineStart: "var(--sp-1) solid var(--st-info)", color: "var(--tinte)",
    fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", lineHeight: 1.45 },
  seit: { fontSize: "var(--t-klein)", fontWeight: 400, color: "var(--tx-body)", fontVariantNumeric: "tabular-nums" },
  aktion: { display: "grid", gap: "var(--sp-1)", justifyItems: "start", minWidth: 0 },
  knopf: { minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
    fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" },
  unter: { margin: 0, fontSize: "var(--t-klein)", fontWeight: 400, color: "var(--tx-muted)", lineHeight: 1.45, maxWidth: "72ch" },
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
    <div style={S.aktion}>
      <button type="button" className={prim ? "tb-knopf-prim" : "tb-knopf"} style={S.knopf} disabled={laeuft} data-pause-fragt-geste={art}
        onClick={() => setFrage(art)}><LinienIcon name={art === "pause" ? "pause" : "chevron"} size={18} />{tt(k.text)}</button>
      <p className="tb-hinweis" style={S.unter}>{tt(k.unter)}</p>
    </div>);
  return (
    <div style={S.karte} data-cockpit="pause_fragt" data-pause-fragt={sicht ? sicht.art : "nicht"}>
      <div style={S.kopf}><span style={S.ic} aria-hidden="true"><LinienIcon name="pause" size={20} /></span><h3 style={S.h}>{tt(T.titel)}</h3></div>
      {!sicht ? <p className="tb-hinweis" role="status">{tt(T.nicht_gelesen)}</p> : null}
      {sicht && sicht.satz ? <p style={S.status} role="status">{tt(sicht.satz)}{sicht.seit ? <span style={S.seit}>{` (${tt(sicht.seit)})`}</span> : ""}</p> : null}
      {sicht && sicht.zu ? <p className="tb-hinweis" style={S.unter} role="status" data-pause-fragt-zu="">{tt(sicht.zu)}</p> : null}
      {sicht && !sicht.zu && sicht.art === "pausierbar" ? knopf(T.pause, "pause", false) : null}
      {sicht && !sicht.zu && sicht.art === "pausiert" ? tiefZu() ? <NurAnsehen klasse="tb-hinweis" /> : knopf(T.weiter, "weiter", true) : null}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"} data-pause-fragt-meldung="">{tt(meldung.text)}</p> : null}
      {frage === "pause" ? <Bestaetigen titel={tt(T.frage_pause_titel)} text={tt(T.frage_pause_text)} okLabel={tt(T.frage_pause_ok)} gefahr={false} ic={netzIc("⏸️", netzLinienAn())}
        onOk={() => geste("pause")} onAbbrechen={() => setFrage(null)} /> : null}
      {frage === "weiter" ? <Bestaetigen titel={tt(T.frage_weiter_titel)} text={tt(T.frage_weiter_text)} okLabel={tt(T.frage_weiter_ok)} gefahr={false} ic={netzIc("▶️", netzLinienAn())}
        onOk={() => geste("weiter")} onAbbrechen={() => setFrage(null)} /> : null}
    </div>
  );
}
