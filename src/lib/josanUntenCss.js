// MA-TELEFON 24.12.2026 (ordre du Chef, 13:19) — LE MICRO DE JOSAN RESTE SOUS LE POUCE, AU TÉLÉPHONE.
//  Mesuré à 360 × 780 : chez le Mitarbeiter, le champ et le micro étaient à 941 px en ouvrant Josan ; au bureau, le clavier les couvrait (652 pour 440) ;
//  pendant la dictée, seul un petit carré rouge disait l'écoute, et on lisait 14 lettres de sa phrase.
//  La barre (champ, micro, « Fragen ») colle au bas de l'écran tant que Josan est là : au-dessus de la barre des onglets, ou du clavier (tastaturRand.js, --tastatur).
//  Au-dessus d'elle, dans la même barre, ce que Josan entend (JosanHoert.jsx). Le grand écran (1024 px et plus) ne change pas.
export const JOSAN_UNTEN_CSS = `
.ja-hoert{display:none}
@media (max-width:1023px){
.maapp .ja{--ja-unten:calc(var(--mx-tabbar-h,60px) + max(env(safe-area-inset-bottom,0px),var(--unten-frei,0px)))}
.shell .ja.ja-gross{--ja-unten:0px}
body:has(.mobbar) .shell .ja.ja-gross{--ja-unten:calc(64px + var(--sicher-unten,0px))}
html[data-tastatur] .maapp .ja,html[data-tastatur] body .shell .ja.ja-gross{--ja-unten:var(--tastatur)}
.maapp .ja>.ja-eingabe{position:sticky;bottom:var(--ja-unten);z-index:5;background:var(--flaeche);padding-block:8px;border-top:1px solid var(--linie-weich)}
html[data-tastatur] body .shell .ja.ja-gross>.ja-eingabe{bottom:var(--ja-unten);z-index:5}
.maapp .ja .ja-faden>*{scroll-margin-top:72px;scroll-margin-bottom:calc(var(--ja-unten) + 80px)}
.maapp .ja .ja-faden>span:last-child{scroll-margin-bottom:calc(var(--ja-unten) + 36px)}
html[data-tastatur] body .shell .ja.ja-gross .ja-faden>*{scroll-margin-bottom:calc(var(--ja-unten) + 96px)}
.maapp .ja>.ja-zustimmung,html[data-tastatur] body .shell .ja.ja-gross>.ja-zustimmung{position:sticky;bottom:var(--ja-unten);z-index:6;background:var(--flaeche)}
.ja>.ja-hinweis[data-anker="assistent.stimme-fehlt"]{position:sticky;bottom:calc(var(--ja-unten,0px) + 64px);z-index:6;margin:0;padding:10px 12px;border-radius:12px;background:var(--flaeche);color:var(--tinte);box-shadow:0 0 0 1px var(--linie),0 -6px 16px -10px rgb(0 0 0/.3)}
.ja>.ja-eingabe:has(>.ja-hoert){flex-wrap:wrap}
.ja>.ja-eingabe:has(>.ja-hoert) .ja-inp{flex:1 1 0}
.ja-hoert{order:-1;flex:1 0 100%;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;align-items:center;padding:8px 12px;border-radius:12px;background:var(--st-gefahr-fl);color:var(--tinte)}
.ja-hoert i{width:12px;height:12px;border-radius:50%;background:var(--st-gefahr);animation:ja-hoert 1.2s ease-in-out infinite}
.ja-hoert b{font-size:var(--fs-md);line-height:1.35}
.ja-hoert span{grid-column:1/-1;display:flex;flex-direction:column;justify-content:flex-end;max-height:calc(1.4em * 4);overflow:hidden;font-size:var(--fs-lg);line-height:1.4;overflow-wrap:anywhere}
.ja-hoert em{font:inherit!important;color:inherit}
.ja-hoert[data-laedt]{grid-template-columns:auto minmax(0,1fr) auto;background:var(--st-neutral-fl)}
.ja-hoert[data-laedt] i{background:var(--gold)}
.ja-hoert small{font-size:var(--fs-sm);font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.ja-hoert progress{grid-column:1/-1;appearance:none;width:100%;height:4px;border:0;border-radius:999px;overflow:hidden;background:var(--linie)}
.ja-hoert progress::-webkit-progress-bar{background:var(--linie)}
.ja-hoert progress::-webkit-progress-value{background:var(--gold);transition:inline-size .3s}
.ja-hoert progress::-moz-progress-bar{background:var(--gold)}
.ja-hoert[data-laedt] span{font-size:var(--fs-sm);color:var(--tx-muted)}
.ja>.ja-eingabe:has(>.ja-hoert[data-laedt]) .ja-inp::placeholder{color:transparent}
.ja>.ja-eingabe:has(>.ja-hoert[data-laedt]) .ja-ic-an.ja-ic-gross.ja-ic{animation:none}
.ja-ic-gross.ja-ic-an{animation:ja-hoert-ring 1.2s ease-out infinite}
}
@keyframes ja-hoert{50%{opacity:.35;transform:scale(.8)}}
@keyframes ja-hoert-ring{from{box-shadow:0 0 0 0 color-mix(in srgb,var(--st-gefahr) 45%,transparent)}to{box-shadow:0 0 0 12px transparent}}
@media (prefers-reduced-motion:reduce){.ja-hoert i,.ja-ic-gross.ja-ic-an{animation:none}}
`;
