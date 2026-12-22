// C2-PS-INTERIEURS-3 · 22.12.2026 — LE DESSIN du bâtiment ouvert : socle aux fenêtres allumées, sols, murs, couloirs, portes, meubles du
// métier, objets lus. Couleurs et volumes de la ville (quader de p3-karte.js). Un meuble ne porte aucun chiffre ; le tableau de la semaine
// montre une carte par Schicht LUE. Purement visuel (aria-hidden) : les étiquettes (Ansicht.jsx) sont les vrais boutons.
import { GANG, PFAD_Y, SOCKEL, TIEFE, TRENN, WAND, bogen, flaeche, linie, treppen } from "./geometrie.js";
import { Figur } from "./figuren.jsx";

const F = { boden: "#22343F", boden2: "#1D2D38", gang: "#33485A", rand: "#9FB6C6", wand: "#1D394C", wand2: "#16303F", block: "#2B4254", blockL: "#1C3040", blockR: "#142531", gold: "#FFD27A", rot: "#FF5A4E", gelb: "#FFB547", glas: "#9FEAFF", holz: "#8A6A4C", holzL: "#6B5039", holzR: "#533D2C", stahl: "#7FA0B8", hell: "#DCE7EE" };
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Un volume : coin (x, y), z de départ, dimensions, trois teintes. */
function Quader({ pt, x, y, z = 0, dx, dy, dz, l = F.blockL, r = F.blockR, t = F.block, kante = null }) {
  return <g><path d={flaeche(pt, [[x, y + dy, z], [x + dx, y + dy, z], [x + dx, y + dy, z + dz], [x, y + dy, z + dz]])} fill={l} />
    <path d={flaeche(pt, [[x + dx, y, z], [x + dx, y + dy, z], [x + dx, y + dy, z + dz], [x + dx, y, z + dz]])} fill={r} />
    <path d={flaeche(pt, [[x, y, z + dz], [x + dx, y, z + dz], [x + dx, y + dy, z + dz], [x, y + dy, z + dz]])} fill={t} stroke={kante || "none"} strokeWidth="1" strokeLinejoin="round" /></g>;
}
const Tisch = ({ pt, x, y = 0.35, dx = 1.9, bildschirm = true }) => <g>
  <Quader pt={pt} x={x} y={y} dx={dx} dy={0.8} dz={0.62} l={F.holzL} r={F.holzR} t={F.holz} />
  {bildschirm && <Quader pt={pt} x={x + dx * 0.3} y={y + 0.12} z={0.62} dx={0.8} dy={0.08} dz={0.55} l="#9FEAFF" r="#24465B" t="#DCE7EE" />}</g>;
const Stuhl = ({ pt, x, y = 1.45 }) => <g><Quader pt={pt} x={x} y={y} dx={0.45} dy={0.45} dz={0.35} t="#4A6B80" /><Quader pt={pt} x={x} y={y + 0.4} z={0.35} dx={0.45} dy={0.07} dz={0.45} t="#4A6B80" /></g>;
/** Le tableau au mur : avec la semaine lue, une colonne par jour et une carte par Schicht ; sinon un tableau nu. */
function Tafel({ pt, x, dx, tafel }) {
  const z0 = 0.95, z1 = 2.65, n = tafel ? tafel.length : 0, b = dx / (n || 1);
  return <g><path d={flaeche(pt, [[x, 0.05, z0], [x + dx, 0.05, z0], [x + dx, 0.05, z1], [x, 0.05, z1]])} fill="#DCE7EE" stroke={F.stahl} strokeWidth="1.5" />
    {tafel && tafel.map((t, i) => <g key={i}>{i > 0 && <path d={linie(pt, [[x + i * b, 0.06, z0], [x + i * b, 0.06, z1]])} stroke="#8FA6B8" strokeWidth=".8" />}
      {Array.from({ length: Math.min(5, t.anzahl) }, (_, k) => <path key={k} d={flaeche(pt, [[x + (i + 0.16) * b, 0.07, z1 - 0.16 - k * 0.31], [x + (i + 0.84) * b, 0.07, z1 - 0.16 - k * 0.31], [x + (i + 0.84) * b, 0.07, z1 - 0.38 - k * 0.31], [x + (i + 0.16) * b, 0.07, z1 - 0.38 - k * 0.31]])} fill={t.rot > k ? F.rot : "#2B7DA0"} />)}</g>)}
  </g>;
}
const Regal = ({ pt, x, dx, bunt }) => <g><Quader pt={pt} x={x} y={0.1} dx={dx} dy={0.6} dz={2.1} l="#24394A" r="#1A2C3A" t="#3A5568" />
  {[0.15, 0.8, 1.45].map((z, k) => Array.from({ length: Math.floor(dx / 0.34) }, (_, i) => <path key={`${k}${i}`} d={flaeche(pt, [[x + 0.08 + i * 0.34, 0.71, z], [x + 0.34 + i * 0.34, 0.71, z], [x + 0.34 + i * 0.34, 0.71, z + 0.48], [x + 0.08 + i * 0.34, 0.71, z + 0.48]])} fill={bunt[Math.floor(hash(i + x, k) * bunt.length)]} />))}</g>;

