// Ein Stil im Text (keine neue CSS-Datei : Grenze der Assets). Farben und Größen der App, Linien 1px, eine Fläche.
export const STIL = `
.pfg{max-width:60rem;color:var(--tinte);font-variant-numeric:tabular-nums}
.pfg h2{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}
.pfg p{margin:0}
.pfg .pfg-unter{margin:.25rem 0 1.25rem;color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.3125rem;max-width:40rem}
.pfg-tafel{background:var(--flaeche);border:1px solid var(--linie);border-radius:1.125rem;overflow:clip}
.pfg-kopf,.pfg-zeile{display:grid;grid-template-columns:minmax(11rem,1.3fr) repeat(4,minmax(7rem,1fr));gap:.75rem;align-items:center;padding:0 1.25rem}
.pfg-kopf{position:sticky;top:3.5rem;z-index:2;background:var(--flaeche);border-bottom:1px solid var(--linie);min-height:3.25rem;color:var(--tx-muted);font-size:var(--fs-xs);line-height:1.125rem;font-weight:600}
.pfg-zeile{min-height:3.5rem;border-top:1px solid var(--linie-weich,var(--linie))}
.pfg-kopf+.pfg-zeile{border-top:0}
.pfg-zeile[aria-busy=true]{opacity:.6}
.pfg-wer b{display:block;font-size:var(--fs-md);line-height:1.25rem;font-weight:600}
.pfg-wer span,.pfg-immer{color:var(--tx-muted);font-size:var(--fs-xs);line-height:1.125rem}
.pfg-immer{grid-column:2/-1}
.pfg-schalter{display:inline-flex;align-items:center;gap:.625rem;min-height:2.75rem;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:var(--fs-sm);cursor:pointer;text-align:left;justify-self:start}
.pfg-schalter:disabled{cursor:default}
.pfg-schalter i{flex:none;position:relative;width:2.75rem;height:1.625rem;border-radius:1rem;background:color-mix(in oklab,var(--tinte) 24%,transparent);transition:background .18s cubic-bezier(.2,.8,.2,1)}
.pfg-schalter i::after{content:"";position:absolute;top:.1875rem;left:.1875rem;width:1.25rem;height:1.25rem;border-radius:50%;background:#fff;box-shadow:0 1px .125rem #0005;transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.pfg-schalter[aria-checked=true] i{background:#1f8a5b}
.pfg-schalter[aria-checked=true] i::after{transform:translateX(1.125rem)}
.pfg-schalter:focus-visible,.pfg button:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.1875rem;border-radius:.5rem}
.pfg .pfg-name{display:none}
.pfg-tief{color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.3125rem}
.pfg-fest{padding:1rem 1.25rem;border-top:1px solid var(--linie);color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.3125rem}
.pfg-meldung{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem 1rem;min-height:3.25rem;margin:0 0 1rem;padding:.25rem 1.25rem;border-radius:.75rem;background:var(--flaeche);border:1px solid var(--linie);font-size:var(--fs-sm);line-height:1.3125rem}
.pfg-unten{position:sticky;bottom:1rem;z-index:3}
.pfg-unten .pfg-meldung{margin:1rem 0 0;box-shadow:0 1px .125rem #0002,0 .5rem 1.5rem #0002}
.pfg-neben{min-height:2.75rem;padding:0 1rem;border:1px solid var(--linie);border-radius:.75rem;background:none;color:inherit;font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer}
.pfg-verlauf{margin-top:2rem}
.pfg-verlauf h3{margin:0 0 .5rem;font-size:var(--fs-md);line-height:1.25rem;font-weight:600}
.pfg-verlauf li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.25rem 1rem;min-height:3.25rem;padding:.5rem 0;border-top:1px solid var(--linie-weich,var(--linie));font-size:var(--fs-sm);line-height:1.3125rem}
.pfg-verlauf ul{margin:0;padding:0;list-style:none}
.pfg-verlauf small{display:block;color:var(--tx-muted);font-size:var(--fs-xs);line-height:1.125rem}
@media (max-width:44rem){
.pfg-kopf{display:none}
.pfg-zeile{grid-template-columns:1fr;gap:0;padding:.875rem 1rem}
.pfg-zeile:first-of-type{border-top:0}
.pfg-immer{grid-column:auto}
.pfg-schalter{width:100%;justify-content:space-between;flex-direction:row-reverse}
.pfg .pfg-name{display:inline}
.pfg-tief{display:flex;align-items:center;justify-content:space-between;gap:.75rem;min-height:2.75rem}
.pfg-fest,.pfg-meldung{padding-inline:1rem}
.pfg-unten{bottom:calc(4.75rem + env(safe-area-inset-bottom,0rem))}
}
@media (prefers-reduced-motion:reduce){.pfg-schalter i,.pfg-schalter i::after{transition:none}}
`;
