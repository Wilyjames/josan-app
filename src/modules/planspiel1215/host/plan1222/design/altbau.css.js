// ============================================================
//  PLANSPIEL · PLAN 1222 · DESIGN — la reprise des écrans existants (P1). FORME SEULEMENT, confinée à la porte.
//  R répète .pl-in-app exprès : cette feuille passe devant celles de la ville, de la finition et du design 1218 sans !important.
//  La mise en page suit la largeur de la PORTE (@container), pas celle de la fenêtre : le menu de l'app prend sa place.
//  Base = téléphone ; ≥ 44rem = tablette ; ≥ 62rem = une seule rangée en tête.
// ============================================================
import { ZEICHEN } from "./bauteile.css.js";

const T = '.ps1215-tor.ps1215-tor.ps1215-tor[data-ps-tor="planspiel"]';
const R = `${T} .ps1215 .pl.pl-in-app.pl-in-app.pl-in-app.pl-in-app`;

// 1. les anciennes variables prennent les valeurs des jetons : couleurs, surfaces opaques, une seule ombre
const VARIABLEN = `
${T},${T} .ps1215,${R}{--ps-nacht:var(--psd-grund);--ps-nacht2:var(--psd-flaeche);--ps-glas:var(--psd-flaeche);--ps-kn:var(--psd-hoch);--ps-kn2:var(--psd-druck);--ps-rand:var(--psd-linie);--ps-rand2:var(--psd-rand);--ps-hell:var(--psd-haupt);--ps-cyan:var(--psd-wahl);--ps-hell-tx:var(--psd-haupttx);--ps-gold:var(--psd-stunde);--ps-schatten:var(--psd-schatten);--ps-schatten2:var(--psd-schatten);
--grund:var(--psd-grund);--flaeche:var(--psd-flaeche);--flaeche-hoch:var(--psd-hoch);--linie:var(--psd-linie);--tinte:var(--psd-tinte);--tx-body:var(--psd-text);--tx-muted:var(--psd-leise);--akzent-tx:var(--psd-wahl);
--st-ok:var(--psd-ok);--st-ok-fl:var(--psd-okfl);--st-warn:var(--psd-spaet);--st-warn-fl:var(--psd-spaetfl);--st-gefahr:var(--psd-blockiert);--st-gefahr-fl:var(--psd-blockiertfl);
--pl-glas:var(--psd-flaeche);--pl-glas-dicht:var(--psd-flaeche);--pl-glas-rand:var(--psd-rand);--pl-glas-innen:transparent;--pl-glas-innen-rand:transparent;--pl-glas-schatten:var(--psd-schatten);--pl-unschaerfe:none}`;

// 2. la porte : une rangée (écran, puis Karte / Liste, puis l'état des données) — plus rien n'est posé par-dessus
const TOR = `
${T}{padding:0;border-color:var(--psd-linie);border-radius:var(--psd-r-blatt);background:var(--psd-grund)}
${T}:not(:has(.ps-liste-tor)){padding-top:3.5rem;background:var(--psd-flaeche)}
${T}>.seg2{position:absolute;z-index:3;margin:0!important;top:.375rem;left:.375rem;display:flex;width:13rem;padding:0;gap:0;border-radius:var(--psd-r-knopf);background:transparent;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
${T}>.seg2 button,${T}>.seg2 button.on{flex:1 1 auto;min-height:var(--psd-ziel);padding:0 var(--psd-a2);border-radius:var(--psd-r-knopf);background:transparent;color:var(--psd-leise);font-size:var(--psd-t-neben);font-weight:600;white-space:nowrap;box-shadow:none}
${T}>.seg2 button.on{color:var(--psd-tinte);background:var(--psd-druck)}
${T} .ps-liste-tor{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:0 var(--psd-a3);min-height:3.5rem;padding:.375rem;box-sizing:border-box;border-bottom:1px solid var(--psd-linie);background:var(--psd-flaeche)}
${T} .ps-liste-tor::before{content:"";order:1;flex:none;width:13rem;height:var(--psd-ziel);margin-right:auto}
${T} .ps-liste-tor>*{margin:0}
${T} .ps-liste-tor>:not(.ps-liste-band,.ps-liste-wahl){order:5;flex:0 0 100%;min-width:0}
${T} .ps-liste-band{order:2;padding:0;border:0;background:none;color:var(--psd-leise);font-size:var(--psd-t-neben)}
${T} .ps-liste-band b{padding:0;background:none;font-size:inherit}
${T} .ps-liste-band[data-art="simulation"]{color:var(--psd-tinte)}
${T} .ps-liste-band[data-art="simulation"] b{color:var(--psd-probe);background:none}
${T} .ps-liste-wahl{order:3;gap:0;padding:0;background:none;box-shadow:none;border-radius:var(--psd-r-knopf)}
${T} .ps-liste-wahl button{min-height:var(--psd-ziel);padding:0 var(--psd-a3);border:0;background-color:transparent;border-radius:var(--psd-r-knopf);color:var(--psd-leise);font-weight:600;font-size:var(--psd-t-neben);transition:background-color var(--psd-schnell) var(--psd-kurve),color var(--psd-schnell) var(--psd-kurve)}
${T} .ps-liste-wahl button[aria-pressed="true"]{background:var(--psd-wahlfl);color:var(--psd-wahl)}
${T} :is(.seg2,.ps-liste-wahl) button:focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:-.1875rem}
/* les onglets d'abord, puis l'alarme en une ligne, puis la ville */
${T}>.ps1215-platz{display:flex;flex-direction:column}
${T}>.ps1215-platz>*{min-width:0}
${T}>.ps1215-platz>[data-ps-liste-schicht]{order:-1}
${T} .ps1215-platz>div>.ps-motor[data-motor-kopf]{margin:0!important}
${T} .pm-alarm{margin:0;padding:var(--psd-a2) var(--psd-a4);background:var(--psd-flaeche);border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;color:var(--psd-text);font-size:var(--psd-t-neben);line-height:1.4}
${T} .pm-alarm[data-zustand="alarm"]{background:var(--psd-blockiertfl);border-bottom-color:var(--psd-blockiert);color:var(--psd-tinte)}
${T} .pm-alarm .pm-alarm-kopf{display:flex;flex-wrap:wrap;gap:0 var(--psd-a2);margin:0}
${T} .pm-alarm .pm-alarm-kopf b{color:var(--psd-tinte)}
@media (max-width:47.5rem){${T} .ps-liste-tor:not(:has([data-art="simulation"])) .ps-liste-band{display:none}${T} .ps-liste-tor:has([data-art="simulation"]) .ps-liste-band{flex:1 0 100%;order:4;display:flex;flex-wrap:nowrap;align-items:center;gap:.375rem;min-height:2rem;padding:0;justify-content:flex-start;letter-spacing:-.01em;white-space:nowrap;font-size:var(--psd-t-klein)}}
@media (max-width:23rem){${T}>.seg2{width:12rem}${T} .ps-liste-tor::before{width:12rem}${T} .ps-liste-wahl button{padding:0 var(--psd-a2)}}`;

