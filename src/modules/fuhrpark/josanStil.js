// HF-FUHRPARK-ÜBERGABE (18.11.2026) — le CSS du formulaire Josan, posé une fois dans <head>
// (patron de fuhrparkZieleStil.js : aucun fichier de plus dans dist/assets).
export const JOSAN_CSS = `
.jf-sheet{max-width:860px}
.modal.jf-sheet>.modal-h .m-x{color:inherit}
.jf-kopf{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid var(--gold,#b08d3c);padding-bottom:8px;margin-bottom:8px}
.jf-logo{height:52px;width:auto}
.jf-firma{display:flex;flex-direction:column;align-items:flex-end;font-size:var(--fs-sm);text-align:right;gap:1px}
.jf-titel{margin:6px 0 0;font-size:var(--fs-2xl)}
.jf-unter{margin:2px 0 8px;font-size:var(--fs-md);color:var(--tx-muted)}
.jf-ab{border:1px solid var(--line,#e5e7eb);border-radius:10px;padding:10px 12px;margin:10px 0}
.jf-ab h4{margin:0 0 8px;font-size:var(--fs-md)}
.jf-zeile{display:grid;grid-template-columns:230px 1fr;gap:6px 12px;align-items:center;padding:4px 0}
.jf-l{font-size:var(--fs-md);font-weight:600}
.jf-w{display:flex;flex-direction:column;gap:3px;min-width:0}
.jf-w .inp{width:100%;box-sizing:border-box}
.jf-kurz{max-width:120px}
.jf-reihe{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;padding:3px 0}
.jf-kreuz{display:inline-flex;gap:6px;align-items:center;font-size:var(--fs-md);min-height:32px;cursor:pointer}
.jf-kreuz input{width:20px;height:20px;margin:0}
.jf-hinweis{font-size:var(--fs-sm);margin:0 0 6px;color:var(--mute,#64748b)}
.jf-matrix{display:flex;flex-direction:column}
.jf-mz{display:grid;grid-template-columns:1fr 92px 92px 92px;align-items:center;border-bottom:1px solid var(--line,#eef0f3);min-height:38px;font-size:var(--fs-md)}
.jf-mk{font-size:var(--fs-xs);text-transform:uppercase;letter-spacing:.03em;color:var(--mute,#64748b);text-align:center}
.jf-zelle{display:flex;justify-content:center;align-items:center;min-height:38px;cursor:pointer}
.jf-zelle input{width:20px;height:20px;margin:0}
.jf-recht p{font-size:var(--fs-md);line-height:1.45;margin:0 0 8px}
.jf-pflicht{display:flex;flex-direction:column;gap:4px;border-top:1px dashed var(--line,#e5e7eb);padding-top:8px}
.jf-sig{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0}
.jf-sig-zu{border:1px dashed var(--line,#cbd5e1);border-radius:8px;min-height:150px;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px;font-size:var(--fs-md);color:var(--mute,#64748b)}
.jf-fuss{font-size:var(--fs-xs);color:var(--mute,#64748b);text-align:center;margin:6px 0 10px}
@media screen{[data-theme=dark] :is(.jf-unter,.jf-hinweis,.jf-mk,.jf-fuss,.jf-sig-zu){color:var(--tx-muted)}[data-theme=dark] :is(.jf-ab,.jf-mz,.jf-pflicht,.jf-sig-zu){border-color:var(--linie)}}
@media (max-width:620px){
 .jf-zeile{grid-template-columns:1fr}
 .jf-mz{grid-template-columns:1fr 60px 60px 60px}
 .jf-mk span{font-size:var(--fs-xxs)}
 .jf-sig{grid-template-columns:1fr}
 .jf-logo{height:40px}
 .jf-firma{font-size:var(--fs-xs)}
}`;
let da = false;
export function josanStil() {
  if (da || typeof document === "undefined") return;
  da = true;
  const st = document.createElement("style");
  st.setAttribute("data-josan-formular", "1");
  st.textContent = JOSAN_CSS;
  document.head.appendChild(st);
}
