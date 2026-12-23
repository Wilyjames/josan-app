// A1 (23.12.2026, relevé d'A2-TERRAIN) — « → Ersatz suchen » MÈNE À LA SCHICHT.
// La ligne nommait le geste sans y mener, et disparaissait après la confirmation, au moment où l'on cherche.
// Une ligne par Schicht encore tenue par la personne absente, à partir d'aujourd'hui ; un remplaçant inscrit la fait partir.
import { tt } from "../../../i18n.js";
import { clean, gleicherName } from "../../../lib/format.js";
import { DAYS_S, dayDate, isoDay, berlinDatum, heuteIso } from "../../../lib/dates.js";
import { geplanteSchicht } from "../../../lib/woche.js";

export function offeneErsatzSchichten({ antrag, einsaetze = [], wochen = [], heute = heuteIso() }) {
  const von = clean(antrag && antrag.von).slice(0, 10), bis = clean((antrag && (antrag.bis || antrag.von)) || "").slice(0, 10);
  if (!von || !bis || bis < heute) return [];
  return einsaetze.filter((e) => e && geplanteSchicht(e) && gleicherName(e.name, antrag.name))
    .map((e) => ({ datum: isoDay(dayDate(e.monday, e.tag)) || "", tag: e.tag, bi: e.block, weekTag: (wochen[e.wi] || {}).tag || null, baustelle: clean(e.baustelle), uhrzeit: clean(e.uhrzeit) }))
    .filter((s) => s.datum >= von && s.datum <= bis && s.datum >= heute && s.weekTag)
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.uhrzeit.localeCompare(b.uhrzeit));
}

export default function ErsatzSuchenLinks({ antrag, einsaetze, wochen, oeffneZiel, heute }) {
  if (typeof oeffneZiel !== "function") return null;
  const l = offeneErsatzSchichten({ antrag, einsaetze, wochen, heute });
  if (!l.length) return null;
  return (
    <div className="no-print" data-anker="antr.ersatz-suchen" style={{ marginTop: 4 }}>
      <div className="fns"><b>{tt("Ersatz suchen")}</b></div>
      {l.slice(0, 7).map((s) => (
        <div key={`${s.weekTag}_${s.bi}_${s.tag}_${s.uhrzeit}`}><button type="button" className="linkbtn" onClick={() => oeffneZiel({ view: "plan", weekTag: s.weekTag, bi: s.bi })}>
          → {tt(DAYS_S[s.tag])} {berlinDatum(s.datum)} · {s.baustelle || "—"}{s.uhrzeit ? ` · ${s.uhrzeit}` : ""}</button></div>))}
      {l.length > 7 && <div className="fns">+ {l.length - 7} {tt("weitere")}</div>}
    </div>);
}
