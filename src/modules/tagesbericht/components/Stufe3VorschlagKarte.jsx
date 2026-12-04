// ============================================================
//  NETZ · carte « Alles auf Stufe 3 außer Lohn und Geld » (lot T14, M10-A3 04.12). Fichier NEUF, monté par UNE ligne du
//  Cockpit sous la clé netz:stufe3_vorschlag_1204 (AUS : jamais monté) pour la Leitung.
//  · rien n'est lu avant « Vorschlag laden » (1 lecture : netz_stufe3_vorschlag) ;
//  · « Simulieren » : le jumeau rapide (lot P) rejoue les 4 dernières semaines avec la liste du serveur — 1 lecture du
//    verlauf, 0 écriture ; puis la simulation est ANNONCÉE (netz_steuerung_simulation_melden, le chemin de la Steuerung) ;
//  · « Übernehmen » : 1 appel netz_stufe3_vorschlag_uebernehmen (le serveur recalcule la liste, écrit UNE version) ;
//  · « Zurücksetzen » : netz_steuerung_zurueck existant, sur la version d'avant (une version neuve).
//  Le calcul s'arrête au démontage et sur « Abbrechen » (AbortController) ; aucun minuteur ne reste ouvert.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { steuerungRepository } from "../netzVorschlaege.js";
import { entwurfAuswerten, ergebnisKurz, ergebnisZeilen } from "../netzSteuerung.js";
import { simulierenZerlegt, altCacheNeu } from "../../../lib/zwilling/reglerSimulationSchnell.js";
import { stufe3Repository, stufe3Fehler, vorschlagSicht, vorschlagLesbar, vorschlagEntwurf, gleicheListe, grundGueltig, weitere,
  STUFE3_TEXT as T, GRUND_PRAEFIX, VORSCHLAG_GRUND_MAX } from "../stufe3Vorschlag.js";

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  h4: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: 800, color: "var(--tinte)" },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  liste: { margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  li: { fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45, minWidth: 0 },
  reihe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center", minWidth: 0 },
  feld: { display: "grid", gap: "var(--sp-1)", minWidth: 0, fontSize: "var(--fs-sm)", fontWeight: 700, color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", minWidth: 0, boxSizing: "border-box", font: "inherit", fontWeight: 400, padding: "var(--sp-2)",
    color: "var(--tinte)", background: "var(--flaeche)", border: "1px solid var(--linie)", borderRadius: "var(--r1)" },
  knopf: { minHeight: "var(--tap)" },
  muted: { color: "var(--tx-muted)" },
});
const mitStand = (kurz, verlauf) => (verlauf && typeof verlauf.stand === "string" ? { ...kurz, verlauf_stand: verlauf.stand, verlauf_tage: verlauf.tage ?? 28 } : kurz);

