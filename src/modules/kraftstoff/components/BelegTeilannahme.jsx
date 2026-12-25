// ============================================================
//  M3 · 28.11.2026 — « Teilweise annehmen » : le bouton et le dialogue du Leitstand « Belege » pour un Tankbeleg à
//  plusieurs pièces (décision du coordinateur Q1). Le manager coche les pièces acceptées, saisit le montant accepté,
//  et refuse le reste avec un des 5 motifs et un commentaire. Clé read_from["kraftstoff:beleg_teilannahme_1128"]
//  (AUS : aucun bouton). Logique et porte : ../belegTeilannahme.js · protocole serveur 20261128400200.
// ============================================================
import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { useState } from "react"; import { kfWort } from "../kfWort.js";
import { tt } from "../../../i18n.js";   import "./belegWahl.css";   import "./belegKommentar.css";   // B1+B5 (M3 b15n) : les lignes de choix, bornées à .kf-wahl-liste
import { euro } from "../../../lib/format.js";
import { ABLEHNUNG_GRUENDE, darfAblehnen } from "../belegAblehnen.js";
import { belegTeilannahmeAn, teilannehmbar, teilannahmeFehler, dateienVon } from "../belegTeilannahme.js"; import { BLATT_FUSS } from "./blattFuss.js";

function FeldFehler({ x }) { return x ? <div className="hint rot" role="alert" data-fehler={x.feld}>{tt(x.text)}</div> : null; }

export function BelegTeilannahmeDialog({ a, beleg, onBestaetigen = async () => {}, onClose = () => {}, start = null }) {
  const [f, setF] = useState(() => ({ angenommen: (start && start.angenommen) || [], betrag: (start && start.betrag) || "",
    grund: (start && start.grund) || "", kommentar: (start && start.kommentar) || "" }));
  const [gezeigt, setGezeigt] = useState(!!(start && start.gezeigt));
  const [busy, setBusy] = useState(false);
  const fehler = teilannahmeFehler({ beleg, ...f });
  const fehlerVon = (feld) => (gezeigt ? fehler.find((x) => x.feld === feld) || null : null);
  const dateien = dateienVon(beleg);
  const umschalten = (d) => setF((x) => ({ ...x, angenommen: x.angenommen.includes(d) ? x.angenommen.filter((y) => y !== d) : [...x.angenommen, d] }));
  async function bestaetigen() {
    setGezeigt(true);
    if (fehler.length || busy) return;
    setBusy(true);
    try { await onBestaetigen({ angenommen: f.angenommen, betrag: f.betrag, grund: f.grund, kommentar: String(f.kommentar).trim() }); onClose(); }
    catch { /* le porteur a déjà dit le refus */ }
    finally { setBusy(false); }
  }
  return (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-labelledby="kbt-titel" data-anker="kraftstoff.beleg-teilannahme-dialog"
      onKeyDown={(e) => { if (e.key === "Escape" && !busy) onClose(); }}>
      <div className="modal">
        <div className="modal-h"><h3 id="kbt-titel" style={{ margin: 0 }}>{tt("Teilweise annehmen")}</h3></div>
        <div className="modal-b">
          <p className="fns" style={{ marginTop: 0 }}>
            <b>{(a && (a.name || a.maId)) || "—"}</b>
            {beleg && beleg.belegBetrag != null ? " · " + tt("Beleg") + " " + euro(beleg.belegBetrag) : ""}
            {" · "}{dateien.length} {tt("Dateien")}
          </p>
          <p className="hint">{tt("Die nicht angenommenen Dateien werden mit Grund abgelehnt und nie gelöscht. Der Rest bis zum freigegebenen Betrag bleibt beim Mitarbeiter offen: er wird benachrichtigt und kann ihn nachreichen.")}</p>
          <fieldset className="lbl kf-wahl-liste" data-feld="angenommen" style={{ border: 0, padding: 0, margin: "8px 0" }}>
            <legend style={{ fontWeight: 600 }}>{tt("Angenommene Dateien")} *</legend>
            {dateien.map((d, i) => (
              <label key={d} className="dup-tag-wahl kf-wahl">
                <input type="checkbox" value={d} checked={f.angenommen.includes(d)} onChange={() => umschalten(d)} /> {tt("Datei")} {i + 1}</label>))}
          </fieldset>
          <FeldFehler x={fehlerVon("angenommen")} />
          <label className="lbl" htmlFor="kbt-betrag">{tt("Angenommener Betrag €")} *</label>
          <input id="kbt-betrag" className="inp" inputMode="decimal" value={f.betrag} data-feld="betrag" aria-required="true"
            onChange={(e) => setF((x) => ({ ...x, betrag: e.target.value }))} />
          <FeldFehler x={fehlerVon("betrag")} />
          <fieldset className="lbl kf-wahl-liste" data-feld="grund" style={{ border: 0, padding: 0, margin: "8px 0" }}>
            <legend style={{ fontWeight: 600 }}>{tt("Grund für den abgelehnten Teil")} *</legend>
            {ABLEHNUNG_GRUENDE.map((g) => (
              <label key={g} className="dup-tag-wahl kf-wahl">
                <input type="radio" name="kbt-grund" value={g} checked={f.grund === g} onChange={() => setF((x) => ({ ...x, grund: g }))} /> {tt(g)}</label>))}
          </fieldset>
          <FeldFehler x={fehlerVon("grund")} />
          <label className="lbl" htmlFor="kbt-kommentar">{tt("Kommentar")} <span className="hint kf-lbl-zusatz">({tt("freiwillig")})</span></label>
          <textarea id="kbt-kommentar" className="inp ta" rows={3} value={f.kommentar} data-feld="kommentar"
            onChange={(e) => setF((x) => ({ ...x, kommentar: e.target.value }))} style={{ width: "100%", boxSizing: "border-box" }} />
          {a && beleg && String(f.betrag).trim() ? <FolgenTor geste="haus" folge={folgeFuer("kf_beleg_teil", { a: { ...a, beleg }, betrag: f.betrag })} /> : null}
          <div className="btn-row" style={BLATT_FUSS}>
            <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
            <button type="button" className="btn-prim" onClick={bestaetigen} disabled={busy} data-knopf="teilannahme" data-anker="kraftstoff.beleg-teilannahme-bestaetigen">
              {busy ? tt("Wird gespeichert …") : "◐ " + tt("Teilweise annehmen")}</button>
          </div>
        </div>
      </div>
    </div>);
}

