// ============================================================
//  design/lage-real · 03.11.2026 — DIE STARTSEITE, WIRKLICH (Dispo « Lage »
//  und MA « Heute »).
//
//  Inhaber, 03.11. : « Regarde comment tout est grossier et mal aligné … on
//  peut et on doit facilement se repérer … très très beau … facile à
//  utiliser. » Was diese Feuille festlegt :
//   · RASTER 4/8 : jeder Abstand ist --sp-1…--sp-7 (4 … 48 px) ; Karten
//     innen 24 px (Telefon 16 px), Zeilen 56 px hoch, Icons 40 px.
//   · EINE KANTE : Zeilen ziehen ihr Polster mit negativem Rand zurück, damit
//     Icon, Titel der Karte und Text auf derselben Linie stehen.
//   · TYPOGRAFIE IN STUFEN : Augenbraue 12/800 versal, Text 15, Zahl 22–40 ;
//     Uhrzeiten und Spaltenzahlen in tabular-nums, große Einzelzahlen
//     proportional (dataviz : « tabular only in columns »).
//   · KARTE UND SCHATTEN NUR NACH ROLLE : die Heute-Karte (Dispo) und die
//     nächste Schicht (MA) tragen --sh-2 ; die übrigen nur eine Haarlinie.
//   · ZUSTAND DURCH FORM : Haken = erledigt/bestätigt, voller Punkt = offen ;
//     Farbe nur im Zeichen, nie als Balken auf runden Karten.
//   · EINE AKZENTFARBE (--akzent / --akzent-tx), Status aus --st-*.
//   · BEWEGUNG : nur transform/opacity, `backwards`, gestaffelt ;
//     prefers-reduced-motion schaltet sie ab.
//  Nur Jetons der Maison (var(--…), color-mix) — kein Hex, kein rgba, kein
//  !important. Hell und Dunkel aus denselben Jetons. Hängt in qualitaet.js
//  HINTER STARTSEITE_FEIN_CSS.
// ============================================================

