// ============================================================
//  V2 · ÉCRANS · stil.js — la feuille des ajouts V2 (préfixe v2e-). Seulement les jetons de l'app (--flaeche, --grund,
//  --linie*, --tinte, --tx-*, --akzent*, --st-*), donc crème et or en clair, charbon et or en sombre, par eux.
//  Aucune unité px hors 1px ; aucune couleur seule ne porte un statut (icône + mot, toujours).
//  Chaque ajout porte le cadre pointillé or et la marque « neu · V2 » (MAQUETTE.md, principe).
// ============================================================
export const V2E_CSS = `
.v2e{display:flex;flex-direction:column;gap:.75rem;min-width:0;color:var(--tinte);box-sizing:border-box;container-type:inline-size;container-name:v2e}
.v2e *,.v2e *::before,.v2e *::after{box-sizing:border-box}
.ps1215-tor .v2e{--linie-weich:var(--linie)}
.v2e p{margin:0}
.v2e h2,.v2e h3{margin:0;font-weight:700;line-height:1.25;letter-spacing:-.01em;color:var(--tinte)}
.v2e h2{font-size:var(--fs-xl)}
.v2e h3{font-size:var(--fs-md)}
.v2e-karte{position:relative;display:flex;flex-direction:column;gap:.625rem;min-width:0;padding:1.125rem 1.25rem;border:1px solid var(--linie-weich);border-radius:1.125rem;background:var(--flaeche);box-shadow:0 .0625rem .125rem color-mix(in srgb,var(--tinte) 6%,transparent),0 .625rem 1.75rem color-mix(in srgb,var(--tinte) 7%,transparent)}
.v2e-karte[data-held]{background:linear-gradient(135deg,color-mix(in oklab,var(--akzent) 12%,var(--flaeche)) 0%,var(--flaeche) 60%)}
.v2e-karte[data-held]::before{content:"";position:absolute;inset:0 0 auto 0;height:.1875rem;border-radius:1.125rem 1.125rem 0 0;background:linear-gradient(90deg,var(--akzent),color-mix(in oklab,var(--akzent) 35%,transparent))}
.v2e-neu{outline:1px dashed color-mix(in oklab,var(--akzent) 80%,transparent);outline-offset:.25rem}
.v2e-marke{position:absolute;top:-.625rem;right:.875rem;z-index:1;display:inline-flex;align-items:center;gap:.25rem;padding:.0625rem .5rem;border-radius:62.5rem;background:var(--akzent);color:var(--akzent-tinte,var(--auf-akzent,#221A08));font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;white-space:nowrap}
.v2e-ueber{display:inline-flex;align-items:center;gap:.5rem;margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.v2e-leise{font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.v2e-kopie{display:flex;align-items:center;gap:.5rem;padding:.5rem .875rem;border:1px solid color-mix(in oklab,var(--akzent) 45%,var(--linie-weich));border-radius:.75rem;background:color-mix(in oklab,var(--akzent) 10%,var(--flaeche));color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:600}
.v2e-kopie svg{flex:none;width:1rem;height:1rem}
.v2e-satz{font-size:var(--fs-3xl);font-weight:750;line-height:1.15;letter-spacing:-.02em;color:var(--tinte);overflow-wrap:anywhere}
.v2e-satz[data-ton=ungemessen]{color:var(--tx-muted)}
.v2e-top{display:grid;gap:.75rem;align-items:end}
@container v2e (min-width:40rem){.v2e-top{grid-template-columns:1fr auto}}
.v2e-zahl{font-size:var(--fs-md);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tinte)}
.v2e-reihe{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.v2e-knopf{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:2.75rem;padding:0 1.125rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer}
.v2e-knopf:hover{border-color:var(--akzent)}
.v2e-knopf[data-haupt]{background:var(--akzent-tx);border-color:var(--akzent-tx);color:var(--flaeche)}
.v2e-knopf[data-klein]{min-height:2.25rem;padding:0 .875rem}
.v2e-knopf:disabled{opacity:.55;cursor:not-allowed}
.v2e-knopf:focus-visible,.v2e-vd:focus-visible,.v2e summary:focus-visible,.v2e-wahl button:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2e details{border-top:1px solid var(--linie-weich);padding-top:.375rem}
.v2e summary{display:flex;align-items:center;gap:.5rem;min-height:2.75rem;cursor:pointer;font-weight:650;color:var(--tx-body,var(--tinte));list-style:none}
.v2e summary::-webkit-details-marker{display:none}
.v2e summary::before{content:"";width:.5rem;height:.5rem;border-right:.125rem solid var(--akzent-tx);border-bottom:.125rem solid var(--akzent-tx);transform:rotate(-45deg);transition:transform .15s}
.v2e details[open]>summary::before{transform:rotate(45deg)}
.v2e-stapel{display:flex;flex-direction:column;gap:.625rem}
.v2e-vd{display:inline-flex;align-items:center;gap:.3125rem;min-height:1.75rem;padding:.125rem .625rem .125rem .4375rem;border:1px solid;border-radius:62.5rem;font:inherit;font-size:var(--fs-sm);font-weight:650;white-space:nowrap;background:none;color:inherit}
.v2e-vd svg{flex:none;width:1rem;height:1rem}
.v2e-vd[data-zustand=bereit]{color:var(--st-ok);border-color:var(--st-ok);background:var(--st-ok-fl)}
.v2e-vd[data-zustand=zu_bestaetigen]{color:var(--st-warn);border-color:var(--st-warn);background:var(--st-warn-fl)}
.v2e-vd[data-zustand=nicht_moeglich]{color:var(--st-gefahr);border-color:var(--st-gefahr);background:var(--st-gefahr-fl)}
button.v2e-vd{cursor:pointer}
.v2e-id{font-family:var(--jf-mono);font-size:var(--fs-xs);color:var(--tx-muted);letter-spacing:.02em}
.v2e-block{display:flex;flex-direction:column;gap:.375rem;padding:.75rem .875rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
.v2e-block ul{margin:0;padding-left:1.125rem;display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-sm);color:var(--tx-body,var(--tinte))}
.v2e-quellen{display:flex;flex-wrap:wrap;gap:.25rem}
.v2e-chip{display:inline-flex;align-items:center;gap:.25rem;padding:.0625rem .5rem;border:1px solid var(--linie-weich);border-radius:62.5rem;background:var(--flaeche);font-size:var(--fs-xs);white-space:nowrap}
.v2e-chip[data-gelesen=nein]{color:var(--st-warn);border-color:color-mix(in oklab,var(--st-warn) 45%,var(--linie-weich))}
.v2e-chip[data-gelesen=ja]{color:var(--st-ok)}
.v2e-raster{display:grid;gap:.75rem;min-width:0}
@container v2e (min-width:46rem){.v2e-raster[data-zwei]{grid-template-columns:1fr 1fr}}
.v2e table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:var(--fs-sm)}
.v2e th,.v2e td{padding:.5rem .5rem;text-align:left;vertical-align:top;border-top:1px solid var(--linie-weich)}
.v2e th{font-size:var(--fs-xs);font-weight:650;color:var(--tx-muted);letter-spacing:.02em}
.v2e td b{font-weight:700}
.v2e-ng{color:var(--tx-muted);font-style:italic}
.v2e-person{display:inline-flex;align-items:center;gap:.375rem;font-weight:650}
.v2e-person i{display:inline-grid;place-items:center;width:1.5rem;height:1.5rem;border-radius:50%;background:color-mix(in oklab,var(--akzent) 22%,var(--flaeche));color:var(--akzent-tx);font-style:normal;font-size:var(--fs-xs);font-weight:800}
.v2e-person[data-fiktiv] i{background:none;border:1px dashed var(--akzent-tx)}
.v2e-ergebnis{display:flex;flex-direction:column;gap:.375rem;padding:.75rem .875rem;border-radius:.875rem;border-left:.25rem solid var(--st-warn);background:var(--st-warn-fl)}
.v2e-ergebnis[data-ton=gefahr]{border-left-color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.v2e-ergebnis[data-ton=ok]{border-left-color:var(--st-ok);background:var(--st-ok-fl)}
.v2e-wahl{display:flex;flex-wrap:wrap;gap:.375rem}
.v2e-wahl button{min-height:2.25rem;padding:0 .875rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);cursor:pointer}
.v2e-wahl button[aria-pressed=true]{border-color:var(--akzent);background:color-mix(in oklab,var(--akzent) 16%,var(--flaeche));color:var(--akzent-tx);font-weight:700}
.v2e-plan{width:100%}
.v2e-plan td,.v2e-plan th{border:1px solid var(--linie-weich)}
.v2e-plan th{background:var(--grund)}
.v2e-slot{display:block;margin:.125rem 0;padding:.125rem .375rem;border:1px solid var(--linie-weich);border-radius:.5rem;background:var(--grund);font-size:var(--fs-xs)}
.v2e-slot[data-offen]{border-style:dashed;color:var(--st-gefahr)}
.v2e-scroll{overflow-x:auto;min-width:0}
.v2e-knopf[data-stopp]{border-color:color-mix(in oklab,var(--st-gefahr) 55%,var(--linie));color:var(--st-gefahr)}
.v2e tr[data-gestoppt] th b,.v2e tr[data-ausgeschlossen] th b{color:var(--tx-muted)}
@container v2e (max-width:40rem){
.v2e table[data-tabelle=selbst] thead{display:none}
.v2e table[data-tabelle=selbst] tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.25rem .5rem;padding:.625rem 0;border-top:1px solid var(--linie-weich)}
.v2e table[data-tabelle=selbst] th,.v2e table[data-tabelle=selbst] td{border:0;padding:.125rem 0}
.v2e table[data-tabelle=selbst] th[scope=row],.v2e table[data-tabelle=selbst] td[data-label=""]{grid-column:1/-1}
.v2e table[data-tabelle=selbst] td[data-label]:not([data-label=""])::before{content:attr(data-label);display:block;font-size:var(--fs-xs);color:var(--tx-muted)}
}
.v2e-vgl-karten{display:flex;flex-direction:column;gap:.75rem}
.v2e-vgl-tabelle{display:none}
@container v2e (min-width:46rem){.v2e-vgl-karten{display:none}.v2e-vgl-tabelle{display:flex}}
.v2e-vgl-zeile{display:flex;justify-content:space-between;gap:.75rem;padding:.5rem 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm)}
.v2e-vgl-zeile>:last-child{text-align:right}
.v2e-stapel>.v2e-vd{align-self:flex-start}
.v2e-vgl-zeile .v2e-stapel{align-items:flex-end}
.v2e-vgl-zeile .v2e-stapel>.v2e-vd{align-self:flex-end}
.v2e table th[scope=row]{font-size:var(--fs-sm);color:var(--tx-muted);white-space:nowrap}
`;
// TERRAIN 19.12 (bissection aus-octet 4/19, COORD) : les cibles 2.75rem au doigt de C2-ZUGANG F12 (d5ad28b54b) et C2-LANGSAM F17
// (ed9d8ce895) étaient dans V2E_CSS SANS clé : toute page V2, dont V2Selbst (clé AN en prod), changeait à l'octet. V2E_CSS revient à
// l'octet de la prod 0cfa530676 ; les deux règles vivent dans ZUGANG_C1_CSS (zugangc1/ZugangC1Stil.jsx, concept:v2_zugang_c1_1219).
/** RECETTE VISUELLE V2 (19.12, PRIORITÉ 1) — avec les données réelles (concept:v2_echte_daten_1217 AN), le bandeau .v2e-kopie et les pastilles de sources (.v2e-chip, sans retour à la ligne) débordaient de 30 à 78 px à 390. Ajouté par V2Stil SEULEMENT si echte_daten est AN : clé AUS → V2E_CSS seul, à l'octet. */
export const V2E_ECHT_CSS = ".v2e-chip{white-space:normal;max-width:100%;min-width:0;overflow-wrap:anywhere}.v2e-kopie>*{min-width:0;overflow-wrap:anywhere}span.v2e-id{display:none}.v2e style{display:none}";   /* R2 R-3 (19.12) : données réelles → aucun id technique « v2·xxxx » à l'écran (l'id reste dans le DOM pour les liens) */
