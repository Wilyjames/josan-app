// Z1 · AP-A (13.12.2026) — la COQUE du Josan-Assistent premium (clé josan:assistent_premium_1213).
// En-tête, bouton « Assistent KI », onglets, barre « Fragen » et micro. Préfixe body[data-ap="1213"] (posé par Stil.jsx).
// Couleurs : les jetons de l'app seulement (--tinte, --flaeche, --grund, --linie*, --tx-*, --akzent*, --st-*) et la nuit/l'or
// déjà posés sur la racine par la refonte (--rfa-nacht, --rfa-nacht-tx, --rfa-gold). Tailles : --fs-* ; mesures en rem.
const P = 'body[data-ap="1213"] .shell .ja.ja-gross';
const KI = '[data-anker="assistent.ki-schalter"]';
// Le Katalog « Was kann ich dich fragen? » posé sous l'écran (KatalogSchirm.jsx) : même langue que les cartes de Heute.
const K = 'body[data-ap="1213"] .shell .kat-wrap';
// « Wörterbuch der Firma » (WoerterbuchSchirm.jsx) et « Josan denkt mit » (JosanBand.jsx) — seulement tant que l'écran Assistent est monté (body[data-ap]).
const W = 'body[data-ap="1213"] .shell .wb.card';
const JB = 'body[data-ap="1213"] .shell .jd-band:not(.jd-band-zeile)';
const SCHATTEN = "0 .0625rem .125rem color-mix(in srgb,var(--tinte) 6%,transparent),0 .625rem 1.75rem color-mix(in srgb,var(--tinte) 7%,transparent)";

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
${P} .ja-reiter{display:flex;flex-wrap:wrap;align-self:flex-start;gap:.25rem;max-width:100%;margin:var(--sp-1) 0 0;padding:.3125rem;border:1px solid var(--linie-weich);border-radius:1.5rem;background:var(--grund);overflow:visible}
${P} .ja-reiter>.ja-reit{flex:0 0 auto;width:auto;min-height:2.5rem;padding:0 1.125rem;border:0;border-radius:10rem;background:transparent;color:var(--tx-muted);font-size:var(--fs-md);font-weight:650;line-height:1.2;white-space:nowrap;text-align:center}
${P} .ja-reiter>.ja-reit:hover{color:var(--tinte)}
${P} .ja-reiter>.ja-reit.ja-reit-an{background:var(--rfa-nacht);color:var(--rfa-nacht-tx);font-weight:750;box-shadow:0 .25rem .75rem -.375rem color-mix(in srgb,var(--rfa-nacht) 80%,transparent)}
${P} .ja-eingabe{gap:var(--sp-2);padding-top:var(--sp-4);padding-bottom:var(--sp-4);border-top:1px solid var(--linie-weich);background:color-mix(in oklab,var(--grund) 60%,var(--flaeche))} ${P} .ja-zustimmung{position:sticky;bottom:0;z-index:3;box-shadow:0 -.5rem 1.25rem -.75rem color-mix(in srgb,var(--tinte) 28%,transparent)} body[data-ap="1213"]:has(.mobbar) .shell .ja.ja-gross .ja-zustimmung{bottom:calc(4rem + var(--sicher-unten))}
${P} .ja-eingabe .ja-inp{min-height:3rem;padding:0 1.125rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-md);box-shadow:0 .0625rem .125rem color-mix(in srgb,var(--tinte) 6%,transparent)}
${P} .ja-eingabe .ja-inp:focus{outline:none;border-color:var(--akzent);box-shadow:0 0 0 .1875rem color-mix(in oklab,var(--akzent) 28%,transparent)}
${P} .ja-eingabe .ja-ic.ja-ic-gross{flex:none;width:3rem;height:3rem;min-height:3rem;border:1px solid var(--linie);border-radius:50%;background:var(--flaeche);color:var(--tinte)}
${P} .ja-eingabe .ja-ic.ja-ic-gross:hover{border-color:var(--akzent)}
${P} .ja-eingabe .ja-ic.ja-ic-gross.ja-ic-an{border-color:var(--st-gefahr);background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${P} .ja-eingabe .ja-btn.ja-btn-stark{flex:none;min-height:3rem;padding:0 1.5rem;border-radius:.875rem;font-size:var(--fs-md);font-weight:750}
${P} .ja-eingabe .ja-btn.ja-btn-stark:disabled{opacity:.55;cursor:not-allowed}
${P} .ja-fuss{padding-top:0;font-size:var(--fs-xs);line-height:1.5;color:var(--tx-muted);background:color-mix(in oklab,var(--grund) 60%,var(--flaeche))}
${K}{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--sp-3);padding:var(--sp-5) 0 var(--sp-3)}
${K}>:not(.kat-gruppe){grid-column:1/-1}
${K} .kat-kopf{gap:.375rem;margin-bottom:var(--sp-1)}
${K} .kat-titel{display:flex;align-items:center;gap:.75rem;margin:0;font-size:var(--fs-3xl);font-weight:750;line-height:1.2;letter-spacing:-.015em;color:var(--tinte)}
${K} .kat-titel::before{content:"";flex:none;width:.25rem;height:1.5rem;border-radius:.125rem;background:var(--akzent)}
${K} .kat-sub{margin:0;padding-left:1rem;font-size:var(--fs-md);font-weight:550;line-height:1.45;color:var(--tx-muted)}
${K} .kat-leiste{display:flex;flex-wrap:wrap;align-items:center;gap:.625rem;padding:.625rem;border:1px solid var(--linie-weich);border-radius:1.125rem;background:var(--flaeche);box-shadow:${SCHATTEN}}
${K} .kat-suche{flex:1 1 16rem;min-width:0;min-height:2.75rem;padding:0 1rem;border:1px solid var(--linie);border-radius:.75rem;background:var(--grund);color:var(--tinte);font-size:var(--fs-md)}
${K} .kat-suche:focus,${K} .kat-suche:focus-visible{outline:none;border-color:var(--akzent);box-shadow:0 0 0 .1875rem color-mix(in oklab,var(--akzent) 28%,transparent)}
${K} .kat-schalter{display:inline-flex;align-items:center;gap:.625rem;min-height:2.75rem;max-width:100%;padding:0 1rem 0 .75rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--grund);color:var(--tx-body);font-size:var(--fs-sm);font-weight:650;line-height:1.3;cursor:pointer}
${K} .kat-schalter:hover{border-color:var(--linie)}
${K} .kat-schalter input{appearance:none;-webkit-appearance:none;flex:none;display:inline-grid;place-content:center;width:1.25rem;height:1.25rem;margin:0;border:1px solid var(--linie);border-radius:.375rem;background:var(--flaeche);cursor:pointer}
${K} .kat-schalter input::after{content:"";width:.3125rem;height:.625rem;margin-top:-.125rem;border:solid transparent;border-width:0 .125rem .125rem 0;transform:rotate(45deg)}
${K} .kat-schalter input:checked{border-color:var(--rfa-nacht);background:var(--rfa-nacht)}
${K} .kat-schalter input:checked::after{border-color:var(--rfa-gold)}
${K} .kat-schalter input:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
${K} .kat-leer{padding:1rem 1.125rem;border-radius:.875rem;background:var(--grund);color:var(--tx-body);font-size:var(--fs-md)}
${K} .kat-gruppe{gap:0;min-width:0;border:1px solid var(--linie-weich);border-radius:1.125rem;background:var(--flaeche);box-shadow:${SCHATTEN};overflow:hidden}
${K} .kat-gruppe>summary{gap:.75rem;min-height:3.5rem;padding:.75rem 1.25rem;border-bottom:0;transition:background-color .15s}
${K} .kat-gruppe>summary:hover{background:color-mix(in oklab,var(--grund) 60%,var(--flaeche))}
${K} .kat-gruppe>summary:focus-visible{outline:.125rem solid var(--akzent);outline-offset:-.125rem}
${K} .kat-gruppe>summary .kat-gruppe-titel{flex:0 1 auto;min-width:0;margin:0;padding:0;border:0;font-size:var(--fs-lg);font-weight:700;line-height:1.3;color:var(--tinte);overflow-wrap:anywhere}
${K} .kat-gruppe>summary .kat-gruppe-n{display:inline-flex;align-items:center;justify-content:center;min-width:2rem;height:1.625rem;padding:0 .5rem;border-radius:10rem;background:var(--grund);color:var(--tx-body);font-size:var(--fs-sm);font-weight:750;font-variant-numeric:tabular-nums}
${K} .kat-gruppe>summary .linien-icon{margin-left:auto}
${K} .kat-gruppe[open]>summary{border-bottom:1px solid var(--linie-weich)}
${K} .kat-gruppe[open]>summary .kat-gruppe-n{background:var(--rfa-nacht);color:var(--rfa-nacht-tx)}
${K} .kat-liste{gap:0;max-height:none;overflow:visible;padding:0;scrollbar-gutter:auto;-webkit-mask-image:none;mask-image:none}
${K} .kat-zeile{align-items:center;gap:.25rem .75rem;min-height:3rem;padding:.25rem 1.25rem;border:0;border-radius:0;background:transparent}
${K} .kat-zeile+.kat-zeile{border-top:1px solid var(--linie-weich)}
${K} .kat-zeile:hover{background:color-mix(in oklab,var(--grund) 60%,var(--flaeche))}
${K} .kat-satz{font-size:var(--fs-md);line-height:1.45;color:var(--tinte)}
${K} .kat-klick{min-height:2.75rem;text-align:left}
${K} .kat-zeile>span.kat-satz{padding:.625rem 0}
${K} .kat-hinweis{display:inline-flex;align-items:center;min-height:1.5rem;padding:0 .625rem;border:1px dashed var(--linie);border-radius:10rem;background:transparent;color:var(--tx-muted);font-size:var(--fs-xs);font-weight:650;letter-spacing:0;text-transform:none;white-space:nowrap}
${K} .kat-klick:hover{color:var(--akzent-tx);text-decoration:none}
${K} .kat-gesperrt{opacity:1}
${K} .kat-gesperrt .kat-satz,${K} .kat-traeger{color:var(--tx-muted)}
${K} .kat-traeger{font-size:var(--fs-sm)}
@media (min-width:120rem){${K}{grid-template-columns:repeat(2,minmax(0,1fr))}}
${W}{gap:var(--sp-4);padding:1.25rem 1.375rem;border:1px solid var(--linie-weich);border-radius:1.125rem;background:var(--flaeche);box-shadow:${SCHATTEN}}
${W} .wb-t{display:flex;align-items:center;gap:.75rem;margin:0;font-size:var(--fs-xl);font-weight:750;line-height:1.25;color:var(--tinte)}
${W} .wb-t::before{content:"";flex:none;width:.25rem;height:1.25rem;border-radius:.125rem;background:var(--akzent)}
${W}>.wb-hinweis{margin:-.5rem 0 0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
${W} .wb-block{display:flex;flex-direction:column;gap:.625rem;padding:1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
${W} .wb-h{gap:.625rem;margin:0;font-size:var(--fs-md);font-weight:750;color:var(--tinte)}
${W} .wb-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:1.75rem;height:1.5rem;padding:0 .5rem;border-radius:10rem;background:var(--flaeche);border:1px solid var(--linie-weich);color:var(--tx-body);font-size:var(--fs-sm);font-weight:750;font-variant-numeric:tabular-nums}
${W} .wb-leer{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}
${W} .wb-suche{width:100%;max-width:28rem;min-height:2.75rem;padding:0 1rem;border:1px solid var(--linie);border-radius:.75rem;background:var(--flaeche);font-size:var(--fs-md)}
${W} .wb-suche:focus{outline:none;border-color:var(--akzent);box-shadow:0 0 0 .1875rem color-mix(in oklab,var(--akzent) 28%,transparent)}
${W} .wb-liste{gap:0;max-height:none;overflow:visible;padding:0;-webkit-mask-image:none;mask-image:none;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--flaeche)}
${W} .wb-zeile{padding:.625rem .875rem;border:0;border-top:1px solid var(--linie-weich)}
${W} .wb-zeile:first-child{border-top:0}
${W} .wb-wort{font-weight:700;color:var(--tinte)}
${W} .wb-her{font-size:var(--fs-sm);color:var(--tx-muted)}
${JB}{gap:.75rem;padding:1.125rem 1.375rem;border:1px solid var(--linie-weich);border-radius:1.125rem;background:var(--flaeche);box-shadow:${SCHATTEN};overflow:hidden}
${JB}::before{height:.1875rem;border-radius:0;background:linear-gradient(90deg,var(--akzent),color-mix(in oklab,var(--akzent) 25%,transparent))}
${JB}.jd-band-stumm::before{background:var(--linie)}
${JB} .jd-kopf{gap:.625rem;padding-bottom:0;font-size:var(--fs-md);font-weight:750;letter-spacing:0;text-transform:none;color:var(--tinte)}
${JB} .jd-leer{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tx-body)}
${JB} .jd-anderswo{display:flex;flex-wrap:wrap;align-items:center;gap:.625rem 1rem;padding:.75rem .875rem .75rem 1rem;border-radius:.875rem;background:var(--grund)}
${JB} .jd-anderswo .sm-chip{display:inline-flex;align-items:center;justify-content:center;min-width:1.75rem;height:1.5rem;padding:0 .5rem;border-radius:10rem;background:var(--rfa-nacht,var(--tinte));color:var(--rfa-nacht-tx,var(--flaeche));font-size:var(--fs-sm);font-weight:750;font-variant-numeric:tabular-nums}
${JB} .jd-anderswo .jd-g{min-height:2.5rem;padding:0 1.125rem;border-radius:.75rem;font-size:var(--fs-sm);font-weight:750}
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
${K} .kat-titel{font-size:var(--fs-2xl)}
${K} .kat-leiste>*{flex:1 1 100%}
${K} .kat-gruppe>summary{padding:.625rem 1rem}
${K} .kat-zeile{gap:.375rem .75rem;padding:.625rem 1rem}
${K} .kat-zeile>span.kat-satz{padding:0}
}
`;
