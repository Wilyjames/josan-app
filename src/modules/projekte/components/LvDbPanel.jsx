// ============================================================
//  M3 · LV DB (08.12.2026) — « LV einstellen » dans un projet : Stammdaten de la Vergabe (Auftraggeber, Vergabe,
//  G-Nummer par Los), import d'un LV au format JSON « josan-lv/1 » (fichier .json ou texte collé, aperçu puis
//  « Übernehmen »), et « Nachtrag aus LV » (positions du LV cherchées par OZ / Kurztext, Menge saisie ou reprise de
//  l'Aufmaß, EP du LV, total au centime ; Nachtragsposition (neu) hors LV avec EP « zur Freigabe »).
//  Monté par LvLosePanel SOUS read_from["projekte:lv_db_1208"] = "an" SEULEMENT (AUS : rien).
//  Écrit par les portes d'aujourd'hui : projekteRepository.aendern (droit `projekte`) et nachtragErfassen
//  (droit `nachtrag`). Calcul : ../lvDb.js (pur) et ../lvLose.js (Soll / Ist / Rest de chaque position).
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { sGet } from "../../../lib/storage.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js";
import { projekteRepository } from "../repository.js";
import { NACHTRAG_KEY } from "../logic.js";
import { projektLvStand, nachtragMindestMenge } from "../lvLose.js";
import { schreibGeste } from "../eingabe.js";
import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { leseFehlerFuer } from "../../../lib/leseFehler.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de <select> natif (10.12)
import { klartextBreit } from "../../../lib/klartextBreit.js";   // I1 (10.12) : AUS = le texte d'hier
import { premiumAn, mengeDe } from "../projektPremium.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";   /* M3 HOTFIX 08.12 premium : la tuile d'icône du titre et « 30.000 », AN seulement */ import { lvDbAn, lvJsonLesen, lvDbVorschau, lvDbAnwenden, gNummerFehler, losGNummer, lvSuche, mitLvText, aufmassUeberSoll, ntBerechnen, ntAusLv, ntFreigabeOffen, VERTRAG_FELDER } from "../lvDb.js";

const LV_QK = ["projekte", "lv-rechnungen"];   // la même requête que LvLosePanel (même clé, même forme) : un seul chargement
const de = (x) => (premiumAn() ? mengeDe(x) : String(Math.round((+x || 0) * 1000) / 1000).replace(".", ","));   // M3 HOTFIX 08.12 premium (3) : AN → « 30.000 » (milliers groupés) ; AUS = hier
const LABEL = { auftraggeber: "Auftraggeber", auftraggeberStelle: "Stelle (z. B. RB Mitte)", auftraggeberAdresse: "Anschrift Auftraggeber",
  vergabeNr: "Vergabenummer", vergabeart: "Vergabeart", lvBezeichnung: "LV-Bezeichnung" };
const ZEILE = { display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" };
const KARTE = { borderTop: "1px solid var(--line, #ddd)", padding: "8px 0", minWidth: 0 };

export default function LvDbPanel(props) {
  if (!lvDbAn() || !props || !props.projekt || !props.projekt.id) return null;
  return <Panel {...props} />;
}

function Panel({ projekt, darf = false, darfNachtrag = false, akteur = null, toast = null }) {
  const q = useQuery({ queryKey: LV_QK, queryFn: async () => {
    const [reg, zuordnung, nachtraege] = await Promise.all([sGet("state:rechnreg", { rows: [] }), sGet(RECHNUNG_ZUORDNUNG_KEY, {}), sGet(NACHTRAG_KEY, [])]);
    return { reg: (reg && reg.rows) || [], zuordnung: zuordnung || {}, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] };
  } });
  const daten = q.data || { reg: [], zuordnung: {}, nachtraege: [] };
  const stand = useMemo(() => projektLvStand(projekt, daten), [projekt, daten]);
  const ungelesen = q.isError || !!leseFehlerFuer(["state:rechnreg", RECHNUNG_ZUORDNUNG_KEY, NACHTRAG_KEY]);
  const melde = (t, art) => { if (toast) toast(t, art); };
  const speichern = (patch) => schreibGeste(() => projekteRepository.aendern(projekt.id, patch, akteur), toast);
  return (
    <section className="sec" data-testid="lvdb">
      <div className="sec-h">{premiumAn() && <span className="sec-n">{secIkone("📑")}</span>}<span className="sec-t">{tt("LV EINSTELLEN")}</span></div>
      <div className="sec-b">
        <Stammdaten projekt={projekt} darf={darf} speichern={speichern} />
        {darf && <Import projekt={projekt} speichern={speichern} melde={melde} />}
        {/* P1 (23.12.2026) : registre, confirmations ou Nachträge non lus → « Ist 0 · Rest voll » serait faux, et un Nachtrag en naîtrait. */}
        {ungelesen ? <LeseFehlerHinweis fehler onErneut={() => q.refetch()} className="hint" text={tt("LV-Abrechnung nicht gelesen — Ist und Rest sind unbekannt, ein Nachtrag aus dem LV ist gerade nicht möglich.")} />
          : stand && <NachtragAusLv projekt={projekt} stand={stand} nachtraege={daten.nachtraege} darf={darfNachtrag} akteur={akteur} melde={melde} onFertig={() => q.refetch && q.refetch()} />}
      </div>
    </section>
  );
}