function Moebel({ pt, r }) {
  const { x0, x1, moebel: m } = r, len = x1 - x0, a = x0 + 0.4;
  if (m === "tafel") return <g><Tafel pt={pt} x={a} dx={Math.min(len - 0.8, 5.4)} tafel={r.tafel} />{len > 6.5 && <Tisch pt={pt} x={x1 - 2.2} dx={1.7} />}</g>;
  if (m === "telefon") return <g><Tisch pt={pt} x={a} dx={Math.min(2.6, len - 1)} /><Stuhl pt={pt} x={a + 0.8} /><path d={linie(pt, [[a + 0.35, 0.8, 0.95], [a + 0.75, 0.8, 0.95]])} stroke={F.rot} strokeWidth="4" strokeLinecap="round" />
    <path d={flaeche(pt, [[a, 0.05, 1.7], [a + 1.6, 0.05, 1.7], [a + 1.6, 0.05, 2.5], [a, 0.05, 2.5]])} fill="#0E2A3A" stroke={F.stahl} /></g>;
  if (m === "hof") { const n = Math.floor((len - 0.6) / 1.9); return <g><path d={flaeche(pt, [[x0 + 0.3, 0.05, 0], [x1 - 0.5, 0.05, 0], [x1 - 0.5, 0.05, 2.2], [x0 + 0.3, 0.05, 2.2]])} fill="#33526B" stroke={F.rand} />
    {[0.5, 1, 1.5].map((z) => <path key={z} d={linie(pt, [[x0 + 0.3, 0.05, z], [x1 - 0.5, 0.05, z]])} stroke="#1D394C" strokeWidth="1.5" />)}
    {Array.from({ length: n + 1 }, (_, i) => <path key={i} d={linie(pt, [[x0 + 0.3 + i * 1.9, 0.3, 0], [x0 + 0.3 + i * 1.9, 3.1, 0]])} stroke="#DCE7EE" strokeOpacity=".55" strokeWidth="2" />)}</g>; }
  if (m === "gleis") return <g>{[0.55, 1.05].map((y) => <path key={y} d={linie(pt, [[x0, y, 0.08], [x1, y, 0.08]])} stroke="#9FB3C2" strokeWidth="2.2" />)}{Array.from({ length: Math.floor(len / 0.5) }, (_, i) => <path key={i} d={linie(pt, [[x0 + 0.25 + i * 0.5, 0.35, 0], [x0 + 0.25 + i * 0.5, 1.25, 0]])} stroke="#6B5039" strokeWidth="3" />)}
    <path d={linie(pt, [[x1 - 0.6, 0.15, 0], [x1 - 0.6, 0.15, 2.3]])} stroke={F.hell} strokeWidth="2.4" /><Lampe pt={pt} at={[x1 - 0.6, 0.15, 2.4]} f={r.zu ? F.rot : "#3FE0B0"} /></g>;
  if (m === "akten") return <g><Regal pt={pt} x={a} dx={Math.min(2.4, len - 1.6)} bunt={["#B79CFF", "#7CC0FF", "#DCE7EE", "#C9A86A"]} />{len > 5 && <g><Tisch pt={pt} x={a + 2.9} dx={2} /><Stuhl pt={pt} x={a + 3.6} /></g>}</g>;
  if (m === "regal") return <Regal pt={pt} x={a} dx={len - 0.9} bunt={["#E3B27A", "#8A6A4C", "#7FA0B8", "#FFB36B"]} />;
  if (m === "betten") return <g>{Array.from({ length: Math.max(1, Math.floor((len - 0.6) / 1.7)) }, (_, i) => <g key={i}><Quader pt={pt} x={a + i * 1.7} y={0.2} dx={1.1} dy={1.2} dz={0.35} l="#5E7D92" r="#46637A" t="#DCE7EE" /><Quader pt={pt} x={a + 0.1 + i * 1.7} y={0.25} z={0.35} dx={0.9} dy={0.3} dz={0.1} l="#fff" r="#C9D8E2" t="#fff" /></g>)}</g>;
  if (m === "bank") return <g><Quader pt={pt} x={a} y={0.3} dx={len - 1.1} dy={0.5} dz={0.42} l={F.holzL} r={F.holzR} t={F.holz} />{Array.from({ length: Math.floor((len - 0.8) / 0.8) }, (_, i) => <path key={i} d={linie(pt, [[a + 0.3 + i * 0.8, 0.05, 1.9], [a + 0.3 + i * 0.8, 0.05, 1.7]])} stroke={F.hell} strokeWidth="2.4" strokeLinecap="round" />)}</g>;
  if (m === "schalter") return <g><Quader pt={pt} x={a} y={0.9} dx={len - 1.1} dy={0.5} dz={0.95} l={F.holzL} r={F.holzR} t={F.holz} /><path d={flaeche(pt, [[a, 1.15, 0.95], [a + len - 1.1, 1.15, 0.95], [a + len - 1.1, 1.15, 1.8], [a, 1.15, 1.8]])} fill={F.glas} fillOpacity=".16" stroke={F.glas} strokeOpacity=".5" /></g>;
  if (m === "runde") { const d = Math.min(3, len - 1.6); return <g>{[0.2, 0.62].map((t) => <Stuhl key={t} pt={pt} x={a + 0.2 + d * t} y={0.05} />)}<Quader pt={pt} x={a + 0.2} y={0.6} dx={d} dy={0.85} dz={0.62} l={F.holzL} r={F.holzR} t={F.holz} /><path d={flaeche(pt, [[a + 0.6, 0.8, 0.64], [a + 1.2, 0.8, 0.64], [a + 1.2, 1.2, 0.64], [a + 0.6, 1.2, 0.64]])} fill={F.hell} /></g>; }
  if (m === "tresor") return <g><Quader pt={pt} x={a} y={0.1} dx={1.7} dy={0.9} dz={2} l="#3B566A" r="#263C4D" t="#54758C" kante={F.stahl} /><path d={flaeche(pt, [[a + 0.2, 1.02, 0.2], [a + 1.5, 1.02, 0.2], [a + 1.5, 1.02, 1.8], [a + 0.2, 1.02, 1.8]])} fill="none" stroke={F.stahl} strokeWidth="2" /><Lampe pt={pt} at={[a + 0.85, 1.02, 1]} f={F.gold} />{len > 5 && <Tisch pt={pt} x={a + 2.5} dx={2} />}</g>;
  if (m === "fach") { const n = Math.min(6, Math.floor((len - 0.9) / 0.62)); return <g><Quader pt={pt} x={a} y={0.08} dx={n * 0.62 + 0.1} dy={0.35} dz={2.4} l="#8A6A4C" r="#533D2C" t="#A8835F" />
    {[0.25, 0.95, 1.65].map((z, k) => Array.from({ length: n }, (_, i) => <path key={`${k}${i}`} d={flaeche(pt, [[a + 0.1 + i * 0.62, 0.44, z], [a + 0.62 + i * 0.62, 0.44, z], [a + 0.62 + i * 0.62, 0.44, z + 0.55], [a + 0.1 + i * 0.62, 0.44, z + 0.55]])} fill="#2A1E15" />))}</g>; }
  if (m === "pult") return <g>{[0, 2.1].slice(0, len > 5 ? 2 : 1).map((d) => <g key={d}><Quader pt={pt} x={a + d} y={0.3} dx={1.5} dy={0.7} dz={1.05} l="#3A5568" r="#24394A" t="#54758C" /><path d={flaeche(pt, [[a + d + 0.2, 0.35, 1.05], [a + d + 1.3, 0.35, 1.05], [a + d + 1.3, 0.35, 1.75], [a + d + 0.2, 0.35, 1.75]])} fill={F.glas} fillOpacity=".75" stroke={F.hell} /></g>)}</g>;
  return <g><Tisch pt={pt} x={a} dx={Math.min(2.2, len - 1)} /><Stuhl pt={pt} x={a + 0.8} />{len > 6 && <Regal pt={pt} x={a + 3} dx={2} bunt={["#7CC0FF", "#DCE7EE", "#C9A86A"]} />}</g>;
}
function Lampe({ pt, at, f }) { const [x, y] = pt(...at); return <g><circle cx={x} cy={y} r="8" fill={f} fillOpacity=".25" /><circle cx={x} cy={y} r="4" fill={f} /></g>; }

