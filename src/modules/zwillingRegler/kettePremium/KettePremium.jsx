// ============================================================
//  Z1 · HOTFIX HF1 (13.12.2026) — « KETTE DER STUNDE », L'ÉCRAN DE DIRECTION (clé zwilling:kette_premium_1213).
//  Branché par UNE ligne dans components/StundenKette.jsx (StundenKetteAnsicht) ; AUS : la vue d'hier, rien d'ici.
//   · En tête : la période mesurée (KW, dates) et l'heure réelle de la mesure ; quatre chiffres lisibles d'un coup d'œil
//     (beauftragt, angekommen, Lücke festgestellt, Engpass).
//   · Le flux : les 7 maillons en barres proportionnelles aux heures beauftragées ; entre deux maillons, la perte en heures ;
//     le goulot se voit par la FORME (rangée encadrée, barre de perte pleine, bandeau « Engpass ») ; le Soll est un repère sur
//     la barre (Soll vs Ist) ; chaque maillon nomme le profil qui le tient. Un maillon non mesuré se dit, sans barre ni zéro.
//   · Un clic sur un maillon : son détail par chantier (Ist, offen, Verlust), sa source, son Soll et les gestes de la Leitung.
//   · Les conditions : ce qui bloque d'abord (heures bloquées des 4 semaines à venir), puis le non-mesuré, puis l'ordre replié
//     en une ligne (« 6 Bedingungen in Ordnung »), avec ce sur quoi elles ont été vérifiées.
//  Seulement les jetons de la maison (--tbd-*, --fs-*) ; textes allemands ; ni <select> ni date native.
// ============================================================
import { useMemo, useState } from "react"; import { lesbarAn, basisText } from "../../../lib/hotfixLesbar1215.js"; import { messungAn } from "../messung/schalter.js"; import { rahmenText } from "../../../lib/lesbarZahlen1215.js";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { sollJeGlied, frische, frischeText, SOLL_QUELLEN } from "../stundenKette.js";
import { sollSetzen, refusText } from "../stundenKetteLaden.js";
import { ketteBerechnen, standText, bedingungenOrdnen, vorwocheOffen } from "./wahrheit.js"; import VertragListe, { LnFaktenListe } from "./VertragListe.jsx"; import { useMitLnFakten } from "./useLnFakten.js";   // lignes 26, 161
import { lvZeileText } from "./lvBeobachter.js";   // MESURE · ligne 20
import { PremiumDrill, PremiumSeite } from "../conceptReste/PremiumReste.jsx"; import { conceptResteAn } from "../conceptReste/schalter.js"; import { std } from "../premium/zahlen.js"; import { chiffres1216An } from "../../../lib/hotfixChiffres1216.js"; import { bedingungenEinmal } from "../leitstand/stundenEinmal.js"; import { eineQuelleAn, engpassEinheitlich, ENGPASS_REGEL } from "../quelle/zahlenQuelle1216.js";   // Z1 C-reste (13.12) : zwilling:concept_reste_1213 — AUS : rien · FIX-CHIFFRES 16.12 B4 · G8

export const KP_TITEL = "Kette der Stunde";
const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const h = (x) => std(x);   // PORTE-3 13.12 : durées en « Std. »
const pz = (a) => `${NF.format(Math.round(a * 1000) / 10)} %`;
const R1 = (x) => Math.round(x * 10) / 10;
const profilText = (p) => tt(DROLE_LABEL[p] || p);
const gueltig = (s) => { const n = Number(String(s || "").replace(",", ".")); return s !== "" && Number.isFinite(n) && n >= 0 && n <= 100; };

