// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — JETONS DE LA VUE D'UN INTÉRIEUR (LOT 9).
//  Repris de la ville (host/planspiel.gen.js : bloc .ps1215 sombre, bloc .pl-in-app clair) et des jetons de l'app
//  (src/styles/tokens.js : crème et or). AUCUNE valeur inventée : chaque jeton dit d'où il vient.
//  Bascule vers les jetons du lot design de PLANSPIEL : remplacer JETONS ci-dessous (une ligne : JETONS = …).
//  Règles : pas de px sauf 1px (rem), jamais de noir pur, cible ≥ 2.75rem (44 px), focus visible.
// ============================================================

import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { innenForm1220An, INNEN_FORM_1220_CSS } from "./innenForm1220.js";

// PLANSPIEL-3 · LIVRAISON §B 1219 — FORME DES INTÉRIEURS sous la clé fix:planspiel_innen_form_1219 (COORD 05:58).
// AN : les règles ci-dessous sont ajoutées à la fin de innenCss() ; AUS (ou clé illisible) : rien n'est ajouté, la feuille est
// la même chaîne, octet pour octet. mesuré (visuel-390, chefin 360/390) : p3a-gitter hors écran 246 → 0, chevauchement pi-t/pi-k 112 → 0.
export const INNEN_FORM_SCHALTER = "fix:planspiel_innen_form_1219";
const formAn = () => { try { return schalterAn(INNEN_FORM_SCHALTER) === true; } catch { return false; } };
export const INNEN_FORM_CSS = `.pi-innen .pi-zeile>:is(.pi-t,.pi-k){display:inline-block;max-width:100%;vertical-align:baseline}   /* PLANSPIEL-3 §B 1219 : une ligne posée en bloc (display:block en ligne) — titre et « nicht gelesen » restent chacun d'un seul tenant, sans se recouvrir */
.pi-innen .pi-zeile>.pi-k{margin-inline-start:.5rem}
@media (max-width:47.99em){.p3a .p3a-gitter{table-layout:fixed;font-size:max(var(--fs-md,.8125rem),.75rem)}.p3a .p3a-gitter :is(th,td){padding:.25rem;overflow-wrap:anywhere;hyphens:auto}.p3a .p3a-gitter thead th:first-child{width:38%}}   /* PLANSPIEL-3 §B 1219 : la grille tient dans la largeur du téléphone (rien hors écran) */
`;

export const JETONS_STADT = Object.freeze({
  schrift: "Inter,\"Inter var\",system-ui,-apple-system,\"Segoe UI\",Roboto,\"Helvetica Neue\",sans-serif",   // .ps1215 --f
  mono: "ui-monospace,\"SFMono-Regular\",Consolas,\"Liberation Mono\",monospace",                              // tokens.js FONT_MONO
  r: ".75rem", r2: "1rem", r3: "1.25rem",                                                                          // .ps1215 --r --r2 --r3
  dunkel: Object.freeze({                                                                                          // .ps1215 (sombre)
    grund: "#090E14", flaeche: "#111A24", hoch: "#162230", glas: "rgba(13,20,28,.9)",
    linie: "#223242", linie2: "#2E4256", tinte: "#F1F5F9", text: "#C3CFDB", leise: "#8799AC",
    akzent: "#FFD27A", ok: "#3DDC97", warn: "#FFB547", gefahr: "#FF6B5E", info: "#7CC0FF",
    schatten: "0 .5rem 2rem rgba(9,14,20,.45)", schatten2: "0 1.2rem 3.5rem rgba(9,14,20,.6)",
  }),
  hell: Object.freeze({                                                                                            // .pl-in-app (clair) = tokens.js
    grund: "#F6F4EE", flaeche: "#FFFFFF", hoch: "#FBFAF6", glas: "rgba(255,255,255,.86)",
    linie: "#E6E1D6", linie2: "#E2D9C8", tinte: "#1C2027", text: "#45505F", leise: "#5F6672",
    akzent: "#8A6A1F", ok: "#2A6B45", warn: "#7A5A12", gefahr: "#8E2A2A", info: "#2E5C8A",
    schatten: "0 .5rem 1.5rem rgba(20,25,34,.12)", schatten2: "0 .75rem 2rem rgba(20,25,34,.16)",
  }),
});

/** « NACHT » : jetons du lot design de PLANSPIEL (ba8ccee193 : host/design.js, plan-app.css « DESIGN PREMIUM 1218 »,
 *  NACHT de host/PlanspielTor.jsx). La porte est NUIT dans les deux thèmes : prop `nacht` de la vue. */
