// ============================================================
//  NETZ · « ALLES AUF STUFE 3 AUSSER LOHN UND GELD » (M10, 04.12, lot T14 ; clé client netz:stufe3_vorschlag_1204, AUS).
//  Un bloc REPLIÉ de la « Steuerung des Netzes » (NetzSteuerung.jsx le monte sous la clé AN seulement, Leitung seule — le
//  serveur reste la garde). Ouvert : la proposition du SERVEUR (netz_stufe3_vorschlag) — combien de Schritte passent à Stufe 3,
//  lesquels restent à 1 et pourquoi (Lohn, Geld, Unterschrift, nicht umkehrbar, extra) —, puis :
//   · « Simulieren » (OBLIGATOIRE) — le jumeau rejoue 4 semaines réelles avec les lignes de la proposition ; la simulation est
//     annoncée au serveur (netz_steuerung_simulation_melden, réglages {}) ;
//   · « Übernehmen » — netz_stufe3_uebernehmen (versionné ; Leitung, motif, version, simulation et garde-fous jugés AU SERVEUR) ;
//   · « Zurücksetzen » — un clic : netz_stufe3_zurueck, les niveaux d'avant reviennent (nouvelle version).
//  Clé AUS : rien n'est monté, rien n'est lu. Textes en allemand ; jetons du thème en ligne ; cibles ≥ 44 px.
//  Bancs : `start` (la proposition, aucune lecture), `repo`, `steuerungRepo`.
// ============================================================
import { useEffect, useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { simuliereEinstellung } from "../../../lib/zwilling/reglerSimulation.js";
import { ergebnisKurz, ergebnisZeilen, GRUND_MIN, GRUND_MAX } from "../netzSteuerung.js";
import { stufe3Repository, vorschlagLesen, vorschlagZeilen, bleibenGruppen, vorschlagEntwurf, stufe3Fehler, STUFE3_TEXT as T } from "../netzStufe3.js";

const mitStand = (kurz, verlauf) => (verlauf && typeof verlauf.stand === "string" ? { ...kurz, verlauf_stand: verlauf.stand, verlauf_tage: verlauf.tage ?? 28 } : kurz);
const diffText = (d) => (d === null || d === undefined ? "" : d > 0 ? ` (+${d})` : d < 0 ? ` (${d})` : "");

/** @param {{ verlauf: object|null, modelle?: object[], steuerungRepo: object, repo?: object, start?: object|null, startOffen?: boolean,
 *           onGeaendert?: Function }} props */
export default function NetzStufe3Teil({ verlauf, modelle = [], steuerungRepo, repo = stufe3Repository, start = null, startOffen = false, onGeaendert = null } = {}) {
  const basis = useId();
  const [offen, setOffen] = useState(() => startOffen === true);
  const [v, setV] = useState(() => (start ? vorschlagLesen(start) : undefined));   // undefined : pas lu ; null : nicht gelesen
  const [gesperrt, setGesperrt] = useState(null);
  const [grund, setGrund] = useState("");
  const [sim, setSim] = useState(null);   // { stand, id, zeilen }
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);

  const laden = async () => {
    let r;
    try { r = await repo.vorschlag(); } catch { r = null; }
    if (r && istFehler(r)) { const f = stufe3Fehler(r); if (f.gesperrt) setGesperrt(f.text); setV(null); return; }
    const x = vorschlagLesen(r);
    if (x && x.aus) { setGesperrt(T.aus); setV(null); return; }
    setV(x);
  };
  useEffect(() => {
    if (!offen || v !== undefined) return undefined;
    let ab = false;
    Promise.resolve().then(() => { if (!ab) laden(); });
    return () => { ab = true; };
  }, [offen]);   // eslint-disable-line react-hooks/exhaustive-deps

  const grundOk = grund.trim().length >= GRUND_MIN && grund.trim().length <= GRUND_MAX;
  const stand = v ? JSON.stringify([v.version, v.zeilen]) : null;
  const simAktuell = !!(sim && sim.id && sim.stand === stand);

  const fehler = async (res) => {
    const f = stufe3Fehler(res);
    if (f.gesperrt) setGesperrt(f.text);
    if (f.neuLaden) { setSim(null); await laden(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const fertig = async (text) => {
    setSim(null); setGrund("");
    await laden();
    if (typeof onGeaendert === "function") await onGeaendert();
    setMeldung({ fehler: false, text });
  };
  const simulieren = async () => {
    if (!v || !v.zeilen.length || laeuft) return;
    if (!verlauf || typeof verlauf.stichtag !== "string") { setMeldung({ fehler: true, text: tt(T.verlauf_fehlt) }); return; }
    setLaeuft(true); setMeldung(null);
    try {
      const e = vorschlagEntwurf(verlauf, v);
      const ergebnis = simuliereEinstellung(verlauf, e.alt, e.neu, { stichtag: verlauf.stichtag });
      let r;
      try { r = await steuerungRepo.simulationMelden({ werte: e.p_werte, stufen: e.p_stufen, version: v.version, ergebnis: mitStand(ergebnisKurz(ergebnis), verlauf) }); }
      catch { r = { fehler: T.nicht_gespeichert, code: null }; }
      if (istFehler(r)) { setSim(null); await fehler(r); return; }
      setSim({ stand, id: r && r.simulation_id ? r.simulation_id : null, zeilen: ergebnisZeilen(ergebnis).filter((z) => z.diff) });
      setMeldung({ fehler: false, text: tt(T.simuliert) });
    } finally { setLaeuft(false); }
  };
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk || laeuft) return;
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await repo.uebernehmen({ grund: grund.trim(), version: v.version, simulation: sim.id }); } catch { r = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) { await fehler(r); return; }
    await fertig(`${tt(T.uebernommen)} ${r && r.version}.`);
  };
  const zuruecksetzen = async () => {
    if (!v || !v.aktiv || laeuft) return;
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await repo.zurueck({ grund: `Zurückgesetzt („Alles auf Stufe 3“, Version ${v.aktiv.version})`, version: v.version }); } catch { r = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) { await fehler(r); return; }
    await fertig(`${tt(T.zurueck)} ${r && r.version}.`);
  };

  const zeilen = v ? vorschlagZeilen(v) : [];
  const gruppen = v ? bleibenGruppen(v, modelle) : [];
  return (
    <div style={S.teil} data-anker="tagesbericht.netz.stufe3" data-stufe3="teil">
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf" style={S.knopf} aria-expanded={offen} aria-controls={`${basis}-inhalt`} data-stufe3-geste="oeffnen"
          onClick={() => setOffen((o) => !o)}>{tt(T.titel)}</button>
      </div>
      {offen ? (
        <div id={`${basis}-inhalt`} style={S.teil}>
          <p className="tb-hinweis" style={S.muted}>{tt(T.was)}</p>
          {gesperrt ? <p className="tb-fehler" data-stufe3-gesperrt="">{tt(gesperrt)}</p> : null}
          {v === undefined && !gesperrt ? <p className="tb-hinweis" data-stufe3-laedt="">{tt("Bitte warten …")}</p> : null}
          {v === null && !gesperrt ? <p className="tb-hinweis" style={S.muted} data-stufe3-nicht-gelesen="">{tt(T.nicht_gelesen)}</p> : null}
          <div aria-live="polite" aria-atomic="true">
            {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-stufe3-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
          </div>
          {v ? (
            <div style={S.bereich} data-stufe3-vorschlag="">
              <ul style={S.liste}>{zeilen.map((z) => <li key={z.key} style={S.text} data-stufe3-zeile={z.key}>{tt(z.text)}</li>)}</ul>
              {v.stufen_an === false ? <p className="tb-hinweis" style={S.muted}>{tt(T.stufen_aus)}</p> : null}
              {gruppen.length ? (
                <details style={S.details} data-stufe3-bleiben="">
                  <summary style={S.summary}>{tt("Welche Schritte bleiben auf Stufe 1 — und warum")}</summary>
                  <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }}>
                    {gruppen.map((g) => (
                      <p key={g.grund} style={S.text} data-stufe3-grund={g.grund}><b>{tt(g.text)}</b> ({g.schritte.length}): {g.schritte.join(", ")}</p>
                    ))}
                  </div>
                </details>
              ) : null}
              {v.aktiv ? (
                <div style={S.knoepfe}>
                  <p style={{ ...S.text, flex: "1 1 220px", minWidth: 0 }} data-stufe3-aktiv={v.aktiv.version}>{tt(T.aktiv)} <b>{v.aktiv.version}</b> ({v.aktiv.schritte} {tt("Schritte")})</p>
                  {gesperrt ? null : <button type="button" className="tb-knopf" style={S.gross} data-stufe3-geste="zuruecksetzen" disabled={laeuft} onClick={zuruecksetzen}>↩ {tt("Zurücksetzen")}</button>}
                </div>
              ) : null}
              {!v.zeilen.length ? <p className="tb-hinweis" style={S.muted} data-stufe3-nichts="">{tt(T.nichts)}</p> : null}
              {v.zeilen.length && !gesperrt && (!v.aktiv || v.anzahl.steigen > 0 || v.anzahl.sinken > 0) ? (
                <>
                  <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label">{tt("Grund (Pflicht)")}</span>
                    <input className="tb-feld-text" style={S.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
                      onChange={(e) => setGrund(e.target.value)} data-stufe3-grund-feld="" /></label>
                  {!grundOk ? <p className="tb-hinweis" style={S.muted}>{tt(T.grund_fehlt)}</p> : null}
                  {sim && sim.zeilen && simAktuell ? (
                    <ul style={S.liste} data-stufe3-ergebnis="">
                      {sim.zeilen.length ? sim.zeilen.map((z) => <li key={z.text} style={S.text}>{tt(z.text)}: {String(z.alt)} → {String(z.neu)}{diffText(z.diff)}</li>)
                        : <li style={S.text}>{tt("Keine Änderung in den letzten vier Wochen.")}</li>}
                    </ul>
                  ) : null}
                  <div style={S.knoepfe}>
                    <button type="button" className="tb-knopf" style={S.gross} data-stufe3-geste="simulieren" disabled={laeuft} onClick={simulieren}>▶ {tt("Simulieren")}</button>
                    <button type="button" className="tb-knopf-prim" style={S.gross} data-stufe3-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft}
                      title={!simAktuell ? tt(T.sim_fehlt) : !grundOk ? tt(T.grund_fehlt) : undefined} onClick={uebernehmen}>✔ {tt("Übernehmen")}</button>
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// styles INLINE, les jetons du Cockpit (les mêmes que la carte du lot S)
const S = Object.freeze({
  teil: { display: "grid", gap: "var(--sp-3)", minWidth: 0, overflowWrap: "anywhere" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)" },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  muted: { color: "var(--tx-muted)" },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  details: { minWidth: 0 },
  summary: { minHeight: "44px", display: "flex", alignItems: "center", cursor: "pointer", fontSize: "var(--fs-sm)", fontWeight: 700, color: "var(--tinte)" },
  knoepfe: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  knopf: { minHeight: "44px", maxWidth: "100%" },
  gross: { flex: "1 1 140px", minHeight: "52px", fontSize: "var(--fs-md)" },
  eingabe: { minHeight: "44px", width: "100%", boxSizing: "border-box" },
});
