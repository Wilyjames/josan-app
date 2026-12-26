// ============================================================
//  TAGESBERICHT · NETZ — « STEUERUNG DES NETZES » (M9, 01.12 ; concept §8 ; clé client zwilling:steuerung_1201).
//  Un bloc REPLIÉ de « Vorschläge des Netzes », monté pour la Leitung seule ; le serveur reste la garde (42501 / 55000).
//   · lu à l'ouverture seulement (netz_zwilling_verlauf + netz_steuerung_versionen) : la page d'hier ne fait aucun appel ;
//   · réglages global / par signal / par Ablauf et étape / par fonction (toutes ses étapes), dans un brouillon ;
//   · un MOTIF obligatoire → « Simulieren » (le jumeau rejoue 4 semaines réelles, la différence s'affiche ; la
//     simulation est annoncée au serveur) → « Übernehmen » SEULEMENT pour ce brouillon simulé, inchangé depuis ;
//   · l'historique des versions (qui, quand, pourquoi) avec « Zurücksetzen » (motif obligatoire, nouvelle version) ;
//   · un garde-fou : « max. Stufe 1 (Schutz) », jamais 2/3 offert ; la paie : « Lohn: Stufe 0 (Schutz) ».
//  Textes en allemand ; JosanWahl, jamais de liste native ; aucun lien ; aucun nom de personne ; classes du module.
//  Bancs : `start` (verlauf), `startVersionen`, `startOffen` (aucune lecture).
// ============================================================
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";   // M10 (04.12) lot P : + useRef ; lot P-2 : + useMemo (hier : sans)
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native (<select>)
import { steuerungRepository as SREPO, netzSchutzListeAn } from "../netzVorschlaege.js";   // M9 (02.12) netz-schutz-erweitert : + netzSchutzListeAn (hier : SREPO seul)
import NetzSchutzListe from "./NetzSchutzListe.jsx";   // M9 (02.12) netz-schutz-erweitert : « Automatisch ohne Schutz » (hier : sans)
import NetzSchutzEinstufung from "./NetzSchutzEinstufung.jsx";   // M9 (02.12) netz-schutz-erweitert : « Einstufung » (import statique : aucun chunk neuf) (hier : sans)
import VerlaufAbdeckung, { nachgespieltSatz } from "./VerlaufAbdeckung.jsx";   // Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : rien, les phrases d'hier)
import { simuliereEinstellung, simuliereEchtbetrieb } from "../../../lib/zwilling/reglerSimulation.js";   // M9 (01.12) netz-simulationsbericht (echt) : + simuliereEchtbetrieb (hier : simuliereEinstellung seul)
import { simulierenZerlegt, altCacheNeu } from "../../../lib/zwilling/reglerSimulationSchnell.js";   // M10 (04.12) lot P « Steuerung schnell » : le jumeau rapide, par tranches — sous la clé zwilling:steuerung_tempo_1204 seulement (hier : sans)
import { steuerungTempoAn, TEMPO_TEXT, prozent } from "../steuerungTempo.js";   // M10 (04.12) lot P (hier : sans)
import { drucken } from "../netzBerichtDruck.js";   // M10 (04.12) lot P-2 (q4) : « Drucken » sorti dans un module (eslint react-refresh) — mêmes octets (hier : ici)
import SchrittSteuerung from "./SchrittSteuerung.jsx";   // M10-A9 (04.12) lot t8 : « Schritt steuern » (clé zwilling:schritt_steuerung_1204) (hier : sans)
import { schrittSteuerungAn } from "../schrittSteuerung.js"; import { duSatz, glossarWort } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216, hotfix:glossar_1216) ; AUS : tel quel */ import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";   // M10-A9 (04.12) lot t8 (hier : sans)
import { steuerungElemente, leererEntwurf, entwurfAuswerten, entwurfSchluessel, ergebnisKurz, ergebnisZeilen, wechselZeilen,
  versionZeilen, steuerungFehler, stufeOptionen, funktionSetzen, GLOBAL_FELDER, globalWert, globalSetzen, standardFrei, globalFeldText, globalOptionen, STEUERUNG_TEXT,
  STUFE_TEXT, GRUND_MAX, gfSatz, zurueckZiel, berichtAnsichten, BERICHT_ECHT_TEXT } from "../netzSteuerung.js";   // M9 (01.12) netz-steuerung-4 (9)/(3) : + gfSatz, zurueckZiel ; M9 (01.12) netz-simulationsbericht : + berichtTabelle ; M9 (01.12) netz-simulationsbericht (echt) : berichtAnsichten, BERICHT_ECHT_TEXT à la place de berichtTabelle (hier : berichtTabelle)

//  M9 (02.12) css-feinschliff P3 : le sous-titre h4 sous le h3 du bloc (.tb-ablauf-kopf>h3). Audit M3 : 16 px sous un h3 de 14 px,
//  sans marge (le reset `.tb-modul :is(h1,h2,h3,h4,p){margin:0}` de tagesbericht.js, non modifiable ici), collé au bloc précédent.
//  En ligne : --fs-sm (13 px sous un h3 de 14 ; 12 sous 13 à 1280), marge haute --sp-3. Banc : css-feinschliff-1202-chromium.test.js.
const H4 = Object.freeze({ fontSize: "var(--fs-sm)", fontWeight: 650, lineHeight: 1.35, marginTop: "var(--sp-3)" });
const GRUPPEN = Object.freeze([["global", "Global"], ["signale", "Signale"], ["ablaeufe", "Abläufe und Schritte"], ["funktionen", "Funktionen"]]);
const zahlText = (x) => (x === null || x === undefined ? "—" : String(x));
const diffText = (d) => (d === null || d === undefined ? "" : d > 0 ? ` (+${d})` : d < 0 ? ` (${d})` : " (=)");

