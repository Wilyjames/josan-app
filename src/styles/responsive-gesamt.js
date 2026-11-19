// ============================================================
//  27.10.2026 · R3.1.1 — DIE CSS-/RESPONSIVE-KORREKTUR DER GANZEN APP.
//
//  Auftrag des Inhabers (Proprietaire), wörtlich : « il faut d'urgence une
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
html[data-r311]{
 --fsb-3xs:var(--fs-3xs);--fsb-xxs:var(--fs-xxs);--fsb-xs:var(--fs-xs);--fsb-sm:var(--fs-sm);
 --fsb-md:var(--fs-md);--fsb-lg:var(--fs-lg);--fsb-xl:var(--fs-xl);--fsb-2xl:var(--fs-2xl);
 --fsb-3xl:var(--fs-3xl);--fsb-4xl:var(--fs-4xl);--fsb-5xl:var(--fs-5xl);
 --sideb-w:var(--side-w);--sideb-w-eng:var(--side-w-eng);--sideb-w-max:var(--side-w-max);
 --gross-faktor:1;
}
@media screen and (min-width:1600px){html[data-r311]{--gross-faktor:1.1}}
@media screen and (min-width:1920px){html[data-r311]{--gross-faktor:1.2}}
@media screen and (min-width:2400px){html[data-r311]{--gross-faktor:1.3}}
@media screen and (min-width:1600px){
 html[data-r311] body{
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
/* Die breiten Datentabellen (Stammdaten, Stundenlöhne, Wochen-Übersicht,
   System-Health) passten bei 1 920 px mit vollem Faktor nicht mehr in ihren
   Rahmen : gemessen 1 571 und 1 595 px in 1 470. Sie wachsen deshalb mit dem
   HALBEN Faktor (1,05 / 1,1 / 1,15) : lesbarer als vorher, und die Spalten
   bleiben im Rahmen. Dieselben zwei Ebenen : --fsb-* kommt von :root. */
html[data-r311]{--tabellen-faktor:1}
@media screen and (min-width:1600px){html[data-r311]{--tabellen-faktor:1.05}}
@media screen and (min-width:1920px){html[data-r311]{--tabellen-faktor:1.1}}
@media screen and (min-width:2400px){html[data-r311]{--tabellen-faktor:1.15}}
@media screen and (min-width:1600px){
 html[data-r311] :is(.table-scroll,.tbl-wrap,.matrix-scroll){
  --fs-3xs:round(calc(var(--fsb-3xs) * var(--tabellen-faktor)),1px);
  --fs-xxs:round(calc(var(--fsb-xxs) * var(--tabellen-faktor)),1px);
  --fs-xs:round(calc(var(--fsb-xs) * var(--tabellen-faktor)),1px);
  --fs-sm:round(calc(var(--fsb-sm) * var(--tabellen-faktor)),1px);
  --fs-md:round(calc(var(--fsb-md) * var(--tabellen-faktor)),1px);
  --fs-lg:round(calc(var(--fsb-lg) * var(--tabellen-faktor)),1px);
  --fs-xl:round(calc(var(--fsb-xl) * var(--tabellen-faktor)),1px);
  --fs-2xl:round(calc(var(--fsb-2xl) * var(--tabellen-faktor)),1px);
  --fs-3xl:round(calc(var(--fsb-3xl) * var(--tabellen-faktor)),1px);
  --fs-4xl:round(calc(var(--fsb-4xl) * var(--tabellen-faktor)),1px);
  --fs-5xl:round(calc(var(--fsb-5xl) * var(--tabellen-faktor)),1px);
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
   ist unter 1 020 px die ganze Breite, darüber 55 %) wird die Liste EINE
   Grid und jede Zeile ein Subgrid : Zeit, Name, Funktion, Ort und bis zu
   vier Badges teilen dieselben Spuren über alle Zeilen. Eine Grid je Zeile
   (die Falle von .ki-zeile im Kosten-Inventar) löste minmax() je Zeile
   nach ihrem Inhalt auf : gemessen sprang der Funktions-Chip bei 1 440 px
   zwischen 600, 630 und 637 px. Name und Ort haben eine Obergrenze (14 und
   11 em ; der Ort ist kurz, der Name nicht), die Badges folgen direkt hinter
   dem Ort ; der Rest der Zeile bleibt leer, statt sie auseinanderzuziehen. Darunter bleibt die
   Flex-Zeile, die am Telefon umbricht, wie bisher.
   ============================================================ */
html[data-r311] [data-anker="einsatzleiter-cockpit-accueil"]>.sec{container-type:inline-size;container-name:cockheute}
@container cockheute (min-width:520px){
 html[data-r311] .sec-b:has(>.drow){display:grid;justify-content:start;column-gap:var(--sp-3);
  grid-template-columns:max-content minmax(0,14em) max-content minmax(0,11em) repeat(4,max-content)}
 html[data-r311] .sec-b>.drow{display:grid;grid-column:1/-1;grid-template-columns:subgrid;align-items:center}
 html[data-r311] .sec-b>:not(.drow){grid-column:1/-1}
 html[data-r311] .drow>.w150{width:auto;min-width:0}
 html[data-r311] .drow>.time-pill,html[data-r311] .drow>.tagfn{justify-self:start}
 html[data-r311] .drow>.grow{min-width:0}
}
/* Die Etiketten der acht Kacheln : 10 px Versalien waren auf 2 000 px
   Fläche unlesbar. Eine Stufe höher (--fs-xs), nur im Cockpit-Kachelband. */
html[data-r311] .kpis.big .kl{font-size:var(--fs-xs)}
/* Die acht Kacheln des Cockpits brachen zwischen 1 021 und ~1 900 px als
   6 + 2 um (auto-fit, 150 px Mindestbreite) : eine verwaiste Zeile mit zwei
   Kacheln und sechs leeren Plätzen. Jetzt 4 + 4, ab 1 800 px alle acht in
   einer Reihe. Unter 1 021 px gelten die Regeln von styles.js (4, dann 2). */
@media screen and (min-width:1021px){html[data-r311] [data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media screen and (min-width:1800px){html[data-r311] [data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(8,minmax(0,1fr))}}
/* ---- fin (b) ---- */
/* ============================================================
   (c) TABELLEN UND LISTEN.

   1 · KOSTEN-INVENTAR (Kosten-Zuordnung) : die fünf Spuren brauchen 818 px
   (160 + 176 + 150 + 128 + 128 + 4 × 12 Lücke + 28 Rand). Gestapelt wurde
   aber erst unter 820 px FENSTER-Breite. Bei 1 024 px Fenster bleiben der
   Tabelle neben dem Menü 648 px : gemessen 804 > 648, und die Spalten
   « Ergebnis » und « Betrag » wurden vom overflow:hidden der Karte
   abgeschnitten, ohne Rollbalken. Die Tabelle wird ein Container und stapelt
   nach IHRER Breite, mit denselben Regeln wie die beiden Media-Queries in
   styles.js (Bank agenten-design-kosten-inventar : Kopf weg, data-lbl,
   unter 640 eine Spalte). Ab 1 600 px wachsen die festen Spuren mit der
   Schrift (Block a), damit « 36× eigene Regel » in 150 px × Faktor bleibt ;
   sie bleiben FEST, eine Spur pro Zeile gleich (keine auto-Spur).

   2 · CHIPS IM FLIESSTEXT : .kf-chip war ein Inline-Element mit 3 px
   Innenabstand oben und unten. Brach eine Chip-Reihe um (Dokumente &
   Scheine, « Nachweise, die vor einer geplanten Schicht ablaufen », 390 px),
   lagen die Zeilen übereinander : gemessen 20 bis 26 Überlappungen je
   Ansicht. inline-block gibt dem Chip seine Höhe in der Zeile zurück.
   Eine Chip-Reihe (.kf-item-g mit Chips) wird zudem eine Flex-Reihe mit
   Lücke, damit Chips nicht aneinanderkleben.
   Dasselbe für .wchip (Lohn-Monat, Lohn automatisch : « Abw. bez. 355,20 € »
   und « 4× nicht bestätigt » lagen bei 768 px übereinander, 19 Überlappungen).
   Nur wo der Chip bisher inline war : jede Regel, die ihm ein anderes display
   gibt, ist spezifischer und bleibt. :not(:where([hidden])) hat die
   Spezifität null und lässt das hidden-Attribut wirken.

   3 · LOHN (automatisch) : die letzte Spalte trug « 🔒 SIM5 — Pièce de jeu
   (exercice S010) » UND den Knopf « Lohn freigeben » in nowrap : 419 px.
   Die Tabelle wurde 1 101 px breit in 1 066 px, der Knopf stand rechts
   halb ausserhalb, und die Spalte « Mitarbeiter » fiel auf 114 px, wo Name
   und Chips in fünf Zeilen zerbrachen. Die letzte Zelle darf umbrechen
   (Sperrgrund über dem Knopf), der Name bekommt eine Mindestbreite. Die
   Erläuterung der Abzüge (« −137,00 € · Vorschuss · Vorschuss-Grund … »,
   ein .hint in einer nowrap-Zelle) machte die Spalte 436 px breit und die
   Tabelle 1 226 px in 1 066 : sie bricht jetzt in höchstens 16 em um.
   Unter 621 px ist die Tabelle eine Kartenliste (tbl-karten) : unberührt.
   ============================================================ */
html[data-r311] .ki-tabelle{container-type:inline-size;container-name:kitab}
@media screen and (min-width:1600px){
 html[data-r311] .ki-kopf,html[data-r311] .ki-zeile{grid-template-columns:minmax(calc(160px * var(--gross-faktor)),1.3fr) minmax(calc(176px * var(--gross-faktor)),1.2fr) calc(150px * var(--gross-faktor)) minmax(calc(128px * var(--gross-faktor)),.9fr) calc(128px * var(--gross-faktor))}
}
@container kitab (max-width:839px){
 html[data-r311] .ki-kopf{display:none}
 html[data-r311] .ki-zeile{grid-template-columns:1fr auto;gap:8px;padding:12px 14px}
 html[data-r311] .ki-kat,html[data-r311] .ki-wahl,html[data-r311] .ki-wahl-z,html[data-r311] .ki-status{grid-column:1/-1}
 html[data-r311] .ki-zeile>[data-lbl]:before{content:attr(data-lbl);font-size:var(--fs-xxs);font-weight:600;text-transform:uppercase;color:var(--tx-muted)}
 html[data-r311] .ki-wahl-z:before{display:block;margin-bottom:4px}
 html[data-r311] .ki-wirkt{justify-content:flex-start;gap:8px;text-align:left}
 html[data-r311] .ki-betrag{justify-content:flex-end;align-items:baseline;gap:8px}
}
@container kitab (max-width:639px){
 html[data-r311] .ki-zeile{grid-template-columns:1fr}
 html[data-r311] .ki-wirkt,html[data-r311] .ki-betrag{grid-column:1/-1;justify-content:space-between}
}
html[data-r311] .kf-chip:not(:where([hidden])),html[data-r311] .wchip:not(:where([hidden])){display:inline-block}
html[data-r311] .kf-item-g:has(>.kf-chip){display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2)}
@media (min-width:621px){
 html[data-r311] .lohn-tbl>tbody>tr>td:first-child{min-width:12em}
 html[data-r311] .lohn-tbl>tbody>tr>td:last-child{white-space:normal}
 html[data-r311] .lohn-tbl>tbody>tr>td>.hint{white-space:normal;min-width:10em;max-width:16em;margin-left:auto}
}
/* 4 · WOCHENPLAN AM TELEFON : die Tür « ＋ Früh ＋ Spät ＋ Nacht ◷ 24 h »
   jeder Baustellen-Zeile (Wortlaut 400) hatte flex:1 mit Basis 0 in einer
   umbrechenden Reihe mit sechs weiteren Knöpfen (↑ ↓ Soll Zwilling Zeile
   Baustelle). Gemessen bei 360 und 390 px : 39 px breit, sichtbar nur
   « + Früh », der Rest unter overflow:hidden. Sie nimmt jetzt eine eigene
   volle Zeile ; die anderen Knöpfe brechen darunter um wie bisher. */
@media (max-width:620px){
 html[data-r311] .wm-band-tun>.wm-schicht-tuer{flex:1 1 100%}
}
/* ---- fin (c) ---- */

/* ============================================================
   (d) DIALOGE WACHSEN MIT DER SCHRIFT.

   Ab 1 600 px wächst die Schrift (Block a), die Dialoge aber hatten feste
   Pixel-Breiten (500, 420, 760, 880, 900 px) : derselbe Text in 20 %
   größerer Schrift hätte in derselben Breite 20 % mehr Zeilen gebraucht.
   Die fünf Breiten der Maison wachsen deshalb mit demselben Faktor. Am
   Telefon und am Tablet (unter 1 600 px) ändert sich nichts.
   ============================================================ */
@media screen and (min-width:1600px){
 html[data-r311] .modal{max-width:calc(500px * var(--gross-faktor))}
 html[data-r311] .modal.schmal{max-width:calc(420px * var(--gross-faktor))}
 html[data-r311] .modal.mittel{max-width:calc(760px * var(--gross-faktor))}
 html[data-r311] .modal.modal-weit{max-width:calc(880px * var(--gross-faktor))}
 html[data-r311] .modal.gross{max-width:calc(900px * var(--gross-faktor))}
}
/* ---- fin (d) ---- */

/* ============================================================
   (d2) DIE LOI DU POUCE AUCH AM TABLET (langue §9.3 : 44 px).

   Die 44-px-Regeln der Maison hängen fast alle an max-width:620px. Ein
   Tablet (768-1 366 px) oder ein Telefon quer liegt darüber und bekam die
   Desktop-Maße : gemessen bei 768 px die Knöpfe « Warum? / Erledigen /
   Später » der Bande Josan denkt mit (32 px hoch), « Öffnen » der Lage
   (36 px), die Mülleimer- und Stift-Knöpfe (10-12 px breit), Eingabefelder
   (43 px). Ob ein Finger tippt, sagt pointer:coarse, nicht die Breite. Unter
   621 px gelten weiter die Regeln von styles.js, hier ändert sich nichts.
   ============================================================ */
@media (pointer:coarse) and (min-width:621px){
 html[data-r311] :is(.content,.macontent,.modal) :is(button,[role=button],summary,a.ca-btn){min-height:44px}
 html[data-r311] :is(.content,.macontent,.modal) :is(button,[role=button],a.ca-btn){min-width:44px}
 html[data-r311] :is(.content,.macontent,.modal) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=color]),select){min-height:44px}
 html[data-r311] :is(.content,.macontent,.modal) .linkbtn{display:inline-flex;align-items:center;justify-content:center}
 html[data-r311] :is(.content,.macontent,.modal) :is(.jd-g,.ja-chip){display:inline-flex;align-items:center}
}
/* ---- fin (d2) ---- */

/* ============================================================
   (e) MA-WELT AM TELEFON.

   « Deine Lage » : die drei Horizonte (Heute, Nächste 7 Tage, Nächste 30
   Tage) sollten EINE Liste mit Filets über die volle Breite sein, Titel
   links, Zahlen rechts (Wortlaut-Block in styles.js, .maapp .lma-h). Die
   Liste erbte aber align-items:start aus ihrer Grid-Zeit : als Flex-Spalte
   schrumpfte jede Zeile auf ihren Inhalt, gemessen 263, 275 und 357 px bei
   390 px Fenster. Die Filets endeten an drei verschiedenen Stellen, und
   « Nichts offen » stand nicht rechts. stretch stellt die Flucht her.
   Zwei Reihen mit einer Waise, gemessen bei 390 px :
   « Stunden » : der Umschalter Tag / Woche / Monat stand als 2 + 1 (die
   Hausregel der Menüs, minmax(117px,1fr), braucht 363 px für drei Felder,
   der Rahmen hat 356). Die 117 px schützen « Rückzahlungen » im Kraftstoff ;
   in der MA-Welt tragen die Umschalter mit drei Feldern kurze Wörter. Nur
   dort und nur bei genau drei Knöpfen : drei gleiche Spalten.
   « Material » : die vier Zähler (offen, bei dir, Baustellen, in Prüfung)
   standen als 3 + 1. Unter 520 px 2 × 2, darüber vier in einer Reihe.
   ============================================================ */
@media (max-width:620px){
 html[data-r311] .maapp .lma-horizonte{align-items:stretch}
 html[data-r311] .maapp .seg2.wide:has(>button:nth-child(3):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}
 html[data-r311] .maapp .ma-mat-stats:has(>:nth-child(4):last-child){grid-template-columns:repeat(4,minmax(0,1fr))}
}
@media (max-width:519px){
 html[data-r311] .maapp .ma-mat-stats:has(>:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* ---- fin (e) ---- */
`;
