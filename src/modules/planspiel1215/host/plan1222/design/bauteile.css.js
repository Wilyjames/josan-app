// ============================================================
//  PLANSPIEL · PLAN 1222 · DESIGN — la feuille des composants communs (classes « psd- »).
//  Règle de composition : UN cadre par panneau. À l'intérieur, on sépare par l'espace et un filet, jamais par un 2e cadre.
//  Un seul bouton principal par panneau. Un état = signe + mot. Un nom passe à la ligne, il n'est jamais coupé.
//  Tout est écrit avec :where() quand c'est possible : chaque morceau peut affiner sans !important.
// ============================================================
import { NACHT, TAG, ZUSTAENDE, jetonsCss, masseCss } from "./jetons.js";

// le signe de chaque état, dessiné en masque : il prend la couleur de l'état et reste net à toute taille
const bild = (inhalt) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'>${inhalt}</svg>`)}")`;
export const ZEICHEN = Object.freeze({
  ok: bild("<circle cx='6' cy='6' r='4.5'/>"),
  spaet: bild("<path d='M6 1 11.4 10.6H.6Z'/>"),
  blockiert: bild("<rect x='.5' y='3.4' width='11' height='5.2' rx='.8'/>"),
  ungelesen: bild("<circle cx='6' cy='6' r='4.4' fill='none' stroke='#000' stroke-width='1.8' stroke-dasharray='2.6 2'/>"),
  neutral: bild("<circle cx='6' cy='6' r='4.4' fill='none' stroke='#000' stroke-width='1.8'/>"),
  probe: bild("<path d='M6 .6 11.4 6 6 11.4.6 6Z'/>"),
});

const zustaende = ZUSTAENDE.map((z) => `[data-psd-zustand="${z}"]{--psd-z:var(--psd-${z});--psd-zfl:var(--psd-${z}fl);--psd-zb:${ZEICHEN[z]}}`).join("\n");

/** Les jetons, posés sur la porte (nuit pour la ville, jour ou nuit de l'app pour « Mein Zwilling ») et sur .psd-wurzel. */
export const JETONS_CSS = `
.ps1215-tor,.ps1215,.psd-wurzel{${masseCss()}}
.ps1215-tor,.psd-wurzel{${jetonsCss(TAG)}}
html[data-theme="dark"] :is(.ps1215-tor,.psd-wurzel){${jetonsCss(NACHT)}}
.ps1215-tor[data-ps-tor="planspiel"],.ps1215,.psd-wurzel[data-nacht]{${jetonsCss(NACHT)}}
${zustaende}`;