/** La porte vers la suite, à x : ouverte (le battant rabattu) ou fermée, barrée de rouge, si quelque chose est arrêté devant. */
function Tuer({ pt, x, zu }) {
  const y0 = PFAD_Y - 0.95, y1 = PFAD_Y + 0.95, h = 2.25, farbe = zu ? F.rot : F.rand;
  return <g>
    {zu ? <g><path d={flaeche(pt, [[x, y0, 0], [x, y1, 0], [x, y1, h], [x, y0, h]])} fill="#5A1F22" fillOpacity=".82" /><path d={linie(pt, [[x, y0, h * 0.25], [x, y1, h * 0.75]])} stroke={F.rot} strokeWidth="4" /><path d={linie(pt, [[x, y1, h * 0.25], [x, y0, h * 0.75]])} stroke={F.rot} strokeWidth="4" /></g>
      : <path d={flaeche(pt, [[x, y0, 0], [x + 0.9, y0, 0], [x + 0.9, y0, h], [x, y0, h]])} fill={F.glas} fillOpacity=".22" stroke={F.glas} strokeOpacity=".5" />}
    <path d={linie(pt, [[x, y0, 0], [x, y0, h], [x, y1, h], [x, y1, 0]])} fill="none" stroke={farbe} strokeWidth="3.4" strokeLinejoin="round" /></g>;
}
/** Le cloisonnement à x : deux murs bas de part et d'autre de la porte. */
const Trennung = ({ pt, x }) => <g>{[[0, PFAD_Y - 0.95], [PFAD_Y + 0.95, TIEFE]].map(([a, b]) => <g key={a}><path d={flaeche(pt, [[x, a, 0], [x, b, 0], [x, b, TRENN], [x, a, TRENN]])} fill={F.glas} fillOpacity=".1" /><path d={linie(pt, [[x, a, TRENN], [x, b, TRENN]])} stroke={F.rand} strokeWidth="2" /></g>)}</g>;

