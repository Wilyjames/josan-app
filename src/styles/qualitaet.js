// ============================================================
//  r363.5 · 31.10.2026 — K1-CSS-AUDIT : DIE SICHTBAREN MÄNGEL DER NEUEN SCHIRME.
//
//  Fotos 390×844 und 1440×900 (lokal, `?dev=dispo` / `?dev=ma`), jedes Bild
//  angesehen ; die Mängelliste steht im RENDU (#43). Hier stehen NUR die
//  Regeln, für die styles.js keine bestehende Zeile hat, an der man sie
//  ändern könnte. Alles andere ist eine Änderung an einer bestehenden Zeile
//  von styles.js (zeilenneutral). Nichts wird ausgeblendet, nichts wird
//  unter die lesbare Größe verkleinert ; es gelten die Jetons der Maison
//  (C, --tap, --sp-*, --fs-*).
//
//  Eigene Datei nach dem Muster von styles/tablet.js : styles.js hängt
//  QUALITAET_CSS an das Ende seines css an.
//
//  Bank : scripts/r363/css-qualitaet-bank.mjs (vorher rot, nachher grün).
// ============================================================
import { C } from "./tokens.js";
import { WOCHENPLAN_CSS } from "./wochenplan.js";   // r363.6 : der Wochenplan am Telefon und am Rechner (eigene Datei)