const CSS = `
.zkp.tb-modul[data-design]{display:flex;flex-direction:column;gap:var(--tbd-s5);margin:0;max-width:none;min-width:0;padding:var(--tbd-s6);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten);container-type:inline-size;container-name:zkp;color:var(--tbd-ink);box-sizing:border-box}
.zkp *{box-sizing:border-box;hyphens:manual}
.zkp-kopf{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--tbd-s3) var(--tbd-s5);min-width:0}
.zkp-kopf>div{min-width:0}
.zkp-auge{margin:0 0 6px;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zkp-kopf h2{margin:0;font-size:var(--tbd-t-xxl);font-weight:750;letter-spacing:-.02em;line-height:1.15;color:var(--tbd-ink)}
.zkp-unter{margin:6px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body);max-width:72ch}
.zkp-zeit{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);justify-content:flex-end}
.zkp-chip{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 var(--tbd-s3);border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-bg);font-size:var(--tbd-t-xs);font-weight:600;color:var(--tbd-body);white-space:nowrap;font-variant-numeric:tabular-nums}
.zkp-chip[data-ton=warn]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zkp-punkt{width:8px;height:8px;border-radius:999px;background:var(--tbd-ok);flex:none}
.zkp-chip[data-ton=warn] .zkp-punkt{background:var(--tbd-warn)}
.zkp-zahlen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@container zkp (min-width:760px){.zkp-zahlen{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zkp-zahl{display:flex;flex-direction:column;gap:4px;min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg)}
.zkp-zahl>span{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.02em;color:var(--tbd-muted)}
.zkp-zahl>b{font-size:var(--tbd-t-xxl);font-weight:750;letter-spacing:-.02em;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink);overflow-wrap:anywhere}
@container zkp (min-width:760px){.zkp-zahl>b{font-size:var(--fs-5xl)}}
.zkp-zahl>small{font-size:var(--tbd-t-xs);line-height:1.4;color:var(--tbd-body)}
.zkp-zahl>small[data-ton=offen]{font-weight:650;color:var(--tbd-warn)}
.zkp-zahl[data-ton=gefahr]{background:var(--tbd-gefahr-fl);border-color:color-mix(in oklab,var(--tbd-gefahr) 30%,transparent)}
.zkp-zahl[data-ton=gefahr]>b,.zkp-zahl[data-ton=gefahr]>span{color:var(--tbd-gefahr)}
.zkp-zahl[data-ton=ok]>b{color:var(--tbd-ok)}
.zkp-zahl[data-ton=engpass]{background:var(--tbd-nacht);border-color:transparent}
.zkp-zahl[data-ton=engpass]>span{color:color-mix(in oklab,var(--tbd-nacht-text) 70%,transparent)}
.zkp-zahl[data-ton=engpass]>b{color:var(--tbd-nacht-text);font-size:var(--tbd-t-xl)}
@container zkp (min-width:760px){.zkp-zahl[data-ton=engpass]>b{font-size:var(--tbd-t-xxl)}}
.zkp-zahl[data-ton=engpass]>small{color:var(--tbd-nacht-text)}
.zkp-zahl[data-ton=engpass] i{font-style:normal;font-weight:700;color:color-mix(in oklab,var(--tbd-gefahr) 55%,var(--tbd-nacht-text))}
.zkp-fluss{display:flex;flex-direction:column;gap:0;margin:0;padding:0;list-style:none;min-width:0}
.zkp-legende{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zkp-legende span{display:inline-flex;align-items:center;gap:6px}
.zkp-legende i{display:inline-block;width:14px;height:8px;border-radius:3px}
.zkp-l-ist{background:var(--tbd-ink)}
.zkp-l-offen{background:repeating-linear-gradient(135deg,var(--tbd-warn) 0 3px,var(--tbd-warn-fl) 3px 6px)}
.zkp-l-verlust{background:var(--tbd-gefahr)}
.zkp-l-soll{width:2px!important;height:12px!important;border-radius:1px!important;background:var(--tbd-gold)}
.zkp-fluss>li{display:flex;flex-direction:column;min-width:0}
.zkp-drop{display:flex;align-items:center;gap:var(--tbd-s2);min-height:22px;padding:0 0 0 calc(var(--tbd-s4) + 13px);font-size:var(--tbd-t-xs);font-weight:650;font-variant-numeric:tabular-nums;color:var(--tbd-muted)}
.zkp-drop::before{content:"";width:2px;height:22px;background:var(--tbd-line);border-radius:1px}
.zkp-drop[data-ton=verlust]{color:var(--tbd-gefahr)}.zkp-drop[data-ton=verlust]::before{background:var(--tbd-gefahr)}
.zkp-drop[data-ton=engpass]{color:var(--tbd-gefahr);font-weight:750}.zkp-drop[data-ton=engpass]::before{width:4px;background:var(--tbd-gefahr)}
.zkp-glied{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name zahl" "balken balken" "fuss fuss";align-items:center;gap:var(--tbd-s2) var(--tbd-s3);width:100%;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr),background-color var(--tbd-tr)}
@container zkp (min-width:760px){.zkp-glied{grid-template-columns:minmax(190px,240px) minmax(0,1fr) minmax(150px,190px);grid-template-areas:"name balken zahl" "name fuss zahl";row-gap:6px;padding:var(--tbd-s3) var(--tbd-s5)}}
.zkp-glied:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten)}
.zkp-glied:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zkp-glied[aria-expanded=true]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten-hoch)}
.zkp-glied[data-engpass]{border:2px solid var(--tbd-gefahr);background:color-mix(in oklab,var(--tbd-gefahr-fl) 70%,var(--tbd-card));box-shadow:0 0 0 4px color-mix(in oklab,var(--tbd-gefahr) 12%,transparent)}
.zkp-glied[data-leer]{background:var(--tbd-bg)}
.zkp-name{grid-area:name;display:flex;align-items:center;gap:var(--tbd-s3);min-width:0}
.zkp-nr{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;background:var(--tbd-ink);color:var(--tbd-card);font-size:var(--tbd-t-xs);font-weight:700;font-variant-numeric:tabular-nums;flex:none}
.zkp-glied[data-leer] .zkp-nr{background:var(--tbd-line-weich);color:var(--tbd-muted)}
.zkp-glied[data-engpass] .zkp-nr{background:var(--tbd-gefahr);color:#fff}
.zkp-name>span{display:flex;flex-direction:column;min-width:0}
.zkp-name b{font-size:var(--tbd-t-md);font-weight:700;line-height:1.2;color:var(--tbd-ink)}
.zkp-name small{font-size:var(--tbd-t-xs);line-height:1.35;color:var(--tbd-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zkp-zahl2{grid-area:zahl;display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0;text-align:right}
.zkp-zahl2 b{font-size:var(--tbd-t-lg);font-weight:750;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink);white-space:nowrap}
@container zkp (min-width:760px){.zkp-zahl2 b{font-size:var(--tbd-t-xl)}}
.zkp-zahl2 small{font-size:var(--tbd-t-xs);font-weight:600;font-variant-numeric:tabular-nums;color:var(--tbd-muted);white-space:nowrap}
.zkp-zahl2 small[data-ton=gut]{color:var(--tbd-ok)}.zkp-zahl2 small[data-ton=schlecht]{color:var(--tbd-gefahr)}.zkp-zahl2 small[data-ton=offen]{color:var(--tbd-warn)}
.zkp-glied[data-leer] .zkp-zahl2 b{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-muted)}
.zkp-balken{grid-area:balken;position:relative;display:flex;height:14px;min-width:0;border-radius:999px;background:var(--tbd-line-weich);overflow:visible}
.zkp-balken>i{display:block;height:100%;flex:none}
.zkp-balken>i:first-child{border-radius:999px 0 0 999px}
.zkp-b-ist{background:var(--tbd-ink)}
.zkp-glied[data-engpass] .zkp-b-ist{background:var(--tbd-ink)}
.zkp-b-offen{background:repeating-linear-gradient(135deg,var(--tbd-warn) 0 3px,var(--tbd-warn-fl) 3px 6px)}
.zkp-b-verlust{background:color-mix(in oklab,var(--tbd-gefahr) 35%,transparent);border-radius:0 999px 999px 0}
.zkp-glied[data-engpass] .zkp-b-verlust{background:var(--tbd-gefahr)}
.zkp-balken[data-leer]{background:transparent;border:1px dashed var(--tbd-line)}
@container zkp (max-width:759px){.zkp-balken[data-leer]{display:none}}
.zkp-soll{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;border-radius:2px;background:var(--tbd-gold);box-shadow:0 0 0 2px var(--tbd-card)}
.zkp-fuss{grid-area:fuss;display:flex;flex-wrap:wrap;align-items:center;gap:4px var(--tbd-s3);min-width:0;font-size:var(--tbd-t-xs);line-height:1.35;color:var(--tbd-muted)}
.zkp-marke{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-body);white-space:nowrap}
.zkp-marke[data-ton=engpass]{background:var(--tbd-gefahr);border-color:transparent;color:#fff}
.zkp-marke[data-ton=offen]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zkp-marke[data-ton=leitung]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zkp-marke[data-ton=leer]{border-style:dashed;background:transparent;color:var(--tbd-muted)}
.zkp-detail{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:var(--tbd-s2) 0 0;padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-left:4px solid var(--tbd-ink);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zkp-detail[data-engpass]{border-left-color:var(--tbd-gefahr)}
.zkp-detail h3{margin:0;font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
.zkp-detail h4{margin:var(--tbd-s2) 0 0;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.zkp-detail p{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body)}
.zkp-teile{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zkp-teil{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px var(--tbd-s3);align-items:center;min-width:0;font-size:var(--tbd-t-sm)}
.zkp-teil>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tbd-ink);font-weight:600}
.zkp-teil>b{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:var(--tbd-t-xs);color:var(--tbd-body)}
.zkp-teil>b em{font-style:normal;color:var(--tbd-gefahr)}
.zkp-teil>.zkp-balken{grid-column:1/-1;height:8px}
.zkp-teil .zkp-b-verlust{background:var(--tbd-gefahr)}
@container zkp (max-width:519px){.zkp-teil{grid-template-columns:minmax(0,1fr)}.zkp-teil>span{white-space:normal}}
.zkp-gesten{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zkp-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:650;cursor:pointer;white-space:nowrap}
.zkp-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zkp-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zkp-knopf:disabled{opacity:.5;cursor:default}
.zkp-knopf:focus-visible,.zkp-feld input:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zkp-feld{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zkp-feld input{width:4.5rem;border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-variant-numeric:tabular-nums;text-align:right;outline:none}
.zkp-meldung{margin:0;padding:var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm)}
.zkp-meldung[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}.zkp-meldung[data-ton=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zkp-teil-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s2) var(--tbd-s4);min-width:0}
.zkp-teil-kopf h3{margin:0;font-size:var(--tbd-t-lg);font-weight:750;letter-spacing:-.01em;color:var(--tbd-ink)}
.zkp-teil-kopf p{margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zkp-bed{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zkp-bed>li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zkp-bed>li[data-status=blockiert]{border-color:color-mix(in oklab,var(--tbd-gefahr) 45%,var(--tbd-line-weich));background:color-mix(in oklab,var(--tbd-gefahr-fl) 60%,var(--tbd-card))}
.zkp-bed>li[data-status=faelle]{border-color:color-mix(in oklab,var(--tbd-warn) 40%,var(--tbd-line-weich))}
.zkp-bed>li[data-status=nicht_gemessen]{border-style:dashed;background:var(--tbd-bg)}
.zkp-ampel{width:12px;height:12px;border-radius:999px;background:var(--tbd-ok);flex:none}
li[data-status=blockiert]>.zkp-ampel{background:var(--tbd-gefahr);box-shadow:0 0 0 4px color-mix(in oklab,var(--tbd-gefahr) 18%,transparent)}
li[data-status=faelle]>.zkp-ampel{background:var(--tbd-warn)}
li[data-status=nicht_gemessen]>.zkp-ampel{background:transparent;border:2px dashed var(--tbd-muted)}
.zkp-bed>li>span:nth-child(2){display:flex;flex-direction:column;min-width:0}
.zkp-bed b{font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-ink)}
.zkp-bed small{font-size:var(--tbd-t-xs);line-height:1.4;color:var(--tbd-muted)}
.zkp-bed strong{font-size:var(--tbd-t-md);font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--tbd-ink);text-align:right}
li[data-status=blockiert]>strong{color:var(--tbd-gefahr)}
li[data-status=nicht_gemessen]>strong{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zkp-ok{display:flex;align-items:center;gap:var(--tbd-s3);width:100%;min-height:48px;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-ok-fl);color:var(--tbd-ok);font:inherit;font-size:var(--tbd-t-sm);font-weight:700;text-align:left;cursor:pointer}
.zkp-ok:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zkp-ok>span:nth-child(2){flex:1;min-width:0}
.zkp-ok small{display:block;font-weight:500;color:var(--tbd-body)}
.zkp-ok>i{font-style:normal;font-size:var(--tbd-t-xs);font-weight:650;white-space:nowrap}
.zkp-hinweis{margin:0;font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
.zkp-leib{display:flex;flex-direction:column;gap:var(--tbd-s5);min-width:0}
.zkp-weg,.zkp-seite{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
@container zkp (min-width:1400px){
.zkp-leib{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(400px,1fr);gap:var(--tbd-s6);align-items:start}
.zkp-seite{position:sticky;top:var(--tbd-s4);padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-bg)}
.zkp-seite .zkp-teil-kopf{flex-direction:column;align-items:flex-start;gap:4px}
.zkp-seite .zkp-bed>li,.zkp-seite .zkp-ok{padding:var(--tbd-s2) var(--tbd-s3)}
.zkp.tb-modul[data-design]{gap:var(--tbd-s4);padding:var(--tbd-s5) var(--tbd-s6)}
.zkp-zahl{flex-direction:row;flex-wrap:wrap;align-items:baseline;gap:2px var(--tbd-s3);padding:var(--tbd-s3) var(--tbd-s4)}
.zkp-zahl>span{flex-basis:100%}
.zkp-glied{padding:var(--tbd-s2) var(--tbd-s5);row-gap:4px}
.zkp-drop{min-height:16px}.zkp-drop::before{height:16px}
.zkp-unter{margin-top:2px}
.zkp-teile{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s2) var(--tbd-s6)}
.zkp-detail{gap:var(--tbd-s2);padding:var(--tbd-s3) var(--tbd-s5)}
}
@media(max-width:640px){.zkp.tb-modul[data-design]{padding:var(--tbd-s4);gap:var(--tbd-s4)}.zkp-zeit{justify-content:flex-start}.zkp-detail{padding:var(--tbd-s3) var(--tbd-s4)}}
@media(pointer:coarse){.zkp-knopf,.zkp-feld{min-height:44px}}
`;

