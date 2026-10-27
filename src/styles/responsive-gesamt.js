// ============================================================
//  27.10.2026 · R3.1.1 — DIE CSS-/RESPONSIVE-KORREKTUR DER GANZEN APP.
//
//  Auftrag des Inhabers (Wilfrid), wörtlich : « il faut d'urgence une
//  correction css de toute l'application … que tout soit responsive, adapté
//  à tout écran, et même mobile ». Dazu zwei Screenshots bei 2000 px Breite :
//  Kosten-Inventar (Spalten nicht in der Flucht) und das Cockpit (« alles
//  winzig und verloren »).
//
//  WARUM EINE EIGENE DATEI. src/styles.js ist nur zeilenneutral zu ändern
//  (Bänke zitieren Zeilennummern). Dieser Block hängt deshalb über EINE
//  Interpolation am Ende des Templates (letzte Zeile von styles.js) : er
//  steht zuletzt in der Kaskade und gewinnt bei gleicher Spezifität, ohne
//  ein einziges !important. Dieselben Hausregeln wie in styles.js : keine
//  Backticks, keine Farbe in hex, nur Jetons (--linie, --flaeche, …), und
//  jede neue Fläche hat ihr Dunkel-Pendant über diese Jetons.
// ============================================================

export const CSS_RESPONSIVE_GESAMT = `
/* ============================================================
   (a) DIE SCHRIFT WÄCHST MIT DEM GROSSEN BILDSCHIRM.

   Gemessen am 27.10.2026 (Playwright, Rolle master, 68 Ansichten) : die
   mittlere Schriftgröße lag bei 1 920 und 2 560 px genauso bei 12-13 px wie
   bei 1 440 px, während .content von 1 160 auf 2 280 px wuchs. Die Kacheln
   des Cockpits trugen 10-px-Etiketten auf 2 000-px-Flächen.

   Die elf Stufen --fs-* stehen INLINE auf <html> (lib/ui-schrift.js,
   schriftAnwenden : der Lesestufen-Regler des Nutzers). Eine Media Query
   kann sie dort nicht überschreiben, und eine Variable, die sich selbst
   zitiert, ist ein Zyklus. Daher zwei Ebenen :
     :root   kopiert die Stufen des Reglers in --fsb-* (b = Basis) ;
     body    setzt --fs-* = Basis × Faktor, auf ganze Pixel gerundet.
   Alles unterhalb von body (App, Dialoge, Portale) erbt die neuen Werte.
   Die sechs Rollen --t-* sind auf :root an --fs-* gebunden und dort schon
   aufgelöst : sie werden auf body neu gebunden. Die Breite des Menüs
   (--side-w*) wächst mit, wie die Klausel 441 es für den Regler verlangt.

   Faktoren : ab 1 600 px × 1,1 ; ab 1 920 px × 1,2 ; ab 2 400 px × 1,3.
   Unter 1 600 px bleibt alles Pixel für Pixel wie bisher. Der Regler des
   Nutzers (80-200 %) multipliziert weiter : 140 % auf 2 560 px ergibt
   140 % × 1,3.
   ============================================================ */
:root{
 --fsb-3xs:var(--fs-3xs);--fsb-xxs:var(--fs-xxs);--fsb-xs:var(--fs-xs);--fsb-sm:var(--fs-sm);
 --fsb-md:var(--fs-md);--fsb-lg:var(--fs-lg);--fsb-xl:var(--fs-xl);--fsb-2xl:var(--fs-2xl);
 --fsb-3xl:var(--fs-3xl);--fsb-4xl:var(--fs-4xl);--fsb-5xl:var(--fs-5xl);
 --sideb-w:var(--side-w);--sideb-w-eng:var(--side-w-eng);--sideb-w-max:var(--side-w-max);
 --gross-faktor:1;
}
@media screen and (min-width:1600px){:root{--gross-faktor:1.1}}
@media screen and (min-width:1920px){:root{--gross-faktor:1.2}}
@media screen and (min-width:2400px){:root{--gross-faktor:1.3}}
@media screen and (min-width:1600px){
 body{
  --fs-3xs:round(calc(var(--fsb-3xs) * var(--gross-faktor)),1px);
  --fs-xxs:round(calc(var(--fsb-xxs) * var(--gross-faktor)),1px);
  --fs-xs:round(calc(var(--fsb-xs) * var(--gross-faktor)),1px);
  --fs-sm:round(calc(var(--fsb-sm) * var(--gross-faktor)),1px);
  --fs-md:round(calc(var(--fsb-md) * var(--gross-faktor)),1px);
  --fs-lg:round(calc(var(--fsb-lg) * var(--gross-faktor)),1px);
  --fs-xl:round(calc(var(--fsb-xl) * var(--gross-faktor)),1px);
  --fs-2xl:round(calc(var(--fsb-2xl) * var(--gross-faktor)),1px);
  --fs-3xl:round(calc(var(--fsb-3xl) * var(--gross-faktor)),1px);
  --fs-4xl:round(calc(var(--fsb-4xl) * var(--gross-faktor)),1px);
  --fs-5xl:round(calc(var(--fsb-5xl) * var(--gross-faktor)),1px);
  --side-w:round(calc(var(--sideb-w) * var(--gross-faktor)),1px);
  --side-w-eng:round(calc(var(--sideb-w-eng) * var(--gross-faktor)),1px);
  --side-w-max:round(calc(var(--sideb-w-max) * var(--gross-faktor)),1px);
  --t-display:var(--fs-3xl);--t-titel:var(--fs-2xl);--t-kopf:var(--fs-lg);
  --t-text:var(--fs-md);--t-klein:var(--fs-sm);--t-mikro:var(--fs-xxs);
 }
}
/* ---- fin (a) ---- */
/* ============================================================
   (b) COCKPIT — « HEUTE IM EINSATZ » IN DER FLUCHT, NICHT GESTRECKT.

   Screenshot des Inhabers bei 2 000 px : Name, Funktions-Chip und Ort
   links, die Badges (Sakra, vor Ort, kritisch) ganz rechts, dazwischen eine
   Lücke von mehreren hundert Pixeln. Ursache : .drow ist eine Flex-Zeile,
   in der der Ort (.grow, flex:1) die ganze Restbreite schluckt ; und weil
   jede Zeile ihre eigene Flex-Zeile ist, steht der Chip in jeder Zeile an
   einer anderen Stelle (Name 1 oder 2 Zeilen, Pille 9 oder 13 Zeichen).

   Ab 520 px Breite der SPALTE (Container-Query, nicht Fenster : die Spalte
   ist unter 1 020 px die ganze Breite, darüber 55 %) wird die Zeile eine
   Grid mit FESTEN Spuren in em : Zeit, Name, Funktion, Ort. Fest, weil jede
   Zeile ihre eigene Grid ist (dieselbe Falle wie .ki-zeile im
   Kosten-Inventar) : auto-Spuren würden wieder je Zeile springen. Die
   Badges folgen direkt hinter dem Ort, in einer eigenen Flucht ; der Rest
   der Zeile bleibt leer statt sie auseinanderzuziehen. Darunter bleibt die
   Flex-Zeile, die am Telefon umbricht, wie bisher.
   ============================================================ */
[data-anker="einsatzleiter-cockpit-accueil"]>.sec>.sec-b{container-type:inline-size;container-name:cockheute}
@container cockheute (min-width:520px){
 .drow{display:grid;grid-template-columns:8.6em minmax(0,14em) 6.4em minmax(0,15em);
  grid-auto-flow:column;grid-auto-columns:max-content;justify-content:start;column-gap:var(--sp-3);align-items:center}
 .drow>.w150{width:auto;min-width:0}
 .drow>.time-pill,.drow>.tagfn{justify-self:start}
 .drow>.grow{min-width:0}
}
/* Die Etiketten der acht Kacheln : 10 px Versalien waren auf 2 000 px
   Fläche unlesbar. Eine Stufe höher (--fs-xs), nur im Cockpit-Kachelband. */
.kpis.big .kl{font-size:var(--fs-xs)}
/* ---- fin (b) ---- */
`;
