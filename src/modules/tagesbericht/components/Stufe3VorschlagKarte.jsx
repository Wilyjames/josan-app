// ============================================================
//  NETZ · carte « Alles auf Stufe 3 außer Lohn und Geld » (lot T14, M10-A3 04.12). Fichier NEUF, monté par UNE ligne du
//  Cockpit sous la clé netz:stufe3_vorschlag_1204 (AUS : jamais monté) pour la Leitung.
//  · rien n'est lu avant « Vorschlag laden » (1 lecture : netz_stufe3_vorschlag) ;
//  · « Simulieren » : le jumeau rapide (lot P) rejoue les 4 dernières semaines avec la liste du serveur — 1 lecture du
//    verlauf, 0 écriture ; puis la simulation est ANNONCÉE (netz_steuerung_simulation_melden, le chemin de la Steuerung) ;
//  · « Übernehmen » : 1 appel netz_stufe3_vorschlag_uebernehmen (le serveur recalcule la liste, écrit UNE version) ;
//  · « Zurücksetzen » : netz_stufe3_vorschlag_zuruecksetzen — la descente exacte des lignes reprises (une version neuve).
//  Le calcul s'arrête au démontage et sur « Abbrechen » (AbortController) ; aucun minuteur ne reste ouvert.
// ============================================================
import { useEffect, useRef, useState } from "react"; import { grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { steuerungRepository } from "../netzVorschlaege.js";
import { entwurfAuswerten, ergebnisKurz, ergebnisZeilen } from "../netzSteuerung.js";
import { simulierenZerlegt, altCacheNeu } from "../../../lib/zwilling/reglerSimulationSchnell.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";
import { stufe3Repository, stufe3Fehler, vorschlagSicht, vorschlagLesbar, vorschlagEntwurf, gleicheListe, grundGueltig, weitere,
  STUFE3_TEXT as T, VORSCHLAG_GRUND_MAX } from "../stufe3Vorschlag.js";

// Présentation (porte visuelle 04.12) : les classes du Planungsassistant (pa2, pa2-btn, pa2-block, pa2-liste, pa2-zeile,
// pa2-hinweis), deux graisses par carte (le texte courant, --fw-stark), jetons --t-* / --sp-*, aucune icône isolée.
const S = Object.freeze({
  karte: { margin: 0, fontSize: "var(--t-text)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, flex: "1 1 220px", fontSize: "var(--t-kopf)", fontWeight: "var(--fw-stark)", color: "var(--tinte)", lineHeight: 1.3 },
  h4: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-stark)", color: "var(--tinte)" },
  satz: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-stark)", color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--t-text)", color: "var(--tinte)", lineHeight: 1.5 },
  liste: { margin: 0, padding: 0, listStyle: "none" },
  zeile: { justifyContent: "space-between", fontSize: "var(--t-text)", color: "var(--tinte)" },
  was: { flex: "1 1 auto", minWidth: 0, lineHeight: 1.45 },
  wert: { flex: "0 0 auto", color: "var(--tx-muted)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  grund: { flex: "1 1 100%", color: "var(--tx-muted)", fontSize: "var(--t-klein)" },
  reihe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center", minWidth: 0 },
  feld: { display: "grid", gap: "var(--sp-1)", minWidth: 0, maxWidth: "40rem", fontSize: "var(--t-klein)", fontWeight: "var(--fw-stark)", color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", minWidth: 0, boxSizing: "border-box", font: "inherit", fontSize: "var(--t-text)", fontWeight: "normal",
    padding: "0 var(--sp-3)", color: "var(--tinte)", background: "var(--flaeche)", border: "var(--bd)", borderRadius: "var(--r-s)" },
});
const mitStand = (kurz, verlauf) => (verlauf && typeof verlauf.stand === "string" ? { ...kurz, verlauf_stand: verlauf.stand, verlauf_tage: verlauf.tage ?? 28 } : kurz);