/** Les segments d'une barre : Ist, offen, puis la perte de CE maillon (ce qui manque depuis le maillon d'avant). */
function Balken({ basis, ist, offen = 0, verlust = 0, soll = null, leer = false, label = "" }) {
  if (leer || !basis) return <span className="zkp-balken" data-leer="" aria-hidden="true" />;
  const w = (x) => `${Math.max(0, Math.min(100, (x / basis) * 100))}%`;
  return (
    <span className="zkp-balken" role="img" aria-label={label}>
      {ist > 0 ? <i className="zkp-b-ist" style={{ width: w(ist) }} /> : null}
      {offen > 0 ? <i className="zkp-b-offen" style={{ width: w(offen) }} /> : null}
      {verlust > 0 ? <i className="zkp-b-verlust" style={{ width: w(verlust) }} /> : null}
      {soll != null ? <i className="zkp-soll" style={{ left: w(soll) }} /> : null}
    </span>
  );
}

/** Les conditions d'hier (clé de vérité AUS) dans la forme de la vue : un statut par condition. */
function bedStatus(b) {
  if (b.status) return b;
  return { ...b, status: b.faelle > 0 ? (b.stunden != null ? "blockiert" : "faelle") : "ok", grund: null, geprueft: null };
}

/** MESURE · ligne 30 — les sous-étapes du LN (maillon 5) : où en sont les heures, de « Vorbereitet » à « Rücklauf geprüft ». */
export function LnStufen({ st, h }) {
  const max = Math.max(1, ...st.stufen.map((x) => x.stunden));
  return (
    <div className="zkp-stufen" data-anker="zwilling.stundenkette.ln_stufen">
      <h4>{tt("LN-Schritte")}</h4>
      {st.stufen.length ? (
        <ul className="zkp-teile">
          {st.stufen.map((x) => (
            <li key={x.key} className="zkp-teil" data-stufe={x.key}>
              <span>{tt(x.label)}</span>
              <b>{h(x.stunden)}</b>
              <Balken basis={max} ist={x.key === "akzeptiert" ? x.stunden : 0} offen={x.key === "akzeptiert" ? 0 : x.stunden} verlust={0} label={`${tt(x.label)}: ${h(x.stunden)}`} />
            </li>
          ))}
        </ul>
      ) : <p>{tt("Für diesen Zeitraum ist hier noch nichts erfasst.")}</p>}
      <p>{tt("Quelle")}: {tt(st.quelle)}{st.stand ? ` · ${standText(st.stand)}` : ""}</p>
    </div>
  );
}

