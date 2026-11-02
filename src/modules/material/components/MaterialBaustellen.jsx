// ============================================================
//  MATERIAL JE BAUSTELLE — Ausgabe und Rückgabe Baustelle für Baustelle
//  (Inhaber-Auftrag 30.10.2026, ~22:55 Paris).
//
//  Die Hauptansicht des Material-Moduls gruppiert nach Baustelle: je
//  Baustelle, was dort ist (ausgegeben, noch nicht zurück), mit Menge,
//  Person, QR-Einheiten und Alter in Tagen; offene und überfällige
//  Rückgaben sind gezählt. Je Baustelle eine SAMMEL-RÜCKGABE (alle oder
//  ausgewählte Positionen, Mengen, Teilrückgabe, Zustand ok/defekt/fehlt)
//  und eine SAMMEL-AUSGABE (mehrere Artikel in einem Schritt).
//
//  Beide Gesten schreiben über die BESTEHENDE Tür `bewegungBuchen`
//  dieselben Einzelbuchungen wie heute (baustellenSicht.js) — additiv,
//  nichts migriert. Die Einzelbuchungen bleiben im Journal das Detail.
//
//  Such- und Filterleiste: die gemeinsame Komponente `ModulNavigation`
//  (K1-NAVI, feat/modul-navigation, RENDU #43 6534548131) — Suche
//  (Artikel, Nummer/QR, Baustelle, Person), Filter (Baustelle, Status,
//  Kategorie, Zeitraum mit KW-Schalter), Gruppierung je Baustelle. Die
//  Regel selbst ist `baustellenFiltern` (baustellenSicht.js); ein Prop
//  `filter` ersetzt den Zustand der Leiste (Bänke).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import ModulNavigation from "../../gemeinsam/ModulNavigation.jsx";
import { useModulNavigation } from "../../gemeinsam/useModulNavigation.js";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { berlinDatum } from "../../../lib/dates.js";
import { artikelStand, normName } from "../logic.js";
import {
  baustellenGruppen, baustellenZaehler, baustellenFiltern, navFilter,
  sammelRueckgabePlan, sammelAusgabePlan, sammelAusfuehren,
} from "../baustellenSicht.js";

const zahlDe = (x) => (Math.round((Number(x) || 0) * 100) / 100).toLocaleString("de-DE");
const tageText = (t) => (t == null ? "—" : t === 0 ? tt("heute") : t === 1 ? "1 " + tt("Tag") : `${t} ${tt("Tage")}`);