// 3. la ville : sa hauteur tient dans la fenêtre, la barre des questions est toujours visible
const STADT = `
${R}{container-type:inline-size;height:var(--psd-stadt-h,clamp(26rem,calc(100dvh - 12.25rem),76rem))}
@media (min-width:47.5625rem){${R}{height:var(--psd-stadt-h,clamp(26rem,calc(100dvh - 9.5rem),76rem))}}
${R}.pl-voll{height:100dvh}
${R} .pl-kopf{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--psd-a1) var(--psd-a2);left:.5rem;right:.5rem;top:3.25rem;padding:0;background:none;border:0}
${R} .pl-titel{grid-column:1;grid-row:1;display:flex;flex-direction:row;flex-wrap:wrap;align-items:baseline;justify-content:flex-start;gap:0 var(--psd-a3);align-content:center;justify-self:start;max-width:100%;min-height:calc(var(--psd-ziel) + .125rem);margin:0;padding:0 var(--psd-a3);background:var(--psd-flaeche);border:1px solid var(--psd-linie);border-radius:var(--psd-r-knopf);box-shadow:none}
${R} .pl-titel b{flex:0 0 100%;font-size:var(--psd-t-text);font-weight:700;line-height:1.25;letter-spacing:-.01em;white-space:normal}
@media (max-width:47.5rem){${R} .pl-titel{padding:0 var(--psd-a2)}${R} .pl-titel b{font-size:var(--psd-t-neben)}}
${R} .pl-titel .pl-du{display:none}
${R} .pl-titel .pl-live{margin:0;padding:0;border:0;background:none;font-size:var(--psd-t-klein);line-height:1.4;color:var(--psd-text)}
${R} .pl-werk{position:static;grid-column:2;grid-row:1;display:flex;gap:0;padding:0;background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);box-shadow:none}
${R} .pl-werk :is(.pl-wk,.pl-wk.finden,.pl-wk.voll,.pl-wk.quartiere,.pl-wk-g){position:static;height:var(--psd-ziel);min-width:var(--psd-ziel);width:auto;margin:0;padding:0 var(--psd-a3);border:0;border-radius:0;background:transparent;color:var(--psd-text);font-size:var(--psd-t-neben);font-weight:600;white-space:nowrap;box-shadow:none}
${R} .pl-werk .pl-wk-g{display:none;padding:0;gap:0}
${R} .pl-werk :is(.finden,.voll){padding:0;justify-content:center}
${R} .pl-werk :is(.finden,.voll) span{display:none}
${R} .pl-werk .pl-wk svg{color:var(--psd-leise)}
@media (hover:hover){${R} .pl-werk .pl-wk:hover{background:var(--psd-druck);color:var(--psd-tinte)}}
${R} .pl-zeit{grid-column:1/-1;grid-row:2;width:100%;order:0}
${R} .pl-zeitleiste{width:100%}
${R} .pl-zeitleiste .zqz{width:100%;gap:0;padding:0;background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf)}
${R} .pl-zeitleiste .zqz-pfeil{width:var(--psd-ziel);min-height:var(--psd-ziel);background:transparent;border-radius:0;font-weight:500}
${R} .pl-zeitleiste .zqz-woche{flex:1;flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:0 var(--psd-a2)}
${R} .pl-zeitleiste .zqz-woche b{font-size:var(--psd-t-neben);font-weight:600}
${R} .pl-zeitleiste .zqz-woche small{font-size:var(--psd-t-klein)}
${R} .pl-zeitband{border-radius:var(--psd-r-knopf);box-shadow:none}
${R} :is(.pl-zeitband-q){font-size:var(--psd-t-klein)}
${R} .pl-seit-platz{grid-column:1/-1;grid-row:3;margin:0;min-width:0;width:auto;height:auto;min-height:var(--psd-ziel);max-width:none}
${R} .ps-seit{position:absolute;inset:0 0 auto 0;margin:0;padding:0 var(--psd-a3);background:var(--psd-flaeche);border:1px solid var(--psd-linie);border-radius:var(--psd-r-knopf);color:var(--psd-text);font-size:var(--psd-t-neben);max-height:min(26rem,60dvh);overflow:auto}
${R} .ps-seit .ps-seit-kopf b{font-weight:600}
${R} .ps-seit .ps-seit-zahl{color:var(--psd-leise);white-space:normal;text-align:right}
${R} .ps-seit .ps-seit-gebaeude button{border-radius:var(--psd-r-knopf)}

/* les six questions : des onglets en tête au téléphone (le bouton de l'assistant couvre le bas), une barre en bas ailleurs */
${R} .pl-fragen.pl-fragen{left:0;right:0;top:0;bottom:auto;transform:none;width:auto;max-width:none;display:flex;justify-content:space-between;gap:.25rem;padding:0 .375rem;overflow-x:auto;scrollbar-width:none;background:var(--psd-flaeche);border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;box-shadow:none}
${R} .pl-fragen.pl-fragen button{flex:none;flex-direction:row;height:var(--psd-ziel);min-width:0;padding:0;border-radius:0;background:none;box-shadow:inset 0 -.125rem 0 transparent;color:var(--psd-leise);font-size:var(--psd-t-neben);font-weight:600;letter-spacing:0;transition:color var(--psd-schnell) var(--psd-kurve)}
${R} .pl-fragen.pl-fragen button:is(.an,[aria-pressed="true"]){background:none;color:var(--psd-tinte);box-shadow:inset 0 -.125rem 0 var(--psd-wahl)}
${R} .pl-fragen.pl-fragen button svg{display:none}
@media (hover:hover){${R} .pl-fragen.pl-fragen button:hover{color:var(--psd-tinte)}}

@container (max-width:26rem){
${R} .pl-fragen.pl-fragen{gap:0;padding:0}
${R} .pl-fragen.pl-fragen button{flex:1 0 auto;min-width:0!important;justify-content:center;font-size:var(--psd-t-klein);letter-spacing:-.01em}
${R} .pl-fragen.pl-fragen button+button{border-left:1px solid var(--psd-linie)}
}
@container (min-width:23rem) and (max-width:26rem){${R} .pl-fragen.pl-fragen button{min-width:var(--psd-ziel)!important}}
@container (max-width:22rem){
${R} .pl-titel b{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} .pl-zeitleiste .zqz-woche{flex-wrap:nowrap;white-space:nowrap}
${R} .pl-titel{padding:0 .375rem}
${R} .pl-werk .pl-wk.quartiere{padding:0 var(--psd-a2)}
${R} .pl-zeitleiste .zqz-woche b{font-size:var(--psd-t-klein)}
${R} .pl-zeitleiste .zqz-woche small{font-size:var(--fs-sm,.8125rem)}
${R} .ps-seit .ps-seit-kopf{font-size:var(--psd-t-klein)}
}

@container (min-width:44rem){
${R} .pl-kopf{top:.5rem;grid-template-columns:minmax(0,1fr) auto}
${R} .pl-zeit{grid-column:2;grid-row:1;width:auto}
${R} .pl-zeitleiste .zqz{width:auto}
${R} .pl-werk{grid-row:2;justify-self:start}
${R} .pl-werk .pl-wk-g{display:flex}
${R} .pl-werk .finden{padding:0 var(--psd-a3);min-width:9rem;justify-content:flex-start}
${R} .pl-werk .finden span{display:inline}
${R} .pl-werk>*+*{border-left:1px solid var(--psd-linie)}
${R} .pl-seit-platz{grid-column:2;grid-row:2;width:13.5rem;justify-self:end}
${R} .pl-werk{grid-column:1}
${R} .pl-seit-platz:has([aria-expanded="true"]){width:min(24rem,60%)}
${R} .ps-seit .ps-seit-kopf:not([aria-expanded="true"]){flex-direction:column;align-items:flex-start;justify-content:center;gap:0}
${R} .ps-seit .ps-seit-kopf:not([aria-expanded="true"]) .ps-seit-zahl{text-align:left}
${R} .pl-fragen.pl-fragen{left:50%;right:auto;top:auto;bottom:.75rem;transform:translateX(-50%);width:max-content;gap:0;padding:0;overflow:visible;border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);box-shadow:var(--psd-schatten)}
${R} .pl-fragen.pl-fragen button{padding:0 var(--psd-a3)}
${R} .pl-fragen.pl-fragen button:first-child{border-radius:var(--psd-r-knopf) 0 0 var(--psd-r-knopf)}
${R} .pl-fragen.pl-fragen button:last-child{border-radius:0 var(--psd-r-knopf) var(--psd-r-knopf) 0}
${R} .pl-fragen.pl-fragen button:is(.an,[aria-pressed="true"]){background:var(--psd-wahlfl);color:var(--psd-wahl);box-shadow:none}
${R} .pl-seite:not([hidden])~.pl-fragen.pl-fragen{left:.5rem;transform:none;max-width:calc(100% - min(30rem,46%) - 1.5rem);overflow-x:auto}
${R} .pl-seite:not([hidden])~.pl-fragen.pl-fragen button{padding:0 .1875rem}
}
@container (min-width:62rem){
${R} .pl-kopf{grid-template-columns:minmax(11rem,1fr) auto auto;gap:var(--psd-a3)}
${R} .pl-werk{grid-column:2;grid-row:1}
${R} .pl-zeit{grid-column:3}
${R} .pl-seit-platz{position:absolute;grid-column:1/-1;grid-row:1/-1;justify-self:start;left:0;top:calc(100% + .5rem)}
${R} .pl-fragen.pl-fragen button{padding:0 var(--psd-a4);font-size:var(--psd-t-text)}
${R} .pl-fragen.pl-fragen button svg{display:block}
${R} .pl-seite:not([hidden])~.pl-fragen.pl-fragen button{padding:0 var(--psd-a3);font-size:var(--psd-t-neben)}
${R} .pl-seite:not([hidden])~.pl-fragen.pl-fragen button svg{display:none}
}
@container (min-width:90rem){${R} .pl-titel .pl-du{display:inline;order:3;font-size:var(--psd-t-klein);color:var(--psd-leise)}}`;


