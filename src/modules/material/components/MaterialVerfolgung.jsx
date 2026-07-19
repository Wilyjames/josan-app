// ============================================================
//  MaterialVerfolgung — suivi QR professionnel (Lager ↔ Baustelle).
//  Sous-onglets (mobile-first) :
//    · Übersicht   — KPIs + Rückgaben offen (avec conversation au dernier
//                    détenteur en cas de non-retour) ;
//    · Vorschläge  — le radar propose, on accepte / refuse ;
//    · Journal     — historique de tous les mouvements (filtrable) ;
//    · Artikel     — grille QR, Ausgeben / Zurücknehmen, étiquettes.
//  Accès : Admin, Teamleiter, Chef, Einsatzplaner, Material-Manager.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { clean } from "../../../lib/format.js";
import ContactActions from "../../../components/ContactActions.jsx";
import { QrCode, druckeQrEtiketten } from "../../../components/QrCode.jsx";
import { matDeepLink } from "../../../lib/qr.js";
import {
  offeneRueckgaben, verfolgungKennzahlen, artikelStand, matArtikelCode, matKategorieLabel,
  matKategorieIcon, materialVorschlaege, letzterEmpfaenger,
} from "../logic.js";
import MaterialAktionSheet from "./MaterialAktionSheet.jsx";
import MaterialScan from "./MaterialScan.jsx";
import MaterialVorschlaege from "./MaterialVorschlaege.jsx";

const zeit = (iso) => { if (!iso) return "—"; const d = new Date(iso); return isNaN(d) ? "—" : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" }); };
const zeitLang = (iso) => { if (!iso) return "—"; const d = new Date(iso); return isNaN(d) ? "—" : d.toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); };

function Kpi({ l, v, c }) {
  return (<div className="kpi"><div className="ka" style={{ background: c || C.ink }} />
    <div className="kpi-row"><div className="kv" style={{ color: c || C.ink }}>{v}</div></div>
    <div className="kl">{tt(l)}</div></div>);
}

