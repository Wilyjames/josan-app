// PLANSPIEL 1222 · VILLE-PROPAGATION — la feuille du paquet (rem, couleurs de la ville ; seulement sous .vp et .vp-eben).
export const STIL = `
.ps1215 .vp{margin:0 0 1rem;color:var(--tinte,#E8F0F6)}
.ps1215 .vp .pl-h4:first-child{margin-top:0}
.ps1215 .vp-satz{margin:.375rem 0;font-size:var(--fs-md,.875rem);line-height:1.45;color:var(--leise,#B9CEDC)}
.ps1215 .vp-satz b{color:var(--tinte,#E8F0F6);font-weight:650}
.ps1215 .vp ul{list-style:none;margin:0;padding:0}
.ps1215 .vp-liste{display:grid;gap:.375rem}
.ps1215 .vp-v{border:1px solid var(--linie,#1C3345);border-radius:.75rem;background:var(--flaeche,#101F2B);overflow:hidden}
.ps1215 .vp-v.an{border-color:#FFB547}
.ps1215 .vp-kopf{display:grid;gap:.125rem;width:100%;min-height:2.75rem;padding:.625rem .75rem;border:0;background:transparent;color:inherit;text-align:left;font:inherit;cursor:pointer}
.ps1215 .vp-kopf:focus-visible,.ps1215 .vp-wen button:focus-visible,.ps1215 .vp-wege summary:focus-visible{outline:.125rem solid #FFB547;outline-offset:-.125rem}
.ps1215 .vp-kopf b{font-size:var(--fs-lg,.9375rem);font-weight:650;line-height:1.3}
.ps1215 .vp-kopf span{font-size:var(--fs-md,.875rem);line-height:1.35;color:var(--leise,#B9CEDC)}
.ps1215 .vp-kopf em{font-style:normal;font-size:var(--fs-sm,.8125rem);line-height:1.35;color:var(--leise,#9FB6C6)}
.ps1215 .vpr-dossier{padding:0 .75rem .75rem}
.ps1215 .vpr-dossier h5{margin:.625rem 0 .25rem;font-size:var(--fs-sm,.8125rem);font-weight:650;color:var(--tinte,#E8F0F6)}
.ps1215 .vp-wen li,.ps1215 .vp-schichten li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 .75rem;min-height:2rem;font-size:var(--fs-md,.875rem);line-height:1.35}
.ps1215 .vp-wen li+li,.ps1215 .vp-schichten li+li{border-top:1px solid var(--linie,#1C3345)}
.ps1215 .vp-wen button{min-height:2.75rem;padding:0;border:0;background:transparent;color:inherit;font:inherit;font-weight:600;text-decoration:underline;text-underline-offset:.1875rem;cursor:pointer}
.ps1215 .vp-wen span,.ps1215 .vp-schichten span{color:var(--leise,#B9CEDC)}
.ps1215 .vp-wen li[data-rolle="handelt"] span{color:#FFD27A;font-weight:650}
.ps1215 .vp-schichten b{font-weight:600}
.ps1215 .vp-schichten .vp-gruende,.ps1215 .vp-schichten .vp-hand{flex:1 1 100%}
.ps1215 .vp-schichten .vp-gruende{padding-bottom:.375rem;color:#FFD27A}
.ps1215 .vp-schichten .pl-kn{min-height:2.75rem;margin:.25rem 0 .5rem}
.ps1215 .vp-hand{padding:.25rem 0 .5rem}
.ps1215 .vp-dringend{display:grid;gap:.125rem;margin:.375rem 0 .5rem;padding:.625rem .75rem;border:1px solid #FFB547;border-radius:.75rem;font-size:var(--fs-md);line-height:1.4}
.ps1215 .vp-dringend[data-rot]{border-color:#FF6B5E}
.ps1215 .vp-dringend b{font-size:var(--fs-lg)}
.ps1215 .vp-dringend span{color:var(--leise,#B9CEDC)}
.ps1215 .pl[data-vp-n][data-vp-rot] .pl-fragen button[data-frage="laeuft"]::after{background:#FF6B5E;color:#1B0603}
.ps1215 .vp-eben[data-art="gezaehlt"]{border-color:var(--linie,#2A4659)}
@keyframes vp-zieht{from{stroke-dashoffset:1600}to{stroke-dashoffset:0}}
@keyframes vp-kommt{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:no-preference){.ps1215 .pl[data-vp-stufe="2"] .bezuege .bz-linie{stroke-dasharray:1600;animation:vp-zieht .8s ease-out both}
.ps1215 .pl[data-vp-stufe="2"] .bezuege :is(.bz-schild,.bz-pfeil){animation:vp-kommt .3s .5s both}}
.ps1215 .vp-wege{margin-top:.75rem}
.ps1215 .vp-wege summary{display:flex;align-items:center;min-height:2.75rem;font-size:var(--fs-md,.875rem);font-weight:650;cursor:pointer}
.ps1215 .vp-schritte{list-style:none;margin:.375rem 0 0;padding:0}
.ps1215 .vp-schritte li{display:grid;grid-template-columns:1.75rem 1fr;gap:.5rem;padding:.4375rem 0;font-size:var(--fs-md,.875rem);line-height:1.35}
.ps1215 .vp-schritte i{display:grid;place-items:center;width:1.625rem;height:1.625rem;border:1px solid var(--linie,#2A4659);border-radius:50%;font-style:normal;font-weight:650;color:var(--leise,#B9CEDC)}
.ps1215 .vp-schritte b{display:block;font-weight:600}
.ps1215 .vp-schritte em{font-style:normal;color:var(--leise,#9FB6C6)}
.ps1215 .vp-schritte li[data-stand="fertig"] i{border-color:#3FE0B0;color:#3FE0B0}
.ps1215 .vp-schritte li[data-stand="jetzt"] i{border-color:#FFB547;background:#FFB547;color:#1B1204}
.ps1215 .vp-schritte li[data-stand="jetzt"] em{color:#FFD27A}
.ps1215 .vp-eben-platz{position:absolute;z-index:12;right:.75rem;top:var(--pl-oben,4.75rem);width:min(23rem,calc(100% - 1.5rem));pointer-events:none}
.ps1215 .pl[data-seite] .vp-eben-platz{right:calc(min(30rem,46%) + 1.5rem);width:min(20rem,calc(54% - 2.25rem))}
.ps1215 .vpr-karte{display:none}
.ps1215 .vp-eben{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem .75rem;padding:.75rem .875rem;border:1px solid #FFB547;border-radius:.875rem;background:#0F2130;color:#F2F7FA;box-shadow:0 .75rem 2rem rgba(0,0,0,.45);pointer-events:auto}
.ps1215 .vp-eben[data-art="erledigt"]{border-color:#3FE0B0}
.ps1215 .vp-eben p{flex:1 1 14rem;margin:0;font-size:var(--fs-md,.875rem);line-height:1.4}
.ps1215 .vp-eben p span{display:block;color:#B9CEDC}
.ps1215 .vp-eben div{display:flex;gap:.375rem}
.ps1215 .vp-eben .pl-kn{min-height:2.75rem}
.ps1215 .pl-fragen button[data-frage="laeuft"]{position:relative}
.ps1215 .pl[data-vp-n] .pl-fragen button[data-frage="laeuft"]::after{content:var(--vp-n);box-sizing:border-box;position:absolute;top:.0625rem;right:.0625rem;min-width:1.0625rem;padding:0 .1875rem;border-radius:.5625rem;background:#FFB547;color:#1B1204;font-size:var(--fs-xs,.75rem);font-weight:700;line-height:1.0625rem;text-align:center}
.ps1215 .pab-folgen{display:none}
@media (max-width:47.5rem){.ps1215 .vp-eben-platz,.ps1215 .pl[data-seite] .vp-eben-platz{left:.75rem;right:.75rem;top:auto;width:auto;bottom:var(--vp-unten,4.25rem)}
.ps1215 .vp-eben{gap:.375rem;padding:.5rem .75rem}
.ps1215 .vp-eben p{font-size:var(--fs-sm,.8125rem);line-height:1.35}
.ps1215 .vp-eben p span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ps1215 .vpr-karte{display:inline-flex;min-height:2.75rem;margin:.375rem 0}
.ps1215 .pl[data-seite] .vp-eben-platz{bottom:auto;top:var(--vp-oben,.75rem)}}
`;
