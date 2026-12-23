// PLANSPIEL 1222 · ville-passation (K5) — « Wer trägt es jetzt » : deux bureaux, les dossiers posés sur celui qui les porte. Un dossier
// n'est dessiné qu'une fois, donc sur un seul bureau. Et la porte rouge « Eilt » : droit à la direction, par la main existante.
import { useState } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { Kiste, Mensch, P, poly } from "./bau.jsx";
import { NG, datumText } from "./modell.js";
import { eilAktion } from "./traeger.js";

const Uebernehmen = faul(() => import("../hand/HandUebernehmen.jsx"), { still: true });   // jamais lazy() nu : voir FaulerBildschirm.jsx
const FACH = 6;
function Tisch({ x, da, offen, fertig, titel }) {
  const rand = da ? "#C9B8FF" : "#3B5A70";
  return <g transform={`translate(${x} 0)`}>
    <polygon points={poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)])} fill={da ? "#1C3648" : "#132633"} stroke={rand} strokeWidth="1.5" />
    <Kiste u={0.12} v={0.12} w={0.72} t={0.5} h={14} />
    {Array.from({ length: Math.min(FACH, offen || 0) }, (_, i) => <g key={i} transform="translate(0 -14)"><Kiste u={0.18 + (i % 3) * 0.21} v={0.16 + Math.floor(i / 3) * 0.22} w={0.14} t={0.13} h={9} f="#A9772C" o="#FFD08A" s="#76521B" /></g>)}{/* garde:null-ok : pas lu = rien de dessiné, et la phrase dit « nicht gelesen » */}
    {Array.from({ length: Math.min(4, fertig || 0) }, (_, i) => <Kiste key={`f${i}`} u={0.2 + i * 0.19} v={0.78} w={0.13} t={0.12} h={8} f="#1C5A4A" o="#7FF0CC" s="#123F34" />)}{/* garde:null-ok : idem */}
    {da ? <Mensch u={0.95} v={0.55} f="#C9B8FF" /> : <ellipse cx={P(0.95, 0.55)[0]} cy={P(0.95, 0.55)[1]} rx="9" ry="4" fill="none" stroke="#5B7588" strokeDasharray="3 3" />}
    <text x="90" y="154" textAnchor="middle" fontSize="13" fontWeight="700" fill="#F2F7FA">{titel}</text>
  </g>;
}
export default function Traeger({ p, name }) {
  const t = p.traeger; if (!t || p.lohn) return null;
  const beiVertretung = !!p.an && t.wer === p.an, n = p.offen, f = p.erledigt ? p.erledigt.length : null, seit = t.seit ? ` seit ${datumText(t.seit)}` : "";
  const satz = t.wer == null ? `Wer es jetzt trägt: ${NG}.` : t.liegt ? `Niemand vertritt. Alles bleibt bei ${name(p.von)} liegen.`
    : p.phase === "geplant" ? `Noch trägt es ${name(p.von)}. Ab ${datumText(p.beginn)} ${p.an ? `trägt es ${name(p.an)}` : "trägt es niemand"}.`
      : p.phase === "zurueck" ? `Offenes trägt wieder ${name(p.von)}${seit}. Was fertig ist, bleibt bei ${name(t.fertigBei)} eingetragen.` : `Jetzt trägt es ${name(p.an)}${seit}.`;
  return <div className="vp-traeger" data-vp-traeger={t.wer || ""} data-wechsel={t.wechsel == null ? "" : t.wechsel}>
    <h5>Wer trägt es jetzt</h5>
    {p.an ? <svg viewBox="0 36 400 126" role="img" aria-label={satz}>
      <Tisch x={0} da={!beiVertretung} offen={beiVertretung ? 0 : n} fertig={0} titel={name(p.von)} />
      <Tisch x={220} da={beiVertretung} offen={beiVertretung ? n : 0} fertig={t.fertigBei === p.an ? f : 0} titel={name(p.an)} />
      <path d="M176 118h44" stroke={t.wechsel ? "#C9B8FF" : "#5B7588"} strokeWidth="3" strokeDasharray={t.wechsel ? undefined : "5 5"} /><path d={p.phase === "zurueck" ? "M176 118l9 -6v12z" : "M220 118l-9 -6v12z"} fill={t.wechsel ? "#C9B8FF" : "#5B7588"} />
    </svg> : null}
    <p>{satz}</p>
    <p className="vp-leise">{t.wechsel === 1 ? "Jedes Dossier hat genau einmal die Hand gewechselt. Es liegt nie bei zweien." : t.wechsel === 0 ? "Noch kein Dossier hat die Hand gewechselt." : ""}</p>
  </div>;
}
/** Les urgences : une porte rouge vers la direction. `hand` : la main existante est là (sinon la porte mène au bâtiment). */
export function Eilt({ p, heute, hand, springen }) {
  const [wahl, setWahl] = useState(null), l = p.eilig;
  if (p.phase !== "laeuft" || !l || !l.length) return null;
  const z = l.find((x) => x.id === wahl);
  return <div className="vp-eilt" data-vp-eilt={l.length}>
    <h5>Eilt: direkt zur Geschäftsführung</h5>
    <p>Kritische Aufgaben warten nicht auf die Vertretung. Wie viele Stunden daran hängen, spielt keine Rolle.</p>
    <div className="vp-tueren" role="group" aria-label="Kritische Aufgaben">{l.map((e) => <button type="button" key={e.id} aria-pressed={e.id === wahl} data-eng="" data-vp-eil={e.id} onClick={() => (hand ? setWahl(e.id === wahl ? null : e.id) : springen("prof.chefin"))}><b>{e.name}</b><span>{e.schritt}</span></button>)}</div>
    {z && hand ? <Uebernehmen key={z.id} eingebettet titel="An die Geschäftsführung" aktionen={[eilAktion(z, heute)]} onZu={() => setWahl(null)} /> : null}
  </div>;
}
