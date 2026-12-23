// ============================================================
//  r363.6 · 31.10.2026 — K1-PLAN-SCHIRM-2 : DER WOCHENPLAN AM TELEFON.
//
//  Auftrag des Inhabers, 31.10. ~08:37Z (Bildschirmfoto Prod, Telefon) :
//  « tu dois t'arranger à ce que le planificateur puisse utiliser son
//  téléphone et planifier confortablement sur son téléphone ».
//
//  Nur Darstellung und Bedienung : keine Plan-Logik, kein Speichern, keine
//  Rechte, keine Daten. Alles bleibt erreichbar, nichts wird entfernt.
//  Alle Regeln hängen am Wurzelelement des Wochenplans (.wm) bzw. am Kopf
//  der Seite, die ihn zeigt (.main:has(.wm)>.mainbar) ; keine globalen
//  Selektoren.
//
//  Am Telefon (≤ 620 px) :
//   ① EIN TAG IM FOKUS (Ansicht « Tag », Standard) : die Tag-Leiste klebt
//     oben, ein Tipp wählt den Tag, jede Baustelle bleibt EINE Zeile und
//     zeigt darunter die Schichten dieses Tages untereinander, in voller
//     Breite. Kein Quer-Wischen in einer senkrecht rollenden Seite mehr.
//     Die Reihenfolge der Baustellen ist an jedem Tag dieselbe : die Zeile
//     bleibt ihre Zeile. Die Ansicht « Woche » (die sieben Tage
//     nebeneinander, wie vorher) bleibt wählbar und wird auf dem Gerät
//     gemerkt (WOCHENPLAN_ANSICHT_KEY).
//   ② DIE WERKZEUGLEISTE DER BAUSTELLE : sichtbar sind « ＋ Schicht » und
//     « ⋯ ». Alles andere (Früh, Spät, Nacht, rund um die Uhr, Zeile hoch
//     und runter, Soll, Zwilling, Zeile löschen, Baustelle löschen) liegt
//     im Blatt, das von unten kommt ; Löschen steht dort abgesetzt und fragt
//     wie bisher nach (delB → frage).
//   ③ DIE KARTE ZEIGT ALLE PERSONEN GANZ : keine feste Höhe, keine halbe
//     Zeile ; Namen brechen um statt abgeschnitten zu werden.
//   ④ DAUMENZIELE ≥ 44 × 44 px (Kopieren, Zwilling, Löschen, Tag planen).
//   ⑤ DER KOPF IN EINER ZEILE : Menü, Titel, Glocke, Suche, Abmelden.
//   ⑥ DIE ANSICHT « WOCHE » AM TELEFON (31.10., Auflage von K4-PRÜFER-55,
//     #43 6542449998) : dort stehen die sieben Tage nebeneinander, eine
//     Spalte je Bildschirm — und die Uhrzeit war abgeschnitten
//     (« 05:00-1… », 89 px Text in 84 px bei 390, 89 in 89 bei 430).
//     Die Kopfzeile bekommt 4 px Abstand statt 6 : damit steht sie in EINER
//     Zeile, die Uhrzeit ganz, die drei Gesten ⧉ ⟳ × unverändert
//     44 × 44 px. Reicht es einmal doch nicht, bricht sie um und die Karte
//     wächst mit. Nichts wird kleiner, nichts verschwindet (R3).
//
//  Bank : scripts/r363/wochenplan-schirm-bank.mjs (390, 430, 1440 ; T12/T13
//  messen die Ansicht « Woche » am Telefon).
// ============================================================
// r363.6 · FEHLER 123 (Digue wortlaut-444) : nur Jetons der Maison (var(--…)) — keine Farbe aus C mehr, also kein Import.

const T = '.wm-scroll[data-ansicht="tag"]';
const WO = '.wm-scroll[data-ansicht="woche"]';