/** @param {{ modelle?, repo?, steuerungRepo?, simulieren? }} props — `repo`, `steuerungRepo`, `simulieren` : bancs. */
export default function Stufe3VorschlagKarte({ modelle = [], repo = stufe3Repository, steuerungRepo = steuerungRepository, simulieren = simulierenZerlegt } = {}) {
  const [antwort, setAntwort] = useState(null);     // null = fermé ; { fehler } ; réponse du serveur
  const [laeuft, setLaeuft] = useState(false);
  const [rechnet, setRechnet] = useState(false);
  const [grund, setGrund] = useState("");
  const [sim, setSim] = useState(null);             // { stand, id, zeilen }
  const nurSehen = tiefZu(), [meldung, setMeldung] = useState(null);     // { fehler, text }
  const [frage, setFrage] = useState(false);
  const steuer = useRef({ ctrl: null, cache: null, lebt: true });
  useEffect(() => {
    const s = steuer.current; s.lebt = true;
    return () => { s.lebt = false; if (s.ctrl) s.ctrl.abort(); s.ctrl = null; };
  }, []);

  const lesbar = vorschlagLesbar(antwort);
  const sicht = lesbar ? vorschlagSicht(antwort, { modelle }) : null;
  const grundOk = grundGueltig(grund);
  const simAktuell = !!(sim && lesbar && sim.stand === antwort.stand && sim.id);

  const laden = async () => {
    setLaeuft(true); setSim(null); setFrage(false);
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: T.gelesen_nicht, code: null }; }
    if (!steuer.current.lebt) return;
    setAntwort(istFehler(r) || !vorschlagLesbar(r) ? { fehler: istFehler(r) ? stufe3Fehler(r).text : T.gelesen_nicht } : r);
    setLaeuft(false);
  };
  const zu = () => { if (steuer.current.ctrl) steuer.current.ctrl.abort(); setAntwort(null); setSim(null); setMeldung(null); setFrage(false); };
  const fehler = async (r) => {
    const f = stufe3Fehler(r);
    setMeldung({ fehler: true, text: f.text });
    if (f.neuLaden) await laden();
  };
  const abbrechen = () => { if (steuer.current.ctrl) steuer.current.ctrl.abort(); };

  const simulierenKlick = async () => {
    if (!lesbar || !sicht.anzahl || !grundOk) return;
    const s = steuer.current;
    setLaeuft(true); setRechnet(true); setMeldung(null); setSim(null);
    try {
      let verlauf;
      try { verlauf = await steuerungRepo.verlauf(28); } catch { verlauf = { fehler: T.sim_nicht, code: null }; }
      if (!s.lebt) return;
      if (istFehler(verlauf) || !verlauf || !verlauf.einstellungen) { setMeldung({ fehler: true, text: T.sim_nicht }); return; }
      if (verlauf.einstellungen.version !== antwort.version) { setMeldung({ fehler: true, text: T.konflikt }); await laden(); return; }
      const a = entwurfAuswerten(verlauf, vorschlagEntwurf(antwort));
      if (!gleicheListe(a.p_stufen, antwort.stufen) || Object.keys(a.p_werte).length) { setMeldung({ fehler: true, text: T.konflikt }); await laden(); return; }
      const ctrl = new AbortController(); s.ctrl = ctrl;
      if (!s.cache) s.cache = altCacheNeu();
      let z;
      try { z = await simulieren({ verlauf, alt: a.alt, neu: a.neu, stichtag: verlauf.stichtag, signal: ctrl.signal, cache: s.cache }); }
      catch { z = null; }
      if (s.ctrl === ctrl) s.ctrl = null;
      if (!s.lebt) return;
      if (!z || !z.ergebnis) { setMeldung({ fehler: !(z && z.abgebrochen), text: z && z.abgebrochen ? T.abgebrochen : T.sim_nicht }); return; }
      let r;
      try { r = await steuerungRepo.simulationMelden({ werte: {}, stufen: antwort.stufen, version: antwort.version, ergebnis: mitStand(ergebnisKurz(z.ergebnis), verlauf) }); }
      catch { r = { fehler: T.nicht_gespeichert, code: null }; }
      if (!s.lebt) return;
      if (istFehler(r) || !r || !r.simulation_id) { setMeldung({ fehler: true, text: T.sim_nicht }); return; }
      setSim({ stand: antwort.stand, id: r.simulation_id, zeilen: ergebnisZeilen(z.ergebnis).filter((x) => x.alt !== x.neu && x.alt !== undefined && x.neu !== undefined) });   // seules les lignes qui changent
      setMeldung({ fehler: false, text: T.simuliert });
    } finally { if (s.lebt) { setLaeuft(false); setRechnet(false); } }
  };
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk) return;
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await repo.uebernehmen({ stand: antwort.stand, grund: grundSatz(grund), version: antwort.version, simulation: sim.id }); }
    catch { r = { fehler: T.nicht_gespeichert, code: null }; }
    if (!steuer.current.lebt) return;
    if (istFehler(r)) { setLaeuft(false); await fehler(r); return; }
    setSim(null); setGrund("");
    await laden();
    if (steuer.current.lebt) setMeldung({ fehler: false, text: `${tt(T.uebernommen)} ${r && r.version != null ? r.version : ""}.` });
  };
  const zurueck = async () => {
    if (!sicht || !sicht.zurueck || !grundOk) return;
    setLaeuft(true); setMeldung(null); setFrage(false);
    let r;
    try { r = await repo.zuruecksetzen({ grund: grundSatz(grund), version: antwort.version }); }
    catch { r = { fehler: T.nicht_gespeichert, code: null }; }
    if (!steuer.current.lebt) return;
    if (istFehler(r)) { setLaeuft(false); await fehler(r); return; }
    setGrund("");
    await laden();
    if (steuer.current.lebt) setMeldung({ fehler: false, text: `${tt(T.zurueck_ok)} ${r && r.version != null ? r.version : ""}.` });
  };

  const zeilen = (liste, art) => liste.map((z, n) => (
    <li key={`${z.key}|${n}`} className="pa2-zeile" style={S.zeile} data-stufe3-zeile={art} data-grund={art === "bleibt" ? z.art : undefined}>
      <span style={S.was}>{z.text}: </span>
      <span style={S.wert}>{tt("Stufe")} {art === "hoch" ? `${z.von} → 3` : z.stufe}</span>
      {art === "bleibt" ? <span style={S.grund}>{tt(z.grund)}</span> : null}
    </li>));
  return (
    <div className="pa2" style={S.karte} data-cockpit="stufe3-vorschlag">
      <div style={S.kopf}>
        <h3 style={S.h}>{tt(T.titel)}</h3>
        {antwort ? <button type="button" className="pa2-btn" data-stufe3-geste="zu" onClick={zu}>{tt(T.zu)}</button> : null}
      </div>
      <p className="pa2-hinweis" style={S.text}>{tt(T.was)}</p>
      {!antwort ? (
        <div style={S.reihe}>
          <button type="button" className="pa2-btn pa2-btn-stark" disabled={laeuft} data-stufe3-geste="laden" onClick={laden}>{tt(T.laden)}</button>
        </div>
      ) : !lesbar ? (
        <>
          <p className="pa2-hinweis" role="status" data-stufe3-nicht-gelesen="">{tt(T.titel)}: {tt(T.nicht_gelesen)} — {tt(antwort.fehler || T.gelesen_nicht)}</p>
          <div style={S.reihe}>
            <button type="button" className="pa2-btn" disabled={laeuft} data-stufe3-geste="laden" onClick={laden}>{tt(T.neu_laden)}</button>
          </div>
        </>
      ) : (
        <div className="pa2-block" data-stufe3="vorschlag">
          <p style={S.satz} data-stufe3-satz="">{tt(sicht.satz)}</p>
          <p className="pa2-hinweis" data-stufe3-zaehlung="">{sicht.zaehlung}</p>
          {!sicht.paieJeSchritt ? <p className="pa2-hinweis" data-stufe3-hinweis="paie">{tt(T.paie_aus)}</p> : null}
          {sicht.grundUnter3 ? <p className="pa2-hinweis" data-stufe3-hinweis="grund">{tt(T.grundeinstellung)}</p> : null}
          {sicht.hoch.length ? (
            <div className="pa2-block">
              <h4 style={S.h4}>{tt("Steigt auf Stufe 3")}</h4>
              <ul className="pa2-liste" style={S.liste} data-stufe3="hoch">{zeilen(sicht.hoch, "hoch")}</ul>
              {sicht.hochWeitere ? <p className="pa2-hinweis">{tt(weitere(sicht.hochWeitere))}</p> : null}
            </div>
          ) : null}
          {sicht.bleibt.length ? (
            <div className="pa2-block">
              <h4 style={S.h4}>{tt("Bleibt, wie es ist")}</h4>
              <ul className="pa2-liste" style={S.liste} data-stufe3="bleibt">{zeilen(sicht.bleibt, "bleibt")}</ul>
              {sicht.bleibtWeitere ? <p className="pa2-hinweis">{tt(weitere(sicht.bleibtWeitere))}</p> : null}
            </div>
          ) : null}
          {sicht.anzahl || sicht.zurueck ? (
            <div className="pa2-block">
              <label style={S.feld}>{tt(T.grund)}
                <input type="text" style={S.eingabe} value={grund} maxLength={VORSCHLAG_GRUND_MAX} disabled={laeuft} data-stufe3="grund"
                  onChange={(e) => setGrund(e.target.value)} />
              </label>
            </div>
          ) : null}
          {sicht.anzahl ? (
            <div style={S.reihe}>
              {rechnet
                ? <button type="button" className="pa2-btn" data-stufe3-geste="abbrechen" onClick={abbrechen}>{tt(T.abbrechen)}</button>
                : <button type="button" className="pa2-btn" disabled={laeuft || !grundOk} title={!grundOk ? tt(T.grund_fehlt) : undefined}
                    data-stufe3-geste="simulieren" onClick={simulierenKlick}>{tt(T.simulieren)}</button>}
              {nurSehen ? <NurAnsehen klasse="pa2-hinweis" /> : <button type="button" className="pa2-btn pa2-btn-stark" disabled={laeuft || !simAktuell || !grundOk}
                title={!simAktuell ? tt(T.erst_simulieren) : !grundOk ? tt(T.grund_fehlt) : undefined} data-stufe3-geste="uebernehmen" onClick={uebernehmen}>{tt(T.uebernehmen)}</button>}
            </div>
          ) : null}
          {rechnet ? <p className="pa2-hinweis" role="status" data-stufe3-rechnet="">{tt(T.rechnet)}</p> : null}
          {sim && simAktuell ? (
            <div className="pa2-block">
              <h4 style={S.h4}>{tt(T.simuliert_titel)}</h4>
              <ul className="pa2-liste" style={S.liste} data-stufe3="simulation">
                {sim.zeilen.map((z) => <li key={z.text} className="pa2-zeile" style={S.zeile}><span style={S.was}>{tt(z.text)}: </span><span style={S.wert}>{String(z.alt)} → {String(z.neu)}</span></li>)}
              </ul>
            </div>
          ) : null}
          {sicht.zurueck && !nurSehen ? (
            <div style={S.reihe}>
              {!frage
                ? <button type="button" className="pa2-btn" disabled={laeuft || !grundOk} title={!grundOk ? tt(T.grund_fehlt) : undefined}
                    data-stufe3-geste="zurueck" onClick={() => setFrage(true)}>{tt(T.zuruecksetzen)} ({tt("Version")} {sicht.zurueck.von} → {sicht.zurueck.version})</button>
                : <>
                    <span style={S.text} role="status">{tt(T.zurueck_frage)}</span>
                    <button type="button" className="pa2-btn pa2-btn-stark" disabled={laeuft || !grundOk} title={!grundOk ? tt(T.grund_fehlt) : undefined} data-stufe3-geste="zurueck-ja" onClick={zurueck}>{tt("Ja, zurücksetzen")}</button>
                    <button type="button" className="pa2-btn" disabled={laeuft} data-stufe3-geste="zurueck-nein" onClick={() => setFrage(false)}>{tt("Nein")}</button>
                  </>}
            </div>
          ) : null}
          <p className="pa2-hinweis">{tt(T.jumeau)}</p>
        </div>
      )}
      {meldung ? <p className="pa2-hinweis" role="status" data-stufe3-meldung={meldung.fehler ? "fehler" : "ok"}>{tt(meldung.text)}</p> : null}
    </div>
  );
}