function Stammdaten({ projekt, darf, speichern }) {
  const v = projekt.vertrag || {};
  const [g, setG] = useState({});
  return (
    <details data-testid="lvdb-stamm" open={!VERTRAG_FELDER.some((f) => clean(v[f]))}>
      <summary className="linkbtn" style={{ minHeight: 44, display: "flex", alignItems: "center" }}>
        {tt("Vergabe & Auftraggeber")}{v.vergabeNr ? ` · ${v.vergabeNr}` : ""}{v.auftraggeber ? ` · ${v.auftraggeber}` : ""}
      </summary>
      <div className="fgrid pj-abstand">
        {VERTRAG_FELDER.map((f) => (
          <label key={f} className="f2"><span className="lbl">{tt(LABEL[f])}</span>
            {darf
              ? <input className="inp" defaultValue={v[f] || ""} data-testid={`lvdb-v-${f}`}
                onBlur={(e) => { const w = clean(e.target.value); if (w !== clean(v[f])) speichern((p) => ({ vertrag: { ...(p.vertrag || {}), [f]: w } })); }} />
              : <span>{v[f] || "—"}</span>}
          </label>
        ))}
      </div>
      {(projekt.lose || []).filter(Boolean).length > 0 && (
        <div className="pj-abstand" data-testid="lvdb-gnummern">
          <div className="lbl">{tt("G-Nummer je Los")}</div>
          {(projekt.lose || []).filter(Boolean).map((l) => {
            const wert = g[l.id] ?? losGNummer(l); const fehler = wert ? gNummerFehler(wert) : null;
            return (
              <div key={l.id} style={{ ...ZEILE, ...KARTE }} data-testid={`lvdb-g-${l.id}`}>
                <b style={{ minWidth: 0, overflowWrap: "anywhere" }}>{l.kurz || l.projektNr}</b><span className="fns" style={{ minWidth: 0, overflowWrap: "anywhere" }}>{l.titel}</span>
                {darf
                  ? <input className="inp" style={{ width: "9.5em" }} aria-label={`${tt("G-Nummer")} ${l.projektNr}`} value={wert} placeholder="G000000000"
                    onChange={(e) => setG({ ...g, [l.id]: e.target.value.trim().toUpperCase() })}
                    onBlur={() => { if (!wert || fehler || wert === losGNummer(l)) return; speichern((p) => ({ lose: (p.lose || []).map((x) => (x && x.id === l.id ? { ...x, gNummer: wert } : x)) })); }} />
                  : <span className="tnum">{wert || "—"}</span>}
                {fehler && <span className="kf-chip rot" role="alert">{tt(fehler)}</span>}
                {!fehler && wert && <span className="kf-chip grau">✓ {tt("G-Nummer")}</span>}
              </div>
            );
          })}
        </div>
      )}
    </details>
  );
}

