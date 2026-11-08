// ============================================================
//  B-04 v2 (FEHLER 21 quer) · 31.10.2026 — DIE UNTERSCHRIFT IM QUERFORMAT
//  ALS VOLLBILD-ANSICHT.
//
//  Vorher (42602973b) wurde der Block « Pad + Aktionen » quer in die Seite
//  gequetscht : er brach aus der 520-px-Spalte aus, lag über dem dunklen
//  Kopf, die Knöpfe schwebten rechts, der Rest der Seite schaute darunter
//  hervor. Jetzt : auf einem niedrigen Querbildschirm (dieselbe Abfrage wie
//  das ganze Haus, max-height 500 px) wird `.dka-pad` eine eigene,
//  fixierte Ansicht über der App, über Kopf und Tab-Leiste :
//
//    ┌ Unterschrift  Dokument · Zone ……   Blatt anzeigen  Vor dem … ganz lesen ┐
//    │ ┌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌ Pad (volle Breite und Höhe) ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┐ │
//    │ ╎ ✓ unterschrieben                                       Löschen    ╎ │
//    │ └╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘ │
//    └ Abbrechen                                      Unterschrift speichern ┘
//
//  Nichts ist weg : « Blatt anzeigen » und « Vor dem Unterschreiben ganz
//  lesen » stehen als Textlinks oben rechts ; das aufgeklappte Blatt und
//  der Name des Unterzeichners beim Kunden stehen links neben dem Pad. Der
//  Lesemodus (DokumentLeser, z-index 10050) liegt weiter darüber.
//  Hochformat und Tablett : keine Regel greift, kein Pixel ändert sich
//  (einzige Regel außerhalb der Abfrage : der Dokumentname im Kopf der
//  Ansicht ist sonst unsichtbar).
//
//  Eigene Datei wie styles/tablet.js, damit styles.js zeilenneutral bleibt.
//  Nur Jetons der Feuille (Flächen, Linien, Abstände, Radien, Schrift).
// ============================================================

export const SIGNATUR_QUER_MEDIA = "(max-height:500px) and (orientation:landscape)";