function Fassade({ pt, x0, X }) {
  const fen = [];
  for (let i = 0; i < Math.floor((X - x0) / 0.95); i += 1) for (let k = 0; k < 2; k += 1) if (hash(i + x0, k) < 0.62) { const x = x0 + 0.35 + i * 0.95, z = -0.62 - k * 0.72; fen.push(<path key={`a${i}${k}`} d={flaeche(pt, [[x, TIEFE, z], [x + 0.5, TIEFE, z], [x + 0.5, TIEFE, z + 0.36], [x, TIEFE, z + 0.36]])} fill="#FFE3AE" fillOpacity={(0.35 + hash(i + x0, k + 5) * 0.5).toFixed(2)} />); }
  for (let i = 0; i < Math.floor(TIEFE / 0.95); i += 1) for (let k = 0; k < 2; k += 1) if (hash(i, k + 9) < 0.55) { const y = 0.35 + i * 0.95, z = -0.62 - k * 0.72; fen.push(<path key={`b${i}${k}`} d={flaeche(pt, [[X, y, z], [X, y + 0.5, z], [X, y + 0.5, z + 0.36], [X, y, z + 0.36]])} fill="#DDF3FF" fillOpacity={(0.25 + hash(i, k + 14) * 0.45).toFixed(2)} />); }
  return <g><path d={flaeche(pt, [[x0, TIEFE, 0], [X, TIEFE, 0], [X, TIEFE, -SOCKEL], [x0, TIEFE, -SOCKEL]])} fill="#1F3D52" /><path d={flaeche(pt, [[X, 0, 0], [X, TIEFE, 0], [X, TIEFE, -SOCKEL], [X, 0, -SOCKEL]])} fill="#132A3B" />{fen}</g>;
}
/** Un corps de bâtiment de x0 à X : ombre, façade, sol, les deux murs du fond et la porte d'entrée. */
const Koerper = ({ pt, x0, X, rand = 1 }) => <g>
  <path d={flaeche(pt, [[x0 - rand, -0.4, -SOCKEL], [X + 1.4 * rand, -0.4, -SOCKEL], [X + 1.4 * rand, TIEFE + 1.2 * rand, -SOCKEL], [x0 - rand, TIEFE + 1.2 * rand, -SOCKEL]])} fill="#02080D" fillOpacity=".55" />
  <Fassade pt={pt} x0={x0} X={X} />
  <path d={flaeche(pt, [[x0, 0, 0], [X, 0, 0], [X, TIEFE, 0], [x0, TIEFE, 0]])} fill={F.boden2} />
  <path d={flaeche(pt, [[x0, 0, 0], [x0, TIEFE, 0], [x0, TIEFE, WAND], [x0, 0, WAND]])} fill={F.wand2} />
  <path d={flaeche(pt, [[x0, 0, 0], [X, 0, 0], [X, 0, WAND], [x0, 0, WAND]])} fill={F.wand} />
  <path d={linie(pt, [[x0, TIEFE, 0], [x0, TIEFE, WAND], [x0, 0, WAND], [X, 0, WAND], [X, 0, 0]])} fill="none" stroke={F.rand} strokeWidth="2.4" strokeLinejoin="round" />
  <path d={flaeche(pt, [[x0, PFAD_Y - 0.95, 0], [x0, PFAD_Y + 0.95, 0], [x0, PFAD_Y + 0.95, 2.25], [x0, PFAD_Y - 0.95, 2.25]])} fill="#08121B" stroke={F.gold} strokeWidth="3" /></g>;