import { STARTSEITE_CSS } from "./startseite.js"; import { LN_ZENTRALE_CSS } from "./lnZentrale.js"; import { LN_MODUL_CSS } from "./lnModul.js"; import { TODO_MODUL_CSS } from "./todoModul.js"; import { ASSISTENT_MODUL_CSS } from "./refonte/assistentModul.js"; import { MODUL_PREMIUM_CSS } from "./modulPremium.js"; import { MENUE_ZENTRALEN_CSS } from "./menueZentralen.js"; import { DUNKEL_CSS } from "./dunkel.js"; import { HAUT_DE_GAMME_CSS } from "./hautDeGamme.js"; import { MA_WOCHE_CSS } from "./maWoche.js"; import { MA_PREMIUM_CSS } from "./maPremium.js"; import { ZENTRALE_V2_CSS } from "./zentraleV2.js"; import { MITTEILUNGEN_CSS } from "./mitteilungen.js"; import { STARTSEITE_FEIN_CSS } from "./startseiteFein.js"; import { STARTSEITE_REAL_CSS } from "./startseiteReal.js"; import { MA_PLAN_FEIN_CSS } from "./maPlanFein.js"; import { DISPO_TEAM_CSS } from "./dispoTeam.js"; import { SCROLL_FEIN_CSS, SCROLL_FEIN_VOILE_CSS } from "./scrollFein.js"; import { BREITE_FEIN_CSS } from "./breiteFein.js"; import { BAUSTELLEN_CHAT_CSS } from "./baustellenChat.js"; import { MITTEILUNGEN_CHAT_CSS } from "./mitteilungenChat.js"; // r363.8 : die Startseite warm (eigene Datei, K1-BAU-START) ; 02.11. : LN-Zentrale + PDF-Seiten (eigene Datei, styles.js zeilengenau)
import { REFONTE_CSS } from "./refonte/index.js"; import { MOBIL_FEIN_CSS } from "./mobilFein.js";   /* 06.11 lot css-mobile : le téléphone, en dernier */ import { MA_START_CSS } from "./ma-start.js"; import { MA_APP_TOKENS_CSS } from "./ma-app-tokens.js"; import { MA_APP_CSS } from "./ma-app.js"; import { MATERIAL_UX_CSS } from "./material-ux.js"; import { TEAM_TOKENS_CSS } from "./team-tokens.js"; import { TEAM_CSS } from "./team.js"; import { TEAM_KOLLISION_CSS } from "./team-kollision.js"; /* 08.11 KOMM-DESIGN-2 : palette Team */ export const QUALITAET_CSS = MA_START_CSS + MA_APP_TOKENS_CSS + MA_APP_CSS + TEAM_TOKENS_CSS + TEAM_CSS + MATERIAL_UX_CSS + `
/* Q1 · DIE KLEBENDE ERSTE SPALTE TRÄGT DEN GRUND IHRER UMGEBUNG.
   .table-scroll .tbl td.b:first-child bekam fest #fff : auf dem Seitengrund
   (Unterkunft › Woche, Baustellen-Adressen, Bedarf aus dem Plan) stand eine
   weiße Spalte auf Elfenbein, und in jeder Karte brach sie das Zebra (die
   geraden Zeilen waren ab der zweiten Spalte grau, die erste weiß).
   Der Grund kommt jetzt aus der Umgebung (--tbl-grund) und bleibt deckend ;
   das Zebra und das Hover-Licht als deckende Mischfarbe. */
.content{--tbl-grund:${C.paper};--tbl-grund-zebra:#F5F3F0;--tbl-grund-hover:#F5F0E7}
.sec,.card,.kf-item,.modal,.sheet{--tbl-grund:${C.card};--tbl-grund-zebra:#FAFAFA;--tbl-grund-hover:#FAF7F1}
[data-theme=dark] .content{--tbl-grund:#12171F;--tbl-grund-zebra:#181D25;--tbl-grund-hover:#1C2028}
[data-theme=dark] :is(.sec,.card,.kf-item,.modal,.sheet){--tbl-grund:#1B222D;--tbl-grund-zebra:#212833;--tbl-grund-hover:#252A32}
/* deckende Mischfarben : das Zebra rgba(26,39,56,.024) und das Hover-Licht
   rgba(176,137,60,.07) über dem jeweiligen Grund, ausgerechnet (kein Verlauf :
   die Obergrenze der Verläufe, p0.design-premium, bleibt unberührt).
   Als Karten am Telefon ist die erste Zelle der Kartentitel, ohne Zebra. */
/* Die Grundfarbe selbst : als eigene Regel HIER (r363.6, Auflage K1-PRÜFER-R7
   6540393702 B1) — die alte Zeile von styles.js (fest #fff / #1B222D) bleibt
   wörtlich stehen, die Bank messung-k1843 liest sie. Gleiche Spezifität,
   spätere Stelle : diese gewinnt. Als Karte am Telefon (styles.js :
   .tbl.tbl-karten td.b:first-child{background:transparent}) bleibt die Zelle
   durchsichtig, wie vorher. */
.table-scroll .tbl td.b:first-child,.table-scroll .tbl th:first-child{background:var(--tbl-grund,#fff)}
[data-theme=dark] .table-scroll .tbl td.b:first-child,[data-theme=dark] .table-scroll .tbl th:first-child{background:var(--tbl-grund,#1B222D)}
@media(max-width:620px){.table-scroll .tbl.tbl-karten td.b:first-child{background:transparent}}
@media(min-width:621px){
 .table-scroll .tbl tbody tr:nth-child(even) td.b:first-child{background-color:var(--tbl-grund-zebra,#FAFAFA)}
 .table-scroll .tbl tbody tr:hover td.b:first-child{background-color:var(--tbl-grund-hover,#FAF7F1)}
}
@media(max-width:620px){
 .table-scroll:not(.tbl-karten) .tbl:not(.tbl-karten) tbody tr:nth-child(even) td.b:first-child{background-color:var(--tbl-grund-zebra,#FAFAFA)}
}

/* Q1b · STAMMDATEN › KUNDE : DIE FELDER IN EINER .gf-HÜLLE (Musterversion,
   Bemerkung ; Auflage K1-PRÜFER-R5 6539737291) bekommen das Kleid der
   .kst-feld-Felder. Eigene Regel HIER statt einer erweiterten Selektorliste in
   styles.js (Auflage K1-PRÜFER-R7 6540393702 B1 : die Bank u5 liest die alte
   Zeile wörtlich). Werte wie die Zeile .kst-feld>input in styles.js. */
.kst-feld>.gf>input,.kst-feld>.gf>textarea{min-height:44px;background:${C.paper};color:${C.ink};
 border:1px solid ${C.line};border-radius:10px;padding:8px 10px;font-family:inherit;font-size:var(--fs-md)}
.kst-feld>.gf>textarea{min-height:60px}.kst-feld>.gf>:is(input,textarea){display:block;width:100%;box-sizing:border-box}[data-theme=dark] .kst-feld>.gf>input,[data-theme=dark] .kst-feld>.gf>textarea{background:var(--flaeche);border-color:var(--linie-weich);color:var(--tx-muted)}.kst-feld>.gf>input:disabled,.kst-feld>.gf>textarea:disabled{background:${C.lineSoft};color:var(--tx-muted);cursor:not-allowed}[data-theme=dark] .kst-feld>.gf>input:disabled,[data-theme=dark] .kst-feld>.gf>textarea:disabled{background:var(--flaeche-tief);border-color:var(--linie-weich);color:#9AA6B4}

/* Q2 · LOHN › KONDITIONEN : « URLAUBSENTGELT » HATTE KEINE REGEL.
   .urlaubsentgelt-wahl war nirgends definiert : die zwei Optionen standen in
   der Grundschrift (größer als alles ringsum), der Radioknopf schwebte vor
   der ersten Zeile, die zweite Zeile lief unter ihn. Jetzt : Satzgröße der
   Karte, hängender Einzug, der Knopf auf der ersten Zeile. */
.urlaubsentgelt-wahl{font-size:var(--fs-sm);color:var(--tx-body,${C.body});line-height:1.5}
.urlaubsentgelt-wahl>b{display:block;font-size:var(--fs-md);color:${C.ink};margin-bottom:var(--sp-1)}
.urlaubsentgelt-wahl>label{position:relative;padding:4px 0 4px 30px;box-sizing:border-box;cursor:pointer}
.urlaubsentgelt-wahl>label>input[type=radio]{position:absolute;left:4px;top:5px;margin:0;width:18px;height:18px;accent-color:${C.prim}}
@media(max-width:820px){.urlaubsentgelt-wahl>label{min-height:var(--tap);padding-top:var(--sp-2);padding-bottom:var(--sp-2)}.urlaubsentgelt-wahl>label>input[type=radio]{top:var(--sp-2)}}

/* Q3 · DIE EINHEIT STEHT NEBEN IHREM FELD, NICHT DARUNTER.
   (.st-form label ist eine Spalte : « % » hinter dem Feld wurde eine eigene
   Zeile unter dem Feld, linksbündig.) */
.inp-einheit{display:flex;align-items:center;gap:var(--sp-2)}
.inp-einheit>.inp{flex:1 1 auto;min-width:0}
.inp-einheit>.inp-einheit-z{flex:0 0 auto;font-weight:700;color:var(--tx-muted)}

/* Q4 · DIE AKTIONEN EINER KLEINEN SEKTION DER MA-MAPPE KLEBEN NICHT.
   Am Telefon klebt .aktionen-unten am unteren Rand. In der Mappe (Heute :
   Unterwegs, Leistungsnachweis, Material …) ist die Sektion kurz und steht
   mitten in der Seite : der klebende Fuß wurde nach OBEN in die Sektion
   gezogen, lag über ihrem Text (« Jetzt übertragen » über « Vom Server
   gelesen ») und ließ darunter eine leere Fläche. Dasselbe Mittel wie beim
   Kompass (.kp .aktionen-unten, styles.js) : in der Einbettung steht der Fuß
   an seinem Platz, am Ende der Sektion. */
.maapp :is(.sm-abs,.sm-unterwegs) .aktionen-unten.sm-akt{position:static;z-index:auto;padding-bottom:var(--sp-2)}

/* Q5 · DIE REITERLEISTE NIMMT AM TELEFON DIE GANZE BREITE.
   In einer Werkzeugleiste (.plan-toolbar, Lohn) schrumpfte das Raster der
   Reiter auf seinen Inhalt : 294 von 370 px, rechts ein leerer Streifen. */
@media screen and (max-width:620px){
 .plan-toolbar>.seg2:not(.ln-reiter):not(.mat-reiter){flex:1 1 100%;width:100%;box-sizing:border-box}
}
/* Q6 · MATERIAL JE BAUSTELLE : « Abbrechen » NEBEN « Zurückbuchen » / « Ausgeben ».
   Abbrechen war ein Textlink von 15 px Höhe neben einem 45-px-Knopf (zu
   kleine Tippfläche, ungleiche Reihe) ; jetzt ein .btn-ghost, und beide Knöpfe
   der Reihe tragen die Fingerhöhe der Maison. */
[data-anker=material-je-baustelle] .kf-lt-akt>:is(.btn-prim,.btn-ghost){min-height:var(--tap)}
/* Q7 · LOHN › AZK-EINSTELLUNGEN : JEDES ETIKETT ÜBER SEINEM FELD.
   Die Auswahl (JosanWahl) nimmt die ganze Breite : ihr Etikett (« Für »,
   « Grundlohn », « Übertrag … ») stand darüber, die Zahlenfelder hatten es
   daneben (« Monatslohn (€) », « Arbeitstage je Woche ») — zwei Ordnungen in
   einem Formular. Jetzt steht jedes Etikett über seinem Feld. */
[data-testid=azk-einstellungen] .kf-lt-akt{align-items:flex-end}
[data-testid=azk-einstellungen] .kf-lt-akt>label.fns{flex-direction:column;align-items:flex-start;gap:var(--sp-1)}
/* Q8 · AM TELEFON STEHT DAS ETIKETT EINES FELDES IN EINER AKTIONSREIHE ÜBER
   DEM FELD (wie in jedem Formular der Maison) : neben dem Feld quetschte es
   das Datum auf « Sa., 31.10.2… ». */
@media(max-width:620px){
 .kf-lt-akt>label.fns{flex-direction:column;align-items:flex-start;gap:var(--sp-1)}
 .kf-lt-akt>label.fns>.inp{flex:0 0 auto;max-width:100%}
 .kf-lt-akt>label.fns>.datum-feld{min-width:12.5rem}
 .kf-lt-akt:has(>label.fns){align-items:flex-end;margin-bottom:var(--sp-3)}
}

/* ============================================================
   r363.6 · K1-CSS-AUDIT-2 — DIE OFFENEN MÄNGEL O1–O6 UND DIE BEFUNDE 7/8
   DES KOORDINATORS (Auftrag CSS-Qualität, Fortsetzung von K1-CSS-AUDIT).
   Jede Regel ist auf ihren Schirm begrenzt ; keine wirkt auf andere.
   Bank : scripts/r363/css-qualitaet-bank.mjs (②d, ⑨–⑭).
   ============================================================ */
/* Q10 · DAS MONATSFELD (O5) : components/MonatFeld.jsx deckt das native
   input[type=month] mit der deutschen Anzeige zu, wie DatumFeld das Datum.
   Dieselben Regeln wie .datum-feld input[type=date] (styles.js), für month. */
.monat-feld{min-width:min(100%,calc(13ch + 52px))}
.monat-feld input[type=month]{color:transparent;caret-color:transparent;background:transparent;width:100%;cursor:pointer;
 font-variant-numeric:tabular-nums;border:0;outline:none;box-shadow:none;padding:0;margin:0;font:inherit;min-height:44px;
 appearance:none;-webkit-appearance:none}
.monat-feld.inp input[type=month]{position:absolute;inset:0;width:100%;height:100%;min-height:44px;
 min-width:0;padding:0;padding-inline:inherit;border-radius:inherit;box-sizing:border-box}
.monat-feld input[type=month]:focus{color:inherit;background:${C.card}}
.monat-feld input[type=month]::-webkit-calendar-picker-indicator{opacity:0;cursor:pointer}
.monat-feld.aus input[type=month]{cursor:not-allowed}
[data-theme=dark] .monat-feld input[type=month]:focus{background:#1B222D}

/* Q11 · KPI-KACHELN (O2).
   LN : vier Kacheln « Zahl und Wort » standen am Telefon untereinander (die
   Regel ≤ 420 px setzt jede .kpis auf eine Spalte, ausgenommen der
   Datencenter). Dieselbe Ausnahme für die LN-Übersicht, ohne
   die gemeinsame Regel zu ändern : als Flex-Reihe zu zweit.
   Prüfassistent : die Kachel « Stunden » trägt Hinweise (⏳, ✋) und streckte
   ihre Nachbarinnen (641,53 € mit 79–153 px leerer Fläche). Sie steht jetzt
   in eigener voller Zeile nach den kurzen Kacheln. */
@media(max-width:420px){
 .ln-mgmt>.kpis{display:flex;flex-wrap:wrap}
 .ln-mgmt>.kpis>.kpi{flex:1 1 calc(50% - var(--sp-2));min-width:0}
}
/* HOTFIX 11.11 ③ : la Kachel Stunden reste dans la grille à deux colonnes (refonte/lohn.js) — plus de rangée pleine largeur */

/* Q12 · MATERIAL › TEAM-MITTEILUNG (O1) : am Büro nahm die Tagesauswahl
   (.jw, width:max-content) die ganze Reihe (976 px) und ließ dem Textfeld
   26 px. Die Auswahl bekommt eine feste Breite (12rem, wie gedacht .tsel),
   das Textfeld den Rest. */
.mat-msg>.jw{flex:0 0 12rem;width:12rem;max-width:100%}
.mat-msg>input.inp{flex:1 1 12rem;min-width:0}

/* Q13 · KÄSTCHEN IM LOHN-BEREICH IN HAUSFARBE (Befund 8) : neben den
   goldenen Kästchen (Absenzen, Urlaubsentgelt) standen « Nur bestätigte
   Stunden zählen », « Ausgetretene zeigen », « auch freigegebene … zeigen »
   und andere im Systemblau. Nur unter [data-anker=lohnauto]. */
[data-anker=lohnauto] :is(input[type=checkbox],input[type=radio]){accent-color:${C.prim}}

/* Q14 · BAUSTELLEN-ADRESSEN ALS KARTEN (O4) : die gemeinsame Grammatik
   .tbl-karten + data-lbl (styles.js) ; hier das Etikett über dem Feld, der
   Kartentitel über die ganze Breite (die klebende erste Spalte hatte
   max-width:45vw) und die Zahl der Einsätze linksbündig unter ihrem Etikett.
   Als Karte kein Zebra (jede zweite Karte war grau hinterlegt). */
@media(max-width:620px){
 [data-anker="baustellen-adressen.panel"] .tbl.tbl-karten td[data-lbl]{display:block}
 [data-anker="baustellen-adressen.panel"] .tbl.tbl-karten td[data-lbl]:before{display:block;margin-bottom:var(--sp-1)}
 [data-anker="baustellen-adressen.panel"] .tbl.tbl-karten td.b:first-child{max-width:none}
 [data-anker="baustellen-adressen.panel"] .tbl.tbl-karten tbody td.r{text-align:left}
 [data-anker="baustellen-adressen.panel"] .tbl.tbl-karten tbody tr:nth-child(2n) td{background:transparent}
}
` + WOCHENPLAN_CSS + STARTSEITE_CSS + LN_ZENTRALE_CSS + LN_MODUL_CSS + TODO_MODUL_CSS + MODUL_PREMIUM_CSS + MENUE_ZENTRALEN_CSS + DUNKEL_CSS + MA_WOCHE_CSS + HAUT_DE_GAMME_CSS + MA_PREMIUM_CSS + MITTEILUNGEN_CSS + ZENTRALE_V2_CSS + STARTSEITE_FEIN_CSS + STARTSEITE_REAL_CSS + MA_PLAN_FEIN_CSS + SCROLL_FEIN_CSS + SCROLL_FEIN_VOILE_CSS + DISPO_TEAM_CSS + BAUSTELLEN_CHAT_CSS + MITTEILUNGEN_CHAT_CSS + TEAM_KOLLISION_CSS + TAGESBERICHT_CSS + PROJEKT_FORMAT_CSS + ASSISTENT_MODUL_CSS + BREITE_FEIN_CSS + REFONTE_CSS + MOBIL_FEIN_CSS; import { TAGESBERICHT_CSS } from "./tagesbericht.js"; import { PROJEKT_FORMAT_CSS } from "./projektFormat.js";   /* M11 04.12 PROJEKT-FORMAT-1204 : SOLL-Raster + Nachträge-Register */   /* 24.11 Tagesbericht A9 : avant BREITE/REFONTE/MOBIL (ui-bilanz lit la fin) */ // 03.11. : MA-Woche (Kalender + nächste Aktion)
