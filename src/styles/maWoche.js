// ============================================================
//  03.11.2026 · MA-WOCHE (modules/ma/maWocheKalender.jsx) — der Wochen-
//  kalender oben im Plan des Mitarbeiters und seine EINE nächste Aktion.
//  Eigene Feuille (styles.js bleibt zeilengenau, Invariante 21440). Nur
//  Jetons der Maison ; kein Hex, kein rgba, keine feste Graisse.
// ============================================================
export const MA_WOCHE_CSS = `
/* ---- 03.11.2026 · MA-Woche : Kalender + nächste Aktion ---- */
.mwk{background:var(--flaeche);border:1px solid var(--linie-weich);border-radius:var(--r-l);
 padding:var(--sp-5) var(--sp-4) var(--sp-4);margin:0 0 var(--sp-4);box-shadow:var(--sh-1);
 animation:mwk-ein .45s cubic-bezier(.2,.7,.3,1) backwards}
.mwk-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3);flex-wrap:wrap;padding:0 var(--sp-1) var(--sp-4)}
.mwk-titel{font-size:var(--t-titel);font-weight:var(--fw-stark);color:var(--tinte);letter-spacing:-.02em;line-height:1.1}
.mwk-unter{font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tx-muted);letter-spacing:.01em;font-variant-numeric:tabular-nums}
.mwk-tage{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0}
.mwk-tag{min-width:0}
.mwk-knopf{all:unset;box-sizing:border-box;width:100%;min-height:84px;display:flex;flex-direction:column;align-items:center;
 justify-content:flex-start;gap:6px;padding:var(--sp-1) 0;border-radius:var(--r-m);cursor:pointer;
 -webkit-tap-highlight-color:transparent;transition:transform .15s ease}
.mwk-knopf:disabled{cursor:default;opacity:1}
.mwk-knopf *,.mwk-aktion *{font-style:normal}
.mwk-knopf:not(:disabled):active{transform:scale(.94)}
.mwk-knopf:focus-visible{outline:2px solid var(--akzent);outline-offset:1px}
.mwk-kurz{font-size:var(--t-mikro);font-weight:var(--fw-text);letter-spacing:.12em;text-transform:uppercase;color:var(--tx-muted)}
.mwk-datum{display:grid;place-items:center;width:38px;height:38px;border-radius:var(--r-voll);
 font-size:var(--t-text);font-weight:var(--fw-stark);color:var(--tinte);font-variant-numeric:tabular-nums;line-height:1;
 transition:background-color .2s ease,box-shadow .2s ease}
.mwk-tag.belegt .mwk-datum{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tinte) 16%,transparent)}
.mwk-tag.belegt .mwk-knopf:not(:disabled):hover .mwk-datum{background:var(--flaeche-tief)}
.mwk-zeit{font-size:var(--t-mikro);font-weight:var(--fw-text);color:var(--tx-body);font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:.01em}
.mwk-tag.frei .mwk-datum{color:var(--tx-muted);font-weight:var(--fw-text)}
.mwk-tag.frei .mwk-zeit{color:var(--tx-muted);opacity:.75}
.mwk-tag.heute .mwk-kurz{color:var(--akzent-tx);font-weight:var(--fw-stark)}
.mwk-tag.heute .mwk-datum{background:var(--akzent);color:var(--auf-akzent);box-shadow:0 8px 18px -8px color-mix(in srgb,var(--akzent) 85%,transparent)}
.mwk-tag.heute .mwk-zeit{color:var(--akzent-tx);font-weight:var(--fw-stark)}
.mwk-punkte{display:flex;gap:3px;min-height:5px}
.mwk-punkt{width:5px;height:5px;border-radius:var(--r-voll);background:var(--st-warn)}
.mwk-punkt.ok{background:var(--st-ok)}
.mwk-punkt.offen{background:transparent;box-shadow:inset 0 0 0 1.2px var(--st-warn)}
.mwk-punkt.geaendert{background:var(--st-warn)}
.mwk-punkt.abgelehnt{background:var(--st-gefahr)}
.mwk-aktion{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);flex-wrap:wrap;
 margin-top:var(--sp-4);padding:var(--sp-4) var(--sp-1) 0;border-top:1px solid var(--linie-weich)}
.mwk-aktion-text{display:flex;align-items:center;gap:var(--sp-3);min-width:0;flex:1 1 150px}
.mwk-aktion-text>span{display:flex;flex-direction:column;gap:2px;min-width:0}
.mwk-aktion-text b{font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--tinte);line-height:var(--lh-eng)}
.mwk-aktion-text small{font-size:var(--t-mikro);color:var(--tx-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mwk-zeichen{flex:0 0 auto;width:8px;height:8px;border-radius:var(--r-voll);background:var(--st-neutral)}
.mwk-zeichen.bestaetigen{background:var(--akzent);box-shadow:0 0 0 4px color-mix(in srgb,var(--akzent) 20%,transparent);animation:mwk-puls 2.4s ease-in-out infinite}
.mwk-zeichen.geaendert,.mwk-zeichen.gesperrt,.mwk-zeichen.vorbei{background:var(--st-warn);box-shadow:0 0 0 4px color-mix(in srgb,var(--st-warn) 16%,transparent)}
.mwk-zeichen.ok{background:var(--st-ok);box-shadow:0 0 0 4px color-mix(in srgb,var(--st-ok) 16%,transparent)}
.mwk-cta{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:var(--tap);
 padding:0 var(--sp-5);border-radius:var(--r-voll);background:var(--akzent);color:var(--auf-akzent);cursor:pointer;
 font-size:var(--t-klein);font-weight:var(--fw-stark);letter-spacing:.01em;white-space:nowrap;
 box-shadow:0 10px 22px -12px color-mix(in srgb,var(--akzent) 90%,black);transition:transform .15s ease,filter .2s ease}
.mwk-cta.geaendert{background:transparent;color:var(--tinte);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tinte) 22%,transparent)}
.mwk-cta:active{transform:scale(.97)}
.mwk-cta:disabled{opacity:.55;cursor:default;box-shadow:none}
.mwk-cta:focus-visible{outline:2px solid var(--tinte);outline-offset:2px}
@media(max-width:340px){.mwk-cta{flex:1 1 100%}}
@keyframes mwk-ein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes mwk-puls{0%,100%{opacity:1}50%{opacity:.55}}
@media(prefers-reduced-motion:reduce){.mwk,.mwk-zeichen.bestaetigen{animation:none}.mwk-knopf,.mwk-cta{transition:none}}
/* 03.11 DUNKEL (Inhaber : « le dark mode doit être très très bien fait ») : der Wecker-Knopf
   trägt in beiden Welten das Gold — seine Schrift ist die AUF dem Akzent, nie --tinte
   (im Dunkeln hell : hell auf Gold, unlesbar). */
.maapp .ma-erinnerungen .btn-ics,.maapp .ma-erinnerungen .btn-ics .ma-er-t{color:var(--auf-akzent)}
/* 03.11 FEIN (Inhaber : « tout le profil du Mitarbeiter haut de gamme ») :
   · der Umschalter (Tag / Woche / Monat …) bleibt EINE Zeile, gleich breite Teile, wie viele es auch sind
     (vorher : zwei Spalten fest, « Monat » fiel allein in eine zweite Zeile) ;
   · die Zahlen der Material-Bühne : vier Zahlen = zwei mal zwei, keine Waise. */
.maapp .seg2{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
.maapp .ma-mat-stats:has(> :nth-child(4)){grid-template-columns:repeat(2,minmax(0,1fr))}
/* 03.11 FEIN : « Meine Verfügbarkeit » — sieben Tage passen in jede Breite (vorher 1fr = min-content :
   der Donnerstag lief rechts aus der Karte). */
.maapp .verf-grid{grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.maapp .verf-day{padding:6px 0;border-radius:var(--r-m)}
.maapp .verf-day .vd-d{font-size:var(--t-mikro);letter-spacing:0}
`;
