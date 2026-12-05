// ============================================================
//  M12 HOTFIX 04.12 (ordre de la propriétaire, cahier travail/M3/DESIGN-PROJEKTE-LN-1204.md) — le détail d'un projet :
//  chiffres clés en tuiles égales, ligne d'aide alignée, LN-Modus (champ de largeur normale + case sur la ligne de son
//  libellé), « Machbarkeit prüfen » (rangées de fonctions en grille, « + Funktion » sur la ligne des champs).
//  Hors de styles.js (dont le nombre de lignes est gardé par la maison) ; posé par ProjekteBereich dans le détail seul.
//  Jetons seulement (--fs-*, --sp-*, --tap, --r-*). La liste des projets n'est pas touchée (règles sous .pj-kennzahlen).
// ============================================================
import { createElement as h, useState, Children } from "react";
import { C } from "../../styles/tokens.js";
import { tt } from "../../i18n.js";
export { default as PjLinie } from "../gemeinsam/LinienIcon.jsx";   // icônes au trait de la maison (règle 10) ; ré-export : M11 importe LinienIcon l.36, pas de double liaison au train

export const PROJEKT_DETAIL_CSS = `
.pj-kennzahlen{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:var(--sp-2)}
.pj-kennzahlen .pj-mz{min-width:0;gap:var(--sp-1);padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche)}
.pj-kennzahlen .pj-mz>.lbl{margin:0}
.pj-kennzahlen .pj-mz>b{font-size:var(--fs-lg);font-weight:var(--fw-text);overflow:hidden;text-overflow:ellipsis}
.shell .rf-qm-projekte .pj-kennzahlen .pj-mz>b,.rf-qm-projekte .pj-kennzahlen~.kf-liste .pj-balken-t{font-weight:var(--fw-text)}   /* revue M10-C2 V-C2-6 : 2 graisses dans le corps de la carte */
.pj-mz-hinweis{font-size:var(--fs-xs);font-weight:var(--fw-text);color:var(--tx-muted);line-height:1.3;white-space:normal;overflow-wrap:break-word}
.rf-qm-projekte .pj-prognose{align-items:center;gap:var(--sp-2)}
.rf-qm-projekte .pj-kennzahlen~.kf-liste.pj-abstand,.rf-qm-projekte .pj-kennzahlen~.pj-prognose{margin-top:var(--sp-3)}
.pj-kennzahlen~.kf-liste.pj-abstand,.shell .rf-qm-projekte .sec-b>.pj-kennzahlen~.kf-liste.pj-abstand{margin-left:0;margin-right:0;padding-right:0}   /* la barre reste dans la carte (la liste, elle, va bord à bord) */
.pj-ik{flex:0 0 auto;vertical-align:-3px;margin-right:var(--sp-1)}
.rf-qm-projekte .uk-fakten>span:has(>.pj-ik){display:inline-flex;align-items:center}
@media(max-width:1020px){.pj-kennzahlen{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:560px){.pj-kennzahlen{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pj-ln-form{display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-3)}
.pj-ln-feld{display:flex;flex-direction:column;gap:5px;width:100%;max-width:320px;font-size:var(--t-mikro);font-weight:var(--fw-text);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.08em}
.pj-ln-feld .inp{width:100%;box-sizing:border-box;min-height:var(--tap)}
[data-theme=dark] .pj-ln-feld{color:#93A0AF}
.pj-ln-feld>.lbl,.shell .rf-qm-projekte .sec-b .pj-ln-feld>.lbl{margin:0;text-transform:uppercase;font-size:max(calc(var(--fs-5xl,30px) * 11.5 / 30),var(--fs-xs));letter-spacing:.09em;font-weight:var(--fw-text)}   /* = .pj-mz .lbl de la feuille Projekte (refonte/qm.js) */
.pj-ln-zeile{display:flex;align-items:flex-end;flex-wrap:wrap;gap:var(--sp-2);max-width:100%}
.pj-ln-zeile>.inp{height:var(--tap);min-height:var(--tap);box-sizing:border-box}
.pj-ln-zeile>button{flex:0 0 auto;min-height:var(--tap)}
.pj-ln-buchst>.pj-ln-feld{max-width:none}
.pj-ln-buchst{display:flex;flex-direction:column;gap:var(--sp-1);margin-top:var(--sp-3)}
.pj-ln-buchst .pa2-hinweis,.pj-ln-form~.pa2-hinweis,.rf-qm-projekte .pj-prognose>.pa2-hinweis{max-width:72ch}
.pj-check{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);cursor:pointer;font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--tx-body)}
.pj-check>input{width:20px;height:20px;margin:0;flex:0 0 auto;accent-color:${C.prim}}
.pj-check:has(input:disabled){cursor:default;opacity:.75}
/* Audit M12 05.12 (D6 de M11) : le choix du mode LN, VERROUILLÉ (sans sonder.vollzugriff), se lisait comme un champ à remplir. Aspect lecture seule
   de M11 (projektFormat.js) : fond du grund, encre atténuée, bord en tirets. Portée stricte : le seul déclencheur verrouillé de .pj-ln-form. */
.shell .rf-qm-projekte .pj-ln-form .pj-ln-feld>.jw>.jw-knopf:disabled,[data-theme=dark] .shell .rf-qm-projekte .pj-ln-form .pj-ln-feld>.jw>.jw-knopf:disabled{background:var(--grund);color:var(--tx-muted);border-style:dashed;cursor:not-allowed}

.mbk .mbk-funktionen{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--sp-3) var(--sp-2);align-items:end}
.mbk .mbk-funktionen>.mbk-funktion{grid-column:1}
.mbk .mbk-funktionen .inp{min-height:var(--tap);height:var(--tap);box-sizing:border-box}
.mbk .mbk-pruefen .sec-ic{display:inline-flex;margin-right:var(--sp-1);vertical-align:-3px;background:none;width:auto;height:auto}
/* Revue M3 int15 (04.12) : Machbarkeit sans carte dans la carte (#9), champs à 44 px (#7), 2 graisses (#8) */
section.mbk .fgrid.mbk-anfrage{border:0;background:none;box-shadow:none;padding:0;border-radius:0}
.shell .rf-qm-projekte .mbk .mbk-anfrage input.inp:not(.jw),.mbk .mbk-anfrage input.inp{min-height:var(--tap);height:var(--tap);box-sizing:border-box}
.shell .rf-qm-projekte section.mbk .sec-b label{font-weight:var(--fw-text)}
.shell .rf-qm-projekte section.mbk .sec-h .mbk-info,.rf-qm-projekte section.mbk .sec-h .mbk-info{font-weight:var(--fw-text)}
.shell .rf-qm-projekte section.mbk .sec-b :is(.btn-prim,.btn-ghost,.btn-dark){font-weight:var(--fw-text)}
/* Menu « … » de l'en-tête (#5) */
.pj-mehr,.pj-mehr-inhalt{display:contents}
.pj-mehr-knopf{display:none}
@media(max-width:560px){
.sec-act:has([data-anker='projekte.zurueck']) .kf-lt-akt{flex-wrap:nowrap}
.pj-mehr{display:block;position:relative}
.shell .rf-qm-projekte .pj-mehr-knopf,.pj-mehr-knopf{display:inline-flex;align-items:center;justify-content:center;min-width:var(--tap);min-height:var(--tap);padding:0 var(--sp-3)}
.pj-mehr-inhalt{display:none}
.pj-mehr[data-offen] .pj-mehr-inhalt{display:flex;flex-direction:column;gap:var(--sp-1);position:absolute;right:0;top:calc(100% + var(--sp-1));z-index:20;min-width:200px;padding:var(--sp-2);background:var(--flaeche);border:1px solid var(--linie-weich);border-radius:var(--r-m);box-shadow:var(--sh-1)}
.pj-mehr-inhalt>button{justify-content:flex-start;width:100%}
}
/* Cibles 44 px dans le cadre réel : « .shell .rf-qm-projekte .btn-ghost.sm » (prod) les ramène à 28 px ; ici, dans le périmètre du hotfix seulement */
.shell .rf-qm-projekte :is(.mbk .fakt,.pj-ln-buchst,.sec-act:has([data-anker='projekte.zurueck'])) :is(button,.btn-ghost.sm){min-height:var(--tap)}
.mbk .fakt.mbk-plus{grid-column:2;grid-row:var(--mbk-zeile,1);justify-content:flex-start;align-self:end;margin:0}
@media(max-width:560px){.mbk .mbk-funktionen{grid-template-columns:minmax(0,1fr)}.mbk .fakt.mbk-plus{grid-column:1;grid-row:auto}}
`;

