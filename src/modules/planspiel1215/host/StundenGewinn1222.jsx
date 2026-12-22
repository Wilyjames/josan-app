// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P10 (22.12.2026) — « Was bringt es, wenn ein Problem gelöst ist? » dans « Simulation » et « Umsetzung »
//  (concept V2, 6.7 et R45). Chargée à la demande par host/pied1221/stundenGewinn.js, clé planspiel:stunden_gewinn_1222 AN. Deux
//  problèmes sur une vraie Schicht, en heures ; on dit si la relève est possible en pleine Schicht. Rien n'est écrit.
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react";
import { appStand, appStandAbonnieren, appStandVersion } from "../../v2/anschluss/appStand.js";
import { aktuellerLeser } from "../../v2/anschluss/sicht.js";
import { heuteIso } from "../../../lib/dates.js";
import { stundenText } from "../../v2/kern/zeit.js";
import { basisLesen } from "./wennEinsModell1222.js";
import { PROBLEME, gewinnSchichten, problemName, schieben, startLuecken, uhr, zweiLuecken } from "./stundenGewinn1222.js";

export const GEWINN_CSS = `
.ps1215 .pli-gewinn{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md);min-width:0;overflow-wrap:anywhere}
.ps1215 .pli-gewinn h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-gewinn h3{margin:1rem 0 .375rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-gewinn p{margin:.375rem 0}
.ps1215 .pli-gewinn b{color:var(--tinte,#F2F7FA)}
.ps1215 .pli-gewinn .sg-wahl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.5rem}
.ps1215 .pli-gewinn button{font:inherit;font-size:var(--fs-md);color:inherit;background:transparent;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem;min-height:2.75rem;min-width:2.75rem;padding:.5rem .75rem;cursor:pointer;text-align:left}
.ps1215 .pli-gewinn button>span{display:block}
.ps1215 .pli-gewinn button[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4)}
.ps1215 .pli-gewinn button:disabled{opacity:.45;cursor:default}
.ps1215 .pli-gewinn button:focus-visible{outline:.125rem solid var(--pi-akzent,#5FC3E4);outline-offset:.125rem}
.ps1215 .pli-gewinn .sg-mehr{margin-top:.5rem}
.ps1215 .pli-gewinn .sg-zwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:.75rem}
.ps1215 .pli-gewinn .sg-luecke{padding:.75rem;border-radius:.625rem;background:#08121B;border-top:.25rem solid var(--sg-farbe)}
.ps1215 .pli-gewinn .sg-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-top:.5rem}
.ps1215 .pli-gewinn .sg-reihe button{text-align:center}
.ps1215 .pli-gewinn .sg-zeit{min-width:7.5rem}
.ps1215 .pli-gewinn [data-luecke="a"]{--sg-farbe:#F2A33A}.ps1215 .pli-gewinn [data-luecke="b"]{--sg-farbe:#B38CF2}
.ps1215 .pli-gewinn .sg-band{display:grid;gap:.25rem;margin:.5rem 0}
.ps1215 .pli-gewinn .sg-spur{position:relative;height:1.75rem;border-radius:.375rem;background:#1B3A50;overflow:hidden}
.ps1215 .pli-gewinn .sg-spur>span{position:absolute;top:0;bottom:0;display:flex;align-items:center;padding:0 .5rem;background:var(--sg-farbe);color:#08121B;font-weight:600;white-space:nowrap;overflow:hidden;box-sizing:border-box}
.ps1215 .pli-gewinn .sg-uhr{display:flex;justify-content:space-between}
.ps1215 .pli-gewinn .sg-erg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.5rem}
.ps1215 .pli-gewinn .sg-erg>div{padding:.5rem .75rem;border-radius:.625rem;background:#08121B;border-top:.25rem solid var(--sg-ton)}
.ps1215 .pli-gewinn .sg-erg b{display:block;font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-gewinn [data-ton="gut"]{--sg-ton:#3FB37F}.ps1215 .pli-gewinn [data-ton="null"]{--sg-ton:#E5484D}
`;
const MAX = 4;
const ARTEN = [{ id: true, titel: "Ja, stundenweise", text: "Eine Ablösung mitten in der Schicht ist möglich." }, { id: false, titel: "Nein, nur die ganze Schicht", text: "Das Team arbeitet von Anfang bis Ende oder gar nicht." }];

function Schritt({ s, l, ende, setzen }) {
  const was = ende === "von" ? "Beginn" : "Ende", w = schieben(s, l, ende, -1), m = schieben(s, l, ende, 1);
  return (
    <div className="sg-reihe" role="group" aria-label={`${was}, ${problemName(l.problem)}`}>
      <button type="button" disabled={!w} aria-label={`${was} eine Stunde früher`} data-schieben={`${l.id}-${ende}-frueher`} onClick={() => setzen(w)}>−</button>
      <span className="sg-zeit">{was} <b>{uhr(l[ende])} Uhr</b></span>
      <button type="button" disabled={!m} aria-label={`${was} eine Stunde später`} data-schieben={`${l.id}-${ende}-spaeter`} onClick={() => setzen(m)}>+</button>
    </div>
  );
}