// 3b. la ligne fixe du haut (zeile.js) : lieu · semaine · mode et heure · sources. Dessous, une seule zone d'outils.
const ZL = `${R}[data-zeile]`;
const ZEILE = `
${ZL}{--psz-h:2.875rem}
${ZL} .pl-kopf{z-index:10;top:0;left:0;right:0;display:flex;flex-wrap:wrap;align-items:flex-start;align-content:flex-start;justify-content:flex-start;gap:0;pointer-events:none}
${ZL} .pl-kopf>*{pointer-events:auto}
${ZL} .pl-kopf::before{content:"";position:absolute;z-index:-1;inset:0 0 auto;height:var(--psz-h);background:var(--psd-flaeche);border-bottom:1px solid var(--psd-linie);pointer-events:auto}
${ZL} .pl-kopf .pl-titel{position:absolute;width:1px;height:1px;min-height:0;padding:0;border:0;overflow:hidden;clip-path:inset(50%)}
${ZL} :is(.psz-ort,.psz-modus,.psz-quellen){min-height:var(--psd-ziel);margin:0;padding:0 var(--psd-a2);border:0;border-radius:0;background:none;color:var(--psd-tinte);font:inherit;font-size:var(--psd-t-neben);line-height:1.2;text-align:left;cursor:pointer}
${ZL} :is(.psz-ort,.psz-modus,.psz-quellen):focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:-.1875rem}
${ZL} :is(.psz-ort,.psz-modus,.psz-quellen)[aria-expanded="true"]{background:var(--psd-druck)}
@media (hover:hover){${ZL} :is(.psz-ort,.psz-modus,.psz-quellen):hover{background:var(--psd-hoch)}}
${ZL} .psz-ort{order:1;flex:1 1 0;min-width:0;height:var(--psz-h);font-weight:700}
${ZL} .psz-ort span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:break-word;hyphens:auto}
${ZL} .pl-kopf .pl-zeit{order:2;flex:none;width:auto;margin:0}
${ZL} .pl-kopf .pl-zeitleiste{width:auto}
${ZL} .pl-kopf .pl-zeitleiste .zqz{width:auto;height:var(--psz-h);background:none;border:0;border-radius:0}
${ZL} .pl-kopf .pl-zeitleiste .zqz-woche{flex:none;flex-wrap:nowrap;padding:0;white-space:nowrap}
${ZL} .pl-kopf .pl-zeitband{position:absolute;z-index:2;top:calc(var(--psz-h) + 2 * var(--psd-ziel) + 1.125rem);left:.5rem;right:.5rem;width:auto;max-width:34rem}
${ZL} .psz-stand{order:3;flex:none;display:flex;align-items:center;height:var(--psz-h)}
${ZL} .psz-stand:has(>.pl-modus)>.psz-modus{display:none}
${ZL} .psz-modus :is(b,small){display:block;white-space:nowrap}
${ZL} .psz-modus b{font-weight:700}
${ZL} .psz-modus i{margin-right:.25rem;font-style:normal;color:var(--psd-ok)}
${ZL} .psz-modus:not([data-modus="jetzt"]) :is(b,i){color:var(--psd-probe)}
${ZL} .psz-modus small{font-size:var(--psd-t-klein);color:var(--psd-leise);font-variant-numeric:tabular-nums}
${ZL} .psz-modus[data-unterbrochen="ja"] small{color:var(--psd-spaet)}
${ZL} .psz-quellen{order:4;flex:none;height:var(--psz-h);min-width:var(--psd-ziel);display:flex;align-items:center;justify-content:center;gap:.25rem;color:var(--psd-text)}
${ZL} .psz-quellen[hidden]{display:none}
${ZL} .psz-quellen i{font-style:normal;color:var(--psd-ok)}

${ZL} .psz-quellen[data-fehlt="ja"] i,${ZL} .psz-quellen[data-fehlt="nein"] span{display:none}
${ZL} .psz-quellen span{display:block;max-width:2.75rem;font-size:var(--psd-t-klein);line-height:1.25;text-align:center;color:inherit}
${ZL} .psz-quellen[data-fehlt="ja"]{color:var(--psd-spaet)}
${ZL} .psz-ort small{display:block;font-size:var(--psd-t-klein);font-weight:600;color:var(--psd-wahl)}
${ZL} .psz-ort:has(small) span{-webkit-line-clamp:1}
${ZL} .psz-sicht:empty{display:none}
${ZL} .psz-sicht .vm-leiste{flex:none}
${ZL} .psz-sicht .vm-modi.vm-modi{gap:0;padding:0;border:0;border-radius:0;background:none}
${ZL} .psz-sicht .vm-modi.vm-modi button{min-height:var(--psd-ziel);padding:0 var(--psd-a2);border-radius:var(--psd-r-knopf);color:var(--psd-text);font-size:var(--psd-t-neben);font-weight:600}
${ZL} .psz-sicht .vm-modi.vm-modi button[aria-pressed="true"]{background:var(--psd-wahlfl);color:var(--psd-wahl);box-shadow:none}
${ZL} .psz-blatt>.psz-sicht{margin:0 0 var(--psd-a3);padding-bottom:var(--psd-a2);border-bottom:1px solid var(--psd-linie)}
${ZL} .psz-blatt>.psz-sicht .vm-modi.vm-modi{flex-wrap:wrap;margin-left:calc(-1 * var(--psd-a2))}

/* le détail de la ligne : une feuille sous elle, fermée au départ */
${ZL} .psz-blatt{position:absolute;z-index:11;top:calc(var(--psz-h) + .25rem);left:.5rem;right:.5rem;max-width:28rem;max-height:calc(100% - var(--psz-h) - 1rem);overflow:auto;box-sizing:border-box;padding:var(--psd-a3) var(--psd-a4) var(--psd-a4);background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-radius:var(--psd-r-blatt);box-shadow:var(--psd-schatten);color:var(--psd-text);font-size:var(--psd-t-text);line-height:1.45;outline:0}
${ZL} .psz-blatt[hidden]{display:none}
${ZL} .psz-blatt header{display:flex;align-items:center;justify-content:space-between;gap:var(--psd-a2)}
${ZL} .psz-blatt h2{margin:0;font-size:var(--psd-t-titel);color:var(--psd-tinte)}
${ZL} .psz-blatt h3{margin:var(--psd-a4) 0 0;font-size:var(--psd-t-text);color:var(--psd-tinte)}
${ZL} .psz-blatt p{margin:0;font-size:var(--psd-t-neben);color:var(--psd-leise)}
${ZL} .psz-blatt dl{margin:var(--psd-a2) 0 0}
${ZL} .psz-blatt dl>div{display:grid;grid-template-columns:5.5rem minmax(0,1fr);gap:var(--psd-a3);padding:var(--psd-a2) 0;border-bottom:1px solid var(--psd-linie)}
${ZL} .psz-blatt dt{color:var(--psd-leise)}
${ZL} .psz-blatt dd{margin:0;color:var(--psd-tinte)}
${ZL} .psz-blatt small{display:block;font-size:var(--psd-t-neben);color:var(--psd-leise)}
${ZL} .psz-blatt ul{list-style:none;margin:0;padding:0}
${ZL} .psz-blatt li{padding:var(--psd-a2) 0;border-bottom:1px solid var(--psd-linie);overflow-wrap:anywhere}
${ZL} .psz-blatt li b{color:var(--psd-tinte)}
${ZL} .psz-zu{width:var(--psd-ziel);height:var(--psd-ziel);margin-right:-.75rem;border:0;background:none;color:var(--psd-text);font-size:1.25rem;cursor:pointer}
${ZL} .psz-alle{min-height:var(--psd-ziel);margin-top:var(--psd-a3);padding:0 var(--psd-a4);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:none;color:var(--psd-tinte);font:inherit;font-weight:600;cursor:pointer}

/* les outils, une seule zone sous la ligne ; « Seit deinem letzten Blick » y est un bouton, ouvert seulement quand on le touche */
${ZL} .pl-fragen.pl-fragen{top:var(--psz-h)}
${ZL} .pl-kopf::after{content:"";order:5;flex:0 0 100%;height:var(--psd-ziel)}
${ZL} .pl-kopf .pl-werk{order:7;flex:none;margin:.5rem 0 0 .5rem}
${ZL} .pl-kopf .pl-seit-platz{order:8;flex:1 1 0;position:relative;top:auto;left:auto;width:auto;margin:.5rem .5rem 0;min-height:calc(var(--psd-ziel) + .125rem)}
${ZL} .pl-kopf .ps-seit{padding:0 var(--psd-a2)}
${ZL} .ps-seit .ps-seit-kopf:not([aria-expanded="true"]){display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:0;font-size:var(--psd-t-klein);line-height:1.3}
${ZL} .ps-seit .ps-seit-kopf:not([aria-expanded="true"]) .ps-seit-zahl{text-align:left}
${ZL} .pl-kopf:has(.ps-seit [aria-expanded="true"]) .pl-seit-platz{flex:0 0 calc(100% - 1rem);margin-top:.25rem}

/* dans un bâtiment et sous une fiche au téléphone, la ligne reste, les outils de la carte se retirent */
${ZL} .pl-innen{top:calc(var(--psz-h) + 1px)}
${ZL}[data-innen] .pl-kopf>:is(.pl-werk,.pl-seit-platz,.psz-sicht,.psz-sicht.psz-sicht){display:none}
${ZL}[data-innen] .pi-kw{display:none}
/* au téléphone, la fin d'une fiche passe au-dessus du bouton de l'assistant */
@media (max-width:47.5rem){${ZL} .pl-seite .pl-blatt-i.pl-blatt-i{padding-bottom:5rem}}
@media (max-width:47.5rem){${ZL}[data-seite] .pl-kopf{top:0}}

/* ce que la ligne dit déjà ne se répète pas au-dessus de la carte ; dans la liste, tout reste */
${T}:has([data-zeile]) .ps1215-platz:not(:has(.ps1215[style*="none"])) :is(.ps-liste-band[data-art="echt"],.ps-motor[data-motor-kopf="ungelesen"]){display:none}
@container (max-width:26rem){${ZL} .pl-kopf .pl-zeit .zqz-woche :is(b,small){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}${ZL} .pl-kopf .pl-zeit .zqz-woche{position:relative}${ZL} .pl-kopf .pl-zeit .zqz-woche::before{content:var(--psz-kw,"");font-size:var(--psd-t-neben);font-weight:700;color:var(--psd-tinte)}${ZL} .ps-seit .ps-seit-kopf:not([aria-expanded="true"]){letter-spacing:-.015em;line-height:1.2}${ZL} .pl-kopf .ps-seit{padding:0 .375rem}${ZL} :is(.psz-modus,.psz-quellen){padding:0 .25rem}${ZL} .psz-ort{padding:0 0 0 .5rem;letter-spacing:-.01em}}
@container (min-width:44rem){
${ZL} .pl-fragen.pl-fragen{top:auto}
${ZL} :is(.psz-ort,.psz-modus,.psz-quellen){padding:0 var(--psd-a4)}
${ZL} .psz-ort{flex:0 1 auto;max-width:16rem;font-size:var(--psd-t-text)}
${ZL} .psz-modus{display:flex;align-items:center;gap:var(--psd-a2);height:var(--psz-h)}
${ZL} .pl-kopf .pl-zeitband{top:calc(var(--psz-h) + var(--psd-ziel) + 1.125rem)}
${ZL} .psz-modus small{font-size:var(--psd-t-neben)}
${ZL} .psz-quellen .psz-quellen-w.psz-quellen-w{display:inline;max-width:none;font-size:var(--psd-t-neben)}
${ZL} .pl-kopf>:is(.pl-zeit,.psz-stand,.psz-quellen){border-left:1px solid var(--psd-linie)}
${ZL} .psz-blatt{right:auto;width:28rem}
${ZL} .pl-kopf::after{height:0}
${ZL} .pl-kopf .pl-seit-platz{flex:0 0 13.5rem}
${ZL} .pl-kopf:has(.ps-seit [aria-expanded="true"]) .pl-seit-platz{flex:0 0 24rem}
}
/* très large : les outils tiennent dans la ligne même */
@container (min-width:84rem){
${ZL}:not(:has(.pl-kopf>.psz-sicht>*)) .pl-kopf::after{order:7}
${ZL}:not(:has(.pl-kopf>.psz-sicht>*)) .pl-kopf .pl-werk{order:6;margin:0 0 0 auto;border-width:0 0 0 1px;border-radius:0;background:none}
}
@container (min-width:64rem){${ZL} .pl-kopf>.psz-sicht{order:4;flex:0 0 auto;display:flex;align-items:center;height:var(--psz-h);margin-left:auto;padding:0 .25rem}}`;

