// ============================================================
//  M12 HOTFIX 04.12 (ordre de la propriétaire, cahier travail/M3/DESIGN-PROJEKTE-LN-1204.md) — le détail d'un projet :
//  chiffres clés en tuiles égales, ligne d'aide alignée, LN-Modus (champ de largeur normale + case sur la ligne de son
//  libellé), « Machbarkeit prüfen » (rangées de fonctions en grille, « + Funktion » sur la ligne des champs).
//  Hors de styles.js (dont le nombre de lignes est gardé par la maison) ; posé par ProjekteBereich dans le détail seul.
//  Jetons seulement (--fs-*, --sp-*, --tap, --r-*). La liste des projets n'est pas touchée (règles sous .pj-kennzahlen).
// ============================================================
import { C } from "../../styles/tokens.js";
export { default as PjLinie } from "../gemeinsam/LinienIcon.jsx";   // icônes au trait de la maison (règle 10) ; ré-export : M11 importe LinienIcon l.36, pas de double liaison au train

export const PROJEKT_DETAIL_CSS = `
.pj-kennzahlen{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:var(--sp-2)}
.pj-kennzahlen .pj-mz{min-width:0;gap:var(--sp-1);padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche)}
.pj-kennzahlen .pj-mz>.lbl{margin:0}
.pj-kennzahlen .pj-mz>b{font-size:var(--fs-lg);overflow:hidden;text-overflow:ellipsis}
.pj-mz-hinweis{font-size:var(--fs-xs);font-weight:var(--fw-text);color:var(--tx-muted);line-height:1.3;white-space:normal;overflow-wrap:break-word}
.pj-hilfe{align-items:center;gap:var(--sp-2)}
.pj-kennzahlen~.kf-liste.pj-abstand,.pj-kennzahlen~.pj-hilfe{margin-top:var(--sp-3)}
.pj-ik{flex:0 0 auto;vertical-align:-3px;margin-right:var(--sp-1)}
.uk-fakten>span:has(>.pj-ik){display:inline-flex;align-items:center}
@media(max-width:1020px){.pj-kennzahlen{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:560px){.pj-kennzahlen{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pj-ln-form{display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-3)}
.pj-ln-feld{display:flex;flex-direction:column;gap:5px;width:100%;max-width:320px;font-size:var(--fs-xxs);font-weight:var(--fw-text);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.5px}
.pj-ln-feld .inp{width:100%;box-sizing:border-box;min-height:var(--tap)}
[data-theme=dark] .pj-ln-feld{color:#93A0AF}
.pj-ln-zeile{display:flex;align-items:flex-end;flex-wrap:wrap;gap:var(--sp-2);max-width:100%}
.pj-ln-zeile>.inp{height:var(--tap);min-height:var(--tap);box-sizing:border-box}
.pj-ln-zeile>button{flex:0 0 auto;min-height:var(--tap)}
.pj-ln-buchst>.pj-ln-feld{max-width:none}
.pj-ln-buchst{display:flex;flex-direction:column;gap:var(--sp-1);margin-top:var(--sp-3)}
.pj-ln-buchst .tb-hinweis,.pj-ln-form~.tb-hinweis{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);max-width:72ch;font-weight:400}
.pj-check{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);cursor:pointer;font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--tx-body)}
.pj-check>input{width:20px;height:20px;margin:0;flex:0 0 auto;accent-color:${C.prim}}
.pj-check:has(input:disabled){cursor:default;opacity:.75}

.mbk .mbk-funktionen{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--sp-3) var(--sp-2);align-items:end}
.mbk .mbk-funktionen>.mbk-funktion{grid-column:1}
.mbk .mbk-funktionen .inp{min-height:var(--tap);height:var(--tap);box-sizing:border-box}
.mbk .mbk-pruefen .sec-ic{display:inline-flex;margin-right:var(--sp-1);vertical-align:-3px;background:none;width:auto;height:auto}
.mbk .fakt.mbk-plus{grid-column:2;grid-row:var(--mbk-zeile,1);justify-content:flex-start;align-self:end;margin:0}
@media(max-width:560px){.mbk .mbk-funktionen{grid-template-columns:minmax(0,1fr)}.mbk .fakt.mbk-plus{grid-column:1;grid-row:auto}}
`;
