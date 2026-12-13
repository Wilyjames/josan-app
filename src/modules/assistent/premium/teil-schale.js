// Z1 · AP-A (13.12.2026) — la COQUE du Josan-Assistent premium (clé josan:assistent_premium_1213).
// En-tête, bouton « Assistent KI », onglets, barre « Fragen » et micro. Préfixe body[data-ap="1213"] (posé par Stil.jsx).
// Couleurs : les jetons de l'app seulement (--tinte, --flaeche, --grund, --linie*, --tx-*, --akzent*, --st-*) et la nuit/l'or
// déjà posés sur la racine par la refonte (--rfa-nacht, --rfa-nacht-tx, --rfa-gold). Tailles : --fs-* ; mesures en rem.
const P = 'body[data-ap="1213"] .shell .ja.ja-gross';
const KI = '[data-anker="assistent.ki-schalter"]';

export default `
${P}{position:relative}
${P} .ja-buehne{position:relative;gap:var(--sp-4);padding-top:var(--sp-5);padding-bottom:var(--sp-5);border-radius:1.25rem 1.25rem 0 0;border-bottom:1px solid var(--linie-weich);background:linear-gradient(135deg,color-mix(in oklab,var(--akzent) 9%,var(--flaeche)) 0%,var(--flaeche) 62%);overflow:hidden}
${P} .ja-buehne::before{content:"";position:absolute;inset:0 0 auto 0;height:.1875rem;background:linear-gradient(90deg,var(--akzent),color-mix(in oklab,var(--akzent) 25%,transparent))}
${P} .ja-buehne .ja-marke-gross{width:3rem;height:3rem;flex:none;border:0;border-radius:.875rem;background:var(--rfa-nacht);color:var(--rfa-gold);font-size:var(--fs-xl);font-weight:800;box-shadow:0 .375rem 1rem -.5rem color-mix(in srgb,var(--rfa-nacht) 80%,transparent)}
${P} .ja-buehne .ja-titel{margin:0;font-size:var(--fs-3xl);font-weight:750;line-height:1.2;letter-spacing:-.015em;color:var(--tinte);overflow-wrap:anywhere}
${P} .ja-buehne .ja-beruf{margin:.25rem 0 0;font-size:var(--fs-md);font-weight:550;line-height:1.4;color:var(--tx-muted);overflow-wrap:anywhere}
${P}>${KI}{position:absolute;top:calc(var(--sp-5) + .25rem);right:var(--sp-5);z-index:1;justify-content:flex-end}
${P}:has(>${KI}) .ja-buehne{padding-right:14rem}
${P} [data-anker="assistent.ki-schalter-knopf"]{display:inline-flex;align-items:center;gap:.5rem;min-height:2.5rem;padding:0 1rem 0 .875rem;border:1px solid var(--linie);border-radius:10rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:700;line-height:1.2;white-space:nowrap;box-shadow:0 .0625rem .125rem color-mix(in srgb,var(--tinte) 8%,transparent);cursor:pointer}
${P} [data-anker="assistent.ki-schalter-knopf"]::before{content:"";flex:none;width:.625rem;height:.625rem;border-radius:50%;background:var(--tx-muted);box-shadow:0 0 0 .1875rem color-mix(in oklab,var(--tx-muted) 20%,transparent)}
${P} [data-anker="assistent.ki-schalter-knopf"][aria-pressed="true"]::before{background:var(--akzent);box-shadow:0 0 0 .1875rem color-mix(in oklab,var(--akzent) 30%,transparent)}
${P} [data-anker="assistent.ki-schalter-knopf"]:hover:not(:disabled){border-color:var(--akzent)}
${P} [data-anker="assistent.ki-schalter-knopf"]:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
${P} .ja-reiter{display:flex;flex-wrap:nowrap;align-self:flex-start;gap:.25rem;max-width:100%;margin:var(--sp-1) 0 0;padding:.3125rem;border:1px solid var(--linie-weich);border-radius:10rem;background:var(--grund);overflow-x:auto;scrollbar-width:none}
${P} .ja-reiter>.ja-reit{flex:0 0 auto;width:auto;min-height:2.5rem;padding:0 1.125rem;border:0;border-radius:10rem;background:transparent;color:var(--tx-muted);font-size:var(--fs-md);font-weight:650;line-height:1.2;white-space:nowrap;text-align:center}
${P} .ja-reiter>.ja-reit:hover{color:var(--tinte)}
${P} .ja-reiter>.ja-reit.ja-reit-an{background:var(--rfa-nacht);color:var(--rfa-nacht-tx);font-weight:750;box-shadow:0 .25rem .75rem -.375rem color-mix(in srgb,var(--rfa-nacht) 80%,transparent)}
${P} .ja-eingabe{gap:var(--sp-2);padding-top:var(--sp-4);padding-bottom:var(--sp-4);border-top:1px solid var(--linie-weich);background:color-mix(in oklab,var(--grund) 60%,var(--flaeche))}
${P} .ja-eingabe .ja-inp{min-height:3rem;padding:0 1.125rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-md);box-shadow:0 .0625rem .125rem color-mix(in srgb,var(--tinte) 6%,transparent)}
${P} .ja-eingabe .ja-inp:focus{outline:none;border-color:var(--akzent);box-shadow:0 0 0 .1875rem color-mix(in oklab,var(--akzent) 28%,transparent)}
${P} .ja-eingabe .ja-ic.ja-ic-gross{flex:none;width:3rem;height:3rem;min-height:3rem;border:1px solid var(--linie);border-radius:50%;background:var(--flaeche);color:var(--tinte)}
${P} .ja-eingabe .ja-ic.ja-ic-gross:hover{border-color:var(--akzent)}
${P} .ja-eingabe .ja-ic.ja-ic-gross.ja-ic-an{border-color:var(--st-gefahr);background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${P} .ja-eingabe .ja-btn.ja-btn-stark{flex:none;min-height:3rem;padding:0 1.5rem;border-radius:.875rem;font-size:var(--fs-md);font-weight:750}
${P} .ja-eingabe .ja-btn.ja-btn-stark:disabled{opacity:.55;cursor:not-allowed}
${P} .ja-fuss{padding-top:0;font-size:var(--fs-xs);line-height:1.5;color:var(--tx-muted);background:color-mix(in oklab,var(--grund) 60%,var(--flaeche))}
@media (max-width:38.75rem){
${P}>${KI}{position:static;justify-content:flex-start}
${P}:has(>${KI}) .ja-buehne{padding-right:var(--sp-4)}
${P} .ja-buehne{gap:var(--sp-3);padding-top:var(--sp-4);padding-bottom:var(--sp-4)}
${P} .ja-buehne .ja-marke-gross{width:2.75rem;height:2.75rem}
${P} .ja-buehne .ja-titel{font-size:var(--fs-2xl)}
${P} .ja-buehne .ja-beruf{font-size:var(--fs-sm)}
${P} .ja-reiter{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));align-self:stretch;border-radius:1rem}
${P} .ja-reiter>.ja-reit{display:inline-flex;align-items:center;justify-content:center;grid-column:span 2;min-width:0;min-height:2.75rem;padding:0 .375rem;font-size:var(--fs-sm);white-space:normal}
${P} .ja-reiter>.ja-reit:nth-child(n+4){grid-column:span 3}
${P} .ja-eingabe .ja-btn.ja-btn-stark{padding:0 1rem}
}
`;
