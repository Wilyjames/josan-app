// ============================================================
//  03.11.2026 · DESIGN PLAN — der Plan des Mitarbeiters, neu gesetzt.
//
//  Inhaber, 03.11. : « Regarde comment tout est grossier et mal aligné […]
//  Tout doit rendre l'application addictive […] très très beau […] facile à
//  utiliser […] on peut et on doit facilement se repérer. » Sein Bild
//  (Desktop ~1780 px) : zwei schmale Karten links, rechts Leere ; Datum und
//  Tagesname nicht auf einer Linie ; Bestätigen/Unsicher/Ablehnen blass ;
//  unterwegs/vor Ort/feierabend, « Problem melden », « Kann nicht » kaum
//  sichtbar ; Sakra-Telefon angeklebt ; Bestätigungsbande + « Ganze Woche
//  bestätigen » UND klebende Leiste (dreimal dieselbe Geste) ; rosa Notfall.
//
//  Die Regeln hier (letzte Feuille der Kaskade, nach STARTSEITE_FEIN) :
//   ① Raster : Telefon eine Spalte ; ab 1100 px zwei Bereiche — links die
//     Seite (nächste Schicht, Erinnerungen, Hinweise ; klebt), rechts die
//     Tage. Die Tage untereinander, die Schichten eines Tages nebeneinander
//     (auto-fit) : keine Leere, gleiche Kanten.
//   ② Tageskopf : Plättchen 40 px und Name auf EINER Mittellinie, danach eine
//     Haarlinie bis zum Rand (wohin man schaut, man weiß, welcher Tag).
//   ③ Karte : Fläche, Haarlinie, ein Schatten ; der Zustand steckt in der
//     Kante und in der Pille, keine Leiste links (Systemregel).
//   ④ Antwort : drei gleich breite Knöpfe, Schrift ≥ 4,5:1, Kontur ≥ 3:1 ;
//     eine gesperrte Antwort ist eine ruhige Zeile mit Schloss, nie blass.
//   ⑤ Nebenaktionen (Anwesenheit, Problem, Kann nicht) : Umrisse mit Icon,
//     Farbe nur im Icon.
//   ⑥ Notfall : klar (Icon rot, 112 rot), Fläche wie alles andere.
//  Nur Jetons ; kein Hex, kein rgba, kein !important ; Animationen
//  `backwards`, ohne Bewegung bei prefers-reduced-motion.
// ============================================================
export const MA_PLAN_FEIN_CSS = `
/* ---- 03.11 DESIGN PLAN ---- */
.maapp{--mpl-rand:color-mix(in srgb,var(--st-neutral) 80%,var(--flaeche));--mpl-rand-weich:color-mix(in srgb,var(--tinte) 14%,var(--flaeche))}

/* ① Raster */
.maapp .mpl-seite,.maapp .mpl-haupt{min-width:0}
.maapp .mpl-haupt .mdays{display:flex;flex-direction:column;gap:var(--sp-5)}
.maapp .mpl-haupt .mdays>.mday{margin:0}
.maapp .mday{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:var(--sp-3);align-items:start}
.maapp .mday>:not(.mcard){grid-column:1/-1}
.maapp .mday:not(:has(>.mcard~.mcard)){grid-template-columns:minmax(0,1fr)}
.maapp .macontent .mday>.mcard{margin:0}
@media (min-width:1100px){
 .maapp .macontent:has(>.mpl-seite){max-width:1320px;display:grid;grid-template-columns:minmax(300px,360px) minmax(0,1fr);column-gap:var(--sp-6);align-items:start}
 .maapp .macontent>:is(.mpl-seite,.mpl-seite~*,:has(~.mpl-seite)){grid-column:1/-1;min-width:0}
 .maapp .macontent>.mpl-seite{grid-column:1;display:flex;flex-direction:column;gap:var(--sp-3)}
 .maapp .macontent>.mpl-seite>*{margin:0}
 .maapp .macontent>.mpl-seite .ma-erinnerungen .wecker-row{margin:0}
 .maapp .macontent>.mpl-haupt{grid-column:2}
}
@media (min-width:1100px) and (min-height:780px){
 .maapp .macontent>.mpl-seite{position:sticky;top:calc(72px + var(--sp-4))}
}

/* ② Tageskopf */
.maapp .mpl-haupt .mday-h{display:flex;align-items:center;gap:var(--sp-3);min-height:40px;margin:0;padding:0}
.maapp .mpl-haupt .mday-h::after{content:"";flex:1 1 var(--sp-4);height:1px;background:var(--linie-weich)}
.maapp .mpl-haupt .mday-date{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
 width:40px;height:40px;border:0;border-radius:var(--r-m);background:var(--tinte);box-shadow:none;line-height:1}
.maapp .mpl-haupt .mday-date b{font-size:var(--t-text);font-weight:var(--fw-stark);line-height:1;color:var(--nacht-gold,var(--akzent));letter-spacing:0}
.maapp .mpl-haupt .mday-date em{font-size:var(--fs-3xs);font-weight:var(--fw-stark);line-height:1;color:var(--flaeche);letter-spacing:.04em}
.maapp .mpl-haupt .mday-name{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:24px;
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:1;letter-spacing:.12em;text-transform:uppercase;color:var(--tinte)}
.maapp .mpl-haupt .mday-h>.wchip{flex:0 0 auto;margin:0}
/* dunkel : --tinte ist dort hell — das Plättchen wird die hohe Fläche mit Haarlinie, die Zahl bleibt Gold */
[data-theme=dark] .maapp .mpl-haupt .mday-date{background:var(--flaeche-hoch);box-shadow:inset 0 0 0 1px var(--linie)}
[data-theme=dark] .maapp .mpl-haupt .mday-date b{color:var(--akzent)}
[data-theme=dark] .maapp .mpl-haupt .mday-date em{color:var(--tinte)}
[data-theme=dark] .maapp .mpl-haupt .mday.today .mday-date{background:var(--akzent);box-shadow:none}
[data-theme=dark] .maapp .mpl-haupt .mday.today .mday-date :is(b,em){color:var(--auf-akzent)}
.maapp .mpl-haupt .mday.today .mday-date{background:var(--akzent);box-shadow:0 6px 14px -8px var(--akzent)}
.maapp .mpl-haupt .mday.today .mday-date :is(b,em){color:var(--auf-akzent)}
.maapp .mpl-haupt .mday.today .mday-name{color:var(--akzent-tx)}
.maapp .mpl-haupt .today-dot{min-height:24px;padding:0 var(--sp-2);gap:6px;border-radius:var(--r-voll);
 font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.1em;line-height:1}

/* ③ Karte */
.maapp .macontent .mpl-haupt .mcard,.maapp .macontent .mpl-haupt .mcard:is(.mc-zu,.mc-auf){padding:var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-l);
 background:var(--flaeche);box-shadow:var(--sh-1);transition:border-color var(--tr),box-shadow var(--tr)}
.maapp .macontent .mpl-haupt .mcard::before{content:none}
.maapp .macontent .mpl-haupt .mcard:has(.bst-ok){border-color:color-mix(in srgb,var(--akzent) 55%,var(--linie-weich))}
.maapp .macontent .mpl-haupt .mcard:has(.bst-pill.gruen){background:var(--flaeche);border-color:color-mix(in srgb,var(--st-ok) 30%,var(--linie-weich))}
.maapp .macontent .mpl-haupt .mcard.bst-geaendert{border-color:color-mix(in srgb,var(--st-warn) 50%,var(--linie-weich))}
.maapp .macontent .mpl-haupt .mcard.bst-abgelehnt{background:var(--flaeche);border-color:color-mix(in srgb,var(--st-gefahr) 45%,var(--linie-weich))}
.maapp .macontent .mpl-haupt .mday.today .mcard{box-shadow:var(--sh-2)}
@media (hover:hover){.maapp .macontent .mpl-haupt .mcard:hover{transform:none;box-shadow:var(--sh-2)}}
.maapp .macontent .mpl-haupt .mcard .mc-t{display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:var(--sp-3);margin:0 0 var(--sp-2)}
.maapp .macontent .mpl-haupt .mcard .mc-t b{flex:1 1 auto;min-width:0;font-size:var(--t-kopf);font-weight:var(--fw-stark);line-height:var(--lh-eng);color:var(--tinte);letter-spacing:-.01em}
.maapp .macontent .mpl-haupt .mcard .mc-time{flex:0 0 auto;display:inline-flex;align-items:center;min-height:28px;padding:0 var(--sp-3);border-radius:var(--r-voll);
 background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:1;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.maapp .macontent .mpl-haupt .mcard.bst-geaendert .mc-time{background:var(--st-warn-fl);color:var(--st-warn)}
.maapp .macontent .mpl-haupt .mcard .mc-t>.wchip{flex:0 0 auto}
.maapp .macontent .mpl-haupt .mcard .mc-r{display:flex;flex-wrap:nowrap;align-items:center;gap:var(--sp-2);min-height:32px;margin:0}
.maapp .macontent .mpl-haupt .mcard .mc-r .mc-k{color:var(--tx-body);font-size:var(--t-klein)}
.maapp .macontent .mpl-haupt .mcard .mc-auf-knopf{min-height:32px;margin-left:auto;padding:0 var(--sp-1) 0 var(--sp-2);border-radius:var(--r-s)}

/* Icons der Karte, der Leiste und des Notfalls : 16 px, Strich, gedämpft */
.maapp :is(.mcard,.cbar,.notfall) .ma-ic{display:inline-block;width:16px;height:16px;flex:0 0 auto;vertical-align:-3px;color:var(--tx-muted)}
.maapp .mcard :is(.mc-line,.mc-kollegen,.mc-sakra,.mc-kopf,.acc)>.ma-ic{margin-right:6px}
.maapp .macontent .mpl-haupt .mcard .mc-kollegen{margin-top:var(--sp-2);font-size:var(--t-klein);color:var(--tx-body)}
.maapp .macontent .mpl-haupt .mcard .autochip.mc-fahrzeug{align-items:center;gap:6px}
.maapp .macontent .mpl-haupt .mcard .mc-line{margin-top:var(--sp-2);font-size:var(--t-klein);line-height:var(--lh-text);color:var(--tx-body)}
.maapp .macontent .mpl-haupt .mcard .mc-r+.mc-line{margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px solid var(--linie-weich)}
.maapp .macontent .mpl-haupt .mcard .mc-line b{color:var(--tinte)}
.maapp .macontent .mpl-haupt .mcard .tp-zeile .tp-link{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 var(--sp-3);border:1px solid var(--mpl-rand);border-radius:var(--r-voll);background:var(--flaeche);color:var(--tinte);box-shadow:none}
.maapp .macontent .mpl-haupt .mcard .tp-zeile .tp-link .ma-ic{vertical-align:0}

/* Sakra : Name links, Telefon als eigener Knopf rechts (vorher « Name · +49… » in einem Stück) */
.maapp .macontent .mpl-haupt .mcard .mc-sakra{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);min-height:var(--tap);margin-top:var(--sp-2);
 padding:var(--sp-1) var(--sp-1) var(--sp-1) var(--sp-3);border:0;border-radius:var(--r-m);background:var(--flaeche-tief);color:var(--tx-body);font-size:var(--t-klein);font-weight:var(--fw-text)}
.maapp .macontent .mpl-haupt .mcard .mc-sakra>.ma-ic{margin-right:0;color:var(--akzent)}
.maapp .macontent .mpl-haupt .mcard .mc-sakra b{color:var(--tinte);font-weight:var(--fw-stark)}
.maapp .macontent .mpl-haupt .mcard .mc-sakra.self{background:var(--akzent-weich);color:var(--akzent-tx);font-weight:var(--fw-stark)}
.maapp .macontent .mpl-haupt .mcard .mc-sakra-tel{display:inline-flex;align-items:center;gap:6px;min-height:36px;margin-left:auto;padding:0 var(--sp-3);
 border:1px solid var(--mpl-rand);border-radius:var(--r-voll);background:var(--flaeche);color:var(--tinte);font-weight:var(--fw-stark);
 font-variant-numeric:tabular-nums;text-decoration:none;white-space:nowrap}
.maapp .macontent .mpl-haupt .mcard .mc-sakra-tel .ma-ic{vertical-align:0;color:var(--st-ok)}

/* ④ Antwort — drei gleich breite Knöpfe ; der Zustand als Pille darüber */
.maapp .macontent .mpl-haupt .mcard .bst{margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px solid var(--linie-weich);text-align:left}
.maapp .macontent .mpl-haupt .mcard .bst-band>*{text-align:left}
.maapp .macontent .mpl-haupt .mcard .bst-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2);margin:0;padding:0;background:none;border:0;border-radius:0}
.maapp .macontent .mpl-haupt .mcard .bst-row>:is(.bst-pill,.bst-ok,.bst-later,.bst-nein){display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:var(--tap);margin:0;
 padding:0 var(--sp-2);border:1px solid var(--mpl-rand);border-radius:var(--r-m);background:var(--flaeche);box-shadow:none;
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-eng);letter-spacing:0;text-align:center;white-space:normal;
 transition:transform var(--tr-fix),box-shadow var(--tr),background-color var(--tr)}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-ok{background:var(--st-ok);border-color:var(--st-ok);color:var(--flaeche);box-shadow:0 8px 16px -10px var(--st-ok)}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-later{color:var(--st-warn);border-color:color-mix(in srgb,var(--st-warn) 75%,var(--flaeche))}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-nein{color:var(--st-gefahr);border-color:color-mix(in srgb,var(--st-gefahr) 75%,var(--flaeche))}
.maapp .macontent .mpl-haupt .mcard .bst-row>:is(.bst-later,.bst-nein):hover:not(:disabled){background:color-mix(in srgb,currentColor 8%,var(--flaeche));border-color:currentColor}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-ok:hover:not(:disabled){box-shadow:0 10px 20px -10px var(--st-ok)}
.maapp .macontent .mpl-haupt .mcard .bst-row>button:active:not(:disabled){transform:scale(.98)}
.maapp .macontent .mpl-haupt .mcard .bst-row>button:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* nur zwei Antworten zur Wahl (« unsicher » gewählt, oder « abgelehnt ») : zwei gleiche Hälften, keine leere Spalte */
.maapp .macontent .mpl-haupt .mcard .bst-row:is(:not(:has(>.bst-later)),:not(:has(>.bst-nein))){grid-template-columns:repeat(2,minmax(0,1fr))}
/* die gewählte Antwort (kein « Bestätigen » mehr zur Wahl) ist ein getöntes Segment in ihrer Farbe */
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-pill{border-width:1.5px;border-color:currentColor;background:color-mix(in srgb,currentColor 10%,var(--flaeche))}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-pill.gruen{color:var(--st-ok)}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-pill.orange{color:var(--st-warn)}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-pill.rot{color:var(--st-gefahr)}
.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-pill:not(.gruen,.orange,.rot){color:var(--tx-muted)}
/* steht « Bestätigen » zur Wahl, wird der Zustand die Überschrift der Antwort */
.maapp .macontent .mpl-haupt .mcard .bst-row:has(>.bst-ok)>.bst-pill,.maapp .macontent .mpl-haupt .mcard .bst-row>.bst-pill+.bst-pill{grid-column:1/-1;order:-1;justify-self:start;justify-content:flex-start;
 min-height:0;padding:0;border:0;background:none;font-size:var(--t-mikro);letter-spacing:.08em;text-transform:uppercase}
.maapp .macontent .mpl-haupt .mcard .bst-row>:is(.bst-grund,.bst-hint){grid-column:1/-1;order:-1;padding:0;font-size:var(--t-klein);color:var(--tx-body)}
@media (max-width:430px){
 .maapp .macontent .mpl-haupt .mcard .bst-row{gap:6px}
 .maapp .macontent .mpl-haupt .mcard .bst-row:has(>.bst-later):has(>.bst-nein){grid-template-columns:minmax(0,1.2fr) minmax(0,1.2fr) minmax(0,.9fr)}
 .maapp .macontent .mpl-haupt .mcard .bst-row>:is(.bst-pill,.bst-ok,.bst-later,.bst-nein){padding:0 var(--sp-1);gap:4px;font-size:var(--t-mikro);white-space:nowrap}
}
/* inaktiv (Nur-Ansicht, Speichern läuft) : gewollt ruhig — gestrichelte Kontur, lesbare Schrift, nie blass */
.maapp .macontent .mpl-haupt .mcard .bst-row>button:disabled{opacity:1;background:var(--flaeche-tief);border:1px dashed var(--mpl-rand);color:var(--tx-muted);box-shadow:none;cursor:not-allowed}
/* gesperrt (Schicht vorbei / Plan noch nicht freigegeben) : EINE ruhige Zeile, Zustand + Grund */
.maapp .macontent .mpl-haupt .mcard .bst-row:has(>[data-testid=bst-sperre]){display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);padding:var(--sp-2) var(--sp-3);border-radius:var(--r-m);background:var(--flaeche-tief)}
.maapp .macontent .mpl-haupt .mcard .bst-row:has(>[data-testid=bst-sperre])>.bst-pill{flex:0 0 auto;min-height:28px;padding:0 var(--sp-3);border-radius:var(--r-voll);order:0;grid-column:auto;font-size:var(--t-mikro);letter-spacing:.02em;text-transform:none}
.maapp .macontent .mpl-haupt .mcard .bst-row>[data-testid=bst-sperre]{flex:1 1 180px;order:1;display:flex;align-items:center;gap:6px;min-height:28px;padding:0;color:var(--tx-body);font-size:var(--t-klein);line-height:var(--lh-eng)}
.maapp .macontent .mpl-haupt .mcard .bst-row>[data-testid=bst-sperre] .bst-schloss{flex:0 0 auto;color:var(--tx-muted)}
/* Ablehnen-Formular */
.maapp .macontent .mpl-haupt .mcard .bst-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2);margin-top:var(--sp-3)}
.maapp .macontent .mpl-haupt .mcard .bst-form>:is(.lbl,.bst-hint){grid-column:1/-1;margin:0}
.maapp .macontent .mpl-haupt .mcard .bst-form>button{min-height:var(--tap);border-radius:var(--r-m)}
/* « Geändert » / « Uhrzeit geändert » : ein ruhiger Kasten, keine Leiste */
.maapp .macontent .mpl-haupt .mcard .bst-band{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;text-align:left;gap:var(--sp-1) var(--sp-3);margin:0 0 var(--sp-3);padding:var(--sp-2) var(--sp-3);border:1px solid color-mix(in srgb,var(--st-warn) 30%,var(--linie-weich));
 border-left-width:1px;border-radius:var(--r-m);background:var(--st-warn-fl);color:var(--tx-body);font-size:var(--t-klein);line-height:var(--lh-text)}
.maapp .macontent .mpl-haupt .mcard .bst-band .bst-diff b{color:var(--tinte)}
.maapp .macontent .mpl-haupt .mcard .bst-band>b{flex:1 1 100%;color:var(--st-warn);font-weight:var(--fw-stark)}
.maapp .macontent .mpl-haupt .mcard .bst-band>.bst-hint{flex:1 1 auto;margin:0}
.maapp .macontent .mpl-haupt .mcard .bst-band>.btn-ghost{min-height:36px;margin-left:auto;border-radius:var(--r-voll)}

/* ⑤ Nebenaktionen : Anwesenheit (heute), Ansprechpartner, Problem, Kann nicht — Umrisse, Farbe nur im Icon */
.maapp .macontent .mpl-haupt .mcard .mc-actions{margin-top:var(--sp-3);padding-top:0;gap:var(--sp-2)}
.maapp .macontent .mpl-haupt .mcard .mc-actions>.anw-btns{gap:var(--sp-2)}
.maapp .macontent .mpl-haupt .mcard :is(.mc-actions>.anw-btns>.anw,.mc-actions>.linkbtn){display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--tap);
 padding:0 var(--sp-2);border:1px solid var(--mpl-rand);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);box-shadow:none;
 font-size:var(--t-klein);font-weight:var(--fw-stark);text-decoration:none}
.maapp .macontent .mpl-haupt .mcard .mc-actions .ma-ic{color:var(--tx-muted)}
.maapp .macontent .mpl-haupt .mcard .mc-actions>.anw-btns>.anw.on{background:var(--akzent-weich);border-color:var(--akzent);color:var(--akzent-tx)}
.maapp .macontent .mpl-haupt .mcard .mc-actions>.anw-btns>.anw.on .ma-ic{color:var(--akzent-tx)}
.maapp .macontent .mpl-haupt .mcard .mc-actions>.anw-btns>.anw:disabled{opacity:1;border-style:dashed;color:var(--tx-muted);background:var(--flaeche-tief);cursor:not-allowed}
.maapp .macontent .mpl-haupt .mcard>.btn-problem{display:inline-flex;align-items:center;justify-content:flex-start;gap:var(--sp-2);vertical-align:top;
 width:calc(50% - var(--sp-1));min-height:var(--tap);margin:var(--sp-2) 0 0;padding:var(--sp-2) var(--sp-3);border:1px solid var(--mpl-rand);border-radius:var(--r-m);
 background:var(--flaeche);color:var(--tinte);font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-eng);text-align:left}
.maapp .macontent .mpl-haupt .mcard>.btn-problem+.btn-problem{margin-left:var(--sp-2)}
.maapp .macontent .mpl-haupt .mcard>.btn-problem .ma-ic{color:var(--st-gefahr)}
.maapp .macontent .mpl-haupt .mcard>.btn-problem.ma-kann-nicht .ma-ic{color:var(--st-warn)}
.maapp .macontent .mpl-haupt .mcard>.btn-problem:hover:not(:disabled){background:var(--flaeche-tief)}
.maapp .macontent .mpl-haupt .mcard>.btn-problem:disabled{opacity:1;border-style:dashed;color:var(--tx-muted);background:var(--flaeche-tief)}
@media (max-width:520px){
 .maapp .macontent .mpl-haupt .mcard>.btn-problem{width:100%}
 .maapp .macontent .mpl-haupt .mcard>.btn-problem+.btn-problem{margin-left:0}
}
/* Sakra meldet sein Team : ein ruhiger Kasten, keine Leiste */
.maapp .macontent .mpl-haupt .mcard .mc-team-meldung{margin-top:var(--sp-3);padding:var(--sp-3);border:0;border-radius:var(--r-m);background:var(--flaeche-tief);box-shadow:none}
/* LN / Ist : Etikett mit Icon, die Knöpfe als Text-Links in einer Reihe */
.maapp .macontent .mpl-haupt .mcard .mc-ln{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-3);margin-top:var(--sp-3);padding:0;font-size:var(--t-klein)}
.maapp .macontent .mpl-haupt .mcard .mc-ln .mc-kopf{display:inline-flex;align-items:center;color:var(--tinte)}
.maapp .macontent .mpl-haupt .mcard .mc-ln .linkbtn{min-height:36px;padding:0 var(--sp-1);color:var(--akzent-tx);font-weight:var(--fw-stark)}
/* PSA / Sicherheit */
.maapp .macontent .mpl-haupt .mcard .mc-acc{margin-top:var(--sp-3);padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
.maapp .macontent .mpl-haupt .mcard .mc-acc>.acc{color:var(--tinte)}

/* Zähler über den Tagen : eine Werkzeugzeile, links der Stand, rechts der Filter */
.maapp .mpl-haupt .bst-zaehler{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);min-height:var(--tap);margin:0 0 var(--sp-3);padding:0}
.maapp .mpl-haupt .bst-zaehler .bz-wert{min-width:0;font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tx-body)}
.maapp .mpl-haupt .bst-zaehler .bz-wert b{color:var(--tinte);font-weight:var(--fw-stark);font-variant-numeric:tabular-nums}
.maapp .mpl-haupt .bst-zaehler .bz-filter{display:inline-flex;align-items:center;min-height:36px;margin-left:auto;padding:0 var(--sp-3);border:1px solid var(--mpl-rand);border-radius:var(--r-voll);
 background:var(--flaeche);color:var(--tinte);font-size:var(--t-klein);font-weight:var(--fw-stark);text-decoration:none}
.maapp .mpl-haupt .bst-zaehler .bz-filter[aria-pressed=true]{background:var(--akzent-weich);border-color:var(--akzent);color:var(--akzent-tx)}

/* §3.4 « kam NACH deiner Bestätigung dazu » : ruhiger Hinweis, keine Leiste */
.maapp .mpl-haupt .bst-woche{margin:0 0 var(--sp-3);padding:var(--sp-3) var(--sp-4);border:1px solid color-mix(in srgb,var(--st-warn) 30%,var(--linie-weich));border-left-width:1px;border-radius:var(--r-m);background:var(--st-warn-fl)}
.maapp .mpl-haupt .bst-woche span{color:var(--tinte);font-size:var(--t-klein)}

/* Stand unter den Tagen (vorbei, nicht bestätigbar, nicht freigegeben) : leise Zeilen */
.maapp .mpl-haupt .cbar.cbar-status{display:flex;flex-direction:column;gap:var(--sp-2);margin:var(--sp-5) 0 0}
.maapp .mpl-haupt .cbar.cbar-status:empty{display:none}
.maapp .mpl-haupt .cbar-status .cbar-hint{display:flex;align-items:center;justify-content:flex-start;gap:var(--sp-2);min-height:var(--tap);padding:var(--sp-2) var(--sp-3);
 border:0;border-radius:var(--r-m);background:var(--flaeche-tief);box-shadow:none;color:var(--tx-body);font-size:var(--t-klein);font-weight:var(--fw-text);text-align:left}
.maapp .mpl-haupt .cbar-status .cbar-hint.rot{color:var(--st-gefahr)}
.maapp .mpl-haupt .cbar-status .cbar-hint.rot .ma-ic{color:var(--st-gefahr)}
.maapp .mpl-haupt .cbar-status .cok{display:flex;align-items:center;justify-content:flex-start;gap:var(--sp-2);min-height:var(--tap);padding:var(--sp-2) var(--sp-3);border:0;border-radius:var(--r-m);
 background:var(--st-ok-fl);color:var(--st-ok);font-size:var(--t-klein);font-weight:var(--fw-stark);text-align:left}

/* ⑥ Notfall : klar, nicht grell — Fläche wie jede Karte, Rot nur in Icon und 112 */
.maapp .mpl-haupt .notfall{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);margin:var(--sp-5) 0 0;padding:var(--sp-3) var(--sp-4);
 border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:none}
.maapp .mpl-haupt .notfall>b{display:inline-flex;align-items:center;gap:var(--sp-2);margin-right:auto;color:var(--tinte);font-size:var(--t-text);font-weight:var(--fw-stark)}
.maapp .mpl-haupt .notfall>b .ma-ic{width:20px;height:20px;color:var(--st-gefahr)}
.maapp .mpl-haupt .notfall :is(.btn-wa,.btn-ghost){display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-2);min-height:var(--tap);margin:0;padding:0 var(--sp-4);
 border-radius:var(--r-voll);font-size:var(--t-klein);font-weight:var(--fw-stark);text-decoration:none;box-shadow:none}
.maapp .mpl-haupt .notfall .btn-wa{min-width:72px;font-size:var(--t-text);font-variant-numeric:tabular-nums;letter-spacing:.04em}
.maapp .mpl-haupt .notfall .btn-ghost{border:1px solid var(--mpl-rand);background:var(--flaeche);color:var(--tinte)}
.maapp .mpl-haupt .notfall .btn-ghost .ma-ic{vertical-align:0}
@media (max-width:520px){.maapp .mpl-haupt .notfall>b{flex:1 1 100%}.maapp .mx-sc-f{flex-wrap:wrap;row-gap:4px}.maapp .mx-sc-f .mx-sc-tp{display:block;flex:1 1 11rem}.maapp .mx-sc-f .mx-sc-tp svg{vertical-align:-2px;margin-right:4px}}/* M8 21.11 : au téléphone, un Treffpunkt trop long finit par « … » (la boîte flex de la coque coupait net) */

/* eingeklappt (« Details ») bleibt eingeklappt : Kopf, Funktion, offene Antwort — sonst nichts
   (die Anzeige-Regeln oben sind spezifischer als die Klapp-Regel von ma-start.js) */
.maapp .macontent .mpl-haupt .mday .mcard.mc-zu>:not(.mc-t,.mc-r,.bst,.ma-warn,.richtig-marke){display:none}
.maapp .macontent .mpl-haupt .mday .mcard.mc-zu>.bst{margin-top:var(--sp-3)}

/* Bewegung : die Karten eines Tages erscheinen nacheinander (Opazität/Transform, backwards) */
@keyframes mpl-auf{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.maapp .mpl-haupt .mday>.mcard{animation:mpl-auf 360ms var(--ma-ein,ease) backwards}
.maapp .mpl-haupt .mday>.mcard:nth-of-type(2){animation-delay:60ms}
.maapp .mpl-haupt .mday>.mcard:nth-of-type(n+3){animation-delay:120ms}
@media (prefers-reduced-motion:reduce){
 .maapp .mpl-haupt .mday>.mcard{animation:none}
 .maapp .macontent .mpl-haupt .mcard,.maapp .macontent .mpl-haupt .mcard .bst-row>*{transition:none}
 .maapp .macontent .mpl-haupt .mcard .bst-row>button:active:not(:disabled){transform:none}
}
`;
