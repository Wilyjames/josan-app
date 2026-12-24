// ============================================================
//  ZWILLING · « 🧪 EINSTELLUNG TESTEN » (lot R, M10 03.12 ; clé zwilling:rejeu_reglage_1203, Leitung seule).
//  Un changement — Frist d'une étape, Träger d'une étape, Stufe d'un Ablauf / d'une étape, Eskalation — se REJOUE d'abord sur les
//  4 dernières semaines réelles (netz_zwilling_verlauf, lecture seule ; rejeuReglage.js, calcul au clic, AUCUN appel) ; la
//  différence s'affiche (gestes qui changeraient, retards évités / créés, charge par fonction avant / après). Puis :
//   · « Übernehmen » — Frist / Träger : netz_reglage_anwenden (1 appel ; versionné, annulable ; Leitung jugée AU SERVEUR) ;
//     Stufe / Eskalation : le chemin de la Steuerung du réseau (simulation annoncée + anwenden, la règle d'hier) ;
//   · « Verwerfen » — rien n'est envoyé ; « Zurücksetzen » — un clic, une version neuve, l'état d'avant revient.
//  Les brouillons des autres lots (L « Lernen », QV-2 « Entlastung ») arrivent par zwillingEntwurf.js : la carte s'ouvre, se
//  montre (défilement), se remplit, garde la preuve mesurée (beleg). Monté seulement sous la clé ET pour la Leitung : AUS, rien.
//  Lecture à l'OUVERTURE seulement (jamais au rendu du Cockpit) ; « nicht gelesen » quand le verlauf manque, jamais « in Ordnung ».
// ============================================================
import { memo, startTransition, useCallback, useEffect, useId, useMemo, useRef, useState } from "react"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { steuerungRepository } from "../netzVorschlaege.js";
import { reglageRepository } from "../rejeuReglageDienst.js";
import { entwurfAbonnieren, entwurfAktuell, entwurfLeeren } from "../zwillingEntwurf.js";
import { aenderungAus, rejeuPlanSchritte, rejeuHistorieSchritte, rejeuErgebnis, aenderungText, belegText, vergleichZeilen, lastZeilen, reglageFehler, reglageVersionZeilen,
  grundVorschlag, REJEU_TEXT as R, FRIST_MAX, GRUND_MAX } from "../rejeuReglage.js";
import { werteVon, PALIER_NAMEN } from "../../../lib/zwilling/reglerSimulation.js";
import { zwillingRechnen } from "../../zwillingRechner/rejeuRechner.js";
import { zwillingSignalSchwelleAn, SCHWELLE_ART } from "../zwillingSignalSchwelle.js";   // lot S (M10 04.12)
import SignalSchwelleTeil from "./SignalSchwelleTeil.jsx";   // lot S (M10 04.12)
import { zwillingEskalationAn } from "../zwillingEskalation.js";   // lot G2 (M10 04.12)
import EskalationKetteTeil from "./EskalationKetteTeil.jsx";   // lot G2 (M10 04.12)
import { endbedingungZeile } from "../zwillingSchrittEnde.js";   // lot T1 (M10 04.12)
// M10 (04.12) lot G1 « rejeu global » (clé zwilling:rejeu_global_1204) : tout le réseau, jumeau rapide, par tranches (hier : sans)
import { zwillingRejeuGlobalAn, rejeuGlobalSchritte, globalEinheiten, globalZeilen, grenzenZeilen, rollenZeilen, ablaufZeile, GLOBAL_TEXT } from "../rejeuGlobal.js";
import { globalRechnenNetz, globalRechnerSchliessen, globalRunde } from "../../zwillingRechner/rejeuGlobalRechner.js";   // G1-bis : dans son Worker (hier : globalRechnen, sur le fil)
import { prozent } from "../steuerungTempo.js";
import VerlaufAbdeckung, { nachgespieltSatz } from "./VerlaufAbdeckung.jsx";   // Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : rien, la phrase d'hier)
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (décision 66) : en-tête premium sous G2 AN
import { netzLinienAn, netzIc } from "../netzLinien.jsx"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";   // M9 (05.12) lot E : les emoji → icônes au trait sous netz:audit_bild_1205 (AUS : l'octet d'hier)

const ARTEN = Object.freeze([{ id: "frist", text: "Frist eines Schritts" }, { id: "traeger", text: "Träger eines Schritts" },
  { id: "stufe", text: "Stufe des Netzes" }, { id: "eskalation", text: "Eskalation" }]);
const PALIER_TEXT = Object.freeze({ erinnerung: "Erinnerung", vertretung: "Vertretung", leitung: "Leitung", gf: "Geschäftsführung" });
const STUFE_TEXT = Object.freeze({ 0: "0 · Aus", 1: "1 · Vorschlagen", 2: "2 · Automatisch mit Einspruch", 3: "3 · Automatisch" });
const ruhe = () => new Promise((r) => { setTimeout(r, 0); });   // rend la main au navigateur entre deux tranches
/** Un générateur de rejeuReglage.js, une tranche par tâche (R2) ; s'arrête dès que `weiter()` est faux. */
async function stueckweise(gen, weiter) {
  await ruhe();
  let x = gen.next();
  while (!x.done) { await ruhe(); if (!weiter()) return null; x = gen.next(); }
  return x.value;
}
const leer = () => ({ art: "frist", ablaufId: "", nr: "", wert: "", signal: null, quelle: "hand", beleg: null, alt: null });
const ausEntwurf = (e) => ({ art: e.art, ablaufId: e.ablaufId || "", nr: e.nr == null ? "" : String(e.nr),
  wert: Array.isArray(e.wert) ? [...e.wert] : String(e.wert), signal: e.signal || null, quelle: e.quelle || "hand", beleg: e.beleg || null, alt: e.alt ?? null });

/** @param {{ modelle?, funktionen?, verlaufRepo?, reglageRepo?, steuerungRepo?, start? }} props
 *  `start` (bancs) : { verlauf, versionen } déjà lus — aucune lecture. */
