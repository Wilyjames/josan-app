// ============================================================
//  17.11.2026 · HF21 — LE SUIVI DES LEISTUNGSNACHWEISE DU MITARBEITER, v2 (l'écran).
//  Pur affichage : toutes les données, tous les gestes et tous les droits viennent de SakraLnBereich (son hook,
//  hochladen, zuruecknehmen, oeffnen, le Zeitraum). Aucune écriture neuve. Monté sous ui:ma_ln_suivi_v2.
//   · en tête, un résumé compact : zu erledigen / in Prüfung / akzeptiert / nicht möglich ;
//   · d'abord ce qui demande un geste, avec le bouton de dépôt ; la période « von → bis » sur UNE ligne ;
//   · « Akzeptiert » en liste compacte ; « Nicht möglich » replié, une ligne par Schicht (« Di 06.10. · 22:00 – 05:00 ») ;
//   · la règle derrière « ⓘ » ; le Sakra-Kanal replié (le même fil vit aussi dans Team › Chats).
// ============================================================
import { tt } from "../../../i18n.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { LN_STATUS_META, sakraZeitraum } from "../logic.js";
import { suiviTeile, suiviWann, SUIVI_STIL } from "../sakraLnSuivi.js";

const LEISE = { color: "var(--tx-muted)", fontSize: "var(--fs-sm)" };
const REIHE = { display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "var(--sp-2)" };
const KACHEL = { display: "grid", gap: 2, alignContent: "start", padding: "var(--sp-2) var(--sp-1) var(--sp-2) var(--sp-2)", border: "var(--bd-soft)", borderRadius: "var(--r-md)", background: "var(--bg-card)", textAlign: "left" };
const worte = (e) => [e.funktion, e.kunde].filter(Boolean).join(" · ");

