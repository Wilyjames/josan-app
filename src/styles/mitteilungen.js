// ============================================================
//  03.11.2026 · DIE MITTEILUNGEN-ZENTRALE (modules/mitteilungen).
//  Kopf und Bereiche sind die gemeinsamen (mod-kopf, mod-bereiche aus
//  modulPremium.js) ; hier nur die Schlange « Anfragen der Mitarbeiter » und
//  die Gruppierung der drei Nachrichten-Bausteine, NUR per CSS :
//  .mz-mod ist der Rahmen, .mz-zentrale sein erstes Kind ; im Bereich
//  « anfragen » werden die folgenden Geschwister (Chat, Posteingang,
//  Mitteilungen) ausgeblendet, nicht abgebaut.
//  Nur Jetons (hell und dunkel), keine feste Farbe, kein Verlauf, keine
//  Position fest/klebend, kein z-index, kein transform : die Barren bleiben oben.
// ============================================================
export const MITTEILUNGEN_CSS = `
.mz-mod{display:flex;flex-direction:column;gap:16px}
.mz-mod>.mz-zentrale{display:flex;flex-direction:column;gap:14px}
.mz-mod>.mz-zentrale[data-mz-bereich="anfragen"]~*{display:none}
.mz-mod>.mz-zentrale[data-mz-bereich="nachrichten"]~*{margin-top:0}
.mz-zentrale .mod-kopf-satz{max-width:72ch;line-height:1.5}
.mz-zentrale .mod-bereiche{grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}

.mz-schlange{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:22px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 18px 40px -30px color-mix(in srgb,var(--tinte) 32%,transparent)}
.mz-leiste{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;padding-bottom:12px;border-bottom:1px solid color-mix(in srgb,var(--tinte) 7%,transparent)}
.mz-filter{display:flex;flex-wrap:wrap;gap:6px}
.mz-filter-chip{font:inherit;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid color-mix(in srgb,var(--tinte) 10%,transparent);background:var(--flaeche);color:var(--tx-body);font-size:var(--fs-sm);font-weight:600;letter-spacing:-.005em;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.mz-filter-chip:hover{border-color:color-mix(in srgb,var(--akzent) 40%,transparent);color:var(--tinte)}
.mz-filter-chip:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.mz-filter-chip.an{background:var(--tinte);border-color:var(--tinte);color:var(--flaeche)}
.mz-filter-n{min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;background:color-mix(in srgb,var(--tinte) 7%,transparent);color:var(--tx-muted)}
.mz-filter-chip.an .mz-filter-n{background:var(--akzent);color:var(--akzent-tinte)}
.mz-suche{display:flex;flex-direction:column;gap:4px;flex:0 1 280px;min-width:200px}
.mz-suche-lbl{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tx-muted)}
.mz-suche input{font:inherit;font-size:var(--fs-sm);min-height:38px;padding:8px 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--tinte) 12%,transparent);background:var(--flaeche-tief);color:var(--tinte);box-sizing:border-box;width:100%}
.mz-suche input:focus{outline:none;border-color:var(--akzent);box-shadow:0 0 0 3px color-mix(in srgb,var(--akzent) 18%,transparent)}

.mz-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.mz-zeile{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent);transition:border-color .15s,box-shadow .15s,background .15s}
.mz-zeile:hover{border-color:color-mix(in srgb,var(--akzent) 30%,transparent);box-shadow:0 12px 28px -22px color-mix(in srgb,var(--tinte) 40%,transparent)}
.mz-zeile[data-prio="3"]{border-color:color-mix(in srgb,var(--st-gefahr) 22%,transparent);box-shadow:inset 3px 0 0 var(--st-gefahr);background:color-mix(in srgb,var(--st-gefahr) 3%,var(--flaeche))}
.mz-zeile[data-prio="2"]{box-shadow:inset 3px 0 0 var(--st-warn)}
.mz-avatar{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:var(--fs-sm);font-weight:700;letter-spacing:.02em;color:var(--akzent-tx);background:var(--akzent-weich);border:1px solid color-mix(in srgb,var(--akzent) 30%,transparent)}
.mz-zeile[data-prio="3"] .mz-avatar{color:var(--st-gefahr);background:var(--st-gefahr-fl);border-color:color-mix(in srgb,var(--st-gefahr) 30%,transparent)}
.mz-zeile-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.mz-zeile-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}
.mz-name{font-size:var(--fs-md);font-weight:650;letter-spacing:-.012em;color:var(--tinte)}
.mz-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:var(--st-neutral-fl);color:var(--st-neutral)}
.mz-chip[data-art="nachricht"],.mz-chip[data-art="unterkunft"]{background:var(--st-info-fl);color:var(--st-info)}
.mz-chip[data-art="abwesenheit"],.mz-chip[data-art="kraftstoff"]{background:var(--st-warn-fl);color:var(--st-warn)}
.mz-chip[data-art="antrag"]{background:var(--akzent-weich);color:var(--akzent-tx)}
.mz-chip[data-art="ln"]{background:var(--st-ok-fl);color:var(--st-ok)}
.mz-dringend{padding:2px 9px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:var(--st-gefahr);color:var(--flaeche)}
.mz-ungelesen{min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;background:var(--akzent);color:var(--akzent-tinte)}
.mz-titel{font-size:var(--fs-sm);font-weight:600;color:var(--tx-body)}
.mz-detail{font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mz-meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin-top:2px;font-size:var(--fs-xs);color:var(--tx-muted)}
.mz-meta>span+span::before{content:"·";margin-right:12px;color:var(--linie)}
.mz-seit{font-variant-numeric:tabular-nums}
.mz-ort{font-weight:600;color:var(--tx-body)}
.mz-kw{font-variant-numeric:tabular-nums;letter-spacing:.02em}
.mz-seit[data-stufe="wartet"]{color:var(--st-warn);font-weight:600}
.mz-seit[data-stufe="lange"]{color:var(--st-gefahr);font-weight:700;padding:1px 8px;border-radius:999px;background:var(--st-gefahr-fl)}
.mz-aktionen{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px}
.mz-btn{font:inherit;font-size:var(--fs-sm);font-weight:600;letter-spacing:-.005em;min-height:38px;padding:8px 16px;border-radius:999px;cursor:pointer;border:1px solid transparent;transition:background .15s,border-color .15s,color .15s,opacity .15s;white-space:nowrap}
.mz-btn:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.mz-btn:disabled{opacity:.55;cursor:default}
.mz-btn-prim{background:var(--tinte);color:var(--flaeche);border-color:var(--tinte)}
.mz-btn-prim:hover:not(:disabled){background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
.mz-btn-leise{background:transparent;color:var(--tx-body);border-color:color-mix(in srgb,var(--tinte) 14%,transparent)}
.mz-btn-leise:hover:not(:disabled){border-color:var(--akzent);color:var(--tinte)}

.mz-leer{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:44px 20px 40px}
.mz-leer-zeichen{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font-size:var(--fs-2xl);font-weight:700;color:var(--st-ok);background:var(--st-ok-fl);box-shadow:0 0 0 8px color-mix(in srgb,var(--st-ok) 8%,transparent);margin-bottom:8px}
.mz-leer b{font-size:var(--fs-lg);font-weight:650;letter-spacing:-.015em;color:var(--tinte)}
.mz-leer span{font-size:var(--fs-sm);color:var(--tx-muted);max-width:46ch}
.mz-leer .mz-btn{margin-top:6px}
.mz-hinweis{margin:0;font-size:var(--fs-xs);color:var(--tx-muted)}
.mz-faden{border-radius:22px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent);padding:12px;box-shadow:0 18px 40px -30px color-mix(in srgb,var(--tinte) 32%,transparent)}

.mz-zeile-platz{pointer-events:none}
.mz-zeile-platz .mz-avatar{background:var(--flaeche-tief);border-color:transparent}
.mz-platz-b,.mz-platz-s{display:block;height:12px;border-radius:999px;background:var(--flaeche-tief);animation:mzAtmen 1.4s ease-in-out infinite}
.mz-platz-b{width:40%}
.mz-platz-s{width:70%;margin-top:8px;height:10px}
@keyframes mzAtmen{0%,100%{opacity:1}50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){.mz-platz-b,.mz-platz-s{animation:none}}

@media (max-width:720px){
  .mz-schlange{padding:12px;border-radius:18px}
  .mz-zeile{grid-template-columns:38px minmax(0,1fr);gap:10px 12px;padding:12px}
  .mz-avatar{width:38px;height:38px;font-size:var(--fs-xs)}
  .mz-aktionen{grid-column:1/-1;justify-content:stretch}
  .mz-aktionen .mz-btn{flex:1 1 0}
  .mz-suche{flex:1 1 100%}
  .mz-filter{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
  .mz-filter-chip{flex:0 0 auto}
  .mz-detail{white-space:normal}
  .mz-meta>span+span::before{display:none}
}

[data-theme=dark] .mz-schlange,[data-theme=dark] .mz-faden{background:var(--flaeche);border-color:var(--linie);box-shadow:0 18px 40px -30px color-mix(in srgb,var(--grund) 80%,transparent)}
[data-theme=dark] .mz-zeile{background:var(--flaeche-hoch);border-color:var(--linie-weich)}
[data-theme=dark] .mz-zeile:hover{border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 12px 28px -22px color-mix(in srgb,var(--grund) 90%,transparent)}
[data-theme=dark] .mz-zeile[data-prio="3"]{background:color-mix(in srgb,var(--st-gefahr) 8%,var(--flaeche-hoch));border-color:color-mix(in srgb,var(--st-gefahr) 30%,transparent)}
[data-theme=dark] .mz-filter-chip{background:var(--flaeche-hoch);border-color:var(--linie);color:var(--tx-body)}
[data-theme=dark] .mz-filter-chip.an{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
[data-theme=dark] .mz-filter-chip.an .mz-filter-n{background:color-mix(in srgb,var(--akzent-tinte) 18%,transparent);color:var(--akzent-tinte)}
[data-theme=dark] .mz-filter-n{background:var(--flaeche-tief);color:var(--tx-muted)}
[data-theme=dark] .mz-suche input{background:var(--flaeche-tief);border-color:var(--linie);color:var(--tinte)}
[data-theme=dark] .mz-btn-prim{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
[data-theme=dark] .mz-btn-prim:hover:not(:disabled){opacity:.9}
[data-theme=dark] .mz-btn-leise{border-color:var(--linie);color:var(--tx-body)}
[data-theme=dark] .mz-avatar{background:color-mix(in srgb,var(--akzent) 16%,var(--flaeche-hoch));color:var(--akzent)}
[data-theme=dark] .mz-dringend{background:var(--st-gefahr-fl);color:var(--st-gefahr);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-gefahr) 40%,transparent)}
[data-theme=dark] .mz-leiste{border-bottom-color:var(--linie)}
`;
