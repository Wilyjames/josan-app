// ============================================================
//  Mitarbeiter-App · feuille des composants (palette « Atelier », coord/uebergabe
//  maquettes/palette/files). FICHIER FABRIQUÉ : ne pas retoucher à la main,
//  relancer scripts/maquette/palette-zu-modul.cjs (les écarts à la palette y sont listés).
//  Tout est sous .maapp, classes mx-. Eingebunden in src/styles/qualitaet.js.
// ============================================================
export const MA_APP_CSS = `
/* ---------- Jetons de l'image (tailles, graisse), une seule fois ---------- */
.maapp{--mx-fs-11:11px;--mx-fs-12:12px;--mx-fs-13:13px;--mx-fs-14:14px;--mx-fs-15:15px;--mx-fs-16:16px;--mx-fs-17:17px;--mx-fs-18:18px;--mx-fs-20:20px;--mx-fs-21:21px;--mx-fs-26:26px;--mx-fs-3xs:11px;--mx-fs-xxs:12px;--mx-fs-xs:12px;--mx-fs-sm:13px;--mx-fs-md:14px;--mx-fs-lg:15px;--mx-fs-xl:17px;--mx-fs-2xl:19px;--mx-fs-3xl:22px;--mx-fs-4xl:26px;--mx-fs-5xl:30px;--mx-fs-11-5:11.5px;--mx-fs-12-5:12.5px;--mx-fs-13-5:13.5px;--mx-fs-14-5:14.5px;--mx-fs-15-5:15.5px;--mx-fs-16-5:16.5px;--mx-fw-stark:700}
@media (min-width:1024px){.maapp{--mx-fs-3xs:9px;--mx-fs-xxs:10px;--mx-fs-xs:11px;--mx-fs-sm:12px;--mx-fs-md:13px;--mx-fs-lg:15px;--mx-fs-xl:17px;--mx-fs-2xl:19px;--mx-fs-3xl:22px;--mx-fs-4xl:26px;--mx-fs-5xl:30px}}
/* ---------- Base du prototype (absente de la palette) ---------- */
.maapp :where([class*="mx-"]),.maapp :where([class*="mx-"] *){box-sizing:border-box}
.maapp :where(.mx-app,.mx-top,.mx-page){color:var(--tinte);font-family:var(--jf);font-size:var(--mx-fs-lg);line-height:1.45;-webkit-font-smoothing:antialiased}
.maapp :where([class*="mx-"] button,button[class*="mx-"],[class*="mx-"] input,[class*="mx-"] textarea){font:inherit;color:inherit}
.maapp :where([class*="mx-"] button,button[class*="mx-"]){cursor:pointer;background:none;border:0;padding:0;text-align:inherit}
.maapp :where([class*="mx-"]) :focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:8px}
.maapp :where(svg.mx-i){width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
/* ===== Mitarbeiter-App · Komponenten (mobil zuerst) ===== */
.maapp .mx-seg{display:inline-flex;background:var(--flaeche);border-radius:999px;padding:3px;box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-seg button{padding:6px 12px;border-radius:999px;font-weight:500;font-size:var(--mx-fs-md);color:var(--tx-body);white-space:nowrap}
.maapp .mx-seg button[aria-pressed="true"]{background:var(--mx-nacht);color:var(--mx-auf-nacht)}

/* ---------- App-Gerüst ---------- */
.maapp .mx-app{height:100dvh;display:flex;position:relative}
.maapp .mx-main{flex:1;min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
.maapp .mx-top{display:flex;align-items:center;gap:12px;padding:max(10px,env(safe-area-inset-top,0px)) 20px 6px;background:var(--grund)}
.maapp .mx-top .mx-hi{flex:1;min-width:0}
.maapp .mx-top .mx-hi small{display:block;color:var(--tx-muted);font-size:var(--mx-fs-sm);font-weight:500}
.maapp .mx-top .mx-hi b{display:block;font-size:var(--mx-fs-3xl);font-weight:var(--mx-fw-stark);letter-spacing:-.01em;text-wrap:balance}
.maapp .mx-ib{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--tinte);position:relative;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-ib .mx-dot{position:absolute;top:7px;right:8px;width:9px;height:9px;border-radius:50%;background:var(--st-gefahr);box-shadow:0 0 0 2px var(--flaeche)}
.maapp .mx-av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--mx-nacht3);color:var(--mx-auf-nacht);font-weight:var(--fw-text);font-size:var(--mx-fs-md);flex:none;box-shadow:0 0 0 2px var(--flaeche),0 0 0 3px var(--ma-gold-hell)}
.maapp .mx-av.sm{width:30px;height:30px;font-size:var(--mx-fs-xs);box-shadow:none}

/* Tabbar Telefon */
.maapp .mx-tabbar{position:fixed;left:0;right:0;bottom:0;z-index:8;display:grid;grid-template-columns:repeat(6,1fr);padding:10px max(6px,env(safe-area-inset-right)) max(1px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));background:color-mix(in srgb,var(--flaeche) 92%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 -1px 0 var(--linie)}
.maapp .mx-tabbar button{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:var(--mx-fs-xxs);font-weight:500;color:var(--tx-muted);position:relative;padding:4px 0}
.maapp .mx-tabbar button svg{width:23px;height:23px}
.maapp .mx-tabbar button[aria-current="page"]{color:var(--tinte)}
.maapp .mx-tabbar button[aria-current="page"] svg{color:var(--mx-gold-tief);stroke-width:2.1}
.maapp .mx-tabbar button[aria-current="page"]:before{content:"";position:absolute;top:-10px;width:22px;height:3px;border-radius:0 0 3px 3px;background:var(--mx-gold)}
.maapp .mx-bdg{position:absolute;top:0;left:calc(50% + 6px);min-width:17px;height:17px;padding:0 5px;border-radius:9px;background:var(--st-gefahr);color:var(--mx-auf-nacht);font-size:var(--mx-fs-xxs);font-weight:var(--mx-fw-stark);display:grid;place-items:center;box-shadow:0 0 0 2px var(--flaeche)}
.maapp .mx-bdg.g{background:var(--mx-gold-tief)}

/* Seitenleiste Desktop */
.maapp .mx-side{width:232px;flex:none;background:var(--mx-nacht);color:var(--nacht-dunst);display:flex;flex-direction:column;padding:22px 14px 16px}
.maapp .mx-brand{display:flex;align-items:center;gap:10px;padding:0 10px 22px;color:var(--mx-auf-nacht);font-weight:var(--mx-fw-stark);letter-spacing:.18em;font-size:var(--mx-fs-lg)}
.maapp .mx-brand i{width:30px;height:30px;border-radius:9px;background:var(--mx-gold);display:grid;place-items:center;color:var(--mx-nacht);font-style:normal;letter-spacing:0;font-size:var(--mx-fs-lg)}
.maapp .mx-side nav{display:flex;flex-direction:column;gap:2px}
.maapp .mx-side nav button{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:11px;font-weight:500;color:var(--nacht-dunst);position:relative}
.maapp .mx-side nav button:hover{background:var(--ma-nacht);color:var(--mx-auf-nacht)}
.maapp .mx-side nav button[aria-current="page"]{background:var(--mx-nacht3);color:var(--mx-auf-nacht)}
.maapp .mx-side nav button[aria-current="page"] svg{color:var(--ma-gold-hell)}
.maapp .mx-side nav .mx-bdg{position:static;margin-left:auto;box-shadow:none}
.maapp .mx-side .mx-me{margin-top:auto;display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;color:var(--mx-auf-nacht)}
.maapp .mx-side .mx-me:hover{background:var(--ma-nacht)}
.maapp .mx-side .mx-me small{display:block;color:var(--nacht-dunst);font-size:var(--mx-fs-sm)}
.maapp .mx-side .mx-me .mx-av{box-shadow:0 0 0 2px var(--mx-nacht),0 0 0 3px var(--mx-gold)}

/* ---------- Inhalte ---------- */
.maapp .mx-page{padding:6px 16px 0;display:flex;flex-direction:column;gap:14px}

/* Hero: die Schicht */
.maapp .mx-hero{border-radius:24px;background:var(--mx-nacht);color:var(--mx-auf-nacht);padding:18px 18px 16px;position:relative;overflow:hidden;box-shadow:0 12px 30px -14px color-mix(in srgb,var(--mx-nacht) 55%,transparent)}
.maapp .mx-hero .mx-k{display:flex;align-items:center;gap:8px;font-size:var(--mx-fs-12-5);font-weight:var(--fw-text);letter-spacing:.08em;text-transform:uppercase;color:var(--ma-gold-hell)}
.maapp .mx-hero .mx-k .mx-live{width:7px;height:7px;border-radius:50%;background:var(--mx-live);box-shadow:0 0 0 3px color-mix(in srgb,var(--mx-live) 22%,transparent)}
.maapp .mx-hero h2{margin:8px 0 2px;font-size:var(--mx-fs-4xl);font-weight:var(--mx-fw-stark);letter-spacing:-.015em;font-variant-numeric:tabular-nums}
.maapp .mx-hero .mx-site{font-size:var(--mx-fs-16-5);font-weight:var(--fw-text);color:var(--mx-auf-nacht)}
.maapp .mx-hero .mx-meta{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;color:var(--nacht-dunst);font-size:var(--mx-fs-13-5)}
.maapp .mx-hero .mx-meta span{display:inline-flex;align-items:center;gap:5px}
.maapp .mx-hero .mx-meta svg{width:15px;height:15px}
.maapp .mx-hero .mx-bar{margin-top:14px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--mx-auf-nacht) 12%,transparent);overflow:hidden}
.maapp .mx-hero .mx-bar i{display:block;height:100%;border-radius:3px;background:var(--mx-gold)}
.maapp .mx-hero .mx-acts{display:flex;gap:8px;margin-top:16px;position:relative;z-index:1}
.maapp .mx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:46px;padding:0 18px;border-radius:14px;font-weight:var(--fw-text);font-size:var(--mx-fs-15-5);white-space:nowrap}
.maapp .mx-btn svg{width:19px;height:19px}
.maapp .mx-btn.gold{background:var(--mx-gold);color:var(--auf-akzent);flex:1;box-shadow:inset 0 calc(var(--sp-5) - var(--sp-1)) calc(var(--sp-5) - var(--sp-1)) calc(var(--sp-1) - var(--sp-5)) color-mix(in srgb,var(--ma-gold-hell) 22%,transparent),0 6px 16px -6px color-mix(in srgb,var(--mx-gold) 70%,transparent),inset 0 1px 0 color-mix(in srgb,var(--mx-auf-nacht) 30%,transparent)}
.maapp .mx-btn.glass{background:color-mix(in srgb,var(--mx-auf-nacht) 9%,transparent);color:var(--mx-auf-nacht);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-auf-nacht) 14%,transparent);padding:0 14px}
.maapp .mx-btn.here{flex:1;background:color-mix(in srgb,var(--mx-live) 14%,transparent);color:var(--mx-live);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-live) 30%,transparent);cursor:default}
.maapp .mx-btn.pri{background:var(--mx-nacht);color:var(--mx-auf-nacht)}
.maapp .mx-btn.line{background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);color:var(--tinte)}
.maapp .mx-btn.full{width:100%}

/* Karten */
.maapp .mx-card{background:var(--flaeche);border-radius:var(--mx-r);box-shadow:var(--sh-2)}
.maapp .mx-sec-h{display:flex;align-items:baseline;gap:8px;padding:16px 16px 6px}
.maapp .mx-sec-h h3{margin:0;font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark);letter-spacing:-.005em}
.maapp .mx-sec-h small{color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-sec-h .mx-r{margin-left:auto;font-size:var(--mx-fs-md);color:var(--mx-gold-tief);font-weight:var(--fw-text)}
/* Anneau de progression en SVG (optional.css n'entre pas) :
   <span class="mx-ring"><svg viewBox="0 0 36 36"><circle class="mx-ring-f" cx="18" cy="18" r="16"/>
   <circle class="mx-ring-p" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="P 100"/></svg><b>…</b></span> */
.maapp .mx-ring{width:34px;height:34px;position:relative;display:grid;place-items:center;flex:none;margin-left:auto;align-self:center}
.maapp .mx-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.maapp .mx-ring circle{fill:none;stroke-width:4}
.maapp .mx-ring .mx-ring-f{stroke:var(--linie-weich)}
.maapp .mx-ring .mx-ring-p{stroke:var(--akzent)}
.maapp .mx-ring b{position:relative}
.maapp .mx-ring b{width:26px;height:26px;border-radius:50%;background:var(--flaeche);display:grid;place-items:center;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark)}

/* Liste offen */
.maapp .mx-grp-l{padding:10px 16px 4px;font-size:var(--mx-fs-11-5);font-weight:var(--mx-fw-stark);letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted);display:flex;align-items:center;gap:6px}
.maapp .mx-grp-l.u{color:var(--st-gefahr)}
.maapp .mx-grp-l.u:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--st-gefahr)}
.maapp .mx-task{display:flex;align-items:center;gap:12px;width:100%;padding:11px 14px 11px 16px;position:relative}
.maapp .mx-task+.mx-task:before{content:"";position:absolute;top:0;left:64px;right:14px;height:1px;background:var(--linie-weich)}
.maapp .mx-task:hover{background:var(--mx-hover)}
.maapp .mx-tic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;background:var(--c-s);color:var(--c)}
.maapp .mx-tic svg{width:19px;height:19px}
.maapp .mx-task .mx-tx{flex:1;min-width:0}
.maapp .mx-task .mx-tx b{display:block;font-weight:var(--fw-text);font-size:var(--mx-fs-lg);line-height:1.3}
.maapp .mx-task .mx-tx small{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;color:var(--tx-muted);font-size:var(--mx-fs-sm);margin-top:1px;overflow:hidden;text-overflow:ellipsis;overflow-wrap:break-word}
.maapp .mx-due{flex:none;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);padding:3px 9px;border-radius:999px;background:var(--linie-weich);color:var(--tx-body);white-space:nowrap}
.maapp .mx-due.u{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.maapp .mx-due.s{background:var(--st-warn-fl);color:var(--st-warn)}
.maapp .mx-chev{color:var(--mx-blass);width:18px;height:18px}
.maapp .mx-done-l{display:flex;align-items:center;gap:8px;padding:10px 16px 14px;color:var(--tx-muted);font-size:var(--mx-fs-md)}
.maapp .mx-done-l svg{width:16px;height:16px;color:var(--st-ok)}
.maapp .mx-allok{display:flex;gap:12px;align-items:center;padding:6px 16px 16px}
.maapp .mx-allok .mx-tic{--c:var(--st-ok);--c-s:var(--st-ok-fl)}
.maapp .mx-allok b{display:block}
.maapp .mx-allok small{color:var(--tx-muted)}

/* Alles zur Schicht */
.maapp .mx-rows{padding:2px 0 6px}
.maapp .mx-row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px 10px 16px;position:relative}
.maapp .mx-row+.mx-row:before{content:"";position:absolute;top:0;left:60px;right:14px;height:1px;background:var(--linie-weich)}
.maapp .mx-row:hover{background:var(--mx-hover)}
.maapp .mx-row .mx-ri{width:32px;height:32px;border-radius:10px;background:var(--grund);display:grid;place-items:center;color:var(--mx-gold-tief);flex:none;box-shadow:inset 0 0 0 1px var(--linie-weich)}
.maapp .mx-row .mx-ri svg{width:17px;height:17px}
.maapp .mx-row .mx-tx{flex:1;min-width:0}
.maapp .mx-row .mx-tx b{display:block;font-weight:var(--fw-text);font-size:var(--mx-fs-14-5)}
.maapp .mx-row .mx-tx small{display:block;color:var(--tx-muted);font-size:var(--mx-fs-12-5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-row .mx-cnt{font-size:var(--mx-fs-sm);font-weight:var(--fw-text);color:var(--tx-muted)}
.maapp .mx-row .mx-cnt.u{color:var(--st-gefahr)}
.maapp .mx-avs{display:flex}
.maapp .mx-avs .mx-av{margin-left:-7px;box-shadow:0 0 0 2px var(--flaeche)}
.maapp .mx-avs .mx-av:first-child{margin-left:0}

/* Woche */
.maapp .mx-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;--mxw-r:calc((var(--sp-3) + var(--sp-4)) / 2);--mxw-h:calc((var(--sp-1) + var(--sp-2)) / 4);--mxw-e:max(var(--mxw-h), calc((7 * var(--mx-ziel) + 2 * var(--mxw-r) - 100%) / 2));padding:var(--sp-1) max(calc(0 * var(--sp-1)), calc(var(--mxw-r) - var(--mxw-e))) var(--sp-4);margin-inline:min(calc(0 * var(--sp-1)), calc(var(--mxw-r) - var(--mxw-e)))} /* 9nzm ① (jeton A 12:58Z, 2b) : la cellule entière est la cible, ≥ --mx-ziel ; gap 0, la pastille garde sa taille (bord transparent : un demi-écart, ou au téléphone ce qu'il faut pour garder la pastille d'avant, (100vw − 2·--sp-7)/7 ; là où 7 cellules tiennent, dessin et positions identiques à la maquette) ; ≤ 359 px la rangée prend 7 × --mx-ziel en débordant de la marge de la carte, sans défilement de la page. */
.maapp .mx-day{--mxd-b:max(var(--mxw-h), calc((var(--mx-ziel) - min((100vw - 2 * var(--sp-7)) / 7, 100vw - 2 * var(--sp-4) - 6 * var(--mx-ziel))) / 2));min-width:var(--mx-ziel);min-height:var(--mx-ziel);border:solid transparent;border-width:0 var(--mxd-b);display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 0 8px;border-radius:calc(var(--r-knopf) + var(--mxd-b)) / var(--r-knopf);background-color:var(--grund);background-clip:padding-box;font-size:var(--mx-fs-xs);color:var(--tx-muted)}
.maapp .mx-day b{font-size:var(--mx-fs-lg);color:var(--tinte);font-weight:var(--fw-text);font-variant-numeric:tabular-nums}
.maapp .mx-day i{font-style:normal;font-size:var(--mx-fs-xxs);font-weight:var(--fw-text);color:var(--mx-gold-tief);height:13px}
.maapp .mx-day.off i{color:var(--mx-blass)}
.maapp .mx-day.today{background-color:var(--mx-nacht);color:var(--nacht-dunst)}
.maapp .mx-day.today b{color:var(--mx-auf-nacht)}
.maapp .mx-day.today i{color:var(--ma-gold-hell)}

/* Team-Auszug (Desktop) */
.maapp .mx-msg{display:flex;gap:10px;padding:10px 16px;align-items:flex-start}
.maapp .mx-msg .mx-tx{flex:1;min-width:0}
.maapp .mx-msg .mx-tx b{font-size:var(--mx-fs-md);font-weight:var(--fw-text)}
.maapp .mx-msg .mx-tx span{color:var(--tx-muted);font-size:var(--mx-fs-sm);margin-left:6px}
.maapp .mx-msg .mx-tx p{margin:2px 0 0;color:var(--tx-body);font-size:var(--mx-fs-md);line-height:1.4}

/* Fußzeile */
.maapp .mx-quiet{display:flex;gap:8px;flex-wrap:wrap}
.maapp .mx-quiet button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;height:44px;border-radius:14px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-md);color:var(--tx-body);white-space:nowrap;min-width:140px}
.maapp .mx-quiet button svg{width:17px;height:17px;color:var(--mx-gold-tief)}
.maapp .mx-josan{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:var(--akzent-weich);color:var(--mx-gold-tief);font-size:var(--mx-fs-md)}
.maapp .mx-josan svg{color:var(--mx-gold-tief)}
.maapp .mx-josan b{color:var(--tinte)}

/* Platzhalter */
.maapp .mx-ph-page{padding:24px 20px;display:flex;flex-direction:column;gap:14px}
.maapp .mx-ph-page .mx-card{padding:20px}
.maapp .mx-ph-page h3{margin:0 0 6px;font-size:var(--mx-fs-xl)}
.maapp .mx-ph-page ul{margin:8px 0 0;padding-left:18px;color:var(--tx-body)}
.maapp .mx-ph-page li{margin:4px 0}
.maapp .mx-pill{display:inline-block;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);padding:3px 10px;border-radius:999px;background:var(--akzent-weich);color:var(--mx-gold-tief)}
.maapp .mx-ph-page a{color:var(--mx-gold-tief);font-weight:var(--fw-text)}

/* Sheet */
.maapp .mx-scrim{position:fixed;inset:0;background:color-mix(in srgb,var(--mx-nacht) 38%,transparent);z-index:20;opacity:0;pointer-events:none;transition:opacity .2s}
.maapp .mx-scrim.on{opacity:1;pointer-events:auto}
.maapp .mx-sheet{position:fixed;left:0;right:0;bottom:0;padding-bottom:env(safe-area-inset-bottom);z-index:21;background:var(--flaeche);border-radius:26px 26px 0 0;max-height:86%;display:flex;flex-direction:column;transform:translateY(105%);transition:transform .28s cubic-bezier(.2,.8,.2,1);box-shadow:0 -10px 40px color-mix(in srgb,var(--mx-nacht) 20%,transparent)}
.maapp .mx-sheet.on{transform:none}
.maapp .mx-sheet:before{content:"";width:38px;height:5px;border-radius:3px;background:var(--mx-linie-stark);margin:8px auto 0;flex:none}
.maapp .mx-sh-h{display:flex;align-items:center;gap:12px;padding:14px 18px 10px}
.maapp .mx-sh-h .mx-tic{width:42px;height:42px}
.maapp .mx-sh-h b{display:block;font-size:var(--mx-fs-xl)}
.maapp .mx-sh-h small{display:block;color:var(--tx-muted);font-size:var(--mx-fs-md)}
.maapp .mx-sh-h .mx-x{margin-left:auto;width:34px;height:34px;border-radius:50%;background:var(--grund);display:grid;place-items:center;flex:none;position:relative}.maapp .mx-sh-h .mx-x::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)} /* 2b (jeton A 13:27Z) : la croix « Schließen » des feuilles (34) en zone --mx-ziel (M20) */
.maapp .mx-sh-b{padding:4px 18px 10px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;font-size:var(--mx-fs-lg);color:var(--tx-body)}
.maapp .mx-sh-f{padding:10px 18px 28px;display:flex;gap:8px;flex:none}
.maapp .mx-sh-f .mx-btn{flex:1}
.maapp .mx-info{padding:12px 14px;border-radius:14px;background:var(--grund);line-height:1.5}
.maapp .mx-info b{color:var(--tinte)}
.maapp .mx-kv{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:var(--mx-fs-md)}
.maapp .mx-kv span{color:var(--tx-muted)}
.maapp .mx-kv b{color:var(--tinte);font-weight:var(--fw-text)}
.maapp .mx-chk{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:13px;background:var(--grund);width:100%;color:var(--tinte);font-weight:500}
.maapp .mx-chk i{width:24px;height:24px;border-radius:8px;box-shadow:inset 0 0 0 2px var(--mx-linie-stark);display:grid;place-items:center;flex:none;background:var(--flaeche)}
.maapp .mx-chk[aria-pressed="true"] i{background:var(--st-ok);box-shadow:none;color:var(--mx-auf-nacht)}
.maapp .mx-chk[aria-pressed="true"]{color:var(--tx-muted)}
.maapp .mx-chk i svg{width:15px;height:15px;stroke-width:2.6;opacity:0}
.maapp .mx-chk[aria-pressed="true"] i svg{opacity:1}
.maapp .mx-mat{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:13px;background:var(--grund)}
.maapp .mx-mat .mx-tx{flex:1;min-width:0}
.maapp .mx-mat .mx-tx b{display:block;color:var(--tinte);font-weight:var(--fw-text);font-size:var(--mx-fs-lg)}
.maapp .mx-mat .mx-tx small{color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-mat .mx-seg button{padding:5px 10px;font-size:var(--mx-fs-sm)}
.maapp .mx-mat .mx-seg button[aria-pressed="true"].mx-no{background:var(--st-gefahr)}
.maapp .mx-mat .mx-seg button[aria-pressed="true"].mx-ok{background:var(--st-ok)}
.maapp .mx-sig{position:relative;height:150px;border-radius:14px;background:var(--grund);box-shadow:inset 0 0 0 1.5px var(--linie)}
.maapp .mx-sig canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;border-radius:14px}
.maapp .mx-sig span{position:absolute;left:16px;right:16px;bottom:34px;border-top:1.5px dashed var(--mx-linie-stark);pointer-events:none}
.maapp .mx-sig em{position:absolute;left:16px;bottom:12px;font-size:var(--mx-fs-sm);color:var(--mx-blass);font-style:normal;pointer-events:none}
.maapp .mx-sig .mx-clr{position:absolute;right:10px;top:10px;font-size:var(--mx-fs-sm);color:var(--mx-gold-tief);font-weight:var(--fw-text)}
.maapp .mx-file{display:flex;align-items:center;gap:12px;padding:14px;border-radius:14px;border:1.5px dashed var(--mx-linie-stark);background:var(--mx-hover);color:var(--tinte);width:100%}
.maapp .mx-file.ok{border-style:solid;border-color:var(--st-ok-fl);background:var(--st-ok-fl)}
.maapp .mx-ntf{display:flex;gap:12px;padding:10px 0;border-top:1px solid var(--linie-weich)}
.maapp .mx-ntf:first-child{border-top:0}
.maapp .mx-ntf .mx-tx b{display:block;color:var(--tinte);font-size:var(--mx-fs-lg)}
.maapp .mx-ntf .mx-tx small{color:var(--tx-muted);font-size:var(--mx-fs-sm)}

/* Toast */
.maapp .mx-toast{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom));transform:translate(-50%,20px);background:var(--mx-nacht);color:var(--mx-auf-nacht);padding:10px 16px;border-radius:12px;font-size:var(--mx-fs-md);font-weight:500;opacity:0;pointer-events:none;transition:.25s;z-index:40;max-width:88%;text-align:center;box-shadow:0 10px 24px -8px color-mix(in srgb,var(--mx-nacht) 50%,transparent)}
.maapp .mx-toast.on{opacity:1;transform:translate(-50%,0)}

/* ---------- Plan ---------- */
.maapp .mx-wk{display:flex;align-items:center;gap:10px}
.maapp .mx-wk .mx-ib:first-child svg{transform:rotate(180deg)}
.maapp .mx-wk .mx-ib:disabled{opacity:.35;cursor:default}
.maapp .mx-wk-c{flex:1;text-align:center}
.maapp .mx-wk-c b{display:block;font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark)}
.maapp .mx-wk-c b i{font-style:normal;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);letter-spacing:.06em;text-transform:uppercase;color:var(--mx-gold-tief);background:var(--akzent-weich);padding:2px 8px;border-radius:999px;margin-left:6px;vertical-align:2px}
.maapp .mx-wk-c small{color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-wk-b{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:16px;background:var(--mx-nacht);color:var(--mx-auf-nacht)}
.maapp .mx-wk-b>svg{color:var(--ma-gold-hell)}
.maapp .mx-wk-b span{flex:1;min-width:0}
.maapp .mx-wk-b b{display:block;font-size:var(--mx-fs-lg)}
.maapp .mx-wk-b small{display:block;color:var(--nacht-dunst);font-size:var(--mx-fs-sm)}
.maapp .mx-wk-b .mx-btn{height:38px;padding:0 14px;font-size:var(--mx-fs-md);background:var(--mx-gold);color:var(--auf-akzent)}
.maapp .mx-wk-b.ok{background:var(--st-ok-fl);color:var(--tinte)}
.maapp .mx-wk-b.ok>svg{color:var(--st-ok)}
.maapp .mx-wk-b.ok small{color:var(--tx-muted)}
.maapp .mx-pl-days{display:flex;flex-direction:column;gap:10px}
.maapp .mx-pd{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;align-items:start}
.maapp .mx-pd-d{display:flex;flex-direction:column;align-items:center;padding-top:10px;color:var(--tx-muted)}
.maapp .mx-pd-d small{font-size:var(--mx-fs-xs);font-weight:var(--fw-text);text-transform:uppercase;letter-spacing:.05em}
.maapp .mx-pd-d b{font-size:var(--mx-fs-2xl);font-weight:var(--mx-fw-stark);color:var(--tinte);font-variant-numeric:tabular-nums;line-height:1.2}
.maapp .mx-pd-d.td b{width:34px;height:34px;border-radius:50%;background:var(--mx-nacht);color:var(--mx-auf-nacht);display:grid;place-items:center;font-size:var(--mx-fs-lg);margin-top:2px}
.maapp .mx-pd-d.td small{color:var(--mx-gold-tief)}
.maapp .mx-pd.free .mx-pd-d{padding-top:4px}
.maapp .mx-pd.free .mx-pd-d b{font-size:var(--mx-fs-lg);color:var(--mx-blass)}
.maapp .mx-pd.free .mx-pd-d.td b{color:var(--mx-auf-nacht)}
.maapp .mx-pd-c{display:flex;flex-direction:column;gap:8px;min-width:0}
.maapp .mx-pd-free{height:30px;display:flex;align-items:center;color:var(--mx-blass);font-size:var(--mx-fs-md);border-bottom:1px dashed var(--linie);margin-top:8px}
.maapp .mx-pd-abs{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:var(--st-ok-fl);color:var(--st-ok);font-weight:var(--fw-text);font-size:var(--mx-fs-md)}
.maapp .mx-pd-abs svg{width:17px;height:17px}
.maapp .mx-sc{background:var(--flaeche);border-radius:16px;box-shadow:var(--sh-2);position:relative;overflow:hidden}
.maapp .mx-sc:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--bc)}
.maapp .mx-sc.st-g{--bc:var(--st-ok)}
.maapp .mx-sc.st-o{--bc:var(--mx-gold)}
.maapp .mx-sc.st-b{--bc:var(--st-info)}
.maapp .mx-sc.st-r{--bc:var(--st-gefahr)}
.maapp .mx-sc.st-p{--bc:var(--mx-linie-stark)}
.maapp .mx-sc.sel{box-shadow:0 0 0 2px var(--mx-gold),var(--sh-2)}
.maapp .mx-sc.today{box-shadow:0 0 0 1.5px var(--mx-nacht),var(--sh-2)}
.maapp .mx-sc-m{display:flex;flex-direction:column;gap:3px;width:100%;padding:12px 14px 12px 16px}
.maapp .mx-sc-m:hover{background:var(--mx-hover)}
.maapp .mx-sc-t{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.maapp .mx-sc-t b{font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.maapp .mx-sc-t i{font-style:normal;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);padding:2px 7px;border-radius:999px;display:inline-flex;gap:3px;align-items:center}
.maapp .mx-sc-t i svg{width:12px;height:12px}
.maapp .mx-nt{background:var(--mx-info-fl);color:var(--st-info)}
.maapp .mx-kr{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.maapp .mx-stc{margin-left:auto;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);padding:3px 9px;border-radius:999px;white-space:nowrap}
.maapp .mx-stc.g{background:var(--st-ok-fl);color:var(--st-ok)}
.maapp .mx-stc.o{background:var(--st-warn-fl);color:var(--st-warn)}
.maapp .mx-stc.b{background:var(--mx-info-fl);color:var(--st-info)}
.maapp .mx-stc.r{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.maapp .mx-stc.p{background:var(--linie-weich);color:var(--tx-muted)}
.maapp .mx-sc-s{font-weight:var(--fw-text);font-size:var(--mx-fs-lg);color:var(--tx-body)}
.maapp .mx-sc-s em{font-style:normal;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);color:var(--mx-gold-tief);background:var(--akzent-weich);padding:1px 7px;border-radius:999px;margin-left:4px;vertical-align:1px}
.maapp .mx-sc-ch{font-size:var(--mx-fs-sm);color:var(--st-info)}
.maapp .mx-sc-ch s{color:var(--tx-muted)}
.maapp .mx-st-r .mx-sc-ch{color:var(--st-gefahr)}
.maapp .mx-sc-f{display:flex;align-items:center;gap:10px;margin-top:6px;min-width:0}
.maapp .mx-sc-f .mx-av.sm{width:24px;height:24px;font-size:var(--mx-fs-3xs)}
.maapp .mx-sc-tp{display:inline-flex;align-items:center;gap:4px;color:var(--tx-muted);font-size:var(--mx-fs-sm);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-sc-tp svg{width:14px;height:14px}
.maapp .mx-pc{display:inline-flex;align-items:center;gap:4px;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);padding:3px 8px;border-radius:999px;white-space:nowrap}
.maapp .mx-pc svg{width:13px;height:13px}
.maapp .mx-pc.g{background:var(--st-ok-fl);color:var(--st-ok)}
.maapp .mx-pc.o{background:var(--st-warn-fl);color:var(--st-warn)}
.maapp .mx-pc.r{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.maapp .mx-sc-a{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:6px;padding:0 10px 10px 16px}
.maapp .mx-sa{height:36px;padding:0 6px;justify-content:center;border-radius:11px;font-weight:var(--fw-text);font-size:var(--mx-fs-md);display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.maapp .mx-sa svg{width:16px;height:16px;stroke-width:2.2}
.maapp .mx-sa.no{color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.maapp .mx-sa.q{color:var(--st-warn);background:var(--st-warn-fl)}
.maapp .mx-sa.q.on{box-shadow:inset 0 0 0 1.5px var(--st-warn)}
.maapp .mx-sa.ok{background:var(--mx-nacht);color:var(--mx-auf-nacht)}
.maapp .mx-pl-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:28px 20px}
.maapp .mx-pl-empty b{font-size:var(--mx-fs-lg)}
.maapp .mx-pl-empty small{color:var(--tx-muted);max-width:300px}
.maapp .mx-pl-empty .mx-btn{margin-top:6px}
.maapp .mx-pl-foot{display:flex;gap:8px}
.maapp .mx-pl-foot button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;height:42px;border-radius:13px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-md);color:var(--tx-body)}
.maapp .mx-pl-foot button svg{width:17px;height:17px;color:var(--mx-gold-tief)}
.maapp .mx-pl-foot button:last-child svg{color:var(--st-gefahr)}

/* Detail */
.maapp .mx-sd-in{display:flex;flex-direction:column;gap:12px}
.maapp .mx-sd-hero{border-radius:18px;background:var(--mx-nacht);color:var(--mx-auf-nacht);padding:14px 16px 16px;display:flex;flex-direction:column;gap:2px;position:relative}
.maapp .mx-sd-hero .mx-stc{position:absolute;right:12px;top:12px}
.maapp .mx-sd-hero small{color:var(--nacht-dunst);font-size:var(--mx-fs-sm)}
.maapp .mx-sd-hero b{font-size:var(--mx-fs-3xl);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums;margin-top:2px}
.maapp .mx-sd-hero span:not(.mx-stc){font-weight:var(--fw-text);font-size:var(--mx-fs-lg)}
.maapp .mx-sd-hero em{font-style:normal;margin-top:8px;font-size:var(--mx-fs-md);color:var(--nacht-dunst);background:color-mix(in srgb,var(--st-info) 35%,transparent);padding:6px 10px;border-radius:10px}
.maapp .mx-sd-warn{display:flex;gap:10px;padding:12px 14px;border-radius:14px;background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--mx-fs-md);line-height:1.45}
.maapp .mx-sd-warn b{display:block;color:var(--st-gefahr)}
.maapp .mx-sd-warn span{color:var(--tx-body)}
.maapp .mx-sd-rows{display:flex;flex-direction:column;gap:2px;background:var(--grund);border-radius:16px;padding:4px 12px}
.maapp .mx-sd-sec{display:flex;flex-direction:column;gap:2px;background:var(--grund);border-radius:16px;padding:4px 12px}
.maapp .mx-sd-sec{padding:10px 12px;gap:6px}
.maapp .mx-sd-sec h4{margin:2px 0 4px;font-size:var(--mx-fs-md);display:flex;align-items:center;gap:6px;color:var(--tinte)}
.maapp .mx-sd-sec h4 svg{width:16px;height:16px;color:var(--mx-gold-tief)}
.maapp .mx-sd-sec h4 small{margin-left:auto;color:var(--tx-muted);font-weight:var(--fw-text)}
.maapp .mx-sd-r{display:flex;align-items:center;gap:12px;padding:9px 0}
.maapp .mx-sd-rows .mx-sd-r+.mx-sd-r{border-top:1px solid var(--linie)}
.maapp .mx-sd-r>svg{color:var(--mx-gold-tief)}
.maapp .mx-sd-r>span:not(.mx-pc):not(.mx-av){flex:1;min-width:0}
.maapp .mx-sd-r small{display:block;color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-sd-r b{display:block;font-size:var(--mx-fs-lg);color:var(--tinte);font-weight:var(--fw-text)}
.maapp .mx-mini{display:inline-flex;align-items:center;gap:5px;height:32px;padding:0 11px;border-radius:10px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-sm);white-space:nowrap}
.maapp .mx-mini svg{width:15px;height:15px}
.maapp .mx-mini.gold{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-chk.sm{padding:8px 10px;background:var(--flaeche);font-size:var(--mx-fs-md)}
.maapp .mx-chk.sm i{width:20px;height:20px;border-radius:6px}
.maapp .mx-sd-links{display:flex;gap:8px}
.maapp .mx-sd-links button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:40px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-md);color:var(--tx-body)}
.maapp .mx-sd-links button svg{width:16px;height:16px;color:var(--mx-gold-tief)}
.maapp .mx-pl-dk{grid-template-columns:minmax(0,1fr) minmax(0,420px)}
.maapp .mx-sd-col{position:sticky;top:0}
.maapp .mx-sd-panel{padding:14px;display:flex;flex-direction:column;gap:12px}
.maapp .mx-sd-f{display:flex;gap:8px}
.maapp .mx-sd-f .mx-btn{flex:1}
.maapp .mx-fld{display:flex;flex-direction:column;gap:5px;font-size:var(--mx-fs-md);color:var(--tx-muted);font-weight:500}
.maapp .mx-fld input{height:46px;border-radius:12px;border:0;box-shadow:inset 0 0 0 1.5px var(--linie);padding:0 12px;font-size:var(--mx-fs-lg);color:var(--tinte);background:var(--flaeche)}
.maapp .mx-fld textarea{height:46px;border-radius:12px;border:0;box-shadow:inset 0 0 0 1.5px var(--linie);padding:0 12px;font-size:var(--mx-fs-lg);color:var(--tinte);background:var(--flaeche)}
.maapp .mx-fld textarea{height:auto;padding:10px 12px;resize:none}
.maapp .mx-fld input:focus{outline:none;box-shadow:inset 0 0 0 2px var(--mx-gold)}
.maapp .mx-fld textarea:focus{outline:none;box-shadow:inset 0 0 0 2px var(--mx-gold)}
.maapp .mx-fr{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.maapp .mx-reasons{display:flex;flex-wrap:wrap;gap:6px}
.maapp .mx-reasons button{padding:7px 12px;border-radius:999px;background:var(--grund);box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--mx-fs-md);font-weight:500}
.maapp .mx-reasons button[aria-pressed="true"]{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}

/* Plan v4: Schicht-Infos wie schichtModell */
.maapp .mx-fnc{display:inline-flex;align-items:center;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.02em;padding:2px 8px;border-radius:7px;background:var(--linie-weich);color:var(--tx-body);white-space:nowrap}
.maapp .mx-fnc.v{background:var(--akzent-weich);color:var(--mx-gold-tief)}
.maapp .mx-fnc.hero{margin-top:8px;align-self:flex-start;background:color-mix(in srgb,var(--ma-gold-hell) 18%,transparent);color:var(--ma-gold-hell)}
.maapp .mx-sc-k{display:flex;align-items:center;gap:8px;font-size:var(--mx-fs-sm);color:var(--tx-muted);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.maapp .mx-car{display:flex;align-items:center;gap:7px;margin-top:7px;padding:6px 10px;border-radius:10px;background:var(--lila-fl);color:var(--lila);font-size:var(--mx-fs-md);align-self:flex-start;max-width:100%}
.maapp .mx-car svg{width:16px;height:16px;flex:none}
.maapp .mx-car b{font-weight:var(--mx-fw-stark)}
.maapp .mx-car.no{background:var(--linie-weich);color:var(--tx-muted)}
.maapp .mx-car.big{align-self:stretch;padding:11px 14px;font-size:var(--mx-fs-lg);border-radius:14px}
.maapp .mx-car.big svg{width:20px;height:20px}
.maapp .mx-car-b{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:var(--lila-fl);color:var(--lila);font-size:var(--mx-fs-md)}
.maapp .mx-car-b span{color:var(--tinte)}
.maapp .mx-sc.st-x{--bc:var(--mx-linie-stark);background:var(--mx-hover)}
.maapp .mx-sc-s.x{color:var(--tx-muted);text-decoration:none}
.maapp .mx-sd-fix{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:var(--mx-info-fl);color:var(--st-info);font-size:var(--mx-fs-md)}
.maapp .mx-sd-fix svg{width:17px;height:17px;flex:none}
.maapp .mx-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.maapp .mx-num{position:relative;padding:9px 12px;border-radius:13px;background:var(--grund);box-shadow:inset 0 0 0 1px var(--linie-weich)}
.maapp .mx-num small{display:block;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.maapp .mx-num b{display:block;font-size:var(--mx-fs-lg);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums;letter-spacing:.01em;margin-top:2px;color:var(--tinte)}
.maapp .mx-cpy{position:absolute;right:6px;top:6px;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;color:var(--mx-gold-tief)}
.maapp .mx-cpy:hover{background:var(--flaeche)}
.maapp .mx-cpy svg{width:15px;height:15px}
.maapp .mx-tm{display:flex;align-items:center;gap:10px;padding:6px 0}
.maapp .mx-tm+.mx-tm{border-top:1px solid var(--linie)}
.maapp .mx-tm .mx-av.sm{width:30px;height:30px;font-size:var(--mx-fs-xs)}
.maapp .mx-tm b{display:block;font-size:var(--mx-fs-lg);font-weight:var(--fw-text);color:var(--tinte)}
.maapp .mx-tm small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-mrow{display:flex;align-items:center;gap:10px;padding:7px 0}
.maapp .mx-mrow+.mx-mrow{border-top:1px solid var(--linie)}
.maapp .mx-mrow>span:first-child{flex:1;min-width:0}
.maapp .mx-mrow b{display:block;font-size:var(--mx-fs-lg);color:var(--tinte);font-weight:var(--fw-text)}
.maapp .mx-mrow small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-mst{flex:none;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);padding:3px 9px;border-radius:999px;background:var(--mx-info-fl);color:var(--st-info);white-space:nowrap}
.maapp .mx-mst.g{background:var(--st-ok-fl);color:var(--st-ok)}
.maapp .mx-mst.o{background:var(--st-warn-fl);color:var(--st-warn)}
.maapp .mx-kv2{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px 12px;font-size:var(--mx-fs-md)}
.maapp .mx-kv2 span{color:var(--tx-muted)}
.maapp .mx-kv2 b{font-weight:var(--fw-text);color:var(--tinte)}
.maapp .mx-sd-warn.sm{padding:9px 12px;font-size:var(--mx-fs-md);align-items:flex-start}
.maapp .mx-sd-warn.sm span{color:var(--st-gefahr);font-weight:var(--fw-text)}
.maapp .mx-sd-note{display:flex;gap:10px;align-items:flex-start;padding:11px 13px;border-radius:14px;background:var(--grund);font-size:var(--mx-fs-md);color:var(--tx-muted);line-height:1.45;box-shadow:inset 0 0 0 1px var(--linie-weich)}
.maapp .mx-sd-note svg{width:17px;height:17px;flex:none;color:var(--mx-gold-tief)}
.maapp .mx-sd-r.house{background:var(--st-ok-fl);border-radius:14px;padding:10px 12px}
.maapp .mx-sd-r.house>svg{color:var(--st-ok)}
.maapp details.acc summary{list-style:none;cursor:pointer}
.maapp details.acc summary::-webkit-details-marker{display:none}
.maapp details.acc summary h4{margin:2px 0}
.maapp details.acc[open] summary h4{margin-bottom:6px}
.maapp .mx-safe{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.maapp .mx-safe div{display:flex;gap:8px;align-items:flex-start;font-size:var(--mx-fs-md);color:var(--tx-body)}
.maapp .mx-safe svg{width:15px;height:15px;color:var(--st-warn);flex:none;margin-top:2px}
.maapp .mx-none{color:var(--tx-muted);font-size:var(--mx-fs-md);padding:4px 0}

/* ---------- Stunden ---------- */
.maapp .mx-sh2 h2{font-size:var(--mx-fs-5xl);margin:4px 0 2px}
.maapp .mx-sh2 h2 small{font-size:var(--mx-fs-xl);color:var(--ma-gold-hell);font-weight:var(--fw-text)}
.maapp .mx-mnav{display:flex;align-items:center;gap:8px;margin-bottom:12px;position:relative;z-index:1}
.maapp .mx-mnav span{flex:1;text-align:center;font-weight:var(--fw-text);font-size:var(--mx-fs-lg)}
.maapp .mx-mnav button{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--mx-auf-nacht) 8%,transparent);color:var(--mx-auf-nacht)}
.maapp .mx-mnav button:first-child svg{transform:rotate(180deg)}
.maapp .mx-mnav button:disabled{opacity:.3;cursor:default}
.maapp .mx-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.maapp .mx-kpi{background:var(--flaeche);border-radius:16px;box-shadow:var(--sh-2);padding:12px 12px 11px;display:flex;flex-direction:column;gap:2px;text-align:left;min-width:0}
.maapp .mx-kpi small{font-size:var(--mx-fs-xs);font-weight:var(--fw-text);letter-spacing:.05em;text-transform:uppercase;color:var(--tx-muted)}
.maapp .mx-kpi b{font-size:var(--mx-fs-2xl);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums}
.maapp .mx-kpi span{font-size:var(--mx-fs-xs);color:var(--tx-muted);line-height:1.3}
.maapp .mx-kpi.g b{color:var(--st-ok)}
.maapp .mx-kpi.r b{color:var(--st-gefahr)}
.maapp .mx-kpi.r span{color:var(--st-gefahr);font-weight:var(--fw-text)}
.maapp .mx-chartw{padding:0 14px 14px}
.maapp .mx-wchart{width:100%;height:auto;display:block}
.maapp .mx-wchart .mx-b{fill:var(--mx-gold)}
.maapp .mx-wchart .mx-cur{fill:var(--mx-gold-tief)}
.maapp .mx-wchart .mx-pl{fill:var(--akzent-weich);stroke:var(--ma-gold-hell);stroke-dasharray:3 3}
.maapp .mx-wchart .mx-soll{stroke:var(--st-gefahr);stroke-dasharray:4 4;stroke-width:1;opacity:.6}
.maapp .mx-wchart .mx-ax{font-size:var(--mx-fs-3xs);color:var(--tx-muted);fill:currentColor;font-family:var(--jf)}
.maapp .mx-wchart .mx-ax.c{fill:var(--tinte);font-weight:var(--mx-fw-stark)}
.maapp .mx-wchart .mx-vl{font-size:var(--mx-fs-3xs);color:var(--tx-body);fill:currentColor;font-weight:var(--fw-text);font-family:var(--jf)}
.maapp .mx-wleg{display:flex;gap:14px;font-size:var(--mx-fs-xs);color:var(--tx-muted);margin-top:6px}
.maapp .mx-wleg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px;background:var(--mx-gold)}
.maapp .mx-wleg i.mx-pl{background:var(--akzent-weich);box-shadow:inset 0 0 0 1px var(--ma-gold-hell)}
.maapp .mx-wleg i.mx-sl{height:0;border-top:1.5px dashed var(--st-gefahr);border-radius:0;vertical-align:3px}
.maapp .mx-lead{margin:0 16px 4px;font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.45}
.maapp .mx-seg.sm button{padding:4px 10px;font-size:var(--mx-fs-sm)}
.maapp .mx-srow{display:flex;align-items:center;gap:12px;width:100%;padding:10px 16px;position:relative;text-align:left}
.maapp .mx-srow+.mx-srow:before{content:"";position:absolute;top:0;left:16px;right:16px;height:1px;background:var(--linie-weich)}
.maapp .mx-srow:hover{background:var(--mx-hover)}
.maapp .mx-srow.st{cursor:default}
.maapp .mx-srow.st:hover{background:none}
.maapp .mx-srow.dim .mx-tx b{color:var(--tx-muted)}
.maapp .mx-srow.dim .mx-hh{color:var(--tx-muted)}
.maapp .mx-sdt{width:50px;flex:none;display:flex;flex-direction:column}
.maapp .mx-sdt small{font-size:var(--mx-fs-xs);font-weight:var(--fw-text);color:var(--tx-muted);text-transform:uppercase}
.maapp .mx-sdt b{white-space:nowrap;font-size:var(--mx-fs-lg);font-variant-numeric:tabular-nums}
.maapp .mx-srow .mx-tx{flex:1;min-width:0}
.maapp .mx-srow .mx-tx b{display:block;font-size:var(--mx-fs-lg);font-weight:var(--fw-text)}
.maapp .mx-srow .mx-tx small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-hh{font-size:var(--mx-fs-lg);font-variant-numeric:tabular-nums;min-width:44px;text-align:right}
.maapp .mx-mst.r{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.maapp .mx-mst.p{background:var(--linie-weich);color:var(--tx-muted)}
.maapp .mx-ul{padding:4px 16px 16px;display:flex;flex-direction:column;gap:8px}
.maapp .mx-ur{display:flex;align-items:center;gap:10px;font-size:var(--mx-fs-lg)}
.maapp .mx-ur span{flex:1;color:var(--tx-body)}
.maapp .mx-ur b{font-variant-numeric:tabular-nums;display:flex;gap:6px;align-items:center}
.maapp .mx-ur b.gr{color:var(--st-ok)}
.maapp .mx-ur.sep{border-top:1px solid var(--linie-weich);padding-top:10px;margin-top:2px}
.maapp .mx-ur .mx-mst{font-size:var(--mx-fs-xxs)}
.maapp .mx-ubar{height:8px;border-radius:4px;background:var(--st-ok-fl);display:flex;overflow:hidden}
.maapp .mx-ubar i{display:block;height:100%;background:var(--mx-gold)}
.maapp .mx-ubar i.mx-pl{background:var(--ma-gold-hell)}
.maapp .mx-hint2{margin:2px 0 4px;font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.45}
.maapp .mx-cmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.maapp .mx-cmp div{padding:10px 12px;border-radius:13px;background:var(--grund)}
.maapp .mx-cmp div.mx-on{background:var(--mx-nacht);color:var(--mx-auf-nacht)}
.maapp .mx-cmp small{display:block;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);text-transform:uppercase;letter-spacing:.05em;color:var(--tx-muted)}
.maapp .mx-cmp div.mx-on small{color:var(--ma-gold-hell)}
.maapp .mx-cmp b{display:block;font-size:var(--mx-fs-2xl);font-variant-numeric:tabular-nums}
.maapp .mx-cmp span{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-cmp div.mx-on span{color:var(--nacht-dunst)}

/* ---------- Team ---------- */
.maapp .mx-tph{display:flex;flex-direction:column;min-height:100%}
.maapp .mx-tl-head{display:flex;align-items:center;gap:10px;padding:6px 16px 10px}
.maapp .mx-tl-head b{flex:1;font-size:var(--mx-fs-xl)}
.maapp .mx-einr{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px;border-radius:12px;background:var(--mx-gold);color:var(--auf-akzent);font-weight:var(--mx-fw-stark);font-size:var(--mx-fs-md);box-shadow:0 6px 14px -6px color-mix(in srgb,var(--mx-gold) 70%,transparent)}
.maapp .mx-einr svg{width:17px;height:17px;stroke-width:2.4}
.maapp .mx-top .mx-einr{height:40px}
.maapp .mx-tseg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:0 16px 10px;padding:4px;border-radius:14px;background:var(--linie-weich)}
.maapp .mx-tseg button{height:34px;border-radius:10px;font-weight:var(--fw-text);font-size:var(--mx-fs-md);color:var(--tx-muted);display:flex;align-items:center;justify-content:center;gap:6px}
.maapp .mx-tseg button[aria-pressed="true"]{background:var(--flaeche);color:var(--tinte);box-shadow:0 1px 3px color-mix(in srgb,var(--tinte) 12%,transparent)}
.maapp .mx-tseg i{font-style:normal;min-width:18px;height:18px;border-radius:9px;background:var(--st-gefahr);color:var(--mx-auf-nacht);font-size:var(--mx-fs-xxs);display:grid;place-items:center;padding:0 5px}
.maapp .mx-tl-body{display:flex;flex-direction:column}
.maapp .mx-tsearch{display:flex;align-items:center;gap:8px;margin:0 16px 10px;padding:0 12px;height:40px;border-radius:12px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);color:var(--tx-muted)}
.maapp .mx-tsearch input{flex:1;border:0;background:none;outline:none;font-size:var(--mx-fs-lg);color:var(--tinte)}
.maapp .mx-tod{display:flex;align-items:center;gap:10px;margin:0 16px 6px;padding:12px 14px;border-radius:16px;background:var(--mx-nacht);color:var(--mx-auf-nacht);text-align:left}
.maapp .mx-tod span{flex:1;min-width:0}
.maapp .mx-tod small{display:block;font-size:var(--mx-fs-xs);color:var(--ma-gold-hell);font-weight:var(--fw-text);letter-spacing:.04em;text-transform:uppercase}
.maapp .mx-tod b{display:block;font-size:var(--mx-fs-lg)}
.maapp .mx-tod em{display:block;font-style:normal;font-size:var(--mx-fs-sm);color:var(--nacht-dunst)}
.maapp .mx-trow{display:flex;align-items:center;gap:12px;width:100%;padding:9px 16px;text-align:left;position:relative}
.maapp .mx-trow:hover{background:var(--mx-hover)}
.maapp .mx-trow.on{background:var(--akzent-weich)}
.maapp .mx-trow .mx-tx{flex:1;min-width:0}
.maapp .mx-trow .mx-l1{display:flex;gap:8px;align-items:baseline}
.maapp .mx-trow .mx-l1 b{flex:1;min-width:0;font-size:var(--mx-fs-lg);font-weight:var(--fw-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-trow .mx-l1 small{font-size:var(--mx-fs-xs);color:var(--tx-muted);flex:none}
.maapp .mx-trow .mx-l2{display:flex;gap:8px;align-items:center;margin-top:1px}
.maapp .mx-trow .mx-l2 span{flex:1;min-width:0;font-size:var(--mx-fs-md);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-ub{font-style:normal;min-width:20px;height:20px;border-radius:10px;background:var(--mx-gold-tief);color:var(--mx-auf-nacht);font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);display:grid;place-items:center;padding:0 6px}
.maapp .mx-trow.arch{color:var(--tx-muted);margin-top:6px}
.maapp .mx-trow.arch>svg:first-child{width:22px;height:22px;margin:0 9px}
.maapp .mx-trow.arch b{display:block;color:var(--tinte);font-size:var(--mx-fs-lg)}
.maapp .mx-trow.arch small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-cav{width:44px;height:44px;border-radius:14px;flex:none;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 14%,var(--flaeche));color:var(--c)}
.maapp .mx-cav svg{width:21px;height:21px}
.maapp .mx-cav.t{font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark);letter-spacing:.02em}
.maapp .mx-cav.lg{width:38px;height:38px;border-radius:12px}
.maapp .mx-sub{display:flex;gap:12px;align-items:flex-start;width:100%;padding:12px 16px;text-align:left}
.maapp .mx-sub+.mx-sub{border-top:1px solid var(--linie-weich)}
.maapp .mx-sub .mx-tx{flex:1;min-width:0}
.maapp .mx-sub b{display:block;font-size:var(--mx-fs-lg)}
.maapp .mx-sub small{display:block;color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-steps2{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:8px;font-size:var(--mx-fs-xs);color:var(--mx-blass)}
.maapp .mx-steps2 span{display:flex;flex-direction:column;gap:4px}
.maapp .mx-steps2 i{height:4px;border-radius:2px;background:var(--linie)}
.maapp .mx-steps2 .mx-on{color:var(--st-ok);font-weight:var(--fw-text)}
.maapp .mx-steps2 .mx-on i{background:var(--st-ok)}
.maapp .mx-steps2 .mx-no{color:var(--st-gefahr)}
.maapp .mx-steps2 .mx-no i{background:var(--st-gefahr)}

/* Chat */
.maapp .mx-chat{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--grund)}
.maapp .mx-ch-h{display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--grund);box-shadow:0 1px 0 var(--linie);flex:none}
.maapp .mx-ch-h .mx-tx{flex:1;min-width:0}
.maapp .mx-ch-h b{display:block;font-size:var(--mx-fs-lg)}
.maapp .mx-ch-h small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-ib0{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:var(--tx-body);flex:none;position:relative}.maapp .mx-ib0::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)} /* 2b (jeton A 13:27Z) : la croix « Schließen » des feuilles de Heute et du menu (.mx-ib0, 38) en zone --mx-ziel (M20) */
.maapp .mx-ib0:hover{background:color-mix(in srgb,var(--tinte) 6%,transparent)}
.maapp .mx-cbar{display:flex;align-items:center;gap:8px;padding:8px 14px;background:var(--mx-nacht);color:var(--mx-linie-stark);font-size:var(--mx-fs-sm);flex:none}[data-theme=dark] .maapp .mx-cbar{color:var(--mx-auf-nacht)}/* M8 21.11 : le bleu nuit ne bascule pas avec le thème, l'encre si — en sombre le texte épinglé tombait à 1,9:1 ; clair inchangé */
.maapp .mx-cbar svg{width:15px;height:15px;color:var(--ma-gold-hell)}
.maapp .mx-cbar span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-cbar button{height:28px;padding:0 12px;border-radius:9px;background:var(--mx-gold);color:var(--auf-akzent);font-weight:var(--mx-fw-stark);font-size:var(--mx-fs-sm)}
.maapp .mx-cbar em{font-style:normal;color:var(--mx-live);font-weight:var(--fw-text)}
.maapp .mx-msgs{flex:1;min-height:0;overflow-y:auto;padding:12px 12px 16px;display:flex;flex-direction:column;gap:6px}
.maapp .mx-sysm{align-self:center;display:flex;gap:6px;align-items:center;font-size:var(--mx-fs-sm);color:var(--tx-muted);background:color-mix(in srgb,var(--flaeche) 75%,transparent);padding:6px 12px;border-radius:12px;margin-bottom:6px;text-align:center}
.maapp .mx-sysm svg{width:14px;height:14px;flex:none}
.maapp .mx-bm{display:flex;flex-direction:column;align-items:flex-start;max-width:86%}
.maapp .mx-bm.me{align-self:flex-end;align-items:flex-end}
.maapp .mx-who{font-size:var(--mx-fs-sm);font-weight:var(--fw-text);color:var(--mx-gold-tief);margin:4px 0 2px 10px}
.maapp .mx-who small{font-weight:500;color:var(--tx-muted)}
.maapp .mx-bb{background:var(--flaeche);border-radius:16px;border-top-left-radius:6px;padding:9px 12px 6px;box-shadow:0 1px 1px color-mix(in srgb,var(--tinte) 6%,transparent);display:flex;flex-direction:column;gap:6px;min-width:120px}
.maapp .mx-me .mx-bb{background:var(--akzent-weich);border-top-left-radius:16px;border-top-right-radius:6px}
.maapp .mx-bb .mx-txt{font-size:var(--mx-fs-lg);line-height:1.42;color:var(--tinte);white-space:pre-wrap}
.maapp .mx-tm2{align-self:flex-end;font-size:var(--mx-fs-xs);color:var(--mx-blass)}
.maapp .mx-lab{display:flex;align-items:center;gap:5px;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.04em;text-transform:uppercase;color:var(--mx-gold-tief)}
.maapp .mx-lab svg{width:14px;height:14px}
.maapp .mx-acard{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:var(--grund)}
.maapp .mx-acard b{font-size:var(--mx-fs-lg)}
.maapp .mx-acard small{color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-acard .mx-due{align-self:flex-start;margin-top:2px}
.maapp .mx-acard .mx-btn{height:38px;font-size:var(--mx-fs-md);margin-top:6px}
.maapp .mx-acard.ok{opacity:.75}
.maapp .mx-sl{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-btn.sm{height:36px;font-size:var(--mx-fs-md);padding:0 14px;align-self:flex-start}
.maapp .mx-okl{display:flex;gap:6px;align-items:center;color:var(--st-ok);font-weight:var(--fw-text);font-size:var(--mx-fs-md)}
.maapp .mx-okl svg{width:15px;height:15px}
.maapp .mx-fatt{display:flex;gap:8px;align-items:center;padding:9px 10px;border-radius:10px;background:var(--grund);font-size:var(--mx-fs-md);font-weight:var(--fw-text)}
.maapp .mx-fatt svg{width:18px;height:18px;color:var(--st-gefahr)}
.maapp .mx-fimg{width:220px;max-width:100%;aspect-ratio:4/3;border-radius:10px;background:var(--mx-linie-stark) center/cover}
.maapp .mx-lnk{align-self:flex-start;color:var(--mx-gold-tief);font-weight:var(--mx-fw-stark);font-size:var(--mx-fs-md)}
.maapp .mx-comp{display:flex;align-items:center;gap:4px;padding:8px 10px 10px;background:var(--grund);box-shadow:0 -1px 0 var(--linie);flex:none}
.maapp .mx-comp input{flex:1;min-width:0;height:var(--mx-ziel);text-overflow:ellipsis;border-radius:calc(var(--mx-ziel) / 2);border:0;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);padding:0 14px;font-size:var(--mx-fs-lg);outline:none}
.maapp .mx-sendb{width:var(--mx-ziel);height:var(--mx-ziel);border-radius:50%;background:var(--mx-nacht);color:var(--mx-auf-nacht);display:grid;place-items:center;flex:none}
.maapp .mx-sendb svg{width:18px;height:18px}
/* FIX-TEAM (refus de C) : en sombre, le Nachtblau du bouton se fondait dans le fond (1,02:1) ; il s'inverse. */
[data-theme="dark"] .maapp .mx-sendb{background:var(--mx-auf-nacht);color:var(--mx-nacht)}
.maapp .mx-ro{display:flex;align-items:center;justify-content:center;gap:8px;padding:14px 14px 28px;background:var(--grund);color:var(--tx-muted);font-size:var(--mx-fs-md);box-shadow:0 -1px 0 var(--linie);flex:none}
.maapp .mx-ro svg{width:16px;height:16px}

/* Desktop */
.maapp .mx-tdk{display:grid;grid-template-columns:360px minmax(0,1fr);height:100%;min-height:0}
.maapp .mx-tdk .mx-tl{border-right:1px solid var(--linie);overflow-y:auto;padding-top:20px;background:var(--grund)}
.maapp .mx-tdk .mx-tc{min-height:0;display:flex;flex-direction:column}
.maapp .mx-tempty{margin:auto;max-width:360px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--tx-muted);padding:20px}
.maapp .mx-tempty svg{width:40px;height:40px;color:var(--mx-gold)}
.maapp .mx-tempty b{color:var(--tinte);font-size:var(--mx-fs-lg)}

/* Einreichen */
.maapp .mx-qt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.maapp .mx-qt button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border-radius:14px;background:var(--grund);font-size:var(--mx-fs-sm);font-weight:var(--fw-text);text-align:center}
.maapp .mx-eg{border-radius:14px;background:var(--grund);padding:4px 0}
.maapp .mx-eg-h{padding:8px 14px 2px;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.08em;text-transform:uppercase;color:var(--tx-muted)}
.maapp .mx-erow{display:flex;align-items:center;gap:10px;width:100%;padding:9px 14px;text-align:left}
.maapp .mx-erow+.mx-erow{border-top:1px solid var(--linie)}
.maapp .mx-erow .mx-tx{flex:1;min-width:0}
.maapp .mx-erow b{display:block;font-size:var(--mx-fs-lg);color:var(--tinte)}
.maapp .mx-erow small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-inp2{height:46px;border-radius:12px;border:0;box-shadow:inset 0 0 0 1.5px var(--linie);padding:0 10px;font-size:var(--mx-fs-lg);background:var(--flaeche);color:var(--tinte)}
.maapp .mx-vday{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.maapp .mx-vday button{padding:10px 0;border-radius:12px;background:var(--grund);font-weight:var(--fw-text);font-size:var(--mx-fs-md);display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-vday button small{font-weight:500;color:var(--tx-muted);font-size:var(--mx-fs-xs)}
.maapp .mx-vday button[aria-pressed="true"]{background:var(--st-ok-fl);color:var(--st-ok);box-shadow:inset 0 0 0 1.5px var(--st-ok)}
.maapp .mx-main.chatm{overflow:hidden;padding:0;display:flex;flex-direction:column}
.maapp .mx-main.chatm>.mx-chat{flex:1}

/* v7 · Team = freigegebenes Team-Handy */
.maapp .mx-tlayer{position:absolute;z-index:5;overflow:hidden;background:var(--flaeche)}
.maapp .mx-tlayer.dk{border-bottom-right-radius:16px}
.maapp .mx-tlayer iframe{display:block;width:100%;height:100%;border:0}
.maapp .mx-main.chatm>.mx-tslot{flex:1}

/* v14 · Tank & Material */
.maapp .mx-tkh h2{font-size:var(--mx-fs-4xl);line-height:1.15;margin:8px 0 6px}
.maapp .mx-mth h2{font-size:var(--mx-fs-4xl);line-height:1.15;margin:8px 0 6px}
.maapp .mx-hero .mx-hp{margin:0;color:var(--nacht-dunst);font-size:var(--mx-fs-md);line-height:1.5;max-width:46ch}
.maapp .mx-hb2{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.maapp .mx-hb2 .mx-btn{flex:1;min-width:140px;height:46px;margin:0}
.maapp .mx-tkm{display:flex;align-items:center;gap:12px;padding:12px 16px;border-top:1px solid var(--linie-weich)}
.maapp .mx-tkm:first-child{border-top:0}
.maapp .mx-tkm .mx-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.maapp .mx-tkm .mx-tx b{font-size:var(--mx-fs-lg);font-weight:650;line-height:1.3}
.maapp .mx-tkm .mx-tx small{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-tkm .mx-mst{align-self:flex-start;margin-top:4px}
.maapp .mx-tkm .mx-mini{flex:none}
.maapp .mx-sh-f.stk{flex-direction:column-reverse}
.maapp .mx-sh-f.stk .mx-btn{width:100%;flex:none}
.maapp .mx-tkm .mx-ri{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex:none}
.maapp .mx-tkm .mx-ri svg{width:18px;height:18px}
.maapp .mx-hb2 .mx-btn{min-width:0;padding:0 12px;white-space:nowrap}
.maapp .mx-hb2 .mx-cnt{font-style:normal;margin-left:2px;min-width:20px;height:20px;border-radius:10px;background:var(--mx-gold);color:var(--mx-nacht);font-size:var(--mx-fs-sm);font-weight:var(--mx-fw-stark);display:inline-grid;place-items:center;padding:0 6px}
.maapp .mx-tkw{box-shadow:var(--sh-2),inset 0 0 0 1.5px var(--st-gefahr-fl)}
.maapp .mx-tkw h3{display:flex;align-items:center;gap:8px;color:var(--st-gefahr)}
.maapp .mx-tkw h3 svg{width:18px;height:18px}
.maapp .mx-ri.r{background:var(--st-gefahr-fl);color:var(--st-gefahr);box-shadow:none}
.maapp .mx-ri.g{background:var(--st-ok-fl);color:var(--st-ok);box-shadow:none}
.maapp .mx-ri.b{background:var(--mx-info-fl);color:var(--st-info);box-shadow:none}
.maapp .mx-row.st{cursor:default}
.maapp .mx-row .mx-tx{flex:1;min-width:0}
.maapp .mx-row .mx-tx b{display:block;font-size:var(--mx-fs-lg);font-weight:var(--fw-text)}
.maapp .mx-row .mx-tx small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted);margin-top:1px}
.maapp .mx-tkwk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:6px 16px 8px}
.maapp .mx-tkwk>div{background:var(--grund);border-radius:14px;padding:10px 12px;box-shadow:inset 0 0 0 1px var(--linie-weich)}
.maapp .mx-tkwk>div.mx-on{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-tkwk small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text)}
.maapp .mx-tkwk .mx-on small{color:var(--ma-gold-hell)}
.maapp .mx-tkwk b{display:block;font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark);margin-top:2px;font-variant-numeric:tabular-nums}
.maapp .mx-tkwk span{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted)}
.maapp .mx-tkwk .mx-on span{color:var(--nacht-dunst)}
.maapp .mx-tkwk>div:last-child{grid-column:1/-1}
.maapp .mx-tkl{display:flex;flex-direction:column;padding:2px 8px 4px}
.maapp .mx-tkc{display:flex;gap:12px;align-items:flex-start;width:100%;padding:12px 8px;text-align:left;border-radius:14px;position:relative}
.maapp .mx-tkc+.mx-tkc:before{content:"";position:absolute;top:0;left:56px;right:8px;height:1px;background:var(--linie-weich)}
.maapp .mx-tkc:hover{background:var(--mx-hover)}
.maapp .mx-tkc-i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;background:var(--akzent-weich);color:var(--mx-gold-tief)}
.maapp .mx-tkc-i.bes{background:var(--mx-info-fl);color:var(--st-info)}
.maapp .mx-tkc-i svg{width:20px;height:20px}
.maapp .mx-tkc .mx-tx{flex:1;min-width:0}
.maapp .mx-tkc .mx-l1{display:flex;gap:8px;align-items:center;justify-content:space-between}
.maapp .mx-tkc .mx-l1 b{font-size:var(--mx-fs-lg);font-weight:var(--fw-text);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.maapp .mx-tkc small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted);margin-top:2px}
.maapp .mx-tkc-n{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:6px}
.maapp .mx-tkc-n i{font-style:normal;font-size:var(--mx-fs-sm);font-weight:var(--fw-text);color:var(--tx-body);display:inline-flex;gap:4px;align-items:center}
.maapp .mx-tkc-n i.mx-g{color:var(--st-ok)}
.maapp .mx-tkc-n i.mx-r{color:var(--st-gefahr)}
.maapp .mx-tkc-n svg{width:13px;height:13px}
.maapp .mx-tkc-x{display:block;margin-top:6px;font-size:var(--mx-fs-sm);color:var(--st-gefahr)}
.maapp .mx-tkc .mx-chev{width:18px;height:18px;color:var(--tx-muted);transform:rotate(-90deg);margin-top:10px;flex:none}
.maapp .mx-mst.b{background:var(--mx-info-fl);color:var(--st-info)}
.maapp .mx-tkk{display:flex;flex-direction:column;gap:4px;padding:4px 16px 8px}
.maapp .mx-tkk b{font-size:var(--mx-fs-4xl);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums}
.maapp .mx-tkk b.mx-r{color:var(--st-gefahr)}
.maapp .mx-tkk b.mx-g{color:var(--st-ok)}
.maapp .mx-tkk span{font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.45}
.maapp .mx-tkv{margin:0 16px 12px;font-size:var(--mx-fs-md);font-weight:var(--fw-text);color:var(--mx-gold-tief)}
.maapp b.neg{color:var(--st-gefahr);font-variant-numeric:tabular-nums}
.maapp b.pos{color:var(--st-ok);font-variant-numeric:tabular-nums}
.maapp .mx-nks{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:2px}
.maapp .mx-nks span{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:var(--mx-fs-xxs);font-weight:var(--fw-text);color:var(--tx-muted)}
.maapp .mx-nks i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:var(--mx-fs-sm);background:var(--grund);box-shadow:inset 0 0 0 1.5px var(--linie)}
.maapp .mx-nks .mx-on{color:var(--tinte)}
.maapp .mx-nks .mx-on i{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-nks .mx-done i{background:var(--st-ok);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-nks i svg{width:14px;height:14px}
.maapp .mx-nkq{margin:4px 0 0;font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-nk-today{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:var(--akzent-weich);color:var(--mx-gold-tief)}
.maapp .mx-nk-today>svg{width:20px;height:20px;flex:none}
.maapp .mx-nk-today span{flex:1;min-width:0}
.maapp .mx-nk-today .mx-mst{flex:none}
.maapp .mx-nk-today b{display:block;color:var(--tinte);font-size:var(--mx-fs-lg)}
.maapp .mx-nk-today small{color:var(--tx-body);font-size:var(--mx-fs-sm)}
.maapp .mx-nk-g{display:flex;align-items:center;gap:8px;font-size:var(--mx-fs-sm);font-weight:var(--mx-fw-stark);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted);margin-top:4px}
.maapp .mx-nk-g svg{width:16px;height:16px}
.maapp .mx-nk-g.sm{text-transform:none;letter-spacing:0;font-weight:var(--fw-text)}
.maapp .mx-nk-sh{display:flex;flex-direction:column;gap:6px}
.maapp .mx-nk-fz{display:flex;flex-direction:column;gap:6px}
.maapp .mx-nk-sh button{display:flex;gap:12px;align-items:flex-start;text-align:left;padding:11px 12px;border-radius:14px;background:var(--flaeche);box-shadow:inset 0 0 0 1.5px var(--linie)}
.maapp .mx-nk-fz button{display:flex;gap:12px;align-items:flex-start;text-align:left;padding:11px 12px;border-radius:14px;background:var(--flaeche);box-shadow:inset 0 0 0 1.5px var(--linie)}
.maapp .mx-nk-sh button.mx-on{box-shadow:inset 0 0 0 2px var(--mx-gold);background:var(--akzent-weich)}
.maapp .mx-nk-fz button.mx-on{box-shadow:inset 0 0 0 2px var(--mx-gold);background:var(--akzent-weich)}
.maapp .mx-nk-sh button.dis{opacity:.55}
.maapp .mx-nk-fz button.dis{opacity:.55}
.maapp .mx-nk-sh .mx-r{width:18px;height:18px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--linie);flex:none;margin-top:1px}
.maapp .mx-nk-fz .mx-r{width:18px;height:18px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--linie);flex:none;margin-top:1px}
.maapp .mx-nk-sh .mx-on .mx-r{box-shadow:inset 0 0 0 5.5px var(--mx-gold)}
.maapp .mx-nk-fz .mx-on .mx-r{box-shadow:inset 0 0 0 5.5px var(--mx-gold)}
.maapp .mx-nk-sh .mx-tx{flex:1;min-width:0}
.maapp .mx-nk-fz .mx-tx{flex:1;min-width:0}
.maapp .mx-nk-sh b{display:block;font-size:var(--mx-fs-lg);color:var(--tinte)}
.maapp .mx-nk-fz b{display:block;font-size:var(--mx-fs-lg);color:var(--tinte)}
.maapp .mx-nk-sh small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-nk-fz small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-nk-sh em{display:inline-block;margin-top:5px;font-style:normal}
.maapp .mx-nk-fz em{font-style:normal;font-size:var(--mx-fs-xs);color:var(--mx-gold-tief);font-weight:var(--fw-text)}
.maapp .mx-nk-bes{display:flex;flex-wrap:wrap;gap:6px}
.maapp .mx-nk-bes button{height:38px;padding:0 14px;border-radius:999px;background:var(--flaeche);box-shadow:inset 0 0 0 1.5px var(--linie);font-size:var(--mx-fs-md);font-weight:500;color:var(--tinte)}
.maapp .mx-nk-bes button.mx-on{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-nk-h{margin:0;font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.45}
.maapp .mx-nk-ad{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin-top:-6px}
.maapp .mx-lnk{font-size:var(--mx-fs-sm);font-weight:var(--fw-text);color:var(--mx-gold-tief);padding:2px 0}
.maapp .mx-lnk.r{color:var(--st-gefahr)}
.maapp .mx-nk-u{padding:12px;border-radius:14px;background:var(--grund);display:flex;flex-direction:column;gap:10px}
.maapp .mx-nk-uh{display:flex;justify-content:space-between;align-items:center}
.maapp .mx-nk-uh b{color:var(--tinte);font-size:var(--mx-fs-lg)}
.maapp .mx-nkseg{align-self:flex-start}
.maapp .mx-nkseg button{padding:8px 16px;font-size:var(--mx-fs-md)}
.maapp .mx-nk-sum{display:flex;flex-direction:column;border-radius:16px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);overflow:hidden}
.maapp .mx-nk-sum>div{padding:10px 14px;display:flex;flex-direction:column;gap:2px}
.maapp .mx-nk-sum>div+div{border-top:1px solid var(--linie-weich)}
.maapp .mx-nk-sum small{font-size:var(--mx-fs-xs);font-weight:var(--fw-text);color:var(--tx-muted)}
.maapp .mx-nk-sum b{font-size:var(--mx-fs-lg);color:var(--tinte);font-weight:var(--fw-text)}
.maapp .mx-nk-sum span{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-nk-sum .mx-on{background:var(--akzent-weich)}
.maapp .mx-nk-sum .mx-big b{font-size:var(--mx-fs-3xl);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums}
.maapp .mx-tkst{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.maapp .mx-tkst span{display:flex;flex-direction:column;gap:5px;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);color:var(--tx-muted)}
.maapp .mx-tkst i{height:4px;border-radius:2px;background:var(--linie)}
.maapp .mx-tkst .mx-on{color:var(--tinte)}
.maapp .mx-tkst .mx-on i{background:var(--st-ok)}
.maapp .mx-tkst .mx-no.on i{background:var(--st-gefahr)}
.maapp .mx-tkst .mx-no.on{color:var(--st-gefahr)}
.maapp .mx-mt-scan{display:flex;align-items:center;gap:12px;justify-content:flex-start;height:auto;padding:12px 16px;margin-top:14px;width:100%;text-align:left}
.maapp .mx-mt-scan svg{width:26px;height:26px}
.maapp .mx-mt-scan b{display:block;font-size:var(--mx-fs-lg)}
.maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500}
.maapp .mx-mt-st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px}
.maapp .mx-mt-st div{background:color-mix(in srgb,var(--mx-auf-nacht) 7%,transparent);border-radius:12px;padding:8px 8px 7px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-auf-nacht) 8%,transparent)}
.maapp .mx-mt-st b{display:block;font-size:var(--mx-fs-2xl);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums}
.maapp .mx-mt-st small{display:block;font-size:var(--mx-fs-xxs);color:var(--nacht-dunst);line-height:1.25}
.maapp .mx-mtu{box-shadow:var(--sh-2),inset 0 0 0 1.5px var(--ma-gold-hell)}
.maapp .mx-mtu-c{margin:6px 16px 14px;padding:12px;border-radius:16px;background:var(--grund);display:flex;flex-direction:column;gap:10px}
.maapp .mx-mtu-h{display:flex;gap:10px;align-items:center}
.maapp .mx-mtu-h .mx-tx{flex:1;min-width:0}
.maapp .mx-mtu-h b{display:block;font-size:var(--mx-fs-lg)}
.maapp .mx-mtu-h small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-mtu-g{display:grid;grid-template-columns:1fr 1.6fr;gap:8px}
.maapp .mx-mtu-g div{background:var(--flaeche);border-radius:12px;padding:8px 10px}
.maapp .mx-mtu-g small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text)}
.maapp .mx-mtu-g b{display:block;font-size:var(--mx-fs-md);font-weight:var(--fw-text);margin-top:1px}
.maapp .mx-mtu-f{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:var(--flaeche);box-shadow:inset 0 0 0 1.5px var(--mx-gold);font-size:var(--mx-fs-md);font-weight:var(--fw-text);color:var(--mx-gold-tief);text-align:left}
.maapp .mx-mtu-f svg{width:18px;height:18px;flex:none}
.maapp .mx-mtu-f.ok{box-shadow:inset 0 0 0 1.5px var(--st-ok);color:var(--st-ok)}
.maapp .mx-mtu-a{display:flex;flex-wrap:wrap;gap:6px}
.maapp .mx-mtu-a .mx-btn{flex:1 1 auto;margin:0;height:40px;font-size:var(--mx-fs-md)}
.maapp .mx-mtu-a .mx-btn:disabled{opacity:.45}
.maapp .mx-mtu-a .mx-no{color:var(--st-gefahr)}
.maapp .mx-mtl{display:grid;grid-template-columns:1fr;gap:8px;padding:4px 16px 14px}
.maapp .mx-mtc{display:flex;gap:12px;align-items:stretch;text-align:left;padding:10px;border-radius:16px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-mtc:hover{box-shadow:inset 0 0 0 1.5px var(--mx-gold)}
.maapp .mx-mtc-q{display:flex;flex-direction:column;align-items:center;gap:3px;width:76px;flex:none;padding:6px;border-radius:12px;background:var(--grund)}
.maapp .mx-mtc-q small{font-size:var(--mx-fs-3xs);color:var(--tx-muted);font-weight:var(--fw-text);letter-spacing:0;white-space:nowrap;font-variant-numeric:tabular-nums}
.maapp .mx-seg.mtz{display:flex;flex-wrap:wrap;gap:6px;background:none;padding:0;box-shadow:none;margin-top:6px}
.maapp .mx-seg.mtz button{flex:none;height:36px;padding:0 14px;border-radius:999px;background:var(--grund);box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--mx-fs-md)}
.maapp .mx-seg.mtz button[aria-pressed=true]{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-mtc-m i{display:inline-flex;align-items:center;gap:4px}
.maapp .mx-mtc-m svg{width:13px;height:13px}
.maapp .mx-qr{width:56px;height:56px;fill:var(--mx-nacht);display:block}
.maapp .mx-mtc .mx-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.maapp .mx-mtc b{font-size:var(--mx-fs-lg)}
.maapp .mx-mtc small{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-mtc-m{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:var(--mx-fs-sm);color:var(--tx-body)}
.maapp .mx-mtc-m i{font-style:normal}
.maapp .mx-mtc-b{margin-top:auto;align-self:flex-start;font-size:var(--mx-fs-sm);font-weight:var(--fw-text);color:var(--mx-gold-tief);padding-top:6px}
.maapp .mx-mtc .mx-mst{white-space:normal;margin-top:6px;align-self:flex-start}
.maapp .mx-mt-vf{position:relative;height:200px;border-radius:18px;background:var(--mx-nacht);display:grid;place-items:center;overflow:hidden}
.maapp .mx-mt-vf span{position:absolute;width:44px;height:44px;border:3px solid var(--ma-gold-hell)}
.maapp .mx-mt-vf span:nth-child(1){top:36px;left:calc(50% - 80px);border-right:0;border-bottom:0;border-radius:10px 0 0 0}
.maapp .mx-mt-vf span:nth-child(2){top:36px;right:calc(50% - 80px);border-left:0;border-bottom:0;border-radius:0 10px 0 0}
.maapp .mx-mt-vf span:nth-child(3){bottom:36px;left:calc(50% - 80px);border-right:0;border-top:0;border-radius:0 0 0 10px}
.maapp .mx-mt-vf span:nth-child(4){bottom:36px;right:calc(50% - 80px);border-left:0;border-top:0;border-radius:0 0 10px 0}
.maapp .mx-mt-vf p{position:absolute;bottom:8px;margin:0;color:var(--nacht-dunst);font-size:var(--mx-fs-sm)}
.maapp .mx-mt-man{display:flex;gap:8px}
.maapp .mx-mt-man input{flex:1;min-width:0}
.maapp .mx-mt-man .mx-btn{flex:none;margin:0;height:46px}
.maapp .mx-mt-try{display:flex;flex-wrap:wrap;gap:6px}
.maapp .mx-mt-try small{flex:1 1 100%;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);color:var(--tx-muted)}
.maapp .mx-mt-try button{height:30px;padding:0 10px;border-radius:999px;background:var(--grund);box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--mx-fs-sm);font-weight:500}
.maapp .mx-mt-ah{display:flex;gap:14px;align-items:center}
.maapp .mx-mt-ah .mx-qr{width:84px;height:84px;padding:6px;background:var(--flaeche);border-radius:12px;box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-mt-ak{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.maapp .mx-mt-ak div{background:var(--grund);border-radius:12px;padding:8px 10px}
.maapp .mx-mt-ak small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text)}
.maapp .mx-mt-ak b{display:block;font-size:var(--mx-fs-lg)}
.maapp .mx-mt-ak span{font-size:var(--mx-fs-xs);color:var(--tx-muted)}
.maapp .mx-mtz{border-radius:14px;justify-content:flex-start}
.maapp .mx-mtz button{padding:7px 11px}
.maapp .mx-sh-f .mx-btn:disabled{opacity:.45}

/* v15 · Tuiles cliquables */
.maapp .mx-hcta{width:100%;height:50px;margin-top:14px;font-size:var(--mx-fs-lg)}
.maapp .mx-hst{display:grid;gap:6px;margin-top:10px}
.maapp .mx-hst.c3{grid-template-columns:repeat(3,minmax(0,1fr))}
.maapp .mx-hst.c4{grid-template-columns:repeat(4,minmax(0,1fr))}
.maapp .mx-hst button{position:relative;display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-width:0;padding:9px 10px 8px;border-radius:13px;background:color-mix(in srgb,var(--mx-auf-nacht) 7%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-auf-nacht) 9%,transparent);color:var(--mx-auf-nacht);cursor:pointer;transition:background .15s,transform .1s,box-shadow .15s}
.maapp .mx-hst button:hover{background:color-mix(in srgb,var(--mx-auf-nacht) 12%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ma-gold-hell) 45%,transparent)}
.maapp .mx-hst button:active{transform:scale(.97)}
.maapp .mx-hst button:focus-visible{outline:2px solid var(--mx-gold);outline-offset:2px}
.maapp .mx-hst b{font-size:var(--mx-fs-2xl);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.maapp .mx-hst b.neg{color:var(--mx-rot-nacht)}
.maapp .mx-hst small{font-size:var(--mx-fs-xxs);color:var(--nacht-dunst);line-height:1.25;margin-top:2px}
.maapp .mx-hst .mx-i{position:absolute;top:9px;right:7px;width:12px;height:12px;color:color-mix(in srgb,var(--mx-auf-nacht) 35%,transparent)}
.maapp .mx-hst button.warn{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-rot-nacht) 55%,transparent);background:color-mix(in srgb,var(--st-gefahr) 16%,transparent)}
.maapp .mx-hst button.warn b{color:var(--mx-rot-nacht)}
.maapp .mx-c3 b{font-size:var(--mx-fs-xl)}
.maapp .mx-tkm{cursor:pointer;transition:background .15s}
.maapp .mx-tkm:hover{background:var(--grund)}
.maapp .mx-tkm:focus-visible{outline:2px solid var(--mx-gold);outline-offset:-2px}
.maapp .mx-tkwk button{position:relative;display:block;width:100%;text-align:left;cursor:pointer;background:var(--grund);border-radius:14px;padding:10px 12px;box-shadow:inset 0 0 0 1px var(--linie-weich);transition:box-shadow .15s,transform .1s;color:inherit}
.maapp .mx-tkwk button:hover{box-shadow:inset 0 0 0 1.5px var(--mx-gold)}
.maapp .mx-tkwk button:active{transform:scale(.98)}
.maapp .mx-tkwk button.mx-on{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-tkwk button.mx-on small{color:var(--ma-gold-hell)}
.maapp .mx-tkwk button.mx-on span{color:var(--nacht-dunst)}
.maapp .mx-tkwk button.mx-on.neg b{color:var(--mx-rot-nacht)}
.maapp .mx-tkwk button small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text);padding-right:calc(var(--mx-ic-xs) + var(--sp-1))}
.maapp .mx-tkwk button b{display:block;font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark);margin-top:2px;font-variant-numeric:tabular-nums}
.maapp .mx-tkwk button span{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted)}
.maapp .mx-tkwk button:last-child{grid-column:1/-1}
.maapp .mx-tkwk .mx-i{position:absolute;top:var(--sp-3);right:var(--sp-3);width:var(--mx-ic-xs);height:var(--mx-ic-xs);color:var(--tx-muted);opacity:.6}
.maapp button.mx-tkk{width:100%;text-align:left;cursor:pointer;background:none;color:inherit;border-radius:12px}
.maapp button.mx-tkk:hover b{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}
.maapp .mx-tkk.big{padding:4px 0 10px}
.maapp .mx-tkk.big b{font-size:var(--mx-fs-5xl)}
.maapp .mx-wk-f{display:flex;align-items:center;gap:6px;margin-bottom:4px}
.maapp .mx-wk-f>div{flex:1;min-width:0;background:var(--grund);border-radius:12px;padding:8px 10px;box-shadow:inset 0 0 0 1px var(--linie-weich)}
.maapp .mx-wk-f>div.mx-on{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-wk-f>div.mx-on small{color:var(--ma-gold-hell)}
.maapp .mx-wk-f small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text)}
.maapp .mx-wk-f b{font-size:var(--mx-fs-lg);font-variant-numeric:tabular-nums;white-space:nowrap}
.maapp .mx-wk-f>div.neg b{color:var(--st-gefahr)}
.maapp .mx-wk-f i{font-style:normal;color:var(--tx-muted);font-weight:var(--mx-fw-stark)}
.maapp .mx-wk-s{border-radius:16px;padding:10px 12px;box-shadow:inset 0 0 0 1px var(--linie-weich);scroll-margin-top:8px;transition:box-shadow .3s}
.maapp .mx-wk-s.hl{box-shadow:inset 0 0 0 1.5px var(--mx-gold);background:var(--akzent-weich)}
.maapp .mx-wk-s h4{margin:0 0 4px;font-size:var(--mx-fs-lg);font-weight:var(--mx-fw-stark)}
.maapp .mx-wk-s h4 small{font-weight:500;color:var(--tx-muted);margin-left:4px}
.maapp .mx-wk-s .mx-rows{padding:0}
.maapp .mx-wk-s .mx-row{padding-left:0;padding-right:0;background:none}
.maapp .mx-wk-s .mx-nk-h{margin:2px 0 6px}
.maapp .mx-none.sm{padding:6px 0 2px;font-size:var(--mx-fs-md);color:var(--tx-muted)}
.maapp .mx-wk-m{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.maapp .mx-wk-m div{background:var(--flaeche);border-radius:10px;padding:7px 9px;box-shadow:inset 0 0 0 1px var(--linie-weich)}
.maapp .mx-wk-m small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted)}
.maapp .mx-wk-m b{font-size:var(--mx-fs-lg);font-variant-numeric:tabular-nums}
.maapp .mx-row .mx-amt{font-variant-numeric:tabular-nums;font-size:var(--mx-fs-lg);white-space:nowrap}
.maapp .mx-row .mx-amt.neg{color:var(--st-gefahr)}
.maapp .mx-row .mx-amt.pos{color:var(--st-ok)}
.maapp button.mx-mst{cursor:pointer;border:0}
.maapp .mx-mtu-g button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;background:var(--flaeche);border-radius:12px;padding:8px 10px;cursor:pointer;color:inherit;box-shadow:inset 0 0 0 1px transparent;transition:box-shadow .15s}
.maapp .mx-mtu-g button:hover{box-shadow:inset 0 0 0 1.5px var(--mx-gold)}
.maapp .mx-mtu-g button small{display:block;font-size:var(--mx-fs-xs);color:var(--tx-muted);font-weight:var(--fw-text)}
.maapp .mx-mtu-g button b{display:block;font-size:var(--mx-fs-md);font-weight:var(--fw-text);margin-top:1px}
.maapp .mx-mtu-g button span{display:inline-flex;align-items:center;gap:4px;margin-top:auto;padding-top:6px;font-size:var(--mx-fs-xs);font-weight:var(--fw-text);color:var(--mx-gold-tief)}
.maapp .mx-mtu-g button span svg{width:13px;height:13px}
.maapp .mx-mtc-m i.mx-due{color:var(--st-warn);font-weight:var(--fw-text)}
.maapp .mx-mtc-m i.abh{color:var(--st-info);font-weight:var(--fw-text)}
.maapp .mx-mt-ph{margin:0;border-radius:16px;overflow:hidden;background:var(--mx-nacht);box-shadow:var(--sh-2)}
.maapp .mx-mt-ph svg{display:block;width:100%;height:auto}
.maapp .mx-mt-ph figcaption{display:flex;flex-direction:column;gap:2px;padding:10px 12px;color:var(--mx-auf-nacht)}
.maapp .mx-mt-ph figcaption b{font-size:var(--mx-fs-lg)}
.maapp .mx-mt-ph figcaption span{font-size:var(--mx-fs-sm);color:var(--nacht-dunst)}
.maapp .mx-flash{animation:mx-flash 1.2s ease}
.maapp #mt-ueb{scroll-margin-top:12px}
.maapp #mt-bei{scroll-margin-top:12px}
.maapp #tk-liste{scroll-margin-top:12px}
.maapp .mx-sh-b .mx-row .mx-tx small{white-space:normal;overflow:visible;line-height:1.4}
.maapp #mt-verl .mx-row .mx-tx small{white-space:normal;overflow:visible;line-height:1.4}
.maapp .mx-wk-s .mx-row .mx-tx small{white-space:normal;overflow:visible;line-height:1.4}
.maapp .mx-wk-s .mx-row{align-items:center}
.maapp .mx-sh-b .mx-rows .mx-row{align-items:center}
.maapp .mx-wk-s .mx-row .mx-mst{flex:none}
.maapp .mx-wk-s .mx-row .mx-mini{flex:none}

/* v16 · Zur Unterschrift */
.maapp .mx-zu .mx-sec-h small{margin-left:auto}
.maapp .mx-zu-l{display:flex;flex-direction:column;gap:8px;padding:2px 16px 6px}
.maapp .mx-sh-b .mx-zu-l{padding:0}
.maapp .mx-zu-i{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:start;padding:12px;border-radius:16px;background:var(--grund);box-shadow:inset 0 0 0 1px var(--linie-weich)}
.maapp .mx-zu-i.unterschreiben{background:var(--flaeche);box-shadow:inset 0 0 0 1.5px var(--mx-gold),var(--sh-2)}
.maapp .mx-zu-i.fertig{opacity:.8}
.maapp .mx-zu-ic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--akzent-weich);color:var(--mx-gold-tief);grid-row:span 2}
.maapp .mx-zu-ic svg{width:19px;height:19px}
.maapp .mx-zu-i.fertig .mx-zu-ic{background:var(--st-ok-fl);color:var(--st-ok)}
.maapp .mx-zu-i .mx-tx{min-width:0;display:flex;flex-direction:column;gap:2px}
.maapp .mx-zu-i .mx-tx b{font-size:var(--mx-fs-lg);font-weight:650}
.maapp .mx-zu-i .mx-tx small{font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.4}
.maapp .mx-zu-h{font-size:var(--mx-fs-sm);color:var(--st-warn);line-height:1.4;margin-top:2px}
.maapp .mx-zu-h.ok{color:var(--st-ok);display:inline-flex;gap:5px;align-items:flex-start}
.maapp .mx-zu-h svg{width:14px;height:14px;flex:none;margin-top:1px}
.maapp .mx-zu-i .mx-mini{grid-column:2;justify-self:start;margin-top:4px}
.maapp .mx-dk-tw{overflow-x:auto;margin:0 -2px}
.maapp .mx-dk-zs{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin-top:12px}
.maapp .mx-dk-line{flex:1;border-bottom:1px solid var(--mx-linie-stark);min-height:22px}
.maapp .mx-pad-w{display:flex;flex-direction:column;gap:6px}
.maapp .mx-pad-w>small{font-size:var(--mx-fs-sm);font-weight:var(--fw-text);color:var(--tx-muted)}
.maapp .mx-ok-b{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:var(--st-ok-fl);color:var(--st-ok)}
.maapp .mx-ok-b svg{width:20px;height:20px;flex:none}
.maapp .mx-ok-b span{display:flex;flex-direction:column;gap:2px;font-size:var(--mx-fs-sm);color:var(--tinte)}
.maapp .mx-ok-b b{color:var(--st-ok);font-size:var(--mx-fs-md)}
.maapp .mx-btn.full{width:100%}
.maapp .mx-psa-l{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:6px}
.maapp .mx-psa-l li{display:flex;gap:8px;align-items:flex-start;font-size:var(--mx-fs-md)}
.maapp .mx-psa-l svg{width:15px;height:15px;color:var(--mx-gold-tief);flex:none;margin-top:2px}
.maapp .mx-chk.pri{box-shadow:inset 0 0 0 1.5px var(--mx-gold);background:var(--akzent-weich)}
.maapp .mx-ein-st{display:flex;align-items:center;gap:10px}
.maapp .mx-ein-st small{color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-sd-r .mx-lnk{display:block;margin-top:3px;font-size:var(--mx-fs-sm)}
.maapp .mx-sh-f .mx-btn.sm{flex:0 0 52px;padding:0}

/* v17 · echte Vorlagen */
.maapp .mx-kasten{display:inline-block;width:11px;height:11px;border:1.2px solid var(--tinte);border-radius:2px}
.maapp .mx-ze{font-style:normal;color:var(--st-warn);font-weight:var(--fw-text)}

/* v18 · Bestätigung, Präsenz, Fahrgemeinschaft, Offline */
.maapp .mx-sc-ch.uhr{color:var(--st-info)}
.maapp .mx-sd-diff{display:grid;gap:6px;padding:10px 12px;border-radius:14px;background:var(--mx-info-fl)}
.maapp .mx-sd-diff div{display:flex;flex-direction:column;gap:2px}
.maapp .mx-sd-diff small{font-size:var(--mx-fs-xs);color:var(--tx-muted)}
.maapp .mx-sd-diff s{color:var(--tx-muted)}
.maapp .mx-bst-band{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:10px 12px;border-radius:14px;background:var(--mx-info-fl);color:var(--tinte);font-size:var(--mx-fs-md)}
.maapp .mx-bst-band small{flex-basis:100%;color:var(--tx-muted)}
.maapp .mx-bst-band .mx-mini{margin-left:auto}
.maapp .mx-pres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.maapp .mx-pres button{height:40px;border-radius:12px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-md)}.maapp .mx-pres[role="group"] button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:0;min-height:62px;height:62px;padding:5px 2px;line-height:1.2;white-space:nowrap}.maapp .mx-pres[role="group"] button .mx-i{flex:none;width:18px;height:18px}.maapp .mx-pres[role="group"] button>span{max-width:100%;overflow:hidden;text-overflow:ellipsis}.maapp .mx-pres-um{font-size:var(--mx-fs-xs);font-variant-numeric:tabular-nums;opacity:.85}
.maapp .mx-pres button[aria-pressed="true"]{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}.maapp .mx-pres[role="group"] button[aria-pressed="true"]{font-weight:var(--mx-fw-stark)}.maapp .mx-pres[role="group"] button:disabled{opacity:.55}[data-theme="dark"] .maapp .mx-pres[role="group"] button[aria-pressed="true"]{background:var(--mx-auf-nacht);color:var(--mx-nacht)}@media (max-width:359px){.maapp .mx-pres[role="group"] button{font-size:var(--mx-fs-xs)}}
.maapp .mx-sd-r em.dif{display:block;font-style:normal;font-size:var(--mx-fs-sm);color:var(--st-warn);margin-top:2px}
.maapp .mx-fg .mx-kv2{margin:6px 0}
.maapp .mx-fg-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.maapp .mx-fg-a .mx-btn{flex:1;min-width:140px}
.maapp .mx-fg-s{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;font-weight:var(--fw-text);font-size:var(--mx-fs-md);margin-top:8px}
.maapp .mx-fg-s small{font-weight:500;color:var(--tx-muted)}
.maapp .mx-fg-s.g{background:var(--st-ok-fl);color:var(--st-ok)}
.maapp .mx-fg-s.r{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.maapp .mx-fg-s.o{background:var(--st-warn-fl);color:var(--st-warn)}
.maapp .mx-ze-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:var(--mx-fs-md);color:var(--tx-muted)}
.maapp .mx-ze{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-ze-h{display:flex;align-items:center;gap:10px}
.maapp .mx-ze-h span{display:flex;flex-direction:column}
.maapp .mx-ze-h small{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-ze-pr{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.maapp .mx-ze-pr button{height:38px;border-radius:10px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-weight:var(--fw-text);font-size:var(--mx-fs-md)}
.maapp .mx-ze-pr button[aria-pressed="true"]{background:var(--mx-nacht);color:var(--mx-auf-nacht);box-shadow:none}
.maapp .mx-ze-i{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end}
.maapp .mx-ze-k{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-ze-k b{color:var(--tinte)}
.maapp .mx-ze-k em{font-style:normal;color:var(--st-ok);font-weight:var(--fw-text)}
.maapp .mx-offb{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:8px 12px 0;padding:10px 12px;border-radius:14px;background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--mx-fs-md)}
.maapp .mx-offb b{font-weight:var(--mx-fw-stark)}
.maapp .mx-offb.on{background:var(--st-ok-fl);color:var(--st-ok)}
.maapp .mx-offb button{margin-left:auto;height:32px;padding:0 12px;border-radius:10px;background:var(--mx-nacht);color:var(--mx-auf-nacht);font-weight:var(--fw-text)}
.maapp .mx-hero .mx-meta .mx-hm{font:inherit;color:inherit;background:none;border:0;padding:0;display:inline-flex;align-items:center;gap:5px;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}
.maapp a.mx-btn{text-decoration:none;display:flex;align-items:center;justify-content:center;gap:6px}
.maapp .mx-nub{display:flex;justify-content:flex-end;margin:-4px 2px 6px}
.maapp .mx-mini.red{background:var(--st-gefahr-fl);color:var(--st-gefahr);box-shadow:none}
.maapp .mx-sh-f .mx-btn.on{background:var(--st-warn-fl);color:var(--st-warn)}
.maapp .mx-wk-b{flex-wrap:wrap}
.maapp .mx-wk-b>span{flex:1 1 170px;min-width:0}
.maapp .mx-wk-b>.mx-btn{flex:1 1 100%}
.maapp .mx-sh-f:has(>.mx-btn:nth-child(3)){flex-wrap:wrap}
.maapp .mx-sd-f:has(>.mx-btn:nth-child(3)){flex-wrap:wrap}
.maapp .mx-sh-f:has(>.mx-btn:nth-child(3))>.mx-btn{flex:1 1 40%}
.maapp .mx-sd-f:has(>.mx-btn:nth-child(3))>.mx-btn{flex:1 1 40%}
.maapp .mx-sh-f:has(>.mx-btn:nth-child(3))>.mx-btn.pri{flex-basis:100%;order:-1}
.maapp .mx-sd-f:has(>.mx-btn:nth-child(3))>.mx-btn.pri{flex-basis:100%;order:-1}
.maapp .mx-ze-i>*{min-width:0}
.maapp .mx-ze-i .mx-fld input{width:100%;min-width:0;box-sizing:border-box}

/* v19 · Profil, Glocke, Aushänge */
.maapp .mx-av.xl{width:64px;height:64px;font-size:var(--mx-fs-3xl);flex:none}
.maapp .mx-av.img{padding:0;overflow:hidden;background:var(--linie-weich)}
.maapp .mx-av.img img{width:100%;height:100%;object-fit:cover;display:block}
.maapp .mx-avb{padding:0;background:none;border:0;border-radius:999px;cursor:pointer;display:inline-grid;place-items:center;flex:none;width:var(--mx-ziel);height:var(--mx-ziel);margin-inline:calc((var(--sp-6) + var(--sp-2) - var(--mx-ziel)) / 2)}
.maapp .mx-avb .mx-av{pointer-events:none}
.maapp .mx-vgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.maapp .mx-vd{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 0;border-radius:10px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--mx-fs-xs);min-width:0}
.maapp .mx-vd b{font-size:var(--mx-fs-sm)}
.maapp .mx-vd i{font-style:normal;font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark)}
.maapp .mx-vd.g i{color:var(--st-ok)}
.maapp .mx-vd.b{background:var(--mx-info-fl)}
.maapp .mx-vd.b i{color:var(--st-info)}
.maapp .mx-vd.r{background:var(--st-gefahr-fl)}
.maapp .mx-vd.r i{color:var(--st-gefahr)}
.maapp .mx-vd.lock{background:var(--linie-weich);color:var(--tx-muted)}
.maapp .mx-vd.lock i{font-size:var(--mx-fs-3xs);font-weight:var(--fw-text);overflow:hidden;text-overflow:ellipsis;max-width:100%;white-space:nowrap}
.maapp .mx-vleg{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-vleg i{font-style:normal;font-weight:var(--mx-fw-stark);margin-right:4px}
.maapp .mx-vleg .mx-g i{color:var(--st-ok)}
.maapp .mx-vleg .mx-b i{color:var(--st-info)}
.maapp .mx-vleg .mx-r i{color:var(--st-gefahr)}
.maapp i.nw{font-style:normal;font-size:var(--mx-fs-xxs);font-weight:var(--mx-fw-stark);padding:1px 6px;border-radius:999px;background:var(--st-gefahr-fl);color:var(--st-gefahr);margin-left:4px;vertical-align:1px}
.maapp .mx-ntf{width:100%;text-align:left;background:none;border:0;cursor:pointer}
.maapp .mx-ntf.nw b::after{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--st-gefahr);margin-left:6px;vertical-align:2px}
.maapp .mx-dotn{position:absolute;top:2px;right:2px;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:var(--st-gefahr);color:var(--mx-auf-nacht);font-size:var(--mx-fs-xxs);font-style:normal;font-weight:var(--mx-fw-stark);line-height:16px;text-align:center}
.maapp .mx-st-c{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:12px 4px}
.maapp .mx-st-c>span{font-size:var(--mx-fs-5xl)}
.maapp .mx-st-c b{font-size:var(--mx-fs-2xl)}
.maapp .mx-st-c p{margin:0;color:var(--tx-body)}
.maapp .mx-st-c .mx-fld{width:100%;text-align:left}
.maapp .mx-st-dots{display:flex;justify-content:center;gap:6px}
.maapp .mx-st-dots i{width:7px;height:7px;border-radius:50%;background:var(--linie)}
.maapp .mx-st-dots i.mx-on{background:var(--mx-nacht);width:18px;border-radius:4px}
.maapp i.mx-lab{display:inline-block;font-style:normal;font-size:var(--mx-fs-xxs);font-weight:var(--mx-fw-stark);letter-spacing:.04em;padding:2px 7px;border-radius:6px;background:var(--st-warn-fl);color:var(--st-warn);margin-right:4px}
.maapp .mx-seg.full{display:flex;width:100%}
.maapp .mx-seg.full button{flex:1}
.maapp .mx-sh-f>.mx-btn{min-width:0;white-space:normal;line-height:1.15;text-align:center}
.maapp .mx-kpi{min-width:0}
.maapp .mx-kpi span{overflow-wrap:break-word;hyphens:auto}

/* v20 · Profil wie im Code: alle Abschnitte offen */
.maapp .mx-pfs{padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.maapp .mx-pfs-h{display:flex;gap:10px;align-items:flex-start}
.maapp .mx-pfs-n{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--akzent-weich);color:var(--mx-gold-tief);font-size:var(--mx-fs-lg)}
.maapp .mx-pfs-h h3{margin:3px 0 0;font-size:var(--mx-fs-sm);letter-spacing:.06em;font-weight:var(--mx-fw-stark)}
.maapp .mx-pfs-h p{margin:4px 0 0;font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.4}
.maapp .mx-pfs-b{display:flex;flex-direction:column;gap:8px;min-width:0}
.maapp .mx-btn.sm2{height:38px;padding:0 12px;font-size:var(--mx-fs-md)}
.maapp .mx-pfs.flash{animation:mx-pfl 1.2s ease}
.maapp .mx-tgl{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border-radius:12px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);cursor:pointer}
.maapp .mx-tgl .mx-grow{flex:1;min-width:0;font-size:var(--mx-fs-lg)}
.maapp .mx-tgl small{color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.maapp .mx-switch{flex:none;width:44px;height:26px;border-radius:999px;background:var(--linie);position:relative;transition:background .2s}
.maapp .mx-switch::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:var(--flaeche);box-shadow:0 1px 3px color-mix(in srgb,var(--tinte) 25%,transparent);transition:left .2s}
.maapp .mx-switch[aria-checked="true"]{background:var(--st-ok)}
.maapp .mx-switch[aria-checked="true"]::after{left:21px}

/* v21 · lange Texte: wischen statt abschneiden */
.maapp .mx-xs{overflow-x:auto;overflow-y:hidden;text-overflow:ellipsis;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.maapp .mx-xs::-webkit-scrollbar{display:none}
.maapp .mx-hero .mx-acts{flex-wrap:wrap}
.maapp .mx-hero .mx-acts .mx-btn{min-width:0;white-space:normal;text-align:center;line-height:1.2}
.maapp .mx-hero .mx-acts .mx-btn.here{flex:1 1 100%}
.maapp .mx-fr>*{min-width:0}
.maapp .mx-fld input{min-width:0;max-width:100%;box-sizing:border-box}
.maapp .mx-fld select{min-width:0;max-width:100%;box-sizing:border-box}
.maapp .mx-fld textarea{min-width:0;max-width:100%;box-sizing:border-box}
.maapp .mx-fnc.hero{white-space:normal;line-height:1.3}
.maapp .mx-row .mx-tx{flex:1;min-width:0}
.maapp .mx-task .mx-tx{flex:1;min-width:0}
.maapp .mx-row .mx-tx b{overflow-wrap:break-word;hyphens:auto;-webkit-hyphens:auto}
.maapp .mx-task .mx-tx b{overflow-wrap:break-word;hyphens:auto;-webkit-hyphens:auto}
.maapp .mx-row>.mx-cnt{flex:none;white-space:nowrap}
.maapp .mx-task>.mx-due{flex:none;white-space:nowrap}
.maapp h1{hyphens:auto;-webkit-hyphens:auto}
.maapp h2{hyphens:auto;-webkit-hyphens:auto}
.maapp h3{hyphens:auto;-webkit-hyphens:auto}
.maapp h4{hyphens:auto;-webkit-hyphens:auto}
.maapp b{hyphens:auto;-webkit-hyphens:auto}
.maapp .mx-acts .mx-btn.gold{flex:1 1 150px;white-space:nowrap}
/* Halo des Helden : Licht als innerer Schatten (wie ma-start.js), kein neuer Verlauf */
.maapp .mx-hero{position:relative;isolation:isolate;overflow:hidden;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--ma-gold-hell) 22%,transparent),0 12px 30px -14px color-mix(in srgb,var(--mx-nacht) 55%,transparent)}
.maapp .mx-hero::before{content:"";position:absolute;z-index:-1;pointer-events:none;width:calc(var(--sp-7) * 3);height:calc(var(--sp-7) * 3);right:calc(var(--mx-halo-x) - calc(var(--sp-7) * 3) / 2);top:calc(var(--mx-halo-y) - calc(var(--sp-7) * 3) / 2);border-radius:50%;background:color-mix(in srgb,var(--ma-gold-hell) 30%,transparent);filter:blur(calc(var(--sp-7)))}

/* ===== Telefon und Tablet bis 1023 px (im Prototyp: .ph) ===== */
@media (max-width:1023px){
  .maapp .mx-side{display:none}
  .maapp .mx-app{flex-direction:column}
  .maapp .mx-main{padding:0 0 96px}
  .maapp .mx-top{position:sticky;top:0;z-index:5}
  .maapp .mx-col{display:contents}
  .maapp .mx-tl-head b{display:none}
  .maapp .mx-tl-head{justify-content:flex-end;padding-top:0}
  .maapp .mx-tl-head{display:none}
  .maapp .mx-comp{padding-bottom:26px}
}

/* ===== Desktop ab 1024 px (im Prototyp: .dk) ===== */
@media (min-width:1024px){
  .maapp .mx-tabbar{display:none}
  .maapp .mx-page{padding:4px 32px 32px;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:20px;align-items:start}
  .maapp .mx-col{display:flex;flex-direction:column;gap:20px;min-width:0}
  .maapp .mx-top{padding:24px 32px 14px}
  .maapp .mx-top .mx-hi b{font-size:var(--mx-fs-26)}
  .maapp .mx-ph-page{padding:24px 32px;max-width:720px}
  .maapp .mx-sheet{left:50%;top:50%;bottom:auto;right:auto;width:520px;max-height:84%;border-radius:22px;transform:translate(-50%,-46%) scale(.97);opacity:0;pointer-events:none;transition:transform .2s,opacity .2s}
  .maapp .mx-sheet.on{transform:translate(-50%,-50%);opacity:1;pointer-events:auto}
  .maapp .mx-sheet:before{display:none}
  .maapp .mx-sh-h{padding:20px 22px 10px}
  .maapp .mx-sh-b{padding:4px 22px 10px}
  .maapp .mx-sh-f{padding:12px 22px 22px}
  .maapp .mx-toast{bottom:28px}
  .maapp .mx-main.teamm{overflow:hidden}
  .maapp .mx-mtl{grid-template-columns:repeat(2,minmax(0,1fr))}
}

/* ===== Animationen ===== */
@keyframes mx-flash{0%,40%{box-shadow:var(--sh-2),0 0 0 3px var(--mx-gold)}100%{box-shadow:var(--sh-2)}}
@keyframes mx-pfl{0%{box-shadow:0 0 0 3px var(--mx-gold)}100%{box-shadow:var(--sh-2)}}
@media (prefers-reduced-motion:reduce){.maapp [class*="mx-"]{animation:none;transition:none}}

/* ---------- Collision « .sm » de styles.js (voir l'en-tête du générateur) ---------- */
.maapp .mx-av.sm{padding:0}
.maapp .mx-nk-g.sm{padding:0}
.maapp .mx-seg.sm{font-size:inherit}
/* ---------- Coque MA (DÉCIDÉ A 08.11 04:22Z), tout réversible par les replis ma.heute / ma.kopf ---------- */
/* UNE seule marge, celle de la palette (A 04:38Z) : quand .macontent porte un écran palette (.mx-page),
   il ne pose plus de marge latérale ni de largeur maximale — .mx-page donne 16 px (téléphone) / 32 px (bureau). */
/* (0,4,0) : bat styles/maPremium.js « .macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan]) » (0,3,0), déclarée plus tard
   (Stunden, Tank, Material, Team gardaient 14 px — 2b, A 05:05Z). Classe répétée, pas de !important. */
.maapp .macontent.macontent:has(.mx-page){padding-left:0;padding-right:0}
@media (min-width:1024px){.maapp .macontent.macontent:has(.mx-page){max-width:none}}
/* Fin de page (A 06:xxZ) : sous la barre mx-tabbar, .maapp réserve déjà --mx-tabbar-h + safe-area (maquette-tabbar.css) ;
   la dernière carte reste à 32 px (--sp-6) de la barre, comme l'image (34 px) ;
   le contenu ne garde donc qu'un jeton d'espacement et finit juste au-dessus de la barre, comme la palette — au lieu des
   120 px de maPremium. La safe-area, déjà comptée par .maapp, n'est pas ajoutée une seconde fois. Sans mx-tabbar
   (repli), rien ne change. */
.maapp:has(> .mx-tabbar) .macontent.macontent:has(.mx-page){padding-bottom:var(--sp-6)}
/* M17 (A 10:31Z) : MÊME réserve sur les onglets sans .mx-page (Tank, Material…) — la palette finit ≈ 34 px au-dessus
   de la barre partout (heute-vor.png : 46 px d'image / 1,359). Seul un onglet qui porte le bouton flottant du chat
   (.chat-fab, posé au-dessus de la barre) garde la réserve de maPremium, sinon le bouton couvrirait la dernière ligne. */
.maapp:has(> .mx-tabbar) .macontent.macontent.macontent:not(:has(.chat-fab)){padding-bottom:var(--sp-6)}
/* FIX-TEAM inv. 20 : le fil Disposition de Team (DispoFaden) remplit .macontent jusqu'à la barre d'onglets — saisie collée en bas. (0,7,0) > la ligne ci-dessus. */
/* FIX-TEAM 09.11 (prod, données réelles) : le fil Baustelle/Abteilung de Team (TeamFil, .mx-team-fil) aussi — sa saisie restait collée
   sous trois messages, au milieu de l'écran ; et la bande Josan de fin de page (« Ein Antrag von dir wartet… », cachée dans le monde
   palette, donc jamais vue par la porte) se posait SOUS la saisie d'un fil ouvert : elle se tait dans un fil, reste sur la liste. */
.maapp:has(> .mx-tabbar) .macontent.macontent.macontent.macontent:has(> .mx-team-dispo, > .mx-team-fil){display:flex;flex-direction:column;padding-bottom:0}
.maapp .macontent:has(> .mx-team-dispo, > .mx-team-fil) > .jd-band-ende{display:none}
.maapp .macontent > .mx-team-fil{flex:1 1 0;min-height:0}
/* T1 (A 12:28Z, css 9nzm) : les pilules de Team (.seg2.wide de MaChat) étaient écrasées de 320 à 430 — « Gesendet »
   mordait sur « Für dich » (22 px chacun à 320). La grille (grid-auto-flow:column de .maapp .seg2) passe à la ligne au lieu de rétrécir sous le mot ; un mot qui
   ne tient même pas seul sur sa ligne finit par « … ». */
.maapp .macontent.macontent .seg2.wide{grid-auto-flow:row;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.5em),1fr));flex-wrap:wrap}
.maapp .macontent.macontent .seg2.wide>button{min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* css fxwi (A 13:22Z) : la ligne « Diese Seite erklären » du menu de l'avatar se tait si l'amorce du tutoriel ne rend
   rien (bascule fermée), et « Kapitel gesehen » ne se dit que sous un compte « 0 / 1 ». */
.maapp [data-anker="ma-kopf-tutorial-anstoss"]:not(:has(.tut-anstoss)){display:none}
.maapp [data-anker="ma-kopf-tutorial-anstoss"]:not(:has(.tut-anstoss-stand:not(.tut-anstoss-fortsetzen))) .mx-tx small{display:none}
/* M1b-1 (A 15:36Z, css1 ic-320.png) : dans la tuile de 32 px, l'amorce empilait 🎓 et « 0 / 1 » sur 3 lignes (48 px dans
   32). Le bouton de l'amorce couvre désormais TOUTE la ligne (sa cible ≥ 44 px, y compris sous la règle tablette R35) ;
   son icône se pose sur la tuile vide (16 px de marge de ligne + la moitié de 32 − 17), et le compte se range au bout de
   la ligne, sur une ligne, comme les compteurs des autres lignes (.mx-cnt). Rien ne déborde de la tuile. */
.maapp [data-anker="ma-kopf-tutorial-anstoss"] .mx-ri .tut-anstoss{position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-start;gap:0;width:auto;height:auto;min-width:0;min-height:0;padding:0 0 0 calc(16px + (32px - 17px) / 2);border:0;border-radius:0;background:transparent;color:var(--mx-gold-tief);box-shadow:none}
.maapp [data-anker="ma-kopf-tutorial-anstoss"] .mx-ri .tut-anstoss:focus-visible{box-shadow:var(--ring)}
.maapp [data-anker="ma-kopf-tutorial-anstoss"] .mx-ri .tut-anstoss-stand{position:absolute;top:50%;right:var(--sp-3);bottom:auto;left:auto;transform:translateY(-50%);min-width:0;padding:0;background:none;box-shadow:none;white-space:nowrap;font-size:var(--mx-fs-sm);font-weight:var(--fw-text);line-height:1.2;color:var(--tx-muted)}
.maapp [data-anker="ma-kopf-tutorial-anstoss"]:has(.tut-anstoss-stand){padding-right:calc(var(--sp-3) + 4em)}
/* C ebhm (A 13:30Z) : « Neue Benachrichtigung » (.nbell-ruf de NotificationBell, position fixed au téléphone, absolute au
   bureau) recouvrait le héros à 10:00. Dans l'en-tête de la palette elle entre DANS LE FLUX : une ligne pleine sous le
   salut, qui pousse le contenu, rien de masqué (320 / 390 / 1440). L'enveloppe de la cloche s'efface (display:contents)
   le temps de la bannière seulement ; la cloche et sa pastille ne bougent pas. */
.maapp .mx-top:has(.nbell-ruf){flex-wrap:wrap}
.maapp .mx-top .nbell-wrap:has(> .nbell-ruf){display:contents}
.maapp .mx-top .nbell-ruf{position:static;order:99;flex:1 0 100%;width:auto;max-width:none;margin:var(--sp-2) 0 0;box-shadow:none}
/* P1 (C coque 8728, A 16:12Z) : dans l'en-tête (.mx-top), la remise à zéro « .maapp :where([class*="mx-"] button,…) »
   (0,1,0, plus tardive) effaçait la marge intérieure du corps de la bannière (.nbell-ruf-b, styles.js) : texte à 3 px du
   bord. La palette la rend, en jetons. */
.maapp .mx-top .nbell-ruf-b{padding:var(--sp-2) var(--sp-3)}
/* A 14:22Z (DÉCIDÉ) : elle se retire seule, sans bloquer — entrée puis repli en douceur, calés sur les 9 s de la cloche
   (RUF_MS, NotificationBell.jsx) : à 9 s elle est déjà repliée quand React la retire. Sans mouvement si l'appareil le demande. */
@keyframes mx-ruf{0%{opacity:0;max-height:0;margin-top:0}6%,88%{opacity:1;max-height:calc(var(--sp-7) * 3);margin-top:var(--sp-2)}100%{opacity:0;max-height:0;margin-top:0}}
.maapp .mx-top .nbell-ruf{overflow:hidden;animation:mx-ruf 9s ease both}
@media (prefers-reduced-motion:reduce){.maapp .mx-top .nbell-ruf{animation:none}}
/* A 13:34Z (« tout corriger ») : le salut de connexion (.wtoast, WelcomeSplash, fixed en haut, hors de .maapp) passait sur
   le salut de l'en-tête et le héros. Dans l'app MA il s'affiche en bas : au-dessus de la barre d'onglets au téléphone
   (60 px = --sp-7 + --sp-3), au bas de l'écran au bureau (pas de barre) — jamais sur le salut ni le héros. */
.app-bg:has(.maapp) > .wtoast{top:auto;bottom:calc(var(--sp-7) + var(--sp-3) + var(--sp-3) + env(safe-area-inset-bottom))}
@media (min-width:1024px){.app-bg:has(.maapp) > .wtoast{bottom:var(--sp-6)}}
/* Bureau (A 08:33Z, point 3) : la barre est le menu de gauche (.mx-side), rien n'est à réserver en bas ; les 120 px de
   maPremium laissaient un vide sous le contenu (Plan 2004/1874, Stunden 1230/1121, Team 2698/2248). La dernière carte
   finit à --sp-6 (padding de .mx-page) du bas, comme dk-*.png ; un écran sans .mx-page (Team) garde --sp-6. */
@media (min-width:1024px){.maapp .macontent.macontent.macontent{padding-bottom:var(--sp-6)}.maapp .macontent.macontent.macontent:has(.mx-page){padding-bottom:0}}
/* sous le NOUVEAU Heute seulement (ancre ma-heute) : les doublons de la palette se taisent — Schwarzes Brett
   (= Aushänge zu bestätigen), bannière LN fehlt (= Noch offen · Dringend), bouton J (= Frag Josan), et le bloc
   Abweichung d'avant (repris dans la feuille « Abweichung melden » de Heute). Le repli les rend tous. */
/* la feuille et son voile passent au-dessus de la barre d'onglets de la coque (z 30) et du voile écran (z 40) */
/* L'emplacement d'action de l'en-tête (MaKopfSlot, A 05:12Z) : le geste de l'écran y est un enfant direct de .mx-top. */
.maapp{--mx-gold:color-mix(in srgb,var(--akzent) 60%,var(--mx-gold-tief))}
.maapp .mx-kopf-slot{display:contents}
/* 1024–1199 px (menu de gauche + écran) : une colonne, lisible ; les deux colonnes de la palette dès 1200 px. */
@media (min-width:1024px) and (max-width:1199px){.maapp .mx-page{grid-template-columns:minmax(0,1fr);max-width:760px}}
/* Les sept jours se partagent la largeur sans jamais déborder (pistes minmax(0,…)). */
.maapp .mx-week,.maapp .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}
/* 320 px (passe de contrôle) : « Abweichung melden » sortait de son bouton → chaque geste garde sa largeur et passe à
   la ligne s'il ne tient pas ; les en-têtes de section gardent leur titre et leur lien sur une ligne, le sous-titre se rogne. */
.maapp .mx-quiet button{flex:1 1 auto;white-space:nowrap;padding:0 14px}
.maapp .mx-sec-h h3,.maapp .mx-sec-h .mx-r{white-space:nowrap;flex:none}
.maapp .mx-sec-h small{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Héros : au téléphone, le bouton Chat passe sur sa propre ligne (heute-vor.png) ; au bureau, une rangée (dk-heute.png). */
.maapp .mx-hero .mx-acts{flex-wrap:wrap}
.maapp .mx-hero .mx-brk{flex-basis:100%;height:0}
/* läuft : le check-in devenu « Vor Ort seit … » (.here) prend toute la rangée ; Route et Chat partagent la suivante
   (heute-waehrend.png) — le saut de ligne ne sert que derrière deux actions (vor : check-in + Route). */
.maapp .mx-hero .mx-acts .mx-btn.here~.mx-brk{display:none}
/* Sur le Nachtblau du héros, le vert « läuft » est celui de l'image (point vert --mx-live-nacht, « Vor Ort seit » menthe sur fond teinté). */
.maapp .mx-hero{--mx-live:var(--mx-live-nacht)}
.maapp .mx-hero .mx-btn.here{color:color-mix(in srgb,var(--mx-live),white 62%)}
/* Le pas du héros de l'image : le chantier 6 px plus bas que l'heure, des boutons de 48 px, et 8 px entre deux rangées
   d'actions — le saut de ligne (.mx-brk, une rangée vide) ne double plus l'écart. */
.maapp .mx-hero h2{margin-bottom:6px}
.maapp .mx-hero .mx-acts .mx-btn{height:48px}
.maapp .mx-hero .mx-acts{row-gap:0}
.maapp .mx-hero .mx-hp{margin-top:7px}
/* La ligne « BEGINN IN … / HEUTE · SO., 08.11. » 2 px plus haut (heute-vor/frei.png, mesuré ligne à ligne), sans bouger le reste. */
.maapp .mx-hero .mx-k{position:relative;top:-2px}
/* « Josan denkt mit » (heute-*.png) : « Im Profil ansehen » est un lien DANS la phrase, à sa taille et en gras or ; sa cible
   de 44 px reste (::after transparent), sans gonfler la ligne (88 → 68 px comme l'image). */
.maapp .mx-josan{font-size:var(--mx-fs-13-5);line-height:1.6;color:var(--tx-body)}
.maapp .mx-josan .mx-lnk{min-height:0;height:auto;padding:0;font-size:inherit;line-height:inherit;vertical-align:baseline;position:relative}html:not([data-theme="dark"]) .maapp .mx-josan .mx-lnk{color:${C.maGoldText}}
.maapp .mx-josan .mx-lnk::after{content:"";position:absolute;left:calc(-1 * var(--sp-1));right:calc(-1 * var(--sp-1));top:50%;height:var(--mx-ziel);transform:translateY(-50%)}
.maapp .mx-hero .mx-hp+.mx-acts{margin-top:19px}
.maapp .mx-hero .mx-acts>.mx-brk~*,.maapp .mx-hero .mx-acts>.mx-btn.here~*{margin-top:8px}
/* Le lien Fahrgemeinschaft garde sa cible de 44 px (pouce), mais hors du flux : la ligne garde le pas des autres
   lignes du héros (heute-*.png), au lieu de 12,6 px de plus avant elle. */
.maapp .mx-hero .mx-meta .mx-hm{min-height:var(--mx-ziel);margin-block:calc((1.45em - var(--mx-ziel)) / 2)}
/* FIX-HEUTE ④ (n°10) : la marge négative suppose une boîte de --mx-ziel ; au bureau le bouton n'en faisait que 24,4 px
   (pas de min-height ≥ 1024) et sa ligne tombait à 0 px de flux, collée à la ligne d'avant. La boîte prend la cible partout. */
/* « Zum Plan » (et tout geste .mx-r d'un titre de carte) : même règle, la cible garde 44 px sans grandir la ligne du titre. */
.maapp .mx-sec-h .mx-r{margin-block:calc((1.45em - var(--mx-ziel)) / 2)}
/* Plan (plan.png) : « Nur unbestätigte zeigen » à 19 px sous le bandeau — sa cible de 44 px reste, hors du flux au
   téléphone ; au bureau (dk-plan.png), dans le flux (2b, A 07:59Z). */
@media (max-width:1023px){.maapp .mx-nub .mx-lnk{margin-block:calc((1.45em - var(--mx-ziel)) / 2)}}
/* Plan (plan.png, barre du bas à 36 %) : une feuille FERMÉE (sous l'écran, translateY) n'a pas d'ombre — la sienne
   (0 -10px 40px) remontait sur la barre du bas et la grisait. */
.maapp .mx-sheet:not(.on){box-shadow:none}
/* Zur Unterschrift : « Öffnen und unterschreiben » visible à 33 px comme l'image ; la cible de 44 px est gardée par
   une zone de tap transparente (::after), hors du flux. */
.maapp .mx-zu-i .mx-mini{min-height:33px;height:33px;position:relative}
/* Squelette d'une carte dont les sources ne sont pas toutes lues (C 11:06Z, « Für dich ») : trois barres, aucun chiffre. */
.maapp .mx-skel{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-2) 0}
.maapp .mx-skel i{display:block;height:var(--sp-7);border-radius:var(--r-s);background:var(--linie-weich)}
.maapp [data-anker="heute.neu-in-team"]>.mx-msgs{padding:var(--sp-1) 0 0;gap:var(--sp-1);overflow:visible}.maapp [data-anker="heute.neu-in-team"]>.mx-msgs>.mx-msg{padding:var(--sp-2) var(--sp-4)}
@media (min-width:1024px){.maapp .mx-hero .mx-acts{flex-wrap:nowrap}.maapp .mx-hero .mx-brk{display:none}.maapp .mx-hero .mx-acts>.mx-brk~*,.maapp .mx-hero .mx-acts>.mx-btn.here~*{margin-top:0}}
/* Cloche de l'en-tête palette : la NotificationBell de l'hôte, dessinée comme la palette — cercle blanc, liseré fin,
   encre ; plus de carré doré quand il y a du neuf (le compte le dit). 44 px : règle du pouce (écart toléré). */
.maapp .mx-top .nbell,.maapp .mx-top .nbell.has{width:44px;height:44px;border-radius:50%;border:0;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);color:var(--tinte)}
.maapp .mx-top .nbell:hover{transform:none;box-shadow:inset 0 0 0 1px var(--linie-stark)}
.maapp .mx-top .nbell-badge{box-shadow:0 0 0 2px var(--grund);top:3px;right:3px;min-width:16px;height:16px;line-height:16px;padding:0 4px;font-size:var(--mx-fs-xxs)}
/* En-tête comme l'image (heute-*.png, mesuré à la corrélation) : la ligne date / salut / cloche 6 px plus bas que la
   palette convertie (le prototype avait sa barre d'état au-dessus) ; le héros suit à 80 px du haut — la marge haute de
   .macontent (maison, 16 px) n'existe pas sous une page palette. La pastille de la cloche est DANS le rond (3 px). */
.maapp .mx-top{padding-top:max(16px,env(safe-area-inset-top,0px));padding-bottom:10px}
/* La date et le salut / le titre 1,5 px plus haut que la cloche (heute-*.png, plan.png, mesuré ligne à ligne). */
.maapp .mx-top .mx-hi{position:relative;top:-1.5px}
/* La date de l'en-tête dans le gris du texte (heute-*.png), pas le gris atténué. */
.maapp .mx-top .mx-hi small{color:var(--tx-body)}
/* Bureau (dk-*.png) : l'en-tête garde son pas d'avant (24 / 14), et pas d'avatar — « MA-13 · Profil » du panneau ouvre
   le même menu (kopfMenu.js), aucun geste perdu. */
@media (min-width:1024px){.maapp .mx-top{padding-top:24px;padding-bottom:14px}.maapp .mx-top .mx-avb{display:none}}
.maapp .macontent.macontent:has(.mx-page){padding-top:0}
/* Sombre : la nuit du jour « heute » de la semaine se confond avec les cartes sombres → liseré or. */
[data-theme="dark"] .maapp .mx-day.today{box-shadow:inset 0 0 0 1.5px var(--mx-gold)}
/* Casses relevées par 2b (A 05:18Z, contrôle sans seuil, 390 et 1024 px) :
   1. Ablehnen / Noch unsicher / Bestätigen : les trois libellés ENTIERS (A 07:02Z). À 390 px ils demandent 317 px pour
      282 (l'image elle-même coupe « Bestätigen » au bord de la carte) : à 12,5 px et au jeu serré ils tiennent sur une
      rangée ; plus étroit (320 px), la rangée passe à la ligne — chaque bouton garde son libellé ; jamais rogné ni débord. */
.maapp .mx-sc-a{display:flex;flex-wrap:wrap;gap:4px;padding-left:12px}
.maapp .mx-sc-a .mx-sa{flex:1 1 auto;min-width:min-content;padding:0 1px;gap:3px;font-size:var(--mx-fs-12-5)}
/* 2. la puce « gebucht 14 · −1 verdrängt » reste dans la carte Urlaub, sur la même ligne (nowrap, la puce se rogne) ;
      sous 360 px seulement, la ligne passe à la ligne. */
.maapp .mx-ur{flex-wrap:nowrap}
@media (max-width:359px){.maapp .mx-ur{flex-wrap:wrap}}
@media (max-width:359px){.maapp .mx-row:has(> .mx-cnt-w){flex-wrap:wrap}.maapp .mx-row > .mx-cnt-w{order:1;flex-basis:100%;padding-left:calc(var(--sp-6) + var(--sp-3))}}
.maapp .mx-ur b{flex-wrap:wrap;min-width:0;max-width:100%}
.maapp .mx-ur .mx-mst{max-width:100%;overflow:hidden;text-overflow:ellipsis}
/* TEAM — la mise en page de team.png / dk-team.png fait foi, les couleurs restent celles de la maison ; seules les
   pastilles de non-lus passent au vert de statut (A 05:31Z, relevé B1-r2 ECARTS-POUR-A1.md). Les fenêtres B suivent
   ces classes, sans classe parallèle.
   Ligne ~77 px : avatar rond 50 px + 13,5 px dessus/dessous ; séparateur sous le texte (pas sous l'avatar). */
.maapp .mx-trow{padding:13px 16px}
.maapp .mx-trow+.mx-trow::before{content:"";position:absolute;left:78px;right:0;top:0;height:1px;background:var(--linie-weich)}
.maapp .mx-trow.arch::before{content:none}
/* Avatar : rond 50 px, teinte PLEINE de la catégorie (--c), icône claire ; initiales (LN/DI/KR/QU/EI/MA/VE) sur fond pâle. */
.maapp .mx-cav{width:50px;height:50px;border-radius:50%;background:var(--c);color:var(--mx-auf-nacht)}
.maapp .mx-cav svg{width:23px;height:23px}
.maapp .mx-cav.t{background:color-mix(in srgb,var(--c) 14%,var(--flaeche));color:var(--c)}
.maapp .mx-cav.lg{width:38px;height:38px;border-radius:50%}
/* Texte de ligne : paliers FS_SKALA les plus proches de 17 / 15 px de l'image. */
.maapp .mx-trow .mx-l1 b{font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark)}
.maapp .mx-trow .mx-l2 span{font-size:var(--mx-fs-lg)}
/* FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 7) : la densité de team-app.html#ma, mesurée à 412 — avatar 44,
   titre 15 encre 600, heure 11,5 / 500, aperçu 13 plus clair ; filet aligné sur le texte (16 + 44 + 12). Lignes de Team seulement. */
.maapp .mx-team .mx-trow>.mx-cav{width:var(--mx-ziel);height:var(--mx-ziel)}
.maapp .mx-team .mx-trow>.mx-cav svg{width:21px;height:21px}
.maapp .mx-team .mx-trow+.mx-trow::before{left:72px}
.maapp .mx-team .mx-trow .mx-l1 b{font-size:var(--mx-fs-lg);font-weight:var(--fw-text);color:var(--tinte)}
.maapp .mx-team .mx-trow .mx-l1 small{font-size:var(--mx-fs-11-5);font-weight:500}
.maapp .mx-team .mx-trow .mx-l2 span{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
/* FIX-TEAM 09.11 (audit B1) : sous l'en-tête d'un fil Baustelle, les collègues en pastilles « Privat schreiben » (ancien MaChat). */
.maapp .mx-team-fil>.mx-team-kollegen{flex:none;padding:var(--sp-2) var(--sp-4);gap:var(--sp-2);border-bottom:1px solid var(--linie-weich)}
.maapp .mx-team-fil>.mx-team-kollegen button{gap:var(--sp-1)}
/* FIX-TEAM 09.11 (audit B3) : « Mein Status » de l'ancien chat, en carte de la palette en tête de Für dich. */
.maapp .mx-team-status{margin:0 var(--sp-4) var(--sp-3)}
.maapp .mx-team-status:empty{display:none}
/* FIX-TEAM 09.11 (A 01:32Z, n°7 paysage 844×390) : un fil ouvert garde une vraie zone de messages — sur un écran bas en paysage,
   l'en-tête de la coque se retire (le fil a son propre retour), l'en-tête du fil et les pastilles se compactent. */
@media (orientation:landscape) and (max-height:500px){
  .maapp:has(.macontent > :is(.mx-team-fil,.mx-team-dispo)) > :is(.mx-top,.bday-banner){display:none}
  .maapp .macontent > :is(.mx-team-fil,.mx-team-dispo) > .mx-comp{padding-block:var(--sp-1)}
  .maapp .macontent > :is(.mx-team-fil,.mx-team-dispo) > .mx-ch-h{padding-block:var(--sp-1)}
  .maapp .mx-team-fil>.mx-team-kollegen{padding-block:var(--sp-1)}
  .maapp .mx-team-fil>.mx-team-kollegen button{height:calc(var(--sp-6) + var(--sp-1))}
}
/* FIX-TEAM 09.11 (A 01:32Z, relecture « premium ») : pictogrammes PLEINS partout où un avatar Team se montre — la feuille
   Neue Nachricht et l'en-tête des fils les dessinaient au trait (fin, pâle) quand la liste les a pleins. */
.maapp [data-anker="ma-team-b1.neu-blatt"] .mx-cav svg,.maapp :is(.mx-team-fil,.mx-team-dispo)>.mx-ch-h .mx-cav svg{fill:currentColor;stroke:none}
/* FIX-TEAM 09.11 (parité Heute a, A 01:46Z) : « Weitere Schichten in deiner Mappe » — une ligne repliable par Schicht,
   Kopfpunkte puis faits (ancien SakraMappe), au dessin des cartes de la palette. */
.maapp .mx-ws-s{border-top:1px solid var(--linie-weich);padding:0 var(--sp-4)}
.maapp .mx-ws-s>summary .mx-tx{flex:1;min-width:0}
.maapp .mx-ws-s>summary{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--mx-ziel);padding:var(--sp-2) 0;cursor:pointer;list-style:none}
.maapp .mx-ws-s>summary::-webkit-details-marker{display:none}
.maapp .mx-ws-s>summary::after{content:"›";color:var(--tx-muted);font-size:var(--mx-fs-xl);transition:transform .15s}
.maapp .mx-ws-s[open]>summary::after{transform:rotate(90deg)}
.maapp .mx-ws-s>summary .mx-tx b{display:block;font-weight:var(--fw-text);color:var(--tinte)}
.maapp .mx-ws-s>summary .mx-tx small{display:block;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-ws-punkte{margin:0 0 var(--sp-2);padding-left:var(--sp-4);font-size:var(--mx-fs-md)}
.maapp .mx-ws-punkte .mx-ws-rot{color:var(--st-gefahr);font-weight:var(--fw-text)}
.maapp .mx-ws-leer{margin:0 0 var(--sp-2);font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-ws-fakten{display:grid;grid-template-columns:auto 1fr;gap:var(--sp-1) var(--sp-3);margin:0 0 var(--sp-3);font-size:var(--mx-fs-sm)}
.maapp .mx-ws-fakten dt{color:var(--tx-muted)}
.maapp .mx-ws-fakten dd{margin:0;color:var(--tinte)}
.maapp .mx-ws-s .mx-cnt.u{color:var(--st-gefahr);font-weight:var(--fw-text)}
/* FIX-TEAM 09.11 (parité Heute b, A 01:46Z) : « Deine Lage » — trois horizons en tuiles, les dimensions en pastilles qui s'ouvrent. */
.maapp .mx-lage-kopf{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--mx-ziel);padding:var(--sp-2) var(--sp-4);cursor:pointer;list-style:none}
.maapp .mx-lage-kopf::-webkit-details-marker{display:none}
.maapp .mx-lage-kopf::after{content:"›";margin-left:auto;color:var(--tx-muted);font-size:var(--mx-fs-xl);transition:transform .15s}
.maapp .mx-lage[open]>.mx-lage-kopf::after{transform:rotate(90deg)}
.maapp .mx-lage-kopf>b{flex:none;color:var(--tinte);font-weight:var(--mx-fw-stark)}
.maapp .mx-lage-kopf>small{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-lage-hz{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2);padding:0 var(--sp-4) var(--sp-3)}
.maapp .mx-lage-h{display:flex;flex-direction:column;gap:2px;padding:var(--sp-2) var(--sp-3);border-radius:var(--sp-3);background:var(--linie-weich);min-width:0}
.maapp .mx-lage-h.mx-lage-auf{background:color-mix(in srgb,var(--st-warn) 14%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-warn) 35%,transparent)}
.maapp .mx-lage-h>small{font-size:var(--mx-fs-xs);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.04em;font-weight:var(--fw-text)}
.maapp .mx-lage-h>b{font-size:var(--mx-fs-xl);color:var(--tinte);font-weight:var(--mx-fw-stark)}
.maapp .mx-lage-h>b>span{font-size:var(--mx-fs-sm);font-weight:500;color:var(--tx-muted)}
.maapp .mx-lage-h>b.mx-lage-ruhig{font-size:var(--mx-fs-md);color:var(--st-ok)}
.maapp .mx-lage-h>em,.maapp .mx-lage-leer{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-lage-leer{margin:0;padding:0 var(--sp-4) var(--sp-3)}
.maapp .mx-lage-z{font-size:var(--mx-fs-xs);color:var(--tinte)}
.maapp .mx-lage-dims{display:flex;flex-wrap:wrap;gap:var(--sp-2);padding:0 var(--sp-4) var(--sp-4)}
.maapp .mx-lage-d{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--mx-ziel);padding:0 var(--sp-3);border-radius:999px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--mx-fs-sm);color:var(--tinte)}
.maapp .mx-lage-d>b{font-weight:var(--mx-fw-stark)}
.maapp .mx-lage-d.mx-lage-stumm{color:var(--tx-muted);background:none}
.maapp .mx-lage-d.mx-lage-stumm>em{font-size:var(--mx-fs-xs)}
/* FIX-TEAM 09.11 (audit G2) : la recherche de l'ancien chat, en champ de la palette au-dessus des fils. */
.maapp .mx-team-suche{display:flex;align-items:center;gap:var(--sp-2);margin:var(--sp-2) var(--sp-4);padding:0 var(--sp-3);height:var(--mx-ziel);border-radius:var(--sp-3);background:var(--linie-weich);color:var(--tx-muted)}
.maapp .mx-team-suche:focus-within{box-shadow:inset 0 0 0 2px var(--akzent)}
.maapp .mx-team-suche>input::-webkit-search-cancel-button{display:none}
.maapp .mx-team-suche>svg{width:18px;height:18px;flex:none;fill:currentColor}
.maapp .mx-team-suche>input{flex:1;min-width:0;align-self:stretch;border:0;background:none;font:inherit;font-size:var(--mx-fs-md);color:var(--tinte);outline:none}
/* FIX-TEAM 09.11 (audit G1) : dans le fil Dispo, ✎ / 🗑 sous ses messages de moins de 30 min ; l'édition en place. */
.maapp .mx-team-dispo .mx-bb>.mx-acts{display:flex;gap:var(--sp-2);margin-top:var(--sp-1)}
.maapp .mx-team-dispo .mx-txt[data-anker="ma-team-b1.dispo-ed"]{display:flex;gap:var(--sp-1);align-items:center}
.maapp .mx-team-dispo .mx-txt[data-anker="ma-team-b1.dispo-ed"]>input{flex:1;min-width:0;height:var(--mx-ziel);padding:0 var(--sp-2);border-radius:var(--sp-2);border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit}
.maapp .mx-team-status>.cst-karte{margin:0;border-radius:var(--r-karte,16px);background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie-weich)}
/* Pastilles de non-lus : vert de statut. */
.maapp .mx-ub{background:var(--st-ok)}
/* Chats / Für dich / Mitteilungen : trois pilules séparées, compteur dans la pilule (pas un segmenté). */
.maapp .mx-tseg{display:flex;gap:8px;padding:0;background:none;border-radius:0;overflow-x:auto}
.maapp .mx-tseg button{flex:none;height:40px;padding:0 14px;border-radius:999px;background:var(--linie-weich);color:var(--tx-body)}
.maapp .mx-tseg button[aria-pressed="true"]{background:var(--akzent-weich);color:var(--tinte);box-shadow:none}
.maapp .mx-tseg i{background:var(--st-ok)}
/* Bureau (dk-team.png) : la colonne liste fait 421 px CSS (450 px de l'image à l'échelle 1285/1374, A 10:25Z), et l'en-tête « Team » vit au-dessus d'ELLE seule. */
@media (min-width:1024px){
  .maapp .mx-tdk{grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr)}
  .maapp .mx-top[data-tab="chat"]{max-width:var(--mx-team-liste-b);box-sizing:border-box;border-right:1px solid var(--linie)}
}
/* FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 6) : au bureau le volet droit monte jusqu'en haut, à côté de l'en-tête
   (avant : une bande vide au-dessus du fil, l'en-tête ne couvrant que la liste). La coque devient une grille liste | volet ;
   contenu et .mx-team-dk la reprennent en sous-grille : la liste sous l'en-tête, le volet sur les deux rangées.
   contain:layout empêcherait la sous-grille : le bouton flottant (position fixe) garde son bloc conteneur par transform. */
@media (min-width:1024px){
  .maapp:has(.mx-team-dk){display:grid;grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr)}
  .maapp[data-mx-team-dk]>:not(.mx-top,.mx-side,.macontent){grid-column:1/-1}
  .maapp:has(.mx-team-dk)>.mx-top{grid-column:1;grid-row:2;position:relative;z-index:6}
  .maapp:has(.mx-team-dk)>.macontent{grid-column:1/-1;grid-row:2/4;height:auto;min-height:0;display:grid;grid-template-columns:subgrid;grid-template-rows:subgrid}
  .maapp .macontent>.mx-team-dk{grid-column:1/-1;grid-row:1/3;height:auto;min-height:0;contain:none;transform:translateZ(0);grid-template-columns:subgrid;grid-template-rows:subgrid}
  .maapp .mx-team-dk>.mx-tl{grid-column:1;grid-row:2}
  .maapp .mx-team-dk>.mx-tc{grid-column:2;grid-row:1/3}
  .maapp:has(.mx-team-dk) .macontent>.jd-band-ende{display:none}
}
/* Titre de tuile KPI (« STUNDENKONTO » coupé, 2b, A 05:42Z) : la règle téléphone de styles.js
   « .maapp .macontent :is(small,.kf-entry small,…) » pèse (0,3,1) ; ici (0,4,1), classe répétée, sans !important.
   Plus petit palier (--fs-3xs, 11 px), espacement 0 (à 0,02 em il manquait 2 px à 390), et 10 px de côté sur la tuile. */
.maapp .mx-kpi.mx-kpi.mx-kpi small{font-size:var(--mx-fs-3xs);letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp .mx-kpi.mx-kpi{padding-left:10px;padding-right:10px}
/* 3. le bouton « kopieren » ne recouvre plus le numéro SAP : la place lui est gardée à droite. */
.maapp .mx-nums{grid-template-columns:repeat(auto-fit,minmax(152px,1fr))}.maapp .mx-num:has(.mx-cpy){padding-right:38px}   /* toutes largeurs (n°225, M6 atju, M8 21.11 ; remplace le complément f3c4dbbee5 « trois tuiles au grand écran ») : 152 = 102 (SAP-Nr., dix chiffres) + 12 + 38 ; au grand écran le panneau de 391 px passe de 3 tuiles coupées à 2 colonnes, le numéro se lit en entier */
.maapp .mx-num b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}   /* le numéro SAP sur UNE ligne, l'icône à côté (2b, A 05:36Z) */
.maapp .mx-scrim{z-index:45}
.maapp .mx-sheet{z-index:46}
/* Le bouton rond Josan : la palette n'en a sur AUCUN onglet ; caché dès que l'en-tête palette est là (repli ma.kopf=alt :
   il revient). « Frag Josan » vit dans le menu avatar (A 05:02Z). */
.maapp:has([data-anker="ma-kopf"]) .jd-knopf{display:none}
/* Heute palette : « Josan denkt mit » est la carte de la page (heute-*.png) ; le bandeau Josan de la maison, quand il ne
   dit QUE ce même signal (une seule phrase, pas de « +N »), ne se répète pas en bas de page. Avec d'autres phrases, il reste. */
.maapp .macontent:has([data-anker="heute.josan-denkt-mit"]) .jd-band-ende:not(:has([data-anker="josan-band-weitere"])){display:none}
/* Monde palette (DEV, data-welt posé par paletteKopf.js) : aucune image ne montre la bande Josan de fin de page. */
html[data-welt="palette"] .maapp .jd-band-ende{display:none}
/* Sombre (A 09:46Z, C1) : les pastilles de la barre posent un fond clair en sombre (--st-gefahr, --mx-gold-tief = or clair) ;
   le chiffre blanc y tombait à 1,9–2,3:1. Il prend la nuit, ≥ 7:1. */
[data-theme="dark"] .maapp .mx-bdg{color:var(--mx-nacht)}
/* Sombre (A 09:55Z) : « Neue Benachrichtigung » (.nbell-ruf-k, styles.js:2475) lit --tx-gold (l'or de texte du
   clair) : 2,6:1 sur le bandeau sombre. Dans la coque seulement, il prend l'or clair ; styles.js n'est pas touché. */
[data-theme="dark"] .maapp .nbell-ruf-k{color:var(--ma-gold-hell)}
/* M20 (A, inventaire MA, verdict 6s0s) : CIBLE 44 PX PARTOUT, à la souris comme au doigt, sans rien changer au dessin.
   Chaque geste plus bas que --mx-ziel reçoit une zone de clic invisible centrée (::after), au moins --mx-ziel de haut et de
   large : barre latérale (40), pilules Team (40), « Anträge & Belege » (40), boutons .mx-btn (37–40 : héros Team, Material),
   « Senden » (.mx-mini / .mc-mini, 32), « Verlauf ansehen » (.mx-tkv, 19), photo du dépôt (.mx-mtu-f, 39), l'avis de
   notification (34) ; et dans Heute / Plan : « Zum Plan », « Team öffnen » (.mx-r, 19), le lien du héros (.mx-hm, 24),
   Vorherige / Nächste Woche (.mx-ib, 40 ; M18) ; l'avatar du bouton Menü (.mx-avb, 40 ; C 11:06Z). La zone de .mx-zu-i .mx-mini (33) est désormais celle-ci. */
.maapp :is(.mx-side nav button,.mx-tseg button,.mx-einr,.mx-btn,.mx-mini,.mc-mini,.mx-tkv,.mx-mtu-f,.nbell-ruf-b,.nbell-ruf-x,.mx-r,.mx-hm,.mx-ib,.mx-avb){position:relative}
.maapp :is(.mx-side nav button,.mx-tseg button,.mx-einr,.mx-btn,.mx-mini,.mc-mini,.mx-tkv,.mx-mtu-f,.nbell-ruf-b,.nbell-ruf-x,.mx-r,.mx-hm,.mx-ib,.mx-avb)::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)}
/* Là où la zone invisible ne suffit pas, la cible devient vraie : la barre latérale (voisins serrés : la zone du suivant
   recouvrait l'écart) et l'avis de notification (carte qui rogne) passent à --mx-ziel ; la rangée de pilules défile
   (overflow-x : elle rogne la zone) → 2 px de marge intérieure de chaque côté, repris par la marge : le dessin ne bouge pas. */
.maapp .mx-side nav button{min-height:var(--mx-ziel)}
/* 2c (A 16:37Z) : barre latérale à la taille de dk-plan.png — libellé 14 (maquette ≈ 14), aucun écart entre rangées :
   le pas tombe de 46 à 44 (maquette ≈ 42 ; la cible --mx-ziel reste le plancher). Sonde ma-seitenleiste. */
.maapp .mx-side nav{gap:0}
.maapp .mx-side nav button{font-size:var(--mx-fs-14)}
/* 2c (Proprietaire 08.11, « je garde josan cockpit » 18:07Z) : en haut de la barre, le logo au trait blanc et or (LinienLogo
   weissgold) et « JOSAN COCKPIT » — COMPACT : il tient dans l'en-tête de l'image (zone T-LOGO, écart décidé), la liste
   commence où dk-*.png la met (Heute au centre ≈ 101 px image = 94,5 CSS ; sonde ma-seitenleiste-logo). */
.maapp .mx-side{padding-top:calc(var(--sp-3) - var(--sp-1) / 4)}
.maapp .mx-brand{padding:0 var(--sp-2) var(--sp-1);letter-spacing:0}
.maapp .mx-brand .linien-schrift b{color:var(--mx-auf-nacht);font-weight:var(--mx-fw-stark);font-size:var(--mx-fs-14);letter-spacing:.24em}
.maapp .mx-brand .linien-schrift i{width:auto;height:auto;display:inline;background:none;border-radius:0;color:var(--ma-gold-hell);font-style:normal;font-weight:var(--mx-fw-stark);font-size:calc(var(--mx-fs-12) * .75);letter-spacing:.32em}
.maapp .nbell-ruf-b,.maapp .nbell-ruf-x{min-height:var(--mx-ziel)}
.maapp .nbell-ruf-x{min-width:var(--mx-ziel)}
/* FIX-TEAM (refus de C, pilules ≥ 44 ; option (b) de A 16:42Z, (a) écartée : défilée, la rangée en z 6 couvrait l'en-tête) :
   margin-top -2px → 0, la rangée ne passe plus sous l'en-tête collant qui prenait le haut de la zone 44 des onglets à 390 ;
   margin-bottom 8 → 6 : ce qui suit ne bouge pas, seules les pilules descendent de 2 px. Sonde maTeamB1/werkzeug/pillen-44.cjs. */
.maapp .mx-tseg{padding-block:2px;margin-top:0;margin-bottom:6px}
/* FIX-TEAM (pilules ≥ 44, bureau) : « Anträge & Belege » (.mx-einr, dans l'en-tête) a sa zone 44 centrée qui finit pile au
   bord bas de l'en-tête ; au bureau, la colonne .mx-tl prend la dernière demi-ligne (cible réelle ≈ 43 px). La zone monte de
   2 px (--sp-1/2), entière dans l'en-tête ; le bouton visible ne bouge pas. (0,3,1) > zone commune (0,2,3). */
@media (min-width:1024px){.maapp .mx-top .mx-einr::after{transform:translate(-50%,calc(-50% - var(--sp-1)/2))}}   /* au téléphone le bouton fait déjà 44 */
/* FIX-TEAM (porte MA Team bureau, dk-team.png à 1285 × 1373/1285) : les rangées de la liste Team au pas de l'image
   (79 px d'image = 74 CSS ; la palette en donnait 76 : 13 px de bord haut et bas → 12). */
@media (min-width:1024px){.maapp .mx-team-dk .mx-trow{padding-block:var(--sp-3)}.maapp .mx-team-dk .mx-team-push{padding-block:calc(var(--sp-2) + var(--sp-1)/4)}}
/* Sombre (A 09:59Z) : avatars des Kontakte de Heute (MaHeute.jsx AV_FARBE : --lila, --st-info, --st-ok, --st-warn) — en sombre
   ces jetons sont clairs, l'initiale blanche y tombait à 1,9:1 ; elle prend la nuit. En clair, rien ne change. */
.maapp .mx-av.mx-av-f{color:var(--mx-auf-nacht)}
[data-theme="dark"] .maapp .mx-av.mx-av-f{color:var(--mx-nacht)}
/* 08.11 A (C.rel-k4 buob) : thème Team (team.png, mvzg). Sur l'écran Team (en-tête data-tab chat/team, ou .mx-team
   posé par B1), le héros, « Anträge & Belege », les pastilles et la pilule active lisent les jetons --mx-team-*. */
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-hero,.maapp .mx-team .mx-hero{background:var(--mx-grad-team-held);box-shadow:0 12px 30px -14px color-mix(in srgb,var(--mx-team-held-a) 60%,transparent)}
/* La lueur dorée du héros (::before) n'est pas celle de Team : avant, son background: effaçait le radial ; le ::before
   ne s'efface pas avec lui (k4 ki34, Team 390 5,23 → 6,50 %). */
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-hero::before,.maapp .mx-team .mx-hero::before{content:none}
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-einr,.maapp .mx-team .mx-einr{background:var(--mx-grad-team-aktion);color:var(--mx-auf-nacht);border-radius:var(--sp-7);box-shadow:0 6px 14px -6px color-mix(in srgb,var(--mx-team-aktion-b) 70%,transparent)}
/* FIX-TEAM 09.11 (ordre de Proprietaire, point 5) : Team porte date, cloche ET avatar comme Plan ; au téléphone le geste
   « Anträge & Belege » de l'en-tête devient un rond ＋ de 44 (le mot reste son nom accessible) pour que la date tienne sur une ligne. */
.maapp .mx-einr .mx-einr-kurz{display:none}
@media (max-width:599px){.maapp .mx-top .mx-einr{min-width:var(--mx-ziel);height:var(--mx-ziel);padding:0 16px 0 12px;gap:5px;justify-content:center}.maapp .mx-top .mx-einr .mx-einr-wort{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.maapp .mx-top .mx-einr .mx-einr-kurz{display:inline;white-space:nowrap}}@media (max-width:359px){.maapp .mx-top .mx-einr .mx-einr-zus{display:none}}@media (max-width:389px){.maapp .mx-top .mx-einr .mx-einr-zus{display:none}}   /* 09.11 Proprietaire : « on ne voit plus qu'on peut faire les entrées » — le mot court reste ÉCRIT au téléphone */
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-ub,.maapp .mx-team .mx-ub,.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-tseg i,.maapp .mx-team .mx-tseg i{background:var(--mx-team-zahl);color:var(--mx-auf-nacht)}
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-ub.mx-neu,.maapp .mx-team .mx-ub.mx-neu{background:var(--mx-team-neu)}
.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"])) .mx-tseg button[aria-pressed="true"],.maapp .mx-team .mx-tseg button[aria-pressed="true"]{background:var(--mx-team-pille-aktiv);color:var(--mx-team-held-a)}
/* Team en clair (A 10:03Z, C.rel-k4 c8ka, team.png) : page et panneau blancs ; pilule inactive grise ; « Einschalten » et
   avatars info en bleu vif, pastille et « überfällig » en rouge vif (les jetons --st-info / --st-gefahr, sous .mx-team
   seulement) ; heure non lue verte de l'image ; icônes d'avatar pleines. Le sombre garde ses jetons. Dégradé du héros :
   held-a (foncé) en haut à gauche → held-b. */
html:not([data-theme="dark"]) .maapp:has(.mx-team){--grund:var(--mx-team-seite)}
html:not([data-theme="dark"]) .maapp .mx-team{--st-info:var(--mx-team-push);--st-gefahr:var(--mx-team-rot)}
html:not([data-theme="dark"]) .maapp .mx-team .mx-tseg button:not([aria-pressed="true"]){background:var(--mx-team-pille)}
html:not([data-theme="dark"]) .maapp .mx-team .mx-trow .mx-l1 small.mx-team-neu{color:var(--mx-team-zeit)}
.maapp .mx-team .mx-cav svg{fill:currentColor;stroke:none}
.maapp:has([data-anker="ma-heute"]) :is(.warn-gross,.ma-abw-tor:where([data-anker="heute.abweichung.tor"]),.ma-anschlaege,.ja:where([data-anker="assistent.feld"]):not([data-mx-offen])){display:none}
/* ---------- Le voile « écran incurvé » neutralisé sous la coque MA (la palette n'en a pas) ---------- */
@media screen and (min-width:1021px){.app-bg:has(.maapp)::after{content:none}}
/* 09.11.2026 · L'INTÉRIEUR DES MESSAGES DE TEAM MA — le dessin du Team Dispo (KOMM-12), repris côté
   Mitarbeiter sur ordre de Proprietaire (relayé par A) : « waouhhh c'est trop beau… c'est exactement ce design
   que je veux également pour Team côté Mitarbeiter », précision « je parle de l'intérieur des messages et
   couleur ». Remplace le bloc « PREMIUM DES FILS DE TEAM » du matin (A l'a autorisé).
   MA bulle : nuit profonde (jeton --mx-grad-team-bulle, 158°), encre auf-nacht, liseré d'or, coin de queue
   fermé. Bulle des autres : surface claire, liseré d'or léger, encre nuit, coin haut-gauche fermé. Les deux :
   interligne 1,52, chasse +.002em ; heure en chiffres de même largeur, petite, chasse +.022em ; nom de
   l'expéditeur en 600. Séparateur de jour : or 16 %, liseré or 38 %, encre nuit, chasse +.14em.
   Fond du fil : le lavis multicolore presque transparent (--mx-grad-team-faden) et un voile d'or en haut,
   rendu par une ombre intérieure floue — pas par un dégradé de plus. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{padding-top:var(--sp-4);gap:var(--sp-1)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bb{border-radius:18px;border-top-left-radius:6px;padding:var(--sp-2) var(--sp-3) var(--sp-1);line-height:1.52;letter-spacing:.002em}
/* La bulle REÇUE, aux valeurs EXACTES du §10 de KOMM-12 (ordre de A, 09.11 : « reprends exactement les
   BULLES ») : fond de carte, liseré et rail de 4 px à la couleur de SON fil, ombre portée teintée.
   Une seule déclaration du §10 n'est pas reprise telle quelle : le lavis en 118° (la teinte du fil à 5 %,
   éteinte à 58 %). Un dégradé qui cite --c n'a aucun domicile légal ici : un jeton de la
   coque résout son var(--c) sur .maapp (à vide) ; la feuille fabriquée n'écrit AUCUN dégradé depuis le
   train (banc coque-ohne-verlauf ①) ; et team-b1.css est pleine (79 accolades sur 80). Il est rendu
   par une ombre INTÉRIEURE DIAGONALE, même départ (coin haut-gauche), même extinction. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{background-color:var(--flaeche);color:var(--mx-nacht);border:1px solid color-mix(in srgb,var(--c,var(--mx-gold)) 22%,transparent);border-top-left-radius:6px;box-shadow:inset var(--sp-1) 0 0 var(--c,var(--mx-gold)),inset calc(var(--sp-7)*1.5) calc(var(--sp-7)*1.5) calc(var(--sp-7)*2) calc(-1*var(--sp-7)*1.7) color-mix(in srgb,var(--c,var(--mx-gold)) 20%,transparent),0 12px 26px -20px color-mix(in srgb,var(--c,var(--mx-nacht)) 55%,transparent)}
/* le nom de l'expéditeur prend la couleur de son fil, comme dans la référence */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{color:var(--c,var(--mx-gold-tief));font-weight:700;letter-spacing:.01em}
/* MA bulle : la nuit dégradée se referme sur un liseré d'or et se relève davantage */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me .mx-bb{background-color:var(--mx-nacht);color:var(--mx-auf-nacht);border:1px solid color-mix(in srgb,var(--mx-gold) 28%,transparent);border-top-left-radius:18px;border-top-right-radius:6px;box-shadow:inset calc(var(--sp-7)*2.2) calc(var(--sp-7)*1.8) calc(var(--sp-7)*2.6) calc(-1*var(--sp-7)*2.1) color-mix(in srgb,var(--mx-team-sakra) 34%,var(--mx-nacht3)),inset calc(var(--sp-7)*1) calc(var(--sp-7)*0.8) calc(var(--sp-7)*1.8) calc(-1*var(--sp-7)*1.4) var(--mx-nacht3),0 12px 26px -20px var(--mx-nacht)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me :is(.mx-txt,.mx-fatt,.mx-mini){color:var(--mx-auf-nacht)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me .mx-tm2{color:color-mix(in srgb,var(--mx-auf-nacht) 74%,transparent)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me .mx-mini{background:color-mix(in srgb,var(--mx-auf-nacht) 14%,transparent);border-color:transparent}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{margin-top:var(--sp-2)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tm2{display:flex;align-items:center;gap:var(--sp-2);justify-content:flex-end;font-variant-numeric:tabular-nums;letter-spacing:.022em}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-team-allegelesen{color:var(--mx-gold)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp{margin:0 var(--sp-3) var(--sp-3);padding:var(--sp-1);gap:var(--sp-1);border-radius:999px;background:var(--flaeche);box-shadow:0 14px 30px -18px color-mix(in srgb,var(--tinte) 60%,transparent),0 0 0 1px color-mix(in srgb,var(--tinte) 9%,transparent)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp input{background:transparent;box-shadow:none}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-sendb{background:var(--mx-team-aktion-b);color:var(--mx-auf-nacht);box-shadow:0 8px 18px -8px var(--mx-team-aktion-b)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-sendb:disabled{opacity:.45;box-shadow:none}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tag-trenner{align-self:center;margin:var(--sp-3) 0 var(--sp-1);padding:var(--sp-1) var(--sp-3);border-radius:999px;background:color-mix(in srgb,var(--mx-gold) 16%,var(--flaeche));color:var(--mx-nacht);box-shadow:0 0 0 1px color-mix(in srgb,var(--mx-gold) 38%,transparent);font-size:var(--mx-fs-xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.maapp .mx-team-dispo>.mx-sysm[data-anker="ma-team-b1.dispo-frist"]{background:transparent;box-shadow:none;margin:0 var(--sp-4) var(--sp-1);padding:0;font-size:var(--mx-fs-xs);color:var(--tx-muted);text-align:center}
.maapp .mx-team-dispo>.mx-comp .mx-team-thema{flex:none;max-width:42%}
[data-theme="dark"] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{background-color:var(--flaeche);color:var(--tinte)}
[data-theme="dark"] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm.me :is(.mx-txt,.mx-fatt,.mx-mini){color:var(--mx-auf-nacht)}
/* 09.11.2026 · PLAN PREMIUM (Proprietaire : « ça doit être bien plus premium, avec les couleurs »). La semaine en carte nuit
   dégradée (KW, « diese Woche » en or, flèches en verre), la semaine vide en carte chaude et bouton or, les jours libres en
   pastilles (point vert, week-end doré, aujourd'hui cerclé de nuit), les Einsätze relevés et teintés par leur état. */
.maapp .mx-q-plan .mx-wk{position:relative;overflow:hidden;padding:14px 12px;border-radius:22px;background:color-mix(in srgb,var(--mx-nacht) 84%,var(--mx-team-alle));color:var(--mx-auf-nacht);box-shadow:0 18px 36px -22px var(--mx-nacht)}
.maapp .mx-q-plan .mx-wk::after{content:"";position:absolute;right:-40px;top:-50px;width:170px;height:170px;border-radius:50%;background:color-mix(in srgb,var(--mx-gold) 22%,transparent);filter:blur(28px);pointer-events:none}
.maapp .mx-q-plan .mx-wk .mx-ib{position:relative;z-index:1;background:color-mix(in srgb,var(--mx-auf-nacht) 14%,transparent);color:var(--mx-auf-nacht);border:0;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-auf-nacht) 22%,transparent)}
.maapp .mx-q-plan .mx-wk-c{position:relative;z-index:1}
.maapp .mx-q-plan .mx-wk-c b{color:var(--mx-auf-nacht);font-size:var(--mx-fs-2xl);letter-spacing:.01em}
.maapp .mx-q-plan .mx-wk-c b i{background:var(--mx-gold);color:var(--mx-nacht);box-shadow:0 4px 10px -4px var(--mx-gold)}
.maapp .mx-q-plan .mx-wk-c small{color:color-mix(in srgb,var(--mx-auf-nacht) 78%,transparent)}
.maapp .mx-q-plan .mx-q-leer{background:color-mix(in srgb,var(--mx-gold) 10%,var(--flaeche));border:1px solid color-mix(in srgb,var(--mx-gold) 28%,transparent);box-shadow:0 16px 34px -24px color-mix(in srgb,var(--mx-gold-tief) 80%,transparent);border-radius:20px}
.maapp .mx-q-plan .mx-q-leer .mx-tic{background:var(--mx-gold-tief);color:var(--mx-auf-nacht);box-shadow:0 8px 18px -8px var(--mx-gold-tief)}
.maapp .mx-q-plan .mx-q-verf{background:var(--mx-gold-tief);color:var(--mx-auf-nacht);border:0;box-shadow:0 10px 20px -10px var(--mx-gold-tief);font-weight:var(--mx-fw-stark)}
.maapp .mx-q-plan .mx-pl-days{gap:8px}
.maapp .mx-q-plan .mx-pd.free .mx-pd-free{height:46px;margin-top:0;gap:10px;padding:0 14px;border:0;border-radius:16px;background:var(--flaeche);color:var(--tinte);font-weight:600;box-shadow:0 8px 18px -16px color-mix(in srgb,var(--tinte) 60%,transparent),inset 0 0 0 1px var(--linie)}
.maapp .mx-q-plan .mx-pd.free .mx-pd-free::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--st-ok);box-shadow:0 0 0 4px color-mix(in srgb,var(--st-ok) 18%,transparent)}
.maapp .mx-q-plan .mx-pl-days>.mx-pd.free:nth-child(n+6) .mx-pd-free{background:color-mix(in srgb,var(--mx-gold) 11%,var(--flaeche))}
.maapp .mx-q-plan .mx-pl-days>.mx-pd.free:nth-child(n+6) .mx-pd-free::before{background:var(--mx-gold);box-shadow:0 0 0 4px color-mix(in srgb,var(--mx-gold) 22%,transparent)}
.maapp .mx-q-plan .mx-pd.free .mx-pd-d{padding-top:6px}
.maapp .mx-q-plan .mx-pd.free .mx-pd-d.td+.mx-pd-c .mx-pd-free{box-shadow:0 10px 22px -16px var(--mx-nacht),inset 0 0 0 2px var(--mx-nacht)}
.maapp .mx-q-plan .mx-pd-d.td b{box-shadow:0 0 0 3px color-mix(in srgb,var(--mx-gold) 55%,transparent)}
.maapp .mx-q-plan .mx-sc{border-radius:20px;background:color-mix(in srgb,var(--bc,var(--mx-gold)) 5%,var(--flaeche));box-shadow:0 16px 32px -24px color-mix(in srgb,var(--tinte) 70%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--bc,var(--mx-gold)) 22%,transparent)}
.maapp .mx-q-plan .mx-sc.today{box-shadow:0 18px 34px -22px var(--mx-nacht),inset 0 0 0 2px var(--mx-nacht)}
.maapp .mx-q-plan .mx-sc.sel{box-shadow:0 18px 34px -22px var(--mx-gold-tief),inset 0 0 0 2px var(--mx-gold)}
.maapp .mx-q-plan .mx-pl-foot{display:flex;flex-direction:column;gap:0;border-radius:18px;background:var(--flaeche);box-shadow:0 12px 28px -24px color-mix(in srgb,var(--tinte) 70%,transparent),inset 0 0 0 1px var(--linie);overflow:hidden}
.maapp .mx-q-plan .mx-pl-foot button{flex:none;justify-content:flex-start;height:52px;padding:0 16px;gap:12px;border-radius:0;background:transparent;box-shadow:none;font-size:var(--mx-fs-md);font-weight:600;letter-spacing:.005em;color:var(--tinte);text-align:left}
.maapp .mx-q-plan .mx-pl-foot button+button{box-shadow:inset 0 1px 0 var(--linie)}
.maapp .mx-q-plan .mx-pl-foot button:hover{background:var(--mx-hover)}
.maapp .mx-q-plan .mx-pl-foot button>.mx-emo,.maapp .mx-q-plan .mx-pl-foot button>svg{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;font-size:var(--mx-fs-sm);line-height:1;background:transparent;box-shadow:inset 0 0 0 1px var(--linie);filter:saturate(.7)}
.maapp .mx-q-plan .mx-pl-foot button>svg{padding:7px;box-sizing:border-box;filter:none;color:var(--st-gefahr)}
.maapp .mx-q-plan .mx-pl-foot button[aria-pressed="true"]{color:var(--st-ok)}
.maapp .mx-q-plan .mx-pl-foot button[aria-pressed="true"]>.mx-emo{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-ok) 55%,transparent);filter:none}
/* ============================================================================
   MA-13 · 09.11.2026 · TEAM MA AU BUREAU : PLEIN ÉCRAN, AIR ET LARGEUR DE LECTURE
   Proprietaire, capture du fil « Disposition · Allgemein » à ~1630 px : « ici c'est à rendre également
   premium.. il faut également le vollbild modus... ça a l'air vraiment très très touffu ».
   Trois chantiers, bureau d'abord, le téléphone inchangé (tout est sous min-width:1024px sauf le
   rendu des messages, qui sert partout) :
   ① VOLLBILD — <html data-ma-team-voll> (TeamVollbild.jsx) : barre latérale, en-tête de page,
      bandeau d'anniversaire et bouton flottant de l'assistant s'effacent ; la coque Team passe
      d'une grille de trois rangées (en-tête | liste | volet) à UNE, liste + fil plein cadre ;
      la colonne de gauche s'élargit avec la fenêtre. La sortie (« ⤡ Zurück », Échap) et
      « Anträge & Belege » restent dans la barre de la colonne : aucune impasse.
   ② AIR DU FIL — une LARGEUR DE LECTURE : la colonne des messages est centrée à 92ch au plus, la
      bulle à 68ch ; interligne 1,6, césure propre, heure en chiffres de même largeur. Quarante
      lignes d'un bloc deviennent une vraie bulle, lisible, qui ne traverse pas un écran de 1920.
   ③ AIR DE LA LISTE — rangées au pas du bureau, avatars plus grands, titre et sous-titre
      hiérarchisés, filets fins entre les lignes, non-lu marqué d'un trait d'or, titres de
      section en petites capitales espacées, survol qui relève la ligne.
   Et le rendu « WhatsApp » des messages (NachrichtText.jsx) : lien court en pastille, « Route
   öffnen » pour une carte, « Mehr anzeigen » pour un long message. Jetons MA seulement. */
/* ---------- ① Vollbild ---------- */
html[data-ma-team-voll] .maapp.maapp.maapp>:is(.mx-top,.mx-side,.bday-banner,.jd-knopf){display:none}
/* la barre latérale est en position fixe : la coque lui réserve sa largeur en marge intérieure
   (maTabbar/maquette-tabbar.css) — masquée seule, elle laissait une bande blanche de 232 px. */
html[data-ma-team-voll] .maapp:has(> .mx-side){padding-left:0}
@media (min-width:1024px){
  html[data-ma-team-voll] .maapp:has(.mx-team-dk){--mx-team-liste-b:clamp(320px,26vw,480px);grid-template-rows:minmax(0,1fr)}
  html[data-ma-team-voll] .maapp:has(.mx-team-dk)>.macontent{grid-row:1/2}
  html[data-ma-team-voll] .maapp .macontent>.mx-team-dk{grid-row:1/2}
  html[data-ma-team-voll] .maapp .mx-team-dk>:is(.mx-tl,.mx-tc){grid-row:1/2}
  /* DEUX PANNEAUX POSÉS SUR LA PAGE (Proprietaire, 09.11 : la première version, colonnes à nu et collées aux
     bords, était « trop trop moche ») : le plein écran n'est pas « la même chose sans le menu ». La page
     garde son fond chaud, la liste et le fil deviennent deux cartes arrondies, séparées par une gouttière
     qui respire avec la fenêtre, chacune avec son ombre portée. Le fil se referme sur son en-tête nuit :
     la carte le rogne, donc le dégradé remplit le haut de la carte, d'un angle à l'autre. */
  html[data-ma-team-voll] .maapp:has(.mx-team-dk){--mx-team-rand:clamp(var(--sp-2),1vw,var(--sp-5));--mx-team-rund:clamp(var(--sp-4),1.1vw,var(--sp-6));padding:var(--mx-team-rand);gap:var(--mx-team-rand);box-sizing:border-box;
    background:var(--mx-mix-team-voll)}
  html[data-ma-team-voll] .maapp:has(.mx-team-dk){grid-template-columns:var(--mx-team-liste-b) minmax(0,1fr)}
  html[data-ma-team-voll] .maapp .macontent>.mx-team-dk{gap:var(--mx-team-rand)}
  html[data-ma-team-voll] .maapp .mx-team-dk>:is(.mx-tl,.mx-tc){border:0;border-radius:var(--mx-team-rund);overflow:hidden;background:var(--flaeche);box-shadow:0 30px 60px -40px color-mix(in srgb,var(--tinte) 70%,transparent),0 0 0 1px color-mix(in srgb,var(--tinte) 8%,transparent)}
  html[data-ma-team-voll] .maapp .mx-team-dk>.mx-tl{overflow-y:auto;padding-top:0}
  html[data-ma-team-voll] .maapp .mx-team-dk>.mx-tc{display:flex;flex-direction:column;min-height:0}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-team-kopfblock{background:var(--flaeche);padding:var(--sp-2) 0 0}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-tph{background:var(--flaeche)}
  /* le fil : l'en-tête nuit remplit le haut de la carte, la saisie se pose au-dessus du bord bas */
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra){background:var(--flaeche)}
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{border-radius:0;box-shadow:none}
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{background-color:var(--flaeche);background-image:none;background-color:var(--mx-mix-team-faden)}
  html[data-ma-team-voll] .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{background-color:var(--grund)}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-team-fab{left:calc(var(--mx-team-rand) + var(--mx-team-liste-b) - var(--sp-4) - var(--sp-6) - var(--sp-5) - var(--sp-1)*.75);bottom:calc(var(--mx-team-rand) + var(--sp-3))}
  html[data-ma-team-voll] .maapp .mx-team-dk .mx-tempty{padding-inline:var(--sp-4)}
}
/* la tête de la colonne (barre + pilules) reste en place quand la liste défile : avant, « Vollbild » et
   « Chats | Für dich » partaient avec le premier mouvement de la liste (le fil du jour s'ouvre d'office et
   la fait défiler) — une sortie qu'on ne voit plus est une impasse. */
@media (min-width:1024px){.maapp .mx-team-dk .mx-team-kopfblock{position:sticky;top:0;z-index:5;background:var(--grund);padding-top:var(--sp-1);box-shadow:0 10px 12px -12px color-mix(in srgb,var(--tinte) 40%,transparent)}}
/* la barre de la colonne de gauche : « Anträge & Belege » à gauche, « ⤢ Vollbild » à droite */
.maapp .mx-team-leiste{display:flex;align-items:center;gap:var(--sp-2);padding:0}
.maapp .mx-team-leiste:empty{display:none}
.maapp .mx-team-leiste>.mx-tl-head{flex:1;min-width:0;padding-right:0}
.maapp .mx-team-voll{display:none}
@media (min-width:1024px){
  .maapp .mx-team-voll{display:inline-flex;align-items:center;gap:var(--sp-1);flex:none;height:calc(var(--sp-5) + var(--sp-1));margin:var(--sp-1) var(--sp-3) var(--sp-2) auto;padding:0 var(--sp-3);border-radius:999px;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;color:var(--mx-gold-tief);background:color-mix(in srgb,var(--mx-gold) 13%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-gold) 30%,transparent)}
  .maapp .mx-team-voll svg{width:var(--sp-4);height:var(--sp-4);fill:currentColor;stroke:none}html:not([data-theme="dark"]) .maapp :is(.mx-team-leiste>.mx-team-voll:not([aria-pressed="true"]),.mx-ch-h>.mx-team-voll){color:var(--tx-gold)}/* Q10 (13.12) : --mx-gold-tief sur le fond or pale de la pastille lisait 3,7 a 4,2:1 ; --tx-gold (l or qui porte du texte sur fond pale) >= 5:1 */
  /* colonne étroite (1024 à ~1180, ou fenêtre réduite) : la pastille garde son icône, le mot s'efface */
  @media (max-width:1180px){.maapp .mx-tl .mx-team-voll span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.maapp .mx-tl .mx-team-voll{padding:0;width:calc(var(--sp-5) + var(--sp-1));justify-content:center}}
  .maapp .mx-team-voll:hover{background:color-mix(in srgb,var(--mx-gold) 22%,var(--flaeche))}
  .maapp .mx-team-voll[aria-pressed="true"]{color:var(--mx-auf-nacht);background:var(--mx-nacht);box-shadow:0 8px 18px -10px var(--mx-nacht)}
  /* dans l'en-tête nuit d'un fil : en verre, sur fond sombre */
  .maapp .mx-ch-h>.mx-team-voll{margin:0 var(--sp-1) 0 auto;color:var(--mx-auf-nacht);background:color-mix(in srgb,var(--mx-auf-nacht) 14%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-auf-nacht) 26%,transparent)}
  .maapp .mx-ch-h>.mx-team-voll:hover{background:color-mix(in srgb,var(--mx-auf-nacht) 24%,transparent)}
}
/* ---------- ② l'air du fil : largeur de lecture, interligne, bulles vraies ---------- */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-txt{line-height:1.6;overflow-wrap:break-word;hyphens:none}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-txt :is(b,strong){font-weight:var(--mx-fw-stark)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-txt code{font-family:var(--jf-mono);font-size:.92em;padding:0 .3em;border-radius:5px;background:color-mix(in srgb,var(--tinte) 7%,transparent)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tm2{font-variant-numeric:tabular-nums;letter-spacing:.01em}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{font-size:var(--mx-fs-xs);letter-spacing:.05em;text-transform:uppercase;opacity:.9}
/* LA LARGEUR DE LECTURE, SANS BORNE DE LARGEUR (Proprietaire, 09.11 : « l'app Mitarbeiter doit être
   responsive et s'adapter à toute taille d'écran ») : max() et min() se replient d'eux-mêmes. Sur un
   téléphone de 360 px, 92ch est plus large que l'écran — la marge retombe sur --sp-3, le dessin ne
   bouge pas. À 1920 ou 2560, la colonne se centre et la ligne reste lisible. Aucun palier, aucun saut. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{padding-inline:max(var(--sp-3),calc((100% - 92ch) / 2));scroll-behavior:smooth}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs .mx-bm{max-width:min(68ch,92%)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs .mx-bm.me{align-self:flex-end;align-items:flex-end}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp{width:min(100% - 2 * var(--sp-3),calc(92ch + 2 * var(--sp-2)));margin-inline:auto}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>:is(.mx-sysm,.mx-ro,.mx-file){width:min(100% - 2 * var(--sp-3),92ch);margin-left:auto;margin-right:auto}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tempty{margin-inline:auto;max-width:52ch}
/* l'air, lui, grandit avec la place : interpolé entre le téléphone et le bureau, toujours sans palier */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{padding-block:clamp(var(--sp-3),1.6vw,var(--sp-5)) clamp(var(--sp-4),2vw,var(--sp-6));gap:clamp(var(--sp-1),.7vw,var(--sp-2))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bb{padding:clamp(var(--sp-2),.9vw,var(--sp-3)) clamp(var(--sp-3),1.2vw,var(--sp-4)) clamp(var(--sp-1),.6vw,var(--sp-2));min-width:0}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{padding-inline:clamp(var(--sp-3),1.3vw,var(--sp-5))}
@media (min-width:1024px){
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bb{font-size:var(--mx-fs-lg)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp input{font-size:var(--mx-fs-lg)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h b{font-size:var(--mx-fs-xl)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tempty{margin-block:auto}
}
/* ---------- ③ l'air de la liste ---------- */
@media (min-width:1024px){
  .maapp .mx-team-dk .mx-tl-body>:is(.mx-trow,.mx-row)+:is(.mx-trow,.mx-row){box-shadow:inset 0 1px 0 color-mix(in srgb,var(--tinte) 7%,transparent)}
  .maapp .mx-team-dk .mx-trow:hover{background:color-mix(in srgb,var(--mx-gold) 7%,transparent)}
  .maapp .mx-team-dk .mx-trow.mx-team-unread::before{content:"";position:absolute;left:0;top:14%;bottom:14%;width:3px;border-radius:0 3px 3px 0;background:var(--mx-gold)}
  .maapp .mx-team-dk .mx-trow{padding-inline:clamp(var(--sp-3),1.1vw,var(--sp-5))}
  .maapp .mx-team-dk .mx-trow .mx-cav{width:clamp(42px,3vw,50px);height:clamp(42px,3vw,50px)}
  .maapp .mx-team-dk .mx-trow .mx-l1 b{font-size:var(--mx-fs-lg);letter-spacing:-.01em}
  .maapp .mx-team-dk .mx-trow .mx-l2{color:var(--tx-muted);min-width:0}
  .maapp .mx-team-dk .mx-trow .mx-l2>span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .maapp .mx-team-dk .mx-sec-h h3{font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.1em;text-transform:uppercase;color:var(--tx-muted)}
  .maapp .mx-team-dk .mx-team-suche{margin-top:var(--sp-1)}
}
/* ---------- ④ « ON DOIT ÊTRE INONDÉ DE COULEUR » (Proprietaire, 09.11, avec sa capture du Team Dispo :
   « quand on ouvre la messagerie ça doit être multicolore… mets bcp de dégradé ») ----------
   Chaque fil A DÉJÀ sa teinte — la table partagée des Abteilungen (src/lib/abteilungIkonen.js) et les
   jetons --mx-team-* : Disposition vert, LN-Management bleu, Kraftstoff rouge, Lohnbuchhaltung violet,
   Baustelle or, Sakra pourpre… Elle ne vivait que dans le disque de l'avatar. Elle descend maintenant
   sur la RANGÉE ENTIÈRE (TeamChats pose --c sur le bouton) et sur la RACINE DU FIL (TeamFil, DispoFaden) :
   filet de couleur à gauche, fond dégradé qui part de la teinte, avatar en dégradé, nom de l'expéditeur
   et bulle à la teinte du fil. Rien n'est écrit en dur : tout se calcule depuis --c, donc une Abteilung
   de plus apporte sa couleur sans une ligne de CSS. */
.maapp .mx-team .mx-trow.mx-team-unread::before{width:var(--sp-1);top:0;bottom:0;border-radius:0}
/* les disques d'avatar : un dégradé, plus un aplat — et une lueur de leur propre couleur */
/* les pastilles de compte : dégradé, comme les boutons */
.maapp .mx-team .mx-ub{background:var(--mx-team-zahl);box-shadow:0 6px 14px -8px var(--mx-team-zahl)}
.maapp .mx-team .mx-ub.mx-team-dringend{background:var(--st-gefahr);box-shadow:0 6px 14px -8px var(--st-gefahr)}
/* les pilules Chats | Für dich : la pilule active au dégradé de Team, le rail en verre teinté */
.maapp .mx-team .mx-tseg{background:color-mix(in srgb,var(--mx-gold) 6%,var(--linie-weich))}
.maapp .mx-team .mx-tseg button[aria-pressed="true"]{background:var(--mx-grad-team-aktion);color:var(--mx-auf-nacht);box-shadow:0 8px 18px -10px var(--mx-team-aktion-b)}
.maapp .mx-team .mx-tseg button[aria-pressed="true"] i{background:color-mix(in srgb,var(--mx-auf-nacht) 24%,transparent);color:var(--mx-auf-nacht)}
/* titres de section : un trait dégradé devant le mot */
.maapp .mx-team .mx-sec-h h3::before{content:"";display:inline-block;width:var(--sp-4);height:calc(var(--sp-1)/2);margin-right:var(--sp-2);vertical-align:middle;border-radius:var(--sp-1);background:color-mix(in srgb,var(--mx-gold) 70%,transparent)}
/* LE FIL — la teinte du fil (--c, posée sur la racine) traverse tout : l'autre bulle porte son filet et
   son dégradé, le nom de l'expéditeur sa couleur, la saisie son halo quand on écrit. */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-who{color:color-mix(in srgb,var(--c,var(--mx-gold)) 70%,var(--tinte))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-comp:focus-within{box-shadow:0 14px 30px -18px color-mix(in srgb,var(--c,var(--mx-gold)) 70%,transparent),0 0 0 2px var(--c,var(--mx-gold))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-sendb{background:var(--c,var(--mx-team-aktion-a));box-shadow:0 10px 20px -10px var(--c,var(--mx-team-aktion-b))}
/* le séparateur de jour : une pastille dorée en dégradé, comme la capture de Proprietaire */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-tag-trenner{background:color-mix(in srgb,var(--mx-gold) 16%,var(--flaeche));box-shadow:0 6px 16px -10px var(--mx-gold-tief)}
/* le fond du fil : un lavis de la teinte du fil, pas un blanc nu */
/* ---------- ⑦ LE DÉGRADÉ ULTRA PREMIUM, TRANSLUCIDE ET FROID (Proprietaire, 09.11 : « utilise le gradient
   dégradé… bien translucide… pas de couleur rouge, c'est à côté du vert c'est très brutal… il doit y
   avoir du bleu turquoise, vert usw… crée un dégradé ultra premium et translucide »).
   Un dégradé d'UNE teinte vers le transparent reste plat. Ici chaque fil porte DEUX teintes voisines de
   la roue froide (fadenFarbe.js : --c et --c2) et le voile VOYAGE de l'une à l'autre avant de s'éteindre
   — du verre teinté, pas un aplat. Et il est PRESQUE TRANSPARENT (Proprietaire, 09.11, quatre fois de suite,
   le dernier mot chiffré : « ici le dégradé doit être à 95% transparent ») : 5 % de teinte au repos, 7 % sous
   le pointeur, pas plus ; on doit sentir la couleur sans jamais la voir peser. --c2 a une valeur de repli calculée ici, de sorte qu'un fil qui n'en
   pose qu'une (un fil ouvert : --c seul) a quand même son voyage, vers le turquoise de la maison. */
.maapp .mx-team,.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra){--c2:color-mix(in srgb,var(--c,var(--mx-gold)) 55%,var(--mx-team-aktion-a))}
.maapp .mx-team :is(.mx-trow,.mx-rows .mx-row){position:relative;background:var(--mx-mix-team-zeile)}
.maapp .mx-team .mx-trow.mx-team-unread{background:color-mix(in srgb,var(--c,var(--mx-gold)) 5%,transparent)}
.maapp .mx-team :is(.mx-trow,.mx-rows .mx-row):hover{background:color-mix(in srgb,var(--c,var(--mx-gold)) 7%,transparent)}
.maapp .mx-team :is(.mx-trow,.mx-rows .mx-row)::before{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(var(--sp-1)*.75);background:var(--c,var(--mx-gold))}
.maapp .mx-team .mx-cav,.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h .mx-cav{background:var(--c,var(--mx-gold))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{background-color:var(--mx-mix-team-kopf)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{background-image:none;background-color:var(--mx-mix-team-faden)}
@media (max-width:63.9375em){
  .maapp .mx-team :is(.mx-trow,.mx-rows .mx-row){position:relative;background:var(--mx-mix-team-zeile)}
.maapp .mx-team .mx-trow.mx-team-unread{background:color-mix(in srgb,var(--c,var(--mx-gold)) 5%,transparent)}
  }
/* le lavis de la page en plein écran : la même famille froide, encore plus voilée */
html[data-ma-team-voll] .maapp:has(.mx-team-dk){background:var(--mx-mix-team-voll)}
/* ---------- ⑥ LE TÉLÉPHONE AUSSI (Proprietaire, 09.11 : « fais de même pour le Team MA mobile », puis
   « multicolore j'ai dit »). Au bureau la liste montrait les Abteilungen, donc ses couleurs ; au
   téléphone le haut de la liste n'est que des Baustellen, et elles partageaient un seul or : une bande
   monochrome. fadenFarbe.js donne maintenant à chaque fil sa teinte stable — ici on la rend VISIBLE à la
   taille d'un pouce : voile un peu plus franc qu'au bureau (l'écran est petit, la couleur doit se lire
   d'un coup d'œil), filet de couleur plus large, disque plus grand, filets entre les lignes, et un
   enfoncement coloré sous le doigt. Tout reste un VOILE : la surface se voit dessous. */
@media (max-width:63.9375em){
    .maapp .mx-team :is(.mx-trow,.mx-rows .mx-row)::before{width:calc(var(--sp-1)*.75);top:0;bottom:0;border-radius:0}
  .maapp .mx-team .mx-tl-body>.mx-trow+.mx-trow{box-shadow:inset 0 calc(var(--sp-1)/4) 0 color-mix(in srgb,var(--tinte) 7%,transparent)}
  .maapp .mx-team .mx-trow .mx-cav{width:calc(var(--sp-7) + var(--sp-2));height:calc(var(--sp-7) + var(--sp-2))}
  .maapp .mx-team .mx-trow .mx-l1 b{font-size:var(--mx-fs-lg)}
  /* le fil au téléphone : le même voile de teinte, l'en-tête clair, la bulle à la largeur du pouce */
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs .mx-bm{max-width:min(68ch,94%)}
  .maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{padding-block:var(--sp-2)}
}
/* ---------- ⑤ L'EN-TÊTE DU FIL, ET DES DÉGRADÉS TRANSPARENTS (Proprietaire, 09.11, deux mots de suite :
   « l'entête de Disposition ne me plaît pas », puis « le dégradé doit être plus ou moins transparent »).
   L'en-tête était une dalle presque noire barrant tout le volet : lourde, et la sortie « Zurück » y
   disparaissait, sombre sur sombre. Sa propre capture montre l'inverse — un en-tête CLAIR, un disque de
   couleur, le titre en encre, le sous-titre en gris.
   Et la règle qui vaut pour TOUT ce lot : un dégradé ne peint plus une couleur pleine, il VOILE. Chaque
   dégradé part de la teinte du fil mêlée à « transparent » et s'efface sur la surface — la couleur passe
   par-dessus, elle ne remplace rien. D'où background-color (la surface) + background-image (le voile). */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h{background-color:var(--mx-mix-team-kopf);color:var(--tinte);border-radius:0;box-shadow:inset 0 calc(-1*var(--sp-1)/4) 0 color-mix(in srgb,var(--tinte) 9%,transparent);padding-block:clamp(var(--sp-2),.9vw,var(--sp-3))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h b{color:var(--tinte)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h small{color:var(--tx-muted)}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h .mx-ib0{color:color-mix(in srgb,var(--c,var(--mx-gold)) 55%,var(--tinte))}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-ch-h .mx-cav{box-shadow:0 12px 24px -12px var(--c,var(--mx-gold))}
/* la sortie du plein écran redevient lisible : la pastille d'or du reste de l'écran, plus le verre sur nuit */
.maapp .mx-ch-h>.mx-team-voll{color:var(--mx-gold-tief);background:color-mix(in srgb,var(--mx-gold) 16%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-gold) 34%,transparent)}
.maapp .mx-ch-h>.mx-team-voll:hover{background:color-mix(in srgb,var(--mx-gold) 26%,transparent)}
/* même dans l'état « on est en plein écran » : une pastille claire, pas une dalle noire sur un en-tête clair */
.maapp .mx-ch-h>.mx-team-voll[aria-pressed="true"]{color:var(--mx-gold-tief);background:color-mix(in srgb,var(--mx-gold) 30%,transparent);box-shadow:inset 0 0 0 calc(var(--sp-1)/4) color-mix(in srgb,var(--mx-gold-tief) 55%,transparent)}
/* les voiles du reste du fil : la surface dessous, la couleur par-dessus */
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-bm:not(.me) .mx-bb{}
.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)>.mx-msgs{background-color:var(--mx-mix-team-faden)}
[data-theme="dark"] /* ---------- le rendu « WhatsApp » : lien court, carte en pastille, pli des longs messages ---------- */
.maapp .mx-team-link{color:var(--mx-gold-tief);font-weight:600;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px;overflow-wrap:break-word}
.maapp .mx-team-link[data-karte]{display:inline-flex;align-items:center;gap:5px;padding:1px 10px 1px 8px;border-radius:999px;text-decoration:none;color:var(--mx-nacht);background:color-mix(in srgb,var(--mx-gold) 36%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mx-gold-tief) 34%,transparent)}
.maapp .mx-team-link[data-karte]::before{content:"➤";font-size:.78em;line-height:1}
.maapp .mx-bm.me .mx-team-link{color:var(--mx-auf-nacht)}
.maapp .mx-bm.me .mx-team-link[data-karte]{color:var(--mx-nacht)}
.maapp .mx-team-mehr{display:block;margin-top:6px;padding:0;font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.04em;text-transform:uppercase;color:var(--mx-gold-tief);background:none;text-align:left}
.maapp .mx-bm.me .mx-team-mehr{color:color-mix(in srgb,var(--mx-auf-nacht) 86%,transparent)}
[data-theme="dark"] .maapp .mx-team-link{color:var(--mx-gold)}
[data-theme="dark"] .maapp .mx-bm.me .mx-team-link,[data-theme="dark"] .maapp .mx-bm.me .mx-team-mehr{color:var(--mx-gold-tief)}
/* ---------- ⑧ « NEU IN TEAM » (Heute) — tâche (a) de A : le même rendu que dans un fil de Team, un
   aperçu COURT, et plusieurs messages du même expéditeur sur UNE ligne.
   Avant : le texte brut tombait en pavé dans la carte — un plan de semaine de la Dispo y prenait dix
   lignes et poussait tout le reste de Heute vers le bas. Maintenant : première ligne en titre sur une
   seule ligne (ellipse), deux lignes de corps au plus (line-clamp), puis « Im Team lesen › ». Le
   groupage est dans neuInTeamVorschau.js ; ici, seulement le dessin. Bureau et téléphone : la carte a
   la même forme, le téléphone donne juste un peu plus d'air sous le doigt. ---------- */
.maapp [data-anker="heute.neu-in-team"] .mx-msg p{margin:0;line-height:1.45}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-titel{display:block;color:var(--tinte);font-weight:var(--mx-fw-stark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-rest{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;color:var(--tx-muted)}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-zahl{display:inline-block;margin-top:calc(var(--sp-1)/2);padding:0 var(--sp-2);border-radius:999px;background:color-mix(in srgb,var(--mx-gold) 16%,var(--flaeche));color:var(--mx-gold-tief);font-size:var(--mx-fs-xs);font-weight:var(--mx-fw-stark);letter-spacing:.02em}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-lesen{position:relative;display:inline-flex;align-items:center;margin-top:calc(var(--sp-1)/2);padding:0;border:0;background:transparent;color:var(--mx-gold-tief);font-size:var(--mx-fs-sm);font-weight:var(--mx-fw-stark);letter-spacing:.01em;cursor:pointer}
.maapp [data-anker="heute.neu-in-team"] .mx-neu-lesen:hover{text-decoration:underline}
/* la cible du pouce fait --mx-ziel sans gonfler la ligne : une zone transparente hors du flux (même geste que .mx-zu-i) */
.maapp [data-anker="heute.neu-in-team"] .mx-neu-lesen::after{content:"";position:absolute;left:0;top:50%;transform:translateY(-50%);width:100%;min-width:var(--mx-ziel);height:var(--mx-ziel)}
.maapp [data-anker="heute.neu-in-team"] .mx-msg .mx-team-link{font-weight:var(--mx-fw-stark)}
@media (max-width:63.9375em){.maapp [data-anker="heute.neu-in-team"]>.mx-msgs>.mx-msg{padding-block:var(--sp-3)}}
`;