export default function NetzRegelTest({ modelle = [], funktionen = [], verlaufRepo = steuerungRepository, reglageRepo = reglageRepository,
  steuerungRepo = steuerungRepository, start = null } = {}) {
  const basis = useId();
  const wurzel = useRef(null);
  const [entwurfDa, setEntwurfDa] = useState(() => entwurfAktuell());   // le brouillon tendu par L / QV-2 (zwillingEntwurf.js)
  const [offen, setOffen] = useState(() => !!start || !!entwurfAktuell());
  const [verlauf, setVerlauf] = useState(() => (start ? start.verlauf : undefined));   // undefined : pas lu ; null : nicht gelesen
  const [versionen, setVersionen] = useState(() => (start ? start.versionen : undefined));
  const [gesperrt, setGesperrt] = useState(null), nurSehen = tiefZu();
  const [form, setForm] = useState(() => (entwurfAktuell() ? ausEntwurf(entwurfAktuell()) : leer()));
  const [sim, setSim] = useState(null);   // { schluessel, a, r }
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [rechnet, setRechnet] = useState(null);   // { fertig, gesamt } pendant « Simulieren » (le jumeau tourne hors du fil)
  const lauf = useRef(null);   // la simulation en cours : { abbrechen }
  // M10 (04.12) lot G1 : la barre du rejeu global s'inscrit ici (seule elle se redessine) ; « alle anzeigen » des effets de bord (hier : sans)
  const fortschritt = useRef(null);
  const anmelden = useCallback((f) => { fortschritt.current = f; return () => { if (fortschritt.current === f) fortschritt.current = null; }; }, []);
  const [alleNeben, setAlleNeben] = useState(false);
  const alleZeigen = useCallback(() => { startTransition(() => setAlleNeben(true)); }, []);   // greffe de f20ec4792b : par transition

  const aktiveM = useMemo(() => (Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am), [modelle]);
  const aktiveF = useMemo(() => (Array.isArray(funktionen) ? funktionen : []).filter((f) => f && f.id && !f.archiviert && !f.archiviert_am), [funktionen]);

  const laden = async () => {
    let v; let s;
    try { [v, s] = await Promise.all([verlaufRepo.verlauf(28), reglageRepo.versionen()]); } catch { v = null; s = null; }
    setVerlauf(v && !istFehler(v) && typeof v === "object" ? v : null);
    if (s && istFehler(s)) { const f = reglageFehler(s); if (f.gesperrt) setGesperrt(f.text); setVersionen(null); } else setVersionen(s && typeof s === "object" ? s : null);
  };
  // un brouillon arrive : la carte s'ouvre, se montre, se remplit (la preuve reste)
  const aufnehmen = (e) => {
    setEntwurfDa(e || null);
    if (!e) return;
    setOffen(true); setForm(ausEntwurf(e)); setSim(null); setGrund(""); setMeldung(null);
    try { if (wurzel.current && typeof wurzel.current.scrollIntoView === "function") wurzel.current.scrollIntoView({ block: "start", behavior: "smooth" }); } catch { /* sans défilement */ }
  };
  useEffect(() => entwurfAbonnieren(() => aufnehmen(entwurfAktuell())), []);
  // la carte disparaît : la simulation en cours s'arrête (son Worker est tué)
  useEffect(() => () => { if (lauf.current) lauf.current.abbrechen(); lauf.current = null; globalRechnerSchliessen(); }, []);   // G1-bis : et le Worker du rejeu global, s'il y en a un (hier : sans)
  // lecture à l'OUVERTURE seulement (jamais au rendu du Cockpit), hors du corps de l'effet
  useEffect(() => {
    if (!offen || verlauf !== undefined) return undefined;
    let ab = false;
    Promise.resolve().then(() => { if (!ab) laden(); });
    return () => { ab = true; };
  }, [offen]);   // eslint-disable-line react-hooks/exhaustive-deps

  const werte = werteVon(verlauf && verlauf.einstellungen && verlauf.einstellungen.werte);
  const ablaufId = form.ablaufId || (aktiveM[0] || {}).id || "";
  const verlaufAblauf = verlauf && Array.isArray(verlauf.ablaeufe) ? verlauf.ablaeufe.find((x) => x.id === ablaufId) : null;
  const modell = aktiveM.find((m) => m.id === ablaufId) || null;
  const schritte = (verlaufAblauf ? verlaufAblauf.schritte : modell && Array.isArray(modell.schritte) ? modell.schritte : []) || [];
  const titel = (nr) => { const s = modell && Array.isArray(modell.schritte) ? modell.schritte.find((x) => x.nr === nr) : null; return s && s.titel ? `${nr} · ${s.titel}` : `Schritt ${nr}`; };
  const nr = form.nr === "" ? (form.art === "stufe" ? null : (schritte[0] || {}).nr ?? null) : Number(form.nr);
  const schritt = schritte.find((s) => s.nr === nr) || null;
  const wertJetzt = () => {
    if (form.art === "frist") return form.wert === "" ? (schritt ? schritt.frist_werktage : "") : form.wert;
    if (form.art === "traeger") return form.wert === "" ? (schritt ? schritt.funktion_id : "") : form.wert;
    if (form.art === "stufe") return form.wert === "" ? "1" : form.wert;
    return form.wert;
  };
  const endeZeile = form.signal ? null : endbedingungZeile(verlauf, ablaufId, nr);   // M10 (04.12) lot T1 : la condition de fin de l'étape choisie (AUS : null)
  // une chaîne par étape (lot L : noms seuls) — réglée comme le geste « erinnern » de l'étape (rejeuReglage.js, ketteAus)
  const kette = form.art === "eskalation" && Array.isArray(form.wert) && form.wert.length > 0 && form.wert.every((x) => !String(x).includes(":"));
  const eskalationWert = () => {
    if (Array.isArray(form.wert)) return form.wert;
    return PALIER_NAMEN.map((p) => `${p}:${werte.paliers[p]}`);
  };
  const palierZahl = (p) => {
    const w = eskalationWert().map((x) => String(x).split(":")).find((x) => x[0] === p);
    return w && w[1] !== undefined ? w[1] : String(werte.paliers[p] ?? "");
  };
  const roherEntwurf = () => {
    const w = wertJetzt();
    const wert = form.art === "frist" || form.art === "stufe" ? Number(w) : form.art === "eskalation" ? eskalationWert() : String(w);
    return { art: form.art, ablaufId: form.signal && form.art === "stufe" ? null : ablaufId, nr: form.signal ? null : nr, signal: form.signal, wert, quelle: form.quelle, beleg: form.beleg };
  };
  const schluessel = JSON.stringify(roherEntwurf());
  const simAktuell = !!(sim && sim.schluessel === schluessel && sim.r && !sim.r.fehler);
  const grundOk = grundFrei(grund);

  const setze = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v, ...(k === "art" || k === "ablaufId" ? { wert: "", ...(k === "ablaufId" ? { nr: "" } : {}) } : {}), ...(k === "nr" ? { wert: "" } : {}) })); setMeldung(null); };
  const palierSetzen = (p) => (e) => {
    const v = e.target.value;
    setForm((f) => ({ ...f, wert: PALIER_NAMEN.map((q) => `${q}:${q === p ? v : palierZahl(q)}`) }));
    setMeldung(null);
  };

  // SIMULIEREN : au clic, en mémoire — aucun appel, rien d'écrit. Le plan et le résultat se calculent ici, chacun dans sa
  // tranche ; les deux rejeux du jumeau tournent hors du fil principal (zwillingRechnen : Worker, « avant » en cache).
  const anhalten = () => { const l = lauf.current; lauf.current = null; if (l) l.abbrechen(); setRechnet(null); };
  const simulieren = async () => {
    if (!verlauf) { setMeldung({ fehler: true, text: tt(R.nicht_gelesen) }); return; }
    // M10 (04.12) lot G1 / greffe de f20ec4792b : sous la clé, tout le réseau (simulierenGlobal) ; la tâche du clic ne redessine rien
    // (aucun état synchrone : l'arrêt d'une simulation en cours et le reste passent par une transition) (hier : l'Ablauf seul, ci-dessous)
    if (zwillingRejeuGlobalAn()) { await simulierenGlobal(); return; }
    anhalten();
    const a = aenderungAus(roherEntwurf(), verlauf);
    if (a.fehler) { setSim({ schluessel, a, r: { fehler: a.fehler, nichtVerfuegbar: !!a.nichtVerfuegbar, gleich: !!a.gleich, abgelehnt: !!a.abgelehnt } }); setMeldung(null); return; }
    const ich = { abbrechen: () => {} };
    lauf.current = ich;
    setSim(null); setMeldung(null); setRechnet({ fertig: 0, gesamt: 2 });
    const weiter = () => lauf.current === ich;
    const plan = await stueckweise(rejeuPlanSchritte(verlauf, a), weiter);
    if (!weiter()) return;
    if (plan.fehler) { lauf.current = null; setRechnet(null); setSim({ schluessel, a, r: plan }); return; }
    const job = (seite) => ({ verlauf: plan[seite].verlauf, einstellung: plan[seite].einstellung, stichtag: plan.stichtag, takt: plan.takt });
    const l = zwillingRechnen([{ ...job("alt"), schluessel: plan.schluessel }, job("neu")],
      { fortschritt: (fertig, gesamt) => { if (lauf.current === ich) setRechnet({ fertig, gesamt }); } });
    ich.abbrechen = l.abbrechen;
    l.ergebnis.catch(() => {});   // annulé pendant l'histoire : le refus est attendu, jamais « non traité »
    const hv = await stueckweise(rejeuHistorieSchritte(plan), weiter);   // pendant que le jumeau tourne
    if (!weiter()) return;
    let ra; let rn;
    try { [ra, rn] = await l.ergebnis; } catch (e) {
      if (lauf.current !== ich) return;
      lauf.current = null; setRechnet(null);
      if (!e || !e.abgebrochen) setSim({ schluessel, a, r: { fehler: R.nicht_gelesen, nichtGelesen: true } });
      return;
    }
    if (!weiter()) return;
    await ruhe();
    if (!weiter()) return;
    const r = rejeuErgebnis(plan, ra, rn, hv);
    lauf.current = null; setRechnet(null);
    setSim({ schluessel, a, r });
    setGrund((g) => g || grundVorschlag(a)); setMeldung({ fehler: false, text: tt(nachgespieltSatz(verlauf, R.simuliert)) });
  };
  // M10 (04.12) lot G1 « rejeu global » : TOUT le réseau rejoué avec le réglage (jumeau rapide, rejeuGlobal.js) — G1-bis : dans le
  // Web Worker du rejeu global (globalRechnenNetz ; sans Worker : par tranches sur le fil) ; la barre seule se redessine ; « Abbrechen » : rien n'est gardé.
  // Aucun appel, rien d'écrit (hier : sans).
  // Greffe de f20ec4792b : chaque changement d'état du global est une TRANSITION (startTransition) — React dessine la carte par
  // morceaux au lieu d'un bloc dans la tâche du clic ou du résultat ; le clic n'arrête que la simulation en cours et demande l'écran
  // « läuft » ; l'Änderung se lit à la tâche suivante.
  const simulierenGlobal = async () => {
    const alt = lauf.current; if (alt) alt.abbrechen();
    const ich = { abbrechen: () => {} };
    lauf.current = ich;
    const roh = roherEntwurf();
    startTransition(() => { setSim(null); setMeldung(null); setAlleNeben(false); setRechnet({ fertig: 0, gesamt: 1, global: true }); });
    await globalRunde();
    if (lauf.current !== ich) return;
    const a = aenderungAus(roh, verlauf);
    if (a.fehler) {
      lauf.current = null;
      startTransition(() => { setRechnet(null); setSim({ schluessel, a, r: { fehler: a.fehler, nichtVerfuegbar: !!a.nichtVerfuegbar, gleich: !!a.gleich, abgelehnt: !!a.abgelehnt } }); setMeldung(null); });
      return;
    }
    const l = globalRechnenNetz(verlauf, a, { gesamt: globalEinheiten(verlauf), faden: () => rejeuGlobalSchritte(verlauf, a),
      fortschritt: (f, g) => { if (lauf.current === ich && fortschritt.current) fortschritt.current(f, g); } });
    ich.abbrechen = l.abbrechen;
    let x;
    try { x = await l.ergebnis; } catch (e) {
      if (lauf.current !== ich) return;
      lauf.current = null;
      startTransition(() => { setRechnet(null); if (!e || !e.abgebrochen) setSim({ schluessel, a, r: { fehler: R.nicht_gelesen, nichtGelesen: true } }); });
      return;
    }
    if (lauf.current !== ich) return;
    lauf.current = null;
    startTransition(() => {
      setRechnet(null);
      setSim({ schluessel, a, r: x.wert, ms: x.ms, worker: !!x.worker });
      if (x.wert && !x.wert.fehler) { setGrund((g) => g || grundVorschlag(a)); setMeldung({ fehler: false, text: tt(nachgespieltSatz(verlauf, R.simuliert)) }); }
    });
  };
  const abbrechenGlobal = () => {
    const l = lauf.current; lauf.current = null; if (l) l.abbrechen();
    startTransition(() => { setRechnet(null); setMeldung({ fehler: false, text: tt(GLOBAL_TEXT.abgebrochen) }); });
  };
  const fehler = async (r) => {
    const f = reglageFehler(r);
    if (f.gesperrt) setGesperrt(f.text);
    if (f.neuLaden) { setSim(null); await laden(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const fertig = async (text) => {
    entwurfLeeren(); setSim(null); setGrund(""); setForm(leer());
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
      if (a.eigen) {
        const av = versionen && Array.isArray(versionen.ablaeufe) ? (versionen.ablaeufe.find((x) => x.id === a.ablaufId) || {}).version : null;
        res = await reglageRepo.anwenden({ entwurf: { art: a.art, ablauf_id: a.ablaufId, nr: a.nr, wert: a.wert, quelle: a.quelle }, grund: grundSatz(grund), ablaufVersion: av ?? null, ergebnis: r.ergebnis });
      } else {
        const ein = r.steuerung;
        const version = verlauf && verlauf.einstellungen ? verlauf.einstellungen.version : null;
        const gemeldet = await steuerungRepo.simulationMelden({ werte: ein.p_werte, stufen: ein.p_stufen, version,
          ergebnis: { ...r.ergebnis, ...(typeof verlauf.stand === "string" ? { verlauf_stand: verlauf.stand, verlauf_tage: verlauf.tage ?? 28 } : {}) } });
        res = istFehler(gemeldet) ? gemeldet
          : await steuerungRepo.anwenden({ werte: ein.p_werte, stufen: ein.p_stufen, grund: grundSatz(grund), version, simulation: gemeldet && gemeldet.simulation_id });
      }
    } catch { res = { fehler: R.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(R.uebernommen)} ${res && res.version}.`);
  };
  // VERWERFEN : rien n'est envoyé
  const verwerfen = () => {
    // greffe de f20ec4792b : sous la clé, le rapport global se retire par une transition (hier : rendu synchrone)
    if (zwillingRejeuGlobalAn()) {
      const l = lauf.current; lauf.current = null; if (l) l.abbrechen();
      startTransition(() => { entwurfLeeren(); setRechnet(null); setSim(null); setGrund(""); setForm(leer()); setMeldung({ fehler: false, text: tt(R.verworfen) }); });
      return;
    }
    anhalten(); entwurfLeeren(); setSim(null); setGrund(""); setForm(leer()); setMeldung({ fehler: false, text: tt(R.verworfen) });
  };
  const zuruecksetzen = async (v) => {
    if (laeuft) return;
    setLaeuft(true); setMeldung(null);
    let res;
    try { res = await reglageRepo.zurueck({ version: v, grund: `Zurückgesetzt (Version ${v})` }); } catch { res = { fehler: R.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(R.zurueck)} ${res && res.version}.`);
  };

  const glob = zwillingRejeuGlobalAn();   // M10-V5 (04.12) porte visuelle 6 : la carte premium sous la clé du rejeu global (AUS : faux, la carte d'hier)
  const feld = (label, kind, k, stil = glob ? SG.label : undefined) => <label className="tb-feld" style={{ minWidth: 0 }} data-regel-feld={k}><span className="tb-feld-label" style={stil}>{tt(label)}</span>{kind}</label>;   // M10-V5 (04.12) : `stil` seulement pour la partie G2 (clé AN) ; AUS : undefined, aucun attribut — le rendu d'hier
  const wahl = (k, value, optionen, onChange = setze(k)) => (
    <JosanWahl className="tb-feld-text" name={`${basis}-${k}`} value={value} onChange={onChange} data-regel-wahl={k}>
      {optionen.map((o) => <option key={o.id} value={o.id}>{tt(o.text)}</option>)}
    </JosanWahl>);
  const zahl = (k, value, min, max, onChange) => <input className="tb-feld-text" style={glob ? SG.zahl : S.eingabe} type="number" inputMode="numeric" min={min} max={max}
    name={`${basis}-${k}`} value={value} onChange={onChange} data-regel-zahl={k} />;
  const r = sim ? sim.r : null;
  const zeilen = r && !r.fehler && !r.global ? vergleichZeilen(r) : [];   // M10 (04.12) lot G1 : le global a ses lignes (hier : sans !r.global)
  const last = r && !r.fehler && !r.global ? lastZeilen(r, { funktionen }) : [];   // greffe de f20ec4792b : le global les lit dans GlobalGrenzen (hier : sans !r.global)
  const vZeilen = versionen ? reglageVersionZeilen(versionen, { modelle, funktionen }) : [];
  const beleg = belegText(form.beleg);
  const signalNurAnzeige = form.art === "signal_schwelle";
  const schwelleAn = zwillingSignalSchwelleAn();   // lot S (M10 04.12) : AUS → la carte d'hier
  const li = netzLinienAn();   // M9 (05.12) lot E
  // lot G2 (M10 04.12) : clé AN → une chaîne d'étape (noms du lot L, ou paliers avec jours) va à la chaîne réelle ; AUS : la carte d'hier
  const ketteTeil = form.art === "eskalation" && Array.isArray(form.wert) && form.wert.length > 0 && zwillingEskalationAn()
    && (kette || form.wert.every((x) => x && typeof x === "object"));
  // M10 (04.12) lot G1 « rejeu global » : la différence de TOUT le réseau (sous la clé seulement ; hier : sans)
  // Greffe de f20ec4792b : le rapport est fait de composants mémorisés (GlobalKopf, GlobalAblaeufe, GlobalGrenzen) — mêmes éléments,
  // même ordre ; React ne les redessine pas quand on tape le Grund (hier : un seul bloc dans le rendu de la carte).
  const P = glob ? SG : S;   // M10-V5 (04.12) porte visuelle 6 : la carte sous la clé du rejeu global (G1-bis) ; AUS / sans la clé : S, à l'octet
  const globalErgebnis = () => {
    const anzahl = verlauf && Array.isArray(verlauf.ablaeufe) ? verlauf.ablaeufe.length : null;
    return (
      <div style={{ ...P.bereich }} data-regel-ergebnis={r.art} data-regel-global="">
        <p style={P.satz} data-regel-aenderung="">{aenderungText(sim.a, { modelle, funktionen })}</p>
        <GlobalKopf r={r} ms={sim.ms} worker={!!sim.worker} anzahl={anzahl} />
        <GlobalAblaeufe r={r} modelle={modelle} alleNeben={alleNeben} alleZeigen={alleZeigen} />
        <GlobalGrenzen r={r} funktionen={funktionen} />
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(R.annahme)}</p>
        <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={glob ? SG.label : undefined}>{tt("Grund")}</span>
          <input className="tb-feld-text" style={P.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
            onChange={(e) => setGrund(e.target.value)} data-regel-grund="" /></label>
        {!grundOk ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(R.grund_fehlt)}</p> : null}
        <div style={P.knoepfe}>
          {gesperrt || nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={P.gross} data-regel-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft} title={!simAktuell ? tt("Erst simulieren — das Ergebnis muss zur aktuellen Regel passen") : !grundOk ? tt("Bitte einen Grund angeben") : undefined} onClick={uebernehmen}>{glob ? <LinienIcon name="check" size={18} /> : "✔ "}{tt("Übernehmen")}</button>}
          <button type="button" className="tb-knopf" style={P.gross} data-regel-geste="verwerfen" disabled={laeuft} onClick={verwerfen}>{glob ? <LinienIcon name="kreuz" size={18} /> : netzIc("✖ ", li)}{tt("Verwerfen")}</button>
        </div>
      </div>
    );
  };

  return (
    <div ref={wurzel} style={P.karte} data-cockpit="regel-test">
      {ketteTeil || glob ? <button type="button" className="tb-knopf" style={V5_KOPF.knopf} aria-expanded={offen} data-regel-geste="oeffnen" onClick={() => setOffen((o) => !o)}>
        <span style={V5_KOPF.titel}><span style={V5_KOPF.ic} aria-hidden="true"><LinienIcon name="einstellungen" size={20} /></span>{tt(R.titel)}</span>
        <span aria-hidden="true" style={{ display: "inline-flex", transform: offen ? "rotate(90deg)" : "none" }}><LinienIcon name="chevron" size={18} /></span>
      </button> : <button type="button" className="tb-knopf" style={P.kopfKnopf} aria-expanded={offen} data-regel-geste="oeffnen" onClick={() => setOffen((o) => !o)}>
        <span>{netzIc("🧪 ", li)}{tt(R.titel)}</span><span aria-hidden="true">{offen ? "▾" : "▸"}</span>
      </button>}{/* M10-V5 (décision 66) : en-tête premium quand la carte porte la partie G2 (clé zwilling:eskalation_1204 AN) ou sous la clé du rejeu global (porte visuelle 6) ; sinon celui d'hier, à l'octet */}
      {offen ? <>
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(R.was)}</p>
        {gesperrt ? <p className="tb-fehler" data-regel-gesperrt="">{tt(gesperrt)}</p> : null}
        {verlauf === undefined ? <p className="tb-hinweis" data-regel-laedt="">{tt("Bitte warten …")}</p> : null}
        {verlauf === null ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-regel-nicht-gelesen="verlauf">{tt(R.nicht_gelesen)}</p> : null}
        {verlauf ? <VerlaufAbdeckung verlauf={verlauf} /> : null}{/* Z1 V394 (13.12) : « Verlauf: n von 4 Wochen » — clé zwilling:verlauf_ehrlich_1213 (AUS : null) */}
        {form.quelle !== "hand" ? <p style={P.text} data-regel-quelle={form.quelle}>
          {ketteTeil || glob ? <span style={V5_KOPF.stark}>{tt(form.quelle === "lernen" ? "Vorschlag aus der Messung" : "Vorschlag: Entlastung Einsatzleitung")}</span>
            : <b>{tt(form.quelle === "lernen" ? "Vorschlag aus der Messung" : "Vorschlag: Entlastung Einsatzleitung")}</b>}{beleg ? ` — ${tt(beleg)}` : ""}</p> : null}
        {verlauf && !gesperrt ? (
          <div style={{ ...P.bereich, gridTemplateColumns: glob ? "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))" : "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", alignItems: "end" }} data-regel-form={form.art}>
            {ketteTeil ? <EskalationKetteTeil key={JSON.stringify([form.ablaufId, form.nr, form.wert])} verlauf={verlauf} modelle={modelle} funktionen={funktionen}
              artWahl={feld("Was ändern?", wahl("art", form.art, schwelleAn ? [...ARTEN, SCHWELLE_ART] : ARTEN), "art", { fontWeight: "var(--fw-text)" })}
              entwurf={{ ablaufId: form.ablaufId || ablaufId, nr: form.nr === "" ? null : Number(form.nr), wert: form.wert, quelle: form.quelle, beleg: form.beleg }} onVerwerfen={verwerfen} onGeschrieben={laden} /> : signalNurAnzeige ? (schwelleAn ? <SignalSchwelleTeil verlauf={verlauf} funktionen={funktionen} artWahl={feld("Was ändern?", wahl("art", form.art, [...ARTEN, SCHWELLE_ART]), "art")} entwurf={form.signal ? form : null} onVerwerfen={verwerfen} /> : <p className="tb-hinweis" data-regel-nicht-verfuegbar="schwelle">{tt(R.nicht_verfuegbar_schwelle)}</p>) : <>
              {feld("Was ändern?", wahl("art", form.art, schwelleAn ? [...ARTEN, SCHWELLE_ART] : ARTEN), "art")}
              {form.signal && form.art === "stufe" ? <p style={P.text} data-regel-signal="">{tt("Signal")}</p> : feld("Ablauf", wahl("ablaufId", ablaufId, aktiveM.map((m) => ({ id: m.id, text: m.name || m.id }))), "ablauf")}
              {(form.art === "eskalation" && !kette) || form.signal ? null : feld("Schritt", wahl("nr", nr === null ? "" : String(nr),
                [...(form.art === "stufe" ? [{ id: "", text: "Ganzer Ablauf" }] : []), ...schritte.map((s) => ({ id: String(s.nr), text: titel(s.nr) }))]), "nr")}
              {form.art === "frist" ? feld(`Frist (Werktage, 0–${FRIST_MAX})`, zahl("frist", String(wertJetzt()), 0, FRIST_MAX, setze("wert")), "wert") : null}
              {form.art === "traeger" ? feld("Neuer Träger", wahl("wert", String(wertJetzt()), aktiveF.map((f) => ({ id: f.id, text: f.name || f.id }))), "wert") : null}
              {form.art === "stufe" ? feld("Neue Stufe", wahl("wert", String(wertJetzt()), [0, 1, 2, 3].map((s) => ({ id: String(s), text: STUFE_TEXT[s] }))), "wert") : null}
              {endeZeile ? <p style={{ ...P.text, gridColumn: "1 / -1" }} data-regel-ende={endeZeile.art}>{tt(endeZeile.text)}</p> : null}{/* M10 (04.12) lot T1 : clé zwilling:schritt_ende_1204 (AUS : rien) */}
              {kette ? <p style={{ ...P.text, gridColumn: "1 / -1" }} data-regel-kette="">{tt("Erinnern dieses Schritts")}: {glob ? <span style={V5_KOPF.stark}>{form.wert.map((n) => tt(PALIER_TEXT[n] || n)).join(" → ")}</span> : <b>{form.wert.map((n) => tt(PALIER_TEXT[n] || n)).join(" → ")}</b>}
                {` — ${tt("Erinnerung nach")} ${werte.paliers.erinnerung}, ${tt("Vertretung nach")} ${werte.paliers.vertretung}, ${tt("Leitung nach")} ${werte.paliers.leitung} ${tt("Werktagen (gilt für alle Abläufe)")}`}</p> : null}
              {form.art === "eskalation" && !kette ? PALIER_NAMEN.map((p) => <span key={p} style={{ display: "contents" }}>{feld(`${PALIER_TEXT[p] || p} nach … Werktagen`, zahl(`palier-${p}`, palierZahl(p), 1, 60, palierSetzen(p)), `palier-${p}`)}</span>) : null}
              <button type="button" className="tb-knopf-prim" style={glob ? SG.simulieren : { ...P.gross, width: "100%" }} data-regel-geste="simulieren" disabled={laeuft || !!rechnet} title={rechnet ? tt("Die Simulation läuft noch …") : undefined}
                aria-busy={rechnet ? "true" : undefined} onClick={simulieren}>{glob ? (rechnet ? <><LinienIcon name="clock" size={18} />{rechnet.global ? tt("Simuliere …") : `${tt("Simuliere …")} ${rechnet.fertig}/${rechnet.gesamt}`}</> : <><LinienIcon name="chevron" size={18} />{tt("Simulieren")}</>)
                  : li ? <>{netzIc(rechnet ? "⏳" : "▶", li)}{rechnet ? (rechnet.global ? tt("Simuliere …") : `${tt("Simuliere …")} ${rechnet.fertig}/${rechnet.gesamt}`) : tt("Simulieren")}</> : rechnet ? (rechnet.global ? `⏳ ${tt("Simuliere …")}` : `⏳ ${tt("Simuliere …")} ${rechnet.fertig}/${rechnet.gesamt}`) : `▶ ${tt("Simulieren")}`}</button>
              {rechnet ? (rechnet.global ? <GlobalFortschritt anmelden={anmelden} abbrechen={abbrechenGlobal} />
                : <button type="button" className="tb-knopf" style={{ ...P.gross, width: "100%" }} data-regel-geste="verwerfen" data-regel-laeuft="" onClick={verwerfen}>{glob ? <LinienIcon name="kreuz" size={18} /> : netzIc("✖ ", li)}{tt("Verwerfen")}</button>) : null}
            </>}
          </div>
        ) : null}
        <div aria-live="polite" aria-atomic="true">
          {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-regel-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
          {r && r.fehler ? <p className={r.nichtVerfuegbar || r.gleich ? "tb-hinweis" : "tb-fehler"} data-regel-fehler={r.gleich ? "gleich" : r.nichtVerfuegbar ? "nicht-verfuegbar" : r.nichtGelesen ? "nicht-gelesen" : "fehler"} data-regel-abgelehnt={r.abgelehnt ? "" : undefined}>{tt(r.fehler)}</p> : null}
        </div>
        {r && !r.fehler && r.global ? globalErgebnis() : null}
        {r && !r.fehler && !r.global ? (
          <div style={{ ...P.bereich }} data-regel-ergebnis={r.art}>
            <p style={P.satz} data-regel-aenderung="">{aenderungText(sim.a, { modelle, funktionen })}</p>
            <ul style={P.liste} data-regel-zeilen="">{zeilen.map((z) => <li key={z.key} style={P.text} data-regel-zeile={z.key}>{z.text}</li>)}</ul>
            {last.length ? <>
              <p style={glob ? SG.h4 : { ...P.text, fontWeight: 700 }}>{tt("Belastung je Funktion (vorher → nachher)")}</p>
              <ul style={P.liste} data-regel-last="">{last.map((z) => <li key={z.key} style={P.text}>{z.text}</li>)}</ul>
            </> : null}
            {r.hinweise.map((h) => <p key={h} className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-regel-hinweis="">{tt(h)}</p>)}
            <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(R.annahme)}</p>
            <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={glob ? SG.label : undefined}>{tt("Grund")}</span>
              <input className="tb-feld-text" style={P.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
                onChange={(e) => setGrund(e.target.value)} data-regel-grund="" /></label>
            {!grundOk ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(R.grund_fehlt)}</p> : null}
            <div style={P.knoepfe}>
              {gesperrt || nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={P.gross} data-regel-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft} title={!simAktuell ? tt("Erst simulieren — das Ergebnis muss zur aktuellen Regel passen") : !grundOk ? tt("Bitte einen Grund angeben") : undefined} onClick={uebernehmen}>{glob ? <LinienIcon name="check" size={18} /> : "✔ "}{tt("Übernehmen")}</button>}
              <button type="button" className="tb-knopf" style={P.gross} data-regel-geste="verwerfen" disabled={laeuft} onClick={verwerfen}>{glob ? <LinienIcon name="kreuz" size={18} /> : netzIc("✖ ", li)}{tt("Verwerfen")}</button>
            </div>
          </div>
        ) : null}
        {r && r.fehler && entwurfDa ? <div style={P.knoepfe}><button type="button" className="tb-knopf" style={P.gross} data-regel-geste="verwerfen" onClick={verwerfen}>{glob ? <LinienIcon name="kreuz" size={18} /> : netzIc("✖ ", li)}{tt("Verwerfen")}</button></div> : null}
        {versionen === null && !gesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-regel-nicht-gelesen="versionen">{tt("Versionen: nicht gelesen.")}</p> : null}
        {vZeilen.length ? (
          <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-regel-versionen="">
            <p style={glob ? SG.h4 : { ...P.text, fontWeight: 700 }}>{tt("Versionen")}</p>
            <ul style={{ ...P.liste, listStyle: "none", paddingInlineStart: 0 }}>
              {vZeilen.slice(0, 10).map((v) => (
                <li key={v.version} style={P.versionZeile} data-regel-version={v.version}>
                  <span style={{ ...P.text, flex: glob ? "1 1 14rem" : "1 1 220px", minWidth: 0 }}>{glob ? <span style={V5_KOPF.stark}>{v.version}</span> : <b>{v.version}</b>} · {tt(v.art)} · {v.text}{v.grund ? ` — ${v.grund}` : ""}</span>
                  {v.kannZurueck && !gesperrt && !nurSehen ? <button type="button" className="tb-knopf" style={glob ? SG.leise : { ...P.gross, flex: "0 1 auto" }} data-regel-geste="zuruecksetzen"
                    disabled={laeuft} onClick={() => zuruecksetzen(v.version)}>{glob ? <LinienIcon name="zurueck" size={18} /> : netzIc("↩ ", li)}{tt("Zurücksetzen")}</button> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </> : null}
    </div>
  );
}

// M10 (04.12) lot G1 « rejeu global » — greffe de f20ec4792b : le rapport en trois composants mémorisés (mêmes éléments, même ordre).
const NEBEN_ZEIGEN = 8;
/** La durée (et où le calcul a tourné) et les lignes de tête. */
const GlobalKopf = memo(function GlobalKopf({ r, ms, worker, anzahl }) {
  const sek = !Number.isFinite(ms) ? null : ms < 100 ? "< 0,1" : (ms / 1000).toFixed(1).replace(".", ",");
  return (
    <>
      <p style={SG.text} data-regel-dauer={ms} data-regel-rechner={worker ? "worker" : "faden"}>{tt("Ganzes Netz nachgespielt")}: {anzahl === null ? tt(GLOBAL_TEXT.nicht_gelesen) : `${anzahl} ${tt("Abläufe")}`}, {tt("vier Wochen")}{sek ? ` · ${tt("gerechnet in")} ${sek} s` : ""}</p>
      <ul style={SG.liste} data-regel-zeilen="">{globalZeilen(r).map((z) => <li key={z.key} style={SG.text} data-regel-zeile={z.key}>{z.text}</li>)}</ul>
    </>
  );
});
/** Les Abläufe directs, puis les autres (repliés au-delà de NEBEN_ZEIGEN). G1-bis (relecture M3) : les deux listes viennent du calcul
 *  (`direkte`, `andere`) — la même règle que l'en-tête « Nebenwirkungen … in N Abläufen » ; paliers globaux : tous les Abläufe. */
const GlobalAblaeufe = memo(function GlobalAblaeufe({ r, modelle, alleNeben, alleZeigen }) {
  const fett = SG.h4;
  const alleDirekt = r.aenderung && r.aenderung.art === "eskalation" && !r.aenderung.kette;
  const signalStufe = r.aenderung && r.aenderung.art === "stufe" && r.aenderung.stufeArt === "signal";
  const eigene = r.direkte;
  const andere = alleDirekt ? r.ablaeufe : r.andere;
  const sichtbar = alleNeben ? andere : andere.slice(0, NEBEN_ZEIGEN);
  return (
    <>
      {eigene.length ? <>
        <p style={fett}>{tt(signalStufe ? "Abläufe dieses Signals" : "Dieser Ablauf")}{signalStufe ? ` (${eigene.length})` : ""}</p>
        <ul style={SG.liste} data-regel-eigen="">{eigene.map((x) => <li key={x.ablauf_id || "-"} style={SG.text}>{ablaufZeile(x, { modelle })}</li>)}</ul>
      </> : null}
      {andere.length ? <>
        <p style={fett}>{tt(alleDirekt ? "Änderungen je Ablauf" : "Nebenwirkungen in anderen Abläufen")} ({andere.length})</p>
        <ul style={SG.liste} data-regel-neben="">{sichtbar.map((x) => <li key={x.ablauf_id || "-"} style={SG.text}>{ablaufZeile(x, { modelle })}</li>)}</ul>
        {andere.length > sichtbar.length ? <button type="button" className="tb-knopf" style={SG.leise} data-regel-geste="alle-ablaeufe" onClick={alleZeigen}>
          {tt("Alle anzeigen")} ({andere.length})</button> : null}
      </> : <p style={SG.text} data-regel-neben="0">{tt(alleDirekt ? "Keine Änderung in den Abläufen." : "Keine Nebenwirkungen in anderen Abläufen.")}</p>}
    </>
  );
});
/** Les plafonds recalculés, la charge par fonction et par destinataire, les remarques. */
const GlobalGrenzen = memo(function GlobalGrenzen({ r, funktionen }) {
  const fett = SG.h4;
  const last = lastZeilen(r, { funktionen });
  const rollen = rollenZeilen(r, { funktionen });
  return (
    <>
      <p style={fett}>{tt("Obergrenzen aller Abläufe (neu gerechnet)")}</p>
      <ul style={SG.liste} data-regel-grenzen="">{grenzenZeilen(r).map((z) => <li key={z.key} style={SG.text}>{z.text}</li>)}</ul>
      {last.length ? <>
        <p style={fett}>{tt("Belastung je Funktion (vorher → nachher)")}</p>
        <ul style={SG.liste} data-regel-last="">{last.map((z) => <li key={z.key} style={SG.text}>{z.text}</li>)}</ul>
      </> : null}
      {rollen.length ? <>
        <p style={fett}>{tt("Glocken je Empfänger (vorher → nachher)")}</p>
        <ul style={SG.liste} data-regel-rollen="">{rollen.map((z) => <li key={z.key} style={SG.text}>{z.text}</li>)}</ul>
      </> : null}
      {r.hinweise.map((h) => <p key={h} className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-regel-hinweis="">{tt(h)}</p>)}
    </>
  );
});

/** M10 (04.12) lot G1 « rejeu global » : la progression et « Abbrechen ». Son propre état : une tranche finie ne redessine qu'elle (un
 *  rendu par point de %), jamais la carte. `anmelden(f)` : f(fertig, gesamt) reçoit la progression ; → la désinscription. */
function GlobalFortschritt({ anmelden, abbrechen }) {
  const [p, setP] = useState(0);
  useEffect(() => anmelden((fertig, gesamt) => setP(prozent(fertig, gesamt))), [anmelden]);
  return (
    <div role="status" style={{ display: "grid", gap: "var(--sp-2)", gridColumn: "1 / -1", minWidth: 0 }} data-regel-fortschritt={p}>
      <progress className="tb-anhang-fortschritt" style={{ width: "100%" }} max={100} value={p} aria-label={tt(GLOBAL_TEXT.fortschritt)} />
      <p className="tb-hinweis" style={{ margin: 0 }}>{tt(GLOBAL_TEXT.laeuft)}: {p} %</p>
      <button type="button" className="tb-knopf" style={SG.simulieren} data-regel-geste="abbrechen" data-regel-laeuft="" onClick={abbrechen}><LinienIcon name="kreuz" size={18} />{tt(GLOBAL_TEXT.abbrechen)}</button>
    </div>
  );
}

// styles INLINE, les jetons du Cockpit (aucun CSS partagé)
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)" },
  kopfKnopf: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--sp-2)", width: "100%", minHeight: "52px",
    fontSize: "var(--t-kopf)", fontWeight: 800, textAlign: "start" },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  gross: { flex: "1 1 140px", minHeight: "52px", fontSize: "var(--fs-md)" },
  eingabe: { minHeight: "44px", width: "100%", boxSizing: "border-box" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, paddingBlock: "var(--sp-1)", borderBottom: "1px solid var(--linie)" },
});

