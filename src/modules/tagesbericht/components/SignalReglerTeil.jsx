// ============================================================
//  ZWILLING · « SCHWELLEN IN TAGEN UND PRIORITÄT » (lot T6a, M10-A7 04.12 ; clé zwilling:signal_regler_1204, Leitung seule).
//  Une sous-partie REPLIÉE de « Schwelle eines Signals » (SignalSchwelleTeil.jsx la monte sous la clé AN seulement).
//  Repliée : AUCUN appel. À l'ouverture : 2 lectures (netz_signal_regler_lesen + netz_signal_regler_lage, en parallèle).
//  Choisir un signal de la liste blanche du serveur, ses paliers en jours, sa priorité ; « Simulieren » (signalRegler.js :
//  calcul au clic, AUCUN appel) → la différence (aujourd'hui, 4 semaines passées, 4 semaines à venir, par priorité), puis :
//   · « Übernehmen » — netz_signal_regler_anwenden (versionné, annulable ; Leitung jugée AU SERVEUR), puis une relecture ;
//   · « Verwerfen » — rien n'est envoyé ; « Zurücksetzen » — un clic, une version neuve, l'état d'avant revient.
//  « nicht gelesen » quand une source manque, jamais « in Ordnung » — et alors pas d'Übernehmen.
//  L'écran dit que les gardiens ne lisent pas encore ce réglage (REGLER_TEXT.wirkung) : aucune promesse fausse.
// ============================================================
import { useId, useState } from "react"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (04.12) porte visuelle 6 : les icônes au trait du design system
import { reglerRepository } from "../zwillingSignalRegler.js"; import { tiefZu, nurAnsehen } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";
import { reglerKatalog, geltenderRegler, reglerAenderung, reglerVergleich, reglerText, reglerZeilen, reglerFehler, reglerVersionZeilen,
  reglerName, reglerStandText, REGLER_TEXT as T, REGLER_PRIO, REGLER_GESPERRT } from "../signalRegler.js";

// der Grund ist freiwillig (lib/grundFrei.js)
const GRUND_MAX = 300;
const antwortOk = (a) => !!a && typeof a === "object" && Array.isArray(a.katalog) && Array.isArray(a.regler);

