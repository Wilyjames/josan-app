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
//
//  Bank : scripts/r363/wochenplan-schirm-bank.mjs (390, 430, 1440).
// ============================================================
import { C } from "./tokens.js";

const T = '.wm-scroll[data-ansicht="tag"]';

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
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek>*{margin:0}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek>:first-child{flex:1 1 auto;min-width:0;width:auto}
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
 .wm .wm-ansicht{display:inline-flex;gap:4px;padding:2px;border-radius:999px;background:${C.lineSoft};border:1px solid ${C.line};margin-left:auto}
 .wm .wm-ansicht .pa2-chip{min-height:var(--tap,44px);min-width:52px;padding:0 12px;justify-content:center}

 /* ① die Tag-Leiste : der gewählte Tag ist voll, heute bleibt golden umrandet */
 .wm .wm-tage-leiste .wm-tag-knopf{min-height:var(--tap,44px)}
 .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus{background:${C.ink};border-color:${C.ink};color:${C.card};box-shadow:0 4px 12px rgba(26,39,56,.22)}
 .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus b,.wm .wm-tage-leiste .wm-tag-knopf.wm-fokus span,.wm .wm-tage-leiste .wm-tag-knopf.wm-fokus i{color:${C.card}}
 .wm .wm-tage-leiste .wm-tag-knopf.wm-fokus.today{box-shadow:0 0 0 2px ${C.prim},0 4px 12px rgba(26,39,56,.22)}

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
 .wm ${T} .wm-crow b{flex:1 1 auto;min-width:0;font-size:var(--fs-md);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;line-height:1.3}
 .wm ${T} .wm-mat{gap:6px 12px;font-size:var(--fs-xs)}
 .wm ${T} .wm-leer{min-height:56px;border-radius:12px}
 .wm ${T} .wm-leer .wm-tag-plus{width:100%;min-height:var(--tap,44px);opacity:1}

 /* ④ Daumenziele : Kopieren, Zwilling, Löschen auf jeder Karte */
 .wm .wm-linien .wm-k1 .wm-dup,.wm .wm-linien .wm-k1 .wm-del{display:inline-flex;align-items:center;justify-content:center;min-width:var(--tap,44px);min-height:var(--tap,44px);opacity:1;border-radius:12px;margin:0}
 .wm .wm-linien .wm-leer .wm-tag-plus{min-width:var(--tap,44px);min-height:var(--tap,44px)}
 .wm ${T} .wm-card{padding-top:var(--sp-1,4px)}
 .wm ${T} .wm-k1 .wm-dup,.wm ${T} .wm-k1 .wm-del{font-size:var(--fs-xl);color:${C.slate};transition:background .12s,color .12s}
 .wm ${T} .wm-k1 .wm-dup:active,.wm ${T} .wm-k1 .wm-del:active{background:${C.lineSoft}}
 .wm ${T} .wm-k1 .wm-del.kaskade{color:${C.amber}}
 /* der leere Tag sagt, was der Tipp tut (Text aus seinem title) */
 .wm ${T} .wm-leer{flex-direction:row;align-items:center;justify-content:center;gap:var(--sp-2,8px)}
 .wm ${T} .wm-leer .wm-tag-plus{display:inline-flex;align-items:center;justify-content:center;gap:6px;color:${C.slate};font-weight:600}
 .wm ${T} .wm-leer .wm-tag-plus:after{content:attr(title);font-size:var(--fs-sm)}
 .wm ${T} .wm-leer:has(.wm-luecke-t) .wm-tag-plus{width:auto;flex:1 1 auto}

 /* ② die Werkzeugleiste : « ＋ Schicht » und « ⋯ », der Rest im Blatt */
 .wm .wm-band-tun:not(.wm-blatt-offen){display:flex;flex-wrap:nowrap;gap:var(--sp-2,8px);width:100%}
 .wm .wm-band-tun:not(.wm-blatt-offen)>.wm-zl-plus{display:none}
 .wm .wm-band-tun:not(.wm-blatt-offen) .wm-schicht-tuer{display:flex;flex:1 1 auto;border:0;background:none;box-shadow:none;padding:0}
 .wm .wm-band-tun:not(.wm-blatt-offen) .wm-schicht-tuer>button:not(.wm-tuer-kopf){display:none}
 .wm .wm-band-tun .wm-schicht-tuer>.wm-tuer-kopf{display:inline-flex;align-items:center;justify-content:center;flex:1 1 auto;min-height:var(--tap,44px);border-radius:12px;border:0;background:${C.ink};color:${C.card};font-weight:700;font-size:var(--fs-md)}
 .wm .wm-band-tun .wm-mehr{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:var(--tap,44px);height:var(--tap,44px);border-radius:12px;border:1px solid ${C.line};background:${C.card};color:${C.ink};font:inherit;font-size:var(--fs-xl);font-weight:800;line-height:1;cursor:pointer}
 .wm .wm-band-tun:not(.wm-blatt-offen)>.wm-band-tag{flex:0 0 auto;align-self:center}

 /* das Blatt von unten */
 .wm .wm-band:has(.wm-blatt-offen){z-index:1000}
 .wm .wm-blatt-schleier{display:block;position:fixed;inset:0;z-index:1000;background:rgba(12,24,38,.42);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
 .wm .wm-band-tun.wm-blatt-offen{position:fixed;left:0;right:0;bottom:0;z-index:1001;margin:0;width:auto;max-height:82vh;overflow-y:auto;overscroll-behavior:contain;
  display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2,8px);padding:var(--sp-4,16px) var(--sp-4,16px) calc(var(--sp-4,16px) + env(safe-area-inset-bottom));
  background:${C.card};border-radius:20px 20px 0 0;box-shadow:0 -12px 40px rgba(12,24,38,.24)}
 .wm .wm-blatt-offen>.wm-blatt-titel{display:block;grid-column:1/-1;font-size:var(--fs-lg);font-weight:800;color:${C.ink};padding:4px 2px 8px;border-bottom:1px solid ${C.lineSoft};margin-bottom:4px;overflow-wrap:anywhere}
 .wm .wm-blatt-offen>.wm-blatt-titel:before{content:"";display:block;width:40px;height:4px;border-radius:2px;background:${C.line};margin:-6px auto 12px}
 .wm .wm-blatt-offen .wm-schicht-tuer{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:var(--sp-2,8px);border:0;background:none;box-shadow:none;padding:0}
 .wm .wm-blatt-offen .wm-schicht-tuer>.wm-tuer-kopf{grid-column:1/-1}
 .wm .wm-blatt-offen .wm-schicht-tuer>button{min-height:var(--tap,44px);border:1px solid ${C.line};border-radius:12px;background:${C.paper};color:${C.ink};font-weight:700}
 .wm .wm-blatt-offen .wm-schicht-tuer>button .wm-kurz{display:inline}
 .wm .wm-blatt-offen .wm-schicht-tuer>button .wm-lang{display:none}
 .wm .wm-blatt-offen>.wm-zl-plus{display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:var(--tap,44px);border-radius:12px;margin:0;font-size:var(--fs-md)}
 .wm .wm-blatt-offen>.wm-zl-plus.wm-zl-loeschen{color:${C.red};border-color:${C.redSoft};background:${C.card}}
 .wm .wm-blatt-offen>.wm-zl-plus[data-anker="wochenplan.zeile-loeschen"]{margin-top:var(--sp-2,8px)}
 .wm .wm-blatt-offen>.wm-zl-plus[data-anker="wochenplan.zeile-loeschen"]~.wm-zl-plus[data-anker="wochenplan.baustelle-loeschen"]{margin-top:var(--sp-2,8px)}
 .wm .wm-blatt-offen>.wm-band-tag{grid-column:1/-1;justify-self:start}
 .wm .wm-blatt-offen>.wm-blatt-zu{display:inline-flex;align-items:center;justify-content:center;grid-column:1/-1;min-height:var(--tap,44px);border-radius:12px;border:0;background:${C.lineSoft};color:${C.ink};font:inherit;font-weight:700;font-size:var(--fs-md);cursor:pointer;margin-top:var(--sp-1,4px)}
 .wm .wm-blatt-offen>.wm-mehr{display:none}
 /* Zeile hoch / runter : im Blatt mit ihrem Wort (aus aria-label) */
 .wm .wm-blatt-offen>.wm-zl-plus[aria-label]:after{content:attr(aria-label);margin-left:6px;font-weight:600}
 .wm .wm-blatt-offen>.wm-zl-plus:disabled{opacity:.45}
 [data-theme=dark] .wm .wm-band-tun.wm-blatt-offen{background:${C.nachtFlaeche}}
 [data-theme=dark] .wm .wm-blatt-offen>.wm-blatt-titel{color:${C.card};border-bottom-color:${C.nachtLinie}}
 [data-theme=dark] .wm .wm-blatt-offen .wm-schicht-tuer>button,[data-theme=dark] .wm .wm-band-tun .wm-mehr{background:${C.nachtTief};border-color:${C.nachtLinie};color:${C.card}}
 [data-theme=dark] .wm .wm-blatt-offen>.wm-blatt-zu{background:${C.nachtLinie};color:${C.card}}
}
`;