// Le papier du Leistungsnachweis et l'aperçu PDF (valeurs fixes, comme tout document imprimé).
export const MA_APP_DRUCK_CSS = `
/* Druckdokumente (Leistungsnachweis-Papier, PDF-Vorschau) : behalten feste Werte, wie alle gedruckten Dokumente der Maison */
.maapp .mx-dk-paper{position:relative;background:var(--flaeche);border-radius:14px;padding:14px 14px 12px;box-shadow:inset 0 0 0 1px var(--linie),0 1px 0 var(--linie-weich);max-height:230px;overflow:hidden;color:var(--tinte)}
.maapp .mx-dk-paper:not(.mx-full)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:70px;background:var(--voile-fin)}
.maapp .mx-dk-paper.full{max-height:none}
.maapp .mx-dk-ph{display:flex;justify-content:space-between;gap:8px;align-items:baseline;border-bottom:2px solid var(--tinte);padding-bottom:6px;margin-bottom:8px}
.maapp .mx-dk-ph b{font-size:var(--fs-sm);letter-spacing:.06em}
.maapp .mx-dk-ph span{font-size:var(--fs-xxs);color:var(--tx-muted)}
.maapp .mx-dk-paper dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:0 0 8px;font-size:var(--fs-sm)}
.maapp .mx-dk-paper dt{color:var(--tx-muted)}
.maapp .mx-dk-paper dd{margin:0;font-weight:var(--fw-text)}
.maapp .mx-dk-paper table{border-collapse:collapse;width:100%;font-size:var(--fs-xs);font-variant-numeric:tabular-nums}
.maapp .mx-dk-paper th{border:1px solid var(--mx-linie-stark);padding:4px 5px;text-align:left;white-space:nowrap}
.maapp .mx-dk-paper td{border:1px solid var(--mx-linie-stark);padding:4px 5px;text-align:left;white-space:nowrap}
.maapp .mx-dk-paper th{background:var(--linie-weich);font-weight:var(--fw-text)}
.maapp .mx-dk-n{font-size:var(--fs-xs);color:var(--tx-muted);margin:6px 0}
.maapp .mx-dk-paper h5{margin:10px 0 4px;font-size:var(--fs-sm)}
.maapp .mx-dk-pk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px;font-size:var(--fs-sm)}
.maapp .mx-dk-pk li{display:flex;gap:8px}
.maapp .mx-dk-pk i{font-style:normal;color:var(--tx-muted)}
.maapp .mx-dk-pk li.on i{color:var(--st-ok)}
.maapp .mx-dk-pk small{display:block;font-size:var(--fs-xxs);color:var(--tx-muted)}
.maapp .mx-dk-z{border:1px dashed var(--mx-linie-stark);border-radius:10px;padding:7px 8px;display:flex;flex-direction:column;gap:3px;min-height:86px}
.maapp .mx-dk-z small{font-size:var(--fs-xxs);color:var(--tx-muted);line-height:1.3}
.maapp .mx-dk-z img{height:34px;width:auto;max-width:100%;object-fit:contain;object-position:left}
.maapp .mx-dk-z span{font-size:var(--fs-xxs);color:var(--tinte);margin-top:auto}
.maapp .mx-dk-z.ok{border-style:solid;border-color:var(--st-ok-fl);background:var(--st-ok-fl)}
.maapp .mx-dk-z.me{border-color:var(--akzent);background:var(--akzent-weich)}
.maapp .mx-dk-paper th{padding:3px 4px;font-size:var(--fs-xxs)}
.maapp .mx-dk-paper td{padding:3px 4px;font-size:var(--fs-xxs)}
.maapp .mx-pf{padding:0;font-family:"Helvetica Neue",Arial,system-ui,sans-serif}
.maapp .mx-pf>*{margin-left:12px;margin-right:12px}
.maapp .mx-pf-h{display:flex;justify-content:space-between;gap:10px;margin:0;padding:10px 12px;background:var(--mx-nacht);color:var(--mx-auf-nacht);border-radius:14px 14px 0 0}
.maapp .mx-pf-h b{display:block;font-size:var(--fs-xs);letter-spacing:.08em}
.maapp .mx-pf-h small{display:block;font-size:var(--fs-3xs);color:var(--nacht-dunst);margin-top:1px}
.maapp .mx-pf-h .mx-r{text-align:right}
.maapp .mx-pf-h .mx-r b{letter-spacing:.02em;font-size:var(--fs-xs)}
.maapp .mx-pf-f{display:flex;justify-content:space-between;gap:10px;font-size:var(--fs-3xs);color:var(--tx-muted);border-top:1px solid var(--mx-linie-stark);padding:6px 0 10px;margin-top:10px}
.maapp .mx-pf-kv{display:grid;grid-template-columns:minmax(90px,auto) 1fr;gap:1px 10px;margin:8px 12px;font-size:var(--fs-xs)}
.maapp .mx-pf-kv dt{color:var(--tx-muted)}
.maapp .mx-pf-kv dd{margin:0;font-weight:var(--fw-text);min-height:14px;border-bottom:1px dotted var(--mx-linie-stark)}
.maapp .mx-pf h6{margin:12px 12px 4px;font-size:var(--fs-xxs);letter-spacing:.04em;font-weight:var(--fw-stark)}
.maapp .mx-pf h6 small{font-weight:500;color:var(--tx-muted);letter-spacing:0;margin-left:4px}
.maapp .mx-pf h6.sub{margin-top:2px;color:var(--tx-muted);font-weight:var(--fw-text)}
.maapp .mx-pf-tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.maapp .mx-pf-t{border-collapse:collapse;width:100%;font-size:var(--fs-3xs);font-variant-numeric:tabular-nums;margin:6px 0}
.maapp .mx-pf-t caption{text-align:left;font-weight:var(--fw-stark);font-size:var(--fs-xxs);padding:2px 0 4px;letter-spacing:.03em}
.maapp .mx-pf-t th{border:1px solid var(--mx-linie-stark);padding:3px 4px;text-align:left;vertical-align:top}
.maapp .mx-pf-t td{border:1px solid var(--mx-linie-stark);padding:3px 4px;text-align:left;vertical-align:top}
.maapp .mx-pf-t th{background:var(--linie-weich);font-weight:var(--fw-text);line-height:1.2}
.maapp .mx-pf-t.v1{min-width:880px}
.maapp .mx-pf-t.v3{min-width:880px}
.maapp .mx-pf-t td img{height:20px;width:auto;display:block}
.maapp .mx-pf-t tr.leer td{height:14px;background:var(--mx-hover)}
.maapp .mx-pf-t.cl td:first-child{width:44px;color:var(--tx-muted)}
.maapp .mx-pf-t.cl td:last-child{width:28px;text-align:center}
.maapp .mx-pf-t.ent td{color:var(--tx-muted);font-style:italic}
.maapp .mx-pf-n{font-size:var(--fs-3xs);color:var(--tx-muted);margin:5px 12px;line-height:1.45}
.maapp .mx-pf-sig{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:12px 12px 4px}
.maapp .mx-pf-sig>div{display:flex;flex-direction:column;gap:3px}
.maapp .mx-pf-sig small{font-size:var(--fs-3xs);color:var(--tx-muted);line-height:1.3;min-height:24px}
.maapp .mx-pf-sl{min-height:42px;border-bottom:1.2px solid var(--tinte);display:flex;flex-direction:column;justify-content:flex-end}
.maapp .mx-pf-sl img{height:30px;width:auto;max-width:100%;object-fit:contain;object-position:left}
.maapp .mx-pf-sl span{font-size:var(--fs-3xs);color:var(--tx-muted)}
.maapp .mx-pf-sl .mx-pz{font-size:var(--fs-3xs);color:var(--mx-blass);font-style:italic}
.maapp .mx-pf-sl .mx-bl{font-size:var(--fs-xxs);letter-spacing:.04em}
.maapp .mx-pf-sig .mx-me .mx-pf-sl{background:var(--akzent-weich);border-color:var(--akzent)}
.maapp .mx-pf-io{display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-xs);margin:2px 12px}
.maapp .mx-pf-io span{color:var(--tx-muted)}
.maapp .mx-pf-io span.g{color:var(--st-ok);font-weight:var(--fw-text)}
.maapp .mx-pf-bm{font-size:var(--fs-xs);margin:2px 12px;min-height:16px;border-bottom:1px dotted var(--mx-linie-stark);padding-bottom:2px}
.maapp .mx-pf-bm small{color:var(--tx-muted)}
.maapp .mx-dk-paper.pf{max-height:300px}
.maapp .mx-dk-paper.pf.full{max-height:none}
.maapp .mx-pf .mx-pf-kv{margin:8px 12px}
.maapp .mx-pf .mx-pf-t th{white-space:normal;font-size:var(--fs-3xs)}
.maapp .mx-pf .mx-pf-t td{white-space:normal;font-size:var(--fs-3xs)}
.maapp .mx-pf .mx-pf-t.v1 td{white-space:nowrap}
.maapp .mx-pf .mx-pf-t.v3 td{white-space:nowrap}
.maapp .mx-pf .mx-pf-t.v1 th{white-space:nowrap}
.maapp .mx-pf .mx-pf-t.v3 th{white-space:nowrap}
.maapp .mx-pf>table.pf-t{width:calc(100% - 24px);margin:6px 12px}
.maapp .mx-pf-hero{display:flex;align-items:center;gap:14px;padding:16px}
.maapp .mx-pf-hi{display:flex;flex-direction:column;gap:3px;min-width:0}
.maapp .mx-pf-hi b{font-size:var(--fs-xl)}
.maapp .mx-pf-hi small{color:var(--tx-muted);font-size:var(--fs-sm)}
.maapp .mx-pf-ac{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}
.maapp .mx-pf-ac label{cursor:pointer}
.maapp .mx-pf-foot{display:flex;flex-direction:column;gap:10px;align-items:center;padding:12px 16px 16px;font-size:var(--fs-md);color:var(--tx-muted)}
.maapp .mx-pf-foto{display:flex;align-items:center;gap:14px}
.maapp .mx-pf-soc{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.maapp .mx-pf-fr{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end}
.maapp .mx-pf-fr>*{min-width:0}
.maapp .mx-pf-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:var(--fs-md)}
.maapp .mx-pf-add{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:12px;background:var(--linie-weich)}
.maapp .mx-pf-u .mx-tx small+small{margin-top:2px}
.maapp .mx-pf-fg{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-pf-fgh{display:flex;justify-content:space-between;gap:8px;align-items:center}
.maapp .mx-pf-fg small{color:var(--tx-muted);font-size:var(--fs-sm)}
.maapp .mx-pf-soc .mx-btn{min-width:0;padding:0 6px;font-size:var(--fs-md)}
`; import { C } from "./tokens.js";