export default function MaterialBaustellen({ mat, inventar = [], bewegungen = [], rueckgaben = [], verbrauch = null, weeks = [],
  mitarbeiter = [], wer = null, toast = null, darfSchreiben = false, baustellen = [], geplanteAuf = () => [],
  filter = null, sprung = null }) {
  const gruppenAlle = useMemo(() => baustellenGruppen({ inventar, bewegungen, rueckgaben, weeks, now: new Date() }),
    [inventar, bewegungen, rueckgaben, weeks]);
  const nav = useModulNavigation("material", { standard: { gruppe: "baustelle", filter: { baustelle: [], status: "", kategorie: "", zeitraum: "" } } });
  const wirkFilter = useMemo(() => filter || navFilter(nav), [filter, nav]);
  // r3638 · K1-BAU-MATUX — eine KPI-Kachel der QR-Verfolgung springt hierher :
  // sie setzt den Status-Filter (offen | ueberfaellig) und bringt die Liste ins Bild.
  // Einmal je Sprung (`n`), nie im Leerlauf.
  const selbstRef = useRef(null);
  const sprungN = sprung && sprung.n;
  useEffect(() => {
    if (!sprung || !sprung.status) return;
    nav.setFilter("status", sprung.status);
    const el = selbstRef.current;
    if (el) { try { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.focus({ preventScroll: true }); } catch { /* alter Browser */ } }
  }, [sprungN]); // eslint-disable-line react-hooks/exhaustive-deps -- nur ein neuer Sprung setzt den Filter
  const gruppen = useMemo(() => baustellenFiltern(gruppenAlle, wirkFilter), [gruppenAlle, wirkFilter]);
  const navFilterDefs = useMemo(() => {
    const kat = new Map();
    for (const g of gruppenAlle) for (const z of [...g.positionen, ...g.zurueck]) if (z.kategorie) kat.set(z.kategorie, (kat.get(z.kategorie) || 0) + 1);
    return [
      { id: "baustelle", label: "Baustelle", mehrfach: true, optionen: gruppenAlle.map((g) => ({ wert: g.baustelle, label: g.baustelle, anzahl: g.positionenOffen })) },
      { id: "status", label: "Status", optionen: [{ wert: "offen", label: tt("offen"), anzahl: zaehlerAlle(gruppenAlle, "positionen") }, { wert: "zurueck", label: tt("zurück"), anzahl: zaehlerAlle(gruppenAlle, "zurueck") }, { wert: "ueberfaellig", label: tt("überfällig"), anzahl: gruppenAlle.reduce((s, g) => s + (g.ueberfaellig || 0), 0) }] },
      { id: "kategorie", label: "Kategorie", optionen: [...kat.entries()].sort((a, b) => a[0].localeCompare(b[0], "de")).map(([wert, anzahl]) => ({ wert, label: tt(wert), anzahl })) },
      { id: "zeitraum", label: "Zeitraum", optionen: [{ wert: "kw", label: tt("gewählte KW") }, { wert: "7", label: tt("letzte 7 Tage") }, { wert: "30", label: tt("letzte 30 Tage") }] },
    ];
  }, [gruppenAlle]);
  const treffer = gruppen.reduce((s, g) => s + g.positionen.length + g.zurueck.length, 0);
  const gesamt = zaehlerAlle(gruppenAlle, "positionen") + zaehlerAlle(gruppenAlle, "zurueck");
  const zaehler = useMemo(() => baustellenZaehler(gruppenAlle), [gruppenAlle]);
  const [auf, setAuf] = useState(null);           // offene Baustelle (normName)
  const [modus, setModus] = useState(null);       // { bs, art: "rueckgabe" | "ausgabe" }
  const [rw, setRw] = useState({});               // artikelId → { ok, defekt, fehlt, defektNr }
  const [aw, setAw] = useState({});               // artikelId → menge
  const [empf, setEmpf] = useState({ name: "", grund: "" });
  const [neuBs, setNeuBs] = useState("");
  const [busy, setBusy] = useState(false);

  const lager = useMemo(() => (inventar || []).map((a) => ({ a, frei: artikelStand(a, bewegungen, { verbrauch }).imLager }))
    .filter((x) => x.frei > 0).sort((x, y) => String(x.a.name).localeCompare(String(y.a.name), "de")), [inventar, bewegungen, verbrauch]);

  const oeffne = (bs, art) => {
    setModus(art ? { bs, art } : null); setAuf(normName(bs)); setRw({}); setAw({}); setEmpf({ name: "", grund: "" });
  };

  const ergebnisMelden = (r, wort) => {
    const n = r.gebucht.length, f = r.abgelehnt.length;
    if (!toast) return;
    if (!f) toast("✓ " + n + " " + tt(wort));
    else toast("◐ " + n + " " + tt(wort) + " · " + f + " " + tt("abgelehnt") + ": "
      + r.abgelehnt.map((x) => tt(x.fehler)).join(" · "), n ? "warn" : "err");
  };

  const rueckgabeBuchen = async (g) => {
    const auswahl = {};
    for (const p of g.positionen) {
      const w = rw[p.artikelId];
      const v = w || { ok: p.frei };
      const defektNr = String((w && w.defektNr) || "").split(/[ ,;]+/).map(Number).filter((n) => p.einheiten.includes(n));
      auswahl[p.artikelId] = { ok: v.ok ?? 0, defekt: v.defekt ?? 0, fehlt: v.fehlt ?? 0,
        einheiten: defektNr.length ? [...p.einheiten.filter((n) => !defektNr.includes(n)), ...defektNr] : undefined };
    }
    const plan = sammelRueckgabePlan(g, auswahl, { wer });
    if (plan.fehler.length) { toast && toast(plan.fehler.map((x) => tt(x)).join(" · "), "err"); return; }
    if (!plan.buchungen.length) { toast && toast(tt("Nichts zurückzubuchen"), "warn"); return; }
    setBusy(true);
    try {
      const r = await sammelAusfuehren(mat, plan);
      ergebnisMelden(r, "Rückgabe(n) gebucht");
      if (!r.abgelehnt.length) setModus(null);
    } finally { setBusy(false); }
  };

  const ausgabeBuchen = async (bs) => {
    const geplant = geplanteAuf(bs) || [];
    const name = clean(empf.name);
    const ma = (mitarbeiter || []).find((m) => normName(m.name) === normName(name));
    const plan = sammelAusgabePlan(bs, Object.entries(aw).map(([artikelId, menge]) => ({ artikelId, menge })), {
      wer, empfaenger: name, empfaengerId: (ma && ma.id) || null,
      empfaengerGeplant: name ? geplant.some((n) => normName(n) === normName(name)) : null,
      abweichungGrund: empf.grund, gueltigeBaustellen: baustellen && baustellen.length ? baustellen : null, inventar });
    if (plan.fehler.length) { toast && toast(plan.fehler.map((x) => tt(x)).join(" · "), "err"); return; }
    setBusy(true);
    try {
      const r = await sammelAusfuehren(mat, plan);
      ergebnisMelden(r, "Ausgabe(n) gebucht");
      if (!r.abgelehnt.length) { setModus(null); setNeuBs(""); }
    } finally { setBusy(false); }
  };

  const setzeRw = (id, feld, wert) => setRw((x) => ({ ...x, [id]: { ...(x[id] || {}), [feld]: wert } }));

  const ausgabeFormular = (bs) => {
    const geplant = geplanteAuf(bs) || [];
    const nichtGeplant = clean(empf.name) && !geplant.some((n) => normName(n) === normName(empf.name));
    return (
      <div className="kf-item blau" data-anker="material-sammel-ausgabe-formular" style={{ marginTop: 8 }}>
        <div className="kf-item-h"><b className="kf-item-t">↗ {tt("Sammel-Ausgabe auf")} {bs}</b></div>
        <div className="hint">{tt("Mengen je Artikel eintragen — alles geht in einem Schritt an einen Empfänger auf dieser Baustelle.")}</div>
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
          <label className="lbl">{tt("Empfänger")}
            <JosanWahl className="inp sm w-kurz" value={empf.name} onChange={(e) => setEmpf((x) => ({ ...x, name: e.target.value }))}>
              <option value="">{tt("— Empfänger (Pflicht) —")}</option>
              {geplant.map((n) => <option key={"g" + n} value={n}>{"✓ " + n}</option>)}
              {(mitarbeiter || []).filter((m) => !geplant.some((n) => normName(n) === normName(m.name)))
                .map((m) => <option key={m.id || m.name} value={m.name}>{m.name + " · " + tt("nicht eingeplant")}</option>)}
            </JosanWahl></label>
          {nichtGeplant && (
            <label className="lbl">{tt("Warum NICHT ein Eingeplanter? (Pflicht)")}
              <input className="inp sm w-text" value={empf.grund} onChange={(e) => setEmpf((x) => ({ ...x, grund: e.target.value }))} /></label>)}
        </div>
        <div className="table-scroll tbl-karten" style={{ marginTop: 8 }}>
          <table className="tbl"><thead><tr>
            <th>{tt("Material")}</th><th className="r">{tt("im Lager")}</th><th className="r">{tt("Menge")}</th>
          </tr></thead><tbody>
            {lager.map(({ a, frei }) => (
              <tr key={a.id}>
                <td className="b" data-l={tt("Material")}>📦 {a.name}</td>
                <td className="r tnum" data-l={tt("im Lager")}>{zahlDe(frei)} {a.einheit || "Stück"}</td>
                <td className="r" data-l={tt("Menge")}>
                  <input className="inp sm w-menge" type="number" min="0" max={frei} value={aw[a.id] ?? ""}
                    aria-label={tt("Menge") + " " + a.name}
                    onChange={(e) => setAw((x) => ({ ...x, [a.id]: e.target.value }))} /></td>
              </tr>))}
            {!lager.length && <tr><td colSpan={3} className="fns">{tt("Nichts im Lager verfügbar.")}</td></tr>}
          </tbody></table>
        </div>
        <div className="kf-lt-akt no-print" style={{ marginTop: 8 }}>
          <button className="btn-prim" data-anker="material-sammel-ausgabe-buchen" disabled={busy} onClick={() => ausgabeBuchen(bs)}>
            {tt("Ausgeben")}</button>
          <button className="btn-ghost" onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
        </div>
      </div>);
  };

  return (
    <section className="sec" data-anker="material-je-baustelle" ref={selbstRef} tabIndex={-1}>
      <div className="sec-h"><span className="sec-n">🏗</span>
        <span className="sec-t">{tt("MATERIAL JE BAUSTELLE")} ({gruppen.length})</span>
        <span className="grow" />
        <span className={"kf-chip " + (zaehler.positionenOffen ? "orange" : "gruen")} data-anker="material-offene-rueckgaben-zaehler">
          ↩ {zaehler.positionenOffen} {tt("offen")}</span>
        {zaehler.ueberfaellig > 0 && <span className="kf-chip rot" style={{ marginLeft: 6 }}>⚠ {zaehler.ueberfaellig} {tt("überfällig")}</span>}
        {zaehler.aeltesteTage != null && <span className="kf-chip grau" style={{ marginLeft: 6 }}>{tt("älteste")}: {tageText(zaehler.aeltesteTage)}</span>}
      </div>
      <div className="sec-b">
        {!filter && <ModulNavigation nav={nav} suche="Artikel, Nummer/QR, Baustelle, Person suchen" filter={navFilterDefs}
          gruppen={[{ id: "baustelle", label: "Baustelle" }]} kw={wirkFilter.zeitraum === "kw"}
          zaehler={{ treffer, gesamt, einheit: ["Position", "Positionen"] }} leer="Kein Material in dieser Auswahl." />}
        <div className="hint">{tt("Je Baustelle: was dort ist (ausgegeben, noch nicht zurück), wie viel, bei wem und seit wie vielen Tagen. Ausgabe und Rückgabe gehen Baustelle für Baustelle in einem Schritt; jede Position bleibt im Journal einzeln sichtbar.")}</div>
        {darfSchreiben && (
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap" }}>
            <JosanWahl className="inp sm w-text" value={neuBs} onChange={(e) => { setNeuBs(e.target.value); if (e.target.value) oeffne(e.target.value, "ausgabe"); }}>
              <option value="">{tt("Sammel-Ausgabe: Baustelle wählen …")}</option>
              {(baustellen || []).map((b) => <option key={b} value={b}>{b}</option>)}
            </JosanWahl>
          </div>)}
        {modus && modus.art === "ausgabe" && !gruppen.some((g) => normName(g.baustelle) === normName(modus.bs)) && ausgabeFormular(modus.bs)}
        {!gruppen.length
          ? (gruppenAlle.length ? null : <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Kein Material auf einer Baustelle.")}</span></div>)
          : <div className="kf-liste" style={{ marginTop: 10 }}>
            {gruppen.map((g) => {
              const k = normName(g.baustelle);
              const istAuf = auf === k;
              const rueck = modus && modus.art === "rueckgabe" && normName(modus.bs) === k;
              const ausg = modus && modus.art === "ausgabe" && normName(modus.bs) === k;
              return (
                <div key={k} className={"kf-item " + (g.ueberfaellig ? "rot" : g.positionenOffen ? "orange" : "gruen")} data-anker="material-baustelle-gruppe" data-baustelle={g.baustelle}>
                  <div className="kf-item-h" style={{ flexWrap: "wrap", gap: 6 }}>
                    <button className="linkbtn" aria-expanded={istAuf} onClick={() => setAuf(istAuf ? null : k)}>
                      {istAuf ? "▾" : "▸"} <b className="kf-item-t">🏗 {g.baustelle}</b></button>
                    <span className={"kf-chip " + (g.positionenOffen ? "orange" : "gruen")}>{g.positionenOffen} {tt("Position(en) offen")} · {zahlDe(g.mengeOffen)}</span>
                    {g.ueberfaellig > 0 && <span className="kf-chip rot">⚠ {g.ueberfaellig} {tt("überfällig")}</span>}
                    {g.aeltesteTage != null && <span className="kf-chip grau">{tt("seit")} {tageText(g.aeltesteTage)}</span>}
                    {g.personen.length > 0 && <span className="fns">👷 {g.personen.join(", ")}</span>}
                    <span className="grow" /><span className="kf-lt-akt no-print">
                    {darfSchreiben && g.positionenOffen > 0 && (
                      <button className="btn-ghost sm no-print" data-anker="material-sammel-rueckgabe-baustelle"
                        onClick={() => (rueck ? setModus(null) : oeffne(g.baustelle, "rueckgabe"))}>↩ {tt("Sammel-Rückgabe")}</button>)}
                    {darfSchreiben && (
                      <button className="btn-ghost sm no-print" data-anker="material-sammel-ausgabe-baustelle"
                        onClick={() => (ausg ? setModus(null) : oeffne(g.baustelle, "ausgabe"))}>↗ {tt("Sammel-Ausgabe")}</button>)}</span>
                  </div>
                  {(istAuf || rueck) && g.positionen.length > 0 && (
                    <div className="table-scroll tbl-karten" style={{ marginTop: 6 }}>
                      <table className="tbl"><thead><tr>
                        <th>{tt("Material")}</th><th className="r">{tt("Menge")}</th><th>{tt("bei")}</th>
                        <th>{tt("QR-Einheiten")}</th><th>{tt("seit")}</th>
                        {rueck && <><th className="r">{tt("ok")}</th><th className="r">{tt("defekt")}</th><th className="r">{tt("fehlt")}</th></>}
                      </tr></thead><tbody>
                        {g.positionen.map((p) => {
                          const w = rw[p.artikelId] || {};
                          return (
                            <tr key={p.artikelId}>
                              <td className="b" data-l={tt("Material")}>📦 {p.name}{p.code ? <span className="fns"> · {p.code}</span> : null}</td>
                              <td className="r tnum" data-l={tt("Menge")}>{zahlDe(p.menge)} {p.einheit}{p.inPruefung > 0 ? <div className="fns">{zahlDe(p.inPruefung)} {tt("in Prüfung")}</div> : null}</td>
                              <td data-l={tt("bei")}>{p.traeger.map((t) => `${t.name} (${zahlDe(t.menge)})`).join(", ") || "—"}</td>
                              <td className="fns" data-l={tt("QR-Einheiten")}>{p.einheiten.length ? p.einheiten.map((n) => "#" + n).join(" ") : "—"}</td>
                              <td data-l={tt("seit")}><span className={"kf-chip " + (p.ueberfaellig ? "rot" : "grau")}>{tageText(p.alterTage)}</span>
                                {p.seit ? <div className="fns">{berlinDatum(p.seit)}</div> : null}</td>
                              {rueck && <>
                                <td className="r" data-l={tt("ok")}><input className="inp sm w-menge" type="number" min="0" max={p.frei}
                                  aria-label={tt("ok") + " " + p.name} value={w.ok ?? p.frei} onChange={(e) => setzeRw(p.artikelId, "ok", e.target.value)} /></td>
                                <td className="r" data-l={tt("defekt")}><input className="inp sm w-menge" type="number" min="0" max={p.frei}
                                  aria-label={tt("defekt") + " " + p.name} value={w.defekt ?? ""} onChange={(e) => setzeRw(p.artikelId, "defekt", e.target.value)} />
                                  {p.einheiten.length > 0 && Number(w.defekt) > 0 && (
                                    <input className="inp sm w-kurz" placeholder={tt("Nr. defekt")} aria-label={tt("Nr. defekt") + " " + p.name}
                                      value={w.defektNr || ""} onChange={(e) => setzeRw(p.artikelId, "defektNr", e.target.value)} />)}</td>
                                <td className="r" data-l={tt("fehlt")}><input className="inp sm w-menge" type="number" min="0" max={p.frei}
                                  aria-label={tt("fehlt") + " " + p.name} value={w.fehlt ?? ""} onChange={(e) => setzeRw(p.artikelId, "fehlt", e.target.value)} /></td>
                              </>}
                            </tr>);
                        })}
                      </tbody></table>
                    </div>)}
                  {rueck && (
                    <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap" }}>
                      <div className="hint">{tt("Alles gilt als ok zurück. Tragen Sie nur ab, was defekt ist oder fehlt; was fehlt, bleibt offen. Eine Teilrückgabe lässt den Rest offen.")}</div>
                      <button className="btn-prim" data-anker="material-sammel-rueckgabe-buchen" disabled={busy} onClick={() => rueckgabeBuchen(g)}>
                        {tt("Zurückbuchen")}</button>
                      <button className="btn-ghost" onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
                    </div>)}
                  {ausg && ausgabeFormular(g.baustelle)}
                  {istAuf && g.zurueck.length > 0 && (
                    <div className="fns" style={{ marginTop: 6 }}>
                      ↩ {tt("Zurückgebucht")} ({g.zurueck.length}): {g.zurueck.slice(0, 8).map((z) =>
                        `${z.name} ${zahlDe(z.menge)}${z.einheitNr != null ? " #" + z.einheitNr : ""}${z.zustand === "defekt" ? " (" + tt("defekt") + ")" : ""}${z.ts ? " · " + berlinDatum(z.ts) : ""}`).join(" · ")}
                    </div>)}
                </div>);
            })}
          </div>}
      </div>
    </section>
  );
}

function zaehlerAlle(gruppen, feld) { return gruppen.reduce((s, g) => s + g[feld].length, 0); }
