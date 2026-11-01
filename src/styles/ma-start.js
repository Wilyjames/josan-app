// ============================================================
//  r363.6 · 31.10.2026 — K1-MA-PREMIUM : DER START DES MITARBEITERS.
//
//  Auftrag des Inhabers, 31.10. ~10:40Z (K1-Auftrag k1mapremium) : der
//  Plan, den der Mitarbeiter nach dem Anmelden sieht (Reiter « plan »,
//  lib/maStartPlan.js), soll « plus premium, plus raffiné, plus beau »
//  werden und « donner envie ».
//
//  Nur Darstellung : keine Daten, keine Rechte, kein Schreibweg, keine
//  Bestätigungslogik, keine data-anker / ids. Nichts wird ausgeblendet.
//  Alle Regeln hängen am Wurzelelement der MA-App (.maapp) ; keine
//  globalen Selektoren. Nur Jetons der Maison (var(--…)) : kein Hex, kein
//  rgba, kein !important, keine Graisse 700/900 in den Regeln ; die einzige
//  Ausnahme ist der Nachtblau-Grund der Heldenkarte (--ma-nacht, die Farbe
//  C.shell2 der Palette — derselbe Grund, den die Karte vorher schon trug,
//  wenn der Einsatz weiter als drei Tage weg war). Kein neuer Verlauf (der
//  Plafond der Verläufe, docs/DESIGN-PREMIUM.md, bleibt 180) : die Tiefe
//  kommt aus inneren Schatten.
//
//   ① DIE HELDENKARTE (.next-card) : immer Nachtblau mit feinem Goldfaden,
//     statt rotem bzw. bernsteinfarbenem Block. Die Baustelle groß, Uhrzeit
//     und Funktion darunter, der Treffpunkt als ruhige Zeile mit einem
//     echten Knopf (Karte / Route), « HEUTE » mit einem ruhigen Puls.
//   ② DIE TAGESKARTEN (.mcard) : Fläche, Haarlinie, weicher Schatten, ein
//     Radius ; der Status als feiner farbiger Strich links (bestätigt =
//     Gold, geändert = Bernstein, abgelehnt / kritisch = Rot, storniert =
//     Grau) statt eines 4-px-Rahmens ; die Uhrzeit als Pille.
//   ③ DER TAGESKOPF (.mday-h) : Datum als weiches Plättchen, heute in Gold.
//   ④ FREIE TAGE als feine Chips, Wecker / Push als ruhige Kacheln.
//   ⑤ BEWEGUNG : die Karten blenden beim Start gestaffelt ein, die heutige
//     Karte leuchtet weich auf (statt des grellen Rings), Druck-Feedback.
//     Nur transform und opacity ; unter prefers-reduced-motion aus.
//
//  Bank : scripts/r363/ma-start-premium-bank.mjs (390 und 1440, hell und
//  dunkel, reduced-motion) ; vorher rot, nachher grün.
// ============================================================
import { C } from "./tokens.js";