export const WOCHENPLAN_CSS = `
/* ---- r363.6 · Wochenplan am Telefon ---- */
/* Am Rechner gibt es weder Blatt noch Umschalter : die Leiste steht wie bisher. */
.wm .wm-ansicht,.wm .wm-mehr,.wm .wm-blatt-titel,.wm .wm-blatt-zu,.wm .wm-blatt-schleier{display:none}

@media screen and (max-width:620px){
 /* ⑤ der Kopf in einer Zeile ; die Wochenwahl darunter, über die ganze Breite */
 .main:has(.wm)>.mainbar{flex-wrap:wrap;row-gap:8px}
 .main:has(.wm)>.mainbar>.burger{order:0}
 .main:has(.wm)>.mainbar>.mainbar-t{order:1;flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .main:has(.wm)>.mainbar>.mainbar-tools{order:2;margin-left:0}
 .main:has(.wm)>.mainbar>.wp{order:3;flex:1 0 100%}

 /* ⑥ der Plan zuerst : Werkzeuge der Woche geordnet, die Falten (Plan senden,
    Josan denkt mit, Qualität …) unter dem Plan — alle bleiben, nur weiter unten */
 [data-anker="plan"]:has(>.wm){display:flex;flex-direction:column}
 [data-anker="plan"]:has(>.wm)>.dispo-falte,[data-anker="plan"]:has(>.wm)>.dispo-falten{order:1;margin-top:var(--sp-3,12px)}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar{display:flex;flex-wrap:wrap;align-items:stretch;gap:var(--sp-2,8px);margin-bottom:var(--sp-3,12px)}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>button{flex:1 1 auto;justify-content:center;min-height:var(--tap,44px);margin:0}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.btn-dark{flex-basis:100%}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.conf-pill{flex:1 1 100%;justify-content:center;text-align:center;margin:0}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek{flex:1 1 100%;display:flex;flex-wrap:nowrap;gap:var(--sp-2,8px);margin:0;width:auto}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek>:where(.datum-feld,.btn-ghost){margin:0}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek>:where(.datum-feld):first-child{flex:1 1 auto;min-width:0;width:auto}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek>button{flex:0 0 auto;min-height:var(--tap,44px);justify-content:center}

 /* ⑦ der Kopf des Plans : Dichte und Ansicht in EINER Zeile, die Lücken bündig */
 .wm .wm-head{gap:var(--sp-2,8px);margin-bottom:var(--sp-2,8px)}
 .wm .wm-head>.wm-kw{flex:0 0 auto}
 .wm .wm-head>.wm-range{flex:1 1 200px;min-width:0;font-size:var(--fs-xs);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .wm .wm-head>.wm-dichte .pa2-chip{padding:0 10px}
 .wm .wm-head>.wm-luecken-leiste{margin-left:0;flex:1 1 100%;display:flex;flex-wrap:nowrap}
 .wm .wm-head>.wm-luecken-leiste>.wm-luecken-zahl{flex:1 1 auto;min-width:0}
 .wm .wm-head>.wm-luecken-leiste>.wm-luecken-sprung{flex:0 0 auto}
 .wm .wm-head>.wm-navi{flex:1 1 100%;display:flex;gap:var(--sp-2,8px)}
 .wm .wm-head>.wm-navi>*{flex:1 1 0;min-width:0}
 .wm .wm-head>.wm-navi>.wm-inhalt>summary{width:100%;justify-content:center}
 .wm .wm-head>.wm-navi>.wm-navi-knopf{justify-content:center;text-align:center}

 /* der Umschalter Tag | Woche */
 .wm .wm-ansicht{display:inline-flex;gap:4px;padding:2px;border-radius:999px;background:var(--linie-weich);border:1px solid var(--linie);margin-left:auto}
 .wm .wm-ansicht .pa2-chip{min-height:var(--tap,44px);min-width:52px;padding:0 12px;justify-content:center}

 /* ① die Tag-Leiste : der gewählte Tag ist voll, heute bleibt golden umrandet */
 .wm .wm-tage-leiste .wm-tag-knopf{min-height:var(--tap,44px)}
 .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus{background:var(--tinte);border-color:var(--tinte);color:var(--flaeche);box-shadow:0 4px 12px color-mix(in srgb,var(--schleier) 44%,transparent)}
 .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus b,.wm .wm-tage-leiste .wm-tag-knopf.wm-fokus span,.wm .wm-tage-leiste .wm-tag-knopf.wm-fokus i{color:var(--flaeche)}
 .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus.today{box-shadow:0 0 0 2px var(--akzent),0 4px 12px color-mix(in srgb,var(--schleier) 44%,transparent)}

 /* ① ein Tag im Fokus : kein Quer-Rollen, die Schichten untereinander */
 /* kein Quer-Rollen ; nur wenn der Kasten offen ist (maxH am Element), rollt
    der Plan in seiner Höhe — ohne !important, die Höhe bleibt die der App */
 .wm ${T}{overflow-x:hidden;overflow-y:auto;scroll-snap-type:none}
 .wm ${T} .wm-grid.wm-zeilen.wm-linien{width:auto;min-width:0}
 .wm ${T} .wm-kopfzeile{display:none}
 .wm ${T} .wm-linie{overflow:hidden}
 .wm ${T} .wm-band{position:static;width:auto;border-radius:0}
 .wm ${T} .wm-woche{display:block;padding:var(--sp-2,8px) var(--sp-3,12px) var(--sp-3,12px)}
 .wm ${T} .wm-fach{display:none}
 .wm ${T} .wm-fach.wm-fokus{display:flex;flex-direction:column;gap:var(--sp-2,8px)}
 .wm ${T} .wm-linie:not(.wm-linie-neu) .wm-zelle{height:auto;min-height:0;max-height:none;overflow:visible}
 .wm ${T} .wm-linie:not(.wm-linie-neu) .wm-card{height:auto;min-height:0;max-height:none}
 .wm ${T} .wm-linie:not(.wm-linie-neu) .wm-crew{flex:0 0 auto;overflow:visible;max-height:none}
 .wm ${T} .wm-linie:not(.wm-linie-neu) .wm-mat{overflow:visible}
 .wm ${T} .wm-linie-neu .wm-zelle{display:none}
 .wm ${T} .wm-linie-neu .wm-zelle.wm-fokus{display:flex}
 .wm ${T} .wm-linie-neu .wm-woche{padding-top:0}
 .wm ${T} .wm-linie-neu .wm-slot{width:100%;height:auto;min-height:var(--tap,44px);flex-direction:row;gap:var(--sp-2,8px)}

 /* ③ die Karte : alle Personen ganz, Namen brechen um */
 .wm ${T} .wm-card{padding:var(--sp-3,12px) var(--sp-3,12px) var(--sp-2,8px) var(--sp-4,16px)}
 .wm ${T} .wm-k1{display:flex;align-items:center;gap:4px;min-height:var(--tap,44px);padding:0}
 .wm ${T} .wm-k1 .wm-spur{align-self:center;width:22px;height:22px;font-size:var(--fs-xxs)}
 .wm ${T} .wm-k1 .wm-zeit{font-size:var(--fs-md);font-weight:800;letter-spacing:-.01em;margin-right:2px;padding-left:2px}
 .wm ${T} .wm-k1 .wm-dup:not(.wm-ztag){margin-left:auto}
 .wm ${T} .wm-crew{gap:6px;margin:var(--sp-1,4px) 0 var(--sp-1,4px);padding-bottom:var(--sp-1,4px)}
 .wm ${T} .wm-crow{align-items:baseline;gap:10px;min-height:24px}
 .wm ${T} .wm-crow .wm-fn{flex:0 0 64px;font-size:var(--fs-xxs);overflow:hidden;text-overflow:ellipsis}
 .wm ${T} .wm-crow b{flex:1 1 auto;min-width:0;font-size:var(--fs-md);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word;line-height:1.3}/* HOTFIX 17.11.2026 · ici le nom peut revenir à la ligne : dans une colonne minmax(0,1fr) sans plancher, un voisin large (la marque « nicht gesendet ») le cassait lettre par lettre. La colonne du nom reçoit un plancher, et la marque reste sous le nom. Banc : src/__tests__/hotfix-1117-wochenplan-name-neben-nicht-gesendet.test.js */.wm ${T} .wm-crow{grid-template-columns:minmax(18px,max-content) minmax(min(12ch,60%),1fr) auto}.wm ${T} .wm-crow:has(>[data-nicht-gesendet]){grid-template-columns:minmax(18px,max-content) minmax(min(12ch,60%),1fr) auto auto}.wm ${T} .wm-crow>[data-nicht-gesendet]{margin:0;padding:0 3px;font-size:var(--fs-sm)}
 .wm ${T} .wm-mat{gap:6px 12px;font-size:var(--fs-xs)}
 .wm ${T} .wm-leer{min-height:56px;border-radius:12px}
 .wm ${T} .wm-leer .wm-tag-plus{width:100%;min-height:var(--tap,44px);opacity:1}

 /* ④ Daumenziele : Kopieren, Zwilling, Löschen auf jeder Karte */
 .wm .wm-linien .wm-k1 .wm-dup,.wm .wm-linien .wm-k1 .wm-del{display:inline-flex;align-items:center;justify-content:center;min-width:var(--tap,44px);min-height:var(--tap,44px);opacity:1;border-radius:12px;margin:0}
 .wm .wm-linien .wm-leer .wm-tag-plus{min-width:var(--tap,44px);min-height:var(--tap,44px)}
 .wm ${T} .wm-card{padding-top:var(--sp-1,4px)}
 .wm ${T} .wm-k1 .wm-dup,.wm ${T} .wm-k1 .wm-del{font-size:var(--fs-xl);color:var(--tx-muted);transition:background .12s,color .12s}
 .wm ${T} .wm-k1 .wm-dup:active,.wm ${T} .wm-k1 .wm-del:active{background:var(--linie-weich)}
 .wm ${T} .wm-k1 .wm-del.kaskade{color:var(--st-warn)}
 /* der leere Tag sagt, was der Tipp tut (Text aus seinem title) */
 .wm ${T} .wm-leer{flex-direction:row;align-items:center;justify-content:center;gap:var(--sp-2,8px)}
 .wm ${T} .wm-leer .wm-tag-plus{display:inline-flex;align-items:center;justify-content:center;gap:6px;color:var(--tx-muted);font-weight:600}
 .wm ${T} .wm-leer .wm-tag-plus:after{content:attr(title);font-size:var(--fs-sm)}
 .wm ${T} .wm-leer:has(.wm-luecke-t) .wm-tag-plus{width:auto;flex:1 1 auto}

 /* ⑥ die Ansicht « Woche » : die Uhrzeit bleibt ganz.
    Die Spalte ist einen Bildschirm breit, in der Kopfzeile der Karte stehen
    aber Kürzel, Uhrzeit, Statuspunkt, Lücken-Zahl UND die drei Daumenziele
    ⧉ ⟳ × (je 44 px) : das sind 267 px, mit 6 px Abstand 303 in 300 px
    Innenbreite — drei Pixel zu viel, und die Uhrzeit kürzte.
    Mit 4 px Abstand sind es 291 : die Kopfzeile bleibt EINE Zeile, die
    Uhrzeit steht ganz, kein Ziel wird kleiner. Nur der Zwischenraum wird
    enger. Dazu zwei Sicherungen, falls es einmal doch nicht reicht
    (schmaleres Gerät, ein Zeichen mehr) : die Zeile darf umbrechen
    (flex-wrap) und die Uhrzeit behält dabei ihre volle Breite
    (min-width:max-content statt ellipsis). */
 .wm ${WO} .wm-linien .wm-k1{gap:4px;flex-wrap:wrap;row-gap:var(--sp-1,4px)}
 .wm ${WO} .wm-linien .wm-k1 .wm-zeit{min-width:max-content;overflow:visible;text-overflow:clip}
 /* Damit die zweite Zeile nichts verdrängt : die Karte gibt ihre feste Höhe
    (height:100%) auf und streckt sich nur noch über die Zelle (align-items:
    stretch). Die Mindesthöhe (min-height:var(--wm-karte-h)) bleibt
    unangetastet : reicht der Platz, steht alles auf den Pixel wie bisher ;
    braucht die Karte mehr — eine umgebrochene Kopfzeile, eine vierte
    Person —, wächst die Zelle mit, statt den Namen oder den Fuß
    abzuschneiden. Dazu gehört, dass die Mannschaft nicht mehr
    gestaucht wird (flex:1 → flex:0 0 auto) : das ist genau ③ aus Phase 1
    (« die Karte zeigt alle Personen ganz »), hier für die Ansicht « Woche ».
    Nichts wird kleiner (R3). */
 .wm ${WO} .wm-linien .wm-linie:not(.wm-linie-neu) .wm-zelle{height:auto;max-height:none;overflow:visible}
 .wm ${WO} .wm-linien .wm-linie:not(.wm-linie-neu) .wm-card{height:auto;max-height:none}
 .wm ${WO} .wm-linien .wm-linie:not(.wm-linie-neu) .wm-crew{flex:0 0 auto;max-height:none;overflow:visible}

 /* ② die Werkzeugleiste : « ＋ Schicht » und « ⋯ », der Rest im Blatt */
 .wm .wm-band-tun:not(.wm-blatt-offen){display:flex;flex-wrap:nowrap;gap:var(--sp-2,8px);width:100%}
 .wm .wm-band-tun:not(.wm-blatt-offen)>.wm-zl-plus{display:none}
 .wm .wm-band-tun:not(.wm-blatt-offen) .wm-schicht-tuer{display:flex;flex:1 1 auto;border:0;background:none;box-shadow:none;padding:0}
 .wm .wm-band-tun:not(.wm-blatt-offen) .wm-schicht-tuer>button:not(.wm-tuer-kopf){display:none}
 .wm .wm-band-tun .wm-schicht-tuer>.wm-tuer-kopf{display:inline-flex;align-items:center;justify-content:center;flex:1 1 auto;min-height:var(--tap,44px);border-radius:12px;border:0;background:var(--tinte);color:var(--flaeche);font-weight:700;font-size:var(--fs-md)}
 .wm .wm-band-tun .wm-mehr{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:var(--tap,44px);height:var(--tap,44px);border-radius:12px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-xl);font-weight:800;line-height:1;cursor:pointer}
 .wm .wm-band-tun:not(.wm-blatt-offen)>.wm-band-tag{flex:0 0 auto;align-self:center}

 /* das Blatt von unten */
 .wm .wm-band:has(.wm-blatt-offen){z-index:1000}
 .wm .wm-blatt-schleier{display:block;position:fixed;inset:0;z-index:1000;background:color-mix(in srgb,var(--schleier) 84%,transparent);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
 .wm .wm-band-tun.wm-blatt-offen{position:fixed;left:0;right:0;bottom:0;z-index:1001;margin:0;width:auto;max-height:82vh;overflow-y:auto;overscroll-behavior:contain;
  display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2,8px);padding:var(--sp-4,16px) var(--sp-4,16px) calc(var(--sp-4,16px) + env(safe-area-inset-bottom));
  background:var(--flaeche);border-radius:20px 20px 0 0;box-shadow:0 -12px 40px color-mix(in srgb,var(--schleier) 48%,transparent)}
 .wm .wm-blatt-offen>.wm-blatt-titel{display:block;grid-column:1/-1;font-size:var(--fs-lg);font-weight:800;color:var(--tinte);padding:4px 2px 8px;border-bottom:1px solid var(--linie-weich);margin-bottom:4px;overflow-wrap:break-word;min-width:0}
 .wm .wm-blatt-offen>.wm-blatt-titel:before{content:"";display:block;width:40px;height:4px;border-radius:2px;background:var(--linie);margin:-6px auto 12px}
 .wm .wm-blatt-offen .wm-schicht-tuer{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:var(--sp-2,8px);border:0;background:none;box-shadow:none;padding:0}
 .wm .wm-blatt-offen .wm-schicht-tuer>.wm-tuer-kopf{grid-column:1/-1}
 .wm .wm-blatt-offen .wm-schicht-tuer>button{min-height:var(--tap,44px);border:1px solid var(--linie);border-radius:12px;background:var(--grund);color:var(--tinte);font-weight:700}
 .wm .wm-blatt-offen .wm-schicht-tuer>button .wm-kurz{display:inline}
 .wm .wm-blatt-offen .wm-schicht-tuer>button .wm-lang{display:none}
 .wm .wm-blatt-offen>.wm-zl-plus{display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:var(--tap,44px);border-radius:12px;margin:0;font-size:var(--fs-md)}
 .wm .wm-blatt-offen>.wm-zl-plus.wm-zl-loeschen{color:var(--st-gefahr);border-color:var(--st-gefahr-fl);background:var(--flaeche)}
 .wm .wm-blatt-offen>.wm-zl-plus[data-anker="wochenplan.zeile-loeschen"]{margin-top:var(--sp-2,8px)}
 .wm .wm-blatt-offen>.wm-zl-plus[data-anker="wochenplan.zeile-loeschen"]~.wm-zl-plus[data-anker="wochenplan.baustelle-loeschen"]{margin-top:var(--sp-2,8px)}
 .wm .wm-blatt-offen>.wm-band-tag{grid-column:1/-1;justify-self:start}
 .wm .wm-blatt-offen>.wm-blatt-zu{display:inline-flex;align-items:center;justify-content:center;grid-column:1/-1;min-height:var(--tap,44px);border-radius:12px;border:0;background:var(--linie-weich);color:var(--tinte);font:inherit;font-weight:700;font-size:var(--fs-md);cursor:pointer;margin-top:var(--sp-1,4px)}
 .wm .wm-blatt-offen>.wm-mehr{display:none}
 /* Zeile hoch / runter : im Blatt mit ihrem Wort (aus aria-label) */
 .wm .wm-blatt-offen>.wm-zl-plus[aria-label]:after{content:attr(aria-label);margin-left:6px;font-weight:600}
 .wm .wm-blatt-offen>.wm-zl-plus:disabled{opacity:.45}
 [data-theme=dark] .wm .wm-band-tun.wm-blatt-offen{background:var(--flaeche-tief)}
 [data-theme=dark] .wm .wm-blatt-offen>.wm-blatt-titel{color:var(--tinte);border-bottom-color:var(--linie)}
 [data-theme=dark] .wm .wm-blatt-offen .wm-schicht-tuer>button,[data-theme=dark] .wm .wm-band-tun .wm-mehr{background:var(--grund);border-color:var(--linie);color:var(--tinte)}
 [data-theme=dark] .wm .wm-blatt-offen>.wm-blatt-zu{background:var(--linie);color:var(--tinte)}
 /* r363.6 · FEHLER 123 : die zwei dunklen Knöpfe (Tag im Fokus, « ＋ Schicht ») bleiben im Dunkelmodus dunkel — mit Jetons statt C.ink */
 [data-theme=dark] .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus,[data-theme=dark] .wm .wm-band-tun .wm-schicht-tuer>.wm-tuer-kopf{background:var(--flaeche-hoch);border-color:var(--linie-stark);color:var(--tinte)}
 [data-theme=dark] .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus :is(b,span,i){color:var(--tinte)} [data-theme=dark] .wm .wm-tage-leiste .wm-tag-knopf:not(.wm-fokus) .wm-tag-zahl{color:var(--tx-muted)}   /* M9 04.12 (V-C2-5, équipe C de M10) : le compteur du jour gardait le C.slate du clair (2,4–2,8:1 sur le nuit) ; jeton muted du thème */
}

/* ---- r363.6 · Wochenplan am Rechner : ruhig und hochwertig ----
   Gold/Navy der Maison, die Token der App (--linie, --flaeche, --sh-*, --r-*),
   keine neue Farbwelt. Nur Darstellung. */
 [data-theme=dark] .wm-linie .wm-band .wm-zl-meta{color:var(--tinte)}
@media screen and (min-width:621px){
 /* die Werkzeuge der Woche : eine ruhige Reihe, Bestätigt und neue Woche rechtsbündig */
 [data-anker="plan"]:has(>.wm)>.plan-toolbar{align-items:center;row-gap:var(--sp-2,8px)}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.conf-pill{margin-left:auto}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek{margin-left:auto}

 /* der Kopf des Plans : die Woche groß, der Zeitraum leise */
 .wm .wm-head>.wm-kw{font-size:var(--fs-xl);font-weight:800;letter-spacing:-.02em;color:var(--tinte)}
 .wm .wm-head>.wm-range{color:var(--tx-muted);font-weight:500}

 /* die Tage : Ziffer und Wochentag auf einer Linie, heute in Gold */
 .wm .wm-linien .wm-kopf{padding-bottom:var(--sp-2,8px)}
 .wm .wm-linien .wm-kopf.we .wm-n{color:var(--tx-muted)}

 /* die Baustelle : eine Karte mit klarer Kopfzeile */
 .wm .wm-linien .wm-linie{border:1px solid var(--linie-weich);border-radius:var(--r-m,14px);box-shadow:var(--sh-1);transition:box-shadow var(--tr),border-color var(--tr)}
 .wm .wm-linien .wm-linie:not(.wm-linie-neu):hover{box-shadow:var(--sh-2);border-color:var(--linie)}
 .wm .wm-linien .wm-band{align-items:center;padding:var(--sp-3,12px) var(--sp-4,16px);gap:var(--sp-2,8px) var(--sp-3,12px);border-bottom:1px solid var(--linie-weich)}
 .wm .wm-linien .wm-band .wm-zl{align-items:baseline;gap:var(--sp-2,8px)}
 .wm .wm-linien .wm-band .wm-zl-name{font-size:var(--fs-md);font-weight:800;letter-spacing:-.01em;color:var(--tinte)}
 /* der goldene Strich vor dem Namen, wie vor dem Titel der Seite */
 .wm .wm-linien .wm-linie:not(.wm-linie-neu) .wm-band .wm-zl{position:relative;padding-left:12px}
 .wm .wm-linien .wm-linie:not(.wm-linie-neu) .wm-band .wm-zl:before{content:"";position:absolute;left:0;top:50%;width:3px;height:16px;margin-top:-8px;border-radius:2px;background:var(--akzent)}
 .wm .wm-linien .wm-band .wm-zl-meta{color:var(--tx-muted);font-variant-numeric:tabular-nums}
 .wm .wm-linien .wm-band .wm-span{margin:0;align-self:center}

 /* die Werkzeugleiste : Schicht-Tür als feines Segment, der Rest als leise Knöpfe,
    Löschen bleibt grau und wird erst unter dem Zeiger rot */
 .wm .wm-linien .wm-band-tun{gap:4px}
 .wm .wm-linien .wm-schicht-tuer{border:1px solid var(--linie);border-radius:var(--r-s,10px);background:var(--flaeche);box-shadow:var(--sh-1);margin-right:var(--sp-2,8px)}
 .wm .wm-linien .wm-schicht-tuer>button{min-height:32px;padding:0 var(--sp-3,12px);border:0;border-left:1px solid var(--linie-weich);background:none;font-size:var(--fs-xs);transition:background var(--tr-fix,120ms),color var(--tr-fix,120ms)}
 .wm .wm-linien .wm-schicht-tuer>button:first-child{border-left:0}
 .wm .wm-linien .wm-schicht-tuer>.wm-tuer-kopf{font-weight:700;color:var(--tinte)}
 .wm .wm-linien .wm-band .wm-zl-plus{min-height:32px;border-color:transparent;background:transparent;color:var(--tx-muted);transition:background var(--tr-fix,120ms),color var(--tr-fix,120ms),border-color var(--tr-fix,120ms)}
 .wm .wm-linien .wm-band .wm-zl-plus:hover:not(:disabled){background:var(--flaeche-tief);color:var(--tinte);border-color:var(--linie)}
 .wm .wm-linien .wm-band .wm-zl-plus:disabled{opacity:.35}
 .wm .wm-linien .wm-band .wm-zl-plus.wm-zl-loeschen:hover{background:var(--st-gefahr-fl);border-color:var(--st-gefahr-fl);color:var(--st-gefahr)}
 .wm .wm-linien .wm-band .wm-zl-plus[data-anker="wochenplan.zeile-loeschen"]{margin-left:var(--sp-2,8px)}
 .wm .wm-linien .wm-band-tun button:focus-visible,.wm .wm-linien .wm-card:focus-visible,.wm .wm-linien .wm-k1 button:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

 /* die Woche der Baustelle : Luft */
 .wm .wm-linien .wm-woche{padding:var(--sp-3,12px) var(--sp-3,12px) var(--sp-4,16px)}
 .wm .wm-linien .wm-spur{opacity:.9}
 .wm .wm-linien .wm-leer .wm-spur{opacity:.35}

 /* die Schicht-Karte : weiße Fläche, feine Kante, weicher Schatten, Hebung unter dem Zeiger */
 .wm .wm-linien .wm-card{border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);box-shadow:var(--sh-1);transition:box-shadow var(--tr),transform var(--tr),border-color var(--tr)}
 .wm .wm-linien .wm-k1{gap:4px;padding:6px 6px 3px}
 .wm .wm-linien .wm-k1 .wm-zeit{letter-spacing:-.02em}
 .wm .wm-linien .wm-k1 .wm-spur{width:16px;min-width:16px;padding:0}
 .wm .wm-linien .wm-foot{border-top:1px solid var(--linie-weich)}

 /* ⧉ ⟳ × : unter dem Zeiger (oder mit dem Fokus) schwebend über dem Fuß der Karte,
    rechts über der Bestätigt-Zahl — nie über der Uhrzeit oder einem Namen */
 .wm .wm-linien .wm-card .wm-k1 .wm-ztag{display:none}
 .wm .wm-linien .wm-card .wm-k1 .wm-del,.wm .wm-linien .wm-card .wm-k1 .wm-dup{position:absolute;top:auto;bottom:3px;z-index:2;width:24px;height:24px;min-width:24px;min-height:24px;padding:0;margin:0;
  align-items:center;justify-content:center;border:1px solid var(--linie);border-radius:7px;background:var(--flaeche);color:var(--tx-muted);font-size:var(--fs-xs);line-height:1;box-shadow:var(--sh-2);opacity:1;cursor:pointer}
 .wm .wm-linien .wm-card .wm-k1 .wm-del{right:5px}
 .wm .wm-linien .wm-card .wm-k1 .wm-ztag{right:33px}
 .wm .wm-linien .wm-card .wm-k1 .wm-dup:not(.wm-ztag){right:61px}
 .wm .wm-linien .wm-card .wm-k1 .wm-dup:hover{background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 45%,var(--flaeche));color:var(--tinte)}
 .wm .wm-linien .wm-card .wm-k1 .wm-del:hover{background:var(--st-gefahr-fl);border-color:var(--st-gefahr-fl);color:var(--st-gefahr)}
 .wm .wm-linien .wm-card:hover .wm-k1 .wm-ztag,.wm .wm-linien .wm-card:focus-within .wm-k1 .wm-ztag{display:inline-flex}
}
@media screen and (min-width:621px) and (hover:hover){
 .wm .wm-linien .wm-card:hover{box-shadow:var(--sh-2);border-color:var(--linie-stark);transform:translateY(-1px)}
}
/* ohne Zeiger (Tablet) : die Gesten bleiben sichtbar und stehen in der Zeile */
@media screen and (min-width:621px) and (hover:none){
 .wm .wm-linien .wm-card .wm-k1 .wm-del,.wm .wm-linien .wm-card .wm-k1 .wm-dup,.wm .wm-linien .wm-card .wm-k1 .wm-ztag{display:inline-flex;position:static;box-shadow:none;width:auto;min-width:44px;min-height:44px}
}
/* CSS-TELEFON 23.12 : « Schichten der Baustelle » — l'étiquette Früh/Tag/Spät/Nacht se met à la hauteur de sa case */
.k2-marke>.wm-spur{align-self:center}
`;
