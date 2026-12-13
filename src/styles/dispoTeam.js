// ============================================================
//  03.11.2026 · DISPO-TEAM — Präsenz, Direktnachrichten, Empfehlungen.
//  Inhaber : « extrêmement premium, raffiné, agréable ; le dark mode doit
//  être parfait » — « hors du commun … facile de s'y retrouver ».
//  Gleiche Sprache wie zentraleV2.js (Szene bleu nuit + or : --navy,
//  --nacht-*) und modulPremium.js. Raster 4/8 px ; Radien 8 / 12 / 16 / 24 ;
//  ein Strich für alle Ikonen (DtIcon.jsx).
//  UNIQUEMENT des jetons (var(--…), color-mix) — aucun hex, aucun rgba, aucun
//  dégradé écrit, aucun !important, l'échelle --fs-* ; aucune position fixe ou
//  collante, aucun z-index, aucun transform : la navigation bleue reste
//  au-dessus de tout (banc ln-navigation-bleibt-fest). Le bouton de la
//  Kopfleiste porte la classe de la maison .mbt (forme, ombre, sombre) ;
//  ici seulement sa largeur et son contenu.
// ============================================================
export const DISPO_TEAM_CSS = `
.dt-ic{flex:0 0 auto;display:block}
/* — Avatar — */
.dt-av{position:relative;display:inline-grid;place-items:center;flex:0 0 auto;width:40px;height:40px;border-radius:50%;box-sizing:border-box;font-weight:700;letter-spacing:.02em;color:var(--tinte);background:color-mix(in srgb,var(--akzent) 22%,var(--flaeche));border:1px solid color-mix(in srgb,var(--tinte) 10%,transparent)}
.dt-av[data-ton="1"]{background:color-mix(in srgb,var(--st-ok) 22%,var(--flaeche))}
.dt-av[data-ton="2"]{background:color-mix(in srgb,var(--st-info) 22%,var(--flaeche))}
.dt-av[data-ton="3"]{background:color-mix(in srgb,var(--lila) 22%,var(--flaeche))}
.dt-av[data-ton="4"]{background:color-mix(in srgb,var(--akzent) 24%,var(--flaeche))}
.dt-av-i{font-size:var(--fs-xs);line-height:1}
.dt-av-s{width:28px;height:28px}.dt-av-s .dt-av-i{font-size:var(--fs-3xs)}
.dt-av-l{width:48px;height:48px}.dt-av-l .dt-av-i{font-size:var(--fs-md)}
.dt-av-xl{width:64px;height:64px}.dt-av-xl .dt-av-i{font-size:var(--fs-xl);font-weight:650}
.dt-punkt{position:absolute;right:-2px;bottom:-2px;width:12px;height:12px;border-radius:50%;background:var(--st-ok);border:2px solid var(--flaeche);box-sizing:border-box}
.dt-av-s .dt-punkt{width:10px;height:10px;right:-2px;bottom:-2px}
.dt-av-xl .dt-punkt{width:16px;height:16px;border-width:3px;right:0;bottom:0}
.dt-live{display:inline-block;flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:var(--st-ok);margin-right:8px;animation:dtPuls 2.4s ease-out infinite}
@keyframes dtPuls{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--st-ok) 55%,transparent)}70%{box-shadow:0 0 0 6px color-mix(in srgb,var(--st-ok) 0%,transparent)}100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--st-ok) 0%,transparent)}}
@media (prefers-reduced-motion:reduce){.dt-live{animation:none}}
.dt-ueber{display:inline-flex;align-items:center;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--tx-gold);white-space:nowrap}
.dt-zahl{min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;line-height:1;font-variant-numeric:tabular-nums;color:var(--akzent-tinte);background:var(--akzent)}
/* — Kopfleiste : der Knopf der Maison (.mbt), nur breiter — */
button.mbt.dt-kopf{position:relative;width:auto;min-width:0;padding:0 8px;gap:4px;font:inherit;color:var(--tinte)}
button.mbt.dt-kopf.dt-kopf-leer{width:auto;aspect-ratio:1;padding:0;color:var(--akzent-tx)}
.dt-stapel{display:inline-flex;align-items:center;padding-left:8px}
.dt-stapel>.dt-av{margin-left:-8px;border:2px solid var(--flaeche)}
.dt-kopf-leer .dt-stapel{padding-left:0}
.dt-kopf-online{position:absolute;right:2px;bottom:2px;min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:var(--flaeche);background:var(--st-ok);box-shadow:0 0 0 2px var(--flaeche)}
.dt-kopf-mehr{font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tx-muted);padding-left:2px}
.dt-kopf-zahl{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:var(--flaeche);background:var(--st-gefahr);box-shadow:0 0 0 2px var(--grund)}
/* — Leiste der Kommunikation-Zentrale — */
.dt-leiste{display:flex;flex-direction:column;gap:16px;margin:0 0 24px;padding:20px 24px;border-radius:24px;border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);background:var(--flaeche);box-shadow:0 16px 36px -30px color-mix(in srgb,var(--tinte) 55%,transparent)}
.dt-leiste-kopf{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"ueber alle" "titel alle";column-gap:16px;row-gap:4px;align-items:center}
.dt-leiste-kopf .dt-ueber{grid-area:ueber}
.dt-leiste-t{grid-area:titel;font-size:var(--fs-lg);font-weight:700;letter-spacing:-.012em;line-height:1.3;color:var(--tinte);min-width:0}
.dt-leiste-alle{grid-area:alle;display:inline-flex;align-items:center;gap:4px;min-height:40px;font:inherit;font-size:var(--fs-sm);font-weight:650;white-space:nowrap;color:var(--akzent-tx);background:transparent;border:1px solid color-mix(in srgb,var(--akzent) 45%,transparent);border-radius:999px;padding:0 12px 0 16px;cursor:pointer;transition:background-color .15s,border-color .15s}
.dt-leiste-alle:hover{background:color-mix(in srgb,var(--akzent) 10%,transparent);border-color:var(--akzent)}
.dt-leiste-reihe{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:8px}
.dt-karte{display:flex;align-items:center;gap:12px;min-width:0;font:inherit;color:inherit;text-align:left;cursor:pointer;padding:12px 16px 12px 12px;border-radius:16px;border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);background:color-mix(in srgb,var(--st-ok) 5%,var(--flaeche));transition:border-color .15s,box-shadow .15s,background-color .15s}
.dt-karte:hover{border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 12px 24px -20px color-mix(in srgb,var(--tinte) 45%,transparent)}
.dt-karte-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.dt-leiste-leer{display:flex;align-items:center;gap:16px;margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.dt-leiste-leer>.dt-leer-ring{margin:6px}
.dt-leiste-leer{grid-column:1/-1}
.dt-leiste-leer>span:last-child{flex:1 1 auto;min-width:0;max-width:64ch;text-wrap:pretty}
/* — Fenster — */
.modal-bg .modal.dt-panel{max-width:1000px;width:100%;height:min(720px,92vh);display:flex;flex-direction:column;overflow:hidden;border-radius:24px;background:var(--flaeche);color:var(--tinte);border:1px solid color-mix(in srgb,var(--nacht-gold) 28%,transparent);box-shadow:0 40px 80px -40px color-mix(in srgb,var(--tinte) 70%,transparent)}
.modal-bg .modal.dt-panel>.modal-h.dt-panel-h{display:flex;align-items:center;gap:16px;min-height:80px;box-sizing:border-box;padding:16px 16px 16px 24px;background:var(--navy);color:var(--nacht-elfenbein);border-bottom:none}
.dt-panel-h>*{position:relative}
.dt-panel-h .m-x{flex:0 0 auto;width:40px;height:40px;display:inline-grid;place-items:center;border-radius:12px;color:var(--nacht-dunst)}
.dt-panel-h .m-x:hover{color:var(--nacht-elfenbein);background:color-mix(in srgb,var(--nacht-elfenbein) 10%,transparent)}
.dt-panel-ic{flex:0 0 auto;display:inline-grid;place-items:center;width:44px;height:44px;border-radius:14px;color:var(--nacht-gold);background:color-mix(in srgb,var(--nacht-elfenbein) 5%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 55%,transparent);box-shadow:0 0 18px -6px color-mix(in srgb,var(--nacht-gold) 55%,transparent) inset}
.dt-panel-titel{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 auto}
.dt-panel-titel .dt-ueber{color:var(--nacht-gold)}
.modal-h .dt-panel-titel b{flex:0 0 auto;font-size:var(--fs-xl);font-weight:700;letter-spacing:-.018em;line-height:1.2;color:var(--nacht-elfenbein)}
.dt-panel-zahl{flex:0 0 auto;display:inline-flex;align-items:center;height:32px;box-sizing:border-box;padding:0 12px;border-radius:999px;font-size:var(--fs-xs);font-weight:650;white-space:nowrap;color:var(--nacht-creme);background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 30%,transparent);position:relative}
.dt-panel-zahl.dt-still{color:var(--nacht-dunst);border-color:color-mix(in srgb,var(--nacht-dunst) 30%,transparent)}
.dt-panel-b{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:304px minmax(0,1fr)}
.dt-seite{min-height:0;overflow-y:auto;border-right:1px solid var(--linie);background:var(--flaeche-tief);padding:16px 12px}
.dt-liste{display:flex;flex-direction:column;gap:4px;min-height:100%}
.dt-gruppe-t{display:flex;align-items:center;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tx-muted);padding:4px 12px 8px}
.dt-gruppe-aus{margin-top:12px}
.dt-zeile{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;box-sizing:border-box;font:inherit;color:inherit;text-align:left;cursor:pointer;padding:12px;border-radius:16px;border:1px solid transparent;background:transparent;transition:background-color .15s,border-color .15s,box-shadow .15s}
.dt-zeile:hover{background:var(--flaeche)}
.dt-zeile.an{background:var(--flaeche);border-color:color-mix(in srgb,var(--akzent) 50%,transparent);box-shadow:0 8px 20px -16px color-mix(in srgb,var(--tinte) 45%,transparent)}
.dt-zeile.dt-aus .dt-av{background:var(--flaeche-tief);color:var(--tx-muted)}
.dt-zeile-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.dt-zeile-name{font-size:var(--fs-md);font-weight:650;line-height:1.3;color:var(--tinte);white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-zeile-profil{font-size:var(--fs-xs);line-height:1.35;color:var(--tx-muted);white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-zeile-rechts{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:4px;flex:0 0 auto;min-height:40px}
.dt-zeile-zeit{font-size:var(--fs-xxs);line-height:1.3;color:var(--tx-body);white-space:nowrap;font-variant-numeric:tabular-nums}
.dt-hinweis{text-wrap:pretty;display:flex;align-items:flex-start;gap:8px;margin:auto 0 0;padding:16px 12px 4px;font-size:var(--fs-xs);line-height:1.5;color:var(--tx-muted)}
.dt-hinweis .dt-ic{margin-top:2px;color:var(--tx-gold)}
/* — 06.11.2026 · die ganze Disposition : Suche, drei Gruppen, Vorschau, grauer Punkt — */
.dt-punkt.dt-punkt-grau{background:color-mix(in srgb,var(--st-neutral) 70%,var(--flaeche))}
.dt-suche{display:flex;align-items:center;gap:8px;min-height:40px;box-sizing:border-box;margin:0 4px 12px;padding:0 12px;border-radius:12px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 12%,transparent);color:var(--tx-muted)}
.dt-suche:focus-within{border-color:color-mix(in srgb,var(--akzent) 60%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--akzent) 14%,transparent)}
.dt-suche-feld{flex:1 1 auto;min-width:0;height:38px;padding:0;font:inherit;font-size:var(--fs-sm);color:var(--tinte);background:transparent;border:none;outline:none}
.dt-zahl-mobil{display:none;padding:0 12px 8px;font-size:var(--fs-xs);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.dt-gruppe{display:flex;flex-direction:column;gap:2px;margin-bottom:12px}
.dt-profil-t{padding:8px 12px 2px;font-size:var(--fs-xxs);font-weight:650;color:var(--tx-body);white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-vorschau.dt-neu{color:var(--tinte);font-weight:600}
.dt-keine{margin:0;padding:4px 12px 8px;font-size:var(--fs-xs);line-height:1.5;color:var(--tx-muted)}
.dt-zeile:disabled{cursor:default;opacity:.75}
.dt-offline{display:flex;align-items:flex-start;gap:8px;margin:0 0 8px;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);text-wrap:pretty}
.dt-punkt-aus{flex:0 0 auto;width:8px;height:8px;margin-top:calc((1.45em - 8px) / 2);border-radius:50%;background:color-mix(in srgb,var(--st-neutral) 70%,var(--flaeche))}
/* — 06.11.2026 · sechs Arten : Leiste rollt waagrecht (nie umbrechen), Frage, Aufgabe, Verweis, Erinnerung, Dringend — */
.dt-composer .dt-arten{display:flex;align-self:stretch;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;flex-wrap:nowrap;border-radius:16px}
.dt-composer .dt-arten::-webkit-scrollbar{display:none}
.dt-composer .dt-arten .dt-art{flex:0 0 auto}
.dt-blase.dt-dringend{border-color:color-mix(in srgb,var(--st-gefahr) 55%,transparent);box-shadow:inset 3px 0 0 var(--st-gefahr),0 6px 16px -14px color-mix(in srgb,var(--tinte) 55%,transparent)}
.dt-dringend-marke{align-self:flex-start;display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--st-gefahr);background:color-mix(in srgb,var(--st-gefahr) 10%,transparent)}
.dt-zeile-dringend{border-color:color-mix(in srgb,var(--st-gefahr) 35%,transparent)}
.dt-blase.dt-geplant{border-style:dashed;opacity:.85}
.dt-art-kopf{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--tx-gold)}
.dt-art-zeit{font-size:var(--fs-3xs);font-weight:600;letter-spacing:0;text-transform:none;color:var(--tx-muted)}
.dt-frage{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.dt-antwort{min-height:36px;box-sizing:border-box;padding:0 16px;border-radius:999px;font:inherit;font-size:var(--fs-sm);font-weight:650;color:var(--akzent-tx);background:var(--flaeche);border:1px solid color-mix(in srgb,var(--akzent) 45%,transparent);cursor:pointer}
.dt-antwort.an{color:var(--akzent-tinte);background:var(--akzent);border-color:var(--akzent)}
.dt-antwort:disabled{cursor:default;opacity:.7}
.dt-antwort-ok{display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-sm);font-weight:650;color:var(--st-ok)}
.dt-antwort-wartet,.dt-aufgabe-offen{font-size:var(--fs-xs);color:var(--tx-muted)}
.dt-aufgabe-karte{display:flex;flex-direction:column;gap:2px}
.dt-faellig{font-size:var(--fs-xs);color:var(--tx-muted)}
.dt-erledigt,.dt-dringend-wahl{display:inline-flex;align-items:center;gap:8px;font-size:var(--fs-xs);font-weight:650;color:var(--tinte);cursor:pointer}
.dt-verweis{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:8px 12px;border-radius:12px;font:inherit;text-align:left;color:var(--tinte);background:var(--flaeche-tief);border:1px solid var(--linie);cursor:pointer}
.dt-verweis:hover:not(:disabled){border-color:color-mix(in srgb,var(--akzent) 55%,transparent)}
.dt-verweis.dt-weg{cursor:default;opacity:.75}
.dt-verweis-ic{flex:0 0 auto;display:inline-grid;place-items:center;width:32px;height:32px;border-radius:10px;color:var(--akzent-tx);background:color-mix(in srgb,var(--akzent) 10%,var(--flaeche))}
.dt-verweis-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.dt-verweis-text b{font-size:var(--fs-sm);white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-verweis-typ{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--tx-muted)}
.dt-verweis-weg{font-size:var(--fs-xs);color:var(--st-gefahr)}
.dt-verweis-wahl{display:flex;flex-direction:column;gap:6px}
.dt-verweis-treffer{display:flex;flex-direction:column;gap:2px;max-height:160px;overflow-y:auto}
.dt-verweis-option{display:flex;align-items:center;gap:8px;min-height:36px;padding:0 12px;border-radius:10px;font:inherit;font-size:var(--fs-sm);text-align:left;color:var(--tinte);background:transparent;border:1px solid transparent;cursor:pointer;min-width:0}
.dt-verweis-option span:last-child{white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-verweis-option:hover{background:var(--flaeche-tief)}
.dt-verweis-gewaehlt{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;border-radius:12px;background:var(--flaeche-tief);border:1px solid var(--linie);min-width:0}
.dt-verweis-gewaehlt b{flex:1 1 auto;min-width:0;font-size:var(--fs-sm);white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-felder{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px}
.dt-felder label{display:flex;flex-direction:column;gap:4px;font-size:var(--fs-3xs);font-weight:650;color:var(--tx-muted)}
.dt-felder .inp{margin:0;height:40px;min-width:0}
.dt-fuer{display:inline-flex;gap:4px;flex-wrap:wrap}
.dt-antworten-edit{display:flex;flex-wrap:wrap;gap:6px}
.dt-antworten-edit .inp{margin:0;height:36px;width:120px;max-width:40%}
.dt-optionen{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.dt-verweis-dazu,.dt-absagen{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:var(--fs-xs);font-weight:650;color:var(--akzent-tx);background:transparent;border:none;padding:0;cursor:pointer;align-self:flex-start}
.dt-ehemalige>summary{cursor:pointer;list-style:none}
.dt-ehemalige>summary::-webkit-details-marker{display:none}
.dt-ehemalige>summary::before{content:"▸";margin-right:6px}
.dt-ehemalige[open]>summary::before{content:"▾"}
.dt-zeile.dt-ehemalig{opacity:.8}
.dt-composer.dt-nur-lesen{margin:0;font-size:var(--fs-sm);color:var(--tx-body)}
/* — leere Zustände : ein Ring, ein Satz in Fett, eine Zeile Erklärung — */
.dt-leer-ring{display:inline-grid;place-items:center;flex:0 0 auto;width:48px;height:48px;border-radius:50%;color:var(--akzent-tx);background:color-mix(in srgb,var(--akzent) 10%,var(--flaeche));border:1px solid color-mix(in srgb,var(--akzent) 40%,transparent);box-shadow:0 0 0 6px color-mix(in srgb,var(--akzent) 7%,transparent)}
.dt-leer-ring.dt-leer-gross{width:72px;height:72px;box-shadow:0 0 0 8px color-mix(in srgb,var(--akzent) 7%,transparent),0 0 0 9px color-mix(in srgb,var(--akzent) 18%,transparent)}
.dt-leer-t{font-size:var(--fs-lg);font-weight:700;letter-spacing:-.012em;line-height:1.3;color:var(--tinte)}
.dt-leer{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;margin:8px 0;padding:24px 16px;border-radius:16px;border:1px dashed color-mix(in srgb,var(--tinte) 14%,transparent)}
.dt-leer .dt-leer-t{font-size:var(--fs-md)}
.dt-leer p{margin:0;font-size:var(--fs-xs);line-height:1.5;color:var(--tx-muted);max-width:30ch;text-wrap:balance}
.dt-leer .dt-leer-ring{margin-bottom:4px}
.dt-wahl-leer,.dt-faden-leer{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;color:var(--tx-muted);padding:32px 24px;margin:auto 0}
.dt-wahl-leer .dt-leer-ring{margin-bottom:12px}
.dt-faden-leer .dt-av-xl{margin-bottom:8px;box-shadow:0 0 0 8px color-mix(in srgb,var(--akzent) 7%,transparent)}
.dt-wahl-leer p,.dt-faden-leer p{margin:0;max-width:44ch;text-wrap:balance;font-size:var(--fs-sm);line-height:1.6;color:var(--tx-muted)}
.dt-schnell{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px}
.dt-schnell-k{display:inline-flex;align-items:center;gap:8px;min-height:40px;box-sizing:border-box;padding:0 16px 0 6px;font:inherit;font-size:var(--fs-sm);font-weight:650;color:var(--tinte);background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 12%,transparent);border-radius:999px;cursor:pointer;transition:border-color .15s,box-shadow .15s}
.dt-schnell-k:hover{border-color:color-mix(in srgb,var(--akzent) 55%,transparent);box-shadow:0 8px 18px -14px color-mix(in srgb,var(--tinte) 45%,transparent)}
/* — Gespräch — */
.dt-gespraech{display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--flaeche)}
.dt-g-kopf{display:flex;align-items:center;gap:12px;min-height:80px;box-sizing:border-box;padding:16px 24px;border-bottom:1px solid var(--linie)}
.dt-zurueck{display:none;flex:0 0 auto;place-items:center;width:40px;height:40px;margin-left:-8px;padding:0;color:var(--akzent-tx);background:transparent;border:none;border-radius:12px;cursor:pointer}
.dt-zurueck:hover{background:color-mix(in srgb,var(--akzent) 10%,transparent)}
.dt-g-wer{display:flex;flex-direction:column;gap:4px;min-width:0}
.dt-g-name{font-size:var(--fs-lg);font-weight:700;letter-spacing:-.012em;line-height:1.25;color:var(--tinte);white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-g-status{font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted)}
.dt-an-text{color:var(--st-ok);font-weight:650}
.dt-faden{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:16px;padding:24px;background:color-mix(in srgb,var(--flaeche-tief) 50%,var(--flaeche))}
.dt-msg{display:flex;flex-direction:column;align-items:flex-start;gap:4px;max-width:min(78%,560px)}
.dt-msg.dt-mein{align-self:flex-end;align-items:flex-end}
.dt-blase{display:flex;flex-direction:column;gap:8px;padding:12px 16px;border-radius:20px 20px 20px 6px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);box-shadow:0 6px 16px -14px color-mix(in srgb,var(--tinte) 55%,transparent);color:var(--tinte);min-width:0}
.dt-mein .dt-blase{border-radius:20px 20px 6px 20px;background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 32%,transparent)}
.dt-text{white-space:pre-wrap;overflow-wrap:break-word;font-size:var(--fs-md);line-height:1.55;color:var(--tinte)}
.dt-meta{display:flex;gap:8px;align-items:center;padding:0 8px;font-size:var(--fs-3xs);line-height:1.3;color:var(--tx-muted);font-variant-numeric:tabular-nums}
.dt-quittung{font-weight:650}
.dt-quittung.ok{color:var(--akzent-tx)}
.dt-zurueck-n,.dt-zurueck-ab{padding:0;border:0;background:none;font:inherit;font-size:var(--fs-3xs);color:var(--tx-muted);text-decoration:underline;cursor:pointer}
.dt-zurueck-n:disabled{opacity:.5;cursor:default}
.dt-zurueck-form{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.dt-zurueck-form .inp{min-width:160px;font-size:var(--fs-xs)}
.dt-zurueck-ok{min-height:28px;padding:0 10px;border-radius:999px;border:1px solid color-mix(in srgb,var(--akzent) 45%,transparent);background:var(--flaeche);font:inherit;font-size:var(--fs-3xs);font-weight:650;color:var(--tinte);cursor:pointer}
.dt-zurueck-ok:disabled{opacity:.5;cursor:default}
.dt-blase.dt-zurueckgezogen{background:var(--flaeche-tief);border-style:dashed;color:var(--tx-muted)}
.dt-blase.dt-empf{padding:16px;border-radius:20px;background:color-mix(in srgb,var(--akzent) 8%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 10px 24px -18px color-mix(in srgb,var(--tinte) 55%,transparent)}
.dt-mein .dt-blase.dt-empf{background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche))}
.dt-empf-kopf{display:flex;flex-direction:column;gap:4px}
.dt-empf-marke{display:inline-flex;align-items:center;gap:4px;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--tx-gold)}
.dt-empf-t{font-size:var(--fs-md);font-weight:700;letter-spacing:-.01em;line-height:1.35;color:var(--tinte)}
.dt-bezug,.dt-aufgabe{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:32px;box-sizing:border-box;padding:0 12px;border-radius:999px;font:inherit;font-size:var(--fs-xs);font-weight:650;white-space:nowrap;cursor:pointer;transition:background-color .15s,border-color .15s,opacity .15s}
.dt-bezug{color:var(--akzent-tx);background:color-mix(in srgb,var(--akzent) 8%,transparent);border:1px solid color-mix(in srgb,var(--akzent) 35%,transparent)}
.dt-bezug:hover{background:color-mix(in srgb,var(--akzent) 16%,transparent)}
.dt-aufgabe{color:var(--akzent-tinte);background:var(--akzent);border:1px solid var(--akzent)}
.dt-aufgabe:hover:not(:disabled){opacity:.9}
.dt-aufgabe:disabled{opacity:.5;cursor:default}
.dt-aufgabe-ok{display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-xs);font-weight:650;color:var(--st-ok)}
.dt-anhang .chat-anhang{border-radius:12px;overflow:hidden}
.dt-anhang img{max-width:240px;max-height:200px;display:block;border-radius:12px}
/* — Verfassen — */
.dt-composer{display:flex;flex-direction:column;gap:8px;padding:12px 24px 16px;border-top:1px solid var(--linie);background:var(--flaeche)}
.dt-arten{display:inline-flex;align-self:flex-start;gap:4px;padding:4px;border-radius:999px;background:var(--flaeche-tief);border:1px solid var(--linie)}
.dt-art{display:inline-flex;align-items:center;gap:6px;height:32px;box-sizing:border-box;font:inherit;font-size:var(--fs-xs);font-weight:650;white-space:nowrap;color:var(--tx-muted);background:transparent;border:1px solid transparent;border-radius:999px;padding:0 12px;cursor:pointer;transition:background-color .15s,color .15s,border-color .15s}
.dt-art:hover{color:var(--tinte)}
.dt-art.an{background:var(--flaeche);color:var(--tinte);border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 2px 8px -4px color-mix(in srgb,var(--tinte) 40%,transparent)}
.dt-art.an .dt-ic{color:var(--akzent-tx)}
.dt-composer .inp.dt-titel{margin:0;height:44px;box-sizing:border-box;padding:0 16px;border-radius:12px;font-size:var(--fs-md);font-weight:600;color:var(--tinte);background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 45%,transparent);box-shadow:none}
.dt-composer .inp.dt-titel:focus{outline:none;border-color:var(--akzent);box-shadow:0 0 0 3px color-mix(in srgb,var(--akzent) 18%,transparent)}
.dt-bezug-wahl{display:flex;align-items:flex-start;gap:8px;font-size:var(--fs-xs);line-height:1.5;color:var(--tx-body);cursor:pointer}
.dt-bezug-wahl input{flex:0 0 auto;width:16px;height:16px;margin:2px 0 0;accent-color:var(--akzent)}
.dt-bezug-wahl b{color:var(--tinte);font-weight:650}
.dt-datei-chip{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;max-width:100%;box-sizing:border-box;min-height:36px;padding:0 4px 0 12px;font-size:var(--fs-xs);font-weight:600;color:var(--tinte);background:color-mix(in srgb,var(--akzent) 8%,var(--flaeche));border:1px solid color-mix(in srgb,var(--akzent) 32%,transparent);border-radius:12px}
.dt-datei-chip>.dt-ic{color:var(--akzent-tx)}
.dt-datei-name{min-width:0;white-space:normal;overflow-wrap:break-word;hyphens:auto}
.dt-datei-weg{flex:0 0 auto;display:inline-grid;place-items:center;width:28px;height:28px;padding:0;font:inherit;font-size:var(--fs-lg);line-height:1;color:var(--tx-muted);background:transparent;border:none;border-radius:8px;cursor:pointer}
.dt-datei-weg:hover{color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.dt-datei-feld{display:none}
.dt-eingabe{display:flex;align-items:flex-end;gap:4px;padding:4px;border-radius:16px;border:1px solid color-mix(in srgb,var(--tinte) 45%,transparent);background:var(--flaeche-tief);transition:border-color .15s,box-shadow .15s}
.dt-eingabe:focus-within{border-color:var(--akzent);box-shadow:0 0 0 3px color-mix(in srgb,var(--akzent) 16%,transparent)}
.dt-klammer{flex:0 0 auto;display:inline-grid;place-items:center;width:40px;height:40px;padding:0;border-radius:12px;border:none;background:transparent;cursor:pointer;color:var(--tx-muted);transition:background-color .15s,color .15s}
.dt-klammer:hover{background:var(--flaeche);color:var(--akzent-tx)}
.dt-eingabe .dt-ta{flex:1 1 auto;min-width:0;min-height:40px;height:40px;max-height:144px;box-sizing:border-box;margin:0;resize:none;border:none;outline:none;box-shadow:none;border-radius:0;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-md);line-height:24px;padding:8px 4px}
.dt-eingabe .dt-ta::placeholder{color:var(--tx-muted)}
.dt-senden{flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;height:40px;box-sizing:border-box;padding:0 16px;font:inherit;font-size:var(--fs-sm);font-weight:700;color:var(--akzent-tinte);background:var(--akzent);border:1px solid var(--akzent);border-radius:12px;cursor:pointer;transition:opacity .15s,box-shadow .15s}
.dt-senden:hover:not(:disabled){box-shadow:0 8px 18px -10px color-mix(in srgb,var(--akzent) 90%,transparent)}
.dt-senden:disabled{opacity:.55;cursor:default}
.dt-senden:focus-visible,.dt-klammer:focus-visible,.dt-art:focus-visible,.dt-aufgabe:focus-visible,.dt-bezug:focus-visible,.dt-zurueck:focus-visible,.dt-schnell-k:focus-visible,.dt-karte:focus-visible,.dt-zeile:focus-visible,.dt-leiste-alle:focus-visible,.dt-datei-weg:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
@media (max-width:720px),(max-height:520px) and (max-width:1000px){
  .modal-bg .modal.dt-panel{height:calc(100dvh - 48px);max-height:none;border-radius:24px}
  .modal-bg .modal.dt-panel>.modal-h.dt-panel-h{min-height:72px;padding:12px 12px 12px 16px;gap:12px}
  .dt-panel-ic{width:40px;height:40px;border-radius:12px}
  .dt-panel-b{grid-template-columns:minmax(0,1fr)}
  .dt-seite{border-right:none;padding:12px 8px}
  .dt-mit-faden .dt-seite{display:none}
  .dt-panel:not(.dt-mit-faden) .dt-wahl-leer{display:none}
  .dt-zurueck{display:inline-grid}
  .dt-g-kopf{min-height:72px;padding:12px 16px;gap:8px}
  .dt-faden{padding:16px;gap:12px}
  .dt-msg{max-width:88%}
  .dt-composer{padding:8px 12px 12px}
  .dt-senden{width:40px;padding:0;justify-content:center}
  .dt-senden-t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .dt-panel-zahl{display:none}
  .dt-zahl-mobil{display:block}
  .dt-leiste{padding:16px;border-radius:20px;gap:12px}
  .dt-leiste-kopf{grid-template-areas:"ueber alle" "titel titel"}
  .dt-leiste-reihe{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:420px){
  button.mbt.dt-kopf{padding:0 8px}
  .dt-stapel>.dt-av:not(:first-child),.dt-kopf-mehr{display:none}
}
[data-theme=dark] .dt-stapel>.dt-av{border-color:var(--flaeche-hoch)}
[data-theme=dark] .dt-av{border-color:color-mix(in srgb,var(--tinte) 14%,transparent)}
[data-theme=dark] .dt-leiste{background:var(--flaeche);border-color:var(--linie);box-shadow:none}
[data-theme=dark] .dt-karte{background:color-mix(in srgb,var(--st-ok) 6%,var(--flaeche-hoch));border-color:var(--linie)}
[data-theme=dark] .modal-bg .modal.dt-panel{background:var(--flaeche);box-shadow:0 40px 90px -30px color-mix(in srgb,var(--grund) 90%,transparent)}
[data-theme=dark] .dt-gespraech,[data-theme=dark] .dt-composer{background:var(--flaeche)}
[data-theme=dark] .dt-faden{background:var(--flaeche-tief)}
[data-theme=dark] .dt-blase{background:var(--flaeche-hoch);border-color:var(--linie)}
[data-theme=dark] .dt-mein .dt-blase{background:color-mix(in srgb,var(--akzent) 20%,var(--flaeche-hoch));border-color:color-mix(in srgb,var(--akzent) 38%,transparent)}
[data-theme=dark] .dt-blase.dt-empf{background:color-mix(in srgb,var(--akzent) 12%,var(--flaeche-hoch));border-color:color-mix(in srgb,var(--akzent) 45%,transparent)}
[data-theme=dark] .dt-empf-marke{color:var(--akzent-tx)}
[data-theme=dark] .dt-ueber{color:var(--akzent-tx)}
[data-theme=dark] .dt-panel-titel .dt-ueber{color:var(--nacht-gold)}
[data-theme=dark] .dt-eingabe{background:var(--flaeche-tief)}
[data-theme=dark] .dt-arten{background:var(--flaeche-tief);border-color:var(--linie)}
[data-theme=dark] .dt-art.an,[data-theme=dark] .dt-schnell-k{background:var(--flaeche-hoch);border-color:var(--linie)}
[data-theme=dark] .dt-composer .inp.dt-titel{background:var(--flaeche-hoch)}
[data-theme=dark] .dt-art.an{border-color:color-mix(in srgb,var(--akzent) 45%,transparent)}
[data-theme=dark] .dt-seite{background:var(--flaeche-tief)}
[data-theme=dark] .dt-zeile:hover,[data-theme=dark] .dt-zeile.an{background:var(--flaeche-hoch)}
[data-theme=dark] .dt-hinweis .dt-ic{color:var(--akzent-tx)}
[data-theme=dark] .dt-leer-ring{background:color-mix(in srgb,var(--akzent) 12%,var(--flaeche-hoch))}
/* 06.11.2026 · Teil 4 — die moderne Nachricht : Haken, aktiv/abwesend, Status, Reaktionen, Emojis, Zitat, Tage. */
.dt-punkt.dt-punkt-weg{background:var(--st-warn)}
.dt-anw-aktiv{color:var(--st-ok);font-weight:650}
.dt-anw-abwesend{color:var(--st-warn);font-weight:650}
.dt-schreibt{color:var(--akzent-tx);font-weight:650;font-style:italic;display:inline-flex;align-items:baseline;gap:2px}
.dt-punkte{display:inline-flex;gap:2px}
.dt-punkte i{width:4px;height:4px;border-radius:50%;background:currentColor;animation:dt-tipp 1.2s infinite ease-in-out}
.dt-punkte i:nth-child(2){animation-delay:.2s}.dt-punkte i:nth-child(3){animation-delay:.4s}
@keyframes dt-tipp{0%,80%,100%{opacity:.25}40%{opacity:1}}
@media (prefers-reduced-motion:reduce){.dt-punkte i{animation:none;opacity:.7}}
.dt-status{display:block;min-width:0;white-space:normal;overflow-wrap:break-word;hyphens:auto;font-size:var(--fs-3xs);line-height:1.4;color:var(--tx-body)}
.dt-g-statustext{font-size:var(--fs-xs)}
.dt-mein-status{display:flex;flex-direction:column;gap:8px;padding:0 8px 8px}
.dt-mein-status-k{display:flex;align-items:center;min-height:40px;padding:8px 12px;border-radius:12px;border:1px dashed color-mix(in srgb,var(--tinte) 22%,transparent);background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-xs);text-align:left;cursor:pointer}
.dt-mein-status-k:hover{background:var(--flaeche-tief)}
.dt-status-leer{display:inline-flex;align-items:center;gap:8px;color:var(--tx-muted)}
.dt-status-wahl,.dt-emoji-wahl{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:var(--flaeche);border:1px solid var(--linie);box-shadow:0 16px 32px -20px color-mix(in srgb,var(--tinte) 45%,transparent)}
.dt-status-t{font-size:var(--fs-sm)}
.dt-status-schnell,.dt-status-knoepfe{display:flex;flex-wrap:wrap;gap:4px}
.dt-status-knoepfe{justify-content:flex-end}
.dt-status-zeile{display:flex;align-items:center;gap:8px}
.dt-status-zeile .inp{flex:1 1 auto;min-width:0}
.dt-status-emoji{width:40px;height:40px;flex:0 0 auto;display:inline-grid;place-items:center;border-radius:12px;border:1px solid var(--linie);background:var(--flaeche-tief);font-size:var(--fs-lg);cursor:pointer;color:var(--tx-muted)}
.dt-status-zahl{font-size:var(--fs-3xs);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.dt-emo{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.dt-emoji-wahl{max-width:360px}
.dt-msg .dt-emoji-wahl{align-self:stretch}
.dt-emoji-gruppen{display:flex;gap:2px;overflow-x:auto}
.dt-emoji-tab{flex:0 0 auto;width:36px;height:36px;display:inline-grid;place-items:center;border-radius:8px;border:none;background:transparent;font-size:var(--fs-md);cursor:pointer;color:var(--tx-muted)}
.dt-emoji-tab.an{background:color-mix(in srgb,var(--akzent) 16%,var(--flaeche))}
.dt-emoji-gitter{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:2px;max-height:216px;overflow-y:auto}
.dt-emoji,.dt-reakt-k{width:36px;height:36px;display:inline-grid;place-items:center;border-radius:8px;border:none;background:transparent;font-size:var(--fs-lg);line-height:1;cursor:pointer;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;color:var(--tx-muted)}
.dt-emoji:hover,.dt-reakt-k:hover,.dt-emoji:focus-visible,.dt-reakt-k:focus-visible{background:var(--flaeche-tief)}
.dt-msg{position:relative}
.dt-reakt-leiste{display:flex;opacity:0;pointer-events:none;position:absolute;top:-40px;left:0;gap:2px;padding:2px;border-radius:999px;background:var(--flaeche);border:1px solid var(--linie);box-shadow:0 8px 20px -14px color-mix(in srgb,var(--tinte) 50%,transparent)}
.dt-mein .dt-reakt-leiste{left:auto;right:0}
.dt-msg:has(>.dt-blase:hover)>.dt-reakt-leiste,.dt-reakt-leiste:hover,.dt-reakt-leiste:focus-within,.dt-msg.dt-leiste-an>.dt-reakt-leiste{opacity:1;pointer-events:auto}
.dt-reakt-k{width:32px;height:32px;border-radius:50%}
.dt-reaktionen{display:flex;flex-wrap:wrap;gap:4px;margin-top:-8px;padding:0 8px}
.dt-reaktion{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:2px 8px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);font:inherit;font-size:var(--fs-xs);color:var(--tx-body);cursor:pointer}
.dt-reaktion.an{border-color:color-mix(in srgb,var(--st-info) 55%,transparent);background:color-mix(in srgb,var(--st-info) 12%,var(--flaeche))}
.dt-blase.dt-gross{background:transparent;border-color:transparent;box-shadow:none;padding:4px}
.dt-text-gross{font-size:var(--fs-xl);line-height:1.15;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.dt-haken{display:inline-flex;align-items:center;gap:4px;color:var(--tx-muted);cursor:default;border-radius:4px}
.dt-haken-gelesen{color:var(--st-info)}
.dt-haken-fehler{color:var(--st-gefahr);font-weight:650}
.dt-nochmal{border:none;background:transparent;padding:0;font:inherit;font-weight:650;color:var(--st-gefahr);text-decoration:underline;cursor:pointer}
.dt-quittung-info{font-weight:600;color:var(--tx-body)}
.dt-tag{align-self:center;display:flex;justify-content:center}
.dt-tag span{padding:4px 12px;border-radius:999px;background:var(--flaeche);border:1px solid var(--linie);font-size:var(--fs-3xs);font-weight:650;color:var(--tx-muted)}
.dt-zitat{display:flex;flex-direction:column;gap:2px;padding:6px 10px;border-radius:10px;border:none;border-left:3px solid var(--akzent);background:color-mix(in srgb,var(--tinte) 6%,transparent);font:inherit;font-size:var(--fs-xs);text-align:left;color:var(--tx-body);cursor:pointer;max-width:100%}
.dt-zitat span,.dt-zitat-band-t span{white-space:normal;overflow-wrap:break-word;hyphens:auto;color:var(--tx-muted)}
.dt-zitat-band{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:12px;border-left:3px solid var(--akzent);background:var(--flaeche-tief);color:var(--akzent-tx)}
.dt-zitat-band-t{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;font-size:var(--fs-xs);color:var(--tx-body)}
.dt-msg.dt-blitz .dt-blase{outline:2px solid var(--akzent);outline-offset:2px}
.dt-neu-unten{position:relative;align-self:center;display:inline-flex;align-items:center;gap:6px;margin:-48px 0 8px;min-height:36px;padding:6px 14px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);color:var(--akzent-tx);font:inherit;font-size:var(--fs-xs);font-weight:650;cursor:pointer;box-shadow:0 8px 20px -14px color-mix(in srgb,var(--tinte) 50%,transparent)}
[data-theme=dark] .dt-status-wahl,[data-theme=dark] .dt-emoji-wahl,[data-theme=dark] .dt-reakt-leiste,[data-theme=dark] .dt-reaktion,[data-theme=dark] .dt-tag span,[data-theme=dark] .dt-neu-unten{background:var(--flaeche-hoch)}
/* 06.11.2026 · Gruppe « Dispo » */
.dt-gruppe-ic{flex:0 0 auto;width:40px;height:40px;display:inline-grid;place-items:center;border-radius:12px;background:color-mix(in srgb,var(--akzent) 18%,var(--flaeche));color:var(--akzent-tx)}
.dt-g-kopf .dt-gruppe-ic{width:48px;height:48px;border-radius:14px}
.dt-gruppe-zeile{border:1px solid color-mix(in srgb,var(--akzent) 28%,transparent);margin-bottom:8px}
.dt-gruppe-marke{margin-left:6px;padding:1px 6px;border-radius:999px;font-size:var(--fs-3xs);font-weight:650;color:var(--akzent-tx);background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche))}
.dt-autor{font-size:var(--fs-xs);font-weight:700;color:var(--akzent-tx)}
.dt-stumm{margin-left:auto;white-space:nowrap}
.dt-gruppe-faden .dt-quittung-info{white-space:normal;max-width:min(320px,70vw)}
/* — 07.11.2026 · TEAM : l'onglet de Kommunikation (prototype v6) — la même messagerie en pleine page, deux colonnes ; bulles « moi » vertes, fil sur fond doux — */
.dt-panel.dt-tab{display:flex;flex-direction:column;height:calc(100dvh - 168px);min-height:520px;overflow:hidden;border-radius:16px;background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie)}
.dt-tab-h{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--linie);background:var(--flaeche)}
.dt-tab .dt-panel-b{grid-template-columns:clamp(300px,32%,420px) minmax(0,1fr)}
.dt-tab .dt-faden{background:color-mix(in srgb,var(--st-ok) 5%,var(--flaeche-tief))}
.dt-tab .dt-mein .dt-blase{background:color-mix(in srgb,var(--st-ok) 18%,var(--flaeche));border-color:color-mix(in srgb,var(--st-ok) 30%,transparent)}
.dt-chips{display:flex;gap:8px;margin:0 4px 12px;overflow-x:auto;scrollbar-width:none}
.dt-chip{flex:0 0 auto;min-height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tx-muted);font:inherit;font-size:var(--fs-sm);cursor:pointer}
.dt-chip[aria-pressed="true"]{background:color-mix(in srgb,var(--st-ok) 14%,var(--flaeche));border-color:color-mix(in srgb,var(--st-ok) 40%,transparent);color:var(--tinte);font-weight:600}
.dt-chip:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.dt-erwaehnung{color:var(--akzent);font-weight:600}
.dt-text code{font-size:var(--fs-xs);padding:0 4px;border-radius:4px;background:var(--flaeche-tief)}
@media (max-width:720px),(max-height:520px) and (max-width:1000px){.dt-panel.dt-tab{height:calc(100dvh - 120px);min-height:0;border-radius:12px}.dt-tab .dt-panel-b{grid-template-columns:minmax(0,1fr)}}
[data-theme=dark] .dt-tab .dt-mein .dt-blase{background:color-mix(in srgb,var(--st-ok) 22%,var(--flaeche-hoch));border-color:color-mix(in srgb,var(--st-ok) 36%,transparent)}
[data-theme=dark] .dt-tab .dt-faden{background:var(--flaeche-tief)}
.dt-tab-rahmen{display:flex;flex-direction:column;gap:12px}
.dt-push-hinweis{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:16px;background:color-mix(in srgb,var(--akzent) 10%,var(--flaeche));border:1px solid color-mix(in srgb,var(--akzent) 30%,transparent);color:var(--tinte)}
.dt-push-hinweis-ic{display:grid;place-items:center;width:40px;height:40px;flex:0 0 auto;border-radius:50%;background:var(--flaeche);color:var(--akzent)}
.dt-push-hinweis-t{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px;font-size:var(--fs-sm);line-height:1.4}
.dt-push-hinweis-ja{align-self:flex-start;padding:0;border:none;background:none;color:var(--akzent);font:inherit;font-weight:600;text-decoration:underline;cursor:pointer}
.dt-push-hinweis-x{flex:0 0 auto;width:32px;height:32px;border:none;border-radius:50%;background:none;color:var(--tx-muted);font-size:var(--fs-lg);cursor:pointer}
.dt-push-hinweis-x:focus-visible,.dt-push-hinweis-ja:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
/* — 07.11.2026 · TEAM v39 (étape 3-css) — la vue mobile est celle de l app MA (MA_MOBIL_QUERY, maV22.js) ;
   rien n est plus tronqué par « … » (v37) ; l écran bas (≤ 520 px) garde la place pour le fil — */
.dt-push-kurz{display:none}
/* le fil « Alle Mitarbeiter » sous la messagerie de l onglet Team (AlleMitarbeiterKanal, B.k2) */
.dt-tab-rahmen>.alle-kanal{display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:16px;background:var(--flaeche);border:1px solid var(--linie);color:var(--tinte);min-width:0}
.dt-tab-rahmen>.alle-kanal .alle-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;font-size:var(--fs-md)}
.dt-tab-rahmen>.alle-kanal .alle-kopf .fns{font-size:var(--fs-xs);color:var(--tx-muted)}
.dt-tab-rahmen>.alle-kanal .bubbles{max-height:min(320px,50dvh);overflow-y:auto}
.dt-tab-rahmen>.alle-kanal .bub-t{overflow-wrap:break-word;hyphens:auto}
.dt-tab-rahmen>.alle-kanal .chat-input{display:flex;gap:8px;align-items:flex-end;min-width:0}
.dt-tab-rahmen>.alle-kanal .chat-ta{flex:1 1 auto;min-width:0}
.dt-tab-rahmen>.alle-kanal .linkbtn.del{display:inline-flex;align-items:center;min-height:32px;padding:0 8px;margin-left:4px}
@media (max-width:720px),(max-height:520px) and (max-width:1000px){
  .dt-tab-h .dt-ueber,.dt-tab-h .dt-panel-ic{display:none}
  .dt-push-hinweis{padding:8px 12px;gap:8px}
  .dt-push-hinweis-ic,.dt-push-lang{display:none}
  .dt-push-kurz{display:inline}
}
@media (max-height:520px) and (max-width:1000px){
  .dt-push-hinweis{display:none}
  /* KOMM-11 · K-1 (CSS-MOBILE-A) : écran bas, clavier sorti (Capacitor redimensionne : 568×144, 844×176, 360×352). Tant qu'un champ du
     panneau a le focus (le clavier est là), la marge passe à 8 et l'en-tête se replie : la liste (ou le fil) prend toute la hauteur.
     Clavier rentré : rien ne change. Banc : scripts/css-mobil/komm-dt-panel-tastatur.mjs (mutant dtkopf). */
  .modal-bg:has(>.modal.dt-panel :is(input,textarea,[contenteditable=true]):focus){padding:8px}
  .modal-bg .modal.dt-panel:has(:is(input,textarea,[contenteditable=true]):focus){height:calc(100dvh - 16px)}
  .modal-bg .modal.dt-panel:has(:is(input,textarea,[contenteditable=true]):focus)>.modal-h.dt-panel-h{display:none}
  .dt-tab-h{padding:4px 12px;min-height:40px}
  .dt-g-kopf{min-height:40px;height:40px;padding:0 12px}
  .dt-g-kopf .dt-av,.dt-g-kopf .dt-gruppe-ic{width:32px;height:32px}
  .dt-g-kopf .dt-g-status{display:none}
  .dt-g-name{font-size:var(--fs-md);white-space:nowrap;overflow-x:auto;scrollbar-width:none}
  .dt-panel.dt-tab:not(.dt-mit-faden){height:auto;min-height:0}
  .dt-panel.dt-tab.dt-mit-faden{height:calc(100dvh - 48px);min-height:0}
  .dt-faden{padding:8px 12px;gap:8px}
}
/* — 08.11.2026 · KOMM-2 (a) : le rail de Team (Chats · Anforderungen …), en tête de la colonne liste (K1),
   et le panneau Anforderungen, qui prend la place de la liste. Jetons seuls ; rien ne défile en largeur. */
.dt-rail{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-3) 0}
.dt-rail-k{flex:0 1 auto;min-height:var(--tap);padding:var(--sp-2) var(--sp-4);border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:600;cursor:pointer;max-width:100%;white-space:normal;overflow-wrap:break-word}
.dt-rail-k[aria-pressed=true]{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
.dt-rail-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.dt-anforderungen{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-3);color:var(--tinte);min-width:0;overflow-y:auto}
.dt-anf-leiste{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2)}
.dt-anf-leiste h2{margin:0;font-size:var(--fs-lg)}
.dt-anforderungen .btn{min-height:var(--tap)}
.dt-anf-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}
.dt-anf{border:1px solid var(--linie);border-radius:var(--sp-3);background:var(--flaeche-tief);min-width:0}
.dt-anf.u{border-color:color-mix(in srgb,var(--st-gefahr) 40%,var(--linie))}
.dt-anf-kopf{display:flex;align-items:center;gap:var(--sp-3);width:100%;min-height:52px;padding:var(--sp-2) var(--sp-3);border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;min-width:0}
.dt-anf-kopf:focus-visible{outline:2px solid var(--akzent);outline-offset:-2px;border-radius:var(--sp-3)}
.dt-anf-text{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
.dt-anf-text b,.dt-anf-text small{overflow-wrap:break-word}
.dt-anf-text small{color:var(--tx-muted);font-size:var(--fs-sm)}
.dt-anf-frist{flex:0 0 auto;padding:2px 10px;border-radius:999px;background:var(--flaeche);color:var(--tx-muted);font-size:var(--fs-sm);font-weight:600;white-space:nowrap}
.dt-anf-frist.u{background:color-mix(in srgb,var(--st-gefahr) 12%,transparent);color:var(--st-gefahr)}.dt-anf-text small[data-ton="rot"]{color:var(--st-gefahr);font-weight:600}.dt-anf-text small[data-ton="orange"]{color:var(--st-warn)}
.dt-anf-detail{display:flex;flex-direction:column;gap:var(--sp-2);padding:0 var(--sp-3) var(--sp-3)}
.dt-anf-notiz{margin:0;overflow-wrap:break-word}
.dt-anf-lead{font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.4}
.dt-anf-empf{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-1)}
.dt-anf-empf li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--sp-1) var(--sp-3);overflow-wrap:break-word}
.dt-anf-empf li small{color:var(--tx-muted)}
.dt-anf-empf li[data-status=ueberfaellig] small{color:var(--st-gefahr)}
.dt-anf-empf li[data-status=erledigt] small{color:var(--st-ok)}
.dt-anf-aktionen{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.dt-anf-neu{display:flex;flex-direction:column;gap:10px;padding:var(--sp-3);border:1px solid var(--linie);border-radius:var(--sp-3);min-width:0}
.dt-anf-neu h3{margin:0;font-size:var(--fs-md)}
.dt-feld{display:flex;flex-direction:column;gap:4px;min-width:0;border:0;padding:0;margin:0}
.dt-feld>span,.dt-feld>legend{font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted);padding:0}
.dt-feld select,.dt-feld input,.dt-feld textarea{min-height:44px;max-width:100%;min-width:0;font:inherit}
.dt-anf-kand{display:flex;flex-direction:column;max-height:240px;overflow-y:auto;margin-top:6px}
.dt-anf-ma{display:flex;align-items:center;gap:10px;min-height:var(--tap);overflow-wrap:break-word}
.dt-anf-ma input{width:20px;height:20px;min-height:0;flex:0 0 auto}
.dt-anf-fehler{margin:0;color:var(--st-gefahr);font-weight:600}
.dt-anf-erledigt summary{min-height:44px;display:flex;align-items:center;cursor:pointer}
`;