export const BAUTEILE_CSS = `
/* .psd-knopf et .psd-zeile sont doublés : la remise à zéro des boutons de la ville (.ps1215 .pl :where(button)) vaut deux classes */
/* ---- fiche d'objet ---- */
.psd-blatt{display:flex;flex-direction:column;min-width:0;max-height:100%;background:var(--psd-flaeche);color:var(--psd-text);border:1px solid var(--psd-rand);border-radius:var(--psd-r-blatt);box-shadow:var(--psd-schatten);font-family:var(--jf);font-size:var(--psd-t-text);line-height:1.5;overflow:hidden}
.psd-blatt[data-eingebettet]{border:0;border-radius:0;box-shadow:none;background:transparent;max-height:none;overflow:visible}
.psd-blatt-kopf{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--psd-a1) var(--psd-a3);padding:var(--psd-a4) var(--psd-a4) var(--psd-a3)}
.psd-blatt-titel{margin:0;font-size:var(--psd-t-blatt);line-height:1.2;font-weight:700;letter-spacing:-.015em;color:var(--psd-tinte);overflow-wrap:anywhere;text-wrap:balance}
.psd-blatt-unter{grid-column:1/-1;margin:0;color:var(--psd-leise);font-size:var(--psd-t-neben)}
.psd-blatt-inhalt{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 var(--psd-a4) var(--psd-a4)}
.psd-blatt[data-eingebettet] .psd-blatt-inhalt{overflow:visible}
.psd-blatt-fuss{display:flex;flex-wrap:wrap;gap:var(--psd-a2);padding:var(--psd-a3) var(--psd-a4);border-top:1px solid var(--psd-linie);background:var(--psd-flaeche)}
.psd-teil{padding:var(--psd-a4) 0;border-top:1px solid var(--psd-linie)}
.psd-teil:first-child{border-top:0;padding-top:var(--psd-a1)}
.psd-teil-titel{margin:0 0 var(--psd-a2);font-size:var(--psd-t-text);line-height:1.35;font-weight:700;color:var(--psd-tinte)}
.psd-satz{margin:0;max-width:62ch;color:var(--psd-text)}
.psd-quelle{margin:var(--psd-a2) 0 0;font-size:var(--psd-t-klein);line-height:1.4;color:var(--psd-leise)}
.psd-werte{margin:0;display:grid;grid-template-columns:minmax(6rem,max-content) minmax(0,1fr);gap:var(--psd-a2) var(--psd-a4)}
.psd-werte dt{color:var(--psd-leise);font-size:var(--psd-t-neben);line-height:1.6}
.psd-werte dd{margin:0;color:var(--psd-tinte);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}

/* ---- chiffre : la valeur, son unité, d'où elle vient ---- */
.psd-zahl{display:flex;flex-direction:column;gap:.125rem;min-width:0}
.psd-zahl-name{font-size:var(--psd-t-neben);color:var(--psd-leise)}
.psd-zahl-wert{font-size:var(--psd-t-zahl);line-height:1.15;font-weight:700;letter-spacing:-.02em;color:var(--psd-tinte);font-variant-numeric:tabular-nums}
.psd-zahl-wert small{font-size:var(--psd-t-neben);font-weight:500;letter-spacing:0;color:var(--psd-leise)}
.psd-zahl[data-psd-zustand="ungelesen"] .psd-zahl-wert{font-size:var(--psd-t-titel);font-weight:500;letter-spacing:0;color:var(--psd-leise)}

/* ---- boutons : un principal par panneau ---- */
.psd-knopf.psd-knopf{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:var(--psd-a2);min-height:var(--psd-ziel);min-width:var(--psd-ziel);max-width:100%;padding:var(--psd-a2) var(--psd-a4);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:transparent;color:var(--psd-tinte);font:600 var(--psd-t-text)/1.25 var(--jf);text-align:center;text-decoration:none;overflow-wrap:anywhere;cursor:pointer;transition:background-color var(--psd-schnell) var(--psd-kurve),border-color var(--psd-schnell) var(--psd-kurve)}
.psd-knopf.psd-knopf[data-art="haupt"]{background:var(--psd-haupt);border-color:var(--psd-haupt);color:var(--psd-haupttx)}
.psd-knopf.psd-knopf[data-art="still"]{border-color:transparent;color:var(--psd-wahl);padding-inline:var(--psd-a2)}
.psd-knopf.psd-knopf[data-art="gefahr"]{border-color:var(--psd-blockiert);color:var(--psd-blockiert)}
.psd-knopf.psd-knopf[data-art="zeichen"]{padding:0;border-color:transparent;color:var(--psd-leise)}
.psd-knopf.psd-knopf:active{background:var(--psd-druck)}
.psd-knopf.psd-knopf[data-art="haupt"]:active{background:var(--psd-hauptdruck)}
@media (hover:hover){.psd-knopf.psd-knopf:hover{background:var(--psd-hoch)}.psd-knopf.psd-knopf[data-art="haupt"]:hover{background:var(--psd-hauptdruck);border-color:var(--psd-hauptdruck)}.psd-knopf.psd-knopf[data-art="gefahr"]:hover{background:var(--psd-blockiertfl)}}
.psd-knopf.psd-knopf:is(:disabled,[aria-disabled="true"]),.psd-knopf.psd-knopf[aria-disabled="true"]:hover{background:var(--psd-hoch);border-color:var(--psd-linie);color:var(--psd-leise);cursor:not-allowed}
.psd-gesten{display:flex;flex-wrap:wrap;gap:var(--psd-a2)}

/* ---- liste : des lignes et des filets, pas des cartes ---- */
.psd-liste{list-style:none;margin:0;padding:0}
.psd-liste>li+li{border-top:1px solid var(--psd-linie)}
.psd-zeile.psd-zeile{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:.125rem var(--psd-a3);width:100%;min-height:var(--psd-ziel);padding:var(--psd-a3) 0;border:0;background:none;color:inherit;font:inherit;text-align:start;text-decoration:none}
.psd-zeile.psd-zeile>.psd-zeichen{margin-top:.375rem}
.psd-zeile-text{grid-column:2;min-width:0}
.psd-zeile-name{display:block;font-weight:600;color:var(--psd-tinte);overflow-wrap:anywhere}
.psd-zeile-neben{display:block;font-size:var(--psd-t-neben);color:var(--psd-leise);overflow-wrap:anywhere}
.psd-zeile-wert{grid-column:3;color:var(--psd-tinte);font-variant-numeric:tabular-nums;white-space:nowrap}
:is(button,a).psd-zeile.psd-zeile{cursor:pointer}
@media (hover:hover){:is(button,a).psd-zeile.psd-zeile:hover .psd-zeile-name{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}}
.psd-zeile.psd-zeile[aria-current="true"],.psd-zeile.psd-zeile[aria-pressed="true"]{background:var(--psd-wahlfl);box-shadow:-.5rem 0 0 var(--psd-wahlfl),.5rem 0 0 var(--psd-wahlfl)}

/* ---- barre d'outils ; barre de mesure Ist / Soll ---- */
.psd-leiste{display:flex;flex-wrap:wrap;align-items:center;gap:var(--psd-a1);min-width:0;padding:var(--psd-a1);background:var(--psd-flaeche);border:1px solid var(--psd-rand);border-radius:var(--psd-r-blatt);color:var(--psd-text);font-family:var(--jf)}
.psd-leiste>.psd-knopf.psd-knopf{border-color:transparent}
.psd-leiste>.psd-knopf.psd-knopf[aria-pressed="true"]{background:var(--psd-wahlfl);color:var(--psd-wahl)}
.psd-balken{position:relative;height:.5rem;border-radius:var(--psd-r-klein);background:var(--psd-druck)}
.psd-balken>i{position:absolute;inset:0 auto 0 0;width:calc(var(--ist,0)*100%);max-width:100%;border-radius:inherit;background:var(--psd-stunde)}
.psd-balken>b{position:absolute;inset-block:-.1875rem;left:calc(var(--soll,1)*100% - .0625rem);width:.125rem;background:var(--psd-tinte)}
.psd-balken[data-psd-zustand="ungelesen"]{background:repeating-linear-gradient(90deg,var(--psd-rand) 0 .375rem,transparent .375rem .75rem);height:.125rem;margin-block:.1875rem}
.psd-balken[data-psd-zustand="ungelesen"]>*{display:none}

/* ---- onglets ---- */
.psd-reiter{display:flex;gap:var(--psd-a4);overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--psd-linie)}
.psd-reiter::-webkit-scrollbar{display:none}
.psd-reiter>[role="tab"]{flex:none;min-height:var(--psd-ziel);min-width:var(--psd-ziel);padding:0;border:0;border-bottom:.125rem solid transparent;background:none;color:var(--psd-leise);font:600 var(--psd-t-text)/1.2 var(--jf);white-space:nowrap;cursor:pointer}
.psd-reiter>[role="tab"][aria-selected="true"]{color:var(--psd-tinte);border-bottom-color:var(--psd-wahl)}
@media (hover:hover){.psd-reiter>[role="tab"]:hover{color:var(--psd-tinte)}}

/* ---- état : signe + mot ; étiquette : seulement quand elle doit se détacher ---- */
.psd-zeichen{flex:none;display:inline-block;width:.75rem;height:.75rem;background:var(--psd-z,var(--psd-ungelesen));-webkit-mask:var(--psd-zb) center/contain no-repeat;mask:var(--psd-zb) center/contain no-repeat}
.psd-zustand{display:inline-flex;align-items:baseline;gap:.375rem;color:var(--psd-z,var(--psd-text));font-weight:600;font-size:var(--psd-t-neben);line-height:1.4}
.psd-zustand>.psd-zeichen{align-self:center}
.psd-etikett{display:inline-flex;align-items:center;gap:.375rem;padding:.125rem var(--psd-a2);border-radius:var(--psd-r-klein);background:var(--psd-zfl,var(--psd-hoch));color:var(--psd-z,var(--psd-text));font-size:var(--psd-t-klein);line-height:1.5;font-weight:600}

/* ---- vide, chargement, erreur : dire quoi faire ---- */
:is(.psd-leer,.psd-fehler){padding:var(--psd-a4) 0;color:var(--psd-text)}
:is(.psd-leer,.psd-fehler)>strong{display:block;color:var(--psd-tinte);font-size:var(--psd-t-text);font-weight:700}
:is(.psd-leer,.psd-fehler)>p{margin:var(--psd-a1) 0 0;max-width:52ch}
:is(.psd-leer,.psd-fehler)>.psd-knopf.psd-knopf{margin-top:var(--psd-a3)}
.psd-fehler>strong{color:var(--psd-blockiert)}
.psd-laden{display:flex;align-items:center;gap:var(--psd-a3);min-height:var(--psd-ziel);color:var(--psd-leise);font-size:var(--psd-t-text)}
.psd-laden::before{content:"";flex:none;width:2.5rem;height:.125rem;border-radius:var(--psd-r-klein);background:linear-gradient(90deg,var(--psd-wahl) 0 40%,transparent 40%) 0 0/250% 100%,var(--psd-linie);animation:psd-laden 1.4s linear infinite}
@keyframes psd-laden{from{background-position:100% 0,0 0}to{background-position:-67% 0,0 0}}

/* ---- le clavier et le calme ---- */
:is(.psd-knopf.psd-knopf,.psd-zeile.psd-zeile,.psd-reiter>[role="tab"],.psd-blatt-inhalt):focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
:is(.psd-zeile.psd-zeile,.psd-reiter>[role="tab"]):focus-visible{outline-offset:-.125rem}
@media (max-width:30rem){.psd-zeile-wert{max-width:9rem;white-space:normal;text-align:end;overflow-wrap:break-word}.psd-werte{grid-template-columns:minmax(0,1fr);gap:0}.psd-werte dd+dt{margin-top:var(--psd-a2)}.psd-blatt-fuss .psd-knopf.psd-knopf[data-art="haupt"]{flex:1 1 100%}}
@media (prefers-reduced-motion:reduce){.psd-knopf.psd-knopf{transition:none}.psd-laden::before{animation:none}}
@media (forced-colors:active){.psd-zeichen{background:CanvasText}.psd-balken>i{background:Highlight}}
`;
