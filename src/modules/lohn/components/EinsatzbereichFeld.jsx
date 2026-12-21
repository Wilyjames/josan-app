// ============================================================
//  28.10.2026 · EXT-15 · UMSTELLEN BAUSTELLE ↔ BÜRO AUF DER MA-FICHE
//  (Entscheid 5) — und der Hinweis « als Büro-Personal führen? » (Entscheid 4).
//
//  Die Wahl allein schreibt NICHTS : sie öffnet die Frage mit dem Tag « ab »
//  (heute vorbelegt) ; erst « Umstellen » schreibt — Fiche + Verlauf
//  `einsatzbereich_geaendert`, abgewiesen, wenn ein geschlossener Lohnmonat
//  (Baustelle oder Büro) in die Wirkung fiele. Recht : `darfEinsatzbereich`
//  (mitarbeiter.write ∪ lohn.write, wie am Server).
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { einsatzbereich, EINSATZBEREICHE, EINSATZBEREICH_LABEL, bueroHinweisKandidaten } from "../../../lib/einsatzbereich.js";
import { darfEinsatzbereich, einsatzbereichSetzen, FICHE_RECHT_FEHLT } from "../bueroPersonal.js";

export default function EinsatzbereichFeld({ ma, sd, drole, mutiere, toast = null, className = "inp cell", nachher = null }) {   // R355 : `nachher(ziel)` nach erfolgreichem Umstellen (Büro-Personal schließt das Formular)
  const [ziel, setZiel] = useState(null);   // null = keine Frage offen
  const [ab, setAb] = useState(heuteIso());
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  const darf = darfEinsatzbereich(drole) && !!mutiere;
  const ist = einsatzbereich(ma);
  const umstellen = async () => {
    setLaeuft(true); setFehler("");
    try {
      const r = await einsatzbereichSetzen({ sd, maId: ma.id, ziel, ab, mutiere, drole });
      if (!r.ok) { setFehler(r.fehler || ""); return; }
      toast && toast(`✓ ${ma.name} · ${tt("Einsatzbereich")}: ${tt(EINSATZBEREICH_LABEL[ziel])}`);
      setZiel(null); if (nachher) nachher(ziel);
    } catch (e) { setFehler(klartextBreit(e && e.message ? e.message : String(e))); }
    finally { setLaeuft(false); }
  };
  return (
    <span data-anker="ma.einsatzbereich">
      <JosanWahl className={className} value={ziel || ist} disabled={!darf || laeuft}
        title={darf ? tt("Baustelle oder Büro — Büro-Personal erscheint in keinem Baustellen-Ablauf") : tt(FICHE_RECHT_FEHLT)}
        aria-label={tt("Einsatzbereich")}
        onChange={(e) => { setFehler(""); setZiel(e.target.value === ist ? null : e.target.value); setAb(heuteIso()); }}>
        {EINSATZBEREICHE.map((b) => <option key={b} value={b}>{tt(EINSATZBEREICH_LABEL[b])}</option>)}
      </JosanWahl>
      {ziel && <span className="no-print" style={{ display: "inline-flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <label className="fns">{tt("ab")} <DatumFeld className="inp" value={ab} onChange={(e) => setAb(e.target.value)} /></label>
        <button className="btn-prim sm" disabled={laeuft} onClick={umstellen}>{tt("Umstellen")}</button>
        <button className="btn-ghost sm" disabled={laeuft} onClick={() => { setZiel(null); setFehler(""); }}>{tt("Abbrechen")}</button>
      </span>}
      {fehler && <div className="hint" role="alert">{fehler}</div>}
    </span>
  );
}

/** Entscheid 4 : wer Büro-Stunden hat, aber als Baustelle geführt wird —
 *  ein Hinweis mit Knopf, KEINE automatische Umstellung. */
export function BueroHinweis({ sd, eintraege, drole, mutiere, toast = null }) {
  const [laeuft, setLaeuft] = useState("");
  const [fehler, setFehler] = useState("");
  const kandidaten = bueroHinweisKandidaten(sd, eintraege);
  if (!kandidaten.length) return null;
  const darf = darfEinsatzbereich(drole) && !!mutiere;
  const fuehren = async (m) => {
    setLaeuft(m.id); setFehler("");
    try {
      const r = await einsatzbereichSetzen({ sd, maId: m.id, ziel: "buero", ab: heuteIso(), mutiere, drole });
      if (!r.ok) { setFehler(r.fehler || ""); return; }
      toast && toast(`✓ ${m.name} · ${tt("als Büro-Personal geführt")}`);
    } catch (e) { setFehler(klartextBreit(e && e.message ? e.message : String(e))); }   // 11.11.2026 · revue lohn2 (P-2) : un rejet de la porte restait muet (try sans catch) — même forme que `umstellen` plus haut
    finally { setLaeuft(""); }
  };
  return (
    <div className="hint" role="note" data-anker="lohn.buero-hinweis">
      {tt("Diese Mitarbeiter haben Büro-Stunden, werden aber als Baustelle geführt — als Büro-Personal führen?")}
      {kandidaten.map((m) => <span key={m.id} style={{ marginLeft: 8 }}>
        <b>{m.name}</b>{" "}
        <button className="btn-ghost sm no-print" disabled={!darf || !!laeuft} title={darf ? undefined : tt(FICHE_RECHT_FEHLT)}
          onClick={() => fuehren(m)}>{laeuft === m.id ? "…" : tt("als Büro-Personal führen")}</button>
      </span>)}
      {fehler && <div role="alert">{fehler}</div>}
    </div>
  );
}
