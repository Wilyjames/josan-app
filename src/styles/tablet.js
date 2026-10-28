// ============================================================
//  R35 · 3.5 · 27.10.2026 — TABLETT AUF DER BAUSTELLE.
//
//  Zwei Dinge, und nur auf Tablet-Breite (768–1180 px) :
//    ① Touch-Ziele ≥ 44 px (var(--tap)) für Knöpfe, Häkchen und Auswahlen
//       in Checkliste, Kontrolle, Durchführung, MA-Plan und Glocke.
//    ② die Satz-Matrix (table.loehne : Stundenlöhne, Lohn → Konditionen)
//       scrollt waagrecht in ihrem Kasten, mit fixiertem Kopf und fixierter
//       erster Spalte ; sie läuft nie aus dem Schirm.
//
//  Nach 3.2 : KEINE Schrift- und keine globale Größenänderung. Jede Regel
//  steht in der einen Media-Query unten und ist an einen der fünf Schirme
//  bzw. an die Matrix gebunden — am Desktop ändert sich kein Pixel (Beleg :
//  Vorher/Nachher bei 1920 und 1366 px, Pixel-Diff 0).
//
//  Eigene Datei, damit styles.js zeilenneutral bleibt : styles.js hängt
//  TABLET_CSS an das Ende seines css an.
// ============================================================

// `screen` : ein Ausdruck vom Tablet behält das Druckbild (@media print in styles.js).
export const TABLET_MEDIA = "screen and (min-width:768px) and (max-width:1180px)";

// Die fünf Schirme. Durchführung : die Volet-Leiste und ihre Geschwister
// (Board mit Präsenz-Kontrolle, Zeiterfassung) — `.kf-lt` allein wäre jede
// Kachel-Seite der App.
export const TABLET_SCHIRME = Object.freeze({
  checkliste: [".ckl", ".phc-anr"],
  kontrolle: [".kvb"],
  durchfuehrung: ["[data-anker=df-volet]", "[data-anker=df-volet] ~ *"],
  maPlan: [".maapp"],
  glocke: [".nbell-wrap"],
});

const ZIELE = "button,select,textarea,"
  + "input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]),"
  + "[role=button],[role=tab],[role=option],[role=radio],[role=checkbox],[role=switch],a.linkbtn,a.btn-wa,"
  // EXT-11 · 28.10.2026 (Koordinator, FRAGE 2) : les trois liens du Profil (Facebook,
  // Instagram, TikTok) mesuraient 39 px — un `a` sans .linkbtn ni .btn-wa passait à côté.
  + "a.soc";

const schirme = Object.values(TABLET_SCHIRME).flat().join(",");

export const TABLET_CSS = `
/* R35 3.5 — Tablett (src/styles/tablet.js) : nur 768 bis 1180 px. */
@media ${TABLET_MEDIA}{
:is(${schirme}) :is(${ZIELE}){min-height:var(--tap);min-width:var(--tap)}
:is(${schirme}) :is(a.linkbtn,button.linkbtn){display:inline-flex;align-items:center}
:is(${schirme}) label:has(> input[type=checkbox],> input[type=radio]){display:inline-flex;align-items:center;min-height:var(--tap);min-width:var(--tap)}
:is(${schirme}) :is(input[type=checkbox],input[type=radio]):not(label > *){width:var(--tap);height:var(--tap);margin:0}
.nbell-wrap > .nbell{width:var(--tap);height:var(--tap)}
:is(.table-scroll,.tbl-wrap):has(> table.loehne){max-width:100%;overflow:auto;max-height:min(64vh,600px);overscroll-behavior:auto} /* EXT-22 : auto statt contain, die Seite scrollt am Ende der Matrix weiter (Stammdaten bei 768) */
table.loehne{border-collapse:separate;border-spacing:0}
table.loehne thead th{position:sticky;top:0;z-index:3}
table.loehne tr > :first-child{position:sticky;left:0;z-index:2}
table.loehne :is(tbody,tfoot) tr > :first-child{background:var(--card)}
table.loehne thead tr > :first-child{z-index:4}
}
`;
