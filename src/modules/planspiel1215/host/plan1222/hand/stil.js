// PLAN 1222 · HAND — la petite feuille de la carte (jetons de design/ seulement ; aucune animation ; aucun px sauf 1px).
export const HAND_STIL_ID = "ps1215-plan1222-hand";
export const HAND_CSS = `
.hd-satz{margin:0 0 var(--psd-a3,.75rem);font-weight:600}
.hd-liste{list-style:none;margin:0;padding:0}
.hd-pas{padding:var(--psd-a3,.75rem) 0;border-top:1px solid var(--psd-linie,currentColor)}
.hd-pas:first-child{border-top:0;padding-top:0}
.hd-pas p{margin:var(--psd-a1,.25rem) 0 0;overflow-wrap:anywhere}
.hd-pas .psd-gesten{margin-top:var(--psd-a2,.5rem)}
.hd-pas-kopf{display:flex;flex-wrap:wrap;gap:var(--psd-a2,.5rem);justify-content:space-between;align-items:baseline}
.hd-tagebuch{padding:var(--psd-a4,1rem);min-width:0}
.hd-tagebuch .hd-pas p{font-size:var(--psd-t-neben,.875rem)}
.hd-neben,.hd-leise{color:var(--psd-leise,inherit);font-size:var(--psd-t-neben,.875rem)}
.hd-grund{font-size:var(--psd-t-neben,.875rem)}
.hd-schirm{display:inline-flex;flex-wrap:wrap;gap:var(--psd-a2,.5rem);align-items:center}
.hd-form{display:grid;gap:var(--psd-a4,1rem)}
.hd-feld{display:grid;gap:var(--psd-a1,.25rem);border:0;margin:0;padding:0;min-width:0}
.hd-feld>label,.hd-feld>legend{font-size:var(--psd-t-neben,.875rem);padding:0}
.hd-feld input{font:inherit;color:inherit;color-scheme:inherit;background:var(--psd-druck,transparent);border:1px solid var(--psd-rand,currentColor);border-radius:.5rem;min-height:2.75rem;padding:0 .75rem;width:100%;box-sizing:border-box}
.hd-feld input:focus-visible,.hd-wahl button:focus-visible{outline:.125rem solid var(--psd-wahl,currentColor);outline-offset:.125rem}
.hd-wahl{display:flex;flex-wrap:wrap;gap:var(--psd-a2,.5rem)}
.hd-wenn{display:grid;gap:var(--psd-a2,.5rem);min-width:0}.hd-wenn p{margin:0}
.hd-hand{margin:var(--psd-a1,.25rem) 0 0;padding-left:1.25rem;font-size:var(--psd-t-neben,.875rem)}
.hd-innen{display:grid;gap:var(--psd-a2,.5rem);margin-top:var(--psd-a3,.75rem);min-width:0}
.hd-plaetze{list-style:none;margin:0;padding:0;display:grid;gap:var(--psd-a2,.5rem)}
.hd-plaetze .psd-knopf.psd-knopf.psd-knopf{width:100%;justify-content:space-between;text-align:left}
.hd-auswahl{list-style:none;margin:var(--psd-a1,.25rem) 0 0;padding:0;max-height:16rem;overflow:auto}
`;
export function handStilSetzen(dok = typeof document !== "undefined" ? document : null) {
  if (!dok || !dok.head || dok.getElementById(HAND_STIL_ID)) return;
  const s = dok.createElement("style"); s.id = HAND_STIL_ID; s.textContent = HAND_CSS; dok.head.appendChild(s);
}
