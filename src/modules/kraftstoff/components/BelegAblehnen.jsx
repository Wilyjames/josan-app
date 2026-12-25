// ============================================================
//  M3 · 28.11.2026 — « Beleg ablehnen » : le bouton et le dialogue du Leitstand « Belege », la trace
//  du refus (Leitstand et Mitarbeiter). Clé read_from["kraftstoff:beleg_ablehnen"] (AUS : aucun bouton ;
//  une trace n'existe que si un refus a eu lieu). Logique pure et porte : ../belegAblehnen.js.
//  Protocole serveur : 20261128180000.
// ============================================================
import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { useEffect, useRef, useState } from "react"; import { kfWort } from "../kfWort.js";
import { tt } from "../../../i18n.js";   import "./belegWahl.css";   import "./belegKommentar.css";   // B1+B5 (M3 b15n) : les lignes de choix, bornées à .kf-wahl-liste
import { euro, tsLabel } from "../../../lib/format.js";
import { ABLEHNUNG_GRUENDE, darfAblehnen, ablehnbar, ablehnungFehler, belegAblehnenAn, letzteAblehnung, verbuchtVon } from "../belegAblehnen.js"; import { BLATT_FUSS } from "./blattFuss.js";

function FeldFehler({ x }) { return x ? <div className="hint rot" role="alert" data-fehler={x.feld}>{tt(x.text)}</div> : null; }

/** Le dialogue « Beleg ablehnen ». `onBestaetigen({ grund, kommentar })` rend une promesse. */
export function BelegAblehnenDialog({ a, beleg, onBestaetigen = async () => {}, onClose = () => {}, start = null }) {
  const [f, setF] = useState(() => ({ grund: (start && start.grund) || "", kommentar: (start && start.kommentar) || "" }));
  const [gezeigt, setGezeigt] = useState(!!(start && start.gezeigt));
  const [busy, setBusy] = useState(false);
  const erstes = useRef(null);
  useEffect(() => { try { erstes.current && erstes.current.focus(); } catch { /* sans DOM */ } }, []);
  const fehler = ablehnungFehler(f);
  const fehlerVon = (feld) => (gezeigt ? fehler.find((x) => x.feld === feld) || null : null);
  const dateien = beleg ? (beleg.dateien && beleg.dateien.length ? beleg.dateien : [beleg.dateiId].filter(Boolean)) : [];
  const verbucht = verbuchtVon(beleg);

  async function bestaetigen() {
    setGezeigt(true);
    if (fehler.length || busy) return;
    setBusy(true);
    try { await onBestaetigen({ grund: f.grund, kommentar: String(f.kommentar).trim() }); onClose(); }
    catch { /* le porteur a déjà dit le refus */ }
    finally { setBusy(false); }
  }

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-labelledby="kba-titel" data-anker="kraftstoff.beleg-ablehnen-dialog"
      onKeyDown={(e) => { if (e.key === "Escape" && !busy) onClose(); }}>
      <div className="modal">
        <div className="modal-h"><h3 id="kba-titel" style={{ margin: 0 }}>{tt("Beleg ablehnen")}</h3></div>
        <div className="modal-b">
          <p className="fns" style={{ marginTop: 0 }}>
            <b>{(a && (a.name || a.maId)) || "—"}</b>
            {beleg && beleg.belegBetrag != null ? " · " + tt("Beleg") + " " + euro(beleg.belegBetrag) : ""}
            {a && a.transaktion ? " · " + tt("Gesendet") + " " + euro(a.transaktion.betrag) : ""}
            {" · "}{dateien.length} {tt(dateien.length === 1 ? "Datei" : "Dateien")}
          </p>
          <p className="hint">{tt("Der Beleg wird nicht gelöscht — Datei und Protokoll bleiben erhalten. Die Transaktion steht danach wieder auf „Beleg fehlt“; der Mitarbeiter wird benachrichtigt und lädt einen neuen Beleg hoch.")}</p>
          {verbucht < 0 && <p className="hint" data-anker="kraftstoff.beleg-ablehnen-konto">
            {tt("Die beim Einreichen gebuchte Differenz wird zurückgebucht")}: <b>{euro(-verbucht)}</b></p>}
          <fieldset className="lbl kf-wahl-liste" data-feld="grund" style={{ border: 0, padding: 0, margin: "8px 0" }}>
            <legend style={{ fontWeight: 600 }}>{tt("Grund")} *</legend>
            {ABLEHNUNG_GRUENDE.map((g, i) => (
              <label key={g} className="dup-tag-wahl kf-wahl">
                <input ref={i === 0 ? erstes : undefined} type="radio" name="kba-grund" value={g} checked={f.grund === g}
                  onChange={() => setF((x) => ({ ...x, grund: g }))} /> {tt(g)}</label>))}
          </fieldset>
          <FeldFehler x={fehlerVon("grund")} />
          <label className="lbl" htmlFor="kba-kommentar">{tt("Kommentar")} <span className="hint kf-lbl-zusatz">({tt("freiwillig")})</span></label>
          <textarea id="kba-kommentar" className="inp ta" rows={3} value={f.kommentar} data-feld="kommentar"
            placeholder={tt("z. B. Betrag auf dem Foto nicht lesbar — bitte neu fotografieren")}
            onChange={(e) => setF((x) => ({ ...x, kommentar: e.target.value }))} style={{ width: "100%", boxSizing: "border-box" }} />
          {a && beleg ? <FolgenTor geste="haus" folge={folgeFuer("kf_beleg_nein", { a: { ...a, beleg } })} /> : null}
          <div className="btn-row" style={BLATT_FUSS}>
            <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
            <button type="button" className="btn-prim" onClick={bestaetigen} disabled={busy} data-knopf="ablehnen" data-anker="kraftstoff.beleg-ablehnen-bestaetigen">
              {busy ? tt("Wird gespeichert …") : "✗ " + tt("Beleg ablehnen")}</button>
          </div>
        </div>
      </div>
    </div>);
}

