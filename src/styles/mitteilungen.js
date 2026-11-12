// ============================================================
//  03.11.2026 · DIE MITTEILUNGEN-ZENTRALE (modules/mitteilungen).
//  09.11.2026 · ANFR-1 — le propriétaire : « au niveau des Anträge le css et texte
//  doit être plus premium.. ça doit être mieux sortiert et mieux
//  dargestellt. » Daher : die Schlange in BÄNDERN (Dringend · Diese Woche ·
//  Neu, warteschlange.js#gruppiereWarteschlange), eine EINZIGE Reihe Filter
//  (Arten ohne Anfrage treten zurück), die Suche als Pille in derselben
//  Leiste, und die PALETTE DES TEAMS : Nachtblau und Gold.
//
//  SPEZIFITÄT (ANFR-1, Entscheid) : styles/refonte/kommunikation.js schreibt
//  die Schlange unter « .rf-komm-msgs .mz-* » (0,2,0) und steht SPÄTER im
//  Blatt (qualitaet.js). Diese Datei gehört dem Panel Anfragen, jene nicht —
//  also wird hier NICHTS dort geändert : die Regeln des Panels tragen das
//  Präfix « .mz-zentrale.rf-komm-msgs » (0,3,0) und gewinnen von selbst.
//  Die Berührungsflächen des Telefons ([class*=rf-komm] :is(…):not(#…),
//  (1,2,0)) bleiben stärker — so soll es sein.
//
//  Kopf und Bereiche sind die gemeinsamen (mod-kopf, mod-bereiche aus
//  modulPremium.js) ; hier nur die Schlange « Anfragen der Mitarbeiter » und
//  die Gruppierung der drei Nachrichten-Bausteine, NUR per CSS :
//  .mz-mod ist der Rahmen, .mz-zentrale sein erstes Kind ; im Bereich
//  « anfragen » werden die folgenden Geschwister (Chat, Posteingang,
//  Mitteilungen) ausgeblendet, nicht abgebaut.
//  Nur Jetons (hell und dunkel), keine feste Farbe, kein Verlauf, keine
//  Position fest/klebend, kein z-index, kein transform : die Barren bleiben oben.
// ============================================================
const P = ".mz-zentrale.rf-komm-msgs ";          // das Panel Anfragen, und nur es
const D = "[data-theme=dark] .mz-zentrale.rf-komm-msgs ";

