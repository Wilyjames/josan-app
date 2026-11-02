// ============================================================
//  r363.8 · 01.11.2026 — K1-BAU-START : DIE STARTSEITE, WARM.
//
//  Inhaber, 01.11.2026, über Deploy : « L'écran d'accueil sur le tél est très
//  très moche… même sur le desktop. L'accueil dans l'application doit être
//  chaleureux. Ça doit être une page très belle, très très rafraîchissante,
//  qui donne envie. Ça, c'est trop morose. »
//
//  Was diese Feuille malt (Markup : modules/smart/components/Lage.jsx und
//  LageMitarbeiter.jsx, Ordnung : lib/smart/startseite.js) :
//   ① DIE BEGRÜSSUNG (.start-held) : eine ruhige warme Fläche (Elfenbein
//     der Maison), auf der zwei weiche Lichter liegen — Gold unten links,
//     ein frisches Salbeigrün oben rechts. Die Lichter sind Kreise in
//     Jetons, weichgezeichnet (filter:blur) : KEIN neuer Verlauf (der
//     Plafond der Verläufe, docs/DESIGN-PREMIUM.md, bleibt 180). Datum mit
//     Tageszeit, großer Gruß, ein warmer Satz, rechts drei Zahlen.
//   ② DIE KACHELN (.start-kachel) : Fläche, großer Radius, weicher Schatten,
//     ein rundes Zeichen in der Tonfarbe der Schwere, die Zahl groß, der
//     Satz in zwei Zeilen ; Telefon zwei Spalten, Rechner vier.
//   ③ DIE AUFGABEN (.start-aufgaben) : eine Karte mit den drei dringendsten
//     Zeilen und darunter « Alle Aufgaben » zum Aufklappen (der volle
//     Kompass, unverändert).
//  Nur Jetons der Maison (var(--…), color-mix daraus) : kein Hex, kein rgba,
//  kein !important, kein Accent grave. Alle Regeln hängen an .start-* ; keine
//  globalen Selektoren. Bewegung nur transform/opacity, unter
//  prefers-reduced-motion aus.
// ============================================================

