// ============================================================
//  Z1 · D1 (13.12.2026) — LE LANGAGE VISUEL COMMUN DU ZWILLING (clé zwilling:premium_ueberall_1213).
//  Une seule feuille, préfixe zp-, posée une fois dans <head> par <ZpStil/> (Teile.jsx). Seulement les jetons de l'app
//  (--akzent*, --flaeche, --grund, --linie*, --tinte, --tx-*, --st-*), clair et sombre par eux ; tailles de l'échelle
//  var(--fs-*) seulement (et 38 px, Einzelstück, pour le chiffre fort).
//  Six pièces : en-tête de section · chiffre fort · chaîne · statut par FORME et couleur · action principale · repli.
//  Réutilisée par HOTFIX 3 (Regler) et HOTFIX 4 (Digitaler Zwilling) : un seul langage pour les trois modules.
// ============================================================
export const ZP_CSS = `
.zp{display:flex;flex-direction:column;gap:16px;min-width:0;box-sizing:border-box;color:var(--tinte);container-type:inline-size;container-name:zp}
.zp *,.zp *::before,.zp *::after{box-sizing:border-box}
.zp-karte{position:relative;display:flex;flex-direction:column;gap:16px;min-width:0;padding:20px 22px;border:1px solid var(--linie-weich);border-radius:18px;background:var(--flaeche);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 6%,transparent),0 10px 28px color-mix(in srgb,var(--tinte) 7%,transparent);overflow:hidden}
.zp-karte[data-held]{background:linear-gradient(135deg,color-mix(in oklab,var(--akzent) 10%,var(--flaeche)) 0%,var(--flaeche) 55%)}
.zp-karte[data-held]::before{content:"";position:absolute;inset:0 0 auto 0;height:3px;background:linear-gradient(90deg,var(--akzent),color-mix(in oklab,var(--akzent) 40%,transparent))}
.zp-karte[data-ton=gefahr]::before{background:var(--st-gefahr)}
.zp-karte[data-ton=ok]::before{background:var(--st-ok)}
.zp-kopf{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px 20px;min-width:0}
.zp-kopf-text{display:flex;flex-direction:column;gap:4px;flex:1 1 16rem;min-width:0}
.zp-marke{display:inline-flex;align-items:center;gap:8px;margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.zp-marke svg{flex:none}
.zp-titel{margin:0;font-size:var(--fs-3xl);font-weight:750;line-height:1.25;letter-spacing:-.015em;color:var(--tinte);overflow-wrap:anywhere}
.zp-titel[data-klein]{font-size:var(--fs-xl)}
.zp-satz{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tx-body);overflow-wrap:anywhere}
.zp-held{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:none;max-width:100%;text-align:right}
.zp-held b{font-size:38px;font-weight:800;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--tinte)}
.zp-held b[data-ton=gefahr]{color:var(--st-gefahr)}
.zp-held b[data-ton=warn]{color:var(--st-warn)}
.zp-held b[data-ton=ok]{color:var(--st-ok)}
.zp-held b[data-ton=akzent]{color:var(--akzent-tx)}
.zp-held b[data-ton=ungemessen]{color:var(--tx-muted)}
.zp-held span{font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted);overflow-wrap:anywhere}
@container zp (max-width:560px){.zp-held{align-items:flex-start;text-align:left}.zp-held b{font-size:var(--fs-5xl)}.zp-titel{font-size:var(--fs-2xl)}.zp-karte{padding:16px}}
.zp-zahlen{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:10px;margin:0;padding:0;list-style:none;min-width:0}
.zp-zahl{display:flex;flex-direction:column;gap:4px;min-width:0;container-type:inline-size;padding:14px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--grund)}
.zp-zahl>span{font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted);overflow-wrap:break-word;hyphens:auto}
.zp-zahl>b{font-size:var(--fs-5xl);font-weight:800;line-height:1.05;letter-spacing:-.015em;font-variant-numeric:tabular-nums;color:var(--tinte);overflow-wrap:break-word;hyphens:auto;-webkit-hyphens:auto}
.zp-zahl>small{font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted);overflow-wrap:anywhere}
.zp-zahl[data-ton=gefahr]{border-color:color-mix(in oklab,var(--st-gefahr) 35%,var(--linie-weich));background:var(--st-gefahr-fl)}
.zp-zahl[data-ton=gefahr]>b{color:var(--st-gefahr)}
.zp-zahl[data-ton=warn]{border-color:color-mix(in oklab,var(--st-warn) 35%,var(--linie-weich));background:var(--st-warn-fl)}
.zp-zahl[data-ton=warn]>b{color:var(--st-warn)}
.zp-zahl[data-ton=ok]>b{color:var(--st-ok)}
@container zp (max-width:560px){.zp-zahlen{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.zp-zahlen:has(>:nth-child(3):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}.zp-zahlen:has(>:nth-child(3):last-child)>.zp-zahl{padding:10px 8px}.zp-zahlen>:only-child{grid-column:1/-1}.zp-zahl{padding:10px 12px}.zp-zahl>b{font-size:var(--fs-3xl)}}
.zp-zahl[data-ton=akzent]>b{color:var(--akzent-tx)}
.zp-zahl[data-ton=ungemessen]{border-style:dashed;background:transparent}
.zp-zahl[data-ton=ungemessen]>b{font-size:var(--fs-2xl);color:var(--tx-muted);font-weight:700}
.zp-balken{position:relative;height:8px;border-radius:999px;background:var(--grund);overflow:hidden}
.zp-balken i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:linear-gradient(90deg,var(--akzent),color-mix(in oklab,var(--akzent) 65%,var(--tinte)))}
.zp-kette{display:flex;align-items:flex-start;margin:0;padding:0;list-style:none;min-width:0;overflow-x:auto;scrollbar-width:thin}
.zp-glied{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;flex:1 1 0;min-width:4.6rem;padding:0 4px;text-align:center}
.zp-glied::before{content:"";position:absolute;top:15px;left:calc(-50% + 17px);right:calc(50% + 17px);height:2px;border-radius:2px;background:var(--linie)}
.zp-glied:first-child::before{display:none}
.zp-glied[data-stand=gefahr]::before,.zp-glied[data-stand=warn]::before{background:linear-gradient(90deg,var(--linie),var(--st-gefahr))}
.zp-knoten{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:999px;border:2px solid var(--linie);background:var(--flaeche);color:var(--tx-muted);font-size:var(--fs-sm);font-weight:800;font-variant-numeric:tabular-nums}
.zp-glied[data-stand=ok] .zp-knoten{border-color:var(--st-ok);background:var(--st-ok-fl);color:var(--st-ok)}
.zp-glied[data-stand=warn] .zp-knoten{border-color:var(--st-warn);background:var(--st-warn-fl);color:var(--st-warn);border-radius:8px;transform:rotate(45deg)}
.zp-glied[data-stand=warn] .zp-knoten>span{transform:rotate(-45deg)}
.zp-glied[data-stand=gefahr] .zp-knoten{border-color:var(--st-gefahr);background:var(--st-gefahr);color:var(--flaeche);border-radius:8px}
.zp-glied[data-stand=ungemessen] .zp-knoten{border-style:dashed}
.zp-glied[data-ich] .zp-knoten{box-shadow:0 0 0 4px color-mix(in oklab,var(--akzent) 35%,transparent)}
.zp-glied-name{font-size:var(--fs-sm);font-weight:650;line-height:1.3;color:var(--tx-body);overflow-wrap:anywhere}
.zp-glied[data-ich] .zp-glied-name{color:var(--tinte);font-weight:800}
.zp-kette-legende{display:none;margin:-6px 0 0;font-size:var(--fs-sm);font-weight:700;color:var(--tinte);overflow-wrap:anywhere}
@container zp (max-width:560px){.zp-kette{overflow:visible}.zp-glied{min-width:0;padding:0 1px}.zp-glied-name,.zp-glied-wert{display:none}.zp-knoten{width:28px;height:28px}.zp-glied::before{top:13px;left:calc(-50% + 15px);right:calc(50% + 15px)}.zp-kette-legende{display:block}}
.zp-glied-wert{font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted);font-variant-numeric:tabular-nums}
.zp-glied[data-stand=ok] .zp-glied-wert{color:var(--st-ok)}.zp-glied[data-stand=warn] .zp-glied-wert{color:var(--st-warn)}.zp-glied[data-stand=gefahr] .zp-glied-wert{color:var(--st-gefahr)}.zp-glied[data-ich]:not([data-stand=gefahr]) .zp-glied-wert{color:var(--akzent-tx)}
.zp-st{display:inline-flex;align-items:center;gap:6px;flex:0 1 auto;max-width:100%;min-height:26px;padding:4px 10px 4px 7px;border-radius:13px;font-size:var(--fs-sm);font-weight:700;line-height:1.25;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;background:var(--grund);color:var(--tx-body)}
.zp-st svg{flex:none}
.zp-st[data-stand=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.zp-st[data-stand=warn]{background:var(--st-warn-fl);color:var(--st-warn)}
.zp-st[data-stand=gefahr]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.zp-st[data-stand=info]{background:var(--st-info-fl);color:var(--st-info)}
.zp-st[data-stand=ungemessen]{background:transparent;border:1px dashed var(--linie);color:var(--tx-muted)}
.zp-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);min-width:0;overflow:hidden}
.zp-zeile{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:4px 14px;padding:14px 16px;border-top:1px solid var(--linie-weich);min-width:0}
.zp-zeile:first-child{border-top:0}
.zp-zeile[data-ohne-vorne]{grid-template-columns:minmax(0,1fr) auto}
.zp-zeile[data-ohne-vorne] .zp-zeile-mehr{grid-column:1/3}
.zp-zeile[data-erst]{background:color-mix(in oklab,var(--akzent) 6%,var(--flaeche))}
.zp-zeile-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.zp-zeile-titel{margin:0;font-size:var(--fs-lg);font-weight:700;line-height:1.35;color:var(--tinte);overflow-wrap:anywhere}
.zp-zeile-meta{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.zp-zeile-rechts{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;min-width:0}
.zp-zeile-mehr{grid-column:2/4;min-width:0}
.zp-zeile-mehr{display:flex;flex-direction:column;gap:8px}
.zp-ursachen{position:relative;display:flex;flex-direction:column;gap:8px;margin:2px 0 0;padding:0 0 0 20px;list-style:none}
.zp-ursachen::before{content:"";position:absolute;left:6px;top:6px;bottom:6px;width:2px;border-radius:2px;background:var(--linie)}
.zp-ursachen li{position:relative;font-size:var(--fs-md);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.zp-ursachen li::before{content:"";position:absolute;left:-19px;top:.4em;width:12px;height:12px;border-radius:999px;background:var(--flaeche);border:2px solid var(--tx-muted)}
.zp-ursachen li:first-child{color:var(--tinte);font-weight:650}
.zp-ursachen li:first-child::before{border-color:var(--st-gefahr);background:var(--st-gefahr);border-radius:3px}
.zp-ursachen li:last-child{color:var(--tx-muted)}
.zp-ursachen li:last-child::before{background:var(--tx-muted)}
.zp-rang{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;background:var(--grund);color:var(--tx-muted);font-size:var(--fs-sm);font-weight:800;font-variant-numeric:tabular-nums}
.zp-zeile[data-erst] .zp-rang{background:var(--tinte);color:var(--flaeche)}
@container zp (max-width:560px){.zp-zeile{grid-template-columns:auto minmax(0,1fr);padding:12px 14px}.zp-zeile-rechts{grid-column:1/3;justify-content:flex-start;order:1}.zp-zeile-mehr{grid-column:1/3}.zp-zeile[data-ohne-vorne]{grid-template-columns:minmax(0,1fr)}.zp-zeile[data-ohne-vorne] .zp-zeile-rechts,.zp-zeile[data-ohne-vorne] .zp-zeile-mehr{grid-column:1/2}}
.zp-aktion{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;max-width:100%;padding:9px 18px;border:1px solid var(--tinte);border-radius:12px;background:var(--tinte);color:var(--flaeche);font:inherit;font-size:var(--fs-md);font-weight:750;line-height:1.25;text-align:center;cursor:pointer;overflow-wrap:anywhere}
.zp-aktion:hover:not(:disabled){filter:brightness(1.12)}
.zp-aktion[data-art=sek]{background:var(--flaeche);color:var(--tinte);border-color:var(--linie)}
.zp-aktion[data-art=sek]:hover:not(:disabled){border-color:var(--akzent);filter:none}
.zp-aktion[data-art=leise]{min-height:36px;padding:6px 12px;background:transparent;color:var(--tinte);border-color:var(--linie);border-radius:999px;font-size:var(--fs-sm)}
.zp-aktion:focus-visible,.zp-ruhig>summary:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zp-aktion:disabled{opacity:.5;cursor:not-allowed}
.zp-aktion[data-breit]{width:100%}
.zp-erst{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px;padding:14px 16px;border-radius:14px;background:var(--grund);border:1px solid var(--linie-weich);min-width:0}
.zp-erst>div{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 14rem}
.zp-erst small{font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.zp-erst strong{font-size:var(--fs-lg);font-weight:750;line-height:1.35;overflow-wrap:anywhere}
.zp-erst span{font-size:var(--fs-sm);color:var(--tx-muted);overflow-wrap:anywhere}
@container zp (max-width:560px){.zp-erst .zp-aktion{width:100%}}
.zp-abschnitt{display:flex;flex-direction:column;gap:10px;min-width:0}
.zp-abschnitt>h3{display:flex;align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:8px;margin:0;font-size:var(--fs-md);font-weight:750;color:var(--tx-body)}
.zp-abschnitt>h3>span:last-child:not(.zp-st){margin-left:auto;font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
.zp-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;min-width:0}
@container zp (min-width:860px){.zp-raster{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}}
.zp-ruhig{border:1px dashed var(--linie);border-radius:14px;background:transparent;min-width:0}
.zp-ruhig>summary{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 16px;font-size:var(--fs-md);font-weight:650;color:var(--tx-muted);cursor:pointer;list-style:none}
.zp-ruhig>summary::-webkit-details-marker{display:none}
.zp-ruhig>summary::after{content:"";margin-left:auto;width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .15s}
.zp-ruhig[open]>summary::after{transform:rotate(225deg)}
.zp-ruhig>div{padding:0 12px 12px}
.zp-leer{display:flex;align-items:center;gap:14px;margin:0;padding:18px;border-radius:14px;background:var(--st-ok-fl);color:var(--tinte);min-width:0}
.zp-leer[data-art=neutral]{background:var(--grund)}
.zp-leer i{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:999px;background:var(--flaeche);color:var(--st-ok);font-style:normal}
.zp-leer[data-art=neutral] i{color:var(--tx-muted)}
.zp-leer div{display:flex;flex-direction:column;gap:2px;min-width:0}
.zp-leer strong{font-size:var(--fs-lg);font-weight:750;overflow-wrap:anywhere}
.zp-leer span{font-size:var(--fs-md);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.zp-fehler{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin:0;padding:16px 18px;border-radius:14px;border:1px solid color-mix(in oklab,var(--st-gefahr) 30%,var(--linie-weich));background:var(--st-gefahr-fl);min-width:0}
.zp-fehler div{display:flex;flex-direction:column;gap:2px;flex:1 1 14rem;min-width:0}
.zp-fehler strong{font-size:var(--fs-lg);font-weight:750;color:var(--st-gefahr);overflow-wrap:anywhere}
.zp-fehler span{font-size:var(--fs-md);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.zp-fuss{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted);overflow-wrap:anywhere}
.zp-chips{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.zp-chip{display:inline-flex;align-items:center;gap:6px;min-height:28px;max-width:100%;padding:0 12px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);font-size:var(--fs-sm);font-weight:650;color:var(--tx-body);overflow-wrap:anywhere}
.zp-chip[data-ton=akzent]{border-color:transparent;background:var(--akzent-weich);color:var(--akzent-tx)}
.zp-meldung{margin:0;padding:10px 14px;border-radius:12px;font-size:var(--fs-md);font-weight:600;background:var(--st-ok-fl);color:var(--st-ok)}
.zp-meldung[data-fehler]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.zp-schleier{position:fixed;inset:0;z-index:1200;background:var(--schleier)}
.zp-tiroir{container-type:inline-size;container-name:zp;box-sizing:border-box;position:fixed;z-index:1201;top:0;right:0;bottom:0;width:min(460px,100vw);display:flex;flex-direction:column;gap:18px;padding:18px 18px 28px;overflow-y:auto;overscroll-behavior:contain;background:var(--grund);color:var(--tinte);border-left:1px solid var(--linie);box-shadow:-16px 0 40px color-mix(in srgb,var(--schleier) 45%,transparent)}
.zp-tiroir *,.zp-tiroir *::before,.zp-tiroir *::after{box-sizing:border-box}
.zp-tiroir>*{flex:none}
.zp-tiroir-kopf{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-width:0}
.zp-tiroir-kopf>div{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 auto}
.zp-tiroir-kopf h2{outline:none}
.zp-schicht{display:flex;flex-direction:column;gap:2px;min-width:0}
.zp-schicht small{font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.zp-schicht b{font-size:var(--fs-4xl);font-weight:800;line-height:1.1;letter-spacing:-.015em;overflow-wrap:anywhere}
.zp-schicht span{font-size:var(--fs-md);color:var(--tx-body);overflow-wrap:anywhere}
.zp-zeile-rechts .zp-aktion[data-art=leise]{white-space:nowrap}
.zp .zvr-mehr{display:none}
.zp-band{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);align-items:center;gap:12px 20px;min-width:0}
.zp-band-text{display:flex;flex-direction:column;gap:4px;min-width:0}
.zp-band .zp-zahl{padding:10px 14px}
.zp-band .zp-zahl>b{font-size:var(--fs-3xl)}/* PORTE-3 13.12 (prod 19:05) : une tuile étroite (390 px, 3 colonnes ≈ 138 px) réduit sa valeur au lieu de couper « Durchgeführt » */@container (max-width:170px){.zp-zahlen .zp-zahl>b,.zp-band .zp-zahl>b{font-size:var(--fs-xl)}}@container (max-width:120px){.zp-zahlen .zp-zahl>b,.zp-band .zp-zahl>b{font-size:var(--fs-lg)}}
.zp-band-gesten{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}
@container zp (max-width:760px){.zp-band{grid-template-columns:minmax(0,1fr)}}
@container zp (max-width:560px){.zp-band-gesten>.zp-aktion:not([data-art=leise]){flex:1 1 100%}}
.zp-impakt{grid-column:1/-1;display:block;gap:0;margin:10px 0 0;border:1px solid var(--linie-weich);border-radius:14px;background:linear-gradient(135deg,color-mix(in oklab,var(--akzent) 6%,var(--flaeche)),var(--flaeche) 60%);text-align:left;width:100%;flex:1 1 100%}
.zp-impakt-sum{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-height:48px;padding:8px 14px;cursor:pointer;list-style:none}
.zp-impakt-sum::-webkit-details-marker{display:none}
.zp-impakt-sum:focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:14px}
.zp-impakt-sum>.zp-chips{flex:1 1 16rem}
.zp-impakt-auf{display:inline-flex;align-items:center;gap:6px;margin-left:auto;font-size:var(--fs-sm);font-weight:750;color:var(--akzent-tx);white-space:nowrap}
.zp-impakt-auf::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .15s}
.zp-impakt[open] .zp-impakt-auf::after{transform:rotate(225deg)}
.zp-impakt-k{display:flex;flex-direction:column;gap:14px;padding:4px 14px 14px}
.zp-warum{min-width:0}
.zp-warum>summary{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border:1px solid var(--linie);border-radius:999px;font-size:var(--fs-sm);font-weight:700;color:var(--tinte);cursor:pointer;list-style:none}
.zp-warum>summary::-webkit-details-marker{display:none}
.zp-warum[open]{flex:1 1 100%}
.zp-warum[open]>summary{background:var(--grund)}
.zp-warum>.zp-ursachen{margin-top:10px}
@media(pointer:coarse){.zp-aktion[data-art=leise]{min-height:44px}}
/* D1 · 2560 (13.12) : la chaîne cliquable (Leitstand), le sélecteur de période, la grille large */
.zp-glied>button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding:6px 4px 8px;border-radius:14px;cursor:pointer;text-align:center}
.zp-glied>button:hover{background:var(--grund)}
.zp-glied>button[aria-pressed=true]{background:var(--akzent-weich)}
.zp-glied>button:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zp-glied:has(>button)::before{top:21px}
.zp-glied-fuss{font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted);font-variant-numeric:tabular-nums}
.zp-glied-fuss[data-ton=gefahr]{color:var(--st-gefahr)}.zp-glied-fuss[data-ton=ok]{color:var(--st-ok)}
.zp-glied-gross{font-size:var(--fs-xl);font-weight:800;color:var(--tinte);font-variant-numeric:tabular-nums;line-height:1.1}
.zp-glied-gross[data-ungemessen]{font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
@container zp (max-width:560px){.zp-glied-gross,.zp-glied-fuss{display:none}.zp-glied:has(>button)::before{top:19px}}
.zp-umschalter{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border:1px solid var(--linie-weich);border-radius:999px;background:var(--grund);max-width:100%}
.zp-umschalter button{min-height:36px;padding:0 14px;border:0;border-radius:999px;background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer;white-space:nowrap}
.zp-umschalter button[aria-pressed=true]{background:var(--tinte);color:var(--flaeche)}
.zp-umschalter button:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
@media(pointer:coarse){.zp-umschalter button{min-height:44px}}
@container zp (max-width:560px){.zp-umschalter{display:flex;flex-wrap:nowrap;width:100%}.zp-umschalter button{flex:1 1 0;min-width:0;padding:0 6px;white-space:normal;line-height:1.2;hyphens:auto;overflow-wrap:anywhere}}
.zp-raster[data-drei]{grid-template-columns:minmax(0,1fr)}
@container zp (min-width:860px){.zp-raster[data-drei]{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}.zp-raster[data-drei]>:nth-child(3){grid-column:1/-1}}
@container zp (min-width:1500px){.zp-raster[data-drei]{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr)}.zp-raster[data-drei]>:nth-child(3){grid-column:auto}}
@container zp (min-width:860px) and (max-width:1499px){.zp-raster[data-stapel]{align-items:start}.zp-raster[data-stapel]>:first-child{grid-row:span 2}.zp-raster[data-stapel]>:nth-child(3){grid-column:2}}   /* Z1 HF3 : 1440, la colonne de droite s'empile (poids puis conditions) — plus de trou sous les poids */
.zp-oben{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:stretch;min-width:0}
@container zp (min-width:1500px){.zp-oben{grid-template-columns:minmax(0,1fr) minmax(0,2.2fr)}}
.zp-detail{display:flex;flex-direction:column;gap:12px;min-width:0;padding:16px 18px;border:1px solid var(--linie-weich);border-radius:16px;background:var(--grund)}
.zp-detail>h3{margin:0;font-size:var(--fs-md);font-weight:750;color:var(--tinte)}
.zp-detail p{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.zp-feld{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 12px;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche);font-size:var(--fs-sm);color:var(--tx-body)}
.zp-feld input{width:4rem;border:0;background:transparent;color:var(--tinte);font:inherit;text-align:right;outline:none}
.zp-feld:focus-within{outline:2px solid var(--akzent);outline-offset:2px}
.zp-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}
/* D1 · 2560 (13.12) : sur très grande carte, une liste hors grille passe sur deux colonnes ; peu de tuiles ne s'étirent pas */
@container zp (min-width:1500px){.zp-liste:not(.zp-raster .zp-liste):not(.zp-detail .zp-liste):has(>.zp-zeile:nth-child(3)){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.zp-liste:not(.zp-raster .zp-liste):not(.zp-detail .zp-liste):has(>.zp-zeile:nth-child(3))>.zp-zeile:nth-child(2){border-top:0}.zp-liste:not(.zp-raster .zp-liste):not(.zp-detail .zp-liste):has(>.zp-zeile:nth-child(3))>.zp-zeile:nth-child(even){border-left:1px solid var(--linie-weich)}.zp-liste:not(.zp-raster .zp-liste):not(.zp-detail .zp-liste):has(>.zp-zeile:nth-child(3))>.zp-zeile:last-child:nth-child(odd){grid-column:1/-1}.zp-zahlen:not(:has(>:nth-child(3))){grid-template-columns:repeat(auto-fill,minmax(20rem,1fr))}}
.zp-raster>:only-child{grid-column:1/-1}
@container zp (min-width:1500px){.zp-raster[data-drei]:not(:has(>:nth-child(3))){grid-template-columns:repeat(2,minmax(0,1fr))}}
.zp-raster:empty{display:none}
`;