function Import({ projekt, speichern, melde }) {
  const [text, setText] = useState("");
  const [gelesen, setGelesen] = useState(null);
  const [zuordnung, setZuordnung] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  const pruefen = (roh) => { const r = lvJsonLesen(roh); setGelesen(r); setZuordnung({}); return r; };
  const dateien = async (liste) => {
    const fs = [...(liste || [])]; if (!fs.length) return;
    try {
      const docs = [];
      for (const f of fs) { const roh = JSON.parse(await f.text()); (Array.isArray(roh) ? roh : [roh]).forEach((d) => docs.push(d)); }
      const t = JSON.stringify(docs.length === 1 ? docs[0] : docs, null, 1);
      setText(t); pruefen(t);
    } catch (e) { setGelesen({ docs: [], fehler: [`${tt("Kein gültiges JSON")}: ${klartextBreit(String((e && e.message) || e))}`] }); }
  };
  const vorschau = gelesen && !gelesen.fehler.length ? lvDbVorschau(projekt, gelesen.docs, { zuordnung }) : null;
  const ohneG = (projekt.lose || []).filter((l) => l && !losGNummer(l));
  const uebernehmen = async () => {
    setLaeuft(true);
    const ok = await speichern((p) => lvDbAnwenden(p, gelesen.docs, { zuordnung, jetzt: Date.now() }));
    setLaeuft(false);
    if (!ok) return;
    melde(`${gelesen.docs.length} ${tt(gelesen.docs.length === 1 ? "LV übernommen" : "LVs übernommen")}`);
    setGelesen(null); setText("");
  };
  return (
    <details data-testid="lvdb-import" className="no-print">
      <summary className="linkbtn" style={{ minHeight: 44, display: "flex", alignItems: "center" }}>{tt("LV importieren (JSON)")}</summary>
      <div className="pj-abstand" style={{ display: "grid", gap: 8, minWidth: 0 }}>
        <label className="btn-ghost sm" style={{ minHeight: 44, display: "inline-flex", alignItems: "center", cursor: "pointer", justifySelf: "start" }}>
          {tt("JSON-Datei(en) wählen")}
          <input type="file" accept=".json,application/json" multiple data-testid="lvdb-datei" style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
            onChange={(e) => { dateien(e.target.files); e.target.value = ""; }} />
        </label>
        <label><span className="lbl">{tt("… oder JSON einfügen (ein LV oder eine Liste)")}</span>
          <textarea className="inp" rows={4} value={text} data-testid="lvdb-text" style={{ width: "100%", fontFamily: "var(--jf-mono)", fontSize: "var(--fs-xs)" }}
            onChange={(e) => { setText(e.target.value); setGelesen(null); }} /></label>
        <div style={ZEILE}><button type="button" className="btn-ghost sm" style={{ minHeight: 44 }} disabled={!clean(text)} data-testid="lvdb-pruefen" onClick={() => pruefen(text)}>{tt("Prüfen")}</button></div>
        {gelesen && gelesen.fehler.length > 0 && (
          <div className="hint" role="alert" data-testid="lvdb-fehler"><b>{tt("Nicht übernommen")}:</b><ul style={{ margin: "4px 0", paddingLeft: 18 }}>{gelesen.fehler.slice(0, 12).map((f, i) => <li key={i}>{f}</li>)}</ul></div>
        )}
        {vorschau && (
          <div data-testid="lvdb-vorschau">
            {vorschau.warnungen.map((w, i) => <div key={i} className="hint">{w}</div>)}
            {vorschau.lose.map((l) => (
              <div key={l.gNummer} style={KARTE} data-testid={`lvdb-vorschau-${l.gNummer}`}>
                <div style={ZEILE}>
                  <b>{l.gNummer}</b><span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{l.projekt}</span>
                  <span className={"kf-chip " + (l.art === "neu" ? "orange" : "grau")}>{l.art === "neu" ? tt("neuer Los") : `${tt("aktualisiert")}: ${l.losName}`}</span>
                  <span className="fns tnum">{l.positionen} {tt("Positionen")} · {euro(l.summe)}</span>
                </div>
                {ohneG.length > 0 && (l.art === "neu" || zuordnung[l.gNummer]) && (
                  <label className="fns" style={{ ...ZEILE, marginTop: 4 }}>{tt("Los zuordnen")}
                    <JosanWahl className="inp" value={zuordnung[l.gNummer] || "neu"} data-testid={`lvdb-zuordnung-${l.gNummer}`}
                      onChange={(e) => setZuordnung({ ...zuordnung, [l.gNummer]: e.target.value })}>
                      <option value="neu">{tt("neuen Los anlegen")}</option>
                      {ohneG.map((x) => <option key={x.id} value={x.id}>{x.kurz || x.projektNr} {x.titel || ""}</option>)}
                    </JosanWahl>
                  </label>
                )}
                {l.art !== "neu" && <div className="fns">{l.neuePositionen} {tt("neu")} · {l.geaendert.length} {tt("Änderungen")}{l.ohneLv.length ? ` · ${tt("bleiben (nicht im LV)")}: ${l.ohneLv.join(", ")}` : ""}</div>}
                {l.geaendert.length > 0 && <ul className="fns" style={{ margin: "4px 0", paddingLeft: 18 }}>{l.geaendert.map((x, i) => <li key={i} className="tnum">{x.nr} {x.feld}: {x.feld === "EP" ? `${euro(x.alt)} → ${euro(x.neu)}` : `${de(x.alt)} → ${de(x.neu)}`}</li>)}</ul>}
              </div>
            ))}
            <div style={{ ...ZEILE, marginTop: 8 }}>
              <button type="button" className="btn-dark" style={{ minHeight: 44 }} disabled={laeuft} data-testid="lvdb-uebernehmen" onClick={uebernehmen}>{laeuft ? tt("Wird gespeichert …") : tt("Übernehmen")}</button>
              <span className="fns">{tt("Abrufe, Menge NT, Budget und Bestell-Nr. der Lose bleiben.")}</span>
            </div>
          </div>
        )}
      </div>
    </details>
  );
}

