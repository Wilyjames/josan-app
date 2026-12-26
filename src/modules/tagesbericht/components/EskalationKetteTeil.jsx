// ============================================================
//  ZWILLING · « ESKALATIONSKETTE » (lot G2, M10 04.12 ; clé zwilling:eskalation_1204, Leitung seule).
//  Une partie de la carte « 🧪 Einstellung testen » du lot R : NetzRegelTest.jsx la monte, sous la clé AN seulement, quand le
//  brouillon est une CHAÎNE d'étape (lot L : noms, ou paliers avec jours mesurés). Choisir l'étape (ou le ganzer Ablauf), les
//  paliers et leurs jours ouvrés après l'échéance, « Simulieren » (eskalationKette.js + le jumeau hors du fil, AUCUN appel) →
//  la différence (gestes, rappels par Stufe, cloches, retards au jour du rejeu), puis :
//   · « Übernehmen » — netz_eskalation_anwenden (1 appel ; versionné, annulable ; Leitung, garde-fous jugés AU SERVEUR) ;
//   · « Verwerfen » — rien n'est envoyé ; « Zurücksetzen » — un clic, une version neuve, la chaîne d'avant revient.
//  Lecture des chaînes (et du juge par étape) au MONTAGE de la partie — jamais au rendu du Cockpit ; « nicht gelesen » quand
//  elles manquent, jamais « in Ordnung ».
// ============================================================
import { useEffect, useId, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (04.12) porte visuelle : les icônes au trait du design system
import { ketteRepository } from "../zwillingEskalation.js";
import { entwurfLeeren } from "../zwillingEntwurf.js";
import { lastZeilen, belegText, GRUND_MAX } from "../rejeuReglage.js";
import { ketteNormal, ketteAenderung, kettePlanSchritte, ketteErgebnis, ketteText, ketteZeilen, ketteFehlerText, ketteVersionZeilen,
  geltendeKette, ketteWorte, KETTE_TEXT as T, KETTE_PALIER_TEXT, KETTE_SCHUTZ_ERLAUBT, KETTE_MAX_WERKTAGE } from "../eskalationKette.js";
import { PALIER_NAMEN, werteVon } from "../../../lib/zwilling/reglerSimulation.js";
import { zwillingRechnen } from "../../zwillingRechner/rejeuRechner.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";

const ruhe = () => new Promise((r) => { setTimeout(r, 0); });
async function stueckweise(gen, weiter) {
  await ruhe();
  let x = gen.next();
  while (!x.done) { await ruhe(); if (!weiter()) return null; x = gen.next(); }
  return x.value;
}
/** Les lignes éditables : une par palier { an, tage } (texte, pour l'entrée), depuis une chaîne ou l'échelle d'hier. */
function zeilenAus(kette, paliers) {
  const k = Array.isArray(kette) ? kette : null;
  return PALIER_NAMEN.map((p) => {
    const e = k ? k.find((x) => x.palier === p) : null;
    return { p, an: k ? !!e : false, tage: String(e ? e.nach_werktagen : paliers[p] ?? "") };
  });
}

/** @param {{ verlauf, entwurf?, modelle?, funktionen?, artWahl?, repo?, start?, onVerwerfen? }} props
 *  `entwurf` : le brouillon (ablaufId, nr, wert, quelle, beleg) ; `start` (bancs) : la réponse de lecture — aucune lecture ;
 *  `onGeschrieben` : après Übernehmen / Zurücksetzen, la carte relit son verlauf (les chaînes y ont changé). */
export default function EskalationKetteTeil({ verlauf, entwurf = null, modelle = [], funktionen = [], artWahl = null, repo = ketteRepository, start = null, onVerwerfen = null, onGeschrieben = null } = {}) {
  const basis = useId();
  const werte = werteVon(verlauf && verlauf.einstellungen && verlauf.einstellungen.werte);
  const [antwort, setAntwort] = useState(() => (start ? start : undefined));   // undefined : pas lu ; null : nicht gelesen
  const [gesperrt, setGesperrt] = useState(null), nurSehen = tiefZu();
  const ablaeufe = (Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am);
  const [ablaufId, setAblaufId] = useState(() => (entwurf && entwurf.ablaufId) || (ablaeufe[0] || {}).id || "");
  const [nr, setNr] = useState(() => String(entwurf && Number.isInteger(entwurf.nr) ? entwurf.nr : 0));
  const [zeilen, setZeilen] = useState(() => zeilenAus(entwurf ? ketteNormal(entwurf.wert, werte) : null, werte.paliers));
  const [ohneKette, setOhneKette] = useState(false);
  const [sim, setSim] = useState(null);   // { schluessel, a, r }
  const [rechnet, setRechnet] = useState(null);
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const lauf = useRef(null);
  const quelle = (entwurf && entwurf.quelle) || "hand";
  const beleg = entwurf && entwurf.beleg ? entwurf.beleg : null;

  const laden = async () => {
    let s;
    try { s = await repo.lesen(); } catch { s = null; }
    if (s && istFehler(s)) { const f = ketteFehlerText(s); if (f.gesperrt) setGesperrt(f.text); setAntwort(null); return; }
    setAntwort(s && typeof s === "object" && Array.isArray(s.ketten) ? s : null);
  }; useTabellenRuf(/^netz_eskalation_/, laden, antwort !== undefined);
  useEffect(() => {
    if (antwort !== undefined) return undefined;
    let ab = false;
    Promise.resolve().then(() => { if (!ab) laden(); });
    return () => { ab = true; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (lauf.current) lauf.current.abbrechen(); lauf.current = null; }, []);

  const modell = ablaeufe.find((m) => m.id === ablaufId) || null;
  const schritte = modell && Array.isArray(modell.schritte) ? modell.schritte.filter((s) => Number.isInteger(Number(s.nr))) : [];
  const nrZahl = Number(nr);
  const gilt = antwort ? geltendeKette(antwort, ablaufId, nrZahl) : null;
  const geschuetzt = antwort && antwort.schutz && typeof antwort.schutz === "object"
    ? (nrZahl > 0 ? antwort.schutz[`${ablaufId}#${nrZahl}`] !== null : schritte.some((s) => antwort.schutz[`${ablaufId}#${Number(s.nr)}`] !== null)) : true;
  const wert = ohneKette ? null : zeilen.filter((z) => z.an).map((z) => ({ palier: z.p, nach_werktagen: z.tage === "" ? NaN : Number(z.tage) }));
  const roh = { art: "eskalation", ablaufId, nr: nrZahl, wert, quelle, beleg };
  const schluessel = JSON.stringify([ablaufId, nrZahl, wert, gilt ? gilt.version : null]);
  const simAktuell = !!(sim && sim.schluessel === schluessel && sim.r && !sim.r.fehler);
  const grundOk = grundFrei(grund);

  const anhalten = () => { const l = lauf.current; lauf.current = null; if (l) l.abbrechen(); setRechnet(null); };
  const simulieren = async () => {
    if (!verlauf) { setMeldung({ fehler: true, text: tt(T.nicht_gelesen) }); return; }
    if (!antwort) { setMeldung({ fehler: true, text: tt(T.ketten_nicht_gelesen) }); return; }
    anhalten();
    const a = ketteAenderung(roh, verlauf, antwort);
    if (a.fehler) { setSim({ schluessel, a, r: { fehler: a.fehler, gleich: !!a.gleich, nichtVerfuegbar: !!a.nichtVerfuegbar, abgelehnt: !!a.abgelehnt, nichtGelesen: !!a.nichtGelesen } }); setMeldung(null); return; }
    const ich = { abbrechen: () => {} };
    lauf.current = ich;
    setSim(null); setMeldung(null); setRechnet({ fertig: 0, gesamt: 2 });
    const weiter = () => lauf.current === ich;
    const plan = await stueckweise(kettePlanSchritte(verlauf, a, antwort), weiter);
    if (!weiter()) return;
    if (plan.fehler) { lauf.current = null; setRechnet(null); setSim({ schluessel, a, r: plan }); return; }
    const job = (seite) => ({ verlauf: plan[seite].verlauf, einstellung: plan[seite].einstellung, stichtag: plan.stichtag, takt: plan.takt });
    const l = zwillingRechnen([{ ...job("alt"), schluessel: plan.schluessel }, job("neu")],
      { fortschritt: (fertig, gesamt) => { if (lauf.current === ich) setRechnet({ fertig, gesamt }); } });
    ich.abbrechen = l.abbrechen;
    l.ergebnis.catch(() => {});
    let ra; let rn;
    try { [ra, rn] = await l.ergebnis; } catch (e) {
      if (lauf.current !== ich) return;
      lauf.current = null; setRechnet(null);
      if (!e || !e.abgebrochen) setSim({ schluessel, a, r: { fehler: T.nicht_gelesen, nichtGelesen: true } });
      return;
    }
    if (!weiter()) return;
    const r = ketteErgebnis(plan, ra, rn);
    lauf.current = null; setRechnet(null);
    setSim({ schluessel, a, r });
    setGrund((g) => g || [quelle === "lernen" ? "Vorschlag aus der Messung" : "", belegText(beleg)].filter(Boolean).join(": ").slice(0, GRUND_MAX));
    setMeldung({ fehler: false, text: tt(T.simuliert) });
  };
  const fehler = async (res) => {
    const f = ketteFehlerText(res);
    if (f.gesperrt) setGesperrt(f.text);
    if (f.neuLaden) { setSim(null); await laden(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const fertig = async (text) => {
    entwurfLeeren(); setSim(null); setGrund("");
    await laden();
    if (typeof onGeschrieben === "function") { try { await onGeschrieben(); } catch { /* la carte relit son verlauf ; un échec y montre « nicht gelesen » */ } }
    setMeldung({ fehler: false, text });
  };
  // ÜBERNEHMEN : le seul geste qui écrit
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk || laeuft) return;
    const { a, r } = sim;
    setLaeuft(true); setMeldung(null);
    let res;
    try {
      res = await repo.anwenden({ entwurf: { art: "eskalation", ablauf_id: a.ablaufId, nr: a.nr, wert: a.wert, quelle: a.quelle }, grund: grundSatz(grund), stand: a.stand, ergebnis: r.ergebnis });
    } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(T.uebernommen)} ${res && res.version}.`);
  };
  const verwerfen = () => {
    anhalten(); setSim(null); setGrund(""); setMeldung({ fehler: false, text: tt(T.verworfen) });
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
  const zeileSetzen = (i, k) => (e) => {
    const v = k === "an" ? e.target.checked : e.target.value;
    setZeilen((zs) => zs.map((z, j) => (j === i ? { ...z, [k]: v } : z))); setMeldung(null);
  };

  const feld = (label, kind, k) => <label className="tb-feld" style={{ minWidth: 0 }} data-kette-feld={k}><span className="tb-feld-label" style={S.label}>{tt(label)}</span>{kind}</label>;
  const r = sim ? sim.r : null;
  const diff = r && !r.fehler ? ketteZeilen(r) : [];
  const last = r && !r.fehler ? lastZeilen(r, { funktionen }) : [];
  const vZeilen = antwort ? ketteVersionZeilen(antwort, { modelle }) : [];

  return (
    <div style={S.teil} data-kette="teil">
      <div style={S.raster}>
        {artWahl}
        {feld("Ablauf", <JosanWahl className="tb-feld-text" name={`${basis}-ablauf`} value={ablaufId} data-kette-wahl="ablauf"
          onChange={(e) => { setAblaufId(e.target.value); setNr("0"); setMeldung(null); }}>
          {ablaeufe.map((m) => <option key={m.id} value={m.id}>{m.name || m.id}</option>)}</JosanWahl>, "ablauf")}
        {feld("Schritt", <JosanWahl className="tb-feld-text" name={`${basis}-nr`} value={nr} data-kette-wahl="nr"
          onChange={(e) => { setNr(e.target.value); setMeldung(null); }}>
          {[{ id: "0", text: tt("Ganzer Ablauf") }, ...schritte.map((s) => ({ id: String(Number(s.nr)), text: s.titel ? `${Number(s.nr)} · ${s.titel}` : `${tt("Schritt")} ${Number(s.nr)}` }))]
            .map((o) => <option key={o.id} value={o.id}>{o.text}</option>)}</JosanWahl>, "nr")}
      </div>
      <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.was)}</p>
      {gesperrt ? <p className="tb-fehler" data-kette-gesperrt="">{tt(gesperrt)}</p> : null}
      {antwort === undefined && !gesperrt ? <p className="tb-hinweis" data-kette-laedt="">{tt("Bitte warten …")}</p> : null}
      {antwort === null && !gesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-kette-nicht-gelesen="">{tt(T.ketten_nicht_gelesen)}</p> : null}
      {antwort ? <p style={S.gilt} data-kette-gilt={gilt.version}>{tt("Gilt jetzt")}: <span style={S.stark}>{tt(ketteWorte(gilt.kette))}</span></p> : null}
      {antwort && geschuetzt ? <p className="tb-hinweis" style={S.schutz} data-kette-schutz=""><LinienIcon name="schloss" size={16} />{tt(T.schutz_hinweis)}</p> : null}
      <fieldset style={S.feldsatz} data-kette-stufen="" disabled={ohneKette}>
        <legend className="tb-feld-label" style={{ ...S.label, ...S.legende }}>{tt("Stufen (Werktage nach der Frist)")}</legend>
        {zeilen.map((z, i) => {
          const gesperrtP = geschuetzt && !KETTE_SCHUTZ_ERLAUBT.includes(z.p);
          return (
            <div key={z.p} style={S.stufe} data-kette-stufe={z.p}>
              <label style={S.haken}>
                <input type="checkbox" style={S.box} checked={z.an} onChange={zeileSetzen(i, "an")} name={`${basis}-an-${z.p}`} data-kette-an={z.p} aria-describedby={gesperrtP ? `${basis}-schutz-${z.p}` : undefined} />
                <span style={S.palier}>{tt(KETTE_PALIER_TEXT[z.p])}</span>
              </label>
              <label style={S.tage}>
                <span style={S.text}>{tt("nach")}</span>
                <input className="tb-feld-text" style={S.zahl} type="number" inputMode="numeric" min={1} max={KETTE_MAX_WERKTAGE} name={`${basis}-tage-${z.p}`}
                  value={z.tage} onChange={zeileSetzen(i, "tage")} disabled={!z.an} data-kette-tage={z.p} aria-label={`${tt(KETTE_PALIER_TEXT[z.p])}: ${tt("Werktage")}`} />
                <span style={S.text}>{tt("Werktagen")}</span>
              </label>
              {gesperrtP && z.an ? <p id={`${basis}-schutz-${z.p}`} className="tb-hinweis" style={S.stufeHinweis} data-kette-gesperrt-stufe={z.p}>{tt("Hier nicht erlaubt")}</p> : null}
            </div>
          );
        })}
      </fieldset>
      <label style={S.haken}>
        <input type="checkbox" style={S.box} checked={ohneKette} onChange={(e) => { setOhneKette(e.target.checked); setMeldung(null); }} name={`${basis}-ohne`} data-kette-ohne="" />
        <span style={S.text}>{tt(T.standard)}</span>
      </label>
      <div style={S.knoepfe}>
        <button type="button" className="tb-knopf-prim" style={S.gross} data-regel-geste="simulieren" data-kette-geste="simulieren" disabled={laeuft || !!rechnet}
          title={rechnet ? tt("Simuliere …") : laeuft ? tt("Bitte warten …") : undefined}
          aria-busy={rechnet ? "true" : undefined} onClick={simulieren}>{rechnet ? <><LinienIcon name="clock" size={18} />{`${tt("Simuliere …")} ${rechnet.fertig}/${rechnet.gesamt}`}</> : <><LinienIcon name="chevron" size={18} />{tt("Simulieren")}</>}</button>
        {rechnet || (r && r.fehler) ? <button type="button" className="tb-knopf" style={S.gross} data-regel-geste="verwerfen" data-kette-geste="verwerfen" onClick={verwerfen}><LinienIcon name="kreuz" size={18} />{tt("Verwerfen")}</button> : null}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-kette-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
        {r && r.fehler ? <p className={r.nichtVerfuegbar || r.gleich ? "tb-hinweis" : "tb-fehler"} data-regel-fehler={r.gleich ? "gleich" : r.nichtGelesen ? "nicht-gelesen" : r.nichtVerfuegbar ? "nicht-verfuegbar" : "fehler"}
          data-kette-fehler={r.abgelehnt ? "abgelehnt" : r.gleich ? "gleich" : r.nichtGelesen ? "nicht-gelesen" : "fehler"}>{tt(r.fehler)}</p> : null}
      </div>
      {r && !r.fehler ? (
        <div style={S.bereich} data-regel-ergebnis="eskalation" data-kette-ergebnis="">
          <p style={S.satz} data-kette-aenderung="">{tt(ketteText(sim.a, { modelle }))}</p>
          <ul style={S.liste} data-kette-zeilen="">{diff.map((z) => <li key={z.key} style={S.text} data-kette-zeile={z.key}>{tt(z.text)}</li>)}</ul>
          {last.length ? <>
            <p style={S.h4}>{tt("Belastung je Funktion (vorher → nachher)")}</p>
            <ul style={S.liste} data-kette-last="">{last.map((z) => <li key={z.key} style={S.text}>{z.text}</li>)}</ul>
          </> : null}
          {r.hinweise.map((h) => <p key={h} className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-kette-hinweis="">{tt(h)}</p>)}
          <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.annahme)}</p>
          <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={S.label}>{tt("Grund")}</span>
            <input className="tb-feld-text" style={S.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
              onChange={(e) => setGrund(e.target.value)} data-kette-grund="" /></label>
          {!grundOk ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.grund_fehlt)}</p> : null}
          <div style={S.knoepfe}>
            {gesperrt || nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={S.gross} data-regel-geste="uebernehmen" data-kette-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft} title={!simAktuell ? tt("Bitte erneut simulieren.") : !grundOk ? tt(T.grund_fehlt) : laeuft ? tt("Bitte warten …") : undefined} onClick={uebernehmen}><LinienIcon name="check" size={18} />{tt("Übernehmen")}</button>}
            <button type="button" className="tb-knopf" style={S.gross} data-regel-geste="verwerfen" data-kette-geste="verwerfen" disabled={laeuft} onClick={verwerfen}><LinienIcon name="kreuz" size={18} />{tt("Verwerfen")}</button>
          </div>
        </div>
      ) : null}
      {vZeilen.length ? (
        <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-kette-versionen="">
          <p style={S.h4}>{tt("Versionen der Eskalationsketten")}</p>
          <ul style={{ ...S.liste, listStyle: "none", paddingInlineStart: 0 }}>
            {vZeilen.slice(0, 10).map((v) => (
              <li key={v.version} style={S.versionZeile} data-kette-version={v.version}>
                <span style={S.versionText}><span style={S.stark}>{v.version}</span> · {tt(v.art)} · {v.text}{v.grund ? ` — ${v.grund}` : ""}</span>
                {v.kannZurueck && !gesperrt && !nurSehen ? <button type="button" className="tb-knopf" style={S.leise} data-kette-geste="zuruecksetzen"
                  disabled={laeuft} onClick={() => zuruecksetzen(v.version)}><LinienIcon name="zurueck" size={18} />{tt("Zurücksetzen")}</button> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

// styles INLINE, les jetons du Cockpit (les mêmes que la carte du lot R).
// M10-V5 (04.12) porte visuelle : DEUX graisses (400 / --fw-text, libellés et boutons compris), l'échelle --t-*, les jetons
// --sp-* / --bd / --r-* / --tap (jamais de px en dur), boutons à la hauteur des champs (primaire, secondaire, discret), les
// paliers en rangées à colonne fixe (cases et champs « nach » alignés en colonnes), la case DANS son libellé, sur la même ligne.
const KNOPF = { flex: "0 0 auto", minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
  fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" };
const S = Object.freeze({
  teil: { gridColumn: "1 / -1", display: "grid", gap: "var(--sp-4)", minWidth: 0, overflowWrap: "anywhere" },
  raster: { display: "grid", gap: "var(--sp-3)", minWidth: 0, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))", alignItems: "end" },
  label: { fontWeight: "var(--fw-text)" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche-hoch)", color: "var(--tinte)",
    border: "var(--bd-soft)", borderRadius: "var(--r-m)" },
  feldsatz: { display: "grid", gap: "0", minWidth: 0, margin: 0, padding: "var(--sp-2) var(--sp-4) var(--sp-3)", border: "var(--bd)", borderRadius: "var(--r-m)" },
  legende: { paddingInline: "var(--sp-1)" },
  stufe: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 var(--sp-5)", minWidth: 0, paddingBlock: "var(--sp-1)", borderBottom: "var(--bd-soft)" },
  haken: { display: "flex", alignItems: "center", gap: "var(--sp-3)", flex: "0 0 13rem", maxWidth: "100%", minHeight: "var(--tap)", minWidth: 0, cursor: "pointer" },
  box: { width: "var(--sp-5)", height: "var(--sp-5)", margin: 0, flex: "0 0 auto", accentColor: "var(--akzent)", cursor: "pointer" },
  palier: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.35 },
  tage: { display: "flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, minHeight: "var(--tap)" },
  zahl: { minHeight: "var(--tap)", width: "6em", maxWidth: "100%", boxSizing: "border-box", textAlign: "right" },
  stufeHinweis: { flexBasis: "100%", margin: 0, paddingBlockEnd: "var(--sp-1)" },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.45 },
  h4: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)", lineHeight: 1.4 },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  gilt: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  stark: { fontWeight: "var(--fw-text)", fontVariantNumeric: "tabular-nums" },
  schutz: { display: "flex", alignItems: "center", gap: "var(--sp-2)", margin: 0, fontWeight: 400 },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  gross: KNOPF,
  leise: { ...KNOPF, background: "transparent", borderColor: "transparent", boxShadow: "none", color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-1) var(--sp-3)", minWidth: 0,
    paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)" },
  versionText: { flex: "1 1 14rem", minWidth: 0, margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
});
