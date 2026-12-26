// ============================================================
//  TAGESBERICHT · NETZ — « SCHRITT STEUERN » (M10-A9, 04.12, lot t8 ; clé zwilling:schritt_steuerung_1204).
//  Une carte REPLIÉE dans « Steuerung des Netzes » (Leitung seule ; le serveur reste la garde : 55000 / 42501 / 22023 / PT409).
//  Ne lit rien avant d'être ouverte (netz_schritt_steuerung_lesen) ; « Simulieren » : le serveur dit ce que le garde-fou et
//  les niveaux deviendraient (pruefen, rien n'est écrit) et le jumeau rejoue les 4 semaines de cet Ablauf dans le navigateur ;
//  « Übernehmen » : le seul geste qui écrit (versionné) ; « Verwerfen » : rien n'est envoyé ; « Zurücksetzen » : une version neuve.
//  Textes en allemand ; JosanWahl, jamais de liste native ; aucun nom de personne.
//  Porte visuelle (04.12) : styles DU COMPOSANT seulement (CSS ci-dessous, préfixe .sst-schritt, jetons --sp-*/--fs-*/--r-*), rendus
//  avec la carte, donc sous la clé ; la feuille commune n'est pas touchée. Deux graisses (400, 600), .pa2-chip pour « Was ändern? »,
//  trois variantes de bouton (tb-knopf-prim, tb-knopf, tb-knopf--leise), case à cocher sur la ligne de son libellé.
//  M10-A16c (04.12, décision M10 107) : préfixe « sst-schritt* » (hier « tb-schritt* ») — hors « tb- », la garde styles.test ① ne lit que la feuille du module ; styles nés avec la carte, donc seulement sous la clé AN.
// ============================================================
import { useCallback, useEffect, useId, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { AKTION_TEXT, STUFE_TEXT, SCHUTZ_TEXT } from "../netzSteuerung.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";
import { schrittRepository, schrittAenderung, schrittPlan, schrittErgebnis, steuerungErgebnis, aenderungText, schrittVersionZeilen, schrittFehler,
  SCHRITT_TEXT, ARTEN, KATEGORIEN, GRUND_MAX, ENDE_KATALOG } from "../schrittSteuerung.js";

/** Le jumeau hors du fil principal (Worker du lot R, rejeuRechner.js). Lu par import.meta.glob « eager » : pour Vite (app, vitest)
 *  c'est un import statique — même découpage, même nombre d'assets qu'un import direct (MAX_ASSETS 140) ; pour un empaquetage
 *  rolldown nu (bancs M9 netz-echt-*-chromium, sans gestion des Workers ?worker&inline) l'expression n'est évaluée qu'au clic
 *  « Simulieren », jamais à l'import (A16b, intégration 6). */
function rechner() {
  const m = import.meta.glob("../../zwillingRechner/rejeuRechner.js", { eager: true });
  return m["../../zwillingRechner/rejeuRechner.js"].zwillingRechnen;
}
const AKTIONEN = ["starten", "schliessen", "weitergeben", "erinnern"];
const KAT_TEXT = { ...SCHUTZ_TEXT, frei: "frei (automatisch)", unumkehrbar: "nicht umkehrbar" };
const CSS = `
.sst-schritt{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;margin-top:var(--sp-3);padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1);color:var(--tinte);font-weight:400}
.sst-schritt>.tb-ablauf-aktion{display:flex;margin:0}
.sst-schritt .sst-schritt-auf.tb-knopf{flex:1 1 auto;justify-content:space-between;padding:0 var(--sp-1);border:0;border-radius:var(--r-s);background:transparent;box-shadow:none;color:var(--tinte);font-size:var(--t-text);font-weight:600;text-align:left;opacity:1}
.sst-schritt .sst-schritt-auf.tb-knopf:hover{background:var(--flaeche-tief)}
.sst-schritt .sst-schritt-auf.tb-knopf::after{content:"";flex:0 0 auto;width:.5em;height:.5em;margin:0 var(--sp-2);border-right:2px solid var(--tx-muted);border-bottom:2px solid var(--tx-muted);transform:translateY(-25%) rotate(45deg);transition:transform var(--tr-fix)}
.sst-schritt .sst-schritt-auf.tb-knopf[aria-expanded=true]::after{transform:translateY(25%) rotate(-135deg)}
.sst-schritt-inhalt{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0;padding-top:var(--sp-4);border-top:1px solid var(--linie-weich)}
.sst-schritt p{margin:0}
.sst-schritt-felder{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));gap:var(--sp-3);align-items:end;min-width:0}
.sst-schritt .tb-feld>span{font-size:var(--fs-sm);font-weight:600;color:var(--tx-body)}
.sst-schritt .jw.tb-feld-text{width:100%;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
.sst-schritt .jw-knopf{width:100%}
.sst-schritt .sst-schritt-grund{max-width:40rem}
.sst-schritt-arten{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.sst-schritt .sst-schritt-arten>.pa2-chip{font-size:var(--fs-sm);font-weight:600}
.sst-schritt-check{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);font-size:var(--fs-sm);cursor:pointer}
.sst-schritt-check>input{flex:0 0 auto;width:1.25rem;height:1.25rem;margin:0;accent-color:var(--akzent)}
.sst-schritt-gesten{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center}
.sst-schritt-gesten>.tb-knopf,.sst-schritt-gesten>.tb-knopf-prim,.sst-schritt-version .tb-knopf{font-weight:600}
.sst-schritt .tb-knopf.tb-knopf--leise{border-color:transparent;background:transparent;box-shadow:none;color:var(--tx-body)}
.sst-schritt .tb-knopf.tb-knopf--leise:hover{background:var(--flaeche-tief);color:var(--tinte)}
.sst-schritt-ergebnis,.sst-schritt-versionen{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-s);background:var(--flaeche-tief)}
.sst-schritt-titel{font-size:var(--fs-sm);font-weight:600;color:var(--tinte)}
.sst-schritt-zahlen{display:flex;flex-direction:column;max-width:36rem}
.sst-schritt-zahl{display:flex;justify-content:space-between;align-items:baseline;gap:var(--sp-3);padding:var(--sp-2) 0;border-bottom:1px solid var(--linie);font-size:var(--fs-sm);font-variant-numeric:tabular-nums}
.sst-schritt-zahl:last-child{border-bottom:0}
.sst-schritt-zahl>span:first-child{min-width:0;color:var(--tx-body)}
.sst-schritt-zahl>span:last-child{flex:0 0 auto;text-align:right;font-weight:600}
.sst-schritt-version{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2);padding-top:var(--sp-2);border-top:1px solid var(--linie)}
.sst-schritt-version>div{flex:1 1 16rem;min-width:0;overflow-wrap:anywhere}
.sst-schritt-version .sst-schritt-titel{display:block}
.sst-schritt .tb-fehler{margin:0}
section.sst-schritt[data-schritt-steuerung] *{font-weight:400}
section.sst-schritt[data-schritt-steuerung] .sst-schritt-auf.tb-knopf{color:var(--tinte)}
section.sst-schritt[data-schritt-steuerung] :is(.tb-knopf,.tb-knopf-prim,.pa2-chip,.sst-schritt-titel,.tb-feld>span,.sst-schritt-zahl>span:last-child){font-weight:600}
`;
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
  const [gesperrt, setGesperrt] = useState(false), nurSehen = tiefZu();
  const rechnung = useRef(null);   // le calcul en cours ({ abbrechen }) : arrêté à « Verwerfen » et au démontage
  useEffect(() => () => { if (rechnung.current) rechnung.current.abbrechen(); }, []);

  const laden = useCallback(async () => {
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: SCHRITT_TEXT.gelesen_nicht, code: null }; }
    if (istFehler(r)) { const f = schrittFehler(r); if (f.gesperrt) setGesperrt(true); setMeldung({ fehler: true, text: tt(f.text) }); return; }
    setVersionen(r);
  }, [repo]); useTabellenRuf(/^netz_schritt_steuerung_versionen$/, laden, offen && versionen !== null);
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
  const grundOk = grundFrei(grund);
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
      const job = rechner()(plan.jobs);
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
        ? await repo.anwenden({ entwurf: sim.a.server, grund: grundSatz(grund), stand: sim.p.stand, ergebnis: sim.r.ergebnis })
        : sim.a.ende
          ? await repo.ende({ ende: sim.a.ende, grund: grundSatz(grund), version: verlauf && verlauf.einstellungen ? verlauf.einstellungen.version : null, simulation: sim.id })
          : await steuerungRepo.anwenden({ werte: sim.a.steuerung.p_werte, stufen: sim.a.steuerung.p_stufen, grund: grundSatz(grund),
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
    try { r = await repo.zurueck({ version: v, grund: grundSatz(grund) }); } catch { r = { fehler: SCHRITT_TEXT.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) { await fehler(r); return; }
    setSim(null); setGrund("");
    await laden(); if (neuLaden) await neuLaden();
    setMeldung({ fehler: false, text: `${tt(SCHRITT_TEXT.zurueck)} ${r && r.version}.` });
  };

  const listeId = `${basisId}-schritt`;
  const vz = schrittVersionZeilen(versionen);
  const wahl = (name, label, value, onChange, optionen) => (
    <label className="tb-feld" key={name}>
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
    <section className="sst-schritt" data-anker="tagesbericht.netz.steuerung.schritt" data-schritt-steuerung="">
      <style>{CSS}</style>
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf sst-schritt-auf" aria-expanded={offen} aria-controls={listeId} onClick={() => setOffen((o) => !o)}>{tt(SCHRITT_TEXT.titel)}</button>
      </div>
      {offen ? (
        <div id={listeId} className="sst-schritt-inhalt">
          <p className="tb-hinweis">{tt(SCHRITT_TEXT.was)}</p>
          <div aria-live="polite" aria-atomic="true">
            {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-schritt-meldung="">{meldung.text}</p> : null}
          </div>
          {!gesperrt ? (
            <>
              <div className="sst-schritt-felder">
                {wahl("schritt-ablauf", "Ablauf", ablaufId, (v) => { setAblaufId(v); setE(leer()); setSim(null); },
                  [{ wert: "", text: "— Ablauf —" }, ...aktiv.map((m) => ({ wert: m.id, text: m.name || m.id }))])}
              </div>
              {ablaufId ? (
                <div className="tb-ablauf-aktion sst-schritt-arten" role="group" aria-label={tt("Was ändern?")}>
                  {ARTEN.map((k) => (
                    <button key={k} type="button" className={e.art === k ? "pa2-chip pa2-chip-an" : "pa2-chip"} aria-pressed={e.art === k} data-schritt-art={k}
                      onClick={() => { setzen({ art: k }); setSim(null); }}>{tt(SCHRITT_TEXT.art[k])}</button>
                  ))}
                </div>
              ) : null}
              {ablaufId ? (
                <div className="sst-schritt-felder">
                  {e.art === "einstufung"
                    ? wahl("schritt-element", "Element", e.elementArt, (v) => setzen({ elementArt: v }), [{ wert: "schritt", text: "Schritt" }, { wert: "ablauf", text: "ganzer Ablauf" }]) : null}
                  {!(e.art === "einstufung" && e.elementArt === "ablauf")
                    ? wahl("schritt-nr", "Schritt", e.nr === null ? "" : String(e.nr), (v) => setzen({ nr: zahl(v) }), schrittOptionen) : null}
                  {e.art === "ordnung"
                    ? wahl("schritt-platz", "Tauschen mit Platz", e.wert === null ? "" : String(e.wert), (v) => setzen({ wert: zahl(v) }), schrittOptionen) : null}
                  {e.art === "ende" && e.nr && ENDE_KATALOG[`${ablaufId}#${e.nr}`]
                    ? wahl("schritt-ende", "Endbedingung (Katalog)", e.quelle, (v) => setzen({ quelle: v }),
                      [{ wert: "", text: "keine" }, { wert: ENDE_KATALOG[`${ablaufId}#${e.nr}`], text: `${ENDE_KATALOG[`${ablaufId}#${e.nr}`]} — da` }]) : null}
                  {e.art === "automatik" && e.nr ? AKTIONEN.map((k) => wahl(`schritt-stufe-${k}`, `Automatik · ${AKTION_TEXT[k]}`, e.stufen[k] === undefined ? "" : String(e.stufen[k]),
                    (v) => setzen({ stufen: { ...e.stufen, [k]: v === "" ? undefined : Number(v) } }),
                    [{ wert: "", text: "unverändert" }, ...[0, 1, 2, 3].map((s) => ({ wert: String(s), text: STUFE_TEXT[s] }))])) : null}
                  {e.art === "einstufung"
                    ? wahl("schritt-kategorie", "Einstufung", e.kategorie, (v) => setzen({ kategorie: v, bestaetigt: false }),
                      [{ wert: "", text: "— Kategorie —" }, ...KATEGORIEN.map((k) => ({ wert: k, text: KAT_TEXT[k] || k }))]) : null}
                </div>
              ) : null}
              {ablaufId && e.art === "ende" && e.nr && !ENDE_KATALOG[`${ablaufId}#${e.nr}`]
                ? <p className="tb-hinweis" data-schritt-ende="kein-katalog">{tt(SCHRITT_TEXT.ende_kein_katalog)}</p> : null}
              {ablaufId && e.art === "einstufung" && e.kategorie === "frei" ? (
                <label className="sst-schritt-check">
                  <input type="checkbox" checked={e.bestaetigt === true} data-schritt-feld="bestaetigt" onChange={(ev) => setzen({ bestaetigt: ev.target.checked })} />
                  <span>{tt(SCHRITT_TEXT.frei_bestaetigen)}</span>
                </label>
              ) : null}
              {a && !a.fehler ? <p className="tb-hinweis" data-schritt-aenderung="">{aenderungText(a, { modelle })}</p> : null}
              {a && a.fehler && !a.gleich && (a.abgelehnt || (a.bestaetigen && e.kategorie !== "frei")) ? <p className="tb-fehler" data-schritt-abgelehnt="">{tt(a.fehler)}</p> : null}
              <label className="tb-feld sst-schritt-grund">
                <span>{tt("Grund der Änderung (freiwillig)")}</span>
                <input className="tb-feld-text" type="text" maxLength={GRUND_MAX} value={grund} data-schritt-feld="grund" onChange={(ev) => setGrund(ev.target.value)} />
              </label>
              <div className="tb-ablauf-aktion sst-schritt-gesten">
                <button type="button" className="tb-knopf" data-schritt-geste="simulieren" disabled={laeuft || !a || !!a.fehler || !grundOk}
                  title={!grundOk ? tt(SCHRITT_TEXT.grund_fehlt) : warten} onClick={simulieren}>{tt("Simulieren")}</button>{" "}
                {nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" data-schritt-geste="uebernehmen" disabled={laeuft || !simAktuell || !grundOk}
                  title={!simAktuell ? tt("Erst simulieren.") : warten} onClick={uebernehmen}>{tt("Übernehmen")}</button>}{" "}
                <button type="button" className="tb-knopf tb-knopf--leise" data-schritt-geste="verwerfen" onClick={verwerfen}>{tt("Verwerfen")}</button>
              </div>
              {ergebnis ? (
                <div className="sst-schritt-ergebnis" data-anker="tagesbericht.netz.steuerung.schritt.ergebnis">
                  <p className="sst-schritt-titel">{tt("Nachgespielt")}: {ergebnis.von} – {ergebnis.stichtag} · {tt("bisher → neu")}</p>
                  <p className="tb-hinweis">{tt(SCHRITT_TEXT.zahlen_browser)}</p>
                  <div className="sst-schritt-zahlen">
                    <div className="sst-schritt-zahl" data-schritt-zeile="gesten"><span>{tt("Gesten des Netzes, die sich ändern")}:</span>{" "}<span>{ergebnis.gesten.geaendert}</span></div>
                    <div className="sst-schritt-zahl" data-schritt-zeile="glocken"><span>{tt("Glocken")}:</span>{" "}<span>{ergebnis.glocken.alt} → {ergebnis.glocken.neu}</span></div>
                    <div className="sst-schritt-zahl" data-schritt-zeile="ueberfaellig"><span>{tt("Überfällig am Ende")}:</span>{" "}<span>{ergebnis.ueberfaellig.alt} → {ergebnis.ueberfaellig.neu}</span></div>
                  </div>
                  {ergebnis.stufen.length ? <p className="tb-hinweis" data-schritt-zeile="stufen">{tt("Stufen")}: {ergebnis.stufen.map((x) => `${x.nr}. ${AKTION_TEXT[x.aktion]} ${x.alt}→${x.neu}`).join("; ")}</p>
                    : <p className="tb-hinweis" data-schritt-zeile="stufen">{tt("Keine Stufe ändert sich.")}</p>}
                  {ergebnis.hinweise.map((h) => <p key={h} className="tb-hinweis">{tt(h)}</p>)}
                </div>
              ) : null}
              <div className="sst-schritt-versionen" data-anker="tagesbericht.netz.steuerung.schritt.versionen">
                <p className="tb-hinweis"><span className="sst-schritt-titel">{tt("Versionen (Reihenfolge und Einstufung)")}</span> · {tt("Endbedingung und Automatik: Versionen der Steuerung des Netzes.")}</p>
                {versionen && !vz.length ? <p className="tb-hinweis">{tt("Noch keine Version.")}</p> : null}
                {vz.map((v) => (
                  <div key={v.version} className="sst-schritt-version" data-schritt-version={v.version}>
                    <div>
                      <span className="sst-schritt-titel">{tt("Version")} {v.version} · {tt(v.feld)} · {tt(v.art)}{v.zurueckAuf ? ` ${tt("auf")} ${v.zurueckAuf}` : ""}{v.kannZurueck ? ` · ${tt("gilt")}` : ""}</span>
                      <p className="tb-hinweis">{v.element} · {v.am.slice(0, 16).replace("T", " ")} · {tt("von")} {tt(v.von)}{v.grund ? ` · ${tt("Grund")}: ${v.grund}` : ""}</p>
                    </div>
                    {v.kannZurueck && !nurSehen ? (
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
    </section>
  );
}