export const JETONS_NACHT = Object.freeze({
  grund: "#08121B", flaeche: "#0B1722", hoch: "#13283A", glas: "rgba(7,16,24,.72)",                  // --ps-nacht, --ps-nacht2, --ps-kn, --pl-glas
  linie: "#1D3549", linie2: "#2A4A61", tinte: "#F2F7FA", text: "#B9CEDC", leise: "#8FA6B8",          // --ps-rand, --ps-rand2, --tinte, --tx-body, --tx-muted
  akzent: "#FFD27A", ok: "#3DDC97", warn: "#FFB547", gefahr: "#FF6B5E", info: "#7CC0FF", link: "#9FEAFF",   // --akzent (gold), --st-*, --akzent-tx (cyan)
  schatten: "0 .75rem 2rem rgba(2,6,10,.5),0 .125rem .375rem rgba(2,6,10,.3)", schatten2: "0 .75rem 2rem rgba(2,6,10,.5),0 .125rem .375rem rgba(2,6,10,.3)",
});

/** Dans la porte, la vue HÉRITE des variables de la ville (.ps1215 / .pl[data-pl-design]) ; les valeurs ci-dessus ne
 *  sont que le repli (vue montée ailleurs). Nom de variable de la porte pour chaque jeton : */
export const NACHT_VARIABLEN = Object.freeze({
  grund: "--ps-nacht", flaeche: "--ps-nacht2", hoch: "--ps-kn", glas: "--pl-glas", linie: "--ps-rand", linie2: "--ps-rand2",
  tinte: "--tinte", text: "--tx-body", leise: "--tx-muted", akzent: "--akzent", ok: "--st-ok", warn: "--st-warn",
  gefahr: "--st-gefahr", info: "--st-info", link: "--akzent-tx", schatten: "--pl-glas-schatten", schatten2: "--pl-glas-schatten",
});
const geerbt = (N) => Object.fromEntries(Object.entries(N).map(([k, v]) => [k, NACHT_VARIABLEN[k] ? `var(${NACHT_VARIABLEN[k]},${v})` : v]));

export const JETONS = JETONS_STADT;

const vars = (t) => `--pi-grund:${t.grund};--pi-fl:${t.flaeche};--pi-hoch:${t.hoch};--pi-glas:${t.glas};--pi-ln:${t.linie};--pi-ln2:${t.linie2};`
  + `--pi-tinte:${t.tinte};--pi-text:${t.text};--pi-leise:${t.leise};--pi-akzent:${t.akzent};--pi-ok:${t.ok};--pi-warn:${t.warn};`
  + `--pi-gefahr:${t.gefahr};--pi-info:${t.info};--pi-link:${t.link || t.info};--pi-sch:${t.schatten};--pi-sch2:${t.schatten2};`;

