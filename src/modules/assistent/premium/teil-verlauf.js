// ============================================================
//  AP-C (13.12.2026) — JOSAN-ASSISTENT PREMIUM, PART C : l'onglet « Verlauf », la coquille
//  « Frage an Josan » du Wochenplan (AssistentFrageSpaet) et la carte « Josan warnt vor ».
//  Clé josan:assistent_premium_1213 (fiche docs/schalter : part A). Chaque règle commence par
//  body[data-ap="1213"] : le point de montage (premium/Stil.jsx, part A) pose l'attribut et cette
//  feuille seulement quand la clé est « an ». Clé éteinte : aucune règle ne s'applique, rendu inchangé.
//
//  AUCUNE couleur nouvelle : seulement les jetons de l'app (--tinte, --flaeche, --grund, --linie*,
//  --tx-*, --akzent*, --st-*), clair et sombre par eux. Tailles : échelle var(--fs-*). Espaces :
//  var(--sp-*) et rem ; px seulement pour les bordures de 1px. Modèle : le langage zp- du Zwilling
//  premium (cartes nettes, rang rond, état vide posé, aucun débordement).
//
//  AssistentFrage.jsx ne bouge pas : l'onglet Verlauf est habillé par ses classes et attributs
//  (data-anker="assistent.verlauf", .ja-zeile, .ja-zeile-t, .ja-zeile-s, .ja-stumm, .ja-mehr).
// ============================================================
const P = 'body[data-ap="1213"]';
const V = `${P} .ja-gross [data-anker="assistent.verlauf"]`;
const SPAET = `${P} .ja[data-ap-spaet]`;
const JV = `${P} .josan-vorwarnung`;

/* L'horloge de l'état vide, dessinée en masque : elle prend la couleur du jeton (--tx-muted). */
const UHR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 2.6-6.4'/%3E%3Cpath d='M3 4v4h4'/%3E%3Cpath d='M12 7.5V12l3 2'/%3E%3C/svg%3E\")";
/* Le chevron de fin de ligne. */
const PFEIL = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 6l6 6-6 6'/%3E%3C/svg%3E\")";