export const MA_START_CSS = `
/* ---- r363.6 · MA-Start premium (K1-MA-PREMIUM) ---- */
.maapp{--ma-nacht:${C.shell2};--ma-gold-hell:${C.primSoft};--ma-gold-blass:${C.primPale};--ma-ein:cubic-bezier(.2,.7,.3,1)}

/* ① die Heldenkarte : der nächste Einsatz */
.maapp .next-card,.maapp .next-card:is(.today,.d1,.d3){position:relative;overflow:hidden;
 color:var(--nacht-elfenbein);border:1px solid color-mix(in srgb,var(--nacht-gold) 30%,transparent);
 border-radius:var(--r-l);padding:var(--sp-5) var(--sp-5) var(--sp-4);margin-bottom:var(--sp-4);
 box-shadow:inset 0 1px 0 color-mix(in srgb,var(--nacht-elfenbein) 10%,transparent),
  inset 0 -90px 90px -50px color-mix(in oklab,var(--ma-nacht),black 45%),
  0 1px 2px color-mix(in srgb,var(--ma-nacht) 30%,transparent),0 24px 48px -20px color-mix(in srgb,var(--ma-nacht) 75%,transparent)}
.maapp .next-card::before{content:"";position:absolute;left:var(--sp-5);right:var(--sp-5);top:0;height:1px;
 background:var(--nacht-gold);opacity:.7;pointer-events:none}
.maapp .next-top{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--sp-3);flex-wrap:nowrap}
.maapp .next-kick{display:inline-flex;align-items:center;gap:var(--sp-2);flex:1 1 auto;min-width:0;padding-top:3px;font-size:var(--t-klein);
 font-weight:var(--fw-stark);letter-spacing:.14em;text-transform:uppercase;color:var(--nacht-gold);line-height:var(--lh-eng)}
.maapp .next-card.far .next-kick{color:var(--nacht-dunst)}
.maapp .next-card.today .next-kick::before{content:"";flex:0 0 auto;width:8px;height:8px;border-radius:var(--r-voll);
 background:var(--nacht-gold);box-shadow:0 0 0 3px color-mix(in srgb,var(--nacht-gold) 22%,transparent),0 0 6px var(--nacht-gold);
 animation:ma-glimmen 2.4s ease-in-out infinite}
.maapp .next-count{font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--nacht-dunst);
 font-variant-numeric:tabular-nums;padding:2px var(--sp-3);border-radius:var(--r-voll);white-space:nowrap;flex:0 0 auto;
 border:1px solid color-mix(in srgb,var(--nacht-dunst) 30%,transparent)}
.maapp .next-main{display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-1);margin-top:var(--sp-4)}
.maapp .next-main b{font-size:var(--fs-4xl);letter-spacing:-.015em;line-height:1.15;color:var(--nacht-elfenbein)}
.maapp .next-main span{font-size:var(--t-kopf);font-weight:var(--fw-text);color:var(--nacht-creme);opacity:1;
 font-variant-numeric:tabular-nums;letter-spacing:.01em;line-height:var(--lh-eng)}
.maapp .next-card .next-psa{margin-top:var(--sp-3);padding:var(--sp-3) var(--sp-4);border-radius:var(--r-m);
 background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent);color:var(--nacht-creme);
 border:1px solid color-mix(in srgb,var(--nacht-elfenbein) 10%,transparent);font-size:var(--t-klein);line-height:var(--lh-text)}
.maapp .next-card .next-psa.soft{background:transparent}
.maapp .next-card .next-psa.tp-zeile{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);
 flex-wrap:wrap;margin-top:var(--sp-4);padding:var(--sp-2) var(--sp-2) var(--sp-2) var(--sp-4);min-height:calc(var(--tap) + var(--sp-4));
 background:color-mix(in srgb,var(--nacht-elfenbein) 9%,transparent);font-size:var(--t-text);
 font-weight:var(--fw-text);color:var(--nacht-elfenbein)}
.maapp .next-card .tp-link{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--tap);
 padding:0 var(--sp-4);margin-left:auto;border-radius:var(--r-voll);background:var(--nacht-gold);color:var(--auf-akzent);
 font-size:var(--t-klein);font-weight:var(--fw-stark);text-decoration:none;white-space:nowrap;
 box-shadow:0 8px 18px -10px color-mix(in srgb,var(--nacht-gold) 85%,black)}

/* ④ Wecker und Push : zwei ruhige Kacheln */
.maapp .wecker-row{gap:var(--sp-3);margin-bottom:var(--sp-4)}
.maapp :is(.btn-ics,.btn-notif){min-height:var(--tap);padding:var(--sp-3) var(--sp-4);border-radius:var(--r-m);
 border:1px solid var(--linie-weich);color:var(--tinte);box-shadow:var(--sh-1);
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-eng)}
.maapp .btn-notif{background:var(--flaeche)}
.maapp .btn-ics{border-color:color-mix(in srgb,var(--akzent) 45%,var(--linie-weich))}
.maapp :is(.btn-ics,.btn-notif) small{color:var(--tx-muted);opacity:1;font-weight:var(--fw-text);margin-top:var(--sp-1)}
.maapp .btn-notif.on{border-color:color-mix(in srgb,var(--st-ok) 50%,var(--linie-weich));color:var(--st-ok)}
.maapp .autochip{display:flex;align-items:center;gap:var(--sp-2);width:fit-content;max-width:100%;
 padding:var(--sp-2) var(--sp-4);border-radius:var(--r-voll);background:var(--flaeche);
 border:1px solid var(--linie-weich);color:var(--tx-body);font-size:var(--t-klein);margin-bottom:var(--sp-3)}

/* ④ freie Tage : feine Chips, kein Kasten */
.maapp .frei-strip{background:none;border:0;padding:0;margin:0 0 var(--sp-4);gap:var(--sp-2);box-shadow:none}
.maapp .frei-strip .fs-l{font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tx-muted);margin-right:var(--sp-1)}
.maapp .frei-strip .fs-day{display:inline-flex;align-items:center;min-height:28px;padding:0 var(--sp-3);
 border-radius:var(--r-voll);background:var(--st-ok-fl);color:var(--st-ok);
 border:1px solid color-mix(in srgb,var(--st-ok) 20%,transparent);font-size:var(--t-klein);
 font-weight:var(--fw-text);font-variant-numeric:tabular-nums}

/* ③ der Tageskopf */
.maapp .mday{margin-bottom:var(--sp-5)}
.maapp .mday-h{gap:var(--sp-3);padding:0 2px var(--sp-3)}
.maapp .mday-date{width:44px;height:44px;gap:1px;border:0;border-radius:var(--r-m);background:var(--flaeche);
 box-shadow:var(--sh-1),inset 0 0 0 1px var(--linie-weich)}
.maapp .mday-date b{font-size:var(--t-kopf);color:var(--tinte);letter-spacing:-.01em}
.maapp .mday-date em{font-size:var(--t-mikro);font-weight:var(--fw-text);color:var(--tx-muted);letter-spacing:.06em}
.maapp .mday-name{display:inline-flex;align-items:center;gap:var(--sp-2);font-size:var(--t-klein);
 font-weight:var(--fw-text);letter-spacing:.14em;text-transform:uppercase;color:var(--tx-muted)}
.maapp .mday.today .mday-date{background:var(--akzent);box-shadow:0 8px 18px -8px color-mix(in srgb,var(--akzent) 80%,transparent)}
.maapp .mday.today .mday-date b,.maapp .mday.today .mday-date em{color:var(--auf-akzent)}
.maapp .mday.today .mday-name{color:var(--akzent-tx);font-weight:var(--fw-stark)}
.maapp .today-dot{display:inline-flex;align-items:center;gap:6px;margin-left:0;padding:2px var(--sp-3) 2px var(--sp-2);
 border-radius:var(--r-voll);background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--t-klein);
 letter-spacing:.1em;font-style:normal}
.maapp .today-dot::before{content:"";width:6px;height:6px;border-radius:var(--r-voll);background:var(--akzent);
 animation:ma-puls 2.6s ease-in-out infinite}

/* ② die Tageskarten (.macontent : über der Telefon-Regel « LES CARTES », die den Rail von 3 px setzt) */
.maapp .macontent .mcard{--ma-akz:var(--akzent);position:relative;background:var(--flaeche);border:1px solid var(--linie-weich);
 border-radius:var(--r-l);padding:var(--sp-4) var(--sp-4) var(--sp-3) calc(var(--sp-4) + 4px);margin-bottom:var(--sp-3);
 box-shadow:var(--sh-2)}
.maapp .mcard::before{content:"";position:absolute;left:0;top:var(--sp-4);bottom:var(--sp-4);width:3px;
 border-radius:0 var(--r-voll) var(--r-voll) 0;background:var(--ma-akz);pointer-events:none}
.maapp .mcard.bst-geaendert{--ma-akz:var(--st-warn)}
.maapp .mcard.bst-abgelehnt,.maapp .mcard:has(>.ma-warn){--ma-akz:var(--st-gefahr)}
.maapp .mcard.storno{--ma-akz:var(--st-neutral)}
.maapp .mday.today .mcard{border-color:color-mix(in srgb,var(--akzent) 40%,var(--linie-weich));box-shadow:var(--sh-3)}
.maapp .mc-t{align-items:baseline;gap:var(--sp-1) var(--sp-3);margin-bottom:var(--sp-2)}
.maapp .mc-t b{font-size:var(--fs-xl);letter-spacing:-.01em;color:var(--tinte)}
.maapp .mc-time{font-size:var(--t-klein);color:var(--akzent-tx);background:var(--akzent-weich);
 padding:2px var(--sp-3);border-radius:var(--r-voll);letter-spacing:.02em}
.maapp .mcard.bst-geaendert .mc-time{color:var(--st-warn);background:var(--st-warn-fl)}
.maapp .mc-r{gap:var(--sp-2);margin-bottom:var(--sp-1)}
.maapp .mcard .mc-line{margin-top:var(--sp-1);line-height:var(--lh-text);color:var(--tx-body)}
.maapp .mcard .mc-r+.mc-line{margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px solid var(--linie-weich)}
.maapp .mcard .tp-zeile .tp-link{display:flex;align-items:center;width:fit-content;gap:6px;min-height:var(--tap);
 margin:var(--sp-2) 0 0;padding:0 var(--sp-4);border-radius:var(--r-voll);border:1px solid var(--linie);
 background:var(--flaeche);color:var(--akzent-tx);font-weight:var(--fw-stark);text-decoration:none;box-shadow:var(--sh-1)}
.maapp .mcard .ma-warn{border-radius:var(--r-s);border-left:2px solid var(--st-gefahr);background:var(--st-gefahr-fl);
 color:var(--st-gefahr);padding:var(--sp-2) var(--sp-3)}
.maapp .mc-actions{gap:var(--sp-2);margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px solid var(--linie-weich)}
.maapp .mc-actions>.linkbtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--tap);
 padding:0 var(--sp-4);border-radius:var(--r-voll);border:1px solid var(--linie);background:var(--flaeche);
 color:var(--akzent-tx);text-decoration:none;box-shadow:var(--sh-1)}
.maapp .mcard .anw{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--tap);
 padding:0 var(--sp-4);border-radius:var(--r-voll);border:1px solid var(--linie);background:var(--flaeche);
 color:var(--tx-body);font-weight:var(--fw-text)}
/* Δ2 (K1, 31.10. 11:30Z) · die Tageskarte als ruhiges Raster — keine Funktion entfällt, nur Anordnung.
   Treffpunkt mit « 🗺 Route » rechts in derselben Zeile. */
.maapp .macontent .mcard .tp-zeile{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1) 6px}
.maapp .macontent .mcard .tp-zeile .tp-link{margin:0 0 0 auto;min-height:var(--tap);padding:0 var(--sp-3);font-size:var(--t-klein)}
/* SAP-Nr. / Share-ID : bleiben (A4), aber als zwei kleine Angaben in EINER Zeile */
.maapp .macontent .mcard :is([data-anker=ma-schicht-sap],[data-anker=ma-schicht-share]){display:inline-flex;align-items:baseline;gap:4px;
 margin:var(--sp-1) var(--sp-4) 0 0;font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-eng)}
.maapp .macontent .mcard :is([data-anker=ma-schicht-sap],[data-anker=ma-schicht-share]) b{font-weight:var(--fw-text);color:var(--tx-body)}
/* Bestätigung : eine Segmentzeile — bestätigt | unsicher | ablehnen. Der Status ist das gewählte Segment ;
   steht « Bestätigen » zur Wahl, wird er die Überschrift der Zeile. Grund, Vertretung und Sperre darunter. */
.maapp .macontent .mcard .bst-row{display:flex;flex-wrap:wrap;align-items:stretch;gap:4px;padding:4px;margin-top:var(--sp-2);
 background:var(--flaeche-tief);border:1px solid var(--linie-weich);border-radius:var(--r-l)}
.maapp .macontent .mcard .bst-row>:is(.bst-pill,.bst-ok,.bst-later,.bst-nein){flex:1 1 0;min-width:0;min-height:var(--tap);margin:0;
 display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:var(--sp-1) 6px;border:1px solid transparent;border-radius:var(--r-m);
 background:transparent;box-shadow:none;font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-eng);
 text-align:center;white-space:normal;letter-spacing:0}
/* Δ3 : das gewählte Segment trägt eine Haarlinie in seiner Statusfarbe (≥ 3:1 gegen die Reihe) und ist leicht getönt */
.maapp .macontent .mcard .bst-row>.bst-pill{background:color-mix(in srgb,currentColor 10%,var(--flaeche));border-color:currentColor;box-shadow:var(--sh-1)}
.maapp .macontent .mcard .bst-row>.bst-ok{background:var(--st-ok);color:var(--flaeche)}
.maapp .macontent .mcard .bst-row>.bst-later{flex-grow:1.45;color:var(--st-warn)}
.maapp .macontent .mcard .bst-row>.bst-nein{color:var(--st-gefahr)}
/* Δ3 : die Knöpfe folgen dem DOM (Tab = Lesefolge) ; Fokus in Tinte, außerhalb des Segments über dem Reihengrund */
.maapp .macontent .mcard .bst-row>button:focus-visible{outline:2px solid var(--tinte);outline-offset:2px}
.maapp .macontent .mcard .bst-row>:is(.bst-later,.bst-nein):hover:not(:disabled){background:var(--flaeche);box-shadow:none}
.maapp .macontent .mcard .bst-row:has(>.bst-ok)>.bst-pill:not(.orange),.maapp .macontent .mcard .bst-row>.bst-pill.orange{flex:1 1 100%;order:-1;
 min-height:0;justify-content:flex-start;padding:2px var(--sp-2);background:none;border-color:transparent;box-shadow:none}
.maapp .macontent .mcard .bst-row>.bst-grund{flex:1 1 100%;order:-1;padding:2px var(--sp-2)}
.maapp .macontent .mcard .bst-row>.bst-hint{flex:1 1 100%;padding:2px var(--sp-2);font-size:var(--t-klein)}
/* Δ3 : ohne Route, Telefon und Anwesenheit (Tage außer heute) bleibt kein leeres Band */
.maapp .macontent .mcard .mc-actions:empty{display:none}
/* unterwegs · vor Ort · feierabend : eine gleichmäßige 3er-Zeile */
.maapp .macontent .mcard .mc-actions>.anw-btns{flex:1 1 100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2)}
.maapp .macontent .mcard .mc-actions>.anw-btns>.anw{min-width:0;padding:2px var(--sp-1);font-size:var(--t-klein);line-height:var(--lh-eng);text-align:center;white-space:normal}
/* « Kann nicht » : vorher fest Creme im Stil-Attribut, auch im dunklen Modus ; jetzt der Bernstein-Status beider Modi */
.maapp .btn-problem.ma-kann-nicht{background:var(--st-warn-fl);border-color:color-mix(in srgb,var(--st-warn) 32%,transparent);color:var(--st-warn)}
.maapp .mcard .anw.on{background:var(--akzent-weich);border-color:color-mix(in srgb,var(--akzent) 60%,transparent);
 color:var(--akzent-tx);font-weight:var(--fw-stark)}

/* ⑤ Bewegung : gestaffeltes Einblenden, weiches Aufleuchten, ruhiger Puls, Druck */
@keyframes ma-auf{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes ma-glimmen{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.75;transform:scale(1.2)}}
@keyframes ma-puls{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}
@keyframes ma-leuchten{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
@keyframes ma-heben{0%,100%{transform:none}25%{transform:scale(1.012)}}
.maapp .next-card,.maapp .wecker-row,.maapp .mdays>.mday{animation:ma-auf 420ms var(--ma-ein) backwards}
.maapp .wecker-row{animation-delay:60ms}
.maapp .mdays>.mday:nth-child(1){animation-delay:100ms}
.maapp .mdays>.mday:nth-child(2){animation-delay:150ms}
.maapp .mdays>.mday:nth-child(3){animation-delay:200ms}
.maapp .mdays>.mday:nth-child(4){animation-delay:250ms}
.maapp .mdays>.mday:nth-child(n+5){animation-delay:300ms}
.maapp .mcard::after{content:"";position:absolute;inset:-1px;border-radius:inherit;pointer-events:none;opacity:0;
 box-shadow:0 0 0 2px color-mix(in srgb,var(--akzent) 70%,transparent),0 16px 36px -14px color-mix(in srgb,var(--akzent) 65%,transparent)}
.maapp .mcard.mcard-flash{animation:ma-heben 1.6s var(--ma-ein)}
.maapp .mcard.mcard-flash::after{animation:ma-leuchten 1.6s var(--ma-ein)}
.maapp .tp-link{transition:transform var(--tr-fix)}
.maapp .tp-link:active{transform:scale(.97)}
@media (prefers-reduced-motion:reduce){
 .maapp .next-card,.maapp .wecker-row,.maapp .mdays>.mday,.maapp .mcard.mcard-flash{animation:none}
 .maapp .today-dot::before,.maapp .next-card.today .next-kick::before{animation:none}
 .maapp .mcard.mcard-flash::after{animation:none;opacity:1}
 .maapp .tp-link:active{transform:none}
}

/* Telefon : die Heldenkarte etwas enger, nichts bricht aus */
@media (max-width:430px){
 .maapp .next-card,.maapp .next-card:is(.today,.d1,.d3){padding:var(--sp-4) var(--sp-4) var(--sp-4)}
 .maapp .next-card::before{left:var(--sp-4);right:var(--sp-4)}
 .maapp .next-main b{font-size:var(--fs-3xl)}
 .maapp .next-kick{letter-spacing:.1em}
 .maapp .next-count{padding:1px var(--sp-2)}
}
/* Δ3 · « Noch unsicher » einzeilig am Telefon : das Segment ist breiter, die Schrift der Reihe die kleinste erlaubte */
@media (max-width:430px){
 .maapp .macontent .mcard .bst-row>:is(.bst-pill,.bst-ok,.bst-later,.bst-nein){font-size:var(--t-mikro);padding:var(--sp-1) 4px;gap:3px}
}
/* Δ2 · die Hinweisleiste (.cbar) endet vor dem runden J-Knopf (48 px, rechts var(--sp-3)) */
@media (max-width:620px){
 .maapp .cbar{padding-right:calc(48px + var(--sp-3) + var(--sp-2))}
}
/* ============================================================
   r363.7 · MA-PLAN (Auftrag Inhaber 31.10. ~21:30Z, sinngemäß : der Plan
   am Handy war « überladen » ; zuerst der Plan, dann knappe Hinweise).
   Zwei Zeilen unter der Schichtkarte (LN-Hinweis .warn-zeile, Josan
   .jd-band-zeile) in derselben Form : Fläche, Haarlinie, Akzent links,
   eine Zeile, der Pfeil rechts ; 8-px-Raster (--sp-2/--sp-3/--sp-4).
   « Plan bestätigt » (.cbar-status) steht im Fluss, nie über der Karte.
   Der Treffpunkt ohne Ort zeigt nur den Knopf (.tp-nur-karte).
   Nur Jetons : kein Hex, kein rgba, keine Graisse 700/900, kein !important.
   ============================================================ */
/* r363.7 MA-PLAN */ .maapp .ma-plan-hinweise{display:flex;flex-direction:column;gap:var(--sp-2);margin:0 0 var(--sp-2)}
/* r363.7 MA-PLAN */ .maapp .warn-zeile,.maapp .jd-zeile-knopf{display:flex;align-items:center;gap:var(--sp-2);width:100%;min-height:var(--tap);margin:0;padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--t-klein);line-height:var(--lh-eng);text-align:left;box-shadow:none;cursor:pointer}
/* r363.7 MA-PLAN */ .maapp .warn-zeile{border-left:3px solid var(--st-gefahr)}
/* r363.7 MA-PLAN */ .maapp div.warn-zeile{cursor:default}
/* r363.7 MA-PLAN */ .maapp .warn-zeile b{flex:0 0 auto;color:var(--st-gefahr);font-weight:var(--fw-stark);letter-spacing:0;white-space:nowrap}
/* r363.7 MA-PLAN */ .maapp .warn-zeile-t,.maapp .jd-zeile-text{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* r363.7 MA-PLAN */ .maapp .warn-zeile-t{color:var(--tx-muted)}
/* r363.7 MA-PLAN */ .maapp .warn-zeile-pfeil{flex:0 0 auto;margin-left:auto;color:var(--tx-muted)}
/* r363.7 MA-PLAN */ .maapp .warn-zeile:active,.maapp .jd-zeile-knopf:active{background:var(--flaeche-tief)}
/* r363.7 MA-PLAN */ .maapp .warn-zeile:focus-visible,.maapp .jd-zeile-knopf:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* r363.7 MA-PLAN */ .maapp .jd-band.jd-band-zeile{padding:0;margin:0 0 var(--sp-4);border:0;box-shadow:none;background:none}
/* r363.7 MA-PLAN */ .maapp .jd-zeile-knopf{border-left:3px solid var(--akzent)}
/* r363.7 MA-PLAN */ .maapp .jd-zeile-knopf .jd-marke{flex:0 0 auto;color:var(--akzent)}
/* r363.7 MA-PLAN */ .maapp .next-card .next-psa.tp-zeile.tp-nur-karte{justify-content:flex-start;padding:0;background:none;box-shadow:none;border:0}
/* r363.7 MA-PLAN */ .maapp .next-card .tp-ort{min-width:0;overflow-wrap:break-word}
/* r363.7 MA-PLAN */ .maapp .cbar.cbar-status{position:static;transform:none;width:100%;max-width:none;margin:0 0 var(--sp-4);padding:0;background:none}
/* r363.7 MA-PLAN */ .maapp .cbar-status :is(.cok,.cbar-hint){display:flex;align-items:center;justify-content:center;min-height:var(--tap);padding:var(--sp-2) var(--sp-3);border-width:1px;border-radius:var(--r-m);font-size:var(--t-klein);font-weight:var(--fw-stark);box-shadow:none}
@media (max-width:620px){
/* r363.7 MA-PLAN */ .maapp .cbar.cbar-status{padding-right:0}
/* r363.7 MA-PLAN */ .maapp .next-card :is(.next-kick,.next-count,.next-main span,.next-psa,.tp-link){font-size:var(--t-klein)}
/* r363.7 MA-PLAN */ .maapp .next-card .next-main b{font-size:var(--t-titel)}
/* r363.7 MA-PLAN */ .maapp .next-card .next-top{flex-wrap:wrap;row-gap:var(--sp-2)}
/* r363.7 MA-PLAN */ .maapp .next-card .next-kick{flex:0 1 auto;max-width:100%;letter-spacing:.06em}
/* r363.7 MA-PLAN */ .maapp .next-card .next-count{flex:0 0 auto;max-width:100%}
/* r363.7 MA-PLAN */ .maapp .next-card .next-main span{font-weight:var(--fw-stark);color:var(--nacht-elfenbein)}
/* r363.7 MA-PLAN */ .maapp .next-card .next-psa.tp-zeile{flex-wrap:nowrap;font-size:var(--t-klein);min-height:0}
/* r363.7 MA-PLAN */ .maapp .next-card .tp-ort{flex:1 1 auto}
}
/* ============================================================
   r363.7.2 · MA-PLAN RUHIG (Auflagen R56 #43 6549778142, Foto des Inhabers
   « surchargé et moche »). Schichtkarte : Treffpunkt und « Bereitlegen » als
   schlichte Zeilen ohne eigene Kästen, Route als leiser Umrissknopf.
   « Erinnerungen & Anfahrt » : EINE Karte, drei Zeilen mit Strich-Icon und
   Pfeil, Haarlinien dazwischen. « Freie Tage » : eine dezente Textzeile.
   Josan-Zeile : Etikett der Art, Einklappen. J-Knopf : tritt beim Scrollen
   zur Seite. Nur Jetons : kein Hex, kein rgba, kein !important.
   ============================================================ */
/* r363.7.2 RUHIG */ .maapp .next-card .next-psa,.maapp .next-card .next-psa.tp-zeile{margin-top:var(--sp-3);padding:0;min-height:0;border:0;border-radius:0;background:none;box-shadow:none;color:var(--nacht-dunst);font-size:var(--t-klein);font-weight:var(--fw-text)}
/* r363.7.2 RUHIG */ .maapp .next-card .next-psa.tp-zeile{color:var(--nacht-elfenbein);gap:var(--sp-3)}
/* r363.7.2 RUHIG */ .maapp .next-card .tp-link{background:none;color:var(--nacht-gold);border:1px solid var(--nacht-gold);box-shadow:none;padding:0 var(--sp-3)}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen{margin:0 0 var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);overflow:hidden}
/* r363.7.2 RUHIG */ .maapp .ma-er-kopf{margin:0;padding:var(--sp-2) var(--sp-3) 0;font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen .wecker-row{display:flex;flex-direction:column;gap:0;margin:0}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen :is(.btn-ics,.btn-notif,.autochip){display:flex;align-items:center;gap:var(--sp-3);width:100%;min-height:var(--tap);margin:0;padding:var(--sp-2) var(--sp-3);border:0;border-radius:0;box-shadow:none;color:var(--tinte);font:inherit;font-size:var(--t-klein);font-weight:var(--fw-text);line-height:var(--lh-eng);text-align:left}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen :is(.btn-notif,.autochip){background:none}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen :is(.btn-notif,.autochip){border-top:1px solid var(--linie-weich)}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen .btn-notif.on{color:var(--tinte)}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen .btn-notif.on .ma-ic{color:var(--st-ok)}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen :is(.btn-ics,.btn-notif):active:not(:disabled){background:var(--flaeche-tief);transform:none}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen :is(.btn-ics,.btn-notif):focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen .ma-er-t{flex:1 1 auto;min-width:0;display:flex;align-items:baseline;flex-wrap:wrap;column-gap:var(--sp-2)}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen .ma-er-t small{display:inline;margin:0;font-size:var(--t-mikro);font-weight:var(--fw-text);color:var(--tx-muted);opacity:1}
/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen .autochip .ma-er-t{display:block;overflow-wrap:break-word}
/* r363.7.2 RUHIG */ .maapp .ma-ic{flex:0 0 auto;color:var(--akzent)}
/* r363.7.2 RUHIG */ .maapp .frei-strip{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1) var(--sp-2);margin:0 0 var(--sp-3);padding:0 var(--sp-1);border:0;border-radius:0;background:none;box-shadow:none;color:var(--tx-muted);font-size:var(--t-klein)}
/* r363.7.2 RUHIG */ .maapp .frei-strip .ma-ic{color:var(--tx-muted)}
/* r363.7.2 RUHIG */ .maapp .frei-strip .fs-l{font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--tx-body)}
/* r363.7.2 RUHIG */ .maapp .frei-strip .fs-day{padding:0;border:0;border-radius:0;background:none;font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tx-muted)}
/* r363.7.2 RUHIG */ .maapp .frei-strip .fs-day+.fs-day::before{content:"·";margin-right:var(--sp-2);color:var(--tx-muted)}
/* r363.7.2 RUHIG */ .maapp .jd-zeile-art{flex:0 0 auto;padding:0 var(--sp-2);border:1px solid var(--linie);border-radius:var(--r-voll);font-size:var(--t-mikro);line-height:1.6;color:var(--tx-muted);white-space:nowrap}
/* r363.7.2 RUHIG */ .maapp .jd-band-auf{margin:0 0 var(--sp-4)}
/* r363.7.2 RUHIG */ .maapp .jd-band-auf>.jd-band{margin-bottom:var(--sp-2)}
/* r363.7.2 RUHIG */ .maapp .jd-einklappen{display:flex;align-items:center;justify-content:center;gap:var(--sp-1);width:100%;min-height:var(--tap);margin:0;padding:0 var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tx-muted);font:inherit;font-size:var(--t-klein);cursor:pointer}
/* r363.7.2 RUHIG */ .maapp .jd-band-zeile.jd-band-stumm .jd-zeile-knopf{border-left-color:var(--linie-stark);color:var(--tx-muted)}
@media (max-width:620px){
/* r363.7.2 RUHIG */ .maapp button.jd-knopf{transition:opacity .2s ease,transform .2s ease}
/* r363.7.2 RUHIG */ .maapp button.jd-knopf.jd-knopf-rollt{opacity:0;transform:translateX(var(--sp-4));pointer-events:none}
}
@media (prefers-reduced-motion:reduce){
/* r363.7.2 RUHIG */ .maapp button.jd-knopf{transition:none}
}
/* ============================================================
   r363.8 · MA-PLAN REST (Auflagen R56 #43 6550056847, Punkte 1, 4, 5).
   ① J-Knopf in Ruhe : die Textzeile ohne Pfeil am Fuß der Gruppe
     (Fahrzeug-Start) und der Bestätigungszähler halten rechts den Platz
     des Knopfs frei (J 48 px + Rand − Spaltenrand ≈ 48 px + --sp-1) —
     der Text bricht um statt unter J zu liegen. ④ Josan-Zeile : der Satz darf zwei Zeilen haben,
     das Etikett der Art ist kompakter. ⑤ Tageskarten ruhiger : EINE
     Haarlinie unter dem Kopf (Baustelle, Zeit, Funktion), EINE vor den
     Antworten (.bst) — die übrigen Trennlinien und Kastenflächen
     entfallen (Abstand statt Linie) ; Fahrzeug als klare Textzeile ;
     Problem/Kann-nicht und PSA/Sicherheit als leise Umriss- bzw.
     Textzeilen. Nichts entfernt, jede Funktion bleibt antippbar.
     Nur Jetons : kein Hex, kein rgba, kein !important.
   ============================================================ */
/* r363.8 REST */ .maapp .jd-zeile-knopf .jd-zeile-text{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;white-space:normal;overflow:hidden;overflow-wrap:break-word}
/* r363.8 REST */ .maapp .jd-zeile-knopf .jd-zeile-art{padding:0 var(--sp-1);letter-spacing:0;line-height:1.4}
/* r363.8 REST */ .maapp .macontent .mcard :is(.mc-actions,.mc-ln,.mc-acc){border-top:0}
/* r363.8 REST */ .maapp .macontent .mcard .mc-actions{margin-top:var(--sp-2);padding-top:0}
/* r363.8 REST */ .maapp .macontent .mcard .mc-ln{margin-top:var(--sp-1);padding:var(--sp-1) 0 0}
/* r363.8 REST */ .maapp .macontent .mcard .bst{margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px solid var(--linie-weich)}
/* r363.8 REST */ .maapp .macontent .mcard .autochip.mc-fahrzeug{display:flex;align-items:baseline;gap:var(--sp-1);width:auto;min-height:0;margin:var(--sp-2) 0 0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:var(--tinte);font-size:var(--t-klein);font-weight:var(--fw-stark)}
/* r363.8 REST */ .maapp .macontent .mcard :is(.tp-link,.mc-actions>.linkbtn){box-shadow:none}
/* r363.8 REST */ .maapp .macontent .mcard .btn-problem{min-height:var(--tap);margin-top:var(--sp-2);background:none;border-color:var(--linie);font-size:var(--t-klein);font-weight:var(--fw-stark)}
/* r363.8 REST */ .maapp .macontent .mcard .mc-acc{display:flex;flex-direction:column;margin-top:var(--sp-2);padding-top:0}
/* r363.8 REST */ .maapp .macontent .mcard .mc-acc>.acc{min-height:var(--tap);margin:0;padding:0 var(--sp-1);border-radius:0;background:none;color:var(--tx-body);font-size:var(--t-klein);font-weight:var(--fw-stark)}
@media (max-width:620px){
/* r363.8 REST */ .maapp .ma-erinnerungen .autochip,.maapp .bst-zaehler{padding-right:calc(48px + var(--sp-1))}
/* r363.8 REST */ .maapp .bst-zaehler .bz-filter{margin-left:auto}
}
/* ============================================================
   r363.8 · JOSAN NIE OBEN (Wortlaut 556, Inhaber 01.11.) — die Bande
   « Josan denkt mit » steht auf jedem Schirm (Dispo, Admin, Mitarbeiter)
   kompakt und eingeklappt am SEITENENDE (.jd-band-ende), nach dem Inhalt.
   Die kompakte Zeile gilt jetzt in allen Schalen (vorher nur .maapp) ;
   unten Luft für den J-Knopf, damit er die Zeile am Ende nicht verdeckt.
   Nur Jetons : kein Hex, kein rgba, kein !important.
   ============================================================ */
/* r363.8 JOSAN UNTEN */ .jd-band-ende{margin:var(--sp-5) 0 calc(56px + var(--sp-4))}
/* r363.8 JOSAN UNTEN */ .jd-band-ende:empty{display:none}
/* r363.8 JOSAN UNTEN */ .jd-band.jd-band-zeile{padding:0;margin:0;border:0;box-shadow:none;background:none}
/* r363.8 JOSAN UNTEN */ .jd-zeile-knopf{display:flex;align-items:center;gap:var(--sp-2);width:100%;min-height:var(--tap);margin:0;padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie);border-left:3px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--t-klein);line-height:var(--lh-eng);text-align:left;box-shadow:none;cursor:pointer}
/* r363.8 JOSAN UNTEN */ .jd-zeile-knopf:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* r363.8 JOSAN UNTEN */ .jd-zeile-knopf .jd-marke{flex:0 0 auto;color:var(--akzent)}
/* r363.8 JOSAN UNTEN */ .jd-zeile-knopf .jd-zeile-text{flex:1 1 auto;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;overflow-wrap:break-word}
/* r363.8 JOSAN UNTEN */ .jd-zeile-knopf .warn-zeile-pfeil{flex:0 0 auto;margin-left:auto;color:var(--tx-muted)}
/* r363.8 JOSAN UNTEN */ .jd-zeile-knopf .jd-zeile-art{flex:0 0 auto;padding:0 var(--sp-1);border:1px solid var(--linie);border-radius:var(--r-voll);font-size:var(--t-mikro);line-height:1.4;color:var(--tx-muted);white-space:nowrap}
/* r363.8 JOSAN UNTEN */ .jd-band-zeile.jd-band-stumm .jd-zeile-knopf{border-left-color:var(--linie-stark);color:var(--tx-muted)}
/* r363.8 JOSAN UNTEN */ .jd-band-auf>.jd-band{margin-bottom:var(--sp-2)}
/* r363.8 JOSAN UNTEN */ .jd-einklappen{display:flex;align-items:center;justify-content:center;gap:var(--sp-1);width:100%;min-height:var(--tap);margin:0;padding:0 var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tx-muted);font:inherit;font-size:var(--t-klein);cursor:pointer}
/* ============================================================
   r363.8 · DIE SCHICHTKARTE WIEDER ROT (Inhaber 01.11., über Deploy :
   « Je préférais la couleur rouge d'avant. La couleur bleue est si
   monotone. »). Die frühere Farbgebung vor r363.6 (150bbc0d0, die
   Nachtblau-Umstellung) gilt wieder : HEUTE und MORGEN rot, in 2–3 Tagen
   bernstein (die Verläufe stehen unverändert in styles.js .next-card.d1 /
   .today / .d3 — kein neuer Verlauf, keine neue Farbe), weiter weg
   Nachtblau wie damals. Text hell auf Rot, lesbar ; der Goldfaden und der
   goldene Puls nur noch auf der Nachtblau-Karte. Nur Jetons.
   ============================================================ */
/* r363.8 ROT */ .maapp .next-card:not(.today,.d1,.d3){background:var(--ma-nacht)}
/* r363.8 ROT */ .maapp .next-card:is(.today,.d1,.d3){border-color:transparent;box-shadow:var(--sh-2)}
/* r363.8 ROT */ .maapp .next-card:is(.today,.d1,.d3)::before{left:var(--sp-4);right:var(--sp-4);background:var(--nacht-gold);opacity:.8}
/* r363.8 ROT */ .maapp .next-card:is(.today,.d1,.d3) :is(.next-main b,.next-psa,.next-psa.tp-zeile){color:var(--nacht-elfenbein)}
/* r363.8 ROT */ .maapp .next-card:is(.today,.d1,.d3) .next-count{border-color:color-mix(in srgb,var(--nacht-elfenbein) 45%,transparent)}
/* r363.8 ROT */ .maapp .next-card.today .next-kick::before{background:var(--nacht-elfenbein);box-shadow:0 0 0 3px color-mix(in srgb,var(--nacht-elfenbein) 25%,transparent)}
/* r363.8 ROT */ .maapp .next-card:is(.today,.d1,.d3) .tp-link{color:var(--nacht-elfenbein);border-color:var(--nacht-elfenbein)}
/* ============================================================
   r363.8 · ROT UND GOLD, PREMIUM — PLAN AUF EINEN BLICK (Inhaber 01.11.,
   über Deploy, mit seinem Bild vom 26.10. : « Il y avait le rouge, il y
   avait le jaune. C'était très beau. Mais je veux quelque chose qui est
   encore bien plus beau et bien plus premium … il doit pouvoir voir tout
   son plan d'un coup d'œil. Il ne doit pas trop scroller. »).
   ① Schichtkarte : Rot und Gold wie im Bild vom 26.10., edler : der Verlauf
     von styles.js .next-card.d1/.today an Ort und Stelle zu tiefem Bordeaux
     vertieft (kein neuer Verlauf, gleich viele Farben), Goldfaden oben,
     Kick und Uhrzeit in Gold, dazu Tiefe aus inneren
     Schatten, ein heller Glanzrand oben, Elfenbein-Typografie, die Uhrzeit
     in Creme ; die Countdown-Pille und der Route-Knopf in Gold mit
     Metall-Kante (innere Licht-/Schattenkante statt Verlauf) ; « Bereit-
     legen » wieder als dunkler Info-Kasten. Kompakt am Telefon.
   ② Wecker : wieder die goldene Kachel (der Gold-Verlauf von damals,
     styles.js .btn-ics) in der Gruppe « Erinnerungen & Anfahrt ».
   ③ « Deine Woche » (.ma-blick) : alle Tage dicht, Datum · Baustelle ·
     Zeit · Status-Punkt ; die Tageskarten darunter eingeklappt (.mc-zu,
     Kopf + offene Antwort sichtbar, « Details » klappt auf ; heute offen).
   Nur Jetons, kein neuer Verlauf, kein Hex, kein !important.
   ============================================================ */
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3){border:0;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--nacht-elfenbein) 22%,transparent),inset 0 -56px 72px -48px color-mix(in srgb,black 38%,transparent),var(--sh-3)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-kick{color:var(--ma-gold-hell);letter-spacing:.16em}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-count{padding:3px var(--sp-3);border:0;border-radius:var(--r-voll);background:var(--nacht-gold);color:var(--auf-akzent);font-weight:var(--fw-stark);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--nacht-elfenbein) 60%,transparent),inset 0 -1px 0 color-mix(in srgb,black 22%,transparent),0 6px 14px -8px color-mix(in srgb,black 60%,transparent)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-main b{color:var(--nacht-elfenbein);letter-spacing:-.01em}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-main span{color:var(--ma-gold-hell)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-psa:not(.tp-zeile){margin-top:var(--sp-3);padding:var(--sp-2) var(--sp-3);border-radius:var(--r-m);background:color-mix(in srgb,black 28%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 22%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,black 18%,transparent)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .tp-link{border:0;background:var(--nacht-gold);color:var(--auf-akzent);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--nacht-elfenbein) 60%,transparent),inset 0 -1px 0 color-mix(in srgb,black 22%,transparent)}
/* r363.8 N1 */ .maapp .next-card.d3 :is(.next-kick,.next-main span){color:var(--ma-gold-blass)} /* R68 N1 : auf dem Amber-Verlauf der d3-Karte (#9A4E17 → C.amber) hatte --ma-gold-hell nur 3,26/3,46:1 ; blasses Gold 5,09/5,41:1 */ /* 01.11 Inhaber « où est le rouge » : das Rot von damals (styles.js, C.red) ist heller — Kick und Uhrzeit in blassem Gold (6,1:1) */ .maapp .next-card:is(.today,.d1) :is(.next-kick,.next-main span){color:var(--ma-gold-blass)}
/* r363.8 PREMIUM */ .maapp .ma-erinnerungen .btn-ics{color:var(--auf-akzent)}
/* r363.8 PREMIUM */ .maapp .ma-erinnerungen .btn-ics :is(.ma-ic,.warn-zeile-pfeil,small){color:color-mix(in srgb,var(--auf-akzent) 78%,transparent)}
/* r363.8 PREMIUM */ .maapp .ma-blick{margin:0 0 var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:var(--sh-1);overflow:hidden}
/* r363.8 PREMIUM */ .maapp .ma-blick-liste{list-style:none;margin:0;padding:0}
/* r363.8 PREMIUM */ .maapp .ma-blick-tag{display:flex;align-items:center;gap:var(--sp-3);min-height:40px;padding:0 var(--sp-3);border-top:1px solid var(--linie-weich)}
/* r363.8 PREMIUM */ .maapp .ma-blick-tag:first-child{border-top:0}
/* r363.8 PREMIUM */ .maapp .ma-blick-tag.ma-blick-frei{min-height:0}
/* r363.8 PREMIUM */ .maapp .ma-blick-tag.heute{background:color-mix(in srgb,var(--akzent) 12%,var(--flaeche));box-shadow:inset 3px 0 0 var(--akzent)}
/* r363.8 PREMIUM */ .maapp .ma-blick-datum{flex:0 0 56px;display:flex;align-items:baseline;gap:var(--sp-1)}
/* r363.8 PREMIUM */ .maapp .ma-blick-datum b{font-size:var(--t-text);font-weight:var(--fw-stark);color:var(--tinte);font-variant-numeric:tabular-nums}
/* r363.8 PREMIUM */ .maapp .ma-blick-datum em{font-style:normal;font-size:var(--t-mikro);font-weight:var(--fw-text);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.06em}
/* r363.8 PREMIUM */ .maapp .ma-blick-schichten{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}
/* r363.8 PREMIUM */ .maapp .ma-blick-schicht{display:flex;align-items:center;gap:var(--sp-2);width:100%;min-height:var(--tap);margin:0;padding:0;border:0;background:none;color:var(--tinte);font:inherit;font-size:var(--t-klein);text-align:left;cursor:pointer}
/* r363.8 PREMIUM */ .maapp .ma-blick-schicht:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
/* r363.8 PREMIUM */ .maapp .ma-blick-punkt{flex:0 0 auto;width:8px;height:8px;border-radius:var(--r-voll);background:var(--st-warn)}
/* r363.8 PREMIUM */ .maapp .ma-blick-punkt.ok{background:var(--st-ok)}
/* r363.8 PREMIUM */ .maapp .ma-blick-punkt.abgelehnt{background:var(--st-gefahr)}
/* r363.8 PREMIUM */ .maapp .ma-blick-punkt.storno{background:var(--st-neutral)}
/* r363.8 PREMIUM */ .maapp .ma-blick-ort{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--fw-stark)}
/* r363.8 PREMIUM */ .maapp .ma-blick-zeit{flex:0 0 auto;color:var(--tx-muted);font-variant-numeric:tabular-nums}
/* r363.8 PREMIUM */ .maapp .ma-blick-leer{flex:1 1 auto;min-height:22px;display:flex;align-items:center;color:var(--tx-muted);font-size:var(--t-klein)}
/* r363.8 PREMIUM */ .maapp .ma-blick-tag.ma-blick-frei .ma-blick-datum b{color:var(--tx-muted);font-weight:var(--fw-text)}
/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu>:not(.mc-t,.mc-r,.bst,.ma-warn,.richtig-marke){display:none}
/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu>.bst:has(.bst-pill.gruen):not(:has(.bst-band)){display:none}
/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu{padding-top:var(--sp-3);padding-bottom:var(--sp-2)}
/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu .mc-r{margin-bottom:0}
/* r363.8 PREMIUM */ .maapp .mc-auf-knopf{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--tap);margin-left:auto;padding:0 var(--sp-2);border:0;background:none;color:var(--akzent-tx);font:inherit;font-size:var(--t-klein);font-weight:var(--fw-stark);cursor:pointer}
/* r363.8 PREMIUM */ .maapp .mc-auf-knopf:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
@media (max-width:620px){
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3){padding:var(--sp-4)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-main{margin-top:var(--sp-2)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-psa.tp-zeile{margin-top:var(--sp-2)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-top{flex-wrap:nowrap;align-items:center}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-kick{font-size:var(--fs-xxs);letter-spacing:.03em;padding-top:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-count{font-size:var(--fs-xxs);padding:2px var(--sp-2)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .tp-link{min-height:var(--tap);padding:0 var(--sp-2);font-size:var(--t-mikro)}
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-psa:not(.tp-zeile){margin-top:var(--sp-2);font-size:var(--t-mikro);line-height:var(--lh-eng);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;padding-bottom:0;border-bottom:var(--sp-2) solid transparent;box-shadow:inset 0 1px 0 color-mix(in srgb,black 18%,transparent),0 1px 0 color-mix(in srgb,var(--nacht-gold) 22%,transparent)} /* R67 A4 : zwei Zeilen ; der untere Abstand als durchsichtiger Rand, damit die dritte Zeile nicht im Innenabstand durchscheint (overflow schneidet an der Innenkante) */
/* r363.8 PREMIUM */ .maapp .next-card:is(.today,.d1,.d3) .next-psa.tp-zeile{font-size:var(--t-klein);gap:var(--sp-2)} /* DELTA b : Route-Knopf 8 px schmaler, Abstand 8 px : « Empfangsgebäude, Bahnsteig 1 » (216 px) passt in eine Zeile ; Höhe bleibt die des Knopfs (44 px) */
/* r363.8 A1 */ .maapp .jd-band-ende{padding-right:calc(48px + var(--sp-3))} /* R67 A1 : auf kurzen Seiten (Anträge, 360) liegt der J-Knopf in Ruhe rechts neben dem Etikett, nicht darauf */
/* r363.8 J-FREI */ .maapp .ma-blick-schicht{display:grid;grid-template-columns:auto minmax(0,1fr);align-content:center;column-gap:var(--sp-2);row-gap:0;padding-right:48px} /* DELTA a : rechts bleibt in jeder Zeile die Höhe des J-Knopfs (48 px) frei - der ruhende Knopf liegt bei keiner Bildschirmhöhe auf Ort oder Zeit */
/* r363.8 J-FREI */ .maapp .ma-blick-schicht .ma-blick-ort{line-height:var(--lh-eng)}
/* r363.8 J-FREI */ .maapp .ma-blick-schicht .ma-blick-zeit{grid-column:2;line-height:var(--lh-eng)} /* Zeit unter dem Ort : die Zeile bleibt 44 px hoch (Tippfläche), kein Höhenverlust */
/* ============================================================
   01.11 · WIE AM 26.10 (Inhaber, Bild vom 26.10 : « c'était très beau »). Unter der roten
   Karte wieder die Kacheln von damals : goldene Wecker-Kachel mit ⏰, eigene Push-Kachel,
   « 🌿 Freie Tage » als Kasten mit Datums-Chips ; keine Gruppenüberschrift, keine
   Strich-Icons. Die Schichtkarten bleiben wie in Prod. Nur Jetons, kein neuer Verlauf.
   ============================================================ */
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen{margin:0;border:0;border-radius:0;background:none;overflow:visible}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen .ma-er-kopf,.maapp .ma-erinnerungen .ma-ic,.maapp .ma-erinnerungen .warn-zeile-pfeil,.maapp .frei-strip .ma-ic{display:none}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen .wecker-row{display:flex;flex-direction:column;gap:var(--sp-3);margin:0 0 var(--sp-3)}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen :is(.btn-ics,.btn-notif){display:block;min-height:0;padding:var(--sp-3) var(--sp-4);border-radius:var(--r-l);font-size:var(--t-text);font-weight:var(--fw-stark);line-height:var(--lh-eng)}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen .btn-ics{color:var(--tinte);box-shadow:var(--sh-2)}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen .btn-notif{background:var(--flaeche);border:1px solid var(--linie-weich);color:var(--tinte)}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen .autochip{border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);margin:0 0 var(--sp-3)}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen .ma-er-t{display:block}
/* 01.11 WIE 26.10 */ .maapp .ma-erinnerungen .ma-er-t small{display:block;margin-top:var(--sp-1);font-size:var(--t-klein);font-weight:var(--fw-stark);color:inherit;opacity:.75}
/* 01.11 WIE 26.10 */ .maapp .frei-strip{gap:var(--sp-2);margin:0 0 var(--sp-3);padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche)}
/* 01.11 WIE 26.10 */ .maapp .frei-strip .fs-l{font-size:var(--t-text);font-weight:var(--fw-stark);color:var(--st-ok)}
/* 01.11 WIE 26.10 */ .maapp .frei-strip .fs-day{padding:var(--sp-1) var(--sp-3);border-radius:var(--r-s);background:color-mix(in srgb,var(--tinte) 4%,var(--flaeche));color:var(--tinte);font-weight:var(--fw-stark)}
/* 01.11 WIE 26.10 */ .maapp .frei-strip .fs-day+.fs-day::before{content:none}
/* ============================================================
   01.11 · DIE SCHICHTKARTE, DIE ZUM BESTÄTIGEN EINLÄDT (Inhaber : « où est la carte premium
   et raffinée qui donne envie de bestätigen »). Weiß, Goldkante, tiefer weicher Schatten,
   Uhrzeit als Goldpille ; die Antwort ist der Held der Karte : großer grüner « Bestätigen »
   (wie der grüne Knopf vom 26.10), daneben « Noch unsicher » (Bernstein) und « Ablehnen »
   (Rot) als weiche Flächen — immer sichtbar, auch eingeklappt. Uhrzeit-Änderung als eine Zeile.
   ============================================================ */
/* 01.11 KARTE */ .maapp .macontent .mcard{border:1px solid color-mix(in srgb,var(--nacht-gold) 45%,var(--linie-weich));border-radius:var(--r-l);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 6%,transparent),0 16px 32px -18px color-mix(in srgb,var(--nacht-gold) 70%,transparent)}
/* 01.11 KARTE */ .maapp .macontent .mcard .mc-time{background:var(--nacht-gold);color:var(--tinte);padding:4px var(--sp-3);border-radius:var(--r-voll);font-weight:var(--fw-stark)}
/* 01.11 KARTE */ .maapp .mcard .bst-band{display:block;margin-top:var(--sp-2);padding:0;background:none;border:0;border-radius:0;font-size:var(--t-klein);color:var(--tx-muted)}
/* 01.11 KARTE */ .maapp .mcard .bst-band>:is(b,.bst-hint,.btn-ghost){display:none}
/* 01.11 KARTE */ .maapp .mcard .bst-band .bst-diff b{color:var(--akzent-tx)}
/* 01.11 KARTE */ .maapp .macontent .mcard.mc-zu>.bst{display:block}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row{gap:var(--sp-2);padding:0;margin-top:var(--sp-3);background:none;border:0}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row>:is(.bst-pill,.bst-ok,.bst-later,.bst-nein){min-height:50px;flex-direction:row;white-space:nowrap;border:1px solid transparent;border-radius:var(--r-l);font-size:var(--t-klein);font-weight:var(--fw-stark);box-shadow:none}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row>.bst-ok{flex:1 1 100%;background:var(--st-ok);border-color:var(--st-ok);color:var(--flaeche);box-shadow:0 10px 20px -10px var(--st-ok)}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row>.bst-pill{background:var(--st-ok-fl);border-color:color-mix(in srgb,currentColor 40%,transparent)}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row>.bst-later{background:var(--st-warn-fl);color:var(--st-warn)}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row>.bst-nein{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row>:is(.bst-later,.bst-nein):hover:not(:disabled){border-color:currentColor}
/* 01.11 KARTE */ .maapp .macontent .mcard .bst-row>:is(.bst-ok,.bst-later,.bst-nein):active:not(:disabled){transform:translateY(1px)}
/* 01.11 KOMPAKT (Inhaber : « la carte est trop espacée pour rien, ça fait grossier ») */ .maapp .macontent .mcard:is(.mc-zu,.mc-auf){padding:var(--sp-3) var(--sp-3) var(--sp-3) calc(var(--sp-3) + 4px)}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .mc-t{margin-bottom:var(--sp-1)}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .mc-r{display:flex;flex-wrap:nowrap;align-items:center;gap:var(--sp-2);margin:0}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .mc-r .tagfn{flex:0 0 auto;white-space:nowrap}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .mc-r .mc-k{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .mc-auf-knopf{flex:0 0 auto;min-height:32px;margin-left:auto;padding:0 0 0 var(--sp-2)}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .bst{margin-top:var(--sp-2);padding-top:0;border-top:0}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .bst-row{margin-top:var(--sp-2)}
/* 01.11 KOMPAKT */ .maapp .macontent .mcard .bst-row>:is(.bst-pill,.bst-ok,.bst-later,.bst-nein){min-height:44px}
/* 01.11 KOMPAKT */ .maapp .mcard .bst-band{margin-top:var(--sp-1)}
/* 01.11 FARBEN (Inhaber : « j'aime le vert, jaune, or, rouge ») */ .maapp .macontent .mcard{--ma-akz:var(--nacht-gold);background:color-mix(in srgb,var(--nacht-gold) 6%,var(--flaeche))}
/* 01.11 FARBEN */ .maapp .macontent .mcard:has(.bst-pill.gruen){--ma-akz:var(--st-ok);background:color-mix(in srgb,var(--st-ok) 5%,var(--flaeche));border-color:color-mix(in srgb,var(--st-ok) 35%,var(--linie-weich))}
/* 01.11 FARBEN */ .maapp .macontent .mcard.bst-abgelehnt{--ma-akz:var(--st-gefahr);background:color-mix(in srgb,var(--st-gefahr) 5%,var(--flaeche))}
/* 01.11 FARBEN */ .maapp .macontent .mcard::before{top:0;bottom:0;width:5px;border-radius:0}
/* 01.11 FARBEN */ .maapp .mday-date{background:var(--st-gefahr);box-shadow:0 8px 16px -10px var(--st-gefahr)}
/* 01.11 FARBEN */ .maapp .mday-date b{color:var(--nacht-gold)}
/* 01.11 FARBEN */ .maapp .mday-date em{color:var(--flaeche)}
/* 01.11 FARBEN */ .maapp .mday-name{color:var(--st-gefahr);font-weight:var(--fw-stark)}
/* 01.11 HORIZONTAL (Inhaber : « les cartes sont sur la verticale, peux-tu les disposer sur l'horizontal ») :
   am Telefon liegen die Tage nebeneinander — wischen, jede Karte rastet ein, die nächste lugt rechts hervor.
   Am Bildschirm bleibt das Raster (2/3 Spalten). */
@media (max-width:899px){
/* 01.11 HORIZONTAL */ .maapp .mdays{display:flex;align-items:flex-start;gap:var(--sp-3);overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scroll-padding:0 var(--sp-1);padding:var(--sp-1) var(--sp-1) var(--sp-3);scrollbar-width:none}
/* 01.11 HORIZONTAL */ .maapp .mdays::-webkit-scrollbar{display:none}
/* 01.11 HORIZONTAL */ .maapp .mdays>.mday{flex:0 0 86%;min-width:0;margin:0;scroll-snap-align:start}
/* 01.11 HORIZONTAL */ .maapp .mdays>:not(.mday){flex:0 0 100%}
}
/* 01.11 WOCHE QUER (Inhaber : « planning sur l'horizontal : Mo Di Mi … ») : die Woche als EINE Reihe von sieben
   Kacheln — Tag, Datum, Uhrzeit ; grün bestätigt, gold offen, rot abgelehnt, heute mit Goldrahmen. Antippen springt zur Karte. */
/* 01.11 WOCHE QUER */ .maapp .ma-blick{margin:0 0 var(--sp-3);border:0;background:none;box-shadow:none;overflow:visible}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-liste{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-tag{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:2px;min-height:78px;padding:6px 2px;border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche);text-align:center}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-tag:first-child{border-top:1px solid var(--linie-weich)}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-tag.ma-blick-frei{min-height:78px;background:color-mix(in srgb,var(--tinte) 3%,var(--flaeche))}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-tag:has(.ma-blick-punkt){background:color-mix(in srgb,var(--nacht-gold) 16%,var(--flaeche));border-color:var(--nacht-gold)}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-tag:has(.ma-blick-punkt.ok){background:var(--st-ok-fl);border-color:var(--st-ok)}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-tag:has(.ma-blick-punkt.abgelehnt){background:var(--st-gefahr-fl);border-color:var(--st-gefahr)}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-tag.heute{box-shadow:0 0 0 2px var(--st-gefahr)}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-datum{flex:none;flex-direction:column-reverse;align-items:center;gap:0}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-datum em{font-size:var(--t-mikro);font-weight:var(--fw-stark);color:var(--tx-muted)}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-datum b{font-size:var(--t-text)}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-schichten{align-items:stretch}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-schicht{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:0;padding:0}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-ort,.maapp .ma-blick-punkt{display:none}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-schicht .ma-blick-zeit{font-size:10px;line-height:1.2;font-weight:var(--fw-stark);color:var(--tinte);white-space:normal;word-break:normal;overflow-wrap:normal}
/* 01.11 WOCHE QUER */ .maapp .ma-blick-leer{justify-content:center;min-height:0;font-size:var(--t-mikro);color:var(--tx-muted)}
}
/* ---- fin r363.6 · MA-Start premium ---- */
`;
