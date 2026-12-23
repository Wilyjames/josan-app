// VILLE-FRISTEN — la feuille du paquet : les jetons et composants de design/ (sans la refonte de l'ancienne ville) plus nos quelques lignes. Aucun px sauf 1px.
import { JETONS_CSS, BAUTEILE_CSS } from "../design/bauteile.css.js";
import { handStilSetzen } from "../hand/stil.js";

export const STIL_ID = "ps1215-ville-fristen";
export const FRISTEN_CSS = `
/* notre place est remise après chaque nouveau dessin du panneau : sans cela, le navigateur « compense » et le panneau file vers le bas */
.ps1215 .pl-blatt-i{overflow-anchor:none}
.vf{margin:0 0 var(--psd-a4);font-family:var(--jf);color:var(--psd-text);font-size:var(--psd-t-text);line-height:1.5}
.vf-kopf{display:flex;flex-wrap:wrap;gap:var(--psd-a1) var(--psd-a3);align-items:baseline;justify-content:space-between;margin:0 0 var(--psd-a2)}
.vf-kopf h3{margin:0;font-size:var(--psd-t-titel);line-height:1.3;font-weight:700;color:var(--psd-tinte)}
.vf .vf-satz{margin:0 0 var(--psd-a2);max-width:62ch}
.vf .vf-leise{margin:var(--psd-a2) 0 0;color:var(--psd-leise);font-size:var(--psd-t-neben);max-width:62ch;overflow-wrap:anywhere}
.vf-liste{list-style:none;margin:0;padding:0}
.vf-liste>li{border-top:1px solid var(--psd-linie)}
.vf .vf-z{appearance:none;display:grid;grid-template-columns:auto minmax(0,1fr);gap:.125rem var(--psd-a3);width:100%;min-height:var(--psd-ziel);padding:var(--psd-a3) 0;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}
.vf .vf-z>.psd-zeichen{margin-top:.375rem}
.vf .vf-z b{display:block;font-weight:600;color:var(--psd-tinte);overflow-wrap:anywhere}
.vf .vf-z span{display:block;font-size:var(--psd-t-neben);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.vf .vf-z .vf-rest{color:var(--psd-leise)}
.vf .vf-z[data-zustand="dringend"] .vf-rest{color:var(--psd-spaet);font-weight:600}
@media (hover:hover){.vf .vf-z:hover b{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em}}
.vf .vf-z:focus-visible,.vf-feld input:focus-visible,.vf-mehr>summary:focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
.vf-mehr>summary{min-height:var(--psd-ziel);display:flex;align-items:center;cursor:pointer;color:var(--psd-wahl);font-weight:600;font-size:var(--psd-t-neben)}
.vf .psd-knopf{padding:var(--psd-a2) var(--psd-a4);border:1px solid var(--psd-rand);background:transparent;color:var(--psd-tinte)}
.vf .psd-knopf[data-art="haupt"]{background:var(--psd-haupt);border-color:var(--psd-haupt);color:var(--psd-haupttx)}
.vf .psd-knopf[data-art="still"]{border-color:transparent;color:var(--psd-wahl);padding-inline:0}
.vf .psd-knopf[data-art="zeichen"]{border-color:transparent;padding:0}
.vf .psd-knopf[aria-disabled="true"]{background:var(--psd-hoch);border-color:var(--psd-linie);color:var(--psd-leise)}
.vf-innen{padding:0 0 var(--psd-a4);display:grid;gap:var(--psd-a3)}
.vf .vf-innen p{margin:0;max-width:62ch}
.vf-objekt{display:grid;gap:var(--psd-a2)}
.vf-objekt>strong{font-size:var(--psd-t-neben);color:var(--psd-tinte)}
.vf-accord{margin-top:var(--psd-a2);padding-left:var(--psd-a3);border-left:1px solid var(--psd-rand);font-size:var(--psd-t-neben);display:grid;gap:var(--psd-a2)}
.vf-accord[data-vf-accord="neu"]{border-left-color:var(--psd-spaet)}
.vf-accord ul{list-style:none;margin:0;padding:0}
.vf-accord li{overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.vf-accord :is(s,span){color:var(--psd-leise)}
.vf-accord strong{color:var(--psd-tinte)}
.vf-accord p{margin:0}
.vf-nur-ton{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
.vf-neu{margin:0 0 var(--psd-a3);padding:var(--psd-a3) 0;border-top:1px solid var(--psd-linie)}
.vf-neu h4,.vf-bescheid h4{margin:0 0 var(--psd-a1);font-size:var(--psd-t-text);font-weight:700;color:var(--psd-tinte)}
.vf-neu ul{list-style:none;margin:0 0 var(--psd-a2);padding:0}
.vf .vf-neu li>button{appearance:none;display:block;width:100%;min-height:var(--psd-ziel);padding:var(--psd-a2) 0;border:0;background:none;color:var(--psd-text);font:inherit;font-size:var(--psd-t-neben);text-align:start;cursor:pointer;overflow-wrap:anywhere}
.vf-neu li b{display:block;color:var(--psd-tinte)}
.vf-neu li>button:focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
.vf-neu p{margin:0 0 var(--psd-a2);font-size:var(--psd-t-neben)}
.vf-bescheid{border-top:1px solid var(--psd-linie);padding-top:var(--psd-a3);display:grid;gap:var(--psd-a2)}
.vf-stufen{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:var(--psd-a1) var(--psd-a4);font-size:var(--psd-t-neben);color:var(--psd-leise)}
.vf-stufen>li{display:inline-flex;align-items:center;gap:.375rem}
.vf-stufen>li[data-da]{color:var(--psd-tinte)}
.vf-felder{display:grid;gap:var(--psd-a3);grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));margin:var(--psd-a2) 0}
.vf-feld{display:grid;gap:var(--psd-a1);font-size:var(--psd-t-neben)}
.vf-feld input{font:inherit;font-size:max(1rem,var(--fs-lg,1rem));color:inherit;color-scheme:inherit;background:var(--psd-druck,transparent);border:1px solid var(--psd-rand);border-radius:.5rem;min-height:2.75rem;padding:0 .75rem;width:100%;box-sizing:border-box}
.vf-haus text{font:600 .8125rem/1 var(--jf);fill:#FFB547;paint-order:stroke;stroke:#08121B;stroke-width:.25rem;stroke-linejoin:round;text-anchor:middle}
.vf-haus path{fill:#FFB547;stroke:#08121B;stroke-width:.125rem;paint-order:stroke}
`;
export function stilSetzen(dok = typeof document !== "undefined" ? document : null) {
  if (!dok || !dok.head) return;
  handStilSetzen(dok);
  if (dok.getElementById(STIL_ID)) return;
  const s = dok.createElement("style"); s.id = STIL_ID; s.textContent = JETONS_CSS + BAUTEILE_CSS + FRISTEN_CSS; dok.head.appendChild(s);
}
