// ============================================================
//  ZWILLING · « ESKALATION: KETTE UND VERANTWORTLICHE FUNKTION » (lot T17, M10-A13 04.12 ; clé
//  zwilling:eskalation_verantwortung_1204 — avec zwilling:eskalation_1204 —, Leitung seule). Carte NEUVE du Cockpit, repliée.
//  « Was ändern? » à deux choix :
//   · « Verantwortliche Funktion (Stufe Leitung) » : Ablauf, puis une fonction de la LISTE BLANCHE DU SERVEUR seulement
//     (netz_verantwortung_lesen().ablaeufe[].erlaubt — aucune liste de mots), « Simulieren » (le jumeau hors du fil, AUCUN appel),
//     la différence (gestes, cloches « Leitung » par destinataire), puis « Übernehmen » (netz_verantwortung_anwenden, 1 appel,
//     versionné), « Verwerfen » (rien envoyé), « Zurücksetzen » (1 appel, version neuve) ;
//   · « Eskalationskette » : la partie du lot G2 (EskalationKetteTeil.jsx, inchangée), juge du serveur par étape.
//  Lecture (verlauf + liste) à l'OUVERTURE seulement — jamais au rendu du Cockpit ; « nicht gelesen » quand elle manque.
// ============================================================
import { useEffect, useId, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { steuerungRepository } from "../netzVorschlaege.js";
import { verantwortungRepository } from "../zwillingEskalationVerantwortung.js";
import { lastZeilen, GRUND_MAX } from "../rejeuReglage.js";
import { verantwortungAenderung, verantwortungPlanSchritte, verantwortungErgebnis, verantwortungText, verantwortungZeilen, verantwortungFehlerText,
  verantwortungVersionZeilen, verantwortungZeile, verantwortungWort, erlaubtVon, antwortLesbar, VERANTWORTUNG_TEXT as T } from "../eskalationVerantwortung.js";
import EskalationKetteTeil from "./EskalationKetteTeil.jsx";
import { zwillingRechnen } from "../../zwillingRechner/rejeuRechner.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";

const ruhe = () => new Promise((r) => { setTimeout(r, 0); });
async function stueckweise(gen, weiter) {
  await ruhe();
  let x = gen.next();
  while (!x.done) { await ruhe(); if (!weiter()) return null; x = gen.next(); }
  return x.value;
}
const STANDARD = "";

/** @param {{ modelle?, funktionen?, verlaufRepo?, repo?, start? }} props — `start` (bancs) : { verlauf, antwort }, ouvert, aucune lecture. */
export default function EskalationVerantwortungKarte({ modelle = [], funktionen = [], verlaufRepo = steuerungRepository, repo = verantwortungRepository, start = null } = {}) {
  const basis = useId();
  const [offen, setOffen] = useState(() => !!start);
  const [verlauf, setVerlauf] = useState(() => (start ? start.verlauf : undefined));   // undefined : pas lu ; null : nicht gelesen
  const [antwort, setAntwort] = useState(() => (start ? start.antwort : undefined));
  const [gesperrt, setGesperrt] = useState(null), nurSehen = tiefZu();
  const [art, setArt] = useState("verantwortung");
  const ablaeufe = (Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am);
  const [ablaufId, setAblaufId] = useState(() => (ablaeufe[0] || {}).id || "");
  const [funktionId, setFunktionId] = useState(null);   // null : la fonction en vigueur (rien choisi)
  const [sim, setSim] = useState(null);   // { schluessel, a, r }
  const [rechnet, setRechnet] = useState(null);
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const lauf = useRef(null);

  const lesen = async () => {
    let s;
    try { s = await repo.lesen(); } catch { s = null; }
    if (s && istFehler(s)) { const f = verantwortungFehlerText(s); if (f.gesperrt) setGesperrt(f.text); setAntwort(null); return; }
    setAntwort(antwortLesbar(s) ? s : null);
  };
  const laden = async () => {
    let v;
    try { [v] = await Promise.all([verlaufRepo.verlauf(28), lesen()]); } catch { v = null; }
    setVerlauf(v && !istFehler(v) && typeof v === "object" ? v : null);
  }; useTabellenRuf(/^netz_eskalation_/, laden, offen && verlauf !== undefined);
  useEffect(() => {
    if (!offen || verlauf !== undefined) return undefined;
    let ab = false;
    Promise.resolve().then(() => { if (!ab) laden(); });
    return () => { ab = true; };
  }, [offen]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (lauf.current) lauf.current.abbrechen(); lauf.current = null; }, []);

  const zeile = antwort ? verantwortungZeile(antwort, ablaufId) : null;
  const gilt = zeile && typeof zeile.funktion_id === "string" && zeile.funktion_id ? zeile.funktion_id : null;
  const standard = antwort && typeof antwort.standard === "string" ? antwort.standard : null;
  const erlaubt = antwort ? erlaubtVon(antwort, ablaufId) : [];
  const gewaehlt = funktionId === null ? (gilt || STANDARD) : funktionId;
  const roh = { ablaufId, funktionId: gewaehlt === STANDARD ? null : gewaehlt };
  const schluessel = JSON.stringify([ablaufId, roh.funktionId, zeile ? zeile.version : null]);
  const simAktuell = !!(sim && sim.schluessel === schluessel && sim.r && !sim.r.fehler);
  const grundOk = grundFrei(grund);
  const motorFehlt = !!(antwort && antwort.motor !== true);

  const anhalten = () => { const l = lauf.current; lauf.current = null; if (l) l.abbrechen(); setRechnet(null); };
  const simulieren = async () => {
    if (!verlauf) { setMeldung({ fehler: true, text: tt(T.nicht_gelesen) }); return; }
    if (!antwort) { setMeldung({ fehler: true, text: tt(T.liste_nicht_gelesen) }); return; }
    anhalten();
    const a = verantwortungAenderung(roh, verlauf, antwort);
    if (a.fehler) { setSim({ schluessel, a, r: { fehler: a.fehler, gleich: !!a.gleich, abgelehnt: !!a.abgelehnt, nichtGelesen: !!a.nichtGelesen } }); setMeldung(null); return; }
    const ich = { abbrechen: () => {} };
    lauf.current = ich;
    setSim(null); setMeldung(null); setRechnet({ fertig: 0, gesamt: 2 });
    const weiter = () => lauf.current === ich;
    const plan = await stueckweise(verantwortungPlanSchritte(verlauf, a), weiter);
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
    const r = verantwortungErgebnis(plan, ra, rn);
    lauf.current = null; setRechnet(null);
    setSim({ schluessel, a, r });
    setMeldung({ fehler: false, text: tt(T.simuliert) });
  };
  const fehler = async (res) => {
    const f = verantwortungFehlerText(res);
    if (f.gesperrt) setGesperrt(f.text);
    if (f.neuLaden) { setSim(null); await lesen(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const fertig = async (text) => {
    setSim(null); setGrund(""); setFunktionId(null);
    await laden();
    setMeldung({ fehler: false, text });
  };
  // ÜBERNEHMEN : le seul geste qui écrit
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk || laeuft || motorFehlt) return;
    const { a, r } = sim;
    setLaeuft(true); setMeldung(null);
    let res;
    try {
      res = await repo.anwenden({ entwurf: { art: "eskalation_verantwortung", ablauf_id: a.ablaufId, funktion_id: a.funktionId }, grund: grundSatz(grund), stand: a.stand, ergebnis: r.ergebnis });
    } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(T.uebernommen)} ${res && res.version}.`);
  };
  const verwerfen = () => { anhalten(); setSim(null); setGrund(""); setMeldung({ fehler: false, text: tt(T.verworfen) }); };
  const zuruecksetzen = async (v) => {
    if (laeuft) return;
    setLaeuft(true); setMeldung(null);
    let res;
    try { res = await repo.zurueck({ version: v, grund: `Zurückgesetzt (Version ${v})` }); } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(T.zurueck)} ${res && res.version}.`);
  };

  const feld = (label, kind, k) => <label className="tb-feld" style={{ minWidth: 0 }} data-verantwortung-feld={k}><span className="tb-feld-label">{tt(label)}</span>{kind}</label>;
  const artWahl = feld("Was ändern?", <JosanWahl className="tb-feld-text" name={`${basis}-art`} value={art} data-verantwortung-wahl="art"
    onChange={(e) => { anhalten(); setArt(e.target.value); setSim(null); setMeldung(null); }}>
    <option value="verantwortung">{tt(T.art_verantwortung)}</option>
    <option value="kette">{tt(T.art_kette)}</option></JosanWahl>, "art");
  const r = sim ? sim.r : null;
  const diff = r && !r.fehler ? verantwortungZeilen(r, { funktionen }) : [];
  const last = r && !r.fehler ? lastZeilen(r, { funktionen }) : [];
  const vZeilen = antwort ? verantwortungVersionZeilen(antwort, { modelle, funktionen, standard }) : [];
  const fName = (id) => ((Array.isArray(funktionen) ? funktionen : []).find((f) => f && f.id === id) || {}).name || id;
  // S38 (décision 101) : un bouton qui refuse dit pourquoi — phrases déjà présentes dans la carte, seulement quand il refuse
  const simGrund = rechnet ? tt("Simuliere …") : antwort === null ? tt(T.liste_nicht_gelesen) : verlauf === null ? tt(T.nicht_gelesen)
    : !antwort || !verlauf ? tt("Bitte warten …") : undefined;
  const uebGrund = motorFehlt ? tt(T.motor) : !simAktuell ? tt("Bitte erneut simulieren.") : !grundOk ? tt(T.grund_fehlt) : undefined;

  return (
    <div style={S.karte} data-cockpit="eskalation-verantwortung">
      <style>{STIL}</style>
      <button type="button" className="tb-knopf" style={S.kopfKnopf} aria-expanded={offen} data-verantwortung-geste="oeffnen" onClick={() => setOffen((o) => !o)}>
        <span>{tt(T.titel)}</span><span aria-hidden="true">{offen ? "▾" : "▸"}</span>
      </button>
      {offen ? (
        <div style={S.teil}>
          {art === "kette" ? (verlauf === undefined ? <p className="tb-hinweis">{tt("Bitte warten …")}</p>
            : verlauf === null ? <><div style={S.raster}>{artWahl}</div><p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-verantwortung-nicht-gelesen="verlauf">{tt(T.nicht_gelesen)}</p></>
              : <EskalationKetteTeil verlauf={verlauf} modelle={modelle} funktionen={funktionen} artWahl={artWahl} onGeschrieben={laden} />) : <>
            <div style={S.raster}>
              {artWahl}
              {feld("Ablauf", <JosanWahl className="tb-feld-text" name={`${basis}-ablauf`} value={ablaufId} data-verantwortung-wahl="ablauf"
                onChange={(e) => { anhalten(); setAblaufId(e.target.value); setFunktionId(null); setSim(null); setMeldung(null); }}>
                {ablaeufe.map((m) => <option key={m.id} value={m.id}>{m.name || m.id}</option>)}</JosanWahl>, "ablauf")}
              {antwort ? feld("Verantwortlich (Stufe Leitung)", <JosanWahl className="tb-feld-text" name={`${basis}-funktion`} value={gewaehlt} data-verantwortung-wahl="funktion"
                onChange={(e) => { setFunktionId(e.target.value); setMeldung(null); }}>
                <option value={STANDARD}>{tt(verantwortungWort(null, { funktionen, standard }))}</option>
                {erlaubt.map((id) => <option key={id} value={id}>{fName(id)}</option>)}</JosanWahl>, "funktion") : null}
            </div>
            <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.was)}</p>
            {gesperrt ? <p className="tb-fehler" data-verantwortung-gesperrt="">{tt(gesperrt)}</p> : null}
            {(antwort === undefined || verlauf === undefined) && !gesperrt ? <p className="tb-hinweis" data-verantwortung-laedt="">{tt("Bitte warten …")}</p> : null}
            {antwort === null && !gesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-verantwortung-nicht-gelesen="liste">{tt(T.liste_nicht_gelesen)}</p> : null}
            {verlauf === null ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-verantwortung-nicht-gelesen="verlauf">{tt(T.nicht_gelesen)}</p> : null}
            {antwort && zeile ? <p style={S.text} data-verantwortung-gilt={zeile.version}>{tt("Gilt jetzt")}: <span className="pa2-chip" style={S.chip}>{tt(verantwortungWort(gilt, { funktionen, standard }))}</span></p> : null}
            {antwort && zeile && zeile.schutz != null ? <p className="tb-hinweis" data-verantwortung-schutz="">{tt(T.schutz_hinweis)}</p> : null}
            {motorFehlt ? <p className="tb-hinweis" data-verantwortung-motor="fehlt">{tt(T.motor)}</p> : null}
            <div style={S.knoepfe}>
              <button type="button" className="tb-knopf-prim" style={S.gross} data-verantwortung-geste="simulieren" disabled={laeuft || !!rechnet || !antwort || !verlauf}
                title={simGrund} aria-busy={rechnet ? "true" : undefined} onClick={simulieren}>{rechnet ? `${tt("Simuliere …")} ${rechnet.fertig}/${rechnet.gesamt}` : tt("Simulieren")}</button>
              {rechnet || (r && r.fehler) ? <button type="button" className="tb-knopf" style={S.gross} data-verantwortung-geste="verwerfen" onClick={verwerfen}>{tt("Verwerfen")}</button> : null}
            </div>
            <div aria-live="polite" aria-atomic="true">
              {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-verantwortung-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
              {r && r.fehler ? <p className={r.abgelehnt || r.gleich ? "tb-hinweis" : "tb-fehler"}
                data-verantwortung-fehler={r.abgelehnt ? "abgelehnt" : r.gleich ? "gleich" : r.nichtGelesen ? "nicht-gelesen" : "fehler"}>{tt(r.fehler)}</p> : null}
            </div>
            {r && !r.fehler ? (
              <div style={S.bereich} data-verantwortung-ergebnis="">
                <p style={S.satz} data-verantwortung-aenderung="">{tt(verantwortungText(sim.a, { modelle, funktionen, standard }))}</p>
                <ul style={S.liste} data-verantwortung-zeilen="">{diff.map((z) => <li key={z.key} style={S.text} data-verantwortung-zeile={z.key}>{tt(z.text)}</li>)}</ul>
                {last.length ? <>
                  <p style={{ ...S.text, fontWeight: "var(--fw-text)" }}>{tt("Belastung je Funktion (vorher → nachher)")}</p>
                  <ul style={S.liste}>{last.map((z) => <li key={z.key} style={S.text}>{z.text}</li>)}</ul>
                </> : null}
                {r.hinweise.map((h) => <p key={h} className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-verantwortung-hinweis="">{tt(h)}</p>)}
                <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.annahme)}</p>
                <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label">{tt("Grund")}</span>
                  <input className="tb-feld-text" style={S.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
                    onChange={(e) => setGrund(e.target.value)} data-verantwortung-grund="" /></label>
                {!grundOk ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.grund_fehlt)}</p> : null}
                <div style={S.knoepfe}>
                  {gesperrt || nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={S.gross} data-verantwortung-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft || motorFehlt} title={uebGrund} onClick={uebernehmen}>{tt("Übernehmen")}</button>}
                  <button type="button" className="tb-knopf" style={S.gross} data-verantwortung-geste="verwerfen" disabled={laeuft} onClick={verwerfen}>{tt("Verwerfen")}</button>
                </div>
              </div>
            ) : null}
            {vZeilen.length ? (
              <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-verantwortung-versionen="">
                <p style={{ ...S.text, fontWeight: "var(--fw-text)" }}>{tt("Versionen der verantwortlichen Funktionen")}</p>
                <ul style={{ ...S.liste, listStyle: "none", paddingInlineStart: 0 }}>
                  {vZeilen.slice(0, 10).map((v) => (
                    <li key={v.version} style={S.versionZeile} data-verantwortung-version={v.version}>
                      <span style={{ ...S.text, flex: "1 1 220px", minWidth: 0 }}>{v.version} · {tt(v.art)} · {v.text}{v.grund ? ` — ${v.grund}` : ""}</span>
                      {v.kannZurueck && !gesperrt && !nurSehen && !motorFehlt ? <button type="button" className="tb-knopf" style={{ ...S.gross, flex: "0 1 auto" }} data-verantwortung-geste="zuruecksetzen"
                        disabled={laeuft} onClick={() => zuruecksetzen(v.version)}>{tt("Zurücksetzen")}</button> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>}
        </div>
      ) : null}
    </div>
  );
}

// la carte n'a que DEUX graisses (texte, --fw-text) : libellés, boutons et la partie « Eskalationskette » du lot G2 y compris —
// règle portée par la carte seule (aucune feuille commune touchée), sous la clé AN seulement (la carte n'existe pas sous AUS)
const STIL = "[data-cockpit=eskalation-verantwortung] :is(.tb-feld-label,.tb-knopf,.tb-knopf-prim,b,strong,legend){font-weight:var(--fw-text)}"
  + "[data-cockpit=eskalation-verantwortung] .tb-feld-label{font-size:var(--t-klein)}";

// styles INLINE, les jetons du Cockpit (les mêmes que la partie du lot G2)
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", overflowWrap: "anywhere" },
  kopfKnopf: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--sp-2)", minHeight: "var(--tap)", width: "100%", fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", textAlign: "start", flexDirection: "row", border: "none", background: "transparent", boxShadow: "none", color: "var(--tinte)", paddingInline: 0 },
  teil: { display: "grid", gap: "var(--sp-3)", minWidth: 0 },
  raster: { display: "grid", gap: "var(--sp-3)", minWidth: 0, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", alignItems: "end" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)" },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--t-klein)", color: "var(--tinte)", lineHeight: 1.45 },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  gross: { flex: "0 1 auto", minHeight: "var(--tap)", fontSize: "var(--t-klein)" },
  chip: { display: "inline-flex", alignItems: "center", minHeight: "auto", paddingBlock: "2px", cursor: "default" },
  eingabe: { minHeight: "44px", width: "100%", boxSizing: "border-box" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, paddingBlock: "var(--sp-1)", borderBottom: "1px solid var(--linie)" },
});
