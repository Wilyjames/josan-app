// PLANSPIEL 1222 · ville-passation (K5) — l'étage « Was hat es gebracht » : une décision suivie de la prévision jusqu'à l'euro, sept pièces
// dessinées à la suite (audit AU-8.7). Une porte fermée = ce qui manque. Le reste d'une décision à moitié faite se reprend ici, par la
// main existante, qui relit tout et refuse ce qui est déjà fait (AU-8.5).
import { useEffect, useRef, useState } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { Huelle, Kiste, Mensch, P, blatt } from "./bau.jsx";
import { NG } from "./modell.js";
import { faelleAus } from "./wirkung.js";

const Gesten = faul(() => import("../hand/HandGesten.jsx"), { still: true });   // un morceau qui manque après une pose : la page se recharge, la ville reste debout
const FARBE = { fertig: "#7FF0CC", hier: "#C9B8FF", offen: "#5B7588", fehlt: "#FFD08A", ungelesen: "#5B7588" };
const WORT = { fertig: "belegt", hier: "wartet auf Antwort", offen: "kommt danach", fehlt: "fehlt", ungelesen: NG };
/** Le meuble dit la pièce : tableau de prévision, dossier remis, réponse, lit de contrôle, chantier, preuve, caisse. */
function Zimmer7({ nr, stand, letzte }) {
  const f = FARBE[stand], ja = stand === "fertig", tafel = `M${P(0, 0.2, 32)}L${P(0, 0.75, 32)}L${P(0, 0.75, 12)}L${P(0, 0.2, 12)}z`;
  return <svg className="vp-raum" viewBox="0 0 180 142" aria-hidden="true" data-tuer={letzte ? undefined : ja ? "auf" : "zu"}>
    <Huelle rand={f} hell={ja || stand === "hier"} tuer={letzte ? "keine" : ja ? "auf" : "zu"} warn={stand === "fehlt"} />
    {nr === 1 ? <><path d={tafel} fill="#0D1D29" stroke={f} strokeWidth="1.2" /><path d={`M${P(0, 0.68, 15)}L${P(0, 0.5, 20)}L${P(0, 0.38, 18)}L${P(0, 0.26, 28)}`} fill="none" stroke={f} strokeWidth="2.5" /><Kiste u={0.4} v={0.4} w={0.35} t={0.25} h={12} /></> : null}
    {nr === 2 ? <><Kiste u={0.25} v={0.35} w={0.5} t={0.28} h={15} />{ja ? blatt(0.42, 0.4, 15.5) : null}</> : null}
    {nr === 3 ? <><Kiste u={0.2} v={0.2} w={0.5} t={0.2} h={18} />{ja ? <Mensch u={0.55} v={0.62} f={f} /> : <text x="96" y="92" textAnchor="middle" fontSize="22" fontWeight="700" fill={f}>?</text>}</> : null}
    {nr === 4 ? <>{[0, 1, 2].map((i) => <Kiste key={i} u={0.14 + i * 0.26} v={0.3} w={0.18} t={0.34} h={8} f={ja ? "#1C5A4A" : "#2F5670"} o={ja ? "#7FF0CC" : "#4C86A8"} />)}</> : null}
    {nr === 5 ? <><Kiste u={0.18} v={0.22} w={0.28} t={0.28} h={26} f="#A9772C" o="#FFD08A" s="#76521B" /><Kiste u={0.55} v={0.5} w={0.28} t={0.2} h={10} />{ja ? <Mensch u={0.42} v={0.78} f={f} /> : null}</> : null}
    {nr === 6 ? <><Kiste u={0.2} v={0.3} w={0.55} t={0.3} h={14} />{ja ? <>{blatt(0.3, 0.36, 14.5)}{blatt(0.52, 0.36, 14.5, "#7FF0CC")}</> : null}</> : null}
    {nr === 7 ? <><Kiste u={0.28} v={0.28} w={0.42} t={0.36} h={24} /><text x="90" y="80" textAnchor="middle" fontSize="20" fontWeight="700" fill={ja ? "#7FF0CC" : "#B3C3D0"}>€</text></> : null}
  </svg>;
}