export default function MaterialVerfolgung({ mat, weeks = [], mitarbeiter = [], wer, toast, openId, onOpenConsumed }) {
  const inventar = mat.inventar || [];
  const bewegungen = mat.bewegungen || [];
  const baustellen = useMemo(() => [...new Set((weeks || [])
    .flatMap((w) => (w.blocks || []).map((b) => (b.titles || []).find(Boolean) || "")).filter(Boolean))].sort(), [weeks]);

  const offen = useMemo(() => offeneRueckgaben(inventar, bewegungen, weeks), [inventar, bewegungen, weeks]);
  const kz = useMemo(() => verfolgungKennzahlen(inventar, bewegungen, weeks), [inventar, bewegungen, weeks]);
  const vorschlaege = useMemo(() => materialVorschlaege(inventar, bewegungen, weeks, { entscheidungen: mat.vorschlagEntscheidungen }),
    [inventar, bewegungen, weeks, mat.vorschlagEntscheidungen]);

  const [tab, setTab] = useState("uebersicht");
  const [aktiv, setAktiv] = useState(null);
  const [scan, setScan] = useState(false);
  const [suche, setSuche] = useState("");

  useEffect(() => {
    if (!openId) return;
    const a = inventar.find((x) => x.id === openId);
    if (a) { setAktiv(a); setTab("artikel"); }
    else if (inventar.length) toast && toast(tt("Artikel nicht gefunden (QR veraltet?)"), "warn");
    onOpenConsumed && onOpenConsumed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, inventar.length]);

  const artById = useMemo(() => new Map(inventar.map((a) => [a.id, a])), [inventar]);
  const maByName = (name) => (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(name).toLowerCase()) || null;

  const q = clean(suche).toLowerCase();
  const liste = useMemo(() => inventar
    .map((a) => ({ a, st: artikelStand(a, bewegungen), code: matArtikelCode(a) }))
    .filter(({ a, code }) => !q || `${a.name} ${code} ${matKategorieLabel(a.kategorie)}`.toLowerCase().includes(q))
    .sort((x, y) => (y.st.draussen - x.st.draussen) || String(x.a.name).localeCompare(String(y.a.name))),
    [inventar, bewegungen, q]);

  const journal = useMemo(() => [...bewegungen].sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, 300), [bewegungen]);

  const alleEtiketten = () => {
    if (!inventar.length) return;
    druckeQrEtiketten(inventar.map((a) => ({ value: matDeepLink(a.id), name: a.name, code: matArtikelCode(a), sub: matKategorieLabel(a.kategorie), badge: matKategorieIcon(a.kategorie) })),
      { titel: "Material-Etiketten (Lager)" });
  };

  const TABS = [
    ["uebersicht", "📊 " + tt("Übersicht")],
    ["vorschlaege", "🤖 " + tt("Vorschläge") + (vorschlaege.length ? " (" + vorschlaege.length + ")" : "")],
    ["journal", "🕓 " + tt("Journal")],
    ["artikel", "📦 " + tt("Artikel")],
  ];

  return (
    <div className="ln-mgmt mat-verf">
      <div className="plan-toolbar no-print" style={{ flexWrap: "wrap", gap: 8 }}>
        <button className="btn-prim" onClick={() => setScan(true)}>📷 {tt("Scannen")}</button>
        <div className="seg2 wrap">{TABS.map(([k, l]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>))}</div>
      </div>

      {tab === "uebersicht" && <>
        <div className="kpis">
          <Kpi l="Artikel draußen" v={kz.artikelDraussen} c={kz.artikelDraussen ? C.amber : C.green} />
          <Kpi l="Baustellen mit Material" v={kz.baustellenMitMaterial} c={C.blue} />
          <Kpi l="Menge draußen" v={kz.mengeDraussen} c={C.ink} />
          <Kpi l="Überfällig" v={kz.ueberfaellig} c={kz.ueberfaellig ? C.red : C.green} />
        </div>
        {vorschlaege.length > 0 &&
          <div className="okrow" style={{ background: "#FFF6E9", color: "#8A4B00", cursor: "pointer" }} onClick={() => setTab("vorschlaege")}>
            🤖 <span>{vorschlaege.length} {tt("offene Vorschläge des Radars — ansehen")}</span></div>}

        <section className="sec">
          <div className="sec-h"><span className="sec-n">↩</span>
            <span className="sec-t">{tt("RÜCKGABEN OFFEN")} ({offen.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Aus dem Lager auf eine Baustelle ausgegeben und noch nicht zurück. „Überfällig“ = Einsatz laut Plan vorbei. Bei Nichtrückgabe direkt den letzten Träger anschreiben.")}</div>
            {!offen.length
              ? <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Alles zurück im Lager — nichts offen.")}</span></div>
              : <div className="kf-liste" style={{ marginTop: 10 }}>
                  {offen.map((o) => {
                    const a = artById.get(o.artikelId);
                    const empf = letzterEmpfaenger(bewegungen, o.artikelId, o.baustelle);
                    const ma = empf ? maByName(empf) : null;
                    return (
                      <div key={o.artikelId + "|" + o.baustelle} className={"kf-item " + (o.ueberfaellig ? "rot" : "orange")}>
                        <div className="kf-item-h">
                          <b className="kf-item-t">📦 {o.name}</b>
                          <span className="grow" />
                          <span className="kf-chip blau">🚧 {o.baustelle}</span>
                          {o.ueberfaellig && <span className="kf-chip rot">⏰ {tt("überfällig")}</span>}
                        </div>
                        <div className="kf-item-z" style={{ flexWrap: "wrap" }}>
                          <span><b>{o.menge}</b> {tt("draußen")} · {tt("seit")} {zeit(o.seit)}</span>
                          {empf && <span>👤 {tt("zuletzt bei")} <b>{empf}</b></span>}
                        </div>
                        <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
                          {a && <button className="btn-ghost sm" onClick={() => { setAktiv(a); }}>↩ {tt("Zurücknehmen / Details")}</button>}
                          {ma && (ma.tel || ma.email) &&
                            <ContactActions name={ma.name} tel={ma.tel} mail={ma.email} size="sm" showLabel={false}
                              waMsg={tt("Hallo") + " " + (ma.name || "").split(" ")[0] + ", bitte bring „" + o.name + "“ von der Baustelle „" + o.baustelle + "“ zurück ins Lager. Danke!"} />}
                        </div>
                      </div>
                    );
                  })}
                </div>}
          </div>
        </section>
      </>}

      {tab === "vorschlaege" &&
        <MaterialVorschlaege mat={mat} weeks={weeks} mitarbeiter={mitarbeiter} wer={wer} toast={toast} />}

      {tab === "journal" &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">🕓</span>
            <span className="sec-t">{tt("JOURNAL — MATERIALBEWEGUNGEN")} ({journal.length})</span></div>
          <div className="sec-b">
            {!journal.length
              ? <div className="hint">{tt("Noch keine Bewegungen erfasst.")}</div>
              : <div className="table-scroll"><table className="tbl">
                  <thead><tr><th>{tt("Wann")}</th><th>{tt("Aktion")}</th><th>{tt("Material")}</th>
                    <th className="r">{tt("Menge")}</th><th>{tt("Baustelle")}</th><th>{tt("Empfänger")}</th></tr></thead>
                  <tbody>{journal.map((b) => (
                    <tr key={b.id}>
                      <td className="fns" style={{ whiteSpace: "nowrap" }}>{zeitLang(b.ts)}</td>
                      <td>{b.typ === "rueckgabe" ? "↩ " + tt("Rückgabe") : "➡ " + tt("Ausgabe")}</td>
                      <td className="b">{(artById.get(b.artikelId) || {}).name || b.artikelId}</td>
                      <td className="r">{b.menge}</td>
                      <td className="fns">{b.baustelle || "—"}</td>
                      <td className="fns">{b.empfaenger || b.wer || "—"}</td>
                    </tr>))}</tbody>
                </table></div>}
          </div>
        </section>}

      {tab === "artikel" && <>
        <div className="plan-toolbar no-print">
          <input className="inp search" placeholder={tt("Artikel / Code suchen …")} value={suche} onChange={(e) => setSuche(e.target.value)} />
          <button className="btn-ghost sm" onClick={alleEtiketten} disabled={!inventar.length}>🖨 {tt("Alle Etiketten drucken")}</button>
        </div>
        <section className="sec">
          <div className="sec-h"><span className="sec-n">📦</span>
            <span className="sec-t">{tt("ARTIKEL IM LAGER")} ({liste.length})</span></div>
          <div className="sec-b">
            {!liste.length
              ? <div className="hint">{tt("Noch keine Artikel im Bestand — im Tab „Bestand & Radar“ anlegen.")}</div>
              : <div className="mat-qr-grid">
                  {liste.map(({ a, st, code }) => (
                    <div key={a.id} className="kf-item mat-qr-karte">
                      <QrCode value={matDeepLink(a.id)} size={96} badge={matKategorieIcon(a.kategorie)} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <b style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</b>
                        <div className="fns">{code} · {matKategorieLabel(a.kategorie)}</div>
                        <div className="fns"><b>{st.imLager}</b> {tt("im Lager")}{st.draussen ? ` · ${st.draussen} ${tt("draußen")}` : ""}</div>
                        <button className="btn-ghost sm" style={{ marginTop: 4 }} onClick={() => setAktiv(a)}>{tt("Ausgeben / Zurücknehmen")}</button>
                      </div>
                    </div>
                  ))}
                </div>}
          </div>
        </section>
      </>}

      {aktiv && (
        <MaterialAktionSheet artikel={aktiv} bewegungen={bewegungen} baustellen={baustellen} mitarbeiter={mitarbeiter}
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
