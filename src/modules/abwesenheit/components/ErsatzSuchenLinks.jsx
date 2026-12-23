// A1 (23.12.2026, relevé d'A2-TERRAIN) — « → Ersatz suchen » MÈNE À LA SCHICHT.
// La ligne nommait le geste sans y mener, et disparaissait après la confirmation, au moment où l'on cherche.
// Une ligne par Schicht encore tenue par la personne absente, à partir d'aujourd'hui ; un remplaçant inscrit la fait partir.
import { tt } from "../../../i18n.js";
import { DAYS_S, berlinDatum } from "../../../lib/dates.js";
import { offeneErsatzSchichten } from "../ersatzSchichten.js";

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