// M10-V5 (04.12, décision M10 66) : l'en-tête de la carte quand elle porte la partie G2 (clé zwilling:eskalation_1204 AN) — icône au
// trait, --t-kopf en --fw-text, rangée de titre sans pilule, à la hauteur --tap ; le Beleg en --fw-text. AUS / sans chaîne : S, à l'octet.
const V5_KOPF = Object.freeze({
  knopf: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--sp-2)", width: "100%", minHeight: "var(--tap)",
    padding: "0 var(--sp-1)", background: "transparent", borderColor: "transparent", boxShadow: "none", borderRadius: "var(--r-s)",
    fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", textAlign: "start", color: "var(--tinte)" },
  titel: { display: "inline-flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  stark: { fontWeight: "var(--fw-text)" },
});

// M10-V5 (04.12) porte visuelle 6 — la carte sous la clé zwilling:rejeu_global_1204 (G1-bis) : mêmes clés que S, DEUX graisses (400 /
// --fw-text), l'échelle --t-*, les jetons --sp-* / --bd / --r-* / --tap (jamais de px en dur), boutons à la hauteur des champs,
// icônes au trait ; le rapport global en lignes régulières. AUS ou sans la clé : S, la carte d'hier à l'octet.
const SG_KNOPF = { flex: "0 0 auto", minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
  fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" };
const SG = Object.freeze({
  ...S,
  karte: { ...S.karte, border: "var(--bd)" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche-hoch)", color: "var(--tinte)",
    border: "var(--bd-soft)", borderRadius: "var(--r-m)" },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.45 },
  h4: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)", lineHeight: 1.4 },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  label: { fontWeight: "var(--fw-text)" },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  gross: SG_KNOPF,
  simulieren: { ...SG_KNOPF, justifySelf: "start" },
  leise: { ...SG_KNOPF, background: "transparent", borderColor: "transparent", boxShadow: "none", color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box" },
  zahl: { minHeight: "var(--tap)", width: "8rem", maxWidth: "100%", boxSizing: "border-box", textAlign: "right" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-1) var(--sp-3)", minWidth: 0,
    paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)" },
});