/** Le chemin : une bande au sol, dorée. */
const Weg = ({ d }) => <g><path d={d} fill="none" stroke="#0B1722" strokeWidth="19" strokeLinecap="round" /><path d={d} fill="none" stroke={F.gold} strokeOpacity=".9" strokeWidth="3.4" /><path className="gb-weg" d={d} fill="none" stroke="#FFF4DA" strokeWidth="3.4" strokeDasharray="10 34" strokeLinecap="round" /></g>;
const Pfeil = ({ pt, x }) => <path d={flaeche(pt, [[x, PFAD_Y - 0.55, 0.03], [x + 0.9, PFAD_Y, 0.03], [x, PFAD_Y + 0.55, 0.03]])} fill={F.gold} />;

export function Gebaeude({ plan, wahl, verbunden, linien, k, onObjekt, onRaum }) {
  const { raeume, X, hochkant } = plan, an = (id) => !wahl || verbunden.has(id);
  // au téléphone un corps par étage ; sinon un seul, de la première pièce à la dernière
  const koerper = hochkant ? raeume.map((r) => ({ id: `${r.id}:${r.teil}`, pt: r.pt, x0: r.x0, X: r.x1 })) : [{ id: "alles", pt: plan.pt, x0: 0, X }];
  return (
    <svg className="gb-svg" width={plan.breite * k} height={plan.hoehe * k} viewBox={`0 0 ${plan.breite} ${plan.hoehe}`} aria-hidden="true" focusable="false">
      {koerper.map((b) => <Koerper key={b.id} {...b} rand={hochkant ? 0.4 : 1} />)}
      {raeume.map((r) => <path key={`${r.id}:${r.teil}`} className="gb-boden" data-an={an(r.id) ? "" : undefined} data-wahl={wahl === r.id ? "" : undefined} d={flaeche(r.pt, [[r.x0, 0, 0], [r.x1, 0, 0], [r.x1, TIEFE, 0], [r.x0, TIEFE, 0]])} fill={r.nr % 2 ? F.boden : "#263B47"} onClick={() => onRaum(r.id)} />)}
      {koerper.map((b) => <Weg key={b.id} d={linie(b.pt, [[b.x0 - 0.9, PFAD_Y, 0.03], [b.X + (hochkant ? 0.9 : 1.7), PFAD_Y, 0.03]])} />)}
      {treppen(plan).map((t) => <Weg key={t.id} d={t.d} />)}
      {koerper.slice(-1).map((b) => <Pfeil key={b.id} pt={b.pt} x={b.X + (hochkant ? 0.9 : 1.6)} />)}
      {raeume.map((r, i) => {
        const letzt = i === raeume.length - 1, pt = r.pt;
        const dinge = [...r.sichtbar.map((s) => ({ ...s, id: s.o.id })), ...r.gruppen.map((g) => ({ ...g, gruppe: true }))].sort((a, b) => a.x + a.y - b.x - b.y);
        return <g key={`${r.id}:${r.teil}`}>
          <g opacity={an(r.id) ? 1 : 0.55}><Moebel pt={pt} r={r} /></g>
          {dinge.map((d) => { const [x, y] = pt(d.x, d.y); return <g key={d.id} className="gb-ding" data-ding={d.id} opacity={an(d.id) ? 1 : 0.28} transform={`translate(${x} ${y})`} onClick={() => (d.gruppe ? onRaum(r.id, d.art) : onObjekt(d.id))}>
            <ellipse cx="0" cy="2" rx="34" ry="17" fill="#02080D" fillOpacity=".35" /><ellipse className="gb-ring" data-an={wahl === d.id ? "" : undefined} cx="0" cy="0" rx="36" ry="18" fill="none" stroke={d.gruppe ? "none" : { blockiert: F.rot, offen: F.gelb, ok: "#3FE0B0", ohne: F.stahl }[d.o.zustand]} strokeWidth="2" strokeDasharray={!d.gruppe && d.o.zustand === "ohne" ? "4 4" : undefined} />
            {d.gruppe ? d.objekte.slice(0, 3).map((o, n) => <g key={o.id} transform={`translate(${(n - 1) * 17} ${n === 1 ? 6 : 0}) scale(.62)`}><Figur o={o} /></g>) : <Figur o={d.o} />}</g>; })}
          {r.letzter && <><Trennung pt={pt} x={r.x1} /><Tuer pt={pt} x={r.x1} zu={r.zu} /></>}
          {!letzt && !hochkant && <g><Quader pt={pt} x={r.x1} y={0} dx={GANG} dy={PFAD_Y - 0.95} dz={TRENN} kante={F.rand} /><Quader pt={pt} x={r.x1} y={PFAD_Y + 0.95} dx={GANG} dy={TIEFE - PFAD_Y - 0.95} dz={TRENN} kante={F.rand} /></g>}
        </g>;
      })}
      {koerper.map((b) => <path key={b.id} d={linie(b.pt, [[b.x0, TIEFE, 0], [b.X, TIEFE, 0], [b.X, 0, 0]])} fill="none" stroke={F.rand} strokeOpacity=".6" strokeWidth="2" />)}
      {linien.map((l) => <path key={l.nach} className="gb-linie" d={bogen(l.a, l.b)} data-art={l.art} />)}
      {/* le toit s'ouvre à l'entrée (sans mouvement : il est déjà ouvert) */}
      {koerper.map((b) => <path key={b.id} className="gb-dach" d={flaeche(b.pt, [[b.x0, 0, WAND], [b.X, 0, WAND], [b.X, TIEFE, WAND], [b.x0, TIEFE, WAND]])} fill="#2F5870" stroke={F.rand} strokeWidth="2" />)}
    </svg>
  );
}