/** Le bouton, dans la Prüfung du Leitstand. Rien sous AUS, sans droit (`darfAblehnen`), ou pour un Beleg à une seule pièce. */
export function BelegTeilannahmeKnopf({ a, drole = null, schreibRechte = null, gesperrt = false, belegTeilAnnehmen, toast = () => {} }) {
  const [offen, setOffen] = useState(false);
  const b = a && a.beleg;
  if (!belegTeilannahmeAn() || !darfAblehnen(drole, schreibRechte) || !teilannehmbar(b) || typeof belegTeilAnnehmen !== "function") return null;
  const bestaetigen = async (x) => {
    try {
      const r = await belegTeilAnnehmen({ belegId: b.id, ...x });
      toast(kfWort("◐ " + tt("Teilweise angenommen — Mitarbeiter benachrichtigt") + (r && r.rest ? ` · ${tt("noch offen")} ${euro(r.rest)}` : "")));
    } catch (e) { toast(tt((e && e.message) || "Nicht gespeichert"), "err"); throw e; }
  };
  return (<>
    <button type="button" className="btn-ghost sm" data-anker="kraftstoff.beleg-teilannahme" data-id={b.id} disabled={gesperrt}
      title={gesperrt ? tt("Vor der Entscheidung den Beleg öffnen") : tt("Einen Teil der Dateien annehmen, den Rest mit Grund ablehnen")}
      onClick={() => setOffen(true)}>◐ {tt("Teilweise annehmen")}</button>
    {offen && <BelegTeilannahmeDialog a={a} beleg={b} onBestaetigen={bestaetigen} onClose={() => setOffen(false)} />}
  </>);
}