/** La feuille de la vue, confinée à .pi-innen. */
export function innenCss(J = JETONS, N = JETONS_NACHT) {
  return `
.pi-innen{${vars(J.hell)}color-scheme:light;font-family:var(--jf);color:var(--pi-text);background:var(--pi-grund);
  min-height:100%;padding:1rem;box-sizing:border-box;line-height:1.45;font-size:var(--fs-xl,1.0625rem)}
.pi-innen[data-thema=dunkel]{${vars(J.dunkel)}color-scheme:dark}
@media (prefers-color-scheme:dark){.pi-innen:not([data-thema]){${vars(J.dunkel)}color-scheme:dark}}
.pi-innen[data-nacht]{${vars(geerbt(N))}color-scheme:dark;background:transparent}
.pi-innen[data-nacht] .pi-leiste{backdrop-filter:blur(1rem) saturate(1.35);-webkit-backdrop-filter:blur(1rem) saturate(1.35);box-shadow:inset 0 0 0 1px var(--pl-glas-rand,rgba(159,234,255,.15)),var(--pi-sch);border-color:transparent}
.pi-innen[data-nacht] :is(.pi-kopf,details.pi-teil){background:var(--pl-glas-dicht,rgba(7,16,24,.9));backdrop-filter:var(--pl-unschaerfe,blur(1.25rem) saturate(1.4));-webkit-backdrop-filter:var(--pl-unschaerfe,blur(1.25rem) saturate(1.4));
  border-color:transparent;box-shadow:inset 0 0 0 1px var(--pl-glas-rand,rgba(159,234,255,.15)),var(--pi-sch)}
.pi-innen[data-nacht] :is(.pi-karte,.pi-zahl){background:var(--pl-glas-innen,rgba(19,40,58,.6));border-color:var(--pl-glas-innen-rand,rgba(159,234,255,.12))}
.pi-innen[data-nacht] .pi-karte{border-left-color:var(--pi-z,rgba(159,234,255,.12));border-radius:1rem}
.pi-innen *{box-sizing:border-box}
.pi-innen .pi-rahmen{max-width:72rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}
.pi-innen .pi-leiste{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;position:sticky;top:0;z-index:2;
  background:var(--pi-glas);backdrop-filter:blur(.5rem);-webkit-backdrop-filter:blur(.5rem);border:1px solid var(--pi-ln);
  border-radius:${J.r2};padding:.375rem .5rem;box-shadow:var(--pi-sch)}
.pi-innen .pi-knopf{min-height:2.75rem;min-width:2.75rem;padding:0 .875rem;border-radius:${J.r};border:1px solid var(--pi-ln2);
  background:var(--pi-fl);color:var(--pi-tinte);font:inherit;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:.375rem;text-decoration:none}
.pi-innen .pi-knopf:hover{border-color:var(--pi-akzent)}
.pi-innen .pi-knopf:disabled{opacity:.55;cursor:default}
.pi-innen .pi-zeile .pi-knopf{max-width:100%;overflow-wrap:anywhere;text-align:start}   /* KRUMEL 1219 : un titre long d'Ablauf (« weiter ») se replie, la flèche reste dans le bouton */
.pi-innen .pi-knopf>span[aria-hidden]{flex:none}
.pi-innen :is(.pi-knopf,.pi-krumel,.pi-link,summary,a):focus-visible{outline:.1875rem solid var(--pi-akzent);outline-offset:.125rem}
.pi-innen .pi-pfad{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:.125rem;flex:1 1 12rem;min-width:0}
.pi-innen .pi-krumel{min-height:2.75rem;min-width:2.75rem;padding:0 .5rem;border:0;background:none;color:var(--pi-leise);font:inherit;cursor:pointer;border-radius:${J.r};
  max-width:100%;overflow-wrap:anywhere;text-align:start}   /* KRUMEL 1219 (relevé PLANSPIEL, registre §B : 0 texte tronqué) : le nom passe à la ligne, jamais d'ellipse */
.pi-innen .pi-krumel:hover{color:var(--pi-tinte)}
.pi-innen .pi-krumel[aria-current]{color:var(--pi-tinte);font-weight:700;cursor:default}
.pi-innen .pi-sep{color:var(--pi-leise);opacity:.6}
.pi-innen .pi-kw{font-family:var(--jf-mono);font-size:var(--fs-lg,0.9375rem);color:var(--pi-akzent);border:1px solid var(--pi-ln2);border-radius:999rem;padding:.25rem .75rem;white-space:nowrap}
.pi-innen .pi-kopf{background:linear-gradient(135deg,var(--pi-hoch),var(--pi-fl));border:1px solid var(--pi-ln);border-radius:${J.r3};padding:1.25rem 1.25rem 1rem;box-shadow:var(--pi-sch2)}
.pi-innen .pi-kopf h1{margin:0;font-size:var(--fs-5xl,1.875rem);font-weight:800;letter-spacing:-.02em;color:var(--pi-tinte);display:flex;flex-wrap:wrap;align-items:center;gap:.75rem}
.pi-innen .pi-stand{margin:.375rem 0 0;color:var(--pi-leise);font-size:var(--fs-lg,0.9375rem)}
.pi-innen .pi-zahlen{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.875rem}
.pi-innen .pi-zahl{background:var(--pi-grund);border:1px solid var(--pi-ln);border-radius:${J.r};padding:.5rem .75rem;min-width:7rem}
.pi-innen .pi-zahl b{display:block;font-size:var(--fs-3xl,1.375rem);color:var(--pi-tinte);font-variant-numeric:tabular-nums}
.pi-innen .pi-zahl span{font-size:var(--fs-md,0.8125rem);color:var(--pi-leise)}
.pi-innen details.pi-teil{background:var(--pi-fl);border:1px solid var(--pi-ln);border-radius:${J.r2};box-shadow:var(--pi-sch)}
.pi-innen details.pi-teil>summary{min-height:2.75rem;padding:.625rem 1rem;cursor:pointer;list-style:none;display:flex;align-items:center;gap:.5rem;
  font-weight:700;color:var(--pi-tinte);border-radius:${J.r2}}
.pi-innen details.pi-teil>summary::-webkit-details-marker{display:none}
.pi-innen details.pi-teil>summary::before{content:"›";display:inline-block;transition:transform .15s;color:var(--pi-akzent);font-size:var(--fs-2xl,1.1875rem);line-height:1}
.pi-innen details.pi-teil[open]>summary::before{transform:rotate(90deg)}
.pi-innen .pi-anz{margin-left:auto;font-weight:600;color:var(--pi-leise);font-variant-numeric:tabular-nums}
.pi-innen .pi-inhalt{padding:0 1rem 1rem}
.pi-innen .pi-karten{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:.75rem}
.pi-innen .pi-karte{background:var(--pi-hoch);border:1px solid var(--pi-ln);border-left:.25rem solid var(--pi-z,var(--pi-ln2));border-radius:${J.r};padding:.75rem .875rem;display:flex;flex-direction:column;gap:.375rem;min-width:0}
.pi-innen .pi-karte h3{margin:0;font-size:var(--fs-xl,1.0625rem);color:var(--pi-tinte);overflow-wrap:anywhere}
.pi-innen .pi-art{font-size:var(--fs-sm,0.75rem);letter-spacing:.06em;text-transform:uppercase;color:var(--pi-leise)}
.pi-innen .pi-zustand{align-self:flex-start;font-size:var(--fs-md,0.8125rem);font-weight:700;color:var(--pi-z,var(--pi-text));border:1px solid currentColor;border-radius:999rem;padding:.125rem .625rem}
.pi-innen dl.pi-werte{margin:0;display:grid;grid-template-columns:auto 1fr;gap:.125rem .75rem;font-size:var(--fs-lg,0.9375rem)}
.pi-innen dl.pi-werte dt{color:var(--pi-leise)}
.pi-innen dl.pi-werte dd{margin:0;color:var(--pi-text);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.pi-innen .pi-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.pi-innen .pi-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .75rem;padding:.5rem .25rem;border-top:1px solid var(--pi-ln);min-height:2.75rem}
.pi-innen .pi-zeile:first-child{border-top:0}
.pi-innen .pi-zeile .pi-t{font-weight:600;color:var(--pi-tinte);flex:1 1 10rem;min-width:0;overflow-wrap:anywhere}
.pi-innen .pi-zeile .pi-k{font-size:var(--fs-lg,0.9375rem);color:var(--pi-leise)}
.pi-innen .pi-links{display:flex;flex-wrap:wrap;gap:.375rem;margin-top:.25rem}
.pi-innen .pi-link{min-height:2.75rem;display:inline-flex;align-items:center;gap:.25rem;padding:0 .75rem;border-radius:999rem;border:1px solid var(--pi-ln2);
  background:transparent;color:var(--pi-link);font:inherit;font-size:var(--fs-lg,0.9375rem);cursor:pointer;text-decoration:none}
.pi-innen .pi-link:hover{border-color:var(--pi-link)}
.pi-innen .pi-schritte{list-style:none;margin:.5rem 0 0;padding:0;display:flex;flex-wrap:wrap;gap:.375rem}
.pi-innen .pi-schritt{font-size:var(--fs-md,0.8125rem);border:1px solid var(--pi-ln);border-radius:${J.r};padding:.25rem .5rem;color:var(--pi-leise)}
.pi-innen .pi-schritt[data-offen]{border-color:var(--pi-warn);color:var(--pi-tinte)}
.pi-innen .pi-schritt b{color:var(--pi-warn)}
.pi-innen .pi-leer{color:var(--pi-leise);font-size:var(--fs-lg,0.9375rem);margin:0}
.pi-innen .pi-nicht{color:var(--pi-leise);font-size:var(--fs-md,0.8125rem);margin:0;padding:.25rem .25rem 0;opacity:.85}
.pi-innen .pi-verweigert{background:var(--pi-fl);border:1px dashed var(--pi-ln2);border-radius:${J.r2};padding:1.5rem;color:var(--pi-leise);text-align:center}
.pi-innen :is(details.pi-teil,.pi-kopf){scroll-margin-top:4.5rem}
.pi-innen .pi-aktionen{display:inline-flex;gap:.375rem;align-items:center}
.pi-innen .pi-auswahl{margin:0;padding:.625rem 1rem;border-radius:${J.r2};border:1px solid var(--pi-akzent);color:var(--pi-tinte);background:var(--pi-fl);font-weight:600}
.pi-innen .pi-treffer{outline:.125rem solid var(--pi-akzent);outline-offset:.125rem}
.pi-innen .pi-treffer-block{border-left:.25rem solid var(--pi-akzent);padding-left:.5rem;margin-bottom:.5rem}
@media (max-width:30rem){.pi-innen{padding:.5rem}.pi-innen .pi-kopf{padding:1rem}.pi-innen .pi-kopf h1{font-size:var(--fs-3xl,1.375rem)}}
@media (prefers-reduced-motion:reduce){.pi-innen *{transition:none!important}}
${formAn() ? INNEN_FORM_CSS : ""}${innenForm1220An() ? INNEN_FORM_1220_CSS : ""}`;
}