const LVB_CSS = `.zkp-stufen{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zkp-lvb small{grid-column:1/-1;font-size:var(--tbd-t-xs);line-height:1.45;color:var(--tbd-muted);overflow-wrap:anywhere}
.zkp-lvb .zkp-teil>b[data-ton=ueber]{color:var(--tbd-gefahr)}
.zkp-lvb .zkp-teil>b[data-ton=knapp]{color:var(--tbd-warn)}
.zkp-lvb-marke{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:var(--tbd-t-xs);font-weight:700;color:var(--tbd-warn);background:var(--tbd-warn-fl)}`;   // MESURE · ligne 20 : dans le bloc seulement (AUS : la feuille d'hier à l'octet)
const dmK = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
/** MESURE · ligne 20 — l'observateur de l'enveloppe LV : estimée dès le plan confirmé, jamais une mesure. */
export function LvBeobachter({ lv }) {
  return (
    <div className="zkp-stufen zkp-lvb" data-anker="zwilling.stundenkette.lv_beobachter">
      <style>{LVB_CSS}</style>
      <h4>{tt("Beobachter — LV-Hülle aus dem bestätigten Plan")}</h4>
      <ul className="zkp-teile">
        {lv.projekte.slice(0, 8).map((z) => {
          const basis = Math.max(z.lvH, z.spanne[1], z.schaetzungH);
          return (
            <li key={z.id} className="zkp-teil" data-lv-projekt={z.id} data-ton={z.ton}>
              <span title={z.titel}>{z.titel}</span>
              <b data-ton={z.ton}>≈ {h(z.schaetzungH)} {tt("von")} {h(z.lvH)}<span className="zkp-lvb-marke">{tt("geschätzt")}</span></b>
              <Balken basis={basis} ist={z.abgerufenH} offen={Math.max(0, z.schaetzungH - z.abgerufenH)} soll={z.lvH} label={`${z.titel}: ≈ ${h(z.schaetzungH)} ${tt("von")} ${h(z.lvH)}`} />
              <small>{lvZeileText(z)}</small>
            </li>
          );
        })}
      </ul>
      <p>{tt("Eine Schätzung ist keine Messung: sie zählt nicht in Lücke und Engpass. Gemessen ist nur, was die Leistungsnachweise abgerufen haben.")}</p>
      <p>{tt("Quelle")}: {tt(lv.quelle)}{lv.planVon && lv.planBis ? ` · ${tt("Plan gelesen")} ${dmK(lv.planVon)}–${dmK(lv.planBis)} · ${tt("ältere Schichten gelten als abgerufen")}` : ""}</p>
    </div>
  );
}

