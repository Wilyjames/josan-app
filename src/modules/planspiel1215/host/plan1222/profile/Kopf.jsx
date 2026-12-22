// PLANSPIEL · PLAN 1222 · profile/Kopf.jsx — l'ouverture vue par la direction : « Zuerst » et un seul rang de quatre indicateurs au-dessus de la
// ville. Chaque indicateur ouvre son détail dans le panneau de la ville (KopfBlatt.jsx) ; la ville reste entière. Rien n'est calculé ici.
import { Zeichen } from "../design/Bauteile.jsx";

const CSS = `
.ps1215-platz>.p22-kopf{order:-1;box-sizing:border-box;padding:var(--psd-a2) .75rem 0}
.ps1215-platz:has(>.p22-kopf)>:has(>.ps-motor[data-motor-kopf="alarm"]){order:-2}
.ps1215-platz:has(>.p22-kopf){--psd-stadt-h:clamp(24rem,calc(100dvh - 9.5rem - var(--p22h-h,4.5rem)),76rem)}
.ps1215-platz>.p22-kopf{container-type:inline-size}
.p22-kopf .p22h{margin:0 0 var(--psd-a2);padding:0;color:var(--psd-text);font-family:var(--jf)}
.p22-kopf .p22h button{box-sizing:border-box;min-width:0;margin:0;min-height:var(--psd-ziel);border:1px solid var(--psd-linie);background:var(--psd-flaeche);color:inherit;font:inherit;text-align:start;cursor:pointer}
.p22-kopf .p22h button:focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
.p22-kopf .p22h button[aria-expanded="true"]{border-color:var(--psd-wahl);background:var(--psd-wahlfl)}
.p22h{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,2.65fr);gap:var(--psd-a2)}
.p22h-erst{display:flex;flex-direction:column;justify-content:center;padding:var(--psd-a2) var(--psd-a3);border-radius:var(--psd-r-knopf)}
.p22h-reihe{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--psd-a2);margin:0;padding:0;list-style:none}
.p22h-reihe>li{display:grid;min-width:0}
.p22h-k{display:flex;flex-direction:column;justify-content:center;padding:var(--psd-a2) var(--psd-a3);border-radius:var(--psd-r-knopf)}
.p22h-name{display:flex;align-items:center;gap:var(--psd-a1);font-size:var(--psd-t-klein);line-height:1.35;color:var(--psd-leise)}
.p22h-wert{font-size:var(--psd-t-titel);line-height:1.25;font-weight:700;color:var(--psd-tinte);font-variant-numeric:tabular-nums;overflow-wrap:break-word;hyphens:auto}
.p22h-neben{font-size:var(--psd-t-klein);line-height:1.35;color:var(--psd-text)}
.p22h-k[data-ungelesen] .p22h-wert{font-size:var(--psd-t-neben);font-weight:500;color:var(--psd-leise)}
@media (max-width:47.5rem){.ps1215-platz>.p22-kopf{padding:var(--psd-a1) .5rem 0}.ps1215-platz:has(>.p22-kopf){--psd-stadt-h:clamp(24rem,calc(100dvh - 12.25rem - var(--p22h-h,6.5rem)),76rem)}.p22h{grid-template-columns:minmax(0,1fr);gap:var(--psd-a1)}.p22h-reihe{gap:var(--psd-a1);grid-template-columns:minmax(0,1.12fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.08fr)}.p22h-erst{flex-flow:row wrap;align-items:baseline;justify-content:flex-start;column-gap:var(--psd-a2);padding-block:var(--psd-a1)}.p22h-erst>.p22h-neben{flex:1 0 100%}.p22h-k{padding:var(--psd-a1);justify-content:flex-start}.p22h-k>.p22h-name{gap:.1875rem}.p22h-k .p22h-neben{display:none}.p22h-wert{font-size:var(--psd-t-neben)}.p22h-erst .p22h-wert{font-size:var(--psd-t-text)}}
@container (max-width:21rem){.p22-kopf .p22h-reihe{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
function Zuerst({ z, laedt, offen, onWahl }) {
  const text = !z ? (laedt ? "wird gelesen" : "nicht gelesen") : z.art === "nichts" ? (z.fehlt.length ? "Keine bedrohte Schicht gelesen" : "Keine Baustelle ist bedroht") : z.name;
  const unter = !z || z.art === "nichts" ? (z && z.fehlt.length ? `Nicht gelesen: ${z.fehlt.join(", ")}` : null) : `${z.text} · ${z.stundenText}${z.vorlaeufig ? " · wird noch gelesen" : ""}`;
  const innen = <><span className="p22h-name">Zuerst</span><strong className="p22h-wert">{text}</strong>{unter ? <span className="p22h-neben">{unter}</span> : null}</>;
  return z && z.art !== "nichts" ? <button type="button" className="p22h-erst" data-kopf="zuerst" aria-expanded={offen} onClick={() => onWahl("zuerst")}>{innen}</button> : <div className="p22h-erst" data-kopf="zuerst" role="status">{innen}</div>;
}
export default function Kopf({ m, offen = null, onWahl }) {
  return (
    <section className="p22h" aria-label="Lage auf einen Blick"><style>{CSS}</style>
      <Zuerst z={m.zuerst} laedt={m.laedt} offen={offen === "zuerst"} onWahl={onWahl} />
      <ul className="p22h-reihe">{m.kacheln.map((x) => <li key={x.id}><button type="button" className="p22h-k" data-kopf={x.id} data-ungelesen={x.gelesen ? undefined : ""} aria-expanded={offen === x.id} onClick={() => onWahl(x.id)}>
        <span className="p22h-name"><Zeichen zustand={x.zustand} />{x.name}</span><strong className="p22h-wert">{x.wert}</strong>{x.neben ? <span className="p22h-neben">{x.neben}</span> : null}</button></li>)}</ul>
    </section>
  );
}