export const SIGNATUR_QUER_CSS = `
/* B-04 v2 — Unterschrift quer im Vollbild (src/styles/signatur-quer.js). */
.dka-pad-dok{display:none}
@media ${SIGNATUR_QUER_MEDIA}{
html:has(.dka-pad),html:has(.dka-pad) body{overflow:hidden;overscroll-behavior:none}
.dka-pad{position:fixed;inset:0;z-index:10040;box-sizing:border-box;margin:0;gap:0;
 display:grid;grid-template-columns:0 minmax(0,1fr) auto auto;grid-template-rows:auto auto minmax(auto,1fr) auto auto;
 padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left);
 background:var(--grund);color:var(--tinte);border-radius:0;box-shadow:none;overflow:auto;overscroll-behavior:contain}
/* B-04 v3 : die linke Spalte (Blatt, Name) nimmt höchstens 40 % — und nie so viel, dass das Pad unter die
   Basis-Breite 896357c0c (430 px, K1E-15 « nichts kleiner ») fällt ; 3rem = Rand, Polster und Rahmen des Pads. */
.dka-pad:has(>.dka-pad-name),.dka-pad:has(.vu-blatt){grid-template-columns:minmax(0,min(40%,calc(100% - var(--sig-quer-min-b,430px) - 3rem))) minmax(0,1fr) auto auto}
.dka-pad::before,.dka-pad::after{content:"";grid-column:1/-1;background:var(--flaeche)}
/* die beiden Leisten-Flächen malen VOR den Knöpfen (order:-1), sonst deckt die untere sie zu */
.dka-pad::before{grid-row:1;border-bottom:1px solid var(--linie)}
.dka-pad::after{grid-row:5;order:-1;border-top:1px solid var(--linie)}
.dka-pad>.vu,.dka-pad>.vu>.vu-pad{display:contents}
.dka-pad>.vu>.vu-pad>.lbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.dka-pad>.dka-pad-dok{grid-row:1;grid-column:1/3;display:flex;align-items:baseline;gap:var(--sp-2);min-width:0;margin:0;
 padding:calc(var(--sp-1) + env(safe-area-inset-top)) var(--sp-2) var(--sp-1) var(--sp-4);align-self:center}
.dka-pad-dok>b{flex:0 0 auto;font-size:var(--fs-lg);font-weight:var(--fw-stark);color:var(--tinte)}
.dka-pad-dok>span{flex:0 1 auto;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
 font-size:var(--fs-sm);font-weight:var(--fw-text);color:var(--tx-muted)}
.dka-pad>.vu>button,.dka-pad>.dka-lesen{grid-row:1;align-self:center;box-sizing:border-box;width:auto;min-height:var(--tap);
 margin:calc(var(--sp-1) + env(safe-area-inset-top)) 0 var(--sp-1);padding:0 var(--sp-3);border:0;border-radius:var(--r-s);
 background:none;box-shadow:none;color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:var(--fw-text);
 text-decoration:underline;text-underline-offset:3px;white-space:nowrap;transform:none}
.dka-pad>.vu>button:is(:hover,:active,:focus,[aria-expanded=true]),.dka-pad>.dka-lesen:is(:hover,:active,:focus){background:none;box-shadow:none;transform:none}
.dka-pad>.vu>button{grid-column:3}
.dka-pad>.dka-lesen{grid-column:4;margin-right:var(--sp-2)}
.dka-pad>.dka-pad-name{grid-row:2/4;grid-column:1;align-self:start;min-height:0;max-height:100%;overflow:auto;
 margin:0;padding:var(--sp-3) 0 var(--sp-3) var(--sp-4);box-sizing:border-box}
.dka-pad:has(.vu-blatt)>.dka-pad-name{grid-row:2;max-height:none;min-height:auto;overflow:visible/* B-04 v3 : sonst schrumpft Reihe 2 bei Platznot auf 0 und schneidet das Namensfeld ab */}
.dka-pad>.vu>.vu-blatt{grid-row:2/4;grid-column:1;align-self:stretch;min-height:0;overflow:auto;overscroll-behavior:contain;
 margin:var(--sp-3) 0 var(--sp-3) var(--sp-4);background:var(--flaeche)}
.dka-pad:has(>.dka-pad-name)>.vu>.vu-blatt{grid-row:3}
.dka-pad>.vu>.vu-blatt>.vu-legende{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dka-pad>.vu>.vu-pad>.signatur-wrap{grid-row:2/4;grid-column:2/-1;display:flex;flex-direction:column;min-width:0;min-height:0;
 box-sizing:border-box;margin:var(--sp-3) var(--sp-4)}
/* B-04 v3 : nie niedriger als hochkant auf einem niedrigen Schirm (Basis 896357c0c) ; drückt ein langer Fehler
   mit Name-Kasten mehr, wächst die Pad-Reihe (minmax(auto,1fr)) und overflow:auto der Ansicht greift — der
   Rückfall « scrollen » aus K1E-15 ; nichts legt sich über « Löschen ». */
.dka-pad .signatur-pad{flex:1 1 0;min-height:min(var(--sig-h,150px),max(72px,26dvh));height:auto}
/* B-04 v3 : ein Element über zwei Reihen mit 1fr bekommt keine automatische Mindesthöhe — darum eine ausdrückliche :
   die Pad-Mindesthöhe + Fußzeile (Löschen, 44 px) + Polster 2 × 6 px + Rahmen 2 × 1,5 px. So wächst die Reihe mit. */
.dka-pad>.vu>.vu-pad>.signatur-wrap{min-height:calc(min(var(--sig-h,150px),max(72px,26dvh)) + var(--tap) + var(--sp-3) + 3px)}
/* B-04 v3 : Toasts über der Ansicht (sie lag bei 10040 über .toasts 100), oben, damit sie die Fußleiste nicht decken. */
html:has(.dka-pad) .toasts{z-index:10045;top:calc(var(--sp-7) + env(safe-area-inset-top));bottom:auto}
.dka-pad>[role=alert]{grid-row:4;grid-column:1/-1;margin:0 var(--sp-4) var(--sp-2)}
.dka-pad>.dka-pad-akt{grid-row:5;grid-column:1/-1;display:flex;flex-direction:row-reverse;flex-wrap:nowrap;
 justify-content:space-between;align-items:center;gap:var(--sp-3);margin:0;
 padding:var(--sp-2) var(--sp-4) calc(var(--sp-2) + env(safe-area-inset-bottom))}
.dka-pad>.dka-pad-akt>button{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;
 width:auto;min-width:11rem;height:var(--tap);min-height:var(--tap);margin:0;padding:0 var(--sp-5);
 border-radius:var(--r-s);font-size:var(--fs-md);line-height:1;white-space:nowrap}
}
`;
