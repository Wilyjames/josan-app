// HF-FUHRPARK-ÜBERGABE (18.11.2026) — le CSS de l'Akte, posé une fois dans <head>
// (patron de fuhrparkZieleStil.js : aucun fichier de plus dans dist/assets).
/** Le CSS de l'Akte, posé une fois (classes de la maison autour). */
export const FAHRZEUG_AKTE_CSS = `
.fz-akte-karte{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:6px;padding-top:6px;border-top:1px dashed var(--line,#e5e7eb);font-size:var(--fs-md)}
.fz-akte-letzte{flex:1 1 220px;min-width:0;color:var(--ink2,#334155)}
.fz-akte-leer{color:var(--mute,#64748b);font-style:italic}
.fz-akte-kopf{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:10px}
.fz-akte-kachel{border:1px solid var(--line,#e5e7eb);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:2px;min-width:0}
.fz-akte-kachel span{font-size:var(--fs-xs);text-transform:uppercase;letter-spacing:.04em;color:var(--mute,#64748b)}
.fz-akte-kachel b{font-size:var(--fs-md);overflow-wrap:anywhere}
.fz-akte-kachel small{font-size:var(--fs-sm);color:var(--mute,#64748b)}
.fz-akte-alarme{display:flex;flex-direction:column;gap:4px;margin:6px 0 10px}
.fz-akte-h{margin:14px 0 6px;font-size:var(--fs-md);text-transform:uppercase;letter-spacing:.05em}
.fz-akte-filter{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.fz-akte-chronik{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.fz-akte-chronik li{display:grid;grid-template-columns:130px 170px 1fr auto;grid-template-areas:"z t x k";gap:4px 10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--line,#eef0f3);font-size:var(--fs-md)}
.fz-akte-zeit{grid-area:z}.fz-akte-titel{grid-area:t}.fz-akte-text{grid-area:x}.fz-akte-k{grid-area:k;justify-self:end}
.fz-akte-filter .kf-chip{padding:4px 10px;font-size:var(--fs-xs);min-height:0}
.fz-akte-zeit{font-variant-numeric:tabular-nums;color:var(--mute,#64748b)}
.fz-akte-titel{font-weight:600}
.fz-akte-text{min-width:0;overflow-wrap:anywhere}
.fz-akte-plan{margin:0;padding-left:18px;font-size:var(--fs-md);display:flex;flex-direction:column;gap:4px}
.fz-akte-dl{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin:0 0 10px}
.fz-akte-dl div{display:flex;flex-direction:column;min-width:0}
.fz-akte-dl dt{font-size:var(--fs-xs);text-transform:uppercase;letter-spacing:.04em;color:var(--mute,#64748b)}
.fz-akte-dl dd{margin:0;font-size:var(--fs-md);overflow-wrap:anywhere}
.fz-akte-knoepfe{display:flex;flex-wrap:wrap;gap:6px}
.fz-fb-filter{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:8px 0}
.fz-fb-filter label{display:flex;flex-direction:column;gap:3px;font-size:var(--fs-sm);color:var(--mute,#64748b)}
.fz-fb-filter .inp{width:100%;box-sizing:border-box;min-height:36px}
.fz-akte-prot{display:flex;flex-direction:column;gap:8px;min-width:0}
.fz-akte-formular{margin:10px 0;padding:8px 10px;border:1px solid var(--line,#e5e7eb);border-radius:10px;font-size:var(--fs-md)}
.fz-akte-best{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:3px}
.fz-meine{margin-top:10px;padding-top:8px;border-top:1px dashed var(--line,#e5e7eb);font-size:var(--fs-md)}
.fz-meine-t{display:block;margin-bottom:4px}
.fz-meine-l{list-style:none;margin:0;padding:0}
.fz-meine-l li{display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:5px 0;border-bottom:1px solid var(--line,#eef0f3)}
@media (max-width:620px){
 .fz-akte-kopf{grid-template-columns:1fr 1fr}
 .fz-akte-chronik li{grid-template-columns:1fr auto;grid-template-areas:"z k" "t k" "x x";gap:2px 8px}
 .fz-akte-dl{grid-template-columns:1fr}
 .fz-fb-filter{grid-template-columns:1fr 1fr}
}`;

let cssDa = false;
/** Pose le CSS une fois, dans <head> (aucun fichier de plus dans dist/assets). */
export function fahrzeugAkteStil() {
  if (cssDa || typeof document === "undefined") return;
  cssDa = true;
  const st = document.createElement("style");
  st.setAttribute("data-fz-akte", "1");
  st.textContent = FAHRZEUG_AKTE_CSS;
  document.head.appendChild(st);
}
