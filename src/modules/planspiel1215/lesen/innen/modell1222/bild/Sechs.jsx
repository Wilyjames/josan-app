// C2-KONZEPT · 22.12.2026 — les six gestes de la fiche, identiques dans tous les bâtiments (clé planspiel:fiche_sechs_gesten_1222, AUS : ce
// composant n'est jamais rendu). Un seul s'ouvre à la fois, sous sa ligne de boutons ; tout ce qui nomme un autre objet y mène.
import { useMemo, useState } from "react";
import { SECHS, sechsVon, std } from "../sechs1222.js";
import { josanZum, wennAn, wennZum } from "../../../../host/ficheSechs1222.js";

const ZEICHEN = { ok: "✓", offen: "○", blockiert: "!", ohne: "?" };
// une fiche d'objet ouverte : le panneau « Fünf Fragen » du LIEU se retire (il revient à la fermeture), la fiche tient à droite du dessin
export const SECHS_CSS = `
.ps1215 .pli-mitte:has([data-sechs]) .pli-seite{display:none}
.el .el-sechs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.375rem;margin-top:1.125rem}
.el .el-sechs button{min-height:2.75rem;padding:.25rem .625rem;border:1px solid var(--el-rand);border-radius:.75rem;background:var(--ps-nacht2,#0B1722);color:var(--tinte,#F2F7FA);font-weight:600;text-align:left;cursor:pointer}
.el .el-sechs button[aria-expanded=true]{border-color:var(--el-cy);box-shadow:inset 0 0 0 .0625rem var(--el-cy)}
.el .el-sechs button:focus-visible,.el .el-antwort button:focus-visible{outline:.1875rem solid var(--el-cy);outline-offset:.125rem}
.el .el-antwort{margin-top:.5rem;padding:.75rem;border:1px solid var(--el-rand);border-radius:.75rem}
.el .el-antwort h4{margin:0 0 .375rem}.el .el-antwort p{margin:0 0 .25rem;overflow-wrap:anywhere}
.el .el-antwort ol,.el .el-antwort ul{list-style:none;margin:0;padding:0}
.el .el-antwort .el-kette>li{position:relative;padding:0 0 .75rem 1rem;border-left:.125rem solid var(--el-rand)}
.el .el-antwort .el-kette>li:last-child{padding-bottom:0}
.el .el-antwort .el-kette>li::before{content:"";position:absolute;left:-.375rem;top:.375rem;width:.625rem;height:.625rem;border-radius:999rem;background:var(--el-leise)}
.el .el-antwort .el-kette>li[data-z=nein]::before{background:var(--el-rot)}.el .el-antwort .el-kette>li[data-z=ja]::before{background:var(--el-ok)}
.el .el-antwort .el-kette b{display:block;color:var(--el-leise);font-weight:600}
.el .el-antwort .el-hin{display:flex;justify-content:space-between;gap:.5rem;width:100%;min-height:2.75rem;align-items:center;padding:.25rem .5rem;border:0;border-top:1px solid var(--ps-rand,#1D3549);background:transparent;color:inherit;text-align:left;cursor:pointer}
.el .el-antwort .el-hin span:first-child{min-width:0;overflow-wrap:anywhere}.el .el-antwort .el-hin span+span{flex:none;color:var(--el-leise);font-variant-numeric:tabular-nums}
`;
const Hin = ({ x, onWahl, rechts = null }) => <li><button type="button" className="el-hin" onClick={() => onWahl(x.id)}><span><span aria-hidden="true">{`${ZEICHEN[x.zustand]} `}</span>{x.name}</span><span>{rechts || "→"}</span></button></li>;

