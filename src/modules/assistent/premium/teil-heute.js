// Z1 · AP-A (13.12.2026) — l'onglet « Heute » du Josan-Assistent premium (clé josan:assistent_premium_1213).
// Trois cartes (le matin, le soir, les Daueraufträge), les chiffres en tuiles, « nicht gemessen » en tuile pointillée,
// l'état vide soigné, le formulaire en panneau. Préfixe body[data-ap="1213"] ; jetons de l'app ; --fs-* ; rem.
const P = 'body[data-ap="1213"] .shell .ja.ja-gross';
const J = P + " .jah";
const L = `${J}.jah-liste-eins`;
const KACHELN = `${J} [data-anker="assistent.heute.morgen"] .jah-liste,${J} [data-anker="assistent.heute.abend"] .jah-liste`;
const K = (s) => `${J} [data-anker="assistent.heute.morgen"] ${s},${J} [data-anker="assistent.heute.abend"] ${s}`;
const D = (s) => `${J} [data-anker="assistent.heute.dauer"] ${s}`;

export default `
${J}{display:grid;grid-template-columns:minmax(0,1fr);align-items:stretch;gap:var(--sp-4);padding:var(--sp-2) 0 var(--sp-3);min-width:0}
@media (min-width:60rem){${J}{grid-template-columns:repeat(2,minmax(0,1fr))}${J}>[data-anker="assistent.heute.dauer"]{grid-column:1/-1}}
@media (min-width:120rem){${J}{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.5fr)}${J}>[data-anker="assistent.heute.dauer"]{grid-column:auto}}
/* Z0 24.12 : la liste commune est haute ; au bureau les deux autres cartes se rangent à droite, sans s'étirer */
@media (min-width:60rem){${L}{align-items:start;grid-template-rows:auto 1fr;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}${L}>[data-anker="assistent.heute.morgen"]{grid-column:1;grid-row:1/3}${L}>[data-anker="assistent.heute.abend"]{grid-column:2;grid-row:1}${L}>[data-anker="assistent.heute.dauer"]{grid-column:2;grid-row:2}}
${J}>.jah-teil{container-type:inline-size;container-name:jah;position:relative;gap:var(--sp-3);min-width:0;padding:1.25rem 1.375rem;border:1px solid var(--linie-weich);border-radius:1.125rem;background:var(--flaeche);box-shadow:0 .0625rem .125rem color-mix(in srgb,var(--tinte) 6%,transparent),0 .625rem 1.75rem color-mix(in srgb,var(--tinte) 7%,transparent)}
${J} .jah-h{display:flex;align-items:center;gap:.625rem;margin:0;font-size:var(--fs-lg);font-weight:750;line-height:1.3;letter-spacing:-.005em;text-transform:none;color:var(--tinte)}
${J}>.jah-teil>.jah-h::before{content:"";flex:none;width:.25rem;height:1.125rem;border-radius:.125rem;background:var(--akzent)}
${J} .jah-sub{margin:-.25rem 0 0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
${J} .jah-liste{max-height:none;overflow:visible;scrollbar-gutter:auto;padding-bottom:0;-webkit-mask-image:none;mask-image:none}
${KACHELN}{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8.5rem),1fr));gap:.625rem}
${K(".jah-zeile")}{display:flex;flex-direction:column;flex-wrap:nowrap;align-items:flex-start;justify-content:flex-start;gap:.25rem;min-width:0;min-height:0;padding:.875rem 1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
${K(".jah-zeile>span:first-child")}{flex:none;order:2;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-muted);overflow-wrap:break-word;hyphens:auto}
${K(".jah-zeile>.ja-zahl")}{order:1;display:block;min-width:0;height:auto;padding:0;border-radius:0;background:none;font-size:var(--fs-5xl);font-weight:800;line-height:1.05;letter-spacing:-.015em;font-variant-numeric:tabular-nums;color:var(--tinte)}
${K(".jah-zeile>.ja-zahl::before")}{content:none}
${K(".jah-zeile>.ja-zahl[data-null]")}{color:var(--tx-muted)}
${K(".jah-zeile:has(>.jah-nicht)")}{border-style:dashed;background:transparent}
${K(".jah-zeile>.jah-nicht")}{order:1;font-size:var(--fs-xl);font-weight:700;line-height:1.2;color:var(--tx-muted)}
${K(".jah-zeile:not(:has(>.ja-zahl)):not(:has(>.jah-nicht))")}{grid-column:1/-1;padding:.25rem .125rem 0;border:0;background:transparent}
${K(".jah-zeile:not(:has(>.ja-zahl)):not(:has(>.jah-nicht))>span:first-child")}{order:0;font-size:var(--fs-md);font-weight:550;color:var(--tx-body)}
${K(".jah-zeile.jah-grenze>span:first-child")}{color:var(--tx-muted)}
${J} .ja-stumm{display:flex;align-items:center;gap:.875rem;margin:0;padding:1rem 1.125rem;border:0;border-radius:.875rem;background:var(--grund);color:var(--tx-body);font-size:var(--fs-md);line-height:1.45}
${J} [data-anker="assistent.dauer.leer"]::before{content:"+";flex:none;display:inline-flex;align-items:center;justify-content:center;width:2.5rem;height:2.5rem;border:1px solid var(--linie);border-radius:50%;background:var(--flaeche);color:var(--akzent-tx);font-size:var(--fs-xl);font-weight:700;line-height:1}
${D(".jah-liste")}{gap:0;max-height:none;overflow:visible;scrollbar-gutter:auto;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--flaeche)}
${D(".jah-liste>.jah-zeile")}{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .625rem;min-height:3.5rem;padding:.75rem 1rem;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent}
${D(".jah-liste>.jah-zeile:first-child")}{border-top:0}
${D(".jah-liste>.jah-zeile>.jah-satz")}{flex:1 1 14rem;min-width:0;font-size:var(--fs-md);font-weight:700;line-height:1.4;color:var(--tinte);overflow-wrap:anywhere}
${D(".jah-liste>.jah-pausiert>.jah-satz")},${D(".jah-liste>.jah-beendet>.jah-satz")}{color:var(--tx-muted);font-weight:600}
${D(".jah-liste>.jah-faellig")}{background:color-mix(in oklab,var(--akzent) 7%,var(--flaeche));box-shadow:inset .1875rem 0 0 var(--akzent)}
${D(".jah-rh")}{display:inline-flex;align-items:center;gap:.25rem;min-height:1.75rem;max-width:100%;padding:0 .75rem;border:1px solid var(--linie);border-radius:10rem;background:var(--flaeche);font-size:var(--fs-sm);font-weight:650;line-height:1.2;color:var(--tx-body);white-space:nowrap}
${D(".jah-rh[data-stand=aktiv]")}{border-color:transparent;background:var(--st-ok-fl);color:var(--st-ok)}
${D(".jah-rh[data-stand=pausiert]")}{border-color:transparent;background:var(--st-warn-fl);color:var(--st-warn)}
${D(".jah-rh[data-stand=beendet]")}{border-style:dashed;background:transparent;color:var(--tx-muted)}
${D(".jah-rh .ja-zahl")}{display:inline;min-width:0;height:auto;padding:0;border-radius:0;background:none;font-size:inherit;font-weight:800;color:var(--st-gefahr)}
${D(".jah-rh .ja-zahl::before")}{content:none}
${D(".jah-gesten")}{display:inline-flex;flex-wrap:wrap;gap:.5rem;margin-left:auto}
${D(".jah-liste .ja-btn")}{min-height:2.5rem;border-radius:.75rem}
${D(".jah-neu")}{display:grid;grid-template-columns:minmax(0,1fr) minmax(9rem,auto) minmax(8.5rem,auto) auto;align-items:center;gap:.625rem;padding:.875rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
${D(".jah-neu>*")}{min-width:0;margin:0}
${D(".jah-neu .inp")}{width:100%;min-height:2.75rem;border-radius:.75rem;background:var(--flaeche);font-size:var(--fs-md)}
${D(".jah-neu .jw.jah-tag")}{width:100%;min-width:0}
${D(".jah-neu>.ja-btn")}{min-height:2.75rem;padding:0 1.25rem;border-radius:.75rem;font-size:var(--fs-md);font-weight:750}
${D(".jah-neu>.ja-hinweis")}{grid-column:1/-1}
${D('[data-anker="assistent.dauer.server"]')}{display:flex;flex-direction:column;gap:.625rem;padding-top:var(--sp-3);border-top:1px solid var(--linie-weich)}
${D('[data-anker="assistent.dauer.server"]>.jah-h')}{font-size:var(--fs-md)}
@container jah (max-width:44rem){
${D(".jah-neu")}{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
${D(".jah-neu>.inp:first-child")},${D(".jah-neu>.ja-btn")}{grid-column:1/-1}
${D(".jah-gesten")}{margin-left:0}
}
@container jah (max-width:26rem){
${D(".jah-neu")}{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:38.75rem){
${J}>.jah-teil{padding:1rem}
${K(".jah-zeile>.ja-zahl")}{font-size:var(--fs-3xl)}
${KACHELN}{grid-template-columns:repeat(auto-fit,minmax(min(100%,6rem),1fr));gap:.5rem}
${K(".jah-zeile")}{padding:.75rem}
}
`;