export default function SakraLnSuivi({ laedt = false, eintraege = [], nichtMoeglich = [], busy = "", nurLesen = false, zr = {}, setZr, zeitraumVon,
  hochladen, zuruecknehmen, oeffnen, onZurueck, regel = "", hinweis = "", leer = null, kanal = null, datei = null, vorschau = null }) {
  const T = suiviTeile(eintraege, nichtMoeglich);
  const sperre = nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined;
  const zeitraum = (e) => (
    <div className="no-print" data-anker="ln-suivi.zeitraum" style={{ display: "grid", gap: "var(--sp-1)" }}>
      <span style={LEISE}>{tt("Zeitraum des Nachweises")}</span>
      <div className="ln-suivi-zr">
        <DatumFeld className="inp mini ln-suivi-dat" readOnly={nurLesen} disabled={nurLesen} title={sperre} aria-label={tt("von")}
          value={(zr[e.key] && zr[e.key].von) || (zeitraumVon(e) || {}).von || ""}
          onChange={(ev) => setZr((s) => ({ ...s, [e.key]: sakraZeitraum(e, { ...(s[e.key] || {}), von: ev.target.value }) || {} }))} />
        <span aria-hidden="true">→</span>
        <DatumFeld className="inp mini ln-suivi-dat" readOnly={nurLesen} disabled={nurLesen} title={sperre} aria-label={tt("bis")}
          value={(zr[e.key] && zr[e.key].bis) || (zeitraumVon(e) || {}).bis || ""}
          onChange={(ev) => setZr((s) => ({ ...s, [e.key]: sakraZeitraum(e, { ...(s[e.key] || {}), bis: ev.target.value }) || {} }))} />
      </div>
    </div>);
  const dateien = (e) => (e.dateien || []).length > 0 && (
    <div style={REIHE}>{(e.dateien || []).map((d, i) => <button key={d.fileId || i} type="button" className="linkbtn" onClick={() => oeffnen(d)}>📎 {d.fname || `${tt("Nachweis")} ${i + 1}`}</button>)}</div>);
  const karte = (e) => { const meta = LN_STATUS_META[e.status] || LN_STATUS_META.angefordert, laeuft = busy === e.key; return (
    <div key={e.key} className={"kf-item " + meta.farbe} data-anker="ln-suivi.karte" data-status={e.status} style={{ display: "grid", gap: "var(--sp-2)" }}>
      <div style={{ ...REIHE, justifyContent: "space-between" }}><b className="ln-suivi-kurz">{e.baustelle || tt("Schicht")}</b><span className={"kf-chip " + meta.farbe}>{meta.ic} {tt(meta.label)}</span></div>
      <div style={LEISE}>{[suiviWann(e.dd, e.uhrzeit), worte(e)].filter(Boolean).join(" · ")}</div>
      {e.status === "abgelehnt" && <div className="kf-abl">✕ {tt("Abgelehnt")}{e.motiv ? `: ${e.motiv}` : ""}{e.note && <div style={{ fontWeight: 600, marginTop: 3 }}>„{e.note}“</div>}</div>}
      {dateien(e)}
      {["angefordert", "abgelehnt", "eingereicht"].includes(e.status) && zeitraum(e)}
      {e.gedecktVon && e.rec && e.rec.zeitraum && <div style={LEISE}>✓ {tt("Durch den Nachweis dieser Baustelle abgedeckt")} ({e.rec.zeitraum.von} → {e.rec.zeitraum.bis})</div>}
      {(e.status === "angefordert" || e.status === "abgelehnt") &&
        <button type="button" className="btn-prim no-print" data-anker="ln-suivi.hochladen" style={{ width: "100%" }} disabled={laeuft || nurLesen} title={sperre} onClick={() => hochladen(e)}>
          {laeuft ? tt("Wird hochgeladen …") : e.status === "abgelehnt" ? `🔄 ${tt("Korrigieren & neu hochladen")}` : `📤 ${tt("Leistungsnachweis hochladen")}`}</button>}
      {e.status === "eingereicht" && <div className="no-print" style={REIHE}><span className="kf-vh">⏳ {tt("Wird vom LN-Management geprüft")}</span>
        <button type="button" className="linkbtn" disabled={nurLesen} title={sperre} onClick={() => hochladen(e)}>{tt("neu hochladen")}</button>
        <button type="button" className="linkbtn warn" disabled={nurLesen} title={sperre} onClick={() => zuruecknehmen(e)}>{tt("entfernen")}</button></div>}
    </div>); };
  const kachel = (n, wort, anker, ton) => (
    <a href={"#" + anker} className="ln-suivi-kurz" style={{ ...KACHEL, textDecoration: "none", color: "inherit" }} data-anker={"ln-suivi.zahl." + anker}>
      <b style={{ fontSize: "var(--fs-xl)", lineHeight: 1.1, color: n > 0 && ton ? ton : undefined }}>{n}</b><span style={{ ...LEISE, fontSize: "var(--fs-xs)", lineHeight: 1.2, hyphens: "auto" }}>{tt(wort)}</span></a>);
  return (
    <div className="kf-bereich" data-anker="ln-suivi-v2">
      <style>{SUIVI_STIL}</style>
      <div className="kf-head no-print">{onZurueck && <button type="button" className="linkbtn" onClick={onZurueck}>‹ {tt("Zurück zu den Anträgen")}</button>}</div>
      <div style={{ ...REIHE, justifyContent: "space-between" }}><b style={{ fontSize: "var(--fs-lg)" }}>⭐ {tt("Leistungsnachweise")}</b>
        {(regel || hinweis) && <details data-anker="ln-suivi.regel" style={{ ...LEISE, maxWidth: "100%" }}><summary style={{ cursor: "pointer" }}>ⓘ {tt("Regeln")}</summary>
          {regel && <p style={{ margin: "var(--sp-2) 0 0" }} data-anker="ln-sakra.einheit">{tt(regel)}</p>}{hinweis && <p style={{ margin: "var(--sp-2) 0 0" }}>{hinweis}</p>}</details>}</div>
      <div data-anker="ln-suivi.zahlen" className="ln-suivi-zahlen">
        {kachel(T.zahlen.zuTun, "Zu erledigen", "ln-suivi-zutun", "var(--st-gefahr)")}{kachel(T.zahlen.inPruefung, "In Prüfung", "ln-suivi-pruefung")}
        {kachel(T.zahlen.erledigt, "Akzeptiert", "ln-suivi-erledigt")}{kachel(T.zahlen.nichtMoeglich, "Nicht möglich", "ln-suivi-nicht")}</div>
      {laedt && <div className="hint">{tt("Wird geladen …")}</div>}
      {!laedt && !eintraege.length && leer}
      {!laedt && eintraege.length > 0 && <section id="ln-suivi-zutun" className="kf-gruppe" data-anker="ln-suivi.zutun">
        <div className="kf-gruppe-h fns"><b>{tt("Zu erledigen")}</b> · {T.zahlen.zuTun}</div>
        {T.zuTun.length ? <div className="kf-liste">{T.zuTun.map(karte)}</div> : <div style={LEISE}>✓ {tt("Nichts zu erledigen — kein Leistungsnachweis wartet auf dich.")}</div>}</section>}
      {T.inPruefung.length > 0 && <section id="ln-suivi-pruefung" className="kf-gruppe" data-anker="ln-suivi.pruefung">
        <div className="kf-gruppe-h fns"><b>{tt("In Prüfung")}</b> · {T.zahlen.inPruefung}</div><div className="kf-liste">{T.inPruefung.map(karte)}</div></section>}
      {T.erledigt.length > 0 && <section id="ln-suivi-erledigt" className="kf-gruppe" data-anker="ln-suivi.erledigt">
        <div className="kf-gruppe-h fns"><b>{tt("Akzeptiert")}</b> · {T.zahlen.erledigt}</div>
        <div className="kf-item gruen" style={{ display: "grid", gap: "var(--sp-2)" }}>{T.erledigt.map((e) => { const meta = LN_STATUS_META[e.status] || LN_STATUS_META.akzeptiert; return (
          <div key={e.key} data-anker="ln-suivi.zeile" data-status={e.status} style={REIHE}><span aria-hidden="true">{meta.ic}</span><b className="ln-suivi-kurz">{e.baustelle || tt("Schicht")}</b>
            <span style={LEISE}>{suiviWann(e.dd, e.uhrzeit)}{e.status !== "akzeptiert" ? ` · ${tt(meta.label)}` : ""}</span>
            {(e.dateien || []).map((d, i) => <button key={d.fileId || i} type="button" className="linkbtn" onClick={() => oeffnen(d)}>📎 {d.fname || `${tt("Nachweis")} ${i + 1}`}</button>)}</div>); })}</div></section>}
      {!laedt && T.nichtMoeglich.length > 0 && <details id="ln-suivi-nicht" className="kf-gruppe" data-anker="ln-sakra.nicht-moeglich">
        <summary className="kf-gruppe-h fns" style={{ cursor: "pointer" }}><b>⛔ {tt("Nicht möglich")}</b> · {T.nichtMoeglich.length} {tt(T.nichtMoeglich.length === 1 ? "Schicht" : "Schichten")}</summary>
        <div className="kf-item grau" style={{ display: "grid", gap: "var(--sp-2)" }}>{T.nichtMoeglich.map((n) => (
          <div key={n.key} data-anker={"ln-sakra.nicht-moeglich." + n.grund} style={{ display: "grid", gap: 2 }}>
            <div style={REIHE}><b>{suiviWann(n.datum, n.uhrzeit)}</b><span className="ln-suivi-kurz">{n.baustelle || tt("Schicht")}</span></div>
            <div style={LEISE}>{tt(n.text)}</div></div>))}</div></details>}
      {datei}
      {kanal && <details className="kf-gruppe" data-anker="ln-suivi.kanal"><summary className="kf-gruppe-h fns" style={{ cursor: "pointer" }}><b>💬 {tt("Sakra-Kanal")}</b> · <span style={LEISE}>{tt("auch im Team unter Chats")}</span></summary>{kanal}</details>}
      {vorschau}
    </div>
  );
}
