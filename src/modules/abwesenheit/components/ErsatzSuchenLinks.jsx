// A1 (23.12.2026, relevé d'A2-TERRAIN) — « → Ersatz suchen » MÈNE À LA SCHICHT.
// La ligne nommait le geste sans y mener, et disparaissait après la confirmation, au moment où l'on cherche.
// Une ligne par Schicht encore tenue par la personne absente, à partir d'aujourd'hui ; un remplaçant inscrit la fait partir.
import { tt } from "../../../i18n.js";
import { DAYS_S, berlinDatum, heuteIso } from "../../../lib/dates.js";
import { ersatzDringend, ersatzObenAn, ersatzZiel, offeneErsatzSchichten } from "../ersatzSchichten.js";

export default function ErsatzSuchenLinks({ antrag, einsaetze, wochen, oeffneZiel, heute }) {
  if (typeof oeffneZiel !== "function") return null;
  const l = offeneErsatzSchichten({ antrag, einsaetze, wochen, heute });
  if (!l.length) return null;
  return (
    <div className="no-print" data-anker="antr.ersatz-suchen" style={{ marginTop: 4 }}>
      <div className="fns"><b>{tt("Ersatz suchen")}</b></div>
      {l.slice(0, 7).map((s) => (
        <div key={`${s.weekTag}_${s.bi}_${s.tag}_${s.uhrzeit}`}><button type="button" className="linkbtn" onClick={() => oeffneZiel(ersatzZiel(antrag, s))}>
          → {tt(DAYS_S[s.tag])} {berlinDatum(s.datum)} · {s.baustelle || "—"}{s.uhrzeit ? ` · ${s.uhrzeit}` : ""}</button></div>))}
      {l.length > 7 && <div className="fns">+ {l.length - 7} {tt("weitere")}</div>}
    </div>);
}

/** Z5 (23.12.2026) : ganz oben in « Anträge » — heute und morgen ohne Besetzung. Clé éteinte, rien à remplacer ou pas de plan : rien. */
export function ErsatzOben({ antraege, einsaetze, wochen, oeffneZiel, heute = heuteIso() }) {
  if (typeof oeffneZiel !== "function" || !ersatzObenAn()) return null;
  const l = ersatzDringend({ antraege, einsaetze, wochen, heute });
  if (!l.length) return null;
  return (
    <div className="hint no-print" data-anker="antr.ersatz-oben" role="status" style={{ marginBottom: 12 }}>
      <b>{l.length === 1 ? tt("1 Schicht braucht Ersatz") : `${l.length} ${tt("Schichten brauchen Ersatz")}`}</b>
      {l.slice(0, 8).map((s) => (
        <div key={`${s.antrag.id}_${s.weekTag}_${s.bi}_${s.tag}_${s.pi}`} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 6 }}>
          <span style={{ flex: "1 1 14rem" }}>{tt(s.datum === heute ? "heute" : "morgen")}{s.uhrzeit ? `, ${s.uhrzeit}` : ""} · {s.baustelle || "—"} · {s.antrag.name}</span>
          <button type="button" className="btn-ghost sm" onClick={() => oeffneZiel(ersatzZiel(s.antrag, s))}>{tt("Ersatz suchen")}</button>
        </div>))}
      {l.length > 8 && <div className="fns">+ {l.length - 8} {tt("weitere")}</div>}
    </div>);
}