export const STARTSEITE_REAL_CSS = `
/* ---- design/lage-real · die Startseite, wirklich ---- */
.sx,.sx-mehr{--sx-t-xs:12px;--sx-t-sm:13px;--sx-t-md:15px;--sx-t-lg:17px;--sx-rand:var(--sp-4);--sx-zeile:56px}
.sx{display:flex;flex-direction:column;gap:var(--sp-5);width:100%;max-width:1200px;margin-inline:auto;color:var(--tinte)}
.sx-ma{gap:var(--sp-4);margin:0 0 var(--sp-4)}
.sx b{font-weight:var(--fw-stark)}
.sx-ic{flex:0 0 auto;display:block}

/* -- wo bin ich : Datum, KW, Gruß, Stand -- */
.sx .sx-kopf{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--sp-2) var(--sp-4);
 margin:0;padding:var(--sp-2) 0 0;color:var(--tinte);background:none;border:0;box-shadow:none}
.sx-kopf-text{min-width:0;flex:1 1 320px}
.sx-wo{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);margin:0;font-size:var(--sx-t-sm);font-weight:var(--fw-text);color:var(--tx-muted)}
.sx-wo .sx-ic{color:var(--akzent-tx)}
.sx-punkt{width:4px;height:4px;border-radius:var(--r-voll);background:var(--linie-stark)}
.sx-kw{display:inline-flex;align-items:center;height:24px;padding:0 var(--sp-2);border-radius:var(--r-voll);
 background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--sx-t-xs);letter-spacing:.04em;font-variant-numeric:tabular-nums}
.sx .sx-gruss{margin:var(--sp-2) 0 0;font-size:clamp(28px,3.4vw,40px);line-height:1.1;font-weight:var(--fw-stark);letter-spacing:-.02em;color:var(--tinte)}
.sx-satz{margin:var(--sp-2) 0 0;max-width:62ch;font-size:var(--sx-t-md);line-height:1.5;color:var(--tx-body)}
.sx-satz b{color:var(--tinte);font-variant-numeric:tabular-nums}
.sx-stand{display:inline-flex;align-items:center;gap:var(--sp-2);margin:0;white-space:nowrap;font-size:var(--sx-t-xs);font-weight:var(--fw-text);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.sx-live{position:relative;width:8px;height:8px;border-radius:var(--r-voll);background:var(--st-ok)}
.sx-live::after{content:"";position:absolute;inset:-4px;border-radius:inherit;border:2px solid var(--st-ok);opacity:0;animation:sx-puls 2.4s ease-out infinite}
.sx-live-ruhig{background:var(--akzent)}
.sx-live-ruhig::after{display:none}

/* -- das Raster : Telefon eine Spalte, Rechner 7 : 5 -- */
.sx-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--sp-4);align-items:stretch}
@media (min-width:1024px){.sx-raster{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:var(--sp-5)}.sx-raster-eins{grid-template-columns:minmax(0,1fr)}}

/* -- Karten : eine Haarlinie ; Schatten nur für die Hauptkarte -- */
.sx .sx-karte{min-width:0;margin:0;padding:var(--sx-rand);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:none}
.sx .sx-heute,.sx .sx-held{box-shadow:var(--sh-2)}
@media (min-width:760px){.sx,.sx-mehr{--sx-rand:var(--sp-5)}}
.sx-karte-kopf{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);min-height:32px;margin:0 0 var(--sp-3)}
.sx .sx-h{display:flex;align-items:center;gap:var(--sp-2);margin:0;font-size:var(--sx-t-xs);line-height:1;font-weight:var(--fw-stark);
 letter-spacing:.08em;text-transform:uppercase;color:var(--tx-muted)}
.sx-h .sx-ic{color:var(--akzent-tx)}
.sx-zaehler{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:24px;padding:0 var(--sp-2);border-radius:var(--r-voll);
 background:var(--flaeche-tief);color:var(--tinte);font-size:var(--sx-t-sm);font-weight:var(--fw-stark);font-variant-numeric:tabular-nums}
.sx-link{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:32px;margin:0 calc(-1 * var(--sp-3)) 0 0;padding:0 var(--sp-3);border:0;border-radius:var(--r-voll);
 background:none;color:var(--akzent-tx);font:inherit;font-size:var(--sx-t-sm);font-weight:var(--fw-stark);cursor:pointer;transition:background-color var(--tr)}
.sx-link .sx-ic{transition:transform var(--tr)}
button.sx-link:hover{background:var(--akzent-weich)}
button.sx-link:hover .sx-ic,.sx-held:hover .sx-link-still .sx-ic{transform:translateX(2px)}
.sx-link-still{margin:0;padding:0;cursor:inherit}
.sx-leer{display:flex;align-items:center;gap:var(--sp-2);margin:0;padding:var(--sp-3) 0;font-size:var(--sx-t-md);color:var(--tx-body)}
.sx-leer-gut .sx-ic{color:var(--st-ok)}

/* -- Heute im Einsatz : vier Zahlen, dann die Baustellen -- */
.sx-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:0 0 var(--sp-2)}
.sx-stat{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:0 var(--sp-3)}
.sx-stat:first-child{padding-left:0}
.sx-stat+.sx-stat{border-left:1px solid var(--linie-weich)}
.sx-stat-n{font-size:clamp(28px,3vw,40px);line-height:1;font-weight:var(--fw-stark);letter-spacing:-.02em;color:var(--tinte)}
.sx-stat-zeit .sx-stat-n{font-variant-numeric:tabular-nums}
.sx-stat-w{font-size:var(--sx-t-sm);font-weight:var(--fw-text);line-height:1.3;color:var(--tx-muted)}
.sx-zeilen,.sx-tun,.sx-tage{list-style:none;margin:0;padding:0}
.sx-zeilen{margin-top:var(--sp-4);border-top:1px solid var(--linie-weich)}
.sx-zeile-li{border-bottom:1px solid var(--linie-weich)}
.sx-zeile-li:last-child{border-bottom:0}
.sx-zeile{display:grid;grid-template-columns:96px minmax(0,1fr) auto auto;grid-template-areas:"zeit ort wer pille";align-items:center;gap:var(--sp-3);
 width:calc(100% + 2 * var(--sp-2));min-height:var(--sx-zeile);margin:0 calc(-1 * var(--sp-2));padding:var(--sp-2);border:0;border-radius:var(--r-s);
 background:none;font:inherit;color:inherit;text-align:left}
button.sx-zeile{cursor:pointer;transition:background-color var(--tr)}
button.sx-zeile:hover{background:color-mix(in srgb,var(--akzent-weich) 60%,transparent)}
.sx-zeit{grid-area:zeit;font-size:var(--sx-t-md);font-weight:var(--fw-stark);font-variant-numeric:tabular-nums;color:var(--tinte);white-space:nowrap}
.sx-zeit-bis{font-weight:var(--fw-text);color:var(--tx-muted)}
.sx-ohne-uhrzeit{font-weight:var(--fw-text);color:var(--tx-muted);font-style:italic}
.sx-ort{grid-area:ort;display:flex;flex-direction:column;min-width:0}
.sx-ort b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:var(--sx-t-md);color:var(--tinte)}
.sx-ort-k{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:var(--sx-t-sm);color:var(--tx-muted)}
.sx-wer{grid-area:wer;display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--sx-t-sm);font-weight:var(--fw-stark);color:var(--tx-body);font-variant-numeric:tabular-nums}
.sx-wer .sx-ic{color:var(--tx-muted)}
.sx-pille{grid-area:pille;display:inline-flex;align-items:center;justify-self:end;gap:var(--sp-1);height:24px;padding:0 var(--sp-2);border-radius:var(--r-voll);
 font-size:var(--sx-t-xs);font-weight:var(--fw-stark);white-space:nowrap;font-variant-numeric:tabular-nums}
.sx-pille-ok{background:var(--st-ok-fl);color:var(--tx-body)}
.sx-pille-ok .sx-ic{color:var(--st-ok)}
.sx-pille-gelb{background:var(--st-warn-fl);color:var(--tinte)}
.sx-pille-gelb>i{width:8px;height:8px;border-radius:var(--r-voll);background:var(--st-warn)}
.sx-mehr-zeile{margin:var(--sp-2) 0 0;font-size:var(--sx-t-sm);color:var(--tx-muted)}

/* -- Jetzt erledigen / Deine Aufgaben / Jetzt zu tun : dieselbe Zeile -- */
.sx-tun-li+.sx-tun-li{border-top:1px solid var(--linie-weich)}
.sx-tun-zeile{display:grid;grid-template-columns:40px minmax(0,1fr) auto 18px;align-items:center;gap:var(--sp-3);
 width:calc(100% + 2 * var(--sp-2));min-height:64px;margin:0 calc(-1 * var(--sp-2));padding:var(--sp-3) var(--sp-2);border:0;border-radius:var(--r-s);
 background:none;font:inherit;color:inherit;text-align:left}
div.sx-tun-zeile{grid-template-columns:40px minmax(0,1fr) auto}
button.sx-tun-zeile{cursor:pointer;transition:background-color var(--tr)}
button.sx-tun-zeile:hover{background:color-mix(in srgb,var(--akzent-weich) 60%,transparent)}
.sx-tun-ic{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:var(--r-s);background:var(--st-info-fl);color:var(--st-info)}
.sx-ton-rot{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.sx-ton-gelb{background:var(--st-warn-fl);color:var(--st-warn)}
.sx-ton-ok{background:var(--st-ok-fl);color:var(--st-ok)}
.sx-dot{display:block;width:10px;height:10px;border-radius:var(--r-voll);background:currentColor}
.sx-tun-text{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.sx-tun-verb{font-size:var(--sx-t-md);line-height:1.3;color:var(--tinte);overflow-wrap:break-word}
.sx-tun-sub{display:flex;flex-wrap:wrap;gap:0 var(--sp-2);font-size:var(--sx-t-sm);line-height:1.4;color:var(--tx-muted);min-width:0}
.sx-tun-sub>span{min-width:0;overflow-wrap:break-word}
.sx-tun-sub>span+span::before{content:"·";margin-right:var(--sp-2);color:var(--linie-stark)}
.sx-tun-sub b{color:var(--tx-body);font-variant-numeric:tabular-nums}
.sx .sx-tun-n{min-width:2ch;font-size:var(--fs-3xl);line-height:1;font-weight:var(--fw-stark);text-align:right;font-variant-numeric:tabular-nums;color:var(--tinte)}
.sx-chevron{color:var(--tx-muted);transition:transform var(--tr)}
button.sx-tun-zeile:hover .sx-chevron{transform:translateX(2px);color:var(--akzent-tx)}
.sx-tun-fertig .sx-tun-verb{font-weight:var(--fw-text);color:var(--tx-body)}
.sx-meter{display:flex;align-items:center;gap:var(--sp-2);margin-top:var(--sp-1)}
.sx-meter-bahn{flex:0 1 160px;height:6px;border-radius:var(--r-voll);background:color-mix(in srgb,var(--st-ok) 18%,transparent);overflow:hidden}
.sx-meter-fuell{display:block;height:100%;border-radius:var(--r-voll);background:var(--st-ok);transform-origin:left center;animation:sx-fuell .8s cubic-bezier(.2,.7,.3,1) .2s backwards}
.sx-meter-w{font-size:var(--sx-t-xs);color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.sx-meter-w b{color:var(--tx-body)}

/* -- Deine Aufgaben : der ganze Kompass zum Aufklappen -- */
.sx .sx-aufgaben{display:block;gap:0}
.sx .sx-alle{margin:var(--sp-2) 0 0;padding:var(--sp-2) 0 0;border-top:1px solid var(--linie-weich)}
.sx .sx-alle-knopf{min-height:44px;padding:0;font-size:var(--sx-t-sm)}
.sx .sx-alle-knopf .sm-chip{font-variant-numeric:tabular-nums}

/* -- Deine Ziele : dieselbe Karte, dieselbe Kopfzeile -- */
.sx .sx-ziele{margin:0;padding:var(--sx-rand);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:none}
.sx .sx-ziele>.lage-h{display:flex;align-items:center;gap:var(--sp-2);min-height:32px;margin:0 0 var(--sp-3);font-size:var(--sx-t-xs);line-height:1;font-weight:var(--fw-stark);
 letter-spacing:.08em;text-transform:uppercase;color:var(--tx-muted)}
.sx .sx-ziele>.lage-h .sx-ic{color:var(--akzent-tx)}
.sx .sx-ziele .lage-ziele-liste{gap:0;margin:0}
.sx .sx-ziele .lage-ziele-liste>li{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-1) var(--sp-2);min-height:48px;padding:var(--sp-3) 0;
 border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;font-size:var(--sx-t-md);color:var(--tinte)}
.sx .sx-ziele .lage-ziele-liste>li:first-child{border-top:0}
.sx .sx-ziele .lage-ziele-liste .fns{font-size:var(--sx-t-sm);color:var(--tx-muted)}
.sx .sx-ziele>.btn-ghost{margin-top:var(--sp-2)}

/* -- Mehr : Vorschau, Dossiers, Josan — eingeklappt -- */
.sx-mehr{border:1px solid var(--linie-weich);border-radius:var(--r-l);background:none}
.sx-mehr-knopf{display:flex;align-items:center;gap:var(--sp-3);min-height:var(--sx-zeile);padding:0 var(--sx-rand);border-radius:var(--r-l);list-style:none;cursor:pointer;transition:background-color var(--tr)}
.sx-mehr-knopf::-webkit-details-marker{display:none}
.sx-mehr-knopf:hover{background:color-mix(in srgb,var(--akzent-weich) 50%,transparent)}
.sx-mehr-t{font-size:var(--sx-t-md);font-weight:var(--fw-stark);color:var(--tinte)}
.sx-mehr-wer{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:var(--sx-t-sm);color:var(--tx-muted)}
.sx-mehr-knopf .sx-chevron{margin-left:auto}
.sx-mehr[open]>.sx-mehr-knopf .sx-chevron{transform:rotate(90deg)}
.sx-mehr-inhalt{display:flex;flex-direction:column;gap:var(--sp-4);padding:0 var(--sx-rand) var(--sx-rand)}
.sx-mehr-ma{margin:0 0 var(--sp-4)}
.sx-mehr-ma>.lma{margin:0 var(--sp-3) var(--sp-3)}
.sx-mehr-ma .lma-t{display:none}

/* -- MA : die nächste Schicht -- */
.sx .sx-held{display:flex;flex-direction:column;align-items:stretch;gap:var(--sp-3);width:100%;
 border-color:color-mix(in srgb,var(--akzent) 28%,var(--linie-weich));background:color-mix(in srgb,var(--akzent-weich) 55%,var(--flaeche));
 font:inherit;color:var(--tinte);text-align:left}
button.sx-held{cursor:pointer;transition:transform var(--tr),box-shadow var(--tr)}
button.sx-held:hover{transform:translateY(-2px);box-shadow:var(--sh-3)}
button.sx-held:active{transform:translateY(0)}
.sx-eyebrow{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-height:32px;font-size:var(--sx-t-xs);font-weight:var(--fw-stark);letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.sx-countdown{margin-left:auto;display:inline-flex;align-items:center;height:28px;padding:0 var(--sp-3);border-radius:var(--r-voll);border:1px solid var(--linie-weich);
 background:var(--flaeche);color:var(--tinte);font-size:var(--sx-t-sm);letter-spacing:0;text-transform:none;font-variant-numeric:tabular-nums}
.sx-countdown-bald,.sx-countdown-laeuft{border-color:color-mix(in srgb,var(--akzent) 45%,transparent)}
.sx-held-ort{font-size:clamp(24px,3vw,32px);line-height:1.15;font-weight:var(--fw-stark);letter-spacing:-.02em;color:var(--tinte);overflow-wrap:break-word}
.sx-held-fakten{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-4)}
.sx-fakt{display:inline-flex;align-items:center;gap:var(--sp-2);font-size:var(--sx-t-md);font-weight:var(--fw-text);color:var(--tx-body)}
.sx-fakt .sx-ic{color:var(--akzent-tx)}
.sx-fakt-zeit{font-variant-numeric:tabular-nums;color:var(--tinte)}
.sx-held-fuss{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2);margin-top:auto;padding-top:var(--sp-2)}

/* -- MA : die nächsten 7 Tage -- */
.sx-tage{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--sp-2)}
.sx-tag{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;min-height:120px;padding:var(--sp-3) var(--sp-2);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche)}
.sx-tag-voll{background:color-mix(in srgb,var(--akzent-weich) 40%,var(--flaeche))}
.sx-tag-heute{border-color:var(--akzent);box-shadow:inset 0 0 0 1px var(--akzent)}
.sx-tag-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:var(--sp-1)}
.sx-tag-wt{font-size:var(--sx-t-xs);font-weight:var(--fw-stark);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.sx-tag-heute .sx-tag-wt{color:var(--akzent-tx)}
.sx-tag-nr{font-size:var(--fs-2xl);line-height:1;font-variant-numeric:tabular-nums;color:var(--tinte)}
.sx-tag-schicht{position:relative;display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.sx-tag-zeit{font-size:var(--sx-t-sm);font-weight:var(--fw-stark);font-variant-numeric:tabular-nums;color:var(--tinte)}
.sx-tag-ort{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:var(--sx-t-xs);line-height:1.35;color:var(--tx-body);overflow-wrap:break-word}
.sx-tag-offen{position:absolute;top:4px;right:0;width:8px;height:8px;border-radius:var(--r-voll);background:var(--st-warn)}
.sx-tag-mehr{font-size:var(--sx-t-xs);font-weight:var(--fw-stark);color:var(--tx-muted)}
.sx-tag-frei{font-size:var(--sx-t-xs);color:var(--tx-muted)}

/* -- Telefon : eine Spalte, Zeilen in zwei Lagen, Woche als Liste -- */
@media (max-width:759px){
 .sx{gap:var(--sp-4)}
 .sx-stats{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:var(--sp-4)}
 .sx-stat:nth-child(3){padding-left:0;border-left:0}
 .sx-zeile{grid-template-columns:52px minmax(0,1fr) auto;grid-template-areas:"zeit ort pille" "zeit wer pille";row-gap:var(--sp-1)}
 .sx-zeit{display:flex;flex-direction:column;align-self:start;padding-top:2px;line-height:1.3}
 .sx-zeit-bis{font-size:var(--sx-t-xs)}
 .sx-wer{font-weight:var(--fw-text)}
 .sx-tage{grid-template-columns:minmax(0,1fr);gap:0}
 .sx-tag{display:grid;grid-template-columns:56px minmax(0,1fr);align-items:center;gap:var(--sp-3);min-height:var(--sx-zeile);padding:var(--sp-2) 0;
  border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none}
 .sx-tag:first-child{border-top:0}
 .sx-tag-voll{background:none}
 .sx-tag-heute{box-shadow:none}
 .sx-tag-heute .sx-tag-kopf{background:var(--akzent-weich);border-radius:var(--r-s)}
 .sx-tag-kopf{flex-direction:column;align-items:center;gap:2px;padding:var(--sp-1) 0}
 .sx-tag-schicht{flex-direction:row;align-items:center;gap:var(--sp-3);padding-right:var(--sp-4)}
 .sx-tag-zeit{flex:0 0 auto}
 .sx-tag-ort{flex:1 1 auto;font-size:var(--sx-t-sm);-webkit-line-clamp:1}
 .sx-tag-offen{top:50%;right:0;margin-top:-4px}
}

/* -- Fokus : dasselbe Anneau überall -- */
.sx button:focus-visible,.sx summary:focus-visible,.sx-mehr>summary:focus-visible{outline:none;box-shadow:var(--ring)}

/* -- Bewegung : gestaffelt herein, nur transform/opacity -- */
.sx>*{animation:sx-auf .42s cubic-bezier(.2,.7,.3,1) backwards}
.sx>*:nth-child(2){animation-delay:40ms}
.sx>*:nth-child(3){animation-delay:80ms}
.sx>*:nth-child(4){animation-delay:120ms}
.sx>*:nth-child(n+5){animation-delay:160ms}
.sx-raster>*:nth-child(2){animation:sx-auf .42s cubic-bezier(.2,.7,.3,1) 120ms backwards}
@keyframes sx-auf{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes sx-fuell{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes sx-puls{0%{opacity:.6;transform:scale(.6)}80%,100%{opacity:0;transform:scale(1.6)}}
@media (prefers-reduced-motion:reduce){
 .sx>*,.sx-raster>*,.sx-meter-fuell{animation:none}
 .sx-live::after{animation:none;opacity:0}
 button.sx-held,button.sx-held:hover,.sx-chevron,.sx-link .sx-ic{transition:none;transform:none}
}
`;