export default `
${V}{counter-reset:apv;gap:0;margin:0;padding:0;border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche);box-shadow:0 0.0625rem 0.125rem color-mix(in srgb,var(--tinte) 6%,transparent),0 0.625rem 1.75rem color-mix(in srgb,var(--tinte) 7%,transparent);overflow-x:hidden;overflow-y:auto;min-width:0}
${V}>.ja-zeile{counter-increment:apv;position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--sp-1) var(--sp-3);margin:0;padding:var(--sp-3) var(--sp-4);border:0;border-top:1px solid var(--linie-weich);background:transparent;transition:background-color .15s ease;min-width:0}
${V}>.ja-zeile:first-child{border-top:0}
${V}>.ja-zeile::before{content:counter(apv);display:inline-flex;align-items:center;justify-content:center;width:1.875rem;height:1.875rem;border-radius:var(--r-voll);background:var(--grund);color:var(--tx-muted);font-size:var(--fs-sm);font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
${V}>.ja-zeile:first-child::before{background:var(--tinte);color:var(--flaeche)}
${V}>.ja-zeile::after{content:"";width:1.125rem;height:1.125rem;background:var(--tx-muted);-webkit-mask:${PFEIL} center/contain no-repeat;mask:${PFEIL} center/contain no-repeat;opacity:.7;pointer-events:none}
${V}>.ja-zeile:hover{background:var(--grund)}
${V}>.ja-zeile:hover::after{background:var(--akzent-tx);opacity:1}
${V} .ja-zeile-t{gap:0.1875rem;padding:var(--sp-1) 0;font-size:var(--fs-lg);font-weight:700;line-height:1.35;color:var(--tinte);overflow-wrap:anywhere}
${V} .ja-zeile-t::after{content:"";position:absolute;inset:0}
${V} .ja-zeile-t>span{display:block;min-width:0;overflow-wrap:anywhere}
${V} .ja-zeile-s{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:var(--fs-sm);font-weight:400;line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
${V} .ja-zeile-t:focus-visible{outline:none;box-shadow:none}
${V}>.ja-zeile:has(.ja-zeile-t:focus-visible){box-shadow:inset 0 0 0 0.125rem var(--akzent)}
${V}>.ja-mehr{align-self:stretch;display:flex;align-items:center;justify-content:center;min-height:var(--tap);margin:0;padding:var(--sp-2) var(--sp-4);border:0;border-top:1px solid var(--linie-weich);background:var(--flaeche);color:var(--tx-muted);font-size:var(--fs-sm);font-weight:650;text-decoration:none;text-align:center;overflow-wrap:anywhere}
${V}>.ja-mehr:hover{color:var(--st-gefahr);background:var(--grund)}
${V}:has(>.ja-stumm){border:0;background:transparent;box-shadow:none;overflow:visible}
${V}>.ja-stumm{position:relative;display:flex;align-items:center;gap:var(--sp-3);margin:0;padding:var(--sp-4);border:1px dashed var(--linie);border-radius:var(--r-m);background:var(--grund);color:var(--tx-body);font-size:var(--fs-md);font-weight:600;line-height:1.45;overflow-wrap:anywhere}
${V}>.ja-stumm::before{content:"";flex:none;width:2.5rem;height:2.5rem;border:1px solid var(--linie-weich);border-radius:var(--r-voll);background:var(--flaeche)}
${V}>.ja-stumm::after{content:"";position:absolute;left:calc(var(--sp-4) + 0.6875rem);top:50%;width:1.125rem;height:1.125rem;margin-top:-0.5625rem;background:var(--tx-muted);-webkit-mask:${UHR} center/contain no-repeat;mask:${UHR} center/contain no-repeat}

${SPAET} .ja-faden{min-height:0}
${SPAET}[data-ap-spaet="laedt"] .ja-faden>span{display:block;height:0.1875rem;border-radius:var(--r-voll);background:linear-gradient(90deg,transparent 0%,color-mix(in oklab,var(--akzent) 70%,transparent) 50%,transparent 100%) 0 0/40% 100% no-repeat,var(--grund);animation:ap-spaet-laden 1.1s ease-in-out infinite}
${SPAET}[data-ap-spaet="laedt"] .ja-btn-stark{cursor:progress}
@keyframes ap-spaet-laden{0%{background-position:-40% 0,0 0}100%{background-position:140% 0,0 0}}
@media (prefers-reduced-motion:reduce){${SPAET}[data-ap-spaet="laedt"] .ja-faden>span{animation:none;background:color-mix(in oklab,var(--akzent) 45%,var(--grund))}}

${JV}{display:flex;flex-direction:column;gap:0;padding:0;border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:0 0.0625rem 0.125rem color-mix(in srgb,var(--tinte) 6%,transparent),0 0.625rem 1.75rem color-mix(in srgb,var(--tinte) 7%,transparent);overflow:hidden;min-width:0}
${JV} .jv-kopf{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);margin:0;padding:var(--sp-4) var(--sp-5);border-bottom:1px solid var(--linie-weich)}
${JV} .jv-kopf .sx-h{margin:0;font-size:var(--fs-xl);font-weight:750;line-height:1.3;letter-spacing:-.01em;text-transform:none;color:var(--tinte);overflow-wrap:anywhere}
${JV} .sx-zaehler{display:inline-flex;align-items:center;justify-content:center;min-width:1.875rem;height:1.875rem;padding:0 var(--sp-2);border-radius:var(--r-voll);background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--fs-sm);font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
${JV} .jv-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-4) var(--sp-5);min-width:0}
${JV} .jv-gruppe+.jv-gruppe{border-top:1px solid var(--linie-weich)}
${JV} .jv-gruppe-kopf{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--sp-3);min-width:0}
${JV} .jv-text{font-size:var(--fs-lg);font-weight:700;line-height:1.35;color:var(--tinte);overflow-wrap:anywhere}
${JV} .jv-gruppe-n{background:var(--grund);color:var(--tx-muted)}
${JV} .jv-liste{list-style:none;margin:0;padding:0;border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--grund);overflow:hidden}
${JV} .jv-zeile{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3);font-size:var(--fs-md);line-height:1.4;color:var(--tx-body);overflow-wrap:anywhere}
${JV} .jv-zeile+.jv-zeile{border-top:1px solid var(--linie-weich)}
${JV} .jv-namen{min-width:0;overflow-wrap:anywhere}
${JV} .jv-n{flex:none;font-size:var(--fs-md);font-weight:800;font-variant-numeric:tabular-nums;color:var(--tinte)}
${JV} .jv-mehr>summary{display:flex;align-items:center;min-height:var(--tap);font-size:var(--fs-sm);font-weight:650;color:var(--akzent-tx);cursor:pointer}
${JV} .jv-mehr>summary:focus-visible{outline:none;box-shadow:var(--ring);border-radius:var(--r-s)}
${JV} .jv-mehr .jv-liste{margin-top:var(--sp-1)}
${JV} .jv-aktionen{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-2) var(--sp-4);margin:0}
${JV} .jv-oeffnen{display:inline-flex;align-items:center;justify-content:center;min-height:var(--tap);max-width:100%;padding:var(--sp-2) var(--sp-4);border:1px solid var(--tinte);border-radius:var(--r-knopf);background:var(--tinte);color:var(--flaeche);font:inherit;font-size:var(--fs-md);font-weight:750;line-height:1.25;cursor:pointer;overflow-wrap:anywhere}
${JV} .jv-oeffnen:hover{background:color-mix(in oklab,var(--tinte) 88%,var(--flaeche))}
${JV} .jv-oeffnen:focus-visible{outline:none;box-shadow:var(--ring)}
@media (max-width:40rem){${JV} .jv-kopf,${JV} .jv-gruppe{padding-left:var(--sp-4);padding-right:var(--sp-4)}${V}>.ja-zeile{padding:var(--sp-3)}}
`;
