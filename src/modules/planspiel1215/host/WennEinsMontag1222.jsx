// ============================================================
//  PLANSPIEL · WENN-EINS P4 (compte 2, 22.12.2026) — « Montag, 05:40 » : le récit du concept (ch. 16), calculé sur une semaine
//  inventée (wennEinsMontag1222.js), et la liste de ce que la simulation ne calcule pas. Clé planspiel:wenn_eins_montag_1222.
//  Chargé par import() clé AN seulement, monté en bas de l'onglet par WennEins1222.jsx (`Unten`). Rien n'est écrit.
// ============================================================
import { useEffect, useState } from "react";
import { montagSpielen, NICHT_GERECHNET } from "./wennEinsMontag1222.js";

const CSS = `
.we.we .wm{display:grid;gap:.5rem;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche-hoch)}
.we.we .wm small{font-size:var(--fs-xs,.75rem);color:var(--tx-muted)}
.we.we .wm-uhr{font-size:var(--fs-2xl,1.25rem);font-weight:750;line-height:1.2;font-variant-numeric:tabular-nums;color:var(--tinte)}
.we.we .wm b{font-size:var(--fs-md,.875rem)}.we.we .wm .we-reihe .we-k{flex:1;text-align:center}
.we.we .wm-nicht summary{display:flex;align-items:center;min-height:2.75rem;cursor:pointer;font-size:var(--fs-md,.875rem);font-weight:700}
.we.we .wm-nicht summary::before{content:"+";flex:none;width:1.25rem;font-size:var(--fs-xl,1.125rem);color:var(--tx-muted)}.we.we .wm-nicht[open] summary::before{content:"−"}
.we.we .wm-nicht summary:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
.we.we .wm-nicht dl{display:grid;gap:.375rem;margin:0}.we.we .wm-nicht dl div{display:grid;grid-template-columns:8.5rem minmax(0,1fr);gap:.5rem;font-size:var(--fs-sm,.8125rem);line-height:1.4}
.we.we .wm-nicht dt{font-weight:700;overflow-wrap:anywhere}.we.we .wm-nicht dd{margin:0;color:var(--tx-body,inherit)}
`;

function Montag({ rechnen, markieren, leise }) {
  const [x, setX] = useState(null), [i, setI] = useState(-1), [laeuft, setLaeuft] = useState(false);
  const s = x && x.schritte && i >= 0 ? x.schritte[i] : null;
  useEffect(() => { if (x) markieren(s ? s.marken : null); }, [s]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { markieren(null); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const start = async () => { if (x && x.schritte) { setI(0); return; } setLaeuft(true); try { setX(await montagSpielen(rechnen)); setI(0); } catch { setX({ fehler: true }); } finally { setLaeuft(false); } };
  return (
    <div className="wm" data-wm={s ? i + 1 : 0}>
      <small>Übungswelt · Personen und Baustellen erfunden</small>
      {!s ? <><b>Ein Montagmorgen, 05:40 bis 05:52</b><p>Jemand meldet sich ab, zwölf Minuten später steht der Ersatz. Jeder Stand wird wirklich gerechnet.</p>
        {x && x.fehler ? <p role="status">Die Übung konnte nicht gerechnet werden.</p> : null}
        <button type="button" className={leise ? "we-leise" : "we-haupt"} data-wm-start="" disabled={laeuft} onClick={start}>{laeuft ? "Wird gerechnet …" : "Vorführen"}</button></>
        : <><div role="status"><div className="wm-uhr">{s.uhr}</div><b>{s.titel}</b><p>{s.text}</p>{s.zeilen.map((z) => <p key={z} className="we-grund">{z}</p>)}</div>
          <div className="we-reihe"><button type="button" className="we-k" disabled={i === 0} title={i === 0 ? "Das ist der erste Schritt." : undefined} onClick={() => setI(i - 1)}>Zurück</button><button type="button" className="we-k" data-wm-weiter="" onClick={() => setI(i === x.schritte.length - 1 ? -1 : i + 1)}>{i === x.schritte.length - 1 ? "Fertig" : "Weiter"}</button></div></>}
    </div>
  );
}

/** `vorfuehren` : faux dès qu'un événement réel est choisi (jamais l'exercice à côté d'un vrai résultat). */
export function WennEinsMontag({ vorfuehren = true, rechnen, markieren = () => {}, ohne = [], leise = false }) {
  return (
    <>
      <style>{CSS}</style>
      {vorfuehren ? <Montag rechnen={rechnen} markieren={markieren} leise={leise} /> : null}
      <details className="wm-nicht" data-wm-nicht=""><summary>Was hier nicht gerechnet wird</summary><dl>{NICHT_GERECHNET.filter(([a]) => !ohne.includes(a)).map(([a, t]) => <div key={a}><dt>{a}</dt><dd>{t}</dd></div>)}</dl></details>
    </>
  );
}
