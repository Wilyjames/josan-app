// PLANSPIEL 1222 · ville-passation (K5) — l'étage « Was Josan darf » (concept V2 §14.6) : un geste avance dans un couloir de cinq
// barrières ; il s'arrête à la première fermée, et elle dit pourquoi. On regarde seulement : rien n'est lancé, rien n'est réglé ici.
import { useState } from "react";
import { P, Huelle, Kiste, poly } from "./bau.jsx";

const FARBE = { auf: "#7FF0CC", zu: "#FFD08A", danach: "#5B7588" };
export function Schranke({ stand, hier, ziel = false }) {
  const f = ziel ? (hier ? "#7FF0CC" : "#5B7588") : FARBE[stand], [ax, ay] = P(0.86, 0.5), [bx, by] = P(0.86, 1);
  return (
    <svg className="vpa-raum" viewBox="0 0 180 142" aria-hidden="true" data-schranke={ziel ? "ziel" : stand}>
      <Huelle rand={f} hell={ziel ? hier : stand !== "danach"} tuer="keine" />
      <polygon points={poly([P(0.1, 0.4), P(0.98, 0.4), P(0.98, 0.72), P(0.1, 0.72)])} fill="#0A1823" />
      {ziel ? <Kiste u={0.55} v={0.12} w={0.3} t={0.2} h={24} f={hier ? "#0F5A45" : "#24394A"} o={hier ? "#7FF0CC" : "#3B5A70"} s={hier ? "#0B3F31" : "#17303F"} />
        : <g><path d={`M${bx} ${by}v-24`} stroke={f} strokeWidth="5" strokeLinecap="round" />{stand === "auf" ? <path d={`M${bx} ${by - 22}l10 -42`} stroke={f} strokeWidth="5" strokeLinecap="round" /> : <path d={`M${bx} ${by - 22}L${ax} ${ay - 22}`} stroke={f} strokeWidth="5" strokeLinecap="round" strokeDasharray={stand === "zu" ? undefined : "4 6"} />}</g>}
      {hier ? <Kiste u={0.34} v={0.45} w={0.22} t={0.2} h={16} f="#5B4B9A" o="#C9B8FF" s="#3C3168" /> : null}
    </svg>
  );
}
export default function Schranken({ schranken }) {
  const [wahl, setWahl] = useState(null);
  if (!schranken.length) return <p className="vpa-leise">Für dieses Haus kennt die App keinen Schritt, den Josan übernehmen könnte. Hier macht alles ein Mensch.</p>;
  const g = schranken.find((x) => x.id === wahl) || schranken[0];
  return (
    <div className="vpa-dossier">
      <div className="vpa-tueren" role="group" aria-label="Schritte in diesem Haus">
        {schranken.map((o) => <button type="button" key={o.id} aria-pressed={o.id === g.id} data-vp-geste={o.id} onClick={() => setWahl(o.id)}><b>{o.name}</b><span>{o.allein ? "darf Josan allein" : o.halt === 5 ? "wartet auf dich" : o.halt === 1 ? "eigene Regel" : "nur Vorschlag"}</span></button>)}
      </div>
      <p className="vpa-zeit"><b>{g.fazit}</b> {g.herkunft}</p>
      <ol className="vpa-flur" aria-label={`Fünf Schranken: ${g.name}`}>
        {g.barrieren.map((b, i) => <li key={b.titel} data-stand={b.stand === "zu" ? "wartet" : b.stand === "auf" ? "erledigt" : "spaeter"}><div className="vpa-stelle"><Schranke stand={b.stand} hier={g.halt === i + 1} /><b>{i + 1}. {b.titel}</b><span>{b.text}</span></div></li>)}
        <li><div className="vpa-stelle"><Schranke ziel hier={g.allein} /><b>Josan handelt</b><span>{g.allein ? "Der Weg ist frei." : "Bis hier kommt der Schritt heute nicht."}</span></div></li>
      </ol>
    </div>
  );
}
