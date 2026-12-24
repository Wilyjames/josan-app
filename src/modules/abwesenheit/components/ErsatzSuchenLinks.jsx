// A1 (23.12.2026, relevé d'A2-TERRAIN) — « → Ersatz suchen » MÈNE À LA SCHICHT.
// La ligne nommait le geste sans y mener, et disparaissait après la confirmation, au moment où l'on cherche.
// Une ligne par Schicht encore tenue par la personne absente, à partir d'aujourd'hui ; un remplaçant inscrit la fait partir.
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
import { DAYS_S, berlinDatum, heuteIso } from "../../../lib/dates.js";
import { ersatzDringend, ersatzObenAn, ersatzZiel, krankWartet, krankZuerstAn, offeneErsatzSchichten } from "../ersatzSchichten.js";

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

/** Z5 (23.12.2026) : ganz oben in « Anträge » — heute und morgen ohne Besetzung. Clé éteinte, rien à remplacer ou pas de plan : rien.
 *  A1 (24.12.2026, antraege:krank_zuerst_1224) : une Krankmeldung qui attend y est aussi, avec le chemin vers sa ligne ; une fois bestätigt, « Ersatz suchen » vient sous les yeux. */
const zurZeile = (id) => { const e = document.querySelector(`.antrag-row[data-id="${CSS.escape(String(id))}"]`); if (!e) return; e.scrollIntoView({ block: "center" }); const k = e.querySelector(".antrag-btns button") || e.querySelector("button"); if (k) k.focus({ preventScroll: true }); };
export function ErsatzOben({ antraege, einsaetze, wochen, oeffneZiel, heute = heuteIso() }) {
  const an = typeof oeffneZiel === "function" && ersatzObenAn(), mit = an && krankZuerstAn(), x = { antraege, einsaetze, wochen, heute };
  const l = an ? ersatzDringend(x) : [], offen = mit ? krankWartet(x) : [], box = useRef(null), vorher = useRef("");
  const ids = mit ? offen.map((s) => s.antrag.id).join("|") : "";
  useEffect(() => {
    const alt = vorher.current.split("|").filter(Boolean); vorher.current = ids;
    const neu = l.find((s) => alt.includes(String(s.antrag.id)) && !ids.split("|").includes(String(s.antrag.id))), e = neu && box.current && box.current.querySelector(`[data-ersatz-fuer="${CSS.escape(String(neu.antrag.id))}"]`);
    if (e) { box.current.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true }); }
  });
  if (!l.length && !offen.length) return null;
  const zeile = (s, knopf) => (
    <div key={`${s.antrag.id}_${s.weekTag}_${s.bi}_${s.tag}_${s.pi}`} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 6 }}>
      <span style={{ flex: "1 1 14rem" }}>{tt(s.datum === heute ? "heute" : "morgen")}{s.uhrzeit ? `, ${s.uhrzeit}` : ""} · {s.baustelle || "—"} · {s.antrag.name}</span>
      {knopf}
    </div>);
  return (
    <div ref={box} className="hint no-print" data-anker="antr.ersatz-oben" role="status" style={{ marginBottom: 12 }}>
      {offen.length ? <div data-anker="antr.krank-wartet" style={l.length ? { marginBottom: 12 } : undefined}>
        <b>{tt("Krank gemeldet, noch nicht bestätigt")}: {offen.length} {tt(offen.length === 1 ? "Schicht" : "Schichten")}</b>
        {offen.slice(0, 8).map((s) => zeile(s, <button type="button" className="btn-ghost sm" onClick={() => zurZeile(s.antrag.id)}>{tt("Zur Krankmeldung")}</button>))}
        {offen.length > 8 && <div className="fns">+ {offen.length - 8} {tt("weitere")}</div>}
      </div> : null}
      {l.length ? <b>{l.length === 1 ? tt("1 Schicht braucht Ersatz") : `${l.length} ${tt("Schichten brauchen Ersatz")}`}</b> : null}
      {l.slice(0, 8).map((s) => zeile(s, <button type="button" className="btn-ghost sm" data-ersatz-fuer={s.antrag.id} onClick={() => oeffneZiel(ersatzZiel(s.antrag, s))}>{tt("Ersatz suchen")}</button>))}
      {l.length > 8 && <div className="fns">+ {l.length - 8} {tt("weitere")}</div>}
    </div>);
}