function Antwort({ art, A, onWahl, vorher, oeffnen, verlauf }) {
  if (art === "kurz") return A.kurz.map((s) => <p key={s}>{s}</p>);
  if (art === "wirkung") { const w = A.wirkung; return <>
    {w.stunden != null && <p>{`${std(w.stunden)} hängen daran${w.ohneStunden ? `, bei ${w.ohneStunden} ${w.ohneStunden === 1 ? "Schicht" : "Schichten"} fehlt die Uhrzeit` : ""}.`}</p>}
    {w.gruppen.map((g) => <details key={g.art} className="gb-mehr" open={g.objekte.length <= 6}><summary>{`${g.name}${g.haelt ? `, ${g.haelt} ${g.haelt === 1 ? "kommt" : "kommen"} nicht weiter` : ""}`}</summary><ul>{g.objekte.map((x) => <Hin key={x.id} x={x} onWahl={onWahl} />)}</ul></details>)}
    {!w.gruppen.length && !w.woanders.length && <p>In diesem Gebäude hängt nichts anderes daran.</p>}
    {w.woanders.length > 0 && <p>{`In einem anderen Gebäude: ${w.woanders.join(", ")}.`}</p>}</>; }
  if (art === "stunden") return A.stunden.length ? <ul>{A.stunden.map((x) => <Hin key={x.id} x={x} onWahl={onWahl} rechts={x.stunden != null ? std(x.stunden) : "ohne Stunden"} />)}</ul> : <p>In diesem Gebäude hängt nichts daran, das sich sortieren lässt.</p>;
  if (art === "warum") return <><ol className="el-kette">{A.warum.map((s) => <li key={s.id} data-kette={s.id}><b>{s.name}</b>{s.selbst && <p>{s.selbst}</p>}{s.texte.map((t) => <p key={t}>{t}</p>)}{s.objekte.length > 0 && <ul>{s.objekte.map((x) => <Hin key={x.id} x={x} onWahl={onWahl} />)}</ul>}</li>)}</ol>
    {A.josan.length > 0 && <div data-josan=""><h4>Frage an Josan</h4><ul>{A.josan.map((f) => <li key={f}><button type="button" className="el-hin" onClick={() => { vorher(); josanZum(f, oeffnen); }}><span>{f}</span><span aria-hidden="true">→</span></button></li>)}</ul></div>}</>;
  if (art === "wenn") return A.wenn.wahl.length ? <><p>In dieser Woche durchspielen. Geändert wird nichts.</p><ul>{A.wenn.wahl.map((w) => <li key={w.id}><button type="button" className="el-hin" onClick={() => { vorher(); wennZum(w.wunsch); }}><span>{w.text}</span><span aria-hidden="true">→</span></button></li>)}</ul></> : <><p>{A.wenn.grund}</p>{A.wenn.stattdessen && <p>{A.wenn.stattdessen}</p>}</>;
  return <><ol className="el-kette">{A.verlauf.schritte.map((s, i) => <li key={s.name + i} data-z={s.zustand}><b>{s.name}</b><p>{s.text}</p></li>)}</ol>
    {verlauf && <button type="button" className="el-hin" onClick={() => { vorher(); oeffnen("/verlauf"); }}><span>Alle Änderungen im Verlauf der App</span><span aria-hidden="true">→</span></button>}</>;
}

/** Le geste ouvert, gardé pour le retour d'un autre écran : la ville remonte alors la vue. Mémoire de la page seulement. */
const MERK = { id: null, auf: null };
/** `sechs` = ce que l'hôte permet : { verlauf, josan } ; `ort`, `kw` : le bâtiment. `start` : pour les bancs. */
export function Sechs({ F, je, sechs, ort, kw, onWahl, vorher, oeffnen, start = null }) {
  const [auf, setAuf0] = useState(start || (MERK.id === F.id ? MERK.auf : null)), setAuf = (x) => { Object.assign(MERK, { id: F.id, auf: x }); setAuf0(x); }, A = useMemo(() => sechsVon(F, je, { ort, kw, wennAn: wennAn(), josan: !!sechs.josan }), [F, je, ort, kw, sechs]);
  const S = SECHS.find((s) => s.id === auf);
  return (
    <div data-sechs={F.id}>
      <style>{SECHS_CSS}</style>
      <div className="el-sechs" role="group" aria-label="Mehr dazu">{SECHS.map((s) => <button key={s.id} type="button" data-geste6={s.id} aria-expanded={auf === s.id} onClick={() => setAuf(auf === s.id ? null : s.id)}>{s.name}</button>)}</div>
      {S && <section className="el-antwort" data-antwort6={S.id} aria-label={S.name}><h4>{S.name}</h4><Antwort art={S.id} A={A} onWahl={onWahl} vorher={vorher} oeffnen={oeffnen} verlauf={!!sechs.verlauf} /></section>}
    </div>
  );
}
