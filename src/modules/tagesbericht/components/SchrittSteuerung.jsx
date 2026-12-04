// ============================================================
//  TAGESBERICHT · NETZ — « SCHRITT STEUERN » (M10-A9, 04.12, lot t8 ; clé zwilling:schritt_steuerung_1204).
//  Une carte REPLIÉE dans « Steuerung des Netzes » (Leitung seule ; le serveur reste la garde : 55000 / 42501 / 22023 / PT409).
//  Ne lit rien avant d'être ouverte (netz_schritt_steuerung_lesen) ; « Simulieren » : le serveur dit ce que le garde-fou et
//  les niveaux deviendraient (pruefen, rien n'est écrit) et le jumeau rejoue les 4 semaines de cet Ablauf dans le navigateur ;
//  « Übernehmen » : le seul geste qui écrit (versionné) ; « Verwerfen » : rien n'est envoyé ; « Zurücksetzen » : une version neuve.
//  Textes en allemand ; JosanWahl, jamais de liste native ; aucun nom de personne ; classes du module, aucun CSS neuf.
// ============================================================
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { AKTION_TEXT, STUFE_TEXT, SCHUTZ_TEXT } from "../netzSteuerung.js";
import { zwillingRechnen } from "../../zwillingRechner/rejeuRechner.js";   // le jumeau hors du fil principal (Worker du lot R)
import { schrittRepository, schrittAenderung, schrittPlan, schrittErgebnis, steuerungErgebnis, aenderungText, schrittVersionZeilen, schrittFehler,
  SCHRITT_TEXT, ARTEN, KATEGORIEN, GRUND_MIN, GRUND_MAX, ENDE_KATALOG } from "../schrittSteuerung.js";

const AKTIONEN = ["starten", "schliessen", "weitergeben", "erinnern"];
const KAT_TEXT = { ...SCHUTZ_TEXT, frei: "frei (automatisch)", unumkehrbar: "nicht umkehrbar" };
const leer = () => ({ art: "ordnung", nr: null, wert: null, quelle: "", stufen: {}, elementArt: "schritt", kategorie: "", bestaetigt: false });