/** Le bouton, dans la Prüfung du Leitstand. Rien sous AUS, sans droit (`darfAblehnen`), ou pour un Beleg qui n'est plus « eingereicht ». */
export function BelegAblehnenKnopf({ a, drole = null, schreibRechte = null, gesperrt = false, belegAblehnen, toast = () => {} }) {
  const [offen, setOffen] = useState(false);
  const b = a && a.beleg;
  if (!belegAblehnenAn() || !darfAblehnen(drole, schreibRechte) || !ablehnbar(b) || typeof belegAblehnen !== "function") return null;
  const bestaetigen = async ({ grund, kommentar }) => {
    try {
      const r = await belegAblehnen({ belegId: b.id, grund, kommentar });
      toast(kfWort("✗ " + tt("Tankbeleg abgelehnt — Transaktion wieder „Beleg fehlt“, Mitarbeiter benachrichtigt")
        + (r && r.korrektur ? ` · ${tt("Konto")} +${euro(r.korrektur)}` : "")));
    } catch (e) { toast(tt((e && e.message) || "Nicht gespeichert"), "err"); throw e; }
  };
  return (<>
    <button type="button" className="btn-ghost sm" data-anker="kraftstoff.beleg-ablehnen" data-id={b.id} disabled={gesperrt}
      title={gesperrt ? tt("Vor der Entscheidung den Beleg öffnen") : tt("Mit Grund ablehnen — der Mitarbeiter lädt einen neuen Beleg hoch")}
      onClick={() => setOffen(true)}>✗ {tt("Beleg ablehnen")}</button>
    {offen && <BelegAblehnenDialog a={a} beleg={b} onBestaetigen={bestaetigen} onClose={() => setOffen(false)} />}
  </>);
}

/** « abgelehnt: <Grund> » — sur la case redevenue « fehlt ». `kommentar` : le commentaire libre (écran du MA, Leitstand). */
export function AblehnungHinweis({ beleg, kommentar = true }) {
  const l = beleg && beleg.status === "fehlt" ? letzteAblehnung(beleg) : null;
  if (!l) return null;
  return (
    <div className="kf-abl" role="note" data-anker="kraftstoff.beleg-abgelehnt" data-grund={l.grund}>
      ✕ {tt("Beleg abgelehnt")}: <b>{tt(l.grund)}</b>
      {kommentar && l.kommentar ? <> — „{l.kommentar}“</> : null}
      {l.am ? <span className="fns"> · {tsLabel(l.am)}</span> : null}
      <div className="hint" style={{ margin: "2px 0 0" }}>{tt("Bitte neuen Beleg hochladen.")}</div>
    </div>);
}

/** Le Verlauf des refus, sous la carte du Leitstand (tant qu'il y en a). */
export function AblehnungVerlauf({ beleg }) {
  const l = beleg && Array.isArray(beleg.ablehnungen) ? beleg.ablehnungen : [];
  if (!l.length) return null;
  return l.map((x) => (
    <div key={x.protokollId} className="hint" data-anker="kraftstoff.beleg-ablehnung-verlauf">
      ✕ {tt(x.teilannahme ? "Teilweise angenommen — ein Teil abgelehnt" : "Beleg abgelehnt")}: {tt(x.grund)}{x.belegBetrag != null ? ` · ${euro(x.belegBetrag)}` : ""}{x.teilannahme && x.betragAngenommen != null ? ` → ${euro(x.betragAngenommen)}` : ""}
      {" — "}{x.kommentar}{x.von ? " · " + x.von : ""}{x.kontoKorrektur ? ` · ${tt("Konto")} +${euro(x.kontoKorrektur)}` : ""}
      {" "}<span className="fns">{tsLabel(x.am)}</span>
    </div>));
}