/** « + » au trait (la maison n'a pas de « plus » dans LinienIcon) : remplace l'emoji ➕ de « + Funktion ». */
export function PjPlus({ size = 16 }) {
  return h("svg", { className: "linien-icon pj-ik", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
    strokeWidth: 1.8, strokeLinecap: "round", "aria-hidden": "true", focusable: "false" }, h("path", { d: "M12 5v14M5 12h14" }));
}

/** Les actions secondaires de l'en-tête du projet. Au bureau : en ligne, comme avant (display:contents). En 390 : derrière
 *  « … » (M3 revue int15 #5). Chaque bouton n'existe qu'une fois dans le DOM (ancres uniques). Rien à montrer → rien. */
export function PjMehr({ children }) {
  const [offen, setOffen] = useState(false);
  const kinder = Children.toArray(children).filter(Boolean);
  if (!kinder.length) return null;
  return h("div", { className: "pj-mehr", "data-offen": offen ? "ja" : undefined },
    h("button", { type: "button", className: "btn-ghost sm pj-mehr-knopf", "aria-expanded": offen, "aria-label": tt("Weitere Aktionen"),
      title: tt("Weitere Aktionen"), onClick: () => setOffen((x) => !x) }, "…"),
    h("div", { className: "pj-mehr-inhalt", onClick: () => setOffen(false) }, kinder));
}