// 4. le panneau : un seul cadre ; dedans, des filets. Titre, contenu, gestes.
const BLATT = `
${R} .pl-seite{top:auto;left:0;right:0;bottom:0;width:auto;height:min(66%,34rem);background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-width:1px 0 0;border-radius:var(--psd-r-blatt) var(--psd-r-blatt) 0 0;box-shadow:var(--psd-schatten);backdrop-filter:none;-webkit-backdrop-filter:none}
${R} .pl-seite.klein{height:5.75rem}
@media (max-width:47.5rem){${R} .pl-griff~* .pl-blatt-k{padding-top:0;margin-top:-.375rem}}
@container (min-width:44rem){${R} .pl-seite{top:var(--pl-oben,4rem);left:auto;right:.5rem;bottom:.5rem;width:min(30rem,46%);height:auto;border-width:1px;border-radius:var(--psd-r-blatt)}}
@media (max-width:47.5rem){${R}[data-seite] :is(.pl-titel,.pl-werk,.pl-seit-platz){display:none}${R}[data-seite] .pl-kopf{top:3rem}}
${R} .pl-blatt-k{gap:var(--psd-a2);padding:var(--psd-a3) var(--psd-a2) var(--psd-a2) var(--psd-a4);border:0}
${R} .pl-blatt-t{min-width:0}
${R} :is(.pl-fam,.pl-eyebrow,.pl-h4,.pl-haupt-k,.pl-probe-k,.pl-start-k,.pl-kreis span,.pl-wirk thead th){text-transform:none;letter-spacing:0;font-size:var(--psd-t-neben);font-weight:600;color:var(--psd-leise)}
${R} .pl-frage .pl-fam{display:none}
${R} .pl-blatt-t h2{margin:0;font-size:var(--psd-t-blatt);line-height:1.2;font-weight:700;letter-spacing:-.015em;color:var(--psd-tinte);overflow-wrap:anywhere;text-wrap:balance}
${R} .pl-blatt-t p{margin:var(--psd-a1) 0 0;font-size:var(--psd-t-neben);line-height:1.45;color:var(--psd-leise)}
${R} .pl-zu{width:var(--psd-ziel);height:var(--psd-ziel);margin:-.375rem 0 0;border:0;border-radius:var(--psd-r-knopf);background:none;color:var(--psd-text)}
${R} .pl-blatt-i{padding:var(--psd-a3) var(--psd-a4) var(--psd-a5);scrollbar-color:var(--psd-rand) transparent}
${R} .pl-blatt-i>:first-child{margin-top:0}
${R} .pl-blatt-f{padding:var(--psd-a2) var(--psd-a4);gap:var(--psd-a2);background:var(--psd-flaeche);border-top:1px solid var(--psd-linie)}
${R} .pl-blatt-f .pl-app{font-size:var(--psd-t-klein)}
${R} .pl-reiter{display:flex;flex-wrap:nowrap;justify-content:flex-start;gap:var(--psd-a4);padding:0 var(--psd-a4);overflow-x:auto;scrollbar-width:none;background:none;border-bottom:1px solid var(--psd-linie)}
${R} .pl-reiter :is(button,button.an,button:hover){flex:none;min-height:var(--psd-ziel);padding:0;border-radius:0;font-size:var(--psd-t-neben);font-weight:600;color:var(--psd-leise);border-bottom:.125rem solid transparent;background:none}
${R} .pl-reiter button.an{color:var(--psd-tinte);border-bottom-color:var(--psd-wahl)}
${R} .pl-reiter em{padding:0;background:none;font-size:var(--psd-t-klein);color:var(--psd-leise)}

/* textes : 15 pour lire, 13 pour l'appoint, jamais moins de 12 */
${R} :is(.pl-satz,.pl-sp-i p){margin:0 0 var(--psd-a3);font-size:var(--psd-t-text);line-height:1.5;color:var(--psd-text);max-width:62ch}
${R} :is(.pl-satz.klein,.pl-hinweis,.pl-st-h,.pl-wer,.pl-ortim){font-size:var(--psd-t-neben);line-height:1.5;color:var(--psd-leise)}
${R} .pl-h4{margin:var(--psd-a5) 0 var(--psd-a1);font-size:var(--psd-t-text);font-weight:700;color:var(--psd-tinte)}
${R} .pl-h5{font-size:var(--psd-t-neben);color:var(--psd-tinte)}
${R} .pl-seite :is(.pl-herkunft,.neu,.pl-wirk,.pl-kz span,.pl-ziel span,.pl-vz span,.pl-grenze span,.pl-ber-k em,.pl-leiter em,.pl-schritte em){font-size:var(--psd-t-klein);line-height:1.45}

/* valeurs : le nom à gauche, la valeur à droite, un filet */
${R} .pl-dl{display:block;margin:0 0 var(--psd-a3)}
${R} .pl-dl>div{display:grid;grid-template-columns:minmax(7rem,34%) minmax(0,1fr);gap:var(--psd-a3);padding:var(--psd-a2) 0;border-bottom:1px solid var(--psd-linie)}
${R} .pl-dl>div:last-child{border-bottom:0}
${R} .pl-dl dt{font-size:var(--psd-t-neben);line-height:1.5;color:var(--psd-leise)}
${R} .pl-dl dd{font-size:var(--psd-t-neben);line-height:1.5;font-weight:500;color:var(--psd-tinte);font-variant-numeric:tabular-nums}
${R} .pl-dl:not(:has(>div)){display:grid;grid-template-columns:minmax(7rem,34%) minmax(0,1fr);gap:var(--psd-a2) var(--psd-a3)}
${R} .pl-kreis{gap:0;margin:0 0 var(--psd-a4);border-block:1px solid var(--psd-linie)}
${R} .pl-kreis>div{padding:var(--psd-a3) var(--psd-a3) var(--psd-a3) 0;background:none;border:0;border-radius:0}
${R} .pl-kreis>div:nth-child(even){padding-left:var(--psd-a3);border-left:1px solid var(--psd-linie)}
${R} .pl-kreis>div:nth-child(n+3){border-top:1px solid var(--psd-linie)}
${R} .pl-kreis b{font-size:var(--psd-t-titel);font-variant-numeric:tabular-nums}
${R} .pl-kreis em{font-size:var(--psd-t-klein);color:var(--psd-leise)}

/* listes : des lignes. Un complément court reste à droite, un long passe dessous. */
${R} .pl-liste{gap:0;margin:0 0 var(--psd-a3)}
${R} :is(.pl-z,.pl-kn.pl-z,.pl-dz,.pl-blatt .pl-dz,.pl-frage .pl-dz){min-height:var(--psd-ziel);padding:var(--psd-a2) 0;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;background:none;color:var(--psd-tinte);font-size:var(--psd-t-text);font-weight:500;text-align:left}
${R} .pl-z:not(.pl-wenn-z){display:flex;flex-wrap:wrap;align-items:baseline;align-content:center;gap:.125rem var(--psd-a3)}
${R} .pl-z:not(.pl-wenn-z)>span{flex:1 1 11rem;min-width:0;line-height:1.4;overflow-wrap:anywhere}
${R} .pl-z:not(.pl-wenn-z)>em{flex:0 1 auto;max-width:100%;text-align:left;font-size:var(--psd-t-neben);line-height:1.45;font-weight:400;color:var(--psd-leise)}
${R} :is(.pl-z,.pl-dz):last-child{border-bottom:0}
@media (hover:hover){${R} :is(button.pl-z,button.pl-dz,.pl-kn.pl-z):hover{background:var(--psd-hoch);border-color:var(--psd-linie);box-shadow:-.5rem 0 0 var(--psd-hoch),.5rem 0 0 var(--psd-hoch)}}
${R} .pl-z.dringend{background:none}
${R} .pl-z.dringend em{color:var(--psd-blockiert)}
${R} .pl-z.lohn{color:var(--psd-leise)}
${R} .pl-dz span span{font-size:var(--psd-t-neben);color:var(--psd-text)}
${R} .pl-dz b{font-size:var(--psd-t-text);font-weight:600}
${R} .pl-dz em{font-size:var(--psd-t-neben)}
${R} :is(.pl-dran,.pl-dran.leer,.pl-dran.bald){margin:0 0 var(--psd-a4);padding:var(--psd-a3) 0 0;background:none;border:0;border-top:1px solid var(--psd-linie);border-radius:0}
${R} :is(.pl-dran,.pl-dran.leer,.pl-dran.bald) h4{font-size:var(--psd-t-text);color:var(--psd-tinte)}
${R} :is(.pl-dran,.pl-dran.leer,.pl-dran.bald) h4 em{font-size:var(--psd-t-neben);color:var(--psd-leise)}
${R} .pl-fach{margin:0;border:0;border-top:1px solid var(--psd-linie);border-radius:0;background:none}
${R} .pl-fach-k{padding:var(--psd-a2) 0;font-size:var(--psd-t-text);font-weight:600}
${R} .pl-fach-k:hover{background:none}
${R} .pl-fach-k em{font-size:var(--psd-t-neben);font-weight:400;color:var(--psd-leise);white-space:normal;text-align:right}
${R} .pl-fach-i{padding:0 0 var(--psd-a3)}
${R} :is(.pl-ich,.pl-haupt,.pl-st-i,.pl-schutz,.pl-nurlesen){margin:0 0 var(--psd-a3);padding:var(--psd-a3) 0;background:none;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0}
${R} .pl-ich>i{width:.1875rem;border-radius:0}
${R} .pl-ich span{font-size:var(--psd-t-neben)}
${R} .pl-schritte li{background:none;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;padding-left:2.25rem}
${R} .pl-schritte li::before{left:0;background:var(--psd-druck);color:var(--psd-tinte);font-weight:600}
${R} .pl-schritte :is(b,span){font-size:var(--psd-t-neben)}
${R} .pl-wenn-k{padding:var(--psd-a4) 0;border-top:1px solid var(--psd-linie)}
${R} .pl-wenn-z .pl-wenn-w{padding:0;margin-top:.125rem;background:none;border:0;font-size:var(--psd-t-neben)}

${R} .pl-bau-kw{gap:0;margin:0 0 var(--psd-a3);padding:0;background:none;border:0;border-block:1px solid var(--psd-linie);border-radius:0}
${R} .pl-bau-kw .pl-kn.klein:not(.pl-z){border:0}
${R} .pl-bau-kw .pl-bau-kw-t{flex-direction:row;justify-content:center;align-items:baseline;gap:var(--psd-a2)}
${R} .pl-bau-kw b{font-size:var(--psd-t-text);color:var(--psd-tinte)}
${R} .pl-bau-kw small{font-size:var(--psd-t-neben)}
${R} .pl-bau-z .pl-bau-n small{font-size:var(--psd-t-neben);line-height:1.45;color:var(--psd-leise)}
${R} .pl-z .pl-bau-st{padding:0;background:none;font-size:var(--psd-t-neben);font-weight:600}
${R} .pl-z .pl-bau-st.offen{color:var(--psd-spaet)}

/* étiquettes : la couleur dit l'état, pas la forme */
${R} .pl-pille{padding:.125rem var(--psd-a2);border:0;border-radius:var(--psd-r-klein);background:var(--psd-hoch);color:var(--psd-text);font-size:var(--psd-t-klein);font-weight:600;white-space:normal}
${R} .pl-pille.gut{background:var(--psd-okfl);color:var(--psd-ok)}
${R} .pl-pille.wartet{background:var(--psd-spaetfl);color:var(--psd-spaet)}
${R} .pl-pille:is(.hakt,.stoer){background:var(--psd-blockiertfl);color:var(--psd-blockiert)}
${R} .pl-pille.gold{background:var(--psd-hoch);color:var(--psd-stunde)}

/* boutons, champs, réglages : 44 px, un seul rayon */
${R} :is(.pl-kn,.pl-kn.klein,.pl-chip,.pl-wahl button):not(.pl-z){min-height:var(--psd-ziel);padding:var(--psd-a2) var(--psd-a3);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:none;color:var(--psd-tinte);font-size:var(--psd-t-neben);font-weight:600;box-shadow:none;transform:none}
${R} .pl-kn.haupt:not(.pl-z){background:var(--psd-haupt);border-color:var(--psd-haupt);color:var(--psd-haupttx)}
${R} .pl-kn.haupt:not(.pl-z) svg{color:inherit}
@media (hover:hover){${R} :is(.pl-kn,.pl-chip,.pl-wahl button):not(.pl-z,.haupt,.an,.zu):hover{background:var(--psd-hoch)}${R} .pl-kn.haupt:not(.pl-z):hover{background:var(--psd-hauptdruck)}}
${R} .pl-kn[disabled]{opacity:1;color:var(--psd-leise);border-color:var(--psd-linie);background:var(--psd-hoch)}
${R} .pl-wahl button.an{background:var(--psd-wahlfl);border-color:var(--psd-wahl);color:var(--psd-wahl)}
${R} .pl-wahl button.an.probe{background:var(--psd-probefl);border-color:var(--psd-probe);color:var(--psd-probe)}
${R} .pl-wahl button.zu{border-color:var(--psd-linie);color:var(--psd-leise)}
${R} .pl-such{min-height:var(--psd-ziel);background:var(--psd-grund);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);font-size:max(1rem,var(--psd-t-text))}
${R} .pl-such:focus{outline:.125rem solid var(--psd-wahl);outline-offset:-1px}
${R} .pl-pm{width:var(--psd-ziel);height:var(--psd-ziel);background:none;border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf)}
${R} .pl-stell{grid-template-columns:var(--psd-ziel) minmax(0,1fr) var(--psd-ziel) auto;gap:var(--psd-a3)}
${R} .pl-info{width:var(--psd-ziel);height:var(--psd-ziel);border:0;font-style:normal;color:var(--psd-wahl);font-size:var(--psd-t-neben)}
${R} .pl-st{padding:var(--psd-a3) 0;border-color:var(--psd-linie)}
${R} .pl-st-k b{font-size:var(--psd-t-text)}
${R} .pl-leiter{gap:0}
${R} .pl-leiter button{padding:var(--psd-a3) 0;background:none;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0}
${R} .pl-leiter button.an{background:var(--psd-wahlfl);box-shadow:-.5rem 0 0 var(--psd-wahlfl),.5rem 0 0 var(--psd-wahlfl)}
${R} .pl-leiter button.an>b{background:var(--psd-wahl);color:var(--psd-haupttx)}
${R} .pl-probe{padding:var(--psd-a3);background:var(--psd-probefl);border:0;border-radius:var(--psd-r-knopf)}
${R} .pl-nein{background:none;border:0;padding:0;color:var(--psd-blockiert)}

/* légende, mot de départ, lecteur, recherche */
${R} :is(.pl-zeichen,.pl-start,.pl-spiel,.pl-dialog,.pl-sagen,.pl-tipp){background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-radius:var(--psd-r-blatt);box-shadow:var(--psd-schatten);backdrop-filter:none;-webkit-backdrop-filter:none}
/* Einstellen : l'accès au Steuerpult, et son arrivée sous l'en-tête de l'app */
${R} .e22-pult{margin-top:var(--psd-a5);padding-top:var(--psd-a4);border-top:1px solid var(--psd-linie)}
${T} .ps-pult{scroll-margin-top:.5rem}
${T} .ps-pult h3:focus{outline:none}
/* de loin, l'écriture au sol passe sous les étiquettes : elle attend qu'on approche (la règle de la ville pour ses petits textes) */
${R} .pl-svg[data-lod="a"] .t-boden{display:none}
/* « Zeichen » ouvert : une colonne étroite, un domaine par ligne, au lieu d'un tiers de la ville */
${R} .pl-zeichen[open]{width:20rem;max-width:calc(100% - 1rem)}
${R} .pl-zeichen .pl-sinn-wahl{display:block}
${R} .pl-zeichen .pl-sinn-wahl .pl-fluss-dim{display:flex;width:100%;min-height:var(--psd-ziel);align-items:center;padding:0;background:none;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;font-size:var(--psd-t-neben)}
${R} .pl-zeichen .pl-sinn-wahl .pl-fluss-dim span{flex:1;justify-content:space-between;gap:var(--psd-a2)}
/* au téléphone : une feuille courte en bas, les domaines sur une ligne qui glisse ; la ville se place au-dessus (anpassen.js) */
@media (max-width:47.5rem){
${R} .pl-zeichen.pl-zeichen[open]{left:0;right:0;bottom:0;width:auto;max-width:none;max-height:13rem;overflow:auto;border-width:1px 0 0;border-radius:var(--psd-r-blatt) var(--psd-r-blatt) 0 0}
${R} .pl-zeichen[open] .pl-sinn-wahl{display:flex;flex-wrap:nowrap;gap:var(--psd-a4);overflow-x:auto;scrollbar-width:none}
${R} .pl-zeichen[open] .pl-sinn-wahl .pl-fluss-dim{flex:none;width:auto;border:0;white-space:nowrap}
${T} .pm-alarm{padding:var(--psd-a1) var(--psd-a3);font-size:var(--psd-t-klein)}
${T} .pm-alarm[data-zustand="ungelesen"] .pm-alarm-kopf b{display:none}
}
${R} .pl-zeichen summary{min-height:var(--psd-ziel);text-transform:none;letter-spacing:0;font-size:var(--psd-t-neben);font-weight:600;color:var(--psd-text)}
${R} .pl-ich-k{background:none;border-color:var(--psd-linie);border-radius:var(--psd-r-knopf)}
${R} .pl-ich-k span{font-size:var(--psd-t-klein)}
@container (min-width:44rem){${R} .pl-zeichen{bottom:4.25rem;left:.5rem}${R} .pl-start{left:.5rem;bottom:7.75rem}}

/* clavier et calme */
${R} :is(button,summary,[tabindex],input,a):focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:-.125rem;border-radius:var(--psd-r-klein);box-shadow:none}
@media (prefers-reduced-motion:reduce){${R} *,${R} *::before,${R} *::after{transition-duration:.01ms;animation:none}}`;