export const MITTEILUNGEN_CSS = `
.mz-mod{display:flex;flex-direction:column;gap:16px}
.mz-mod>.mz-zentrale{display:flex;flex-direction:column;gap:14px}
.mz-mod>.mz-zentrale[data-mz-bereich="anfragen"]~*{display:none}
.mz-mod>.mz-zentrale[data-mz-bereich="nachrichten"]~*{margin-top:0}
.mz-zentrale .mod-kopf-satz{max-width:72ch;line-height:1.5}
.mz-zentrale .mod-bereiche{grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}
.mz-zentrale.rf-komm-msgs{--mz-nacht:var(--rf-k-nacht,var(--tm-nacht,var(--tinte)));--mz-ink:var(--rf-k-nacht,var(--tm-nacht,var(--tinte)));--mz-gold:var(--akzent);--mz-gold-tx:var(--akzent-tx);--mz-gold-hell:var(--tm-gold-hell,var(--akzent));--mz-rot:var(--st-gefahr);--mz-rot-fl:var(--st-gefahr-fl);--mz-linie:var(--rf-k-rand,color-mix(in srgb,var(--mz-ink) 16%,transparent));--mz-linie-fein:color-mix(in srgb,var(--mz-ink) 9%,transparent);--mz-papier:var(--rf-k-papier,var(--flaeche-tief))}

/* ---------- die Schlange : eine ruhige Fläche, kein Kasten im Kasten ---------- */
${P}.mz-schlange{display:flex;flex-direction:column;gap:18px;padding:20px 22px 22px;border-radius:22px;background:var(--flaeche);border:1px solid var(--mz-linie-fein);box-shadow:0 1px 2px color-mix(in srgb,var(--mz-ink) 5%,transparent),0 24px 56px -42px color-mix(in srgb,var(--mz-ink) 40%,transparent)}

/* ---------- Leiste : eine Reihe Filter, die Suche rechts ---------- */
${P}.mz-leiste{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 14px;padding:0 0 16px;border:0;border-bottom:1px solid var(--mz-linie-fein)}
${P}.mz-filter{display:flex;flex-wrap:nowrap;align-items:center;gap:4px;flex:1 1 360px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:2px 0 4px;border:0;border-radius:0;background:none;-webkit-overflow-scrolling:touch}
${P}.mz-filter::-webkit-scrollbar{height:0;width:0}
${P}.mz-filter-chip{font:inherit;flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:5px 11px;border-radius:999px;border:1px solid var(--mz-linie);background:var(--flaeche);color:var(--tx-body);font-size:var(--fs-sm);font-weight:600;letter-spacing:-.006em;box-shadow:none;cursor:pointer;transition:background .16s,border-color .16s,color .16s}
${P}.mz-filter-chip:hover{border-color:color-mix(in srgb,var(--mz-gold) 50%,transparent);background:color-mix(in srgb,var(--mz-gold) 7%,var(--flaeche));color:var(--mz-ink)}
${P}.mz-filter-chip:focus-visible{outline:2px solid var(--mz-gold);outline-offset:2px}
${P}.mz-filter-chip.an{background:var(--mz-nacht);border-color:var(--mz-nacht);color:var(--mz-gold-hell);box-shadow:none}
${P}.mz-filter-ic{font-size:var(--fs-xs);line-height:1;opacity:.92}
${P}.mz-filter-tx{white-space:nowrap}
${P}.mz-filter-n{min-width:0;height:auto;padding:0;border-radius:0;display:inline;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.02em;color:var(--tx-muted);background:none}
${P}.mz-filter-chip.an .mz-filter-n{color:var(--mz-gold-hell);background:none;opacity:.82}
${P}.mz-filter-ruhig{flex:0 0 auto;padding-left:4px;font-size:var(--fs-3xs);font-weight:600;letter-spacing:.04em;color:color-mix(in srgb,var(--tx-muted) 70%,transparent);white-space:nowrap}
${P}.mz-suche{display:flex;flex-direction:row;align-items:center;gap:7px;flex:0 1 228px;min-width:172px;min-height:34px;padding:0 13px;border-radius:999px;border:1px solid var(--mz-linie);background:var(--mz-papier);transition:border-color .16s,box-shadow .16s}
${P}.mz-suche:focus-within{border-color:var(--mz-gold);box-shadow:0 0 0 3px color-mix(in srgb,var(--mz-gold) 16%,transparent)}
${P}.mz-suche-ic{font-size:var(--fs-lg);line-height:1;color:var(--tx-muted)}
${P}.mz-suche-lbl{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;font-size:var(--fs-3xs);letter-spacing:0;text-transform:none}
${P}.mz-suche input{font:inherit;font-size:var(--fs-sm);flex:1 1 auto;min-width:0;width:auto;min-height:32px;padding:0;border:0;border-radius:0;background:transparent;color:var(--tinte);box-sizing:border-box}
${P}.mz-suche input::placeholder{color:var(--tx-muted);opacity:.85}
${P}.mz-suche input:focus{outline:none;box-shadow:none}
${P}.mz-suche input::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}

/* ---------- Bänder : Dringend · Diese Woche · Neu ---------- */
${P}.mz-baender{display:flex;flex-direction:column;gap:18px}
${P}.mz-band{display:flex;flex-direction:column;gap:8px;border:0;padding:0;margin:0;background:none}
${P}.mz-band-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 9px;padding:0 2px}
${P}.mz-band-punkt{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:color-mix(in srgb,var(--mz-ink) 32%,transparent);align-self:center}
${P}.mz-band-titel{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mz-ink)}
${P}.mz-band-n{font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.02em;color:var(--tx-muted);padding:1px 7px;border-radius:999px;background:color-mix(in srgb,var(--mz-ink) 7%,transparent)}
${P}.mz-band-unter{font-size:var(--fs-3xs);font-weight:500;letter-spacing:.01em;color:color-mix(in srgb,var(--tx-muted) 80%,transparent)}
${P}.mz-band[data-gruppe="dringend"] .mz-band-punkt{background:var(--mz-rot)}
${P}.mz-band[data-gruppe="dringend"] .mz-band-titel{color:var(--mz-rot)}
${P}.mz-band[data-gruppe="bald"] .mz-band-punkt{background:var(--mz-gold)}
${P}.mz-band[data-gruppe="neu"] .mz-band-punkt{background:color-mix(in srgb,var(--mz-ink) 26%,transparent)}

/* ---------- die Zeile : wer · was · woher · seit wann ---------- */
${P}.mz-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:none;overflow:visible;scrollbar-gutter:auto}
${P}.mz-zeile{display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:15px;padding:14px 17px;border-radius:16px;background:var(--flaeche);border:1px solid var(--mz-linie-fein);border-top:1px solid var(--mz-linie-fein);box-shadow:none;transition:border-color .16s,box-shadow .16s,background .16s}
${P}.mz-zeile:hover{border-color:color-mix(in srgb,var(--mz-gold) 44%,transparent);background:color-mix(in srgb,var(--mz-gold) 4%,var(--flaeche));box-shadow:0 14px 34px -28px color-mix(in srgb,var(--mz-ink) 50%,transparent)}
${P}.mz-zeile[data-prio="3"]{border-color:var(--mz-linie-fein);box-shadow:inset 3px 0 0 var(--mz-rot);background:var(--flaeche)}
${P}.mz-zeile[data-prio="3"]:hover{border-color:color-mix(in srgb,var(--mz-rot) 34%,transparent);background:color-mix(in srgb,var(--mz-rot) 4%,var(--flaeche));box-shadow:inset 3px 0 0 var(--mz-rot),0 14px 34px -28px color-mix(in srgb,var(--mz-ink) 50%,transparent)}
${P}.mz-zeile[data-prio="2"]{box-shadow:inset 3px 0 0 color-mix(in srgb,var(--mz-gold) 72%,transparent)}
${P}.mz-zeile[data-prio="2"]:hover{box-shadow:inset 3px 0 0 var(--mz-gold),0 14px 34px -28px color-mix(in srgb,var(--mz-ink) 50%,transparent)}
${P}.mz-avatar{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:var(--fs-sm);font-weight:700;letter-spacing:.02em;color:var(--mz-ink);background:color-mix(in srgb,var(--mz-ink) 8%,var(--flaeche));border:1px solid color-mix(in srgb,var(--mz-ink) 13%,transparent)}
${P}.mz-zeile-text{display:flex;flex-direction:column;gap:3px;min-width:0}
${P}.mz-zeile-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:5px 8px}
${P}.mz-name{font-size:var(--fs-md);font-weight:650;letter-spacing:-.014em;color:var(--mz-ink)}
${P}.mz-chip{display:inline-flex;align-items:center;gap:4px;min-height:19px;padding:1px 8px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.07em;text-transform:uppercase;box-shadow:none;background:color-mix(in srgb,var(--mz-ink) 7%,transparent);color:color-mix(in srgb,var(--mz-ink) 76%,transparent)}
${P}.mz-chip-ic{font-size:var(--fs-3xs);line-height:1;letter-spacing:0}
${P}.mz-chip[data-art="nachricht"],${P}.mz-chip[data-art="unterkunft"]{background:var(--st-info-fl);color:var(--st-info)}
${P}.mz-chip[data-art="abwesenheit"],${P}.mz-chip[data-art="kraftstoff"]{background:var(--st-warn-fl);color:var(--st-warn)}
${P}.mz-chip[data-art="antrag"]{background:var(--akzent-weich);color:var(--mz-gold-tx)}
${P}.mz-chip[data-art="ln"],${P}.mz-chip[data-art="material"]{background:var(--st-ok-fl);color:var(--st-ok)}
${P}.mz-dringend{display:inline-flex;align-items:center;min-height:19px;padding:1px 8px;border-radius:999px;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.07em;text-transform:uppercase;box-shadow:none;background:var(--mz-rot-fl);color:var(--mz-rot)}
${P}.mz-ungelesen{min-width:19px;height:19px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;background:var(--mz-nacht);color:var(--mz-gold-hell)}
${P}.mz-seit{margin-left:auto;flex:0 0 auto;font-size:var(--fs-3xs);font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:.03em;color:var(--tx-muted);padding:2px 8px;border-radius:999px;background:none}
${P}.mz-seit[data-stufe="wartet"]{color:var(--mz-gold-tx);background:var(--akzent-weich)}
${P}.mz-seit[data-stufe="lange"]{color:var(--mz-rot);background:var(--mz-rot-fl)}
${P}.mz-titel{font-size:var(--fs-sm);font-weight:600;letter-spacing:-.006em;color:var(--tinte)}
${P}.mz-detail{font-size:var(--fs-sm);font-weight:400;color:var(--tx-muted);line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${P}.mz-meta{display:flex;flex-wrap:wrap;align-items:center;gap:3px 10px;margin-top:3px;font-size:var(--fs-3xs);font-weight:600;letter-spacing:.04em;color:var(--tx-muted)}
${P}.mz-meta>span+span::before{content:"·";margin-right:10px;color:color-mix(in srgb,var(--mz-ink) 24%,transparent)}
${P}.mz-ort{text-transform:uppercase;letter-spacing:.08em;font-weight:600;color:var(--tx-muted)}
${P}.mz-kw{font-variant-numeric:tabular-nums;letter-spacing:.05em}

/* ---------- Aktionen : eine erste, eine stille ---------- */
${P}.mz-aktionen{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:7px}
${P}.mz-btn{font:inherit;font-size:var(--fs-sm);font-weight:600;letter-spacing:-.004em;min-height:34px;padding:6px 16px;border-radius:999px;cursor:pointer;border:1px solid transparent;transition:background .16s,border-color .16s,color .16s,opacity .16s;white-space:nowrap}
${P}.mz-btn:focus-visible{outline:2px solid var(--mz-gold);outline-offset:2px}
${P}.mz-btn:disabled{opacity:.5;cursor:default}
${P}.mz-btn-prim{background:var(--mz-nacht);color:var(--mz-gold-hell);border-color:var(--mz-nacht);font-weight:650}
${P}.mz-btn-prim:hover:not(:disabled){background:var(--mz-gold);border-color:var(--mz-gold);color:var(--akzent-tinte)}
${P}.mz-btn-leise{background:transparent;color:color-mix(in srgb,var(--mz-ink) 84%,transparent);border-color:var(--mz-linie);border-radius:999px}
${P}.mz-btn-leise:hover:not(:disabled){border-color:color-mix(in srgb,var(--mz-gold) 60%,transparent);background:color-mix(in srgb,var(--mz-gold) 8%,transparent);color:var(--mz-ink)}

/* ---------- leere und stille Zustände ---------- */
${P}.mz-leer{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:52px 20px 48px}
${P}.mz-leer-zeichen{width:60px;height:60px;border-radius:50%;display:grid;place-items:center;font-size:var(--fs-xl);font-weight:700;color:var(--st-ok);background:var(--st-ok-fl);box-shadow:0 0 0 9px color-mix(in srgb,var(--st-ok) 7%,transparent);margin-bottom:10px}
${P}.mz-leer b{font-size:var(--fs-lg);font-weight:650;letter-spacing:-.018em;color:var(--mz-ink)}
${P}.mz-leer span{font-size:var(--fs-sm);color:var(--tx-muted);max-width:46ch;line-height:1.55}
${P}.mz-leer .mz-btn{margin-top:8px}
${P}.mz-hinweis{margin:0;font-size:var(--fs-3xs);font-weight:600;letter-spacing:.04em;color:color-mix(in srgb,var(--tx-muted) 84%,transparent)}

@keyframes mzAtmen{0%,100%{opacity:.5}50%{opacity:.9}}
${P}.mz-zeile-platz{pointer-events:none}
${P}.mz-zeile-platz .mz-avatar{background:var(--mz-papier);border-color:transparent}
${P}.mz-platz-b,${P}.mz-platz-s{display:block;height:12px;border-radius:999px;background:var(--mz-papier);animation:mzAtmen 1.4s ease-in-out infinite}
${P}.mz-platz-b{width:40%}
${P}.mz-platz-s{width:70%;margin-top:8px;height:10px}

@media (prefers-reduced-motion:reduce){${P}.mz-platz-b,${P}.mz-platz-s{animation:none}}

@media (max-width:620px){
  ${P}.mz-schlange{padding:13px 13px 15px;border-radius:18px;gap:14px}
  ${P}.mz-leiste{padding-bottom:12px;gap:10px}
  ${P}.mz-zeile{grid-template-columns:36px minmax(0,1fr);gap:9px 12px;padding:12px 13px}
  ${P}.mz-avatar{width:36px;height:36px;font-size:var(--fs-xs)}
  ${P}.mz-aktionen{grid-column:1/-1;justify-content:stretch;margin-top:4px}
  ${P}.mz-aktionen .mz-btn{flex:1 1 0}
  ${P}.mz-suche{flex:1 1 100%}
  ${P}.mz-filter-ruhig{display:none}
  ${P}.mz-seit{margin-left:0;padding-left:0;padding-right:0}
  ${P}.mz-detail{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  ${P}.mz-meta>span+span::before{display:none}
  ${P}.mz-baender{gap:15px}
}

/* ---------- dunkel : das Nachtblau wird zur Tinte der Maison ---------- */
[data-theme=dark] .mz-zentrale.rf-komm-msgs{--mz-ink:var(--tinte);--mz-linie:var(--linie);--mz-linie-fein:var(--linie-weich)}
${D}.mz-schlange{background:var(--flaeche);border-color:var(--linie);box-shadow:0 24px 56px -42px color-mix(in srgb,var(--grund) 86%,transparent)}
${D}.mz-zeile{background:var(--flaeche-hoch);border-color:var(--linie-weich)}
${D}.mz-zeile:hover{border-color:color-mix(in srgb,var(--akzent) 48%,transparent);background:color-mix(in srgb,var(--akzent) 7%,var(--flaeche-hoch))}
${D}.mz-zeile[data-prio="3"]{background:var(--flaeche-hoch);border-color:var(--linie-weich);box-shadow:inset 3px 0 0 var(--st-gefahr)}
${D}.mz-avatar{background:color-mix(in srgb,var(--akzent) 16%,var(--flaeche-hoch));color:var(--akzent);border-color:color-mix(in srgb,var(--akzent) 28%,transparent)}
${D}.mz-band-titel{color:var(--tinte)}
${D}.mz-band-n{background:color-mix(in srgb,var(--tinte) 10%,transparent)}
${D}.mz-band-punkt{background:color-mix(in srgb,var(--tinte) 34%,transparent)}
${D}.mz-band[data-gruppe="bald"] .mz-band-punkt{background:var(--akzent)}
${D}.mz-filter-chip{background:var(--flaeche-hoch);border-color:var(--linie);color:var(--tx-body)}
${D}.mz-filter-chip:hover{background:color-mix(in srgb,var(--akzent) 11%,var(--flaeche-hoch));color:var(--tinte)}
${D}.mz-filter-chip.an{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
${D}.mz-filter-chip.an .mz-filter-n{color:var(--akzent-tinte)}
${D}.mz-suche{background:var(--flaeche-tief);border-color:var(--linie)}
${D}.mz-chip{background:color-mix(in srgb,var(--tinte) 11%,transparent);color:var(--tx-body)}
${D}.mz-chip[data-art="antrag"]{background:color-mix(in srgb,var(--akzent) 19%,transparent);color:var(--akzent)}
${D}.mz-seit[data-stufe="wartet"]{color:var(--akzent);background:color-mix(in srgb,var(--akzent) 15%,transparent)}
${D}.mz-ungelesen{background:var(--akzent);color:var(--akzent-tinte)}
${D}.mz-btn-prim,${D}.mz-btn-prim:hover:not(:disabled){background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
${D}.mz-btn-prim:hover:not(:disabled){opacity:.9}
${D}.mz-btn-leise{border-color:var(--linie);color:var(--tx-body)}
${D}.mz-btn-leise:hover:not(:disabled){border-color:color-mix(in srgb,var(--akzent) 58%,transparent);background:color-mix(in srgb,var(--akzent) 11%,transparent);color:var(--tinte)}
${D}.mz-leer b{color:var(--tinte)}
${D}.mz-leiste{border-bottom-color:var(--linie)}
`;