export const STARTSEITE_CSS = `
/* ---- r363.8 · Startseite warm (K1-BAU-START) ---- */
.start-seite{gap:var(--sp-4)}
.start-held{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;align-items:stretch;gap:var(--sp-4);
 margin:0;padding:var(--sp-5) var(--sp-4);border-radius:var(--r-l);border:var(--bd-soft);color:var(--tinte);
 background:color-mix(in srgb,var(--akzent-weich) 72%,var(--flaeche));box-shadow:var(--sh-2);
 animation:start-auf .5s ease-out backwards}
.start-held::before,.start-held::after{content:"";position:absolute;z-index:-1;border-radius:var(--r-voll);pointer-events:none;filter:blur(36px)}
.start-held::before{width:220px;height:220px;right:-60px;top:-80px;background:color-mix(in srgb,var(--st-ok) 26%,transparent)}
.start-held::after{width:260px;height:200px;left:-80px;bottom:-110px;background:color-mix(in srgb,var(--akzent) 34%,transparent)}
.start-held-text{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.start-datum{margin:0;display:flex;align-items:center;gap:var(--sp-2);font-size:var(--t-klein);font-weight:var(--fw-stark);
 letter-spacing:.4px;color:var(--akzent-tx)}
.start-held .lage-gruss{font-size:var(--fs-4xl);line-height:1.2;letter-spacing:-.3px;color:var(--tinte)}
.start-satz{margin:0;font-size:var(--t-kopf);line-height:1.45;color:var(--tx-body)}
.start-zahlen{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2)}
.start-zahl{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;padding:var(--sp-2);
 border-radius:var(--r-m);background:color-mix(in srgb,var(--flaeche) 78%,transparent);border:var(--bd-soft)}
.start-zahl-n{font-size:var(--fs-3xl);line-height:1.1;font-weight:var(--fw-stark);font-variant-numeric:tabular-nums;color:var(--tinte)}
.start-zahl-w{font-size:var(--t-klein);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}

.start-kacheln{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-3);min-width:0}
.start-kachel{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;align-content:start;
 column-gap:var(--sp-2);row-gap:var(--sp-1);min-width:0;min-height:96px;
 margin:0;padding:var(--sp-3);border:var(--bd-soft);border-radius:var(--r-l);background:var(--flaeche);
 box-shadow:var(--sh-2);font:inherit;color:var(--tinte);text-align:left;animation:start-auf .5s ease-out backwards}
button.start-kachel{cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}
button.start-kachel:hover{transform:translateY(-2px);box-shadow:var(--sh-3)}
button.start-kachel:active{transform:scale(.98)}
button.start-kachel:focus-visible{outline:none;box-shadow:var(--ring)}
.start-kachel:nth-child(2){animation-delay:.05s}
.start-kachel:nth-child(3){animation-delay:.1s}
.start-kachel:nth-child(4){animation-delay:.15s}
.start-kachel-ic{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;
 border-radius:var(--r-voll);font-size:var(--fs-xl);background:var(--st-info-fl)}
.start-kachel-rot .start-kachel-ic{background:var(--st-gefahr-fl)}
.start-kachel-orange .start-kachel-ic{background:var(--st-warn-fl)}
.start-kachel-n{font-size:var(--fs-3xl);line-height:1.05;font-weight:var(--fw-stark);font-variant-numeric:tabular-nums;color:var(--tinte)}
.start-kachel-w{grid-column:1/-1;font-size:var(--t-klein);line-height:1.35;color:var(--tx-body);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;
 -webkit-line-clamp:2;overflow-wrap:break-word}
.start-kachel-pfeil{position:absolute;right:var(--sp-3);top:var(--sp-3);font-size:var(--t-kopf);color:var(--akzent-tx);opacity:.7}

.start-aufgaben{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;padding:var(--sp-4);border:var(--bd-soft);
 border-radius:var(--r-l);background:var(--flaeche);box-shadow:var(--sh-2)}
.start-aufgaben-kopf{display:flex;align-items:center;gap:var(--sp-2);margin:0;font-size:var(--t-kopf);font-weight:var(--fw-stark);color:var(--tinte)}
.start-dringend-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}
.start-dringend{display:flex;align-items:center;gap:var(--sp-3);min-width:0;padding:var(--sp-2) var(--sp-3);border-radius:var(--r-m);
 background:var(--grund);border-left:3px solid var(--linie-stark)}
.start-dringend-rot{border-left-color:var(--st-gefahr)}
.start-dringend-orange{border-left-color:var(--st-warn)}
.start-dringend-ic{flex:0 0 auto;font-size:var(--fs-xl)}
.start-dringend-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto;font-size:var(--t-text);color:var(--tinte);overflow-wrap:break-word}
.start-dringend-namen{font-size:var(--t-klein);color:var(--tx-muted)}
.start-dringend-knopf{flex:0 0 auto;min-height:var(--tap)}
.start-alle{border-top:var(--bd-soft);padding-top:var(--sp-2)}
.start-alle-knopf{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);padding:0 var(--sp-2);border-radius:var(--r-m);
 cursor:pointer;list-style:none;font-weight:var(--fw-stark);color:var(--akzent-tx)}
.start-alle-knopf::-webkit-details-marker{display:none}
.start-alle-knopf::after{content:"\\25BE";margin-left:auto;transition:transform .2s ease}
.start-alle[open]>.start-alle-knopf::after{transform:rotate(180deg)}
.start-alle-knopf:focus-visible{outline:none;box-shadow:var(--ring)}
.start-alle[open]>.start-alle-knopf{margin-bottom:var(--sp-2)}
.start-josan{display:inline-flex;align-items:center;gap:var(--sp-2);margin:0 0 var(--sp-2)}

/* -- der Mitarbeiter : dieselbe Wärme über seiner Lage -- */
.start-held-ma{margin-bottom:var(--sp-3)}
.start-ma-reihe{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:var(--sp-2)}
.start-ma-reihe .start-kachel{grid-template-columns:minmax(0,1fr);min-height:88px;box-shadow:var(--sh-1);background:color-mix(in srgb,var(--flaeche) 85%,transparent)}
.start-naechste-ort{font-size:var(--t-kopf);line-height:1.3;font-weight:var(--fw-stark);color:var(--tinte);overflow-wrap:break-word}
.start-naechste-zeit{font-size:var(--t-klein);color:var(--tx-muted);overflow-wrap:break-word}
.start-ma-heute .start-kachel-n{font-size:var(--fs-3xl)}
.start-ma-reihe .start-kachel-w{grid-column:auto;-webkit-line-clamp:1}
.start-seite .lage-dossier-wort{overflow-wrap:break-word;min-width:0}

@keyframes start-auf{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.start-held,.start-kachel{animation:none}button.start-kachel{transition:none}}

@media (min-width:760px){
 .start-held{flex-direction:row;align-items:flex-end;justify-content:space-between;padding:var(--sp-6) var(--sp-5)}
 .start-held .lage-gruss{font-size:var(--fs-5xl)}
 .start-zahlen{flex:0 0 auto;grid-template-columns:repeat(3,minmax(96px,auto))}
 .start-held::before{width:320px;height:320px;right:-40px;top:-140px}
 .start-held::after{width:380px;height:260px;left:-60px;bottom:-160px}
 .start-kacheln{grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-4)}
 .start-held-ma{flex-direction:column;align-items:stretch}
 .start-ma-reihe{grid-template-columns:repeat(2,minmax(0,280px))}
}

/* -- Hotfix 02.11. (Inhaber : « plus imposant », « des chiffres importants selon le profil ») -- */
.start-held{padding:var(--sp-6) var(--sp-5);min-height:220px}
.start-held .lage-gruss{font-size:clamp(30px,7vw,52px);font-weight:var(--fw-stark);line-height:1.08;letter-spacing:-.8px}
.start-satz{font-size:var(--fs-xl)}
.start-stand{margin:var(--sp-1) 0 0;display:inline-flex;align-items:center;gap:var(--sp-2);font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--tx-muted)}
/* Hotfix 02.11. (Inhaber) : die aktuelle KW in der Begrüßung des MA ; « Deine Ziele » auf dem Empfang. Nur Jetons. */
.start-kw{display:inline-block;padding:0 var(--sp-2);border-radius:var(--r-voll);background:color-mix(in srgb,var(--st-ok) 14%,transparent);color:var(--tx-body);font-weight:var(--fw-stark);letter-spacing:.02em}
.lage-ziele-liste{list-style:none;margin:var(--sp-2) 0;padding:0;display:grid;gap:var(--sp-2)}
.lage-ziele-liste>li{padding:var(--sp-2) var(--sp-3);border-radius:var(--r-m);border-left:3px solid var(--st-ok);background:color-mix(in srgb,var(--st-ok) 6%,transparent)}
.start-stand-punkt{width:8px;height:8px;border-radius:var(--r-voll);background:var(--st-ok);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-ok) 25%,transparent);animation:start-puls 2.4s ease-in-out infinite}
.start-kopf-zahlen{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.start-kennzahlen{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--sp-3)}
.start-kennzahl-li{display:flex;min-width:0}
.start-kennzahl{flex:1 1 auto;display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-1);min-width:0;margin:0;
 padding:var(--sp-4);border-radius:var(--r-l);border:var(--bd-soft);border-top:4px solid var(--st-info);
 background:var(--flaeche);box-shadow:var(--sh-3);font:inherit;color:var(--tinte);text-align:left}
.start-kennzahl-rot{border-top-color:var(--st-gefahr)}
.start-kennzahl-orange{border-top-color:var(--st-warn)}
.start-kennzahl-ok{border-top-color:var(--st-ok)}
button.start-kennzahl{cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}
button.start-kennzahl:hover{transform:translateY(-3px)}
button.start-kennzahl:active{transform:scale(.98)}
button.start-kennzahl:focus-visible{outline:none;box-shadow:var(--ring)}
.start-kennzahl-n{font-size:clamp(40px,10vw,64px);line-height:1;font-weight:var(--fw-stark);letter-spacing:-1.5px;font-variant-numeric:tabular-nums;color:var(--tinte)}
.start-kennzahl-rot .start-kennzahl-n{color:var(--st-gefahr)}
.start-kennzahl-orange .start-kennzahl-n{color:var(--st-warn)}
.start-kennzahl-w{font-size:var(--t-text);font-weight:var(--fw-stark);line-height:1.3;color:var(--tx-body);overflow-wrap:break-word}
.start-zahl-n{font-size:var(--fs-4xl)}
.start-zahlen-gross .start-zahl{padding:var(--sp-3) var(--sp-4);box-shadow:var(--sh-2)}
.start-zahlen-gross .start-zahl-n{font-size:clamp(40px,10vw,64px);line-height:1;font-weight:var(--fw-stark);letter-spacing:-1.5px}
.start-kachel-n{font-size:clamp(28px,6vw,40px)}
.start-kennzahlen-ma{margin-top:var(--sp-1)}
@keyframes start-puls{0%,100%{opacity:1}50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.start-stand-punkt{animation:none}button.start-kennzahl{transition:none}}
@media (min-width:760px){
 .start-held{flex-direction:column;align-items:stretch;padding:var(--sp-6) var(--sp-6);min-height:260px}
 .start-zahlen{grid-template-columns:repeat(3,minmax(0,1fr))}
 .start-kennzahlen{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
}
`;
