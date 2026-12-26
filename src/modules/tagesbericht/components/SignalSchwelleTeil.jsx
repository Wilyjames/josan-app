// ============================================================
//  ZWILLING · « SCHWELLE EINES SIGNALS » (lot S, M10 04.12 ; clé zwilling:signal_schwelle_1204, Leitung seule).
//  Une partie de la carte « 🧪 Einstellung testen » du lot R (NetzRegelTest.jsx la monte quand « Was ändern? » = Schwelle, sous
//  la clé AN seulement) : choisir un signal (Glocke / Ereignis des 4 dernières semaines), une Wartezeit en heures, « Simulieren »
//  (signalSchwelle.js : calcul au clic, AUCUN appel) → la différence (départs en plus / en moins, retardés, étapes ouvertes,
//  charge par fonction), puis :
//   · « Übernehmen » — netz_signal_schwelle_anwenden (1 appel ; versionné, annulable ; Leitung jugée AU SERVEUR) ;
//   · « Verwerfen » — rien n'est envoyé ; « Zurücksetzen » — un clic, une version neuve, la Schwelle d'avant revient.
//  Lecture des Schwellen en vigueur au MONTAGE de la partie (la carte est ouverte, le choix fait) — jamais au rendu du Cockpit ;
//  « nicht gelesen » quand elles manquent, jamais « in Ordnung ».
// ============================================================
import { useEffect, useId, useMemo, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { schwelleRepository } from "../zwillingSignalSchwelle.js";
import { entwurfLeeren } from "../zwillingEntwurf.js";
import { schwelleSignale, geltendeSchwelle, schwelleAenderung, schwelleVergleich, schwelleText, schwelleZeilen, schwelleLastZeilen,
  schwelleFehler, schwelleVersionZeilen, SCHWELLE_TEXT as T, SCHWELLE_MAX_STUNDEN } from "../signalSchwelle.js";
import { zwillingSignalReglerAn } from "../zwillingSignalRegler.js";   // lot T6a (M10-A7, 04.12) : clé zwilling:signal_regler_1204
import SignalReglerTeil from "./SignalReglerTeil.jsx";               import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";   // lot T6a

// der Grund ist freiwillig (lib/grundFrei.js)
const GRUND_MAX = 300;
const std = (n) => (n === 0 ? tt("keine") : `${n} ${tt(n === 1 ? "Stunde" : "Stunden")}`);

/** @param {{ verlauf, artWahl?, entwurf?, funktionen?, repo?, start?, onVerwerfen? }} props
 *  `artWahl` : le champ « Was ändern? » de la carte du lot R (pour revenir aux autres choix) ;
 *  `entwurf` : { signal, wert, quelle, beleg } (brouillon d'un autre lot) ; `start` (bancs) : la réponse de lecture — aucune lecture. */
export default function SignalSchwelleTeil({ verlauf, artWahl = null, entwurf = null, funktionen = [], repo = schwelleRepository, start = null, onVerwerfen = null } = {}) {
  const basis = useId();
  const [schwellen, setSchwellen] = useState(() => (start ? start : undefined));   // undefined : pas lu ; null : nicht gelesen
  const [gesperrt, setGesperrt] = useState(null), nurSehen = tiefZu();
  const [signal, setSignal] = useState(() => (entwurf && entwurf.signal) || "");
  const [wert, setWert] = useState(() => (entwurf && entwurf.wert !== "" && entwurf.wert != null ? String(entwurf.wert) : ""));
  const [sim, setSim] = useState(null);   // { schluessel, a, r }
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const quelle = (entwurf && entwurf.quelle) || "hand";

  const laden = async () => {
    let s;
    try { s = await repo.lesen(); } catch { s = null; }
    if (s && istFehler(s)) { const f = schwelleFehler(s); if (f.gesperrt) setGesperrt(f.text); setSchwellen(null); return; }
    setSchwellen(s && typeof s === "object" && Array.isArray(s.schwellen) ? s : null);
  }; useTabellenRuf(/^netz_signal_(schwellen|regler)$/, laden, schwellen !== undefined);
  useEffect(() => {
    if (schwellen !== undefined) return undefined;
    let ab = false;
    Promise.resolve().then(() => { if (!ab) laden(); });
    return () => { ab = true; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const signale = useMemo(() => schwelleSignale(verlauf, schwellen && schwellen.schwellen), [verlauf, schwellen]);
  const sig = signal || signale[0] || "";
  const gilt = schwellen ? geltendeSchwelle(schwellen, sig) : null;
  const wertJetzt = wert === "" ? (gilt ? String(gilt.stunden) : "") : wert;
  const roh = { art: "signal_schwelle", signal: sig, wert: wertJetzt === "" ? NaN : Number(wertJetzt), quelle, beleg: entwurf && entwurf.beleg ? entwurf.beleg : null };
  const schluessel = JSON.stringify([sig, wertJetzt, schwellen ? gilt.version : null]);
  const simAktuell = !!(sim && sim.schluessel === schluessel && sim.r && !sim.r.fehler);
  const grundOk = grundFrei(grund);

  const simulieren = () => {
    if (!schwellen) { setMeldung({ fehler: true, text: tt(T.schwellen_nicht_gelesen) }); return; }
    const a = schwelleAenderung(roh, schwellen);
    const r = a.fehler ? { fehler: a.fehler, gleich: !!a.gleich, nichtVerfuegbar: !!a.typ } : schwelleVergleich(verlauf, a);
    setSim({ schluessel, a, r });
    if (!r.fehler) { setGrund((g) => g || (quelle === "lernen" ? "Vorschlag aus der Messung" : "")); setMeldung({ fehler: false, text: tt(T.simuliert) }); } else setMeldung(null);
  };
  const fehler = async (res) => {
    const f = schwelleFehler(res);
    if (f.gesperrt) setGesperrt(f.text);
    if (f.neuLaden) { setSim(null); await laden(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const fertig = async (text) => {
    entwurfLeeren(); setSim(null); setGrund(""); setWert("");
    await laden();
    setMeldung({ fehler: false, text });
  };
  // ÜBERNEHMEN : le seul geste qui écrit
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk || laeuft) return;
    const { a, r } = sim;
    setLaeuft(true); setMeldung(null);
    let res;
    try {
      res = await repo.anwenden({ entwurf: { art: "signal_schwelle", signal: a.signal, wert: a.wert, quelle: a.quelle }, grund: grundSatz(grund), stand: a.stand, ergebnis: r.ergebnis });
    } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(T.uebernommen)} ${res && res.version}.`);
  };
  const verwerfen = () => {
    setSim(null); setGrund(""); setWert(""); setMeldung({ fehler: false, text: tt(T.verworfen) });
    if (typeof onVerwerfen === "function") onVerwerfen();
  };
  const zuruecksetzen = async (v) => {
    if (laeuft) return;
    setLaeuft(true); setMeldung(null);
    let res;
    try { res = await repo.zurueck({ version: v, grund: `Zurückgesetzt (Version ${v})` }); } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(T.zurueck)} ${res && res.version}.`);
  };

  const feld = (label, kind, k) => <label className="tb-feld" style={{ minWidth: 0 }} data-schwelle-feld={k}><span className="tb-feld-label">{tt(label)}</span>{kind}</label>;
  const r = sim ? sim.r : null;
  const zeilen = r && !r.fehler ? schwelleZeilen(r) : [];
  const last = r && !r.fehler ? schwelleLastZeilen(r, { funktionen }) : [];
  const vZeilen = schwellen ? schwelleVersionZeilen(schwellen) : [];

  return (
    <div style={S.teil} data-schwelle="teil">
      <div style={S.raster}>
        {artWahl}
        {schwellen && signale.length ? feld("Signal", (
          <JosanWahl className="tb-feld-text" name={`${basis}-signal`} value={sig} onChange={(e) => { setSignal(e.target.value); setWert(""); setMeldung(null); }} data-schwelle-wahl="signal">
            {signale.map((s) => <option key={s} value={s}>{s}</option>)}
          </JosanWahl>), "signal") : null}
        {schwellen && signale.length ? feld(`Wartezeit (Stunden, 0–${SCHWELLE_MAX_STUNDEN})`, (
          <input className="tb-feld-text" style={S.eingabe} type="number" inputMode="numeric" min={0} max={SCHWELLE_MAX_STUNDEN}
            name={`${basis}-stunden`} value={wertJetzt} onChange={(e) => { setWert(e.target.value); setMeldung(null); }} data-schwelle-zahl="stunden" />), "stunden") : null}
        {schwellen && signale.length ? <button type="button" className="tb-knopf-prim" style={{ ...S.gross, width: "100%" }} data-schwelle-geste="simulieren" disabled={laeuft} onClick={simulieren}>▶ {tt("Simulieren")}</button> : null}
      </div>
      <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.was)}</p>
      {gesperrt ? <p className="tb-fehler" data-schwelle-gesperrt="">{tt(gesperrt)}</p> : null}
      {schwellen === undefined && !gesperrt ? <p className="tb-hinweis" data-schwelle-laedt="">{tt("Bitte warten …")}</p> : null}
      {schwellen === null && !gesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-schwelle-nicht-gelesen="">{tt(T.schwellen_nicht_gelesen)}</p> : null}
      {schwellen && !signale.length ? <p className="tb-hinweis" data-schwelle-leer="">{tt("Keine Glocke und kein Ereignis in den letzten vier Wochen — nichts einzustellen.")}</p> : null}
      {schwellen && sig ? <p style={S.text} data-schwelle-gilt={gilt.stunden}>{tt("Gilt jetzt")}: <b>{std(gilt.stunden)}</b></p> : null}
      <div aria-live="polite" aria-atomic="true">
        {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-schwelle-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
        {r && r.fehler ? <p className={r.nichtVerfuegbar || r.gleich ? "tb-hinweis" : "tb-fehler"} data-schwelle-fehler={r.gleich ? "gleich" : r.nichtGelesen ? "nicht-gelesen" : r.nichtVerfuegbar ? "nicht-verfuegbar" : "fehler"}>{tt(r.fehler)}</p> : null}
      </div>
      {r && !r.fehler ? (
        <div style={S.bereich} data-schwelle-ergebnis="">
          <p style={S.satz} data-schwelle-aenderung="">{schwelleText(sim.a)}</p>
          <ul style={S.liste} data-schwelle-zeilen="">{zeilen.map((z) => <li key={z.key} style={S.text} data-schwelle-zeile={z.key}>{tt(z.text)}</li>)}</ul>
          {last.length ? <>
            <p style={{ ...S.text, fontWeight: 700 }}>{tt("Belastung je Funktion (vorher → nachher)")}</p>
            <ul style={S.liste} data-schwelle-last="">{last.map((z) => <li key={z.key} style={S.text}>{z.text}</li>)}</ul>
          </> : null}
          {r.hinweise.map((h) => <p key={h} className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-schwelle-hinweis="">{tt(h)}</p>)}
          <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.annahme)}</p>
          <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label">{tt("Grund")}</span>
            <input className="tb-feld-text" style={S.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
              onChange={(e) => setGrund(e.target.value)} data-schwelle-grund="" /></label>
          {!grundOk ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.grund_fehlt)}</p> : null}
          <div style={S.knoepfe}>
            {gesperrt || nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={S.gross} data-schwelle-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft} title={!simAktuell ? tt("Erst simulieren — das Ergebnis muss zur aktuellen Schwelle passen") : !grundOk ? tt("Bitte einen Grund angeben") : undefined} onClick={uebernehmen}>✔ {tt("Übernehmen")}</button>}
            <button type="button" className="tb-knopf" style={S.gross} data-schwelle-geste="verwerfen" disabled={laeuft} onClick={verwerfen}>✖ {tt("Verwerfen")}</button>
          </div>
        </div>
      ) : null}
      {r && r.fehler && entwurf && entwurf.signal ? <div style={S.knoepfe}><button type="button" className="tb-knopf" style={S.gross} data-schwelle-geste="verwerfen" onClick={verwerfen}>✖ {tt("Verwerfen")}</button></div> : null}
      {vZeilen.length ? (
        <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-schwelle-versionen="">
          <p style={{ ...S.text, fontWeight: 700 }}>{tt("Versionen der Schwellen")}</p>
          <ul style={{ ...S.liste, listStyle: "none", paddingInlineStart: 0 }}>
            {vZeilen.slice(0, 10).map((v) => (
              <li key={v.version} style={S.versionZeile} data-schwelle-version={v.version}>
                <span style={{ ...S.text, flex: "1 1 220px", minWidth: 0 }}><b>{v.version}</b> · {tt(v.art)} · {v.text}{v.grund ? ` — ${v.grund}` : ""}</span>
                {v.kannZurueck && !gesperrt && !nurSehen ? <button type="button" className="tb-knopf" style={{ ...S.gross, flex: "0 1 auto" }} data-schwelle-geste="zuruecksetzen"
                  disabled={laeuft} onClick={() => zuruecksetzen(v.version)}>↩ {tt("Zurücksetzen")}</button> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {zwillingSignalReglerAn() ? <SignalReglerTeil /> : null /* lot T6a : seuils en jours et priorité — AUS = rien, à l'octet */}
    </div>
  );
}

// styles INLINE, les jetons du Cockpit (les mêmes que la carte du lot R)
const S = Object.freeze({
  teil: { gridColumn: "1 / -1", display: "grid", gap: "var(--sp-3)", minWidth: 0, overflowWrap: "anywhere" },
  raster: { display: "grid", gap: "var(--sp-3)", minWidth: 0, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", alignItems: "end" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)" },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  gross: { flex: "1 1 140px", minHeight: "52px", fontSize: "var(--fs-md)" },
  eingabe: { minHeight: "44px", width: "100%", boxSizing: "border-box" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, paddingBlock: "var(--sp-1)", borderBottom: "1px solid var(--linie)" },
});