/** `laden()` → les lignes du journal ou null ; lu à l'ouverture de l'étage. `schichten()` → l'état commun. */
export default function Wirkung({ laden, schichten, zelleIn = null, heute, hand = false, nachher = null, start = undefined }) {
  const [roh, setRoh] = useState(start), [wahl, setWahl] = useState(null), [raum, setRaum] = useState(null), [runde, setRunde] = useState(0), ort = useRef(null);
  useEffect(() => { if (!laden) return undefined; let da = true; Promise.resolve().then(laden).then((r) => { if (da) setRoh(r || null); }, () => { if (da) setRoh(null); }); return () => { da = false; }; }, [laden, runde]);
  if (roh === undefined) return <p className="vp-leise">Entscheidungen werden gelesen …</p>;
  const r = faelleAus(roh, { schichten: schichten ? schichten() : null, heute, zelleIn });
  if (!r) return <p className="vp-leise">Entscheidungen: {NG}. Dein Profil darf sie nicht sehen, oder der Verlauf antwortet gerade nicht.</p>;
  const ohne = r.ohneSchicht ? <p className="vp-leise">{r.ohneSchicht === 1 ? "1 Entscheidung gehört" : `${r.ohneSchicht} Entscheidungen gehören`} zu keiner einzelnen Schicht. Der Weg bis zum Euro lässt sich dort nicht verfolgen.</p> : null;
  if (!r.faelle.length) return <><p className="vp-leise">Noch keine Entscheidung zu einer Schicht. Sobald du etwas übernimmst, siehst du hier, was daraus wird.</p>{ohne}</>;
  const c = r.faelle.find((x) => x.id === wahl) || r.faelle[0], auto = c.raeume.findIndex((x) => x.stand !== "fertig"), i = raum == null ? Math.max(0, auto) : raum, x = c.raeume[i];
  return <div className="vp-doss">
    <div className="vp-tueren" role="group" aria-label="Entschiedene Schichten">{r.faelle.map((o) => <button type="button" key={o.id} aria-pressed={o.id === c.id} data-eng={o.eng ? "" : undefined} data-vp-fall={o.id} onClick={() => { setWahl(o.id); setRaum(null); }}>
      <b>{o.titel}</b><span>{[o.zeit, o.stunden].filter(Boolean).join(" · ") || "nicht gelesen"}</span><span className="vp-punkte" aria-hidden="true">{o.raeume.map((y) => <i key={y.titel} style={{ background: FARBE[y.stand] }} />)}</span></button>)}</div>
    <p className="vp-zeit"><b>{c.fertig} von 7</b> belegt.{c.mal > 1 ? ` ${c.mal}-mal daran gearbeitet.` : ""} Eine gelungene Aktion belegt nur ihren eigenen Raum.</p>
    <div className="vp-paar">
      <ol className="vp-flur" aria-label="Von der Vorhersage bis zum Euro">{c.raeume.map((y, n) => <li key={y.titel} data-stand={y.stand === "fertig" ? "erledigt" : y.stand === "fehlt" ? "hakt" : y.stand}>
        <button type="button" aria-pressed={n === i} data-vp-sieben={n + 1} data-stand7={y.stand} onClick={() => { setRaum(n); if (window.innerWidth < 800) requestAnimationFrame(() => { if (ort.current) ort.current.scrollIntoView({ block: "center" }); }); }}><Zimmer7 nr={n + 1} stand={y.stand} letzte={n === 6} /><b>{y.titel}</b><span>{WORT[y.stand]}</span></button></li>)}</ol>
      <aside className="vp-zimmer" ref={ort} aria-label={x.titel} data-vp-zimmer7={i + 1}>
        <h4>{x.titel}</h4><p data-eng={x.stand === "fehlt" ? "" : undefined}>{x.text}</p>
        {c.rest ? <div className="vp-wieder" data-vp-rest=""><h5>Nur zum Teil gemacht</h5>
          <p><b>Fertig, bleibt so:</b> {c.rest.fertig.join(", ") || "nichts"}.</p>{c.rest.fehler.length ? <p data-eng=""><b>Hier hielt es an:</b> {c.rest.fehler.join(", ")}.</p> : null}{c.rest.still.length ? <p><b>Steht still:</b> {c.rest.still.join(", ")}.</p> : null}
          <p className="vp-leise">Mach nur den Rest. Vor jedem Schritt wird neu gelesen. Was schon fertig ist, wird nicht noch einmal gemacht.</p></div> : null}
        {hand && c.objekt && (c.rest || !c.objekt.besetzt) ? <Gesten objekt={c.objekt} onFertig={() => setTimeout(() => { setRunde((n) => n + 1); if (nachher) nachher(); }, 1200)} /> : null}
      </aside>
    </div>{ohne}
  </div>;
}