/** @param {{ verlauf?: object|null, modelle?: object[], steuerungRepo?: object, repo?: object, neuLaden?: Function, startOffen?: boolean, startVersionen?: object|null }} props */
export default function SchrittSteuerung({ verlauf = null, modelle = [], steuerungRepo = null, repo = schrittRepository, neuLaden = null,
  startOffen = false, startVersionen = null } = {}) {
  const basisId = useId();
  const [offen, setOffen] = useState(() => startOffen === true);
  const [versionen, setVersionen] = useState(() => startVersionen || null);
  const [ablaufId, setAblaufId] = useState("");
  const [e, setE] = useState(leer);
  const [grund, setGrund] = useState("");
  const [sim, setSim] = useState(null);   // { a, r, p, id, schluessel }
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [gesperrt, setGesperrt] = useState(false);
  const rechnung = useRef(null);   // le calcul en cours ({ abbrechen }) : arrêté à « Verwerfen » et au démontage
  useEffect(() => () => { if (rechnung.current) rechnung.current.abbrechen(); }, []);

  const laden = useCallback(async () => {
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: SCHRITT_TEXT.gelesen_nicht, code: null }; }
    if (istFehler(r)) { const f = schrittFehler(r); if (f.gesperrt) setGesperrt(true); setMeldung({ fehler: true, text: tt(f.text) }); return; }
    setVersionen(r);
  }, [repo]);
  useEffect(() => {
    if (!offen || versionen !== null) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [offen, versionen, laden]);

  const aktiv = (Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am);
  const modell = aktiv.find((m) => m.id === ablaufId) || null;
  const schritte = modell && Array.isArray(modell.schritte) ? modell.schritte.filter((s) => s && Number.isInteger(s.nr)) : [];
  const entwurf = { ...e, ablaufId, ...(e.art === "einstufung" && e.elementArt === "ablauf" ? { nr: null } : {}) };
  const a = ablaufId ? schrittAenderung(entwurf, { verlauf, modelle }) : null;
  const schluessel = a && !a.fehler ? JSON.stringify([a.server || a.steuerung]) : "";
  const grundOk = grund.trim().length >= GRUND_MIN && grund.trim().length <= GRUND_MAX;
  const simAktuell = !!(sim && sim.schluessel === schluessel && (sim.a.server ? !!sim.p : !!sim.id));
  const setzen = (o) => { setE((x) => ({ ...x, ...o })); };
  const warten = laeuft ? tt("Bitte warten …") : "";

  const fehler = async (r) => {
    const f = schrittFehler(r);
    if (f.gesperrt) setGesperrt(true);
    if (f.neuLaden) { setSim(null); await laden(); if (neuLaden) await neuLaden(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const simulieren = async () => {
    if (!a || a.fehler || !grundOk) return;
    setLaeuft(true); setMeldung(null); setSim(null);
    try {
      let p = null;
      if (a.server) {
        try { p = await repo.pruefen({ entwurf: a.server }); } catch { p = { fehler: SCHRITT_TEXT.nicht_gespeichert, code: null }; }
        if (istFehler(p)) { await fehler(p); return; }
        if (!p || p.erlaubt !== true) { setMeldung({ fehler: true, text: `${tt("Abgelehnt")}: ${(p && p.grund) || tt(SCHRITT_TEXT.ungueltig)}` }); return; }
      }
      await new Promise((ok) => { setTimeout(ok, 0); });   // le clic se dessine d'abord
      const plan = schrittPlan(verlauf, a, p);
      if (plan.fehler) { setMeldung({ fehler: true, text: tt(plan.fehler) }); return; }
      const job = zwillingRechnen(plan.jobs);
      rechnung.current = job;
      let rr;
      try { rr = await job.ergebnis; } catch (x) {
        if (!(x && x.abgebrochen)) setMeldung({ fehler: true, text: tt(SCHRITT_TEXT.nicht_gelesen) });
        return;
      } finally { if (rechnung.current === job) rechnung.current = null; }
      const r = schrittErgebnis(plan, rr[0], rr[1]);
      let id = null;
      if (a.steuerung) {
        let m;
        try { m = await steuerungRepo.simulationMelden({ werte: a.steuerung.p_werte, stufen: a.steuerung.p_stufen,
          version: verlauf && verlauf.einstellungen ? verlauf.einstellungen.version : null, ergebnis: steuerungErgebnis(r, verlauf) }); }
        catch { m = { fehler: SCHRITT_TEXT.nicht_gespeichert, code: null }; }
        if (istFehler(m)) { setSim({ a, r, p, id: null, schluessel }); await fehler(m); return; }
        id = m && m.simulation_id ? m.simulation_id : null;
      }
      setSim({ a, r, p, id, schluessel });
      setMeldung({ fehler: false, text: tt("Simuliert: vier Wochen nachgespielt. Prüfe den Unterschied, dann „Übernehmen“.") });
    } finally { setLaeuft(false); }
  };
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk) return;
    setLaeuft(true); setMeldung(null);
    let r;
    try {
      r = sim.a.server
        ? await repo.anwenden({ entwurf: sim.a.server, grund: grund.trim(), stand: sim.p.stand, ergebnis: sim.r.ergebnis })
        : sim.a.ende
          ? await repo.ende({ ende: sim.a.ende, grund: grund.trim(), version: verlauf && verlauf.einstellungen ? verlauf.einstellungen.version : null, simulation: sim.id })
          : await steuerungRepo.anwenden({ werte: sim.a.steuerung.p_werte, stufen: sim.a.steuerung.p_stufen, grund: grund.trim(),
            version: verlauf && verlauf.einstellungen ? verlauf.einstellungen.version : null, simulation: sim.id });
    } catch { r = { fehler: SCHRITT_TEXT.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) { await fehler(r); return; }
    setSim(null); setGrund(""); setE(leer());
    await laden(); if (neuLaden) await neuLaden();
    setMeldung({ fehler: false, text: `${tt(SCHRITT_TEXT.uebernommen)} ${r && r.version}${sim.a.server ? "" : ` (${tt("Steuerung des Netzes")})`}.` });
  };
  const verwerfen = () => { if (rechnung.current) rechnung.current.abbrechen(); setSim(null); setE(leer()); setMeldung({ fehler: false, text: tt(SCHRITT_TEXT.verworfen) }); };
  const zuruecksetzen = async (v) => {
    if (!grundOk) return;
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await repo.zurueck({ version: v, grund: grund.trim() }); } catch { r = { fehler: SCHRITT_TEXT.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) { await fehler(r); return; }
    setSim(null); setGrund("");
    await laden(); if (neuLaden) await neuLaden();
    setMeldung({ fehler: false, text: `${tt(SCHRITT_TEXT.zurueck)} ${r && r.version}.` });
  };

  const listeId = `${basisId}-schritt`;
  const vz = schrittVersionZeilen(versionen);
  const wahl = (name, label, value, onChange, optionen) => (
    <label className="tb-feld">
      <span>{tt(label)}</span>
      <JosanWahl className="tb-feld-text" name={name} aria-label={tt(label)} value={value} onChange={(ev) => onChange(ev.target.value)}>
        {optionen.map((o) => <option key={o.wert || "leer"} value={o.wert}>{tt(o.text)}</option>)}
      </JosanWahl>
    </label>
  );
  const schrittOptionen = [{ wert: "", text: "— Schritt —" }, ...schritte.map((s) => ({ wert: String(s.nr), text: `${s.nr}. ${s.titel || s.funktion_id || ""}` }))];
  const zahl = (x) => (x === "" ? null : Number(x));
  const ergebnis = sim && sim.r;

  return (
    <div data-anker="tagesbericht.netz.steuerung.schritt" data-schritt-steuerung="">
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf" aria-expanded={offen} aria-controls={listeId} onClick={() => setOffen((o) => !o)}>{tt(SCHRITT_TEXT.titel)}</button>
      </div>
      {offen ? (
        <div id={listeId}>
          <p className="tb-hinweis">{tt(SCHRITT_TEXT.was)}</p>
          <div aria-live="polite" aria-atomic="true">
            {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-schritt-meldung="">{meldung.text}</p> : null}
          </div>
          {!gesperrt ? (
            <>
              {wahl("schritt-ablauf", "Ablauf", ablaufId, (v) => { setAblaufId(v); setE(leer()); setSim(null); },
                [{ wert: "", text: "— Ablauf —" }, ...aktiv.map((m) => ({ wert: m.id, text: m.name || m.id }))])}
              {ablaufId ? (
                <div className="tb-ablauf-aktion" role="group" aria-label={tt("Was ändern?")}>
                  {ARTEN.map((k) => (
                    <button key={k} type="button" className="tb-knopf" aria-pressed={e.art === k} data-schritt-art={k}
                      style={e.art === k ? { fontWeight: 700, textDecoration: "underline" } : undefined}
                      onClick={() => { setzen({ art: k }); setSim(null); }}>{tt(SCHRITT_TEXT.art[k])}</button>
                  ))}
                </div>
              ) : null}
              {ablaufId && e.art === "einstufung"
                ? wahl("schritt-element", "Element", e.elementArt, (v) => setzen({ elementArt: v }), [{ wert: "schritt", text: "Schritt" }, { wert: "ablauf", text: "ganzer Ablauf" }]) : null}
              {ablaufId && !(e.art === "einstufung" && e.elementArt === "ablauf")
                ? wahl("schritt-nr", "Schritt", e.nr === null ? "" : String(e.nr), (v) => setzen({ nr: zahl(v) }), schrittOptionen) : null}
              {ablaufId && e.art === "ordnung"
                ? wahl("schritt-platz", "Tauschen mit Platz", e.wert === null ? "" : String(e.wert), (v) => setzen({ wert: zahl(v) }), schrittOptionen) : null}
              {ablaufId && e.art === "ende" && e.nr ? (ENDE_KATALOG[`${ablaufId}#${e.nr}`]
                ? wahl("schritt-ende", "Endbedingung (Katalog)", e.quelle, (v) => setzen({ quelle: v }),
                  [{ wert: "", text: "keine" }, { wert: ENDE_KATALOG[`${ablaufId}#${e.nr}`], text: `${ENDE_KATALOG[`${ablaufId}#${e.nr}`]} — da` }])
                : <p className="tb-hinweis" data-schritt-ende="kein-katalog">{tt(SCHRITT_TEXT.ende_kein_katalog)}</p>) : null}
              {ablaufId && e.art === "automatik" && e.nr ? AKTIONEN.map((k) => (
                <div key={k}>{wahl(`schritt-stufe-${k}`, `Automatik · ${AKTION_TEXT[k]}`, e.stufen[k] === undefined ? "" : String(e.stufen[k]),
                  (v) => setzen({ stufen: { ...e.stufen, [k]: v === "" ? undefined : Number(v) } }),
                  [{ wert: "", text: "unverändert" }, ...[0, 1, 2, 3].map((s) => ({ wert: String(s), text: STUFE_TEXT[s] }))])}</div>
              )) : null}
              {ablaufId && e.art === "einstufung" ? (
                <>
                  {wahl("schritt-kategorie", "Einstufung", e.kategorie, (v) => setzen({ kategorie: v, bestaetigt: false }),
                    [{ wert: "", text: "— Kategorie —" }, ...KATEGORIEN.map((k) => ({ wert: k, text: KAT_TEXT[k] || k }))])}
                  {e.kategorie === "frei" ? (
                    <label className="tb-feld">
                      <span>{tt(SCHRITT_TEXT.frei_bestaetigen)}</span>
                      <input type="checkbox" checked={e.bestaetigt === true} data-schritt-feld="bestaetigt" onChange={(ev) => setzen({ bestaetigt: ev.target.checked })} />
                    </label>
                  ) : null}
                </>
              ) : null}
              {a && !a.fehler ? <p className="tb-hinweis" data-schritt-aenderung="">{aenderungText(a, { modelle })}</p> : null}
              {a && a.fehler && !a.gleich && (a.abgelehnt || a.bestaetigen) ? <p className="tb-fehler" data-schritt-abgelehnt="">{tt(a.fehler)}</p> : null}
              <label className="tb-feld">
                <span>{tt("Grund der Änderung (Pflicht)")}</span>
                <input className="tb-feld-text" type="text" maxLength={GRUND_MAX} value={grund} data-schritt-feld="grund" onChange={(ev) => setGrund(ev.target.value)} />
              </label>
              <div className="tb-ablauf-aktion">
                <button type="button" className="tb-knopf" data-schritt-geste="simulieren" disabled={laeuft || !a || !!a.fehler || !grundOk}
                  title={!grundOk ? tt(SCHRITT_TEXT.grund_fehlt) : warten} onClick={simulieren}>{tt("Simulieren")}</button>{" "}
                <button type="button" className="tb-knopf" data-schritt-geste="uebernehmen" disabled={laeuft || !simAktuell || !grundOk}
                  title={!simAktuell ? tt("Erst simulieren.") : warten} onClick={uebernehmen}>{tt("Übernehmen")}</button>{" "}
                <button type="button" className="tb-knopf" data-schritt-geste="verwerfen" onClick={verwerfen}>{tt("Verwerfen")}</button>
              </div>
              {ergebnis ? (
                <div data-anker="tagesbericht.netz.steuerung.schritt.ergebnis">
                  <p className="tb-hinweis">{tt("Nachgespielt")}: {ergebnis.von} – {ergebnis.stichtag} · {tt("bisher → neu")}</p>
                  <p className="tb-hinweis">{tt(SCHRITT_TEXT.zahlen_browser)}</p>
                  <div className="tb-ablauf-name" data-schritt-zeile="gesten">{tt("Gesten des Netzes, die sich ändern")}: {ergebnis.gesten.geaendert}</div>
                  <div className="tb-ablauf-name" data-schritt-zeile="glocken">{tt("Glocken")}: {ergebnis.glocken.alt} → {ergebnis.glocken.neu}</div>
                  <div className="tb-ablauf-name" data-schritt-zeile="ueberfaellig">{tt("Überfällig am Ende")}: {ergebnis.ueberfaellig.alt} → {ergebnis.ueberfaellig.neu}</div>
                  {ergebnis.stufen.length ? <p className="tb-hinweis" data-schritt-zeile="stufen">{tt("Stufen")}: {ergebnis.stufen.map((x) => `${x.nr}. ${AKTION_TEXT[x.aktion]} ${x.alt}→${x.neu}`).join("; ")}</p>
                    : <p className="tb-hinweis" data-schritt-zeile="stufen">{tt("Keine Stufe ändert sich.")}</p>}
                  {ergebnis.hinweise.map((h) => <p key={h} className="tb-hinweis">{tt(h)}</p>)}
                </div>
              ) : null}
              <div data-anker="tagesbericht.netz.steuerung.schritt.versionen">
                <p className="tb-hinweis"><strong>{tt("Versionen (Reihenfolge und Einstufung)")}</strong> · {tt("Endbedingung und Automatik: Versionen der Steuerung des Netzes.")}</p>
                {versionen && !vz.length ? <p className="tb-hinweis">{tt("Noch keine Version.")}</p> : null}
                {vz.map((v) => (
                  <div key={v.version} className="tb-ablauf-schritt" data-schritt-version={v.version}>
                    <div className="tb-ablauf-titel">{tt("Version")} {v.version} · {tt(v.feld)} · {tt(v.art)}{v.zurueckAuf ? ` ${tt("auf")} ${v.zurueckAuf}` : ""}{v.kannZurueck ? ` · ${tt("gilt")}` : ""}</div>
                    <div className="tb-ablauf-name">{v.element} · {v.am.slice(0, 16).replace("T", " ")} · {tt("von")} {tt(v.von)}{v.grund ? ` · ${tt("Grund")}: ${v.grund}` : ""}</div>
                    {v.kannZurueck ? (
                      <button type="button" className="tb-knopf" data-schritt-geste="zuruecksetzen" disabled={laeuft || !grundOk}
                        title={!grundOk ? tt(SCHRITT_TEXT.grund_fehlt) : warten} onClick={() => zuruecksetzen(v.version)}>{tt("Zurücksetzen")}</button>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
