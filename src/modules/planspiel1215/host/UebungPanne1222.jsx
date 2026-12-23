// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P9 (22.12.2026) — « Üben: Es klappt nicht alles » dans les lieux « Hände » et « Umsetzung » (concept V2,
//  R15 à R18). Chargée à la demande par host/pied1221/uebungPanne.js, clé planspiel:uebung_panne_1222 AN. On prend une vraie Schicht à
//  venir, on choisit une panne, et la décision est jouée en mémoire : rien n'est réservé, envoyé ni enregistré.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { appStand, appStandAbonnieren, appStandVersion } from "../../v2/anschluss/appStand.js";
import { aktuellerLeser } from "../../v2/anschluss/sicht.js";
import { heuteIso } from "../../../lib/dates.js";
import { basisLesen } from "./wennEinsModell1222.js";
import { PANNEN, uebungsSchichten, uebungSpielen } from "./uebungPanne1222.js";

export const UEBUNG_CSS = `
.ps1215 .pli-uebung{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md);min-width:0;overflow-wrap:anywhere}
.ps1215 .pli-uebung h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-uebung h3{margin:1rem 0 .375rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-uebung p{margin:.25rem 0}
.ps1215 .pli-uebung b{color:var(--tinte,#F2F7FA)}
.ps1215 .pli-uebung .pu-wahl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.5rem}
.ps1215 .pli-uebung button{display:grid;gap:.125rem;align-content:start;font:inherit;font-size:var(--fs-md);color:inherit;background:transparent;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem;min-height:2.75rem;padding:.5rem .75rem;cursor:pointer;text-align:left}
.ps1215 .pli-uebung button[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4)}
.ps1215 .pli-uebung button:disabled{opacity:.55;cursor:default}
.ps1215 .pli-uebung button:focus-visible{outline:.125rem solid var(--pi-akzent,#5FC3E4);outline-offset:.125rem}
.ps1215 .pli-uebung .pu-mehr{margin-top:.5rem}
.ps1215 .pli-uebung ol{list-style:none;margin:0;padding:0}
.ps1215 .pli-uebung ol li{position:relative;padding:0 0 .75rem 1.75rem}
.ps1215 .pli-uebung ol li::before{content:"";position:absolute;left:.25rem;top:.25rem;width:.75rem;height:.75rem;border-radius:50%;background:var(--pu-ton)}
.ps1215 .pli-uebung ol li:not(:last-child)::after{content:"";position:absolute;left:.5625rem;top:1.25rem;bottom:0;border-left:.125rem solid #2B4A61}
.ps1215 .pli-uebung ol b{display:block}
.ps1215 .pli-uebung .pu-gesten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.5rem}
.ps1215 .pli-uebung .pu-gesten>div{padding:.5rem .75rem;border-radius:.625rem;background:#08121B;border-top:.25rem solid var(--pu-ton)}
.ps1215 .pli-uebung .pu-gesten span{display:block}
.ps1215 .pli-uebung [data-ton="gut"]{--pu-ton:#3FB37F}.ps1215 .pli-uebung [data-ton="warnt"]{--pu-ton:#F2A33A}.ps1215 .pli-uebung [data-ton="rot"]{--pu-ton:#E5484D}.ps1215 .pli-uebung [data-ton="offen"]{--pu-ton:#5FC3E4}
`;
const MAX = 4;

export function UebungErgebnis({ r }) {
  return (
    <div data-uebung-ergebnis={r.panne} aria-live="polite">
      <h3>Was geschieht</h3>
      <ol>{r.schritte.map((x, i) => <li key={i} data-ton={x.ton}><b>{x.titel}</b>{x.text}</li>)}</ol>
      <h3>{r.panne === "zwei" ? "So steht die zweite Entscheidung danach" : "So steht die Entscheidung danach"}</h3>
      <div className="pu-gesten">{r.gesten.map((g) => <div key={g.key} data-ton={g.ton} data-uebung-geste={g.key}><b>{g.name}</b><span>{g.wort}</span></div>)}</div>
      <p data-uebung-reserviert={r.reserviert}><b>{r.reserviert === 1 ? "Das Fahrzeug ist genau einmal reserviert." : r.reserviert ? `Das Fahrzeug ist ${r.reserviert} Mal reserviert.` : "Das Fahrzeug ist nicht reserviert."}</b></p>
      <p data-uebung-folge="">{r.folge.text}</p>
      <p>{r.regel}</p>
    </div>
  );
}