function NachtragAusLv({ projekt, stand, nachtraege, darf, akteur, melde, onFertig }) {
  const lose = stand.lose || [];
  const [losId, setLosId] = useState((lose[0] && lose[0].id) || "");
  const s = lose.find((l) => l.id === losId) || lose[0];
  const los = (projekt.lose || []).find((l) => l && s && l.id === s.id) || {};
  const [suche, setSuche] = useState("");
  const [zeilen, setZeilen] = useState([]);
  const [betreff, setBetreff] = useState("");
  const [begruendung, setBegruendung] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  if (!s) return null;
  const b = ntBerechnen(s, zeilen);
  const treffer = lvSuche(mitLvText(s.positionen, los), suche);
  const gewaehlt = new Set(zeilen.map((z) => z.nr));
  const setze = (i, feld, w) => setZeilen(zeilen.map((z, j) => (j === i ? { ...z, [feld]: w } : z)));
  const offenFreigabe = ntFreigabeOffen(nachtraege, s.id);
  const erfassen = async () => {
    setLaeuft(true);
    try {
      const n = await projekteRepository.nachtragErfassen(ntAusLv({ projektId: projekt.id, los, berechnung: b, betreff, begruendung }), akteur);
      melde(n && n.schonVorhanden ? tt("Dieser Nachtrag ist schon erfasst — es wurde kein zweiter angelegt.") : `${tt("Nachtrag erfasst")} ${n && n.nr ? n.nr : ""} · ${euro(b.summe)}`);
      setZeilen([]); setBetreff(""); setBegruendung(""); onFertig && onFertig();
    } catch (e) { melde(String((e && e.message) || e), "err"); }
    setLaeuft(false);
  };
  return (
    <details data-testid="lvdb-nt" open>
      <summary className="linkbtn" style={{ minHeight: 44, display: "flex", alignItems: "center" }}>{tt("Nachtrag aus LV")}</summary>
      {lose.length > 1 && (
        <div className="no-print pj-abstand" role="tablist" style={{ ...ZEILE, gap: 6 }}>
          {lose.map((l) => { const x = (projekt.lose || []).find((y) => y && y.id === l.id) || {}; return (
            <button key={l.id} type="button" role="tab" aria-selected={l.id === s.id} className={"chip-pick" + (l.id === s.id ? " on" : "")} data-testid={`lvdb-los-${l.id}`}
              onClick={() => { setLosId(l.id); setZeilen([]); }}>{x.kurz || losGNummer(x) || l.projektNr}</button>
          ); })}
        </div>
      )}
      <div className="fns pj-abstand" data-testid="lvdb-los-kopf">{losGNummer(los) || s.projektNr} · {s.titel} · {tt("LV")} {euro(s.budget.soll)}{los.lv && los.lv.bezeichnung ? ` · ${los.lv.bezeichnung}` : ""}</div>
      {offenFreigabe.length > 0 && <div className="hint" data-testid="lvdb-freigabe-offen">⚠ {tt("EP zur Freigabe in")}: {offenFreigabe.map((n) => n.nr || n.id).join(", ")}</div>}
      <label className="pj-abstand" style={{ display: "block" }}><span className="lbl">{tt("Position suchen (OZ, Kurztext, Katalog)")}</span>
        <input className="inp" value={suche} data-testid="lvdb-suche" onChange={(e) => setSuche(e.target.value)} placeholder="01.02 · Sonntag · MLV-SLE" style={{ width: "100%" }} /></label>
      <div data-testid="lvdb-positionen">
        {treffer.map((p) => (
          <div key={p.nr} style={{ ...ZEILE, ...KARTE, justifyContent: "space-between", flexWrap: "nowrap" }} data-testid={`lvdb-pos-${p.nr}`} data-stufe={p.stufe}>
            <div style={{ minWidth: 0, flex: "1 1 0" }}>
              <div className="fns tnum">{p.nr} · {euro(p.preis)}/{p.einheit || tt("Einheit")}</div>
              <div style={{ overflowWrap: "anywhere" }}>{p.kurztext}</div>
              {p.katalog && <div className="fns" style={{ overflowWrap: "anywhere" }}>{p.katalog}{p.langtext ? ` · ${p.langtext}` : ""}</div>}
              <div className="fns tnum" data-testid="lvdb-soll-ist">
                {tt("Soll")} {de(p.soll)}{p.mengeNT ? ` (${tt("NT")} ${de(p.mengeNT)})` : ""} · {tt("Ist")} {de(p.ist)}{p.offen ? ` · ${tt("offen")} ${de(p.offen)}` : ""} · {tt("Rest")} <b>{de(p.rest)}</b> {p.einheit}
              </div>
            </div>
            {darf && <button type="button" className="btn-ghost sm" style={{ minHeight: 44, minWidth: 44 }} disabled={gewaehlt.has(p.nr)} aria-label={`${p.nr} ${tt("hinzufügen")}`}
              data-testid={`lvdb-add-${p.nr}`} onClick={() => setZeilen([...zeilen, { nr: p.nr, menge: "" }])}>＋</button>}
          </div>
        ))}
        {!treffer.length && <div className="hint">{tt("Keine Position gefunden.")}</div>}
      </div>
      {darf && (
        <div className="pj-abstand" data-testid="lvdb-nt-zeilen">
          {b.zeilen.map((z, i) => {
            const p = s.positionen.find((x) => x.nr === z.nr);
            const auf = p ? aufmassUeberSoll(p) : 0, mind = p && ["nachtrag", "erschoepft", "ueber"].includes(p.stufe) ? nachtragMindestMenge(p, s.schwelle) : 0;
            return (
              <div key={i} style={{ ...KARTE, display: "grid", gap: 6, minWidth: 0 }} data-testid={`lvdb-zeile-${i}`}>
                <div style={ZEILE}>
                  <b className="tnum">{z.nr || tt("neu")}</b>
                  {z.neu ? <span className="kf-chip orange">{tt("Nachtragsposition (neu) — EP zur Freigabe")}</span> : <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{z.kurztext}</span>}
                  <button type="button" className="btn-ghost sm" style={{ marginLeft: "auto", minHeight: 44, minWidth: 44 }} aria-label={tt("Zeile entfernen")} onClick={() => setZeilen(zeilen.filter((_, j) => j !== i))}>✕</button>
                </div>
                {z.neu && (
                  <div className="fgrid">
                    <label><span className="lbl">{tt("Pos.-Nr.")}</span><input className="inp w-kurz" value={zeilen[i].nr} onChange={(e) => setze(i, "nr", e.target.value)} /></label>
                    <label className="f2"><span className="lbl">{tt("Kurztext")}</span><input className="inp" value={zeilen[i].kurztext || ""} onChange={(e) => setze(i, "kurztext", e.target.value)} /></label>
                    <label><span className="lbl">{tt("Einheit")}</span><input className="inp w-kurz" value={zeilen[i].einheit || ""} onChange={(e) => setze(i, "einheit", e.target.value)} /></label>
                    <label><span className="lbl">{tt("EP €")}</span><input className="inp w-betrag" inputMode="decimal" value={zeilen[i].preis || ""} data-testid={`lvdb-ep-${i}`} onChange={(e) => setze(i, "preis", e.target.value)} /></label>
                  </div>
                )}
                <div style={ZEILE}>
                  <label style={ZEILE}><span className="lbl">{tt("Menge")}</span>
                    <input className="inp w-menge" inputMode="decimal" value={zeilen[i].menge} data-testid={`lvdb-menge-${i}`} aria-label={`${tt("Menge")} ${z.nr}`} onChange={(e) => setze(i, "menge", e.target.value)} />
                    <span className="fns">{z.einheit}</span></label>
                  {auf > 0 && <button type="button" className="btn-ghost sm" style={{ minHeight: 44 }} data-testid={`lvdb-aufmass-${i}`} title={tt("LN-Mengen (abgerechnet + offen) über dem Soll")} onClick={() => setze(i, "menge", de(auf))}>{tt("Aufmaß")}: {de(auf)}</button>}
                  {mind > 0 && <button type="button" className="btn-ghost sm" style={{ minHeight: 44 }} title={tt("kleinste Menge, die den Alarm beendet")} onClick={() => setze(i, "menge", de(mind))}>{tt("Vorschlag")}: {de(mind)}</button>}
                </div>
                <div className="fns tnum" style={ZEILE}>
                  <span>{de(z.menge)} {z.einheit} × {euro(z.preis)}{z.neu ? "" : ` (${tt("EP aus LV")})`} = <b data-testid={`lvdb-betrag-${i}`}>{euro(z.betrag)}</b></span>
                  {!z.neu && p && <span>· {tt("Soll danach")} {de(z.sollNach)} {z.einheit}</span>}
                </div>
              </div>
            );
          })}
          <div style={{ ...ZEILE, marginTop: 6 }}>
            <button type="button" className="btn-ghost sm" style={{ minHeight: 44 }} data-testid="lvdb-neu" onClick={() => setZeilen([...zeilen, { neu: true, nr: `NT.${String(zeilen.filter((z) => z.neu).length + 1).padStart(2, "0")}`, kurztext: "", einheit: "", preis: "", menge: "" }])}>＋ {tt("Nachtragsposition (neu)")}</button>
          </div>
          {zeilen.length > 0 && (
            <div className="fgrid pj-abstand">
              <label className="f2"><span className="lbl">{tt("Betreff")}</span><input className="inp" value={betreff} placeholder={`Nachtrag LV ${los.kurz || los.projektNr || ""}`} onChange={(e) => setBetreff(e.target.value)} /></label>
              <label className="f2"><span className="lbl">{tt("Begründung (kommt ins Dokument)")}</span><input className="inp" value={begruendung} onChange={(e) => setBegruendung(e.target.value)} /></label>
            </div>
          )}
          {zeilen.length > 0 && (
            <div style={{ ...ZEILE, marginTop: 8, justifyContent: "space-between" }}>
              <span data-testid="lvdb-summe"><b>{tt("Nachtrag gesamt")}: {euro(b.summe)}</b>{b.neuAnzahl ? <span className="fns"> · {b.neuAnzahl} {tt("Position(en) zur Freigabe")}</span> : null}</span>
              <button type="button" className="btn-dark" style={{ minHeight: 44 }} disabled={laeuft || b.fehler.length > 0} title={b.fehler[0] || ""} data-testid="lvdb-erfassen" onClick={erfassen}>{laeuft ? tt("Wird gespeichert …") : tt("Nachtrag erfassen")}</button>
            </div>
          )}
          {zeilen.length > 0 && b.fehler.length > 0 && <div className="hint" data-testid="lvdb-nt-fehler">{b.fehler[0]}</div>}
        </div>
      )}
    </details>
  );
}
