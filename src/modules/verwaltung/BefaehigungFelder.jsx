// ============================================================
//  27.10.2026 · DOKUMENTE & BEFÄHIGUNGEN (décision du Inhaber) — le permis et
//  les Nachweise se tiennent dans la Verwaltung. Fichier à part :
//  VerwaltungBereich.jsx est cité par numéro de ligne.
// ============================================================
import { useState } from "react";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";
import { tt } from "../../i18n.js"; import { berlinDatum } from "../../lib/dates.js";
import { nachweisUebernehmen } from "./nachweisUebernahme.js"; import { nachweisZurAnfrageAn } from "./nachweisZurAnfrage1226.js"; import { useSchreibWache } from "./components/schreibWache.js"; import { queryClient } from "../../data/queryClient.js";

/** Les champs propres du permis, dans le formulaire d'une pièce de type Führerschein. */
export function FuehrerscheinFelder({ form, setForm }) {
  const f = form.fuehrerschein || {};
  const setze = (patch) => setForm({ ...form, fuehrerschein: { ...f, ...patch } });
  return (
    <>
      <label className="lbl">{tt("Führerscheinnummer")} *
        <input className="inp" value={f.nummer || ""} onChange={(e) => setze({ nummer: e.target.value })} /></label>
      <label className="lbl">{tt("Klasse")}
        <JosanWahl className="inp" value={f.klasse || "B"} onChange={(e) => setze({ klasse: e.target.value })}>
          {["B", "BE", "C1", "C1E", "C", "CE"].map((k) => <option key={k} value={k}>{k}</option>)}
        </JosanWahl></label>
      <label className="lbl chk">
        <input type="checkbox" checked={!!f.privatAuto} onChange={(e) => setze({ privatAuto: e.target.checked })} />
        {tt("Fährt mit eigenem Auto")}</label>
    </>
  );
}

/** Ce que le Mitarbeiter a déposé lui-même (son profil) et qui n'est pas encore
 *  au lieu : la Verwaltung le reprend d'un geste, la pièce entre « noch nicht
 *  kontrolliert ». Jusque-là, l'entrée compte comme hier dans les alertes. */
/** Oben auf der Seite, für alle Personen (ma:nachweis_zur_anfrage_1226) : was hochgeladen ist und wartet. Nur wer übernehmen darf, und nur mit Datei oder zu einer Anfrage. */
export function EingereichteNachweiseAlle({ qualis, mitarbeiter, toast }) {
  const zu = useSchreibWache("verwaltung", "dokumentSpeichern"), namen = new Map((mitarbeiter || []).map((m) => [m.id, m.name]));
  if (!nachweisZurAnfrageAn() || zu) return null;
  return <EingereichteNachweise qualis={(Array.isArray(qualis) ? qualis : []).filter((q) => q && (q.fileId || q.typId) && namen.has(q.maId))} maId={null} namen={namen} toast={toast} />;
}
export function EingereichteNachweise({ qualis, maId, toast, gesperrt = false, namen = null }) {
  const [busy, setBusy] = useState(null);
  const offen = (Array.isArray(qualis) ? qualis : [])
    .filter((q) => q && (namen || q.maId === maId) && !q.ausDokument && !q.deletedAt);
  if (!offen.length) return null;
  const uebernehmen = async (q) => {
    setBusy(q.id);
    try { await nachweisUebernehmen(q); queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); toast(tt("Nachweis übernommen — bitte kontrollieren")); }
    catch (e) { toast(e.message, "err"); }
    finally { setBusy(null); }
  };
  return (
    <div className="kf-item amber" data-anker="verwaltung.nachweise-eingereicht" style={{ marginBottom: 10 }}>
      <div className="kf-item-h"><b className="kf-item-t">📥 {tt("Eingereichte Nachweise")} ({offen.length})</b></div>
      {offen.map((q) => (
        <div key={q.id} className="kf-item-z">
          <span>{namen ? `${namen.get(q.maId)}: ` : ""}{q.name}</span><span>📅 {q.ablauf ? (berlinDatum(q.ablauf) === "—" ? q.ablauf : berlinDatum(q.ablauf)) : tt("ohne Ablauf")}</span>
          {!gesperrt && <button className="linkbtn no-print" disabled={busy === q.id} onClick={() => uebernehmen(q)}>{tt("übernehmen")}</button>}
        </div>
      ))}
    </div>
  );
}