/** @param {{ modelle?, repo?, steuerungRepo?, simulieren? }} props — `repo`, `steuerungRepo`, `simulieren` : bancs. */
export default function Stufe3VorschlagKarte({ modelle = [], repo = stufe3Repository, steuerungRepo = steuerungRepository, simulieren = simulierenZerlegt } = {}) {
  const [antwort, setAntwort] = useState(null);     // null = fermé ; { fehler } ; réponse du serveur
  const [laeuft, setLaeuft] = useState(false);
  const [rechnet, setRechnet] = useState(false);
  const [grund, setGrund] = useState("");
  const [sim, setSim] = useState(null);             // { stand, id, zeilen }
  const [meldung, setMeldung] = useState(null);     // { fehler, text }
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
      setSim({ stand: antwort.stand, id: r.simulation_id, zeilen: ergebnisZeilen(z.ergebnis) });
      setMeldung({ fehler: false, text: T.simuliert });
    } finally { if (s.lebt) { setLaeuft(false); setRechnet(false); } }
  };
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk) return;
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await repo.uebernehmen({ stand: antwort.stand, grund: grund.trim(), version: antwort.version, simulation: sim.id }); }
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
    try { r = await steuerungRepo.zurueck({ version: sicht.zurueck.version, grund: `${GRUND_PRAEFIX}${T.zuruecksetzen} — ${grund.trim()}`.slice(0, 300) }); }
    catch { r = { fehler: T.nicht_gespeichert, code: null }; }
    if (!steuer.current.lebt) return;
    if (istFehler(r)) { setLaeuft(false); setMeldung({ fehler: true, text: String(r.code) === "55000" ? T.zurueck_steuerung : T.nicht_gespeichert }); return; }
    setGrund("");
    await laden();
    if (steuer.current.lebt) setMeldung({ fehler: false, text: `${tt(T.zurueck_ok)} ${r && r.version != null ? r.version : ""}.` });
  };

  return (
    <div style={S.karte} data-cockpit="stufe3-vorschlag">
      <div style={S.kopf}>
        <h3 style={S.h}>⏫ {tt(T.titel)}</h3>
        {antwort ? <button type="button" className="tb-knopf" style={S.knopf} data-stufe3-geste="zu" onClick={zu}>{tt(T.zu)}</button> : null}
      </div>
      <p style={S.text}>{tt(T.was)}</p>
      {!antwort ? (
        <button type="button" className="tb-knopf-prim" style={{ ...S.knopf, justifySelf: "start" }} disabled={laeuft} data-stufe3-geste="laden" onClick={laden}>{tt(T.laden)}</button>
      ) : !lesbar ? (
        <>
          <p className="tb-hinweis" role="status" data-stufe3-nicht-gelesen="">{tt(T.titel)}: {tt(T.nicht_gelesen)} — {tt(antwort.fehler || T.gelesen_nicht)}</p>
          <button type="button" className="tb-knopf" style={{ ...S.knopf, justifySelf: "start" }} disabled={laeuft} data-stufe3-geste="laden" onClick={laden}>{tt(T.neu_laden)}</button>
        </>
      ) : (
        <div style={{ display: "grid", gap: "var(--sp-3)", minWidth: 0 }} data-stufe3="vorschlag">
          <p style={S.satz} data-stufe3-satz="">{tt(sicht.satz)}</p>
          <p className="tb-hinweis" style={S.muted} data-stufe3-zaehlung="">{sicht.zaehlung}</p>
          {!sicht.paieJeSchritt ? <p className="tb-hinweis" style={S.muted} data-stufe3-hinweis="paie">{tt(T.paie_aus)}</p> : null}
          {sicht.grundUnter3 ? <p className="tb-hinweis" style={S.muted} data-stufe3-hinweis="grund">{tt(T.grundeinstellung)}</p> : null}
          {sicht.hoch.length ? (
            <div style={{ display: "grid", gap: "var(--sp-1)", minWidth: 0 }}>
              <h4 style={S.h4}>{tt("Steigt auf Stufe 3")}</h4>
              <ul style={S.liste} data-stufe3="hoch">
                {sicht.hoch.map((z) => <li key={z.key} style={S.li} data-stufe3-zeile="hoch">{z.text}: {tt("Stufe")} {z.von} → 3</li>)}
              </ul>
              {sicht.hochWeitere ? <p className="tb-hinweis" style={S.muted}>{tt(weitere(sicht.hochWeitere))}</p> : null}
            </div>
          ) : null}
          {sicht.bleibt.length ? (
            <div style={{ display: "grid", gap: "var(--sp-1)", minWidth: 0 }}>
              <h4 style={S.h4}>{tt("Bleibt, wie es ist")}</h4>
              <ul style={S.liste} data-stufe3="bleibt">
                {sicht.bleibt.map((z, i) => <li key={`${z.key}|${i}`} style={S.li} data-stufe3-zeile="bleibt" data-grund={z.art}>{z.text}: {tt("Stufe")} {z.stufe} — {tt(z.grund)}</li>)}
              </ul>
              {sicht.bleibtWeitere ? <p className="tb-hinweis" style={S.muted}>{tt(weitere(sicht.bleibtWeitere))}</p> : null}
            </div>
          ) : null}
          {sicht.anzahl || sicht.zurueck ? (
            <label style={S.feld}>{tt(T.grund)}
              <input type="text" style={S.eingabe} value={grund} maxLength={VORSCHLAG_GRUND_MAX} disabled={laeuft} data-stufe3="grund"
                onChange={(e) => setGrund(e.target.value)} />
            </label>
          ) : null}
          {sicht.anzahl ? (
            <div style={S.reihe}>
              {rechnet
                ? <button type="button" className="tb-knopf" style={S.knopf} data-stufe3-geste="abbrechen" onClick={abbrechen}>{tt(T.abbrechen)}</button>
                : <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft || !grundOk} title={!grundOk ? tt(T.grund_fehlt) : undefined}
                    data-stufe3-geste="simulieren" onClick={simulierenKlick}>{tt(T.simulieren)}</button>}
              <button type="button" className="tb-knopf-prim" style={S.knopf} disabled={laeuft || !simAktuell || !grundOk}
                title={!simAktuell ? tt(T.erst_simulieren) : !grundOk ? tt(T.grund_fehlt) : undefined} data-stufe3-geste="uebernehmen" onClick={uebernehmen}>{tt(T.uebernehmen)}</button>
            </div>
          ) : null}
          {rechnet ? <p className="tb-hinweis" role="status" data-stufe3-rechnet="">{tt(T.rechnet)}</p> : null}
          {sim && simAktuell ? (
            <ul style={S.liste} data-stufe3="simulation">
              {sim.zeilen.map((z) => <li key={z.text} style={S.li}>{tt(z.text)}: {String(z.alt)} → {String(z.neu)}</li>)}
            </ul>
          ) : null}
          {sicht.zurueck ? (
            <div style={S.reihe}>
              {!frage
                ? <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft || !grundOk} title={!grundOk ? tt(T.grund_fehlt) : undefined}
                    data-stufe3-geste="zurueck" onClick={() => setFrage(true)}>{tt(T.zuruecksetzen)} ({tt("Version")} {sicht.zurueck.von} → {sicht.zurueck.version})</button>
                : <>
                    <span style={S.text} role="status">{tt(T.zurueck_frage)}</span>
                    <button type="button" className="tb-knopf-prim" style={S.knopf} disabled={laeuft || !grundOk} data-stufe3-geste="zurueck-ja" onClick={zurueck}>{tt("Ja, zurücksetzen")}</button>
                    <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft} data-stufe3-geste="zurueck-nein" onClick={() => setFrage(false)}>{tt("Nein")}</button>
                  </>}
            </div>
          ) : null}
          <p className="tb-hinweis" style={S.muted}>{tt(T.jumeau)}</p>
        </div>
      )}
      {meldung ? <p className="tb-hinweis" role="status" data-stufe3-meldung={meldung.fehler ? "fehler" : "ok"}>{tt(meldung.text)}</p> : null}
    </div>
  );
}