/** @param {{ modelle?: object[], funktionen?: object[], repo?: object, start?: object | null, startVersionen?: object | null,
 *           startOffen?: boolean }} props */
export default function NetzSteuerung({ modelle = [], funktionen = [], repo = SREPO, start = null, startVersionen = null, startOffen = false,
  schutzListe = undefined, schutzRepo = undefined, einstufungRepo = undefined, einstufungOffen = false, oeffnen = 0, einstufungOeffnen = 0, hinweis = "" } = {}) {   // r3 (P2) : + hinweis (le message du Cockpit, redit ici : le défilement vers la Steuerung l'emmène) (hier : sans)   // M9 (02.12) netz-cockpit-1202 r2 (L5) : + oeffnen / einstufungOeffnen (un compteur : chaque demande du Cockpit rouvre, sans remontage) (hier : sans)   // M9 (02.12) netz-cockpit-1202 : + einstufungOffen (« Alles prüfen » du Cockpit ; hier : sans)   // M9 (02.12) netz-schutz-erweitert : + einstufungRepo (bancs) (hier : sans)   // M9 (02.12) netz-schutz-erweitert : + schutzListe (clé client netz:schutz_liste_1202 ; bancs), schutzRepo (bancs) (hier : sans)
  const basisId = useId();
  const [offen, setOffen] = useState(() => startOffen === true);
  const [verlauf, setVerlauf] = useState(() => start || null);
  const [versionen, setVersionen] = useState(() => startVersionen || null);
  const [gruppen, setGruppen] = useState(() => new Set());
  const [entwurf, setEntwurf] = useState(leererEntwurf);
  const [grund, setGrund] = useState("");
  const [sim, setSim] = useState(null);                 // { ergebnis, schluessel, id, zurueck? }
  const [zurueckNoetig, setZurueckNoetig] = useState(null);   // M9 (01.12) netz-steuerung-4 (3) : la version dont le retour remonte (simulation exigée)
  const [gesperrt, setGesperrt] = useState(false), nurSehen = tiefZu();
  const [lesefehler, setLesefehler] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);

  const laden = useCallback(async () => {
    let v; let h;
    try { [v, h] = await Promise.all([repo.verlauf(28), repo.versionen()]); } catch { v = { fehler: STEUERUNG_TEXT.gelesen_nicht, code: null }; }
    for (const r of [v, h]) {
      if (istFehler(r)) { const f = steuerungFehler(r); if (f.gesperrt) setGesperrt(true); else setLesefehler(true); setMeldung({ fehler: true, text: tt(f.text) }); return false; }
    }
    setLesefehler(false); setVerlauf(v); setVersionen(h);
    return true;
  }, [repo]); useTabellenRuf(/^netz_(steuerung_versionen|motor_einstellungen|motor_stufen)$/, laden, !!verlauf);
  // M9 (02.12) netz-cockpit-1202 r2 (L5) : une demande neuve du Cockpit (compteur) rouvre, sans remontage — état ajusté au rendu (hier : sans)
  const [oeffnenAlt, setOeffnenAlt] = useState(oeffnen);
  // r3c (M3) : le rouge du Cockpit tombe dès qu'un « Übernehmen » / « Zurücksetzen » réussit ici ; un nouveau message le rallume
  const [hinweisWeg, setHinweisWeg] = useState(false);
  const [hinweisAlt, setHinweisAlt] = useState(hinweis);
  if (hinweis !== hinweisAlt || oeffnen !== oeffnenAlt) { if (hinweis !== hinweisAlt) setHinweisAlt(hinweis); if (hinweisWeg) setHinweisWeg(false); }   // chaque demande du Cockpit (oeffnen) rallume
  if (oeffnen !== oeffnenAlt) { setOeffnenAlt(oeffnen); if (oeffnen) setOffen(true); }
  useEffect(() => {
    if (!offen || verlauf !== null || start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [offen, verlauf, start, laden]);
  // M10 (04.12) lot P « Steuerung schnell » (clé zwilling:steuerung_tempo_1204) : la progression d'une simulation par tranches
  // (null hors calcul : rien n'est rendu, l'écran d'hier) ; l'arrêt (AbortController) et le rejeu « en vigueur » gardé (hier : sans)
  const [tempo, setTempo] = useState(null);
  const steuer = useRef(null);
  useEffect(() => () => { if (steuer.current && steuer.current.ctrl) steuer.current.ctrl.abort(); }, []);
  /** → { ergebnis, echt } ou null (abgebrochen). Les mêmes résultats que simuliereEinstellung + echtbetrieb, sans figer la page. */
  const zerlegt = async (alt, neu) => {
    const s = steuer.current || (steuer.current = { ctrl: null, cache: altCacheNeu(), anzeige: null });
    const ctrl = new AbortController();
    s.ctrl = ctrl;
    setTempo({ fertig: 0, gesamt: 1 });
    try {
      // M10 (04.12) lot P-2 (q2) : le clic se dessine d'abord (bouton occupé, barre à 0 %), le calcul commence à la tâche suivante
      // (hier, lot P : la 1re tranche — mise en place comprise — tournait dans la tâche du clic)
      await new Promise((r) => { setTimeout(r, 0); });
      const r = await simulierenZerlegt({ verlauf, alt, neu, stichtag: verlauf.stichtag, signal: ctrl.signal, cache: s.cache,
        fortschritt: (fertig, gesamt) => { if (s.anzeige) s.anzeige(fertig, gesamt); } });   // seule la barre se redessine (TempoFortschritt), pas l'écran
      if (r.abgebrochen) { setMeldung({ fehler: false, text: tt(TEMPO_TEXT.abgebrochen) }); return null; }
      return r;
    } finally { if (s.ctrl === ctrl) s.ctrl = null; setTempo(null); }
  };
  const abbrechen = () => { if (steuer.current && steuer.current.ctrl) steuer.current.ctrl.abort(); };
  /** La barre s'inscrit pour recevoir la progression ; → la désinscription. */
  const anzeigeAnmelden = (f) => {
    const s = steuer.current; if (!s) return undefined;
    s.anzeige = f;
    return () => { if (s.anzeige === f) s.anzeige = null; };
  };

  const grundOk = grundFrei(grund);
  // M10 (04.12) lot P-2 (q2) : sous la clé zwilling:steuerung_tempo_1204 AN, le brouillon évalué et les éléments ne se recalculent que si
  // leurs entrées changent (hier, et sous AUS : à chaque rendu — le clic « Simulieren », chaque frappe, le résultat). Mêmes valeurs.
  const tempoAn = steuerungTempoAn();
  const auswertungMemo = useMemo(() => (tempoAn && verlauf ? entwurfAuswerten(verlauf, entwurf) : null), [tempoAn, verlauf, entwurf]);
  const elementeMemo = useMemo(() => (tempoAn && verlauf ? steuerungElemente({ verlauf, modelle, funktionen }) : null), [tempoAn, verlauf, modelle, funktionen]);
  const auswertung = tempoAn ? auswertungMemo : verlauf ? entwurfAuswerten(verlauf, entwurf) : null;
  const schluessel = auswertung ? entwurfSchluessel(auswertung) : "";
  const simAktuell = !!(sim && sim.id && !sim.zurueck && sim.schluessel === schluessel);   // M9 (01.12) netz-steuerung-4 (3) : une simulation de retour ne vaut pas pour le brouillon (hier : sans)
  const elemente = tempoAn ? elementeMemo : verlauf ? steuerungElemente({ verlauf, modelle, funktionen }) : null;
  const version = verlauf && verlauf.einstellungen ? verlauf.einstellungen.version : null;

  const fehler = async (r) => {
    const f = steuerungFehler(r);
    if (f.gesperrt) setGesperrt(true);
    if (f.neuLaden) { setSim(null); await laden(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const simulieren = async () => {
    if (!auswertung || !auswertung.anzahl || !grundOk) return;
    setLaeuft(true); setMeldung(null);
    try {
      let ergebnis; let echt;
      if (steuerungTempoAn()) {   // M10 (04.12) lot P : le jumeau rapide, par tranches ; « Abbrechen » : rien n'est annoncé (hier : sans)
        const z = await zerlegt(auswertung.alt, auswertung.neu);
        if (!z) return;
        ({ ergebnis, echt } = z);
      } else {
        ergebnis = simuliereEinstellung(verlauf, auswertung.alt, auswertung.neu, { stichtag: verlauf.stichtag });
        echt = echtbetrieb(verlauf, auswertung.alt, auswertung.neu);   // M9 (01.12) netz-simulationsbericht (echt) : « Echtbetrieb (simuliert) », keiner / jeder angenommen — dans le navigateur, jamais annoncé au serveur (hier : sans)
      }
      let r;
      try { r = await repo.simulationMelden({ werte: auswertung.p_werte, stufen: auswertung.p_stufen, version, ergebnis: mitStand(ergebnisKurz(ergebnis), verlauf) }); }   // M9 (01.12) netz-steuerung-4 (2) : + l'empreinte du verlauf simulé (hier : le résumé seul)
      catch { r = { fehler: STEUERUNG_TEXT.nicht_gespeichert, code: null }; }
      if (istFehler(r)) { setSim({ ergebnis, echt, schluessel, id: null }); await fehler(r); return; }   // M9 (01.12) netz-simulationsbericht (echt) : + echt (hier : sans)
      setSim({ ergebnis, echt, schluessel, id: r && r.simulation_id ? r.simulation_id : null });   // M9 (01.12) netz-simulationsbericht (echt) : + echt (hier : sans)
      setMeldung({ fehler: false, text: tt(nachgespieltSatz(verlauf, duSatz("Simuliert: vier Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Übernehmen“."))) });
    } finally { setLaeuft(false); }
  };
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk) return;
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await repo.anwenden({ werte: auswertung.p_werte, stufen: auswertung.p_stufen, grund: grundSatz(grund), version, simulation: sim.id }); }
    catch { r = { fehler: STEUERUNG_TEXT.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) { await fehler(r); return; }
    setEntwurf(leererEntwurf()); setSim(null); setGrund("");
    await laden();
    setMeldung({ fehler: false, text: `${tt(STEUERUNG_TEXT.uebernommen)} ${r && r.version}.` }); setHinweisWeg(true);
  };
  const zuruecksetzen = async (v) => {
    if (!grundOk) return;
    setLaeuft(true); setMeldung(null);
    let r;
    const mitSim = sim && sim.zurueck === v && sim.id ? sim.id : null;   // M9 (01.12) netz-steuerung-4 (3) : la simulation de CE retour, s'il remonte
    try { r = await repo.zurueck(mitSim ? { version: v, grund: grundSatz(grund), simulation: mitSim } : { version: v, grund: grundSatz(grund) }); } catch { r = { fehler: STEUERUNG_TEXT.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(r)) {
      if (steuerungFehler(r).zurueckSimulieren) setZurueckNoetig(v);   // M9 (01.12) netz-steuerung-4 (3) (hier : sans)
      await fehler(r); return;
    }
    setEntwurf(leererEntwurf()); setSim(null); setGrund(""); setZurueckNoetig(null);
    await laden();
    setHinweisWeg(true);
    setMeldung({ fehler: false, text: `${tt(STEUERUNG_TEXT.zurueck)} ${r && r.version}${r && Array.isArray(r.nicht_exakt) && r.nicht_exakt.length
      ? ` · ${tt("später angelegte Stufen auf sicheren Wert gesetzt")}: ${r.nicht_exakt.length}` : ""}.` });
  };
  /** M9 (01.12) netz-steuerung-4 (3) : un retour qui REMONTE se simule d'abord — le jumeau rejoue la version visée, la simulation
   *  est annoncée (l'instantané de la version, l'empreinte du verlauf) ; « Zurücksetzen » l'emporte ensuite. */
  const zurueckSimulieren = async (v) => {
    const eintrag = versionen && Array.isArray(versionen.liste) ? versionen.liste.find((x) => x.version === v) : null;
    if (!eintrag || !verlauf || !grundOk) return;
    setLaeuft(true); setMeldung(null);
    try {
      const ziel = zurueckZiel(verlauf, eintrag);
      let ergebnis; let echt;
      if (steuerungTempoAn()) {   // M10 (04.12) lot P (hier : sans)
        const z = await zerlegt(auswertung.alt, ziel.neu);
        if (!z) return;
        ({ ergebnis, echt } = z);
      } else {
        ergebnis = simuliereEinstellung(verlauf, auswertung.alt, ziel.neu, { stichtag: verlauf.stichtag });
        echt = echtbetrieb(verlauf, auswertung.alt, ziel.neu);   // M9 (01.12) netz-simulationsbericht (echt) : (hier : sans)
      }
      let r;
      try { r = await repo.simulationMelden({ werte: ziel.p_werte, stufen: ziel.p_stufen, version, ergebnis: mitStand(ergebnisKurz(ergebnis), verlauf) }); }
      catch { r = { fehler: STEUERUNG_TEXT.nicht_gespeichert, code: null }; }
      if (istFehler(r)) { setSim({ ergebnis, echt, schluessel: null, id: null, zurueck: v }); await fehler(r); return; }   // M9 (01.12) netz-simulationsbericht (echt) : + echt (hier : sans)
      setSim({ ergebnis, echt, schluessel: null, id: r && r.simulation_id ? r.simulation_id : null, zurueck: v });   // M9 (01.12) netz-simulationsbericht (echt) : + echt (hier : sans)
      setMeldung({ fehler: false, text: tt(nachgespieltSatz(verlauf, duSatz("Zurücksetzen simuliert: vier Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Zurücksetzen“."))) });
    } finally { setLaeuft(false); }
  };
  const gruppeUmschalten = (k) => setGruppen((alt) => { const n = new Set(alt); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const stufeSetzen = (key, wert) => setEntwurf((e) => {
    const s = { ...e.stufen };
    if (wert === "") delete s[key]; else s[key] = Number(wert);
    return { ...e, stufen: s };
  });
  const warten = laeuft ? tt("Bitte warten …") : "";

  const elementZeile = (e) => {
    const key = `${e.art}|${e.element}|alle`;
    const wert = key in entwurf.stufen ? String(entwurf.stufen[key]) : e.stufe === null ? "" : String(e.stufe);
    return (
      <div key={key} className="tb-ablauf-schritt" data-steuerung-element={`${e.art}:${e.element}`} data-schutz={e.schutz || undefined}>
        <label className="tb-feld">
          <span>{tt(e.titel)}{e.grenze.text ? ` · ${tt(e.grenze.text)}` : ""}</span>
          <JosanWahl className="tb-feld-text" name={`stufe-${e.art}-${e.element}`} aria-label={`${tt("Stufe")}: ${e.titel}`} value={wert}
            onChange={(ev) => stufeSetzen(key, ev.target.value)}>
            {stufeOptionen(e.schutz, { hatZeile: e.stufe !== null }).map((o) => <option key={o.wert || "std"} value={o.wert}>{tt(o.text)}</option>)}
          </JosanWahl>
        </label>
        {e.andere.length ? <div className="tb-hinweis">{tt("Weitere Stufen")}: {e.andere.map((x) => `${x.aktion} ${x.stufe}`).join(", ")}</div> : null}
      </div>
    );
  };
  const globalZeile = (f) => {
    const w = elemente.werte;
    const ist = globalWert(w, f.key);
    const [a, b] = f.key.split(".");
    const imEntwurf = b ? (entwurf.werte[a] || {})[b] : entwurf.werte[a];
    const wert = imEntwurf === undefined ? ist : imEntwurf;
    const frei = standardFrei(verlauf);   // M9 (02.12) netz-echt-anwenden R2 : la décision du 02.12 en vigueur (hier : sans)
    const setzen = (x) => setEntwurf((e) => globalSetzen(e, w, f.key, x, { nurSchluessel: frei && a === "stufen_standard" }));   // M9 (02.12) netz-echt-anwenden R2 : la clé changée seule (hier : l'objet entier)
    const text = globalFeldText(f, frei);   // M9 (02.12) netz-echt-anwenden R2 : libellé vrai sous la décision (hier : f.text)
    return (
      <div key={f.key} className="tb-ablauf-schritt" data-steuerung-global={f.key}>
        <label className="tb-feld">
          <span>{tt(text)}</span>
          {f.art === "bool" ? <input type="checkbox" checked={wert === true} onChange={(ev) => setzen(ev.target.checked)} />
            : f.art === "stufe" || f.art === "stufe01" ? (
              <JosanWahl className="tb-feld-text" name={`global-${f.key}`} aria-label={tt(text)} value={String(wert ?? "")} onChange={(ev) => setzen(Number(ev.target.value))}>
                {globalOptionen(f, ist, frei).map((s) => <option key={s} value={String(s)}>{tt(STUFE_TEXT[s])}</option>)}{/* M9 (02.12) netz-echt-anwenden R2 : la valeur en vigueur (3) affichée, on ne fait que descendre (hier : [0, 1] / [0, 1, 2, 3]) */}
              </JosanWahl>
            ) : <input className="tb-feld-text" type="number" min={f.min} max={f.max} value={wert ?? ""}
              onChange={(ev) => { const n = Number(ev.target.value); if (Number.isFinite(n) && n >= f.min && n <= f.max) setzen(Math.round(n)); }} />}
        </label>
      </div>
    );
  };
  const funktionZeile = (f) => {
    const max = Math.min(3, ...elemente.ablaeufe.flatMap((a) => a.schritte).filter((s) => f.schritte.includes(s.element)).map((s) => s.grenze.max));
    return (
      <div key={f.id} className="tb-ablauf-schritt" data-steuerung-funktion={f.id}>
        <label className="tb-feld">
          <span>{tt(f.titel)} · {tt("Schritte")}: {f.schritte.length}{f.ohneTraeger !== null ? ` · ${tt("Tage ohne Träger (4 Wochen)")}: ${f.ohneTraeger}` : ""}</span>
          <JosanWahl className="tb-feld-text" name={`funktion-${f.id}`} aria-label={`${tt("Stufe für alle Schritte")}: ${f.titel}`} value=""
            onChange={(ev) => { if (ev.target.value !== "") setEntwurf((e) => funktionSetzen(e, f, Number(ev.target.value))); }}>
            {[{ wert: "", text: "— für alle Schritte setzen —" }, ...[0, 1, 2, 3].filter((s) => s <= max).map((s) => ({ wert: String(s), text: STUFE_TEXT[s] }))]
              .map((o) => <option key={o.wert || "leer"} value={o.wert}>{tt(o.text)}</option>)}
          </JosanWahl>
        </label>
        {max < 3 ? <div className="tb-hinweis">{tt(max === 0 ? "Lohn: Stufe 0 (Schutz)" : "max. Stufe 1 (Schutz)")}</div> : null}
      </div>
    );
  };
  const gruppeInhalt = (k) => {
    if (k === "global") return GLOBAL_FELDER.map(globalZeile);
    if (k === "signale") return elemente.signale.length ? elemente.signale.map(elementZeile) : <p className="tb-hinweis">{tt("Keine Signale in den letzten vier Wochen.")}</p>;
    if (k === "ablaeufe") return elemente.ablaeufe.map((a) => <div key={a.element}>{elementZeile(a)}{a.schritte.map(elementZeile)}</div>);
    return elemente.funktionen.map(funktionZeile);
  };

  const listeId = `${basisId}-steuerung`;
  const ergebnis = sim && sim.ergebnis;
  const vz = versionZeilen(versionen);
  /** Le résultat (le même rendu qu'hier). M10 (04.12) lot P-2 (q2) : sous la clé AN, gardé tant que la simulation ne change pas — un
   *  rendu de l'écran (frappe, clic) ne refait ni ses lignes ni le rapport (React ne redessine pas un élément identique). */
  const ergebnisZeichnen = () => {
    if (!ergebnis) return null;
    const wechsel = wechselZeilen(ergebnis);
    return (
      <div data-anker="tagesbericht.netz.steuerung.ergebnis">
        <p className="tb-hinweis">{tt("Nachgespielt")}: {ergebnis.von} – {ergebnis.stichtag} · {tt("bisher → neu")}</p>
        <p className="tb-hinweis" data-steuerung-herkunft="ergebnis">{tt(STEUERUNG_TEXT.zahlen_browser)}</p>{/* M9 (01.12) netz-steuerung-5 (b) : d'où viennent les nombres (hier : sans) */}
        {ergebnisZeilen(ergebnis).map((z) => (
          <div key={z.text} className="tb-ablauf-name" data-steuerung-zeile={z.text}>{tt(z.text)}: {zahlText(z.alt)} → {zahlText(z.neu)}{diffText(z.diff)}</div>
        ))}
        {wechsel.hoch.length ? <p className="tb-hinweis">{tt("Wechseln auf Stufe 2/3")}: {wechsel.hoch.map((x) => `${x.text} (${x.von}→${x.nach})`).join("; ")}</p> : null}
        {wechsel.runter.length ? <p className="tb-hinweis">{tt("Gehen unter Stufe 2")}: {wechsel.runter.map((x) => `${x.text} (${x.von}→${x.nach})`).join("; ")}</p> : null}
        {wechsel.geschuetzt.length ? <p className="tb-hinweis">{tt("Durch Schutz begrenzt")}: {wechsel.geschuetzt.map((x) => `${x.text} · ${x.grenze}`).join("; ")}</p> : null}
        {gfSatz(ergebnis) ? <p className="tb-hinweis" data-steuerung-gf="rueckstand">{tt(gfSatz(ergebnis))}</p> : null}
        {ergebnis.neu && ergebnis.neu.lohn_nur_gezaehlt ? <p className="tb-hinweis">{tt("Lohn-Einträge nur gezählt, nicht nachgespielt")}: {ergebnis.neu.lohn_nur_gezaehlt}</p> : null}
        {sim && sim.zurueck ? <p className="tb-hinweis">{tt("Simuliert: Zurücksetzen auf Version")} {sim.zurueck}</p> : null}
        <SimulationsBericht ansichten={berichtAnsichten(ergebnis, sim.echt, funktionen)} echtFehler={istEchtFehler(sim.echt)} />{/* M9 (01.12) netz-simulationsbericht : jours × rôles, proposé et en vigueur ; M9 (01.12) netz-simulationsbericht (echt) : trois vues — Testmodus, Echtbetrieb keiner / jeder angenommen (hier : tabelle={berichtTabelle(ergebnis, funktionen)}, une vue) */}
      </div>
    );
  };
  const ergebnisMemo = useMemo(() => (tempoAn ? ergebnisZeichnen() : null), [tempoAn, sim, funktionen]);   // eslint-disable-line react-hooks/exhaustive-deps -- ergebnis = sim.ergebnis
  const ergebnisBlock = tempoAn ? ergebnisMemo : ergebnisZeichnen();
  return (
    <div data-anker="tagesbericht.netz.steuerung">
      <div className="tb-ablauf-aktion">
        <button type="button" className="tb-knopf" aria-expanded={offen} aria-controls={listeId} onClick={() => setOffen((o) => !o)}>{tt(glossarWort("Steuerung des Netzes"))}</button>
        {hinweis && !hinweisWeg ? <p className="tb-fehler" role="status" data-anker="tagesbericht.netz.steuerung.hinweis">{hinweis}</p> : null}{/* r3 (P2) : dernier enfant — rien d'autre ne bouge (hier : sans) */}
      </div>
      {offen ? (
        <div id={listeId}>
          <p className="tb-hinweis">{tt("Jede Änderung wird zuerst mit den letzten vier Wochen simuliert und erst dann übernommen. Jede Version lässt sich zurücksetzen.")}</p>
          <div aria-live="polite" aria-atomic="true">
            {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"}>{meldung.text}</p> : null}
          </div>
          {lesefehler && !gesperrt ? <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => { setMeldung(null); laden(); }}>{tt("Erneut laden")}</button> : null}
          {!verlauf && !gesperrt && !lesefehler ? <p className="tb-hinweis">{tt("Steuerung wird geladen …")}</p> : null}
          {elemente && !gesperrt ? (
            <>
              {verlauf.schalter && verlauf.schalter.stufen_an === false
                ? <p className="tb-hinweis">{tt("Stufen 2 und 3 sind am Server noch nicht freigeschaltet: die Simulation zeigt, was sie täten.")}</p> : null}
              {GRUPPEN.map(([k, titel]) => (
                <div key={k} data-steuerung-gruppe={k}>
                  <div className="tb-ablauf-aktion">
                    <button type="button" className="tb-knopf" aria-expanded={gruppen.has(k)} aria-controls={`${listeId}-${k}`} onClick={() => gruppeUmschalten(k)}>{tt(titel)}</button>
                  </div>
                  {gruppen.has(k) ? <div id={`${listeId}-${k}`}>{gruppeInhalt(k)}</div> : null}
                </div>
              ))}
              {(schutzListe === undefined ? netzSchutzListeAn() : schutzListe === true) ? <><NetzSchutzEinstufung modelle={modelle} repo={einstufungRepo} startOffen={einstufungOffen === true} oeffnen={einstufungOeffnen} /><NetzSchutzListe modelle={modelle} repo={schutzRepo} /></> : null}{/* M9 (02.12) netz-schutz-erweitert : blocs repliés « Einstufung » et « Automatisch ohne Schutz » (clé client netz:schutz_liste_1202 ; hier : rien) */}
              {schrittSteuerungAn() ? <SchrittSteuerung verlauf={verlauf} modelle={modelle} steuerungRepo={repo} neuLaden={laden} /> : null}{/* M10-A9 (04.12) lot t8 : carte repliée « Schritt steuern », après les blocs d'hier (hier : rien) */}
              <label className="tb-feld">
                <span>{tt("Grund der Änderung (freiwillig)")}</span>
                <input className="tb-feld-text" type="text" maxLength={GRUND_MAX} value={grund} data-steuerung-feld="grund" onChange={(ev) => setGrund(ev.target.value)} />
              </label>
              <p className="tb-hinweis">{tt("Änderungen im Entwurf")}: {auswertung.anzahl}{sim && !simAktuell ? ` · ${tt("Entwurf seit der Simulation geändert — bitte erneut simulieren.")}` : ""}</p>
              <div className="tb-ablauf-aktion">
                <button type="button" className="tb-knopf" data-steuerung-geste="simulieren" disabled={laeuft || !auswertung.anzahl || !grundOk}
                  title={!grundOk ? tt(STEUERUNG_TEXT.grund_fehlt) : warten} onClick={simulieren}>{tt("Simulieren")}</button>{" "}
                {nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf" data-steuerung-geste="uebernehmen" disabled={laeuft || !simAktuell || !grundOk}
                  title={!simAktuell ? tt("Erst simulieren.") : warten} onClick={uebernehmen}>{tt("Übernehmen")}</button>}
              </div>
              {tempo ? <TempoFortschritt anmelden={anzeigeAnmelden} abbrechen={abbrechen} /> : null}{/* M10 (04.12) lot P : pendant le calcul seulement (hier : sans) */}
              {ergebnisBlock}
              <div data-anker="tagesbericht.netz.steuerung.versionen">
                <h4 style={H4}>{tt("Versionen")}</h4>
                {!vz.length ? <p className="tb-hinweis">{tt("Noch keine Version über die Steuerung.")}</p> : null}
                {vz.length ? <p className="tb-hinweis" data-steuerung-herkunft="versionen">{tt(STEUERUNG_TEXT.zahlen_browser_versionen)}</p> : null}{/* M9 (01.12) netz-steuerung-5 (b) (hier : sans) */}
                {vz.map((v) => (
                  <div key={v.version} className="tb-ablauf-schritt" data-steuerung-version={v.version}>
                    <div className="tb-ablauf-titel">{tt("Version")} {v.version} · {tt(v.art)}{v.zurueckAuf ? ` ${tt("auf")} ${v.zurueckAuf}` : ""}{v.aktuell ? ` · ${tt("gilt")}` : ""}</div>
                    <div className="tb-ablauf-name">{v.am.slice(0, 16).replace("T", " ")} · {tt("von")} {tt(v.von)}{v.grund ? ` · ${tt("Grund")}: ${v.grund}` : ""}</div>
                    {v.kannZurueck && !nurSehen ? (
                      <button type="button" className="tb-knopf" data-steuerung-geste="zuruecksetzen" disabled={laeuft || !grundOk || (zurueckNoetig === v.version && !(sim && sim.zurueck === v.version && sim.id))}
                        title={!grundOk ? tt(STEUERUNG_TEXT.grund_fehlt) : warten} onClick={() => zuruecksetzen(v.version)}>{tt("Zurücksetzen")}</button>
                    ) : null}
                    {v.kannZurueck && !nurSehen && zurueckNoetig === v.version ? (
                      <button type="button" className="tb-knopf" data-steuerung-geste="zurueck-simulieren" disabled={laeuft || !grundOk}
                        title={!grundOk ? tt(STEUERUNG_TEXT.grund_fehlt) : warten} onClick={() => zurueckSimulieren(v.version)}>{tt("Zurücksetzen simulieren")}</button>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {verlauf && !gesperrt ? <VerlaufAbdeckung verlauf={verlauf} /> : null}{/* Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : null) — dernier enfant (r3 P2) */}
        </div>
      ) : null}
    </div>
  );
}

/** M10 (04.12) lot P « Steuerung schnell » : la barre de progression et « Abbrechen ». Son propre état : une tranche finie ne
 *  redessine qu'elle (un rendu par point de %), jamais tout l'écran. `anmelden(f)` : f(fertig, gesamt) reçoit la progression. */
function TempoFortschritt({ anmelden, abbrechen }) {
  const [p, setP] = useState(0);
  useEffect(() => anmelden((fertig, gesamt) => setP(prozent(fertig, gesamt))), [anmelden]);
  return (
    <div className="tb-ablauf-aktion" role="status" data-steuerung-fortschritt={p}>
      <progress className="tb-anhang-fortschritt" max={100} value={p} aria-label={tt(TEMPO_TEXT.fortschritt)} />
      <p className="tb-hinweis">{tt(TEMPO_TEXT.laeuft)}: {p} %</p>
      <button type="button" className="tb-knopf" data-steuerung-geste="abbrechen" onClick={abbrechen}>{tt(TEMPO_TEXT.abbrechen)}</button>
    </div>
  );
}

/** M9 (01.12) netz-steuerung-4 (2) : le résumé annoncé porte l'empreinte du verlauf simulé (le serveur la recalcule). */
function mitStand(kurz, verlauf) {
  return verlauf && typeof verlauf.stand === "string" ? { ...kurz, verlauf_stand: verlauf.stand, verlauf_tage: verlauf.tage ?? 28 } : kurz;
}

// M9 (01.12) netz-simulationsbericht : styles INLINE (aucun CSS partagé) — une table simple, lisible à l'écran et à l'impression.
//  M9 (02.12) css-feinschliff P3 : les jours non ouvrés en var(--tx-muted) (hier : #777, 4,48:1 sur blanc — sous 4,5).
const ZELLE = Object.freeze({ border: "1px solid #ccc", padding: "2px 6px", textAlign: "right", whiteSpace: "nowrap" });
const KOPF = Object.freeze({ ...ZELLE, textAlign: "left", fontWeight: 600 });
const zelleText = (alt, neu) => (alt === neu ? String(neu) : `${neu} (${tt("bisher")} ${alt})`);

/** M9 (01.12) netz-simulationsbericht : « Simulationsbericht (4 Wochen) » — les cloches qui sonneraient, par jour et par rôle,
 *  avec le réglage proposé et, en regard, le réglage en vigueur ; totaux ; un bouton « Drucken ».
 *  M9 (01.12) netz-simulationsbericht (echt) : trois vues (onglets) — « Testmodus (würde läuten) », « Echtbetrieb (simuliert) — wenn
 *  keiner angenommen wird », « … — wenn jeder Vorschlag angenommen wird » ; « Drucken » imprime la vue choisie (hier : une table). */
export function SimulationsBericht({ ansichten, echtFehler = false }) {   // M9 (01.12) netz-simulationsbericht-2 : exportée (banc Chromium) ; + echtFehler (hier : interne, ansichten seul)
  const [wahl, setWahl] = useState("test");
  if (!Array.isArray(ansichten) || !ansichten.length) return null;
  const aktiv = ansichten.find((a) => a.id === wahl) || ansichten[0];
  const t = aktiv.tabelle;
  return (
    <div data-anker="tagesbericht.netz.steuerung.bericht" data-netz-druck-bereich="">
      <h4 style={H4}>{tt("Simulationsbericht (4 Wochen)")}</h4>
      <p className="tb-hinweis" data-steuerung-herkunft="bericht">{tt(STEUERUNG_TEXT.zahlen_browser)}</p>
      {ansichten.length > 1 ? <p className="tb-hinweis" data-steuerung-bericht="simulation">{tt(BERICHT_ECHT_TEXT.simulation)}</p> : null}
      {echtFehler ? <p className="tb-hinweis" role="alert" data-steuerung-bericht="echt-fehler">{tt(BERICHT_ECHT_TEXT.fehler)}</p> : null}{/* M9 (01.12) netz-simulationsbericht-2 (4) : l'échec se dit (hier : la vue disparaissait sans un mot) */}
      <div data-steuerung-bericht="grenzen">{/* M9 (01.12) netz-simulationsbericht-2 (1) : les limites à l'écran (hier : absentes) */}
        <p className="tb-hinweis"><strong>{tt(BERICHT_ECHT_TEXT.grenzen_titel)}</strong></p>
        <ul className="tb-hinweis">
          <li data-steuerung-grenze="takt">{tt(BERICHT_ECHT_TEXT.takt)}</li>
          {ansichten.length > 1 || echtFehler ? BERICHT_ECHT_TEXT.grenzen.map((g, i) => <li key={i} data-steuerung-grenze={`echt-${i}`}>{tt(g)}</li>) : null}
        </ul>
      </div>
      {ansichten.length > 1 ? (
        <div className="tb-ablauf-aktion" role="tablist" data-netz-druck-aus="" aria-label={tt("Ansicht des Berichts")}>
          {ansichten.map((a) => (
            <button key={a.id} type="button" role="tab" className="tb-knopf" aria-selected={a.id === aktiv.id} data-steuerung-ansicht={a.id}
              style={a.id === aktiv.id ? { fontWeight: 700, textDecoration: "underline" } : undefined} onClick={() => setWahl(a.id)}>{tt(a.titel)}</button>
          ))}
        </div>
      ) : null}
      <div role={ansichten.length > 1 ? "tabpanel" : undefined} data-steuerung-bericht-ansicht={aktiv.id}>
        {ansichten.length > 1 ? <h5>{tt(aktiv.titel)}</h5> : null}
        {aktiv.satz ? <p className="tb-hinweis" data-steuerung-bericht="annahme">{tt(aktiv.satz)}</p> : null}
        <p className="tb-hinweis">{tt("Nachgespielt")}: {t.von} – {t.bis} · {tt(t.satz)}</p>
        <p className="tb-hinweis">{tt("Zahl = vorgeschlagene Einstellung; in Klammern die geltende Einstellung, wenn sie abweicht.")}</p>
        <p className="tb-hinweis" data-steuerung-bericht="gesamt">{tt("Glocken gesamt")}: {zelleText(t.gesamt.alt, t.gesamt.neu)}</p>
        {aktiv.offen ? <p className="tb-hinweis" data-steuerung-bericht="offen">{tt(BERICHT_ECHT_TEXT.offen)}: {zelleText(aktiv.offen.alt, aktiv.offen.neu)}</p> : null}
        {t.spalten.length ? (
          <div style={{ overflowX: "auto", maxWidth: "100%" }} data-netz-druck-scroll="">
            <table style={{ borderCollapse: "collapse", fontSize: "0.85em" }}>
              <thead>
                <tr>
                  <th style={KOPF}>{tt("Tag")}</th>
                  {t.spalten.map((s) => <th key={s.rolle} style={KOPF}>{tt(s.text)}</th>)}
                  <th style={KOPF}>{tt("Summe")}</th>
                </tr>
              </thead>
              <tbody>
                {t.zeilen.map((z) => (
                  <tr key={z.tag} data-steuerung-bericht-tag={z.tag} style={z.werktag ? undefined : { color: "var(--tx-muted)" }}>
                    <th style={KOPF}>{z.text}</th>
                    {z.zellen.map((c, i) => <td key={t.spalten[i].rolle} style={ZELLE}>{zelleText(c.alt, c.neu)}</td>)}
                    <td style={{ ...ZELLE, fontWeight: 600 }}>{zelleText(z.summe.alt, z.summe.neu)}</td>
                  </tr>
                ))}
                <tr data-steuerung-bericht-tag="summe">
                  <th style={KOPF}>{tt("Summe")}</th>
                  {t.spalten.map((s) => <td key={s.rolle} style={{ ...ZELLE, fontWeight: 600 }}>{zelleText(s.alt, s.neu)}</td>)}
                  <td style={{ ...ZELLE, fontWeight: 600 }}>{zelleText(t.gesamt.alt, t.gesamt.neu)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : <p className="tb-hinweis">{tt("In den vier Wochen hätte keine Glocke geläutet — weder mit der geltenden noch mit der vorgeschlagenen Einstellung.")}</p>}
      </div>
      <div className="tb-ablauf-aktion" data-netz-druck-aus="">
        <button type="button" className="tb-knopf" data-steuerung-geste="drucken" onClick={drucken}>{tt("Drucken")}</button>
      </div>
    </div>
  );
}

/** M9 (01.12) netz-simulationsbericht (echt) : simuliereEchtbetrieb sans jamais casser « Simulieren ».
 *  M9 (01.12) netz-simulationsbericht-2 (4) : une erreur = { fehler: true }, que l'écran DIT (hier : null, la vue disparaissait). */
function echtbetrieb(verlauf, alt, neu) {
  try { return simuliereEchtbetrieb(verlauf, alt, neu, { stichtag: verlauf.stichtag }); } catch { return { fehler: true }; }
}
const istEchtFehler = (echt) => !!(echt && typeof echt === "object" && echt.fehler === true);