// 5. « Einstellen » (host/einstellen) : ses couleurs crème sont écrites EN LIGNE — seul !important les reprend, ici et nulle part ailleurs
const E = `${R} [data-einstellen]`;
const EINSTELLEN = `
${E}{background:none!important;border:0!important;border-radius:0!important;padding:0!important;gap:0!important;color:var(--psd-text)!important}
${E} p{color:var(--psd-text)!important;margin:0 0 var(--psd-a2)!important;max-width:62ch}
${E}>p:first-of-type{font-size:var(--psd-t-text)!important;color:var(--psd-tinte)!important}
${E} :is(p[style*="fs-md"],small,span[style*="fs-md"]){font-size:var(--psd-t-neben)!important;color:var(--psd-leise)!important;line-height:1.45}
${E} button{min-height:var(--psd-ziel);background:none!important;border:1px solid var(--psd-rand)!important;border-radius:var(--psd-r-knopf)!important;color:var(--psd-tinte)!important}
${E} button[aria-pressed="true"]{background:var(--psd-wahlfl)!important;border-color:var(--psd-wahl)!important;color:var(--psd-wahl)!important}
${E} button:is([data-ja],[data-bestaetigen]):not(:disabled){background:var(--psd-haupt)!important;border-color:var(--psd-haupt)!important;color:var(--psd-haupttx)!important}
${E} button:is(:disabled,[aria-disabled="true"]){background:var(--psd-hoch)!important;border-color:var(--psd-linie)!important;color:var(--psd-leise)!important}
${E}:not([data-key])>button{padding:var(--psd-a2) 0!important;background:none!important;border:0!important;border-bottom:1px solid var(--psd-linie)!important;border-radius:0!important;line-height:1.4!important}
${E}:not([data-key])>button i{display:none!important}
${E} input{min-height:var(--psd-ziel);background:var(--psd-grund)!important;border:1px solid var(--psd-rand)!important;border-radius:var(--psd-r-knopf)!important;color:var(--psd-tinte)!important}
${E} [role="status"]{color:var(--psd-tinte)!important;font-weight:600}
${E} :is([data-probe-satz],[role="alertdialog"]){background:var(--psd-probefl)!important;border:0!important;border-radius:var(--psd-r-knopf)!important;padding:var(--psd-a3)!important;color:var(--psd-tinte)!important}
${E}[data-key]>*{margin-bottom:var(--psd-a3)!important}`;