/** `stand`, `heute`, `jetzt`, `leser` : les portes des bancs. */
export function UebungPanne({ profil = null, stand = undefined, heute = "", jetzt = undefined, leser = undefined }) {
  const version = useSyncExternalStore(appStandAbonnieren, appStandVersion, appStandVersion);
  const [uhr] = useState(() => (jetzt === undefined ? Math.floor(Date.now() / 60000) : jetzt));
  const b = useMemo(() => basisLesen(stand === undefined ? appStand() : stand, { heute: heute || heuteIso(), jetzt: uhr, profil, leser: leser === undefined ? aktuellerLeser() : leser }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stand, version, heute, uhr, profil, leser]);
  const w = useMemo(() => uebungsSchichten(b), [b]);
  const [id, setId] = useState(null), [alle, setAlle] = useState(false), [panne, setPanne] = useState(null), [fertig, setFertig] = useState(null);
  const s = w.schichten.find((x) => x.id === id) || w.schichten[0] || null;
  useEffect(() => {
    if (!s || !panne) return undefined;
    let da = true;
    const t = setTimeout(() => { uebungSpielen(b, s, panne).catch(() => null).then((x) => { if (da) setFertig({ b, s, panne, r: x || { fehler: true } }); }); }, 0);
    return () => { da = false; clearTimeout(t); };
  }, [b, s, panne]);
  const r = fertig && fertig.b === b && fertig.s === s && fertig.panne === panne ? fertig.r : null;   // un autre choix : le résultat d'avant ne se montre plus
  return (
    <section className="pli-uebung" aria-label="Üben, wenn etwas nicht klappt" data-uebung="">
      <style>{UEBUNG_CSS}</style>
      <h2>Üben, wenn etwas nicht klappt</h2>
      <p>Nimm eine echte Schicht und lass eine Panne passieren. Nur eine Übung auf einer Kopie: Nichts wird reserviert, gesendet oder gespeichert.</p>
      {!s ? <p data-uebung-zu="">{w.grund}</p> : <>
        <h3>Welche Schicht?</h3>
        <div className="pu-wahl" role="group" aria-label="Schicht">{w.schichten.slice(0, alle ? undefined : MAX).map((x) => (
          <button type="button" key={x.id} aria-pressed={x.id === s.id} data-uebung-schicht={x.id} onClick={() => setId(x.id)}><b>{x.name}</b><span>{x.wann}</span><span>{`${x.fahrzeug.name}${x.haus ? ` · ${x.haus.name}` : ""}`}</span>{x.luecke ? <span>noch nicht vollständig besetzt</span> : null}</button>))}</div>
        {w.schichten.length > MAX && !alle ? <button type="button" className="pu-mehr" onClick={() => setAlle(true)}>{`Alle ${w.schichten.length} Schichten zeigen`}</button> : null}
        <h3>Was geht schief?</h3>
        <div className="pu-wahl" role="group" aria-label="Panne">{PANNEN.map((p) => { const zu = p.braucht === "haus" && !s.haus;
          return <button type="button" key={p.id} disabled={zu} title={zu ? w.hausGrund || "Diese Schicht hat keine eigene Unterkunft." : undefined} aria-pressed={panne === p.id} data-uebung-panne={p.id} onClick={() => setPanne(panne === p.id ? null : p.id)}><b>{p.titel}</b><span>{zu ? (w.hausGrund || "Diese Schicht hat keine eigene Unterkunft.") : p.text}</span></button>; })}</div>
        {panne ? (r ? (r.fehler ? <p>Die Übung ließ sich nicht rechnen.</p> : <UebungErgebnis r={r} />) : <p>Wird gerechnet …</p>) : null}
      </>}
    </section>
  );
}
export default UebungPanne;
