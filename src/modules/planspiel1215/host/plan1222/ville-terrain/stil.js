// PLANSPIEL 1222 · ville-terrain (K8) — la feuille du chemin. Les couleurs de la ville (docs/planspiel-1215/plan/p3-karte.js), de nuit partout :
// la même ville au bureau et sur le téléphone. rem seulement, 1px pour un trait ; toute couleur a aussi son mot.
export const FARBE = Object.freeze({ mitarbeiter: "#FFD27A", sakra: "#F5A66B", ok: "#3FE0B0", info: "#9FEAFF", offen: "#FFB547", warn: "#FFB547", gefahr: "#FF8A80", ungemessen: "#8FA6BC", kommt: "#8FA6BC", abgelehnt: "#FF8A80" });
export const WEG_CSS = `
.vt-weg{container-type:inline-size;color:#D5E3EE;font-family:var(--jf);line-height:1.4;min-width:0}
.vt-weg *{box-sizing:border-box}
.vt-karte{border:1px solid #1D3549;border-radius:1rem;background:#0A1826;padding:.875rem;min-width:0}
.vt-karte h3{margin:0;color:#F2F7FA;font-size:var(--fs-lg,1.0625rem);line-height:1.25}
.vt-karte .vt-unter{margin:.125rem 0 0;color:#B9CEDC;font-size:var(--fs-sm,.875rem)}
.vt-teile{display:grid;gap:.875rem;margin-top:.625rem}
.vt-bild{display:block;width:100%;max-width:26rem;height:auto;margin:0 auto}
.vt-bild text{font-family:inherit}
.vt-naechst{border:1px solid #FFB547;border-radius:.875rem;background:#13283A;padding:.75rem}
.vt-naechst[data-ruhe]{border-color:#2E7D6B}
.vt-naechst small{display:block;color:#FFD27A;font-size:var(--fs-sm,.875rem);font-weight:700}
.vt-naechst[data-ruhe] small{color:#3FE0B0}
.vt-naechst b{display:block;color:#F2F7FA;font-size:var(--fs-lg,1.0625rem)}
.vt-naechst p{margin:.125rem 0 0;font-size:var(--fs-sm,.875rem)}
.vt-felder{margin:0;display:grid;grid-template-columns:minmax(0,7.5rem) minmax(min(6rem,50%),1fr);gap:.375rem .75rem;font-size:var(--fs-sm,.875rem)}
.vt-felder dt{color:#8FA6BC}.vt-felder dd{margin:0;color:#F2F7FA;overflow-wrap:anywhere}
.vt-weg button.vt-knopf.vt-knopf{min-height:2.75rem;padding:.5rem 1rem;border:1px solid #2A4A61;border-radius:.75rem;background:#13283A;color:#F2F7FA;font:inherit;font-size:var(--fs-sm,.875rem);font-weight:700;cursor:pointer}
.vt-weg button.vt-knopf.vt-knopf[data-haupt]{margin-top:.625rem;background:#FFD27A;border-color:#FFD27A;color:#0A1826}
.vt-weg button.vt-knopf.vt-knopf[aria-pressed="true"]{border-color:#5FC3E4;background:#1C3A50}
.vt-knopf:focus-visible,.vt-suche:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
.vt-reihe{display:flex;flex-wrap:wrap;gap:.375rem;margin:.5rem 0 0}
.vt-namen{max-height:11rem;overflow:auto;padding:.125rem}
.vt-weg input.vt-suche.vt-suche{width:100%;min-height:2.75rem;margin-top:.5rem;padding:.5rem .75rem;border:1px solid #2A4A61;border-radius:.75rem;background:#0E2133;color:#F2F7FA;font:inherit}
.vt-suche::placeholder{color:#8FA6BC}
.vt-schirmleser{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container (min-width:38rem){.vt-teile{grid-template-columns:minmax(0,26rem) minmax(0,1fr);align-items:start;gap:1.25rem}.vt-teile>.vt-rechts{position:sticky;top:.5rem}}
.vt-rechts{display:grid;gap:.875rem;min-width:0}
`;