export default function KettePremium({ daten, faelle = [], heute, jetzt = new Date(), darf = false, setzen = sollSetzen, neu = () => {}, sollJeGlieder = () => ({}), onGehZu = null, durchState = undefined }) {
  const [offen, setOffen] = useState(null);
  const [okAuf, setOkAuf] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [entwurf, setEntwurf] = useState("");
  const mitF = useMitLnFakten(daten);   // ligne 161 : la file du serveur (faits LN) au maillon 5
  const rechnung = useMemo(() => ketteBerechnen(mitF, faelle, heute), [mitF, faelle, heute]); const vorwoche = useMemo(() => vorwocheOffen(daten, heute), [daten, heute]);   // PLAN 1222 (§ 13.5) ; AUS : null
  const soll = useMemo(() => sollJeGlieder(daten && daten.soll ? daten.soll.soll : []), [daten, sollJeGlieder]);

  const huelle = (kind) => (
    <section className="tb-modul zkp" data-design="ja" data-premium="" data-anker="zwilling.stundenkette" aria-label={tt(KP_TITEL)}>
      <style>{CSS}</style>
      <header className="zkp-kopf"><div><p className="zkp-auge">{tt("Leitstand")}</p><h2>{tt(KP_TITEL)}</h2>{kind}</div></header>
    </section>
  );
  if (!daten) return huelle(<p className="zkp-unter" role="status">{tt("Kette der Stunde wird gemessen …")}</p>);
  if (!rechnung) return huelle(<p className="zkp-unter" role="alert">{tt("Der Wochenplan konnte nicht gelesen werden.")} {tt("Keine Zahl wird geschätzt, solange der Plan fehlt.")}</p>);

  const { kette: k0, zeitraum } = rechnung; const eU = eineQuelleAn() ? engpassEinheitlich(k0, soll) : undefined; const kette = eU === undefined ? k0 : { ...k0, engpass: eU ? eU.nr : null };   /* FIX-CHIFFRES 16.12 G8 (hotfix:eine_quelle_1216) : LE goulot, une règle nommée ; AUS : celui d'hier */
  const bed = bedingungenOrdnen(rechnung.bed.map(bedStatus));
  const basis = kette.glieder[0].wirksam;
  const f = frische(daten.stand, jetzt);
  const gem = kette.glieder.filter((g) => g.gemessen);
  const letzte = gem.length ? gem[gem.length - 1] : null;
  const luecke = rechnung.wahr ? kette.luecke : (basis != null && letzte ? R1(basis - letzte.wirksam) : kette.luecke);
  const offenH = rechnung.wahr ? kette.offen || 0 : 0;
  const engpass = kette.engpass ? kette.glieder[kette.engpass - 1] : null;
  const sel = offen ? kette.glieder[offen - 1] : null;
  const selSoll = offen ? soll[offen] : null;
  const geste = async (ziel, g, wert) => {
    setLaeuft(true); setMeldung(null);
    try {
      const r = await setzen({ ziel, geste: g, wert, einheit: wert == null ? null : "anteil", abgeleitet: selSoll ? { wert: selSoll.wert, quelle: selSoll.quelle } : null });
      if (r && r.fehler) setMeldung({ fehler: true, text: tt(refusText(r)) });
      else { setMeldung({ fehler: false, text: tt(g === "zuruecksetzen" ? "Wieder der abgeleitete Wert." : "Soll gespeichert.") }); setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  const blockiert = bed.filter((b) => b.status === "blockiert" || b.status === "faelle");
  const ungemessen = bed.filter((b) => b.status === "nicht_gemessen");
  const inOrdnung = bed.filter((b) => b.status === "ok");
  const blockH = chiffres1216An() ? bedingungenEinmal(blockiert).stunden : R1(blockiert.reduce((s, b) => s + (b.stunden || 0), 0));   /* FIX-CHIFFRES 16.12 B4 (hotfix:chiffres_1216) : une Schicht bloquée par deux conditions compte une fois ; AUS : la somme d'hier */
  const geprueft = bed.find((b) => b.geprueft != null);
  const veraltet = f.stufe === "veraltet";

  const detail = (g) => {
    const s = soll[g.nr];
    const teile = g.teile || (g.jeProjekt || []).map((p) => ({ projekt: p.projekt, ja: null, offen: 0, verlust: p.verlust }));
    const maxT = Math.max(1, ...teile.map((t) => (t.ja || 0) + (t.offen || 0) + (t.verlust || 0)));
    return (
      <div className="zkp-detail" data-anker="zwilling.stundenkette.detail" data-glied={g.key} {...(kette.engpass === g.nr ? { "data-engpass": "" } : {})}>
        <h3>{g.nr}. {tt(g.label)} · {tt(g.modul)} · {profilText(g.profil)}</h3>
        {g.gemessen
          ? <p>{tt("Ist")}: <b>{h(g.wirksam)}</b>{g.nr > 1 ? <> · {tt("Verlust an diesem Glied")}: <b>{h(g.verlust)}</b></> : null}{g.offen > 0 ? <> · {tt("noch nicht erfasst")}: <b>{h(g.offen)}</b></> : null}{g.quelle ? ` · ${tt("Quelle")}: ${tt(g.quelle)}` : ""}</p>
          : g.status === "nicht_erfasst"
            ? <p>{tt("Für diesen Zeitraum ist hier noch nichts erfasst")} ({h(g.offen)} {tt("offen")}). {tt("Das zählt weder als Verlust noch als erfüllt — sobald die Einträge da sind, erscheint die Zahl.")}{g.quelle ? ` ${tt("Quelle")}: ${tt(g.quelle)}.` : ""}</p>
            : <p>{tt("Dieses Glied wird noch nicht gemessen — es zählt weder als Verlust noch als erfüllt.")}</p>}
        {g.stufen ? <LnStufen st={g.stufen} h={h} /> : null}
        {g.lvBeobachter ? <LvBeobachter lv={g.lvBeobachter} /> : null}
        {teile.length ? (
          <>
            <h4>{tt("Je Baustelle")}</h4>
            <ul className="zkp-teile">
              {teile.slice(0, 8).map((t) => (
                <li key={t.projekt} className="zkp-teil">
                  <span title={t.projekt}>{t.projekt}</span>
                  <b>{t.ja != null ? h(t.ja) : ""}{t.offen ? ` · ${h(t.offen)} ${tt("offen")}` : ""}{t.verlust ? <> · <em>− {h(t.verlust)}</em></> : null}</b>
                  <Balken basis={maxT} ist={t.ja || 0} offen={t.offen || 0} verlust={t.verlust || 0} label={`${t.projekt}: ${h(t.ja)}`} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <VertragListe g={g} mehr={kette.mehr || 0} />
        <LnFaktenListe g={g} />
        {conceptResteAn() ? <PremiumDrill g={g} daten={daten} faelle={faelle} heute={heute} von={zeitraum ? zeitraum.von : ""} wahr={!!rechnung.wahr} jetzt={jetzt} onGehZu={onGehZu} durchState={durchState} /> : null}
        {s ? (
          <>
            <h4>{tt("Soll")}</h4>
            <p>{pz(s.wert)} {tt("der beauftragten Stunden")}{basis != null ? ` (${h(sollJeGlied(basis, s.wert))})` : ""} · {tt(SOLL_QUELLEN.find((q) => q.key === s.quelle).label)}</p>
            {darf ? (
              <div className="zkp-gesten">
                {s.quelle !== "leitung"
                  ? <button type="button" className="zkp-knopf" data-geste="soll-bestaetigen" disabled={laeuft} onClick={() => geste(`glied:${g.nr}`, "bestaetigen", s.wert)}>{tt("Übernehmen")}</button>
                  : <button type="button" className="zkp-knopf" data-geste="soll-zuruecksetzen" disabled={laeuft} onClick={() => geste(`glied:${g.nr}`, "zuruecksetzen", null)}>{tt("Abgeleiteten Wert nehmen")}</button>}
                <label className="zkp-feld">{tt("Neues Soll")}<input type="text" inputMode="decimal" value={entwurf} placeholder={String(R1(s.wert * 100))} aria-label={tt("Neues Soll in Prozent")}
                  onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} />%</label>
                <button type="button" className="zkp-knopf" data-haupt="" data-geste="soll-ersetzen" disabled={laeuft || !gueltig(entwurf)} title={!laeuft && !gueltig(entwurf) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined}
                  onClick={() => geste(`glied:${g.nr}`, "ersetzen", Number(entwurf.replace(",", ".")) / 100)}>{tt("Ersetzen")}</button>
              </div>
            ) : null}
          </>
        ) : null}
        {meldung ? <p className="zkp-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      </div>
    );
  };

  return (
    <section className="tb-modul zkp" data-design="ja" data-premium="" data-anker="zwilling.stundenkette" aria-label={tt(KP_TITEL)}>
      <style>{CSS}</style>
      <header className="zkp-kopf">
        <div>
          <p className="zkp-auge">{tt("Leitstand")}</p>
          <h2>{tt(KP_TITEL)}</h2>
          <p className="zkp-unter">{tt("Jede beauftragte Stunde auf ihrem Weg bis zur Bilanz — gemessen, nie eingetippt.")}</p>
        </div>
        <div className="zkp-zeit">
          {zeitraum ? <span className="zkp-chip" data-zeitraum="">{tt("Zeitraum")}: {zeitraum.text}</span> : null}
          <span className="zkp-chip" {...(veraltet ? { "data-ton": "warn" } : {})} title={tt("Stand der Messung")}><i className="zkp-punkt" />{tt(rechnung.wahr ? standText(daten.stand, jetzt) : frischeText(f))}{veraltet ? ` · ${tt("veraltet")}` : ""}</span>
        </div>
      </header>

      <ul className="zkp-zahlen" aria-label={tt("Kennzahlen")}>
        <li className="zkp-zahl"><span>{tt("Beauftragt")}</span><b>{h(basis)}</b><small>{zeitraum ? `${zeitraum.kw}, ${zeitraum.bisText || tt("bis heute")}` : tt("im Zeitraum")}{lesbarAn() ? ` · ${tt(messungAn() ? "aus Wochenplan" : "aus Vertrag, sonst Wochenplan")}` : ""}</small></li>
        <li className="zkp-zahl"><span>{tt("Angekommen")}</span><b>{h(letzte ? letzte.wirksam : null)}</b><small>{letzte ? `${tt("bis")} „${tt(letzte.label)}“${basis ? ` · ${pz(letzte.wirksam / basis)}` : ""}${lesbarAn() && basis ? ` · ${basisText(letzte.wirksam, basis, zeitraum ? zeitraum.kw : "")}` : ""}` : tt("nichts gemessen")}</small>{lesbarAn() && letzte ? <small data-lesbar="rahmen">{rahmenText({ von: zeitraum ? zeitraum.von : null, bis: zeitraum ? zeitraum.bis : null, basis, letzte: { nr: letzte.nr, label: letzte.label } })}</small> : null}{offenH > 0 ? <small data-ton="offen">+ {h(offenH)} {tt("noch nicht erfasst")}</small> : null}</li>
        <li className="zkp-zahl" data-ton={luecke > 0 ? "gefahr" : "ok"}><span>{tt("Lücke (festgestellt)")}</span><b>{h(luecke)}</b><small>{luecke > 0 && basis ? `${pz(luecke / basis)} ${tt("der beauftragten Stunden")}${lesbarAn() ? ` · ${basisText(luecke, basis, zeitraum ? zeitraum.kw : "")}` : ""}` : tt("Kein festgestellter Verlust")}</small></li>
        <li className="zkp-zahl" data-ton="engpass"><span>{tt("Engpass")}</span><b>{engpass ? tt(engpass.label) : tt("keiner")}</b><small>{eU ? <><i>{eU.regel === "unter_soll" ? `${h(eU.stunden)} ${tt("unter Soll")}` : `− ${h(eU.stunden)}`}</i> · {tt(ENGPASS_REGEL[eU.regel])}</> : eU === null ? tt("Kein Glied unter seinem Soll") : engpass ? <><i>− {h(engpass.verlust)}</i> · {profilText(engpass.profil)}</> : tt("Kein Glied verliert Stunden")}</small></li>
      </ul>
      {vorwoche ? <p className="zkp-unter" data-vorwoche="">{tt("Vorwoche")} ({vorwoche.kw}, {vorwoche.tage}), {tt("nicht mitgezählt")}: {vorwoche.stunden == null ? tt("nicht gelesen") : vorwoche.stunden > 0 ? <><b>{h(vorwoche.stunden)}</b> {tt("noch offen bei")} „{tt(vorwoche.label)}“</> : tt("nichts mehr offen")}</p> : null}

      <div className="zkp-leib">
      <div className="zkp-weg">
      <div className="zkp-teil-kopf">
        <h3>{tt("Der Weg der Stunden")}</h3>
        <p className="zkp-legende" aria-hidden="true">
          <span><i className="zkp-l-ist" />{tt("Ist")}</span>
          {rechnung.wahr ? <span><i className="zkp-l-offen" />{tt("noch nicht erfasst")}</span> : null}
          <span><i className="zkp-l-verlust" />{tt("Verlust")}</span>
          <span><i className="zkp-l-soll" />{tt("Soll")}</span>
        </p>
      </div>
      <ol className="zkp-fluss" aria-label={tt("Die sieben Glieder")}>
        {kette.glieder.map((g, i) => {
          const s = soll[g.nr];
          const sollH = s && basis != null ? sollJeGlied(basis, s.wert) : null;
          const istEng = kette.engpass === g.nr;
          const leer = !g.gemessen;
          const zuSoll = g.gemessen && sollH ? g.wirksam / sollH : null;
          const vorher = i > 0 ? kette.glieder.slice(0, i).reverse().find((x) => x.gemessen) : null;
          return (
            <li key={g.nr}>
              {i > 0 ? (
                <span className="zkp-drop" data-ton={istEng ? "engpass" : g.gemessen && g.verlust > 0 ? "verlust" : undefined} aria-hidden="true">
                  {g.gemessen ? (g.verlust > 0 ? `− ${h(g.verlust)}${vorher ? ` ${tt("seit")} ${tt(vorher.label)}` : ""}` : tt("kein Verlust")) : ""}
                </span>
              ) : null}
              <button type="button" className="zkp-glied" aria-expanded={offen === g.nr} data-glied={g.key} {...(istEng ? { "data-engpass": "" } : {})} {...(leer ? { "data-leer": "" } : {})}
                onClick={() => { setOffen(offen === g.nr ? null : g.nr); setMeldung(null); setEntwurf(""); }}>
                <span className="zkp-name"><span className="zkp-nr">{g.nr}</span><span><b>{tt(g.label)}</b><small>{profilText(g.profil)}</small></span></span>
                <Balken basis={basis} ist={g.gemessen ? g.wirksam : 0} offen={g.gemessen ? g.offen || 0 : 0} verlust={g.gemessen ? g.verlust : 0} soll={g.nr > 1 ? sollH : null} leer={leer}
                  label={`${tt(g.label)}: ${g.gemessen ? h(g.wirksam) : tt("nicht gemessen")}`} />
                <span className="zkp-zahl2">
                  {g.gemessen ? <b>{h(g.wirksam)}</b> : <b>{tt(g.status === "nicht_erfasst" ? "noch nicht erfasst" : "nicht gemessen")}</b>}
                  {g.gemessen && basis && g.nr > 1 ? <small {...(zuSoll != null ? { "data-ton": zuSoll >= 1 ? "gut" : (g.wirksam + (g.offen || 0)) / sollH >= 1 ? "offen" : "schlecht" } : {})}>{pz(g.wirksam / basis)}{sollH ? ` · ${tt("Soll")} ${pz(s.wert)}` : ""}{lesbarAn() ? ` · ${basisText(g.wirksam, basis)}` : ""}</small> : null}
                  {g.nr === 1 && g.gemessen ? <small>{lesbarAn() ? [tt("Ausgangsmenge"), tt(messungAn() ? "aus Wochenplan" : "aus Vertrag, sonst Wochenplan"), zeitraum ? zeitraum.kw : ""].filter(Boolean).join(" · ") : tt("100 % · Ausgangsmenge")}</small> : null}
                  {leer && g.status === "nicht_erfasst" ? <small>{h(g.offen)} {tt("offen")}</small> : null}
                </span>
                <span className="zkp-fuss">
                  {istEng ? <span className="zkp-marke" data-ton="engpass">{tt("Engpass")}</span> : null}
                  {g.gemessen && g.offen > 0 ? <span className="zkp-marke" data-ton="offen">{h(g.offen)} {tt("noch nicht erfasst")}</span> : null}
                  {leer ? <span className="zkp-marke" data-ton="leer">{tt(g.status === "nicht_erfasst" ? "Einträge stehen noch aus" : g.status === "nicht_gelesen" ? "Quelle nicht gelesen" : "keine Quelle")}</span> : null}
                  {s && g.nr > 1 && sollH != null ? <span className="zkp-marke" {...(s.quelle === "leitung" ? { "data-ton": "leitung" } : {})}>{tt("Soll")} {h(sollH)}{s.quelle === "leitung" ? ` · ${tt("Leitung")}` : ""}</span> : null}
                  <span>{tt(g.modul)}</span>
                </span>
              </button>
              {offen === g.nr ? detail(g) : null}
            </li>
          );
        })}
      </ol>
      {sel ? null : <p className="zkp-hinweis">{tt("Ein Glied antippen: Verlust je Baustelle, Quelle und Soll.")}</p>}
      </div>
      <div className="zkp-seite">

      <div className="zkp-teil-kopf">
        <h3>{tt("Bedingungen")}</h3>
        <p>{zeitraum ? `${zeitraum.zukunft.tage && zeitraum.zukunft.tage !== 28 ? `${tt("nächste")} ${zeitraum.zukunft.tage} ${tt(zeitraum.zukunft.tage === 1 ? "Tag" : "Tage")}` : tt("nächste 4 Wochen")} · ${zeitraum.zukunft.text}` : tt("nächste 4 Wochen")}{blockH > 0 ? ` · ${h(blockH)} ${tt("blockiert")}` : ""}</p>
      </div>
      <ul className="zkp-bed" aria-label={tt("Bedingungen")}>
        {[...blockiert, ...ungemessen].map((b) => (
          <li key={b.key} data-bedingung={b.key} data-status={b.status}>
            <span className="zkp-ampel" aria-hidden="true" />
            <span><b>{tt(b.label)}</b><small>{profilText(b.profil)}{b.grund ? ` · ${tt(b.grund)}` : b.status === "blockiert" ? ` · ${b.faelle} ${tt(b.faelle === 1 ? "Fall" : "Fälle")}` : ""}</small></span>
            <strong>{b.status === "blockiert" ? `${h(b.stunden)} ${tt("blockiert")}` : b.status === "faelle" ? `${b.faelle} ${tt(b.faelle === 1 ? "Fall" : "Fälle")}` : tt("nicht gemessen")}</strong>
          </li>
        ))}
      </ul>
      {inOrdnung.length ? (
        <>
          <button type="button" className="zkp-ok" aria-expanded={okAuf} onClick={() => setOkAuf(!okAuf)}>
            <span className="zkp-ampel" aria-hidden="true" />
            <span>{inOrdnung.length} {tt(inOrdnung.length === 1 ? "Bedingung in Ordnung" : "Bedingungen in Ordnung")}
              <small>{inOrdnung.map((b) => tt(b.label)).join(" · ")}</small></span>
            <i>{tt(okAuf ? "Weniger" : "Alle zeigen")}</i>
          </button>
          {okAuf ? (
            <ul className="zkp-bed" aria-label={tt("Bedingungen in Ordnung")}>
              {inOrdnung.map((b) => (
                <li key={b.key} data-bedingung={b.key} data-status="ok">
                  <span className="zkp-ampel" aria-hidden="true" />
                  <span><b>{tt(b.label)}</b><small>{profilText(b.profil)}</small></span>
                  <strong>{tt("in Ordnung")}</strong>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
      <p className="zkp-hinweis">
        {geprueft ? `${tt("Geprüft an")} ${geprueft.geprueft} ${tt(geprueft.geprueft === 1 ? "geplanten Schicht" : "geplanten Schichten")}${zeitraum ? ` (${zeitraum.zukunft.kw})` : ""} · ` : ""}
        {tt(rechnung.wahr ? standText(daten.stand, jetzt) : frischeText(f))}
        {rechnung.wahr ? ` · ${tt("Lücke = beauftragt minus das letzte gemessene Glied; was noch nicht erfasst ist, zählt nicht als Verlust.")}` : ""}
      </p>
      {conceptResteAn() ? <PremiumSeite daten={daten} heute={heute} von={zeitraum ? zeitraum.von : ""} wahr={!!rechnung.wahr} jetzt={jetzt} durchState={durchState} /> : null}
      </div>
      </div>
    </section>
  );
}
