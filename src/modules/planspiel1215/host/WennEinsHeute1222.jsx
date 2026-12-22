// ============================================================
//  PLANSPIEL · WENN-EINS P6 (compte 2, 22.12.2026) — « 05:40 bis 05:52 » sur une vraie Schicht de la semaine lue (wennEinsHeute1222.js).
//  Clé commune planspiel:plan_konzept_1222, chargé par import() clé AN seulement, monté par WennEins1222.jsx quand aucun événement
//  n'est choisi. Rien n'est écrit : « Damit weiterrechnen » pose la personne comme événement, et le chemin unique (Möglichkeiten,
//  Übernehmen) prend la suite.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { heuteSpielen, quellenLesen, schichtenWahl, vorschlag, mitGesamt } from "./wennEinsHeute1222.js"; import { durchspielenAsync, ereignis } from "./wennEinsModell1222.js";

const CSS = `
.we.we .wt{display:grid;gap:.625rem;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche-hoch)}
.we.we .wt-uhr{font-size:1.25rem;font-weight:750;line-height:1.2;font-variant-numeric:tabular-nums;color:var(--tinte)}
.we.we .wt b{font-size:.875rem;overflow-wrap:anywhere}.we.we .wt dl{display:grid;gap:.375rem;margin:.375rem 0 0}
.we.we .wt dl div{display:grid;grid-template-columns:8.5rem minmax(0,1fr);gap:.5rem;font-size:.8125rem;line-height:1.4}
.we.we .wt dt{font-weight:700}.we.we .wt dd{margin:0;overflow-wrap:anywhere}
.we.we .wt-fuss .we-k{flex:1;text-align:center}
`;
const MEHR = 4;

export function WennEinsHeute({ b, jetzt, ln = () => null, lesen = quellenLesen, rechnen = null, schicht: gewuenscht = null, markieren = () => {}, weiter }) {
  const S = useMemo(() => schichtenWahl(b), [b]);
  const da = gewuenscht ? S.find((x) => x.id === gewuenscht) : null;   // P9 : ouvert depuis cette Schicht
  const [wahl, setWahl0] = useState(da ? { schichtId: da.id, personId: da.team[0].id } : null), [alle, setAlle] = useState(false), [lauf, setLauf] = useState(null), [i, setI] = useState(-1), [laeuft, setLaeuft] = useState(false);
  const v = wahl && S.some((s) => s.id === wahl.schichtId && s.team.some((p) => p.id === wahl.personId)) ? wahl : vorschlag(S), gilt = lauf && lauf.b === b ? lauf.x : null;
  const s = gilt && gilt.schritte && i >= 0 ? gilt.schritte[i] : null, schicht = v ? S.find((x) => x.id === v.schichtId) : null;
  const setWahl = (w) => { setWahl0(w); setLauf(null); setI(-1); };
  useEffect(() => { if (lauf) markieren(s ? s.marken : null); }, [s]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { markieren(null); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!v) return <div className="wt" data-wt="leer"><style>{CSS}</style><b>05:40 bis 05:52 mit deinem Plan</b><p>In dieser Woche kommt keine besetzte Schicht mehr.</p></div>;
  const start = async () => {
    setLaeuft(true);
    let x; try { const Q = await lesen({ ln }); x = heuteSpielen(b, v, Q, { jetzt }); if (rechnen && x.wege && x.wege.length) x = mitGesamt(x, await durchspielenAsync(b, [ereignis("person", v.personId, { tag: schicht.tag })], rechnen, { setzen: [x.wege[0]] }), v.schichtId); } catch { x = { fehler: "Dieser Ablauf konnte nicht gerechnet werden." }; }
    setLauf({ b, x }); setI(0); setLaeuft(false);
  };
  const sicht = alle ? S : [...new Set([schicht, ...S.slice(0, MEHR)])].sort((a, c) => a.von - c.von), letzter = gilt && gilt.schritte ? i === gilt.schritte.length - 1 : false;
  return (
    <div className="wt" data-wt={s ? i + 1 : 0}>
      <style>{CSS}</style>
      <small>Dein Plan, Stand jetzt · Die Uhrzeiten zeigen den Ablauf</small>
      {!s ? <>
        <b>05:40: jemand meldet sich krank. Was ist um 05:52?</b>
        <div className="we-gruppe" role="group" aria-label="Schicht"><p>Welche Schicht?</p>
          <div className="we-liste">{sicht.map((x) => <button key={x.id} type="button" className="we-z" data-wt-schicht="" aria-pressed={x.id === v.schichtId} onClick={() => setWahl({ schichtId: x.id, personId: x.team[0].id })}><span>{x.wo}</span><em>{x.wann}</em></button>)}</div>
          {S.length > sicht.length ? <button type="button" className="we-leise" onClick={() => setAlle(true)}>{`Alle ${S.length} Schichten zeigen`}</button> : null}</div>
        <div className="we-gruppe" role="group" aria-label="Person"><p>Wer meldet sich krank?</p><div className="we-reihe">{schicht.team.map((p) => <button key={p.id} type="button" className="we-k" data-wt-person="" aria-pressed={p.id === v.personId} onClick={() => setWahl({ schichtId: schicht.id, personId: p.id })}>{p.name}</button>)}</div></div>
        {gilt && gilt.fehler ? <p role="status" data-wt-fehler="">{gilt.fehler}</p> : null}
        <button type="button" className="we-haupt" data-wt-start="" disabled={laeuft} onClick={start}>{laeuft ? "Wird gerechnet …" : "Durchspielen"}</button></>
        : <>
          <div role="status"><div className="wt-uhr">{s.uhr}</div><b>{s.titel}</b><p>{s.text}</p>
            {s.folgen ? <dl data-wt-folgen="">{s.folgen.map((f) => <div key={f.was}><dt>{f.was}</dt><dd>{f.text}</dd></div>)}</dl> : null}
            {s.zeilen.map((z) => <p key={z} className="we-grund">{z}</p>)}</div>
          <div className="we-reihe wt-fuss"><button type="button" className="we-k" onClick={() => setI(i - 1)}>Zurück</button>{letzter ? null : <button type="button" className="we-k" data-wt-weiter="" onClick={() => setI(i + 1)}>Weiter</button>}</div>
          {letzter ? <><p>{`Im Plan ist noch nichts geändert. Rechne mit diesem Ausfall weiter: dort vergleichst du alle Möglichkeiten und kannst sie übernehmen.`}</p><button type="button" className="we-haupt" data-wt-uebernehmen="" onClick={() => weiter(v.personId, schicht.tag, gilt.wege)}>Damit weiterrechnen</button></> : null}</>}
    </div>
  );
}