export function GewinnRechner({ s }) {
  const [luecken, setLuecken] = useState(() => startLuecken(s)), [teilbar, setTeilbar] = useState(false);
  const r = zweiLuecken(s, luecken, teilbar), lang = s.segment.bis - s.segment.von, pct = (m) => `${(m / lang) * 100}%`;
  const setzen = (id) => (neu) => neu && setLuecken((alt) => alt.map((x) => (x.id === id ? neu : x)));
  return (
    <>
      <h3>Was fehlt, und wann?</h3>
      <div className="sg-zwei">{luecken.map((l, i) => (
        <div className="sg-luecke" key={l.id} data-luecke={l.id}>
          <b>{i ? "Zweites Problem" : "Erstes Problem"}</b>
          <div className="sg-reihe" role="group" aria-label={i ? "Zweites Problem" : "Erstes Problem"}>{PROBLEME.map((p) => <button type="button" key={p.id} aria-pressed={l.problem === p.id} disabled={luecken.some((x) => x.id !== l.id && x.problem === p.id)} title={luecken.some((x) => x.id !== l.id && x.problem === p.id) ? "Dieses Problem ist schon gewählt." : undefined} data-problem={`${l.id}-${p.id}`} onClick={() => setzen(l.id)({ ...l, problem: p.id })}>{p.name}</button>)}</div>
          <Schritt s={s} l={l} ende="von" setzen={setzen(l.id)} />
          <Schritt s={s} l={l} ende="bis" setzen={setzen(l.id)} />
        </div>))}</div>
      <div className="sg-band" role="img" aria-label={luecken.map((l) => `${problemName(l.problem)} fehlt von ${uhr(l.von)} bis ${uhr(l.bis)} Uhr`).join(", ")}>
        {luecken.map((l) => <div className="sg-spur" key={l.id} data-luecke={l.id}><span style={{ left: pct(l.von - s.segment.von), width: pct(l.bis - l.von) }}>{problemName(l.problem)}</span></div>)}
        <div className="sg-uhr"><span>{uhr(s.segment.von)} Uhr</span><span>{uhr(s.segment.bis)} Uhr</span></div>
      </div>
      <h3>Kann das Team stundenweise arbeiten?</h3>
      <div className="sg-wahl" role="group" aria-label="Kann das Team stundenweise arbeiten?">{ARTEN.map((a) => <button type="button" key={String(a.id)} aria-pressed={teilbar === a.id} data-teilbar={String(a.id)} onClick={() => setTeilbar(a.id)}><b>{a.titel}</b><span>{a.text}</span></button>)}</div>
      <div aria-live="polite" data-gewinn-ergebnis="">
        <h3 data-gewinn-bedroht={r.bedroht}>{`${stundenText(r.bedroht)} von ${stundenText(r.gesamt)} sind bedroht`}</h3>
        <p>{`${s.plaetze === 1 ? "1 Platz" : `${s.plaetze} Plätze`} zu je ${stundenText(lang)}. Stunden, in denen beides fehlt, zählen nur einmal. Gezählt wird von Beginn bis Ende, mit Pause.`}{r.blockiert > r.bedroht ? ` Weil das Team nur die ganze Schicht arbeiten kann, fallen alle ${stundenText(r.gesamt)} aus.` : ""}</p>
        <h3>So viele Stunden kommen zurück</h3>
        <div className="sg-erg">
          {r.einzeln.map((x) => <div key={x.id} data-ton={x.gewinn ? "gut" : "null"} data-gewinn={x.id}><b>{stundenText(x.gewinn)}</b>{x.titel}</div>)}
          <div data-ton={r.beide ? "gut" : "null"} data-gewinn="beide"><b>{stundenText(r.beide)}</b>Beides gelöst</div>
        </div>
        <p>{r.satz}</p>
        {s.schonOffen ? <p data-gewinn-schon="">{"Achtung: In dieser Schicht fehlt heute schon etwas, zum Beispiel ist ein Platz nicht besetzt. Das muss zusätzlich gelöst werden."}</p> : null}
      </div>
    </>
  );
}

/** `stand`, `heute`, `jetzt`, `leser` : les portes des bancs. */
export function StundenGewinn({ profil = null, stand = undefined, heute = "", jetzt = undefined, leser = undefined }) {
  const version = useSyncExternalStore(appStandAbonnieren, appStandVersion, appStandVersion);
  const [jetztMin] = useState(() => (jetzt === undefined ? Math.floor(Date.now() / 60000) : jetzt));
  const w = useMemo(() => gewinnSchichten(basisLesen(stand === undefined ? appStand() : stand, { heute: heute || heuteIso(), jetzt: jetztMin, profil, leser: leser === undefined ? aktuellerLeser() : leser })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stand, version, heute, jetztMin, profil, leser]);
  const [id, setId] = useState(null), [alle, setAlle] = useState(false);
  const s = w.schichten.find((x) => x.id === id) || w.schichten[0] || null;
  return (
    <section className="pli-gewinn" aria-label="Was bringt es, wenn ein Problem gelöst ist?" data-stunden-gewinn="">
      <style>{GEWINN_CSS}</style>
      <h2>Was bringt es, wenn ein Problem gelöst ist?</h2>
      <p>Einer Schicht fehlen zwei Dinge. Sieh, wie viele Stunden zurückkommen, wenn eins davon gelöst ist. Nur zum Ausprobieren, der Plan bleibt, wie er ist.</p>
      {!s ? <p data-gewinn-zu="">{w.grund}</p> : <>
        <h3>Welche Schicht?</h3>
        <div className="sg-wahl" role="group" aria-label="Schicht">{w.schichten.slice(0, alle ? undefined : MAX).map((x) => <button type="button" key={x.id} aria-pressed={x.id === s.id} data-gewinn-schicht={x.id} onClick={() => setId(x.id)}><b>{x.name}</b><span>{x.wann}</span></button>)}</div>
        {w.schichten.length > MAX && !alle ? <button type="button" className="sg-mehr" onClick={() => setAlle(true)}>{`Alle ${w.schichten.length} Schichten zeigen`}</button> : null}
        <GewinnRechner key={`${s.id}|${s.segment.von}|${s.segment.bis}`} s={s} />
      </>}
    </section>
  );
}
export default StundenGewinn;
