// ============================================================
//  ZWILLING · « KANAL UND RUHEZEITEN » (M10-A14, 04.12, lot t6b ; clé netz:signal_kanal_1204, Leitung seule).
//  Une carte repliée du Cockpit (NetzCockpit.jsx la monte sous la clé AN et pour la Leitung seulement) : choisir un signal
//  (« alle Signale » ou un type), son canal (Glocke / Sammelmeldung / still / wie alle Signale) et ses heures calmes,
//  « Simulieren » (signalKanal.js : calcul au clic, AUCUN appel) → la différence sur 4 semaines, puis :
//   · « Übernehmen » — netz_signal_kanal_anwenden (1 appel ; versionné, annulable ; Leitung jugée AU SERVEUR) ;
//   · « Verwerfen » — rien n'est envoyé ; « Zurücksetzen » — un clic, une version neuve, le réglage d'avant revient.
//  Lecture (réglages + 4 semaines) à l'OUVERTURE de la carte seulement — jamais au rendu du Cockpit ; « nicht gelesen » quand
//  elle manque, jamais « in Ordnung ». Les plafonds sont affichés, jamais réglés ici.
// ============================================================
import { useEffect, useId, useMemo, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { steuerungRepository, GLOCKE_TEXT, EREIGNIS_TEXT } from "../netzVorschlaege.js";
import { lesbarerName, EIN_ABLAUF } from "../netzCockpit.js";
import { kanalRepository } from "../zwillingSignalKanal.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";
import { kanalSignale, kanalZeile, kanalAenderung, kanalVergleich, kanalZeilen, kanalFehler, kanalVersionZeilen, kanalWorte,
  KANAL_TEXT as T, KANAL_WORT, KANAL_ALLE } from "../signalKanal.js";

// der Grund ist freiwillig (lib/grundFrei.js)
const GRUND_MAX = 300;
const STUNDEN = Array.from({ length: 24 }, (_, i) => i);
const h2 = (n) => `${String(n).padStart(2, "0")}:00`;
// porte visuelle t6b (M3 r3 ; D9 ; D33) : un signal à l'écran par son libellé — GLOCKE_TEXT[typ] (« glocke:* »), EREIGNIS_TEXT[typ]
// (« ereignis:<groupe>:<fait> », faits D2), sinon lesbarerName ;
// aucune source lisible → l'id tel quel (rien d'inventé), marqué data-kanal-roh. La valeur envoyée reste l'id (option value).
function signalName(s) {
  if (s === KANAL_ALLE) return "alle Signale";
  const i = s.indexOf(":");
  const sorte = i < 0 ? "" : s.slice(0, i); const typ = i < 0 ? s : s.slice(i + 1);
  const gl = sorte === "glocke" ? GLOCKE_TEXT[typ] : null;
  if (gl) return gl.ereignis;
  const er = sorte === "ereignis" ? EREIGNIS_TEXT[typ] : null;
  if (er) return er;
  const n = lesbarerName(typ.split(":").join(" "));
  return n === EIN_ABLAUF ? s : n;
}
const signalRoh = (s) => s !== KANAL_ALLE && signalName(s) === s;

/** @param {{ verlaufRepo?, repo?, start? }} props — `start` (bancs) : { verlauf, kanaele } déjà lus, carte ouverte, aucune lecture. */
export default function SignalKanalKarte({ verlaufRepo = steuerungRepository, repo = kanalRepository, start = null, startOffen = false } = {}) {
  const basis = useId();
  const [offen, setOffen] = useState(() => !!start || startOffen === true);   // cockpit5 (14.12) : `startOffen` (défaut : fermé)
  const [verlauf, setVerlauf] = useState(() => (start ? start.verlauf : undefined));   // undefined : pas lu ; null : nicht gelesen
  const [antwort, setAntwort] = useState(() => (start ? start.kanaele : undefined));
  const [gesperrt, setGesperrt] = useState(null), nurSehen = tiefZu();
  const [form, setForm] = useState({ signal: KANAL_ALLE, kanal: "", ruhe: "", von: "", bis: "", ds: "", we: "" });
  const [sim, setSim] = useState(null);   // { schluessel, a, r }
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);

  const lesenK = async () => {
    let s;
    try { s = await repo.lesen(); } catch { s = null; }
    if (s && istFehler(s)) { const f = kanalFehler(s); if (f.gesperrt) setGesperrt(f.text); setAntwort(null); return; }
    setAntwort(s && typeof s === "object" && Array.isArray(s.kanaele) ? s : null);
  };
  const laden = async () => {
    let v;
    try { [v] = await Promise.all([verlaufRepo.verlauf(28), lesenK()]); } catch { v = null; }
    setVerlauf(v && !istFehler(v) && typeof v === "object" ? v : null);
  }; useTabellenRuf(/^netz_(signal_kanaele|motor_einstellungen)$/, laden, offen && verlauf !== undefined);
  useEffect(() => {
    if (!offen || verlauf !== undefined) return undefined;
    let ab = false;
    Promise.resolve().then(() => { if (!ab) laden(); });
    return () => { ab = true; };
  }, [offen]);   // eslint-disable-line react-hooks/exhaustive-deps

  const kanaele = useMemo(() => (antwort ? antwort.kanaele : []), [antwort]);
  const signale = useMemo(() => kanalSignale(verlauf, kanaele), [verlauf, kanaele]);
  const sig = form.signal || KANAL_ALLE;
  const gilt = antwort ? kanalZeile(kanaele, sig) : null;
  // le formulaire part de ce qui vaut ; un champ vide = la valeur en vigueur
  const kanal = form.kanal || (gilt ? gilt.kanal : "");
  const ruhe = form.ruhe || (gilt ? gilt.ruhe : "");
  const von = form.von !== "" ? Number(form.von) : gilt && gilt.ruhe_von != null ? gilt.ruhe_von : 22;
  const bis = form.bis !== "" ? Number(form.bis) : gilt && gilt.ruhe_bis != null ? gilt.ruhe_bis : 6;
  const alle = sig === KANAL_ALLE;
  const ds = form.ds !== "" ? Number(form.ds) : gilt && Number.isInteger(gilt.digest_stunde) ? gilt.digest_stunde : 7;
  const we = form.we !== "" ? form.we === "ja" : !!(gilt && gilt.wochenende === true);
  const roh = { art: "signal_kanal", signal: sig, kanal, ruhe, ruhe_von: ruhe === "fenster" ? von : null, ruhe_bis: ruhe === "fenster" ? bis : null,
    ...(alle ? { digest_stunde: ds, wochenende: we } : {}) };
  const schluessel = JSON.stringify([roh, gilt ? gilt.version : null]);
  const simAktuell = !!(sim && sim.schluessel === schluessel && sim.r && !sim.r.fehler);
  const grundOk = grundFrei(grund);
  const setze = (k, w) => { setForm((f) => ({ ...f, [k]: w })); setMeldung(null); };

  const simulieren = () => {
    if (!antwort) { setMeldung({ fehler: true, text: tt(T.kanaele_nicht_gelesen) }); return; }
    const a = kanalAenderung(roh, antwort);
    const r = a.fehler ? { fehler: a.fehler, gleich: !!a.gleich, nichtVerfuegbar: !!a.typ } : kanalVergleich(verlauf, a, antwort);
    setSim({ schluessel, a, r });
    if (!r.fehler) setMeldung({ fehler: false, text: tt(T.simuliert) }); else setMeldung(null);
  };
  const fehler = async (res) => {
    const f = kanalFehler(res);
    if (f.gesperrt) setGesperrt(f.text);
    if (f.neuLaden) { setSim(null); await lesenK(); }
    setMeldung({ fehler: true, text: tt(f.text) });
  };
  const fertig = async (text) => {
    setSim(null); setGrund(""); setForm((f) => ({ ...f, kanal: "", ruhe: "", von: "", bis: "", ds: "", we: "" }));
    await lesenK();
    setMeldung({ fehler: false, text });
  };
  // ÜBERNEHMEN : le seul geste qui écrit
  const uebernehmen = async () => {
    if (!simAktuell || !grundOk || laeuft) return;
    const { a, r } = sim;
    setLaeuft(true); setMeldung(null);
    let res;
    try {
      res = await repo.anwenden({ entwurf: { art: "signal_kanal", signal: a.signal, ...a.neu }, grund: grundSatz(grund), stand: a.stand, ergebnis: r.ergebnis });
    } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(T.uebernommen)} ${res && res.version}.`);
  };
  const verwerfen = () => { setSim(null); setGrund(""); setForm((f) => ({ ...f, kanal: "", ruhe: "", von: "", bis: "", ds: "", we: "" })); setMeldung({ fehler: false, text: tt(T.verworfen) }); };
  const zuruecksetzen = async (v) => {
    if (laeuft) return;
    setLaeuft(true); setMeldung(null);
    let res;
    try { res = await repo.zurueck({ version: v, grund: `Zurückgesetzt (Version ${v})` }); } catch { res = { fehler: T.nicht_gespeichert, code: null }; }
    setLaeuft(false);
    if (istFehler(res)) { await fehler(res); return; }
    await fertig(`${tt(T.zurueck)} ${res && res.version}.`);
  };

  const feld = (label, kind, k) => <label className="tb-feld" style={{ minWidth: 0 }} data-kanal-feld={k}><span className="tb-feld-label" style={S.feldLabel}>{tt(label)}</span>{kind}</label>;
  const wahl = (k, value, optionen, onChange) => (
    <JosanWahl className="tb-feld-text" name={`${basis}-${k}`} value={value} onChange={onChange} data-kanal-wahl={k}>
      {optionen.map((o) => <option key={o.id} value={o.id} data-kanal-roh={o.roh ? "" : undefined}>{tt(o.text)}</option>)}
    </JosanWahl>);
  const r = sim ? sim.r : null;
  const zeilen = r && !r.fehler ? kanalZeilen(r) : [];
  const vZeilen = antwort ? kanalVersionZeilen(antwort, signalName) : [];
  const g = antwort && antwort.grenzen ? antwort.grenzen : {};
  const grenzText = T.grenzen.replace("{e}", String(g.max_glocken_pro_empfaenger_tag ?? 3)).replace("{l}", String(g.max_glocken_pro_lauf ?? 10));
  const kanalOpt = [...(sig === KANAL_ALLE ? [] : [{ id: "standard", text: KANAL_WORT.standard }]),
    { id: "glocke", text: KANAL_WORT.glocke }, { id: "digest", text: KANAL_WORT.digest }, { id: "still", text: KANAL_WORT.still }];
  const ruheOpt = [...(sig === KANAL_ALLE ? [] : [{ id: "standard", text: "wie alle Signale" }]), { id: "keine", text: "keine Ruhezeit" }, { id: "fenster", text: "Ruhezeit von–bis" }];
  const stdOpt = STUNDEN.map((h) => ({ id: String(h), text: h2(h) }));
  const bereit = !!(antwort && antwort.digest && antwort.digest.bereit === true);

  return (
    <div style={S.karte} data-cockpit="signal-kanal">
      <button type="button" className="tb-knopf" style={S.kopfKnopf} aria-expanded={offen} data-kanal-geste="oeffnen" onClick={() => setOffen((o) => !o)}>
        <span style={S.ikone} aria-hidden="true"><LinienIcon name="glocke" /></span><span style={{ minWidth: 0, flex: "1 1 auto" }}>{tt(T.titel)}</span>
        <span style={{ ...S.ikone, transform: offen ? "rotate(90deg)" : "none" }} aria-hidden="true" data-kanal-chevron=""><LinienIcon name="chevron" size={18} /></span>
      </button>
      {offen ? <>
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.was)}</p>
        {gesperrt ? <p className="tb-fehler" style={S.meldung} data-kanal-gesperrt="">{tt(gesperrt)}</p> : null}
        {(verlauf === undefined || antwort === undefined) && !gesperrt ? <p className="tb-hinweis" data-kanal-laedt="">{tt("Bitte warten …")}</p> : null}
        {verlauf === null ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-kanal-nicht-gelesen="verlauf">{tt(T.nicht_gelesen)}</p> : null}
        {antwort === null && !gesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-kanal-nicht-gelesen="kanaele">{tt(T.kanaele_nicht_gelesen)}</p> : null}
        {antwort ? <p style={S.text} data-kanal-grenzen="">{tt(grenzText)}</p> : null}
        {antwort && !bereit ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-kanal-digest="nicht-bereit">{tt(T.digest_nicht_bereit)}</p> : null}
        {antwort && verlauf && !gesperrt ? (
          <div style={S.raster} data-kanal-form="">
            {feld("Signal", wahl("signal", sig, signale.map((s) => ({ id: s, text: s === KANAL_ALLE ? "Alle Signale" : signalName(s), roh: signalRoh(s) })), (e) => { setForm({ signal: e.target.value, kanal: "", ruhe: "", von: "", bis: "", ds: "", we: "" }); setMeldung(null); }), "signal")}
            {feld("Kanal", wahl("kanal", kanal, kanalOpt, (e) => setze("kanal", e.target.value)), "kanal")}
            {feld("Ruhezeit", wahl("ruhe", ruhe, ruheOpt, (e) => setze("ruhe", e.target.value)), "ruhe")}
            {ruhe === "fenster" ? feld("von", wahl("von", String(von), stdOpt, (e) => setze("von", e.target.value)), "von") : null}
            {ruhe === "fenster" ? feld("bis", wahl("bis", String(bis), stdOpt, (e) => setze("bis", e.target.value)), "bis") : null}
            {alle ? feld("Sammelmeldung um", wahl("ds", String(ds), stdOpt, (e) => setze("ds", e.target.value)), "ds") : null}
            {alle ? feld("Wochenende ruhig", wahl("we", we ? "ja" : "nein", [{ id: "nein", text: "nein" }, { id: "ja", text: "ja (Samstag und Sonntag)" }], (e) => setze("we", e.target.value)), "we") : null}
            <button type="button" className="tb-knopf-prim" style={{ ...S.gross, justifySelf: "start" }} data-kanal-geste="simulieren" disabled={laeuft} onClick={simulieren}>{tt("Simulieren")}</button>
          </div>) : null}
        {antwort && gilt ? <p style={S.text} data-kanal-gilt={gilt.kanal}>{tt("Gilt jetzt")}: <span style={S.stark}>{tt(kanalWorte(gilt))}</span></p> : null}
        <div aria-live="polite" aria-atomic="true">
          {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} style={S.meldung} data-kanal-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
          {r && r.fehler ? <p className={r.nichtVerfuegbar || r.gleich ? "tb-hinweis" : "tb-fehler"} style={S.meldung} data-kanal-fehler={r.gleich ? "gleich" : r.nichtGelesen ? "nicht-gelesen" : r.nichtVerfuegbar ? "nicht-verfuegbar" : "fehler"}>{tt(r.fehler)}</p> : null}
        </div>
        {r && !r.fehler ? (
          <div style={S.bereich} data-kanal-ergebnis="">
            <p style={S.satz} data-kanal-aenderung="">
              <span>{`${signalName(sim.a.signal)}: ${kanalWorte(sim.a.alt)} `}</span><span>→</span><span>{` ${kanalWorte(sim.a.neu)}`}</span></p>
            <ul style={S.liste} data-kanal-zeilen="">{zeilen.map((z) => <li key={z.key} style={S.text} data-kanal-zeile={z.key}>{tt(z.text)}</li>)}</ul>
            {r.hinweise.map((h) => <p key={h} className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-kanal-hinweis="">{tt(h)}</p>)}
            <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.annahme)}</p>
            <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={S.feldLabel}>{tt("Grund")}</span>
              <input className="tb-feld-text" style={S.eingabe} type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX}
                onChange={(e) => setGrund(e.target.value)} data-kanal-grund="" /></label>
            {!grundOk ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(T.grund_fehlt)}</p> : null}
            <div style={S.knoepfe}>
              {gesperrt || nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={S.gross} data-kanal-geste="uebernehmen" disabled={!simAktuell || !grundOk || laeuft} title={!simAktuell ? tt("Erst simulieren — das Ergebnis muss zur aktuellen Einstellung passen") : !grundOk ? tt("Bitte einen Grund angeben") : undefined} onClick={uebernehmen}>{tt("Übernehmen")}</button>}
              <button type="button" className="tb-knopf" style={S.gross} data-kanal-geste="verwerfen" disabled={laeuft} onClick={verwerfen}>{tt("Verwerfen")}</button>
            </div>
          </div>
        ) : null}
        {vZeilen.length ? (
          <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-kanal-versionen="">
            <p style={{ ...S.text, ...S.stark }}>{tt("Versionen von Kanal und Ruhezeiten")}</p>
            <ul style={{ ...S.liste, listStyle: "none", paddingInlineStart: 0 }}>
              {vZeilen.slice(0, 10).map((v) => (
                <li key={v.version} style={S.versionZeile} data-kanal-version={v.version}>
                  <span style={{ ...S.text, flex: "1 1 220px", minWidth: 0 }}><span style={S.stark}>{v.version}</span> · {tt(v.art)} · {v.text}{v.grund ? ` — ${v.grund}` : ""}</span>
                  {v.kannZurueck && !gesperrt && !nurSehen ? <button type="button" className="tb-knopf" style={{ ...S.gross, flex: "0 1 auto" }} data-kanal-geste="zuruecksetzen"
                    disabled={laeuft} onClick={() => zuruecksetzen(v.version)}>{tt("Zurücksetzen")}</button> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </> : null}
    </div>
  );
}

// styles INLINE, les jetons du Cockpit (les mêmes que la carte « Einstellung testen »)
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere", fontFamily: "var(--jf)" },
  kopfKnopf: { display: "flex", justifyContent: "flex-start", alignItems: "center", gap: "var(--sp-2)", width: "100%", minHeight: "var(--tap)",
    padding: "0 var(--sp-1)", border: 0, borderRadius: "var(--r-s)", background: "transparent", boxShadow: "none", color: "var(--tinte)",
    fontSize: "var(--t-kopf)", fontWeight: "var(--fw-stark)", textAlign: "start" },
  ikone: { display: "inline-flex", flex: "0 0 auto", color: "var(--tx-muted)" },
  raster: { display: "grid", gap: "var(--sp-3)", minWidth: 0, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", alignItems: "end" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)" },
  satz: { display: "grid", gap: "var(--sp-1)", minWidth: 0, margin: 0, fontSize: "var(--fs-md)", fontWeight: "var(--fw-stark)", color: "var(--tinte)", lineHeight: "var(--lh-eng)" },
  stark: { fontWeight: "var(--fw-stark)" },
  feldLabel: { fontWeight: "inherit" },
  meldung: { fontWeight: "inherit" },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: "var(--lh-text)" },
  liste: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  gross: { flex: "0 1 auto", minHeight: "var(--tap)", fontWeight: "var(--fw-text)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, paddingBlock: "var(--sp-1)", borderBottom: "1px solid var(--linie)" },
});