// 6. la vue Liste et le Steuerpult (sous la ville) : des lignes, un cadre au plus
const L = `${T} .ps-liste.ps-liste`, U = `${T} .ps-pult.ps-pult`;
const LISTE = `
${L}{padding:var(--psd-a4);background:var(--psd-flaeche);border:0;border-radius:0;color:var(--psd-text)}
${L} h3{font-size:var(--psd-t-blatt);line-height:1.2;color:var(--psd-tinte)}
${L} .pl-unter{max-width:62ch;color:var(--psd-leise);font-size:var(--psd-t-neben)}
${L} .pl-reihe{gap:var(--psd-a2);margin:0 0 var(--psd-a3)}
${L} .pl-reihe>span{font-size:var(--psd-t-neben);color:var(--psd-leise)}
${L} button.kn{min-height:var(--psd-ziel);min-width:var(--psd-ziel);background:none;border:1px solid var(--psd-linie);border-radius:var(--psd-r-knopf);color:var(--psd-text);font-size:var(--psd-t-neben);font-weight:600}
${L} button.kn[aria-pressed="true"]{background:var(--psd-wahlfl);border-color:var(--psd-wahl);color:var(--psd-wahl)}
${L} button.kn em{font-style:normal;font-weight:400;opacity:1}
${L} .pl-kwwahl{padding:0;background:none;border:0}
${L} .pl-kwwahl b{color:var(--psd-tinte)}
${L} input[type="search"]{min-height:var(--psd-ziel);background:var(--psd-grund);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);font-size:max(1rem,var(--psd-t-text))}
${L} ul{gap:0;margin:0}
${L} li{border-top:1px solid var(--psd-linie)}
${L} .pl-zeile{grid-template-columns:1rem minmax(0,1fr) auto;gap:.125rem var(--psd-a3);padding:var(--psd-a3) 0;background:none;border:0;border-radius:0}
${L} .pl-zeile i{align-self:start;width:.75rem;height:.75rem;margin:.375rem 0 0;border-radius:0;font-size:0;background:var(--psd-neutral);-webkit-mask:var(--l-z) center/contain no-repeat;mask:var(--l-z) center/contain no-repeat;--l-z:${ZEICHEN.neutral}}
${L} .pl-zeile[data-zustand="ok"] i{background:var(--psd-ok);--l-z:${ZEICHEN.ok}}
${L} .pl-zeile:is([data-zustand="offen"],[data-zustand="fuer_mich"]) i{background:var(--psd-spaet);--l-z:${ZEICHEN.spaet}}
${L} .pl-zeile b{font-size:var(--psd-t-text);color:var(--psd-tinte)}
${L} .pl-zeile small{font-size:var(--psd-t-neben);line-height:1.5;color:var(--psd-leise)}
${L} .pl-zeile .pl-wort{color:var(--psd-text)}
${L} .pl-zeile em{font-size:var(--psd-t-neben);color:var(--psd-leise)}
@media (hover:hover){${L} .pl-zeile:not([aria-disabled="true"]):hover{background:var(--psd-hoch)}}
${T}>:not(.seg2):not(.ps1215-platz){margin:0}
${U}{padding:var(--psd-a5) var(--psd-a4);background:var(--psd-flaeche);border:0;border-top:1px solid var(--psd-linie);border-radius:0;color:var(--psd-text)}
${U} h3{font-size:var(--psd-t-blatt);line-height:1.2;letter-spacing:-.015em;color:var(--psd-tinte)}
${U} h4{margin:0;font-size:var(--psd-t-text);color:var(--psd-tinte)}
${U} .pp-unter{max-width:72ch;font-size:var(--psd-t-neben);line-height:1.5;color:var(--psd-leise)}
${U} .pp-chips{gap:var(--psd-a1) var(--psd-a4)}
${U} .pp-motorchip{padding:0;border:0;background:none;font-size:var(--psd-t-neben);color:var(--psd-text);white-space:normal}
${U} .pp-kacheln{gap:0;margin-bottom:var(--psd-a4);border-block:1px solid var(--psd-linie)}
${U} .pp-kachel{padding:var(--psd-a3) var(--psd-a3) var(--psd-a3) 0;background:none;border:0;border-radius:0}
${U} .pp-kachel b{font-size:var(--psd-t-blatt);color:var(--psd-tinte);font-variant-numeric:tabular-nums}
${U} .pp-kachel span{font-size:var(--psd-t-neben);color:var(--psd-leise)}
${U} .pp-regeln{padding:var(--psd-a4) 0;margin:0;background:none;border:0;border-top:1px solid var(--psd-linie);border-radius:0}
${U} .pp-stopp-raster{gap:0 var(--psd-a5)}
${U} .pp-stopp{padding:var(--psd-a2) 0;background:none;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0}
${U} .pp-stopp b{font-size:var(--psd-t-text);font-weight:600;hyphens:auto}
${U} .pp-stopp small{font-size:var(--psd-t-klein);color:var(--psd-leise)}
${U} :is(.pp-knopf,.pp-stufen button,.pp-filter button,.pp-mehr,.pp-reiter button){min-height:var(--psd-ziel);min-width:var(--psd-ziel);background:none;border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);color:var(--psd-tinte);font-size:var(--psd-t-neben);font-weight:600}
${U} .pp-knopf.stopp{border-color:var(--psd-blockiert);color:var(--psd-blockiert)}
${U} .pp-knopf.haupt{background:var(--psd-haupt);border-color:var(--psd-haupt);color:var(--psd-haupttx)}
${U} :is(.pp-knopf,.pp-stufen button):disabled{opacity:1;background:var(--psd-hoch);border-color:var(--psd-linie);color:var(--psd-leise)}
${U} :is(.pp-stufen,.pp-filter,.pp-reiter) button:is([aria-pressed="true"],.an){background:var(--psd-wahlfl);border-color:var(--psd-wahl);color:var(--psd-wahl)}
${U} .pp-reiter em{opacity:1;font-weight:400}
${U} input{min-height:var(--psd-ziel);background:var(--psd-grund);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);color:var(--psd-tinte);font-size:max(1rem,var(--psd-t-text))}
${U} .pp-liste{gap:0}
${U} .pp-zeile{padding:var(--psd-a3) 0;background:none;border:0;border-top:1px solid var(--psd-linie);border-radius:0}
${U} .pp-titel{min-height:var(--psd-ziel);font-size:var(--psd-t-text);font-weight:600;color:var(--psd-tinte)}
${U} :is(.pp-meta,.pp-schritte,.pp-hinweis,.pp-stufen){font-size:var(--psd-t-neben);line-height:1.5}
@media (max-width:47.5rem){${U} .pp-reiter{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:calc(-1*var(--psd-a4));padding-inline:var(--psd-a4)}${U} .pp-reiter button{flex:none}}
:is(${L},${U}) :is(button,input,summary):focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}`;