/** @param {{ repo?, start? }} props — `start` (bancs) : { antwort, lage } déjà lus — la partie s'ouvre sans aucune lecture. */
export default function SignalReglerTeil({ repo = reglerRepository, start = null } = {}) {
  const basis = useId();
  const [auf, setAuf] = useState(() => !!start);
  const [antwort, setAntwort] = useState(() => (start ? start.antwort || null : undefined));   // undefined : pas lu ; null : nicht gelesen
  const [lage, setLage] = useState(() => (start ? start.lage || null : null));
  const [gesperrt, setGesperrt] = useState(null), nurSehen = tiefZu();
  const [signal, setSignal] = useState("");
  const [tage, setTage] = useState(null);    // null : les paliers en vigueur ; sinon les chaînes saisies
  const [prio, setPrio] = useState("");      // "" : la priorité en vigueur
  const [sim, setSim] = useState(null);      // { schluessel, a, r }
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);

  const lesen = async () => {
    let a;
    try { a = await repo.lesen(); } catch { a = null; }
    if (a && istFehler(a)) { const f = reglerFehler(a); if (f.gesperrt) setGesperrt(nurAnsehen(f.text)); setAntwort(null); return; }
    setAntwort(antwortOk(a) ? a : null);
  };
  const oeffnen = async () => {
    if (auf) { setAuf(false); return; }
    setAuf(true);
    if (antwort !== undefined || laeuft) return;
    setLaeuft(true);
    let l;   // M10-A16b : eslint no-useless-assignment (null réassigné dans try comme dans catch) — comportement inchangé
    try { [, l] = await Promise.all([lesen(), repo.lage()]); } catch { l = null; }
    setLage(l && !istFehler(l) && typeof l === "object" ? l : null);
    setLaeuft(false);
  };

  const katalog = antwort ? reglerKatalog(antwort) : [];
  const offene = katalog.filter((k) => k.einstellbar);
  const zu = katalog.filter((k) => !k.einstellbar);
  const sig = signal || (offene[0] ? offene[0].signal : "");
  const k = offene.find((x) => x.signal === sig) || null;
  const gilt = k ? geltenderRegler(antwort, sig) : null;
  const tageJetzt = k ? (tage || gilt.tage.map(String)) : [];
  const prioJetzt = k ? (prio || gilt.prioritaet) : "normal";
  const roh = { art: "signal_regler", signal: sig, tage: tageJetzt.map((t) => (/^\d{1,4}$/.test(String(t).trim()) ? Number(t) : NaN)), prioritaet: prioJetzt, quelle: "hand" };
  const schluessel = JSON.stringify([sig, tageJetzt, prioJetzt, gilt ? gilt.version : null]);
  const simAktuell = !!(sim && sim.schluessel === schluessel && sim.r && !sim.r.fehler);
  const grundOk = grundFrei(grund);

  const simulieren = () => {
    if (!antwort) { setMeldung({ fehler: true, text: tt(T.regler_nicht_gelesen) }); return; }
    const a = reglerAenderung(roh, antwort);
    const r = a.fehler ? { fehler: a.fehler, gleich: !!a.gleich, nichtVerfuegbar: !!a.nichtVerfuegbar } : reglerVergleich(lage, a);
    setSim({ schluessel, a, r });
    setMeldung(r.fehler ? null : { fehler: false, text: tt(T.simuliert) });
  };
  const leeren = () => { setSim(null); setGrund(""); setTage(null); setPrio(""); };
  const fehler = async (res) => {
    const f = reglerFehler(res);
    if (f.gesperrt) setGesperrt(nurAnsehen(f.text));
    if (f.neuLaden) { setSim(null); await lesen(); }
    setMeldung({ fehler: true, text: tt(f.gesperrt ? nurAnsehen(f.text) : f.text) });
  };
  // ÜBERNEHMEN : le seul geste qui écrit
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk || laeuft) return;
    const { a, r } = sim;
    setLaeuft(true); setMeldung(null);
    let res;
    try {
      res = await repo.anwenden({ entwurf: { art: "signal_regler", signal: a.signal, tage: a.tage, prioritaet: a.prioritaet, quelle: a.quelle }, grund: grundSatz(grund), stand: a.stand, ergebnis: r.ergebnis });
    } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    leeren(); await lesen();
    setMeldung({ fehler: false, text: `${tt(T.uebernommen)} ${res && res.version}.` });
  };
  const verwerfen = () => { leeren(); setMeldung({ fehler: false, text: tt(T.verworfen) }); };
  const zuruecksetzen = async (v) => {
    if (laeuft) return;
    setLaeuft(true); setMeldung(null);
    let res;
    try { res = await repo.zurueck({ version: v, grund: `Zurückgesetzt (Version ${v})` }); } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    leeren(); await lesen();
    setMeldung({ fehler: false, text: `${tt(T.zurueck)} ${res && res.version}.` });
  };

  const feld = (label, kind, key) => <label key={key} className="tb-feld" style={{ minWidth: 0 }} data-regler-feld={key}><span className="tb-feld-label" style={S.label}>{label}</span>{kind}</label>;
  const r = sim ? sim.r : null;
  const zeilen = r && !r.fehler ? reglerZeilen(r) : [];
  const vZeilen = antwort ? reglerVersionZeilen(antwort) : [];

  return (
    <div style={S.teil} data-regler="teil">
      <button type="button" className="tb-knopf" style={S.kopf} aria-expanded={auf} data-regler-geste="oeffnen" onClick={oeffnen}>
        <span aria-hidden="true" style={{ display: "inline-flex", transform: auf ? "rotate(90deg)" : "none" }}><LinienIcon name="chevron" size={18} /></span>{tt(T.titel)}</button>
      {auf ? (
        <div style={S.inhalt} data-regler-inhalt="">
          <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.was)}</p>
          <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-regler-wirkung="">{tt(T.wirkung)}</p>
          {gesperrt ? <p className="tb-fehler" data-regler-gesperrt="">{tt(gesperrt)}</p> : null}
          {antwort === undefined && !gesperrt ? <p className="tb-hinweis" data-regler-laedt="">{tt("Bitte warten …")}</p> : null}
          {antwort === null && !gesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-regler-nicht-gelesen="">{tt(T.regler_nicht_gelesen)}</p> : null}
          {k ? (
            <div style={S.raster}>
              {feld(tt("Signal"), (
                <JosanWahl className="tb-feld-text" name={`${basis}-signal`} value={sig} onChange={(e) => { setSignal(e.target.value); setTage(null); setPrio(""); setSim(null); setMeldung(null); }} data-regler-wahl="signal">
                  {offene.map((x) => <option key={x.signal} value={x.signal}>{tt(reglerName(x.signal))}</option>)}
                </JosanWahl>), "signal")}
              {tageJetzt.map((t, i) => feld(`${tt("Stufe")} ${i + 1} (${tt(k.richtung === "vor" ? "Tage vorher" : "Tage danach")}, ${k.min}–${k.max})`, (
                <input className="tb-feld-text" style={S.zahl} type="number" inputMode="numeric" min={k.min} max={k.max} name={`${basis}-tage-${i + 1}`} value={t}
                  onChange={(e) => { const n = [...tageJetzt]; n[i] = e.target.value; setTage(n); setMeldung(null); }} data-regler-zahl={i + 1} />), `stufe-${i + 1}`))}
              {feld(tt("Priorität"), (
                <JosanWahl className="tb-feld-text" name={`${basis}-prio`} value={prioJetzt} onChange={(e) => { setPrio(e.target.value); setMeldung(null); }} data-regler-wahl="prio">
                  {REGLER_PRIO.map((p) => <option key={p} value={p}>{tt(p)}</option>)}
                </JosanWahl>), "prio")}
              <button type="button" className="tb-knopf-prim" style={S.simulieren} data-regler-geste="simulieren" disabled={laeuft} onClick={simulieren}><LinienIcon name="chevron" size={18} />{tt("Simulieren")}</button>
            </div>
          ) : null}
          {k ? <p style={S.text} data-regler-gilt={gilt.version}>{tt("Gilt jetzt")}: <span style={S.stark}>{reglerStandText(k, gilt)}</span>{gilt.standard ? ` (${tt("Standard")})` : ""}</p> : null}
          {zu.length ? (
            <ul style={S.liste} data-regler-gesperrt-liste="">
              {zu.map((x) => <li key={x.signal} style={{ ...S.text, color: "var(--tx-muted)" }} data-regler-zu={x.signal}>{tt(reglerName(x.signal))} · {x.tage.join(" / ")} {tt("Tage")} — {tt("noch nicht einstellbar")}: {tt(REGLER_GESPERRT[x.gesperrt_grund] || x.gesperrt_grund)}</li>)}
            </ul>
          ) : null}
          <div aria-live="polite" aria-atomic="true">
            {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-regler-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
            {r && r.fehler ? <p className={r.nichtVerfuegbar || r.gleich || r.nichtGelesen ? "tb-hinweis" : "tb-fehler"} data-regler-fehler={r.gleich ? "gleich" : r.nichtGelesen ? "nicht-gelesen" : r.nichtVerfuegbar ? "nicht-verfuegbar" : "fehler"}>{tt(r.fehler)}</p> : null}
          </div>
          {r && !r.fehler ? (
            <div style={S.bereich} data-regler-ergebnis="">
              <p style={S.satz} data-regler-aenderung="">{reglerText(sim.a)}</p>
              <ul style={S.liste} data-regler-zeilen="">{zeilen.map((z) => <li key={z.key} style={S.text} data-regler-zeile={z.key}>{tt(z.text)}</li>)}</ul>
              {r.hinweise.map((h) => <p key={h} className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-regler-hinweis="">{tt(h)}</p>)}
              <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.annahme)}</p>
              <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={S.label}>{tt("Grund")}</span>
                <input className="tb-feld-text" style={S.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
                  onChange={(e) => setGrund(e.target.value)} data-regler-grund="" /></label>
              {!grundOk ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.grund_fehlt)}</p> : null}
              <div style={S.knoepfe}>
                {gesperrt || nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={S.gross} data-regler-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft} title={!simAktuell ? tt("Erst simulieren — das Ergebnis muss zur aktuellen Einstellung passen") : !grundOk ? tt("Bitte einen Grund angeben") : undefined} onClick={uebernehmen}><LinienIcon name="check" size={18} />{tt("Übernehmen")}</button>}
                <button type="button" className="tb-knopf" style={S.gross} data-regler-geste="verwerfen" disabled={laeuft} onClick={verwerfen}><LinienIcon name="kreuz" size={18} />{tt("Verwerfen")}</button>
              </div>
            </div>
          ) : null}
          {vZeilen.length ? (
            <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-regler-versionen="">
              <p style={S.h4}>{tt("Versionen der Schwellen in Tagen")}</p>
              <ul style={{ ...S.liste, listStyle: "none", paddingInlineStart: 0 }}>
                {vZeilen.slice(0, 10).map((v) => (
                  <li key={v.version} style={S.versionZeile} data-regler-version={v.version}>
                    <span style={S.versionText}><span style={S.stark}>{v.version}</span> · {tt(v.art)} · {v.text}{v.grund ? ` — ${v.grund}` : ""}</span>
                    {v.kannZurueck && !gesperrt && !nurSehen ? <button type="button" className="tb-knopf" style={S.leise} data-regler-geste="zuruecksetzen"
                      disabled={laeuft} onClick={() => zuruecksetzen(v.version)}><LinienIcon name="zurueck" size={18} />{tt("Zurücksetzen")}</button> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// styles INLINE, les jetons du Cockpit (les mêmes que la partie du lot S).
// M10-V5 (04.12) porte visuelle 6 : DEUX graisses (400 / --fw-text, libellés et boutons compris), l'échelle --t-*, les jetons
// --sp-* / --bd / --r-* / --tap (jamais de px en dur), boutons à la hauteur des champs (primaire, secondaire, discret), icônes au trait.
// `teil` commence toujours par grid-column (le banc AUS/AN du lot T6a repère la sous-partie par ce début).
const KNOPF = { flex: "0 0 auto", minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
  fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" };
const S = Object.freeze({
  teil: { gridColumn: "1 / -1", display: "grid", gap: "var(--sp-3)", minWidth: 0, overflowWrap: "anywhere", paddingBlockStart: "var(--sp-3)", borderTop: "var(--bd)" },
  kopf: { display: "flex", alignItems: "center", gap: "var(--sp-2)", width: "100%", minHeight: "var(--tap)", padding: "0 var(--sp-1)", textAlign: "start",
    background: "transparent", borderColor: "transparent", boxShadow: "none", borderRadius: "var(--r-s)", color: "var(--tinte)",
    fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", justifyContent: "flex-start" },
  inhalt: { display: "grid", gap: "var(--sp-3)", minWidth: 0 },
  raster: { display: "grid", gap: "var(--sp-3)", minWidth: 0, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 11rem), 1fr))", alignItems: "end" },
  label: { fontWeight: "var(--fw-text)" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche-hoch)", color: "var(--tinte)",
    border: "var(--bd-soft)", borderRadius: "var(--r-m)" },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.45 },
  h4: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)", lineHeight: 1.4 },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  stark: { fontWeight: "var(--fw-text)", fontVariantNumeric: "tabular-nums" },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  gross: KNOPF,
  simulieren: { ...KNOPF, justifySelf: "start" },
  leise: { ...KNOPF, background: "transparent", borderColor: "transparent", boxShadow: "none", color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box" },
  zahl: { minHeight: "var(--tap)", width: "8rem", maxWidth: "100%", boxSizing: "border-box", textAlign: "right" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-1) var(--sp-3)", minWidth: 0,
    paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)" },
  versionText: { flex: "1 1 14rem", minWidth: 0, margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
});
