// ============================================================
//  04.11.2026 · BAUSTELLEN-CHAT — la liste des fils (DispoChatFaeden.jsx).
//  Inhaber 04.11 (profil LN) : « ce n'est pas beau du tout cette fenêtre,
//  ça doit être optimisé et hyper méga mieux designé ».
//
//  · UN seul défilement : .bc-liste n'est PAS bornée (la page défile) ; les
//    fils archivés sont repliés dans .bc-archiv, la page reste courte.
//  · « Nur Lesen » : une ligne discrète (.bc-nurlesen), pas un bandeau.
//  · État : un point (.bc-punkt) et un mot, plus de liseré vert épais.
//  · Équipe : des prénoms en casse normale, jetons légers (.bc-chip).
//  UNIQUEMENT des jetons (var(--…), color-mix) — aucun hex, aucun rgba,
//  aucun dégradé, aucun !important, l'échelle --fs-* ; clair ET sombre.
// ============================================================
export const BAUSTELLEN_CHAT_CSS = `
.bc-ic{flex:0 0 auto;width:1.15em;height:1.15em;color:var(--tx-muted)}
.bc-nurlesen{display:flex;align-items:center;gap:var(--sp-2);margin:0 0 var(--sp-3);font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted)}
.bc-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr));gap:var(--sp-3);align-items:start;max-height:none;overflow:visible}
.bc-karte{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;min-height:var(--tap);box-sizing:border-box;padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte);cursor:pointer;transition:border-color .15s ease,box-shadow .15s ease}
@media (hover:hover){.bc-karte:hover{border-color:color-mix(in srgb,var(--akzent) 55%,var(--linie));box-shadow:0 2px 10px color-mix(in srgb,var(--tinte) 8%,transparent)}}
.bc-karte:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.bc-karte.ist-archiv{background:var(--flaeche-tief)}
.bc-karte.ist-archiv .bc-titel{color:var(--tx-body)}
.bc-kopf{display:flex;align-items:center;gap:var(--sp-2);min-width:0}
.bc-titel{flex:1 1 auto;min-width:0;font-size:var(--fs-md);font-weight:700;line-height:1.3;color:var(--tinte);overflow-wrap:break-word}
.bc-status{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted);white-space:nowrap}
.bc-punkt{display:inline-block;flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:var(--st-neutral)}
.bc-status.ist-aktiv{color:var(--tx-body)}
.bc-status.ist-aktiv .bc-punkt{background:var(--st-ok)}
.bc-status.ist-archiv .bc-punkt{background:var(--st-neutral)}
.bc-neu{flex:0 0 auto;padding:2px 8px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;line-height:1.5;white-space:nowrap;color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.bc-meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-3);font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted)}
.bc-meta-teil{display:inline-flex;align-items:center;gap:6px;min-width:0}
.bc-team{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.bc-chip{padding:2px 10px;border-radius:999px;border:1px solid var(--linie-weich);background:color-mix(in srgb,var(--tinte) 5%,var(--flaeche));font-size:var(--fs-xs);font-weight:500;line-height:1.5;letter-spacing:normal;text-transform:none;color:var(--tx-body);white-space:nowrap}
.bc-chip.bc-chip-mehr{color:var(--tx-muted);background:transparent}
.bc-archiv{margin-top:var(--sp-4);padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
.bc-archiv-sum{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);cursor:pointer;list-style:none;font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted)}
.bc-archiv-sum::-webkit-details-marker{display:none}
.bc-archiv-sum::before{content:"›";display:inline-block;width:1em;text-align:center;font-size:var(--fs-md);transition:transform .15s ease}
.bc-archiv[open]>.bc-archiv-sum::before{transform:rotate(90deg)}
.bc-archiv-sum:focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:8px}
.bc-zahl{padding:1px 8px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;line-height:1.5;font-variant-numeric:tabular-nums;color:var(--tx-body);background:color-mix(in srgb,var(--tinte) 8%,var(--flaeche))}
.bc-archiv>.bc-liste{margin-top:var(--sp-2)}
@media (prefers-reduced-motion:reduce){.bc-karte,.bc-archiv-sum::before{transition:none}}
/* 07.11.2026 · Team-Chat Etappe 4 — Reaktionen (Team v37) : die Leiste ist eine feste Schale über der unteren Leiste (immer sichtbar, nie im Faden abgeschnitten — Kontrolle 8 Größen), Zähler unter der Blase ; « ☺ » nur mit Maus beim Überfahren. */
.rk-leiste{position:fixed;z-index:48;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px;width:max-content;max-width:calc(100vw - 24px);margin:0;padding:6px 8px;border-radius:24px;background:var(--flaeche);border:1px solid var(--linie-weich);box-shadow:0 8px 28px color-mix(in srgb,var(--tinte) 22%,transparent)}
.rk-wahl{min-width:40px;min-height:40px;padding:0;border:0;border-radius:999px;background:transparent;font-size:var(--fs-xl);line-height:1;cursor:pointer}
.rk-wahl.an,.rk-wahl:hover{background:color-mix(in srgb,var(--st-ok) 14%,transparent)}
.rk-zu{min-width:32px;min-height:32px;padding:0;border:0;background:transparent;color:var(--tx-muted);font-size:var(--fs-lg);cursor:pointer}
@media(max-width:340px){.rk-wahl{min-width:34px}}
.rk-zeile:not(:has(.rk-chip)){margin-top:0}
.rk-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:4px}
.bub.me .rk-zeile{justify-content:flex-end}
.rk-chip{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:0 8px;border-radius:999px;border:1px solid var(--linie-weich);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums;cursor:pointer}
.rk-chip.an{border-color:var(--st-ok);background:color-mix(in srgb,var(--st-ok) 12%,transparent)}
.rk-chip:disabled{cursor:default}
.rk-plus{display:none;min-width:28px;min-height:28px;border:0;border-radius:999px;background:transparent;color:var(--tx-muted);font-size:var(--fs-md);cursor:pointer}
@media (hover:hover){.bub:hover .rk-plus,.rk-plus:focus-visible{display:inline-flex;align-items:center;justify-content:center}}
.rk-wahl:focus-visible,.rk-chip:focus-visible,.rk-plus:focus-visible{outline:2px solid var(--st-ok);outline-offset:1px}
`;
