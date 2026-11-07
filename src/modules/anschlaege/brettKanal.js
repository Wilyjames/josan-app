// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 2 — le Schwarzes Brett comme CANAL.
//  Référence : maquettes/team.html#ma (« Schwarzes Brett · nur lesen »,
//  « Aushänge der Firma », « Gelesen & verstanden »).
//  Un contexte, et rien d'autre : sous <BrettAlsKanal> (Team MA), le même
//  MaAnschlaege se montre en ligne de canal qui ouvre le fil en lecture
//  seule ; ailleurs (Heute), il reste la bannière d'avant. La signature
//  passe par la MÊME porte (alsGelesen) et la MÊME garde (quittiert).
// ============================================================
import { createContext, createElement } from "react";

export const BrettKanalKontext = createContext(false);

export const BRETT_KANAL_TEXT = Object.freeze({
  titel: "Schwarzes Brett",
  unter: "Aushänge der Firma",
  hinweis: "Aushänge der Firma. Bei einer Lesebestätigung tippst du auf „Gelesen & verstanden“.",
  fuss: "Schwarzes Brett · nur lesen",
  knopf: "Gelesen & verstanden",
});

const STIL_ID = "ma-brett-kanal-stil";
const CSS = `
.brk-zeile{display:flex;align-items:center;gap:12px;width:100%;min-height:var(--tap,48px);margin:0 0 var(--sp-3,12px);padding:10px 16px;border-radius:16px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;min-width:0}
.brk-zeile:focus-visible{outline:none;box-shadow:var(--ring)}
.brk-ic{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:var(--flaeche-tief);font-size:18px}
.brk-t{flex:1 1 auto;display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}
.brk-t b{font-weight:var(--fw-stark,700)}
.brk-t small{color:var(--tx-muted);font-size:var(--t-klein,13px)}
.brk-pfeil{flex:0 0 auto;color:var(--tx-muted)}
.brk-fenster{max-width:min(640px,100%);width:100%}
.brk-fenster .ma-anschlaege{margin:0;max-height:none}
.brk-fenster .ma-an-head{display:none}
.brk-hinweis{display:flex;gap:8px;align-items:flex-start;margin:0 0 12px;padding:10px 12px;border-radius:12px;background:var(--flaeche-tief);color:var(--tx-muted);font-size:var(--t-klein,13px);overflow-wrap:anywhere}
.brk-fuss{display:flex;justify-content:center;gap:8px;margin-top:12px;padding:10px;border-top:1px solid var(--linie);color:var(--tx-muted);font-size:var(--t-klein,13px);text-align:center;overflow-wrap:anywhere}
.brk-fenster [data-anker="team.ma.brett.gelesen"]{min-height:var(--tap,44px);padding:8px 14px;border-radius:12px;background:var(--brand,var(--tinte));color:var(--on-brand,var(--flaeche));font-weight:var(--fw-stark,700);text-decoration:none;white-space:normal}
`;
function stilEinsetzen() {
  if (typeof document === "undefined" || !document.head || document.getElementById(STIL_ID)) return;
  const st = document.createElement("style");
  st.id = STIL_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}

export function BrettAlsKanal({ children }) {
  stilEinsetzen();
  return createElement(BrettKanalKontext.Provider, { value: true }, children);
}