// 7. les intérieurs : une rangée de tête, le dessin sans cadre dans un cadre
const INNEN = `
${R} .pi-innen{padding:0;color:var(--psd-text);font-size:var(--psd-t-text)}
${R} .pu-huelle{margin:0}
${R} .pi-rahmen{max-width:none;gap:0}
${R} .pi-leiste{flex-wrap:nowrap;gap:var(--psd-a2);padding:var(--psd-a1) var(--psd-a2);background:var(--psd-flaeche);border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;overflow-x:auto;scrollbar-width:none}
${R} .pi-leiste>*{flex:none}
${R} .pi-pfad{flex:1 1 auto;flex-wrap:nowrap;min-width:max-content}
${R} .pli-rumpf{padding:0}
@media (max-width:47.5rem){${R} .pi-pfad>:not(:last-child),${R} .pi-pfad .pi-sep{display:none!important}}
${R} .pi-krumel{padding:0 var(--psd-a1);font-size:var(--psd-t-text);white-space:nowrap}
${R} :is(.pi-knopf,.pu-reiter button,.pu-fiche button){min-height:var(--psd-ziel);padding:0 var(--psd-a3);background:none;border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);color:var(--psd-tinte);font-size:var(--psd-t-neben);font-weight:600}
${R} .pli-kn{min-height:var(--psd-ziel);padding:0 var(--psd-a3);background:none;border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);color:var(--psd-tinte);font-size:var(--psd-t-neben);font-weight:600}
${R} .ps-as{margin:0;padding:var(--psd-a4);border:0;border-top:1px solid var(--psd-linie);border-radius:0}
${R} .ps-as :is(h2,h3){font-size:var(--psd-t-text)}
${R} .ps-as :is(p,ul,label,b){font-size:var(--psd-t-neben);line-height:1.5}
${R} .ps-as :is(.ps-as-reihe button,.ps-as-form button,.ps-as-form input){border-radius:var(--psd-r-knopf);border-color:var(--psd-rand);font-size:var(--psd-t-neben)}
${R} .ps-as .ps-as-form input{font-size:max(1rem,var(--psd-t-text))}
${R} :is(.ps-as-antwort,.ps-as-aus){padding:var(--psd-a3) 0 0;border:0;border-top:1px solid var(--psd-linie);border-radius:0}
${R} .pi-kw{padding:0;border:0;font-family:var(--jf);font-size:var(--psd-t-neben);color:var(--psd-leise);font-variant-numeric:tabular-nums}
${R} .pu-real{margin:0;padding:var(--psd-a3) var(--psd-a4);background:none;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;font-size:var(--psd-t-neben);color:var(--psd-leise)}
${R} .pu-bild{margin:0;border:0;border-radius:0}
${R} .pu-reiter{border-radius:var(--psd-r-knopf);background:none;border:0;padding:0}
${R} .pu-reiter button[aria-selected=true]{background:var(--psd-wahlfl);border-color:var(--psd-wahl);color:var(--psd-wahl)}
${R} .pu-fiche{padding:var(--psd-a4);background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-radius:var(--psd-r-blatt)}
${R} .pu-fiche h3{font-size:var(--psd-t-blatt);color:var(--psd-tinte)}
${R} .pi-karte{padding:var(--psd-a3) 0;background:none;border:0;border-top:1px solid var(--psd-linie);border-radius:0}
${R} .pi-rahmen>.pi-karten{padding-inline:var(--psd-a4);column-gap:var(--psd-a5)}
${R} :is(.pi-kopf,details.pi-teil){padding-inline:var(--psd-a4);background:none;border:0;border-bottom:1px solid var(--psd-linie);border-radius:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
${R} .pi-zahl{padding:0 var(--psd-a4) 0 0;background:none;border:0}
${R} .pi-art{text-transform:none;letter-spacing:0;font-size:var(--psd-t-neben)}
${R} .pi-link{border-radius:var(--psd-r-knopf);font-size:var(--psd-t-neben)}
/* le bâtiment dessiné : d'abord lui, bord à bord ; ce qui l'accompagne suit dessous, avec une marge */
${R} .pi-innen[data-einsatzmodell] .pi-rahmen>.vp-oben{order:1}
${R} .pi-innen .el>.el-kopf{flex-wrap:wrap;align-items:center;gap:var(--psd-a3);margin:0;padding:var(--psd-a3) var(--psd-a4)}
${R} .pi-innen .el>.el-kopf>div:first-child{flex:1 1 10.5rem;min-width:0}
${R} .pi-innen .el>.el-kopf p{font-size:var(--psd-t-neben);color:var(--psd-leise)}
${R} .pi-innen .el>.el-kopf h2{font-size:var(--psd-t-titel);line-height:1.25}
${R} .el .gb-werkzeug{flex:none}
${R} .el .gb-zoom{gap:0;background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf)}
${R} .el .gb-zoom button{padding:0 var(--psd-a2);text-align:center;justify-content:center;background:none;border:0;border-radius:var(--psd-r-knopf);font-size:var(--psd-t-neben);font-weight:600}
${R} .el .gb-zoom button+button{border-left:1px solid var(--psd-linie);border-radius:0}
${R} .el .gb-zoom button[aria-pressed="true"]{color:var(--psd-wahl)}
${R} .el :is(.gb-halt,.gb-gestern){border-radius:var(--psd-r-knopf);border-color:var(--psd-rand);background:none;font-size:var(--psd-t-neben);font-weight:600}
${R} .el .gb-rahmen{border-width:1px 0;border-color:var(--psd-linie);border-radius:0}
${R} .pi-innen .el>:is(.gb-namen,.el-fuss){margin-inline:var(--psd-a4)}
${R} .pli-seite{background:var(--psd-flaeche);border-color:var(--psd-linie)}
@media (min-width:47.5625rem){${R} .pli-seite{padding-bottom:5rem}}
${R} .pli-rumpf :is(.vp-oben,.vp-innen,.vm-fuss){padding-inline:var(--psd-a4)}
/* très étroit : le nom du lieu est déjà dans la ligne du haut, les boutons prennent la place */
@container (max-width:22rem){${ZL} .pi-leiste .pi-pfad{position:absolute;width:1px;height:1px;min-width:0;overflow:hidden;clip-path:inset(50%)}${ZL} .pi-leiste .pi-aktionen{margin-left:auto}}
/* au téléphone, la barre du bas laisse sa place au bouton de l'assistant */
@media (max-width:47.5rem){${R} .pli-seite .kf{padding-right:4.75rem}}
${R} .pli-quellen .v2e-chip{padding:0;border:0;background:none;font-size:var(--psd-t-neben);color:var(--psd-leise)}`;

// 8. « Mein Zwilling » (page claire de l'app) : mêmes onglets que la ville, une seule marge à gauche, plus de texte sous 12
const Z = '.ps1215-tor.ps1215-tor[data-ps-tor="zwilling"]';
const ZWILLING = `
.ps1215-tor.ps1215-tor{--fs-xs:var(--fs-sm);--fs-xxs:var(--fs-sm);--fs-3xs:var(--fs-sm)}
${Z}>.seg2{display:inline-flex;width:auto;padding:0;gap:0;background:none;box-shadow:none}
${Z}>.seg2 button{min-height:var(--psd-ziel);padding:0 var(--psd-a4);border-radius:var(--psd-r-knopf);background:none;box-shadow:none;color:var(--psd-leise);font-size:var(--psd-t-neben);font-weight:600}
${Z}>.seg2 button.on{background:var(--psd-druck);color:var(--psd-tinte)}
${Z} .tb-mzf-kopf{padding-inline:0}`;

export const ALTBAU_CSS = VARIABLEN + TOR + STADT + ZEILE + BLATT + EINSTELLEN + LISTE + INNEN + ZWILLING;
