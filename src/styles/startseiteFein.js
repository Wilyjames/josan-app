// ============================================================
//  03.11.2026 — DIE STARTSEITE, FEIN (Inhaber, Bildschirmfoto « Lage » am
//  Telefon : « plus raffinées, plus soft, plus premium, plus professionnelles …
//  vraiment premium, haut de gamme », MA wie Disposition).
//
//  Befund am Foto (412 px) :
//   · die drei Zahlen der Begrüßung schneiden ihr Wort ab (« Offen ge… ») ;
//   · die Lichter der Begrüßung sind laut, der Gruß schreit (52 px, 900) ;
//   · Kacheln und Kennzahlen tragen schwere Schatten und 4-px-Balken ;
//   · die Kopfleiste bricht um : die drei Knöpfe stehen in einer 2. Zeile.
//  Was diese Feuille tut : NUR verfeinern — dieselben Klassen, dieselbe
//  Ordnung, kein Markup. Ruhigere Flächen, Haarlinien statt Schatten, eine
//  Typografie mit Abstufung, Farbe nur als Zeichen (Punkt, Zahl), nie als
//  Balken. Nur Jetons der Maison, kein Hex, kein rgba, kein !important, kein
//  neuer Verlauf. Hell und Dunkel aus denselben Jetons.
//  Hängt hinter STARTSEITE_CSS (qualitaet.js) : dieselbe Spezifität gewinnt.
// ============================================================

export const STARTSEITE_FEIN_CSS = `
/* ---- 03.11 · Startseite fein ---- */
/* ① die Kopfleiste am Telefon : EINE Zeile — der Titel weicht (Auslassung), die Knöpfe bleiben rechts */
@media (max-width:620px){
 .app-bg .mainbar{flex-wrap:nowrap;row-gap:0}
 .app-bg .mainbar-t{min-width:0;flex:1 1 auto;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
}

/* ② die Begrüßung : ruhig, hell, edel */
.start-held{border:1px solid var(--linie-weich);box-shadow:var(--sh-1);
 background:color-mix(in srgb,var(--akzent-weich) 38%,var(--flaeche));gap:var(--sp-4);min-height:0;padding:var(--sp-5)}
.start-held::before{background:color-mix(in srgb,var(--st-ok) 12%,transparent);filter:blur(48px)}
.start-held::after{background:color-mix(in srgb,var(--akzent) 16%,transparent);filter:blur(48px)}
.start-datum{font-size:var(--t-mikro);letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.start-held .lage-gruss{font-size:clamp(26px,6.6vw,42px);font-weight:var(--fw-stark);line-height:1.12;letter-spacing:-.02em}
.start-satz{font-size:var(--t-text);line-height:1.5;color:var(--tx-body);max-width:46ch}
.start-stand{font-size:var(--t-mikro);font-weight:var(--fw-text);letter-spacing:.02em}

/* ③ die drei Zahlen : das Wort ganz, zwei Zeilen erlaubt, Zahl gemessen */
.start-zahlen{gap:var(--sp-2)}
.start-zahl,.start-zahlen-gross .start-zahl{padding:var(--sp-3);gap:var(--sp-1);border:1px solid var(--linie-weich);box-shadow:none;
 background:color-mix(in srgb,var(--flaeche) 86%,transparent);border-radius:var(--r-m)}
.start-zahl-n,.start-zahlen-gross .start-zahl-n{font-size:clamp(26px,7vw,40px);line-height:1;letter-spacing:-.03em}
.start-zahl-w{white-space:normal;overflow:visible;text-overflow:clip;font-size:var(--t-mikro);line-height:1.3;
 font-weight:var(--fw-text);color:var(--tx-muted);overflow-wrap:break-word;hyphens:auto}

/* ④ die Kennzahlen : Haarlinie, Farbe als Punkt statt Balken */
.start-kennzahlen{gap:var(--sp-2)}
.start-kennzahl{position:relative;padding:var(--sp-3) var(--sp-4) var(--sp-4);border:1px solid var(--linie-weich);
 border-top:1px solid var(--linie-weich);box-shadow:var(--sh-1);border-radius:var(--r-l)}
.start-kennzahl::before{content:"";position:absolute;top:var(--sp-3);right:var(--sp-3);width:8px;height:8px;border-radius:var(--r-voll);
 background:var(--st-info);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-info) 18%,transparent)}
.start-kennzahl-rot::before{background:var(--st-gefahr);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-gefahr) 18%,transparent)}
.start-kennzahl-orange::before{background:var(--st-warn);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-warn) 18%,transparent)}
.start-kennzahl-ok::before{background:var(--st-ok);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-ok) 18%,transparent)}
.start-kennzahl-n{font-size:clamp(30px,8vw,46px);letter-spacing:-.03em}
.start-kennzahl-w{font-size:var(--t-klein);font-weight:var(--fw-text);line-height:1.35}
button.start-kennzahl:hover{transform:translateY(-1px);box-shadow:var(--sh-2)}

/* ⑤ die Kacheln : flach, Haarlinie, das Zeichen klein und leise */
.start-kacheln{gap:var(--sp-2)}
.start-kachel{min-height:0;padding:var(--sp-3) var(--sp-4) var(--sp-3) var(--sp-3);border:1px solid var(--linie-weich);box-shadow:none;column-gap:var(--sp-3)}
button.start-kachel:hover{transform:none;box-shadow:var(--sh-1);border-color:color-mix(in srgb,var(--akzent) 35%,var(--linie-weich))}
.start-kachel-ic{width:32px;height:32px;font-size:var(--fs-md);background:color-mix(in srgb,var(--st-info) 10%,transparent)}
.start-kachel-rot .start-kachel-ic{background:color-mix(in srgb,var(--st-gefahr) 10%,transparent)}
.start-kachel-orange .start-kachel-ic{background:color-mix(in srgb,var(--st-warn) 12%,transparent)}
.start-kachel-n{font-size:clamp(22px,5.6vw,30px);letter-spacing:-.02em}
.start-kachel-w{font-size:var(--t-klein);color:var(--tx-muted)}
.start-kachel-pfeil{top:50%;transform:translateY(-50%);right:var(--sp-3);font-size:var(--t-text);color:var(--tx-muted);opacity:.6}

/* ⑥ die Aufgaben : dieselbe Ruhe */
.start-aufgaben{border:1px solid var(--linie-weich);box-shadow:none}
.start-aufgaben-kopf{font-size:var(--t-text);letter-spacing:.01em}
.start-dringend{border-left-width:2px;background:color-mix(in srgb,var(--grund) 70%,var(--flaeche))}

/* ⑦ « Deine Lage » des Mitarbeiters : Zeilen mit Haarlinie, kein Goldbalken ; die Dimensionen als leise Chips */
.app-bg .lma .lma-horizonte{border:1px solid var(--linie-weich);border-radius:var(--r-l);overflow:hidden}
.app-bg .lma .lma-h,.app-bg .lma .lma-h-offen{border:0;border-bottom:1px solid var(--linie-weich);box-shadow:none;border-radius:0;background:none;width:100%;box-sizing:border-box;justify-self:stretch}
.app-bg .lma .lma-h:last-child{border-bottom:0}
.app-bg .lma .lma-d{background:var(--flaeche);border:1px solid var(--linie-weich);border-radius:var(--r-m)}

@media (min-width:760px){
 .start-held{padding:var(--sp-6)}
 .start-held .lage-gruss{font-size:clamp(34px,3.4vw,46px)}
 .start-kacheln{gap:var(--sp-3)}
}
`;
