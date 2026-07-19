// ============================================================
//  MaterialVerfolgung — suivi QR du matériel (Lager ↔ Baustelle).
//  Objectif : tout ce qui sort du Lager vers un chantier doit revenir. On voit
//  d'un coup ce qui est dehors, depuis quand, et ce qui est EN RETARD (chantier
//  terminé mais matériel non rendu). Scan (caméra native/BarcodeDetector/manuel)
//  → écran d'action. En lien étroit avec l'Einsattabelle (Baustellen du plan).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { clean } from "../../../lib/format.js";
import { QrCode, druckeQrEtiketten } from "../../../components/QrCode.jsx";
import { matDeepLink } from "../../../lib/qr.js";
import {
  offeneRueckgaben, verfolgungKennzahlen, artikelStand, matArtikelCode, matKategorieLabel,
} from "../logic.js";
import MaterialAktionSheet from "./MaterialAktionSheet.jsx";
import MaterialScan from "./MaterialScan.jsx";

const zeit = (iso) => { if (!iso) return "—"; const d = new Date(iso); return isNaN(d) ? "—" : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" }); };

function Kpi({ l, v, c }) {
  return (<div className="kpi"><div className="ka" style={{ background: c || C.ink }} />
    <div className="kpi-row"><div className="kv" style={{ color: c || C.ink }}>{v}</div></div>
    <div className="kl">{tt(l)}</div></div>);
}

export default function MaterialVerfolgung({ mat, weeks = [], wer, toast, openId, onOpenConsumed }) {
  const inventar = mat.inventar || [];
  const bewegungen = mat.bewegungen || [];
  const baustellen = useMemo(() => [...new Set((weeks || [])
    .flatMap((w) => (w.blocks || []).map((b) => (b.titles || []).find(Boolean) || "")).filter(Boolean))].sort(), [weeks]);

  const offen = useMemo(() => offeneRueckgaben(inventar, bewegungen, weeks), [inventar, bewegungen, weeks]);
  const kz = useMemo(() => verfolgungKennzahlen(inventar, bewegungen, weeks), [inventar, bewegungen, weeks]);

  const [aktiv, setAktiv] = useState(null);   // artikel ouvert (sheet)
  const [scan, setScan] = useState(false);
  const [suche, setSuche] = useState("");

  // Deep-link ?mat=<id> → ouvre directement l'écran d'action.
  useEffect(() => {
    if (!openId) return;
    const a = inventar.find((x) => x.id === openId);
    if (a) setAktiv(a);
    else if (inventar.length) toast && toast(tt("Artikel nicht gefunden (QR veraltet?)"), "warn");
    onOpenConsumed && onOpenConsumed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, inventar.length]);

  const q = clean(suche).toLowerCase();
  const liste = useMemo(() => inventar
    .map((a) => ({ a, st: artikelStand(a, bewegungen), code: matArtikelCode(a) }))
    .filter(({ a, code }) => !q || `${a.name} ${code} ${matKategorieLabel(a.kategorie)}`.toLowerCase().includes(q))
    .sort((x, y) => (y.st.draussen - x.st.draussen) || String(x.a.name).localeCompare(String(y.a.name))),
    [inventar, bewegungen, q]);

  const alleEtiketten = () => {
    if (!inventar.length) return;
    druckeQrEtiketten(inventar.map((a) => ({ value: matDeepLink(a.id), name: a.name, code: matArtikelCode(a), sub: matKategorieLabel(a.kategorie) })),
      { titel: "Material-Etiketten (Lager)" });
  };

  return (
    <div className="ln-mgmt">
      <div className="plan-toolbar no-print">
        <button className="btn-prim" onClick={() => setScan(true)}>📷 {tt("Scannen")}</button>
        <input className="inp search" placeholder={tt("Artikel / Code suchen …")} value={suche} onChange={(e) => setSuche(e.target.value)} />
        <button className="btn-ghost sm" onClick={alleEtiketten} disabled={!inventar.length}>🖨 {tt("Alle Etiketten drucken")}</button>
      </div>

      <div className="kpis">
        <Kpi l="Artikel draußen" v={kz.artikelDraussen} c={kz.artikelDraussen ? C.amber : C.green} />
        <Kpi l="Baustellen mit Material" v={kz.baustellenMitMaterial} c={C.blue} />
        <Kpi l="Menge draußen" v={kz.mengeDraussen} c={C.ink} />
        <Kpi l="Überfällig (Baustelle fertig)" v={kz.ueberfaellig} c={kz.ueberfaellig ? C.red : C.green} />
      </div>

      {/* Rückgaben offen */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">↩</span>
          <span className="sec-t">{tt("RÜCKGABEN OFFEN — was noch draußen ist")} ({offen.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Alles, was aus dem Lager auf eine Baustelle ging und noch nicht zurück ist. „Überfällig“ = der Einsatz auf dieser Baustelle ist laut Einsatzplanung vorbei — dringend zurückholen.")}</div>
          {!offen.length
            ? <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Alles zurück im Lager — nichts offen.")}</span></div>
            : <div className="kf-liste" style={{ marginTop: 10 }}>
                {offen.map((o) => {
                  const a = inventar.find((x) => x.id === o.artikelId);
                  return (
                    <div key={o.artikelId + "|" + o.baustelle} className={"kf-item " + (o.ueberfaellig ? "rot" : "orange")}>
                      <div className="kf-item-h">
                        <b className="kf-item-t">📦 {o.name}</b>
                        <span className="kf-chip grau">{o.code}</span>
                        <span className="grow" />
                        <span className="kf-chip blau">🚧 {o.baustelle}</span>
                        {o.ueberfaellig && <span className="kf-chip rot">⏰ {tt("überfällig")}</span>}
                      </div>
                      <div className="kf-item-z">
                        <span><b>{o.menge}</b> {tt("draußen")}</span>
                        <span>{tt("seit")} {zeit(o.seit)}{o.ende ? " · " + tt("Einsatz-Ende") + " " + zeit(o.ende) : ""}</span>
                      </div>
                      <div className="kf-lt-akt no-print">
                        {a && <button className="btn-ghost sm" onClick={() => setAktiv(a)}>↩ {tt("Zurücknehmen / Details")}</button>}
                      </div>
                    </div>
                  );
                })}
              </div>}
        </div>
      </section>

      {/* Artikel du Lager (QR + Aktion) */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📦</span>
          <span className="sec-t">{tt("ARTIKEL IM LAGER")} ({liste.length})</span></div>
        <div className="sec-b">
          {!liste.length
            ? <div className="hint">{tt("Noch keine Artikel im Bestand — im Tab „Bestand & Radar“ anlegen.")}</div>
            : <div className="mat-qr-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 10 }}>
                {liste.map(({ a, st, code }) => (
                  <div key={a.id} className="kf-item" style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <QrCode value={matDeepLink(a.id)} size={84} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <b style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</b>
                      <div className="fns">{code}</div>
                      <div className="fns"><b>{st.imLager}</b> {tt("im Lager")}{st.draussen ? ` · ${st.draussen} ${tt("draußen")}` : ""}</div>
                      <button className="btn-ghost sm" style={{ marginTop: 4 }} onClick={() => setAktiv(a)}>{tt("Ausgeben / Zurücknehmen")}</button>
                    </div>
                  </div>
                ))}
              </div>}
        </div>
      </section>

      {aktiv && (
        <MaterialAktionSheet artikel={aktiv} bewegungen={bewegungen} baustellen={baustellen}
          wer={wer} mat={mat} toast={toast} onClose={() => setAktiv(null)} />
      )}
      {scan && (
        <MaterialScan inventar={inventar} toast={toast}
          onErkannt={(id) => { setScan(false); const a = inventar.find((x) => x.id === id); if (a) setAktiv(a); }}
          onClose={() => setScan(false)} />
      )}
    </div>
  );
}
