// Theme (couleurs) + CSS de l'app — extrait tel quel de la v15_1.
// ANKER-APP-MITARBEITER

// Palette « Atelier » : ivoire chaud + or profond + neutres tièdes + statuts raffinés.
// (Recolore toute l'app d'un coup — toutes les règles CSS passent par cet objet.)
export const C={
  shell:"#0C1826", shell2:"#13233A", shell3:"#1B324E",
  ink:"#1A2738", ink2:"#28384B", body:"#45505F",
  prim:"#B0893C", primSoft:"#D4BC85", primPale:"#F4EBD6", primDeep:"#8F7434",
  sky:"#E4D3A6", skyPale:"#F7F1E3",
  paper:"#FAF8F4", card:"#FFFFFF", line:"#EAE5DB", lineSoft:"#F1ECE2",
  slate:"#5F656F", slate2:"#9AA0A8", muted:"#5F656F", /* 04.09 : 4,05:1 sur crème (R01 Lohn-Monat, sonde a9) -> ≥5:1 */
  // 05.09 : #3E7A4C rendait 4,36:1 sur le beige de la maison (#F1ECE2, pastille
  // « BEREIT ») et 4,50:1 tout juste sur greenSoft — mesuré par a9-r01 à P5.
  // Un ton plus sombre, même vert : ≥ 4,9:1 sur les deux fonds.
  green:"#376E44", greenSoft:"#EAF2EB", red:"#A2332F", redSoft:"#F7E9E7",
  amber:"#8A5119", /* 04.09.2026 (04 h 30), K-1902 : #B06A22 lisait 3,74:1 sur amberSoft — relevee a 5,64:1, meme teinte */ amberSoft:"#F8EFE3", blue:"#3C6598", lilac:"#5B3E7A", lilacSoft:"#F0EBF7"
};

// UNE SEULE PILE DE POLICES pour toute l'app et pour les documents qu'elle
// génère (08.08.2026). Les écrans héritent de var(--jf) — défini dans
// index.html ; les fenêtres d'impression et les PDF n'héritent de rien, on
// leur passe donc la même pile en clair, par cette constante.
export const FONT_STACK = "'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
export const FONT_MONO = "ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace";

// L'ÉCHELLE TYPOGRAPHIQUE (08.08.2026). L'app portait 34 tailles éparses —
// 12, 12.5, 13, 13.5, 11, 11.5, 10, 10.5 … — posées au coup par coup : deux
// blocs voisins ne s'alignaient jamais tout à fait. Onze paliers désormais,
// serrés là où vit le texte (9–13 px) et plus larges pour les titres. Le
// corps de texte n'a bougé que d'un demi-pixel : on range, on ne redessine
// pas. Les documents IMPRIMÉS gardent leurs valeurs en dur — ce sont des
// pages autonomes, avec leurs propres contraintes de mise en page.
export const FS_SKALA = {
  "--fs-3xs": 9, "--fs-xxs": 10, "--fs-xs": 11, "--fs-sm": 12, "--fs-md": 13,
  "--fs-lg": 15, "--fs-xl": 17, "--fs-2xl": 19, "--fs-3xl": 22,
  "--fs-4xl": 26, "--fs-5xl": 30,
};

export const css=`
:root{--r:14px;--r2:18px;--sh:0 1px 2px rgba(16,19,25,.05),0 4px 16px rgba(16,19,25,.06);--sh2:0 8px 30px rgba(16,19,25,.12);
 --jf:${FONT_STACK};--jf-mono:${FONT_MONO};
 ${Object.entries(FS_SKALA).map(([n, v]) => `${n}:${v}px`).join(";")}}
*{box-sizing:border-box}body{margin:0}button{cursor:pointer;font-family:inherit}a{font-family:inherit;text-decoration:none}
.app-bg{min-height:100vh;background:${C.paper};font-family:var(--jf);color:${C.ink};
 background-image:radial-gradient(1100px 480px at 85% -8%,rgba(194,154,75,.06),transparent 60%),radial-gradient(900px 420px at -8% 2%,rgba(47,115,119,.05),transparent 55%)}
/* Écran de chargement — premium (Wortlaut 18.07), cohérent avec #boot0. */
.boot{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;font-family:var(--jf);
  background:radial-gradient(1100px 560px at 50% -12%,#17253C 0%,#0C1826 56%,#070E17 100%)}
.boot-c{display:flex;flex-direction:column;align-items:center;gap:18px;animation:bootin .6s ease}
.boot-logo{height:60px;width:auto;background:#fff;padding:14px 22px;border-radius:20px;
  box-shadow:0 22px 52px -18px rgba(0,0,0,.6),inset 0 0 0 1px rgba(194,154,75,.32);
  animation:bootfloat 2.8s ease-in-out infinite}
.boot-mark{display:flex;flex-direction:column;align-items:center;gap:4px}
.boot-mark b{color:#EFE6CE;font-weight:900;font-size:var(--fs-3xl);letter-spacing:8px}
.boot-mark i{color:${C.prim};font-style:normal;font-weight:800;font-size:var(--fs-xs);letter-spacing:9px}
.boot-bar{width:158px;height:3px;border-radius:3px;background:rgba(194,154,75,.16);overflow:hidden}
.boot-bar span{display:block;height:100%;width:42%;border-radius:3px;
  background:linear-gradient(90deg,transparent,${C.prim},#EAD9AE,transparent);animation:bootslide 1.25s ease-in-out infinite}
.boot-sub{font-size:var(--fs-sm);letter-spacing:2.5px;color:#6E7C8E;text-transform:uppercase}
@keyframes bootin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes bootfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes bootslide{0%{transform:translateX(-170%)}100%{transform:translateX(430%)}}
@keyframes pulse{to{transform:scale(1.5);opacity:.5}}
::-webkit-scrollbar{height:10px;width:10px}::-webkit-scrollbar-thumb{background:#C9D1DA;border-radius:6px}
input,select,textarea{font-family:inherit}
:focus-visible{outline:2px solid ${C.prim};outline-offset:1px;border-radius:6px}

/* ---------- Buttons ---------- */
.btn-dark{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(180deg,${C.shell3},${C.shell});color:#fff;border:none;padding:11px 16px;border-radius:12px;font-weight:800;font-size:var(--fs-md);box-shadow:var(--sh);transition:transform .13s,box-shadow .13s}
.btn-dark:hover{transform:translateY(-1px);box-shadow:var(--sh2)}
.btn-ghost{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1.5px solid ${C.line};color:${C.ink};padding:10px 15px;border-radius:12px;font-weight:700;font-size:var(--fs-md);transition:border-color .13s,transform .13s}
.btn-ghost:hover{border-color:${C.slate2};transform:translateY(-1px)}
/* 01.10.2026 · WORTLAUT 318, « corrige » — LA LARGEUR D UN BOUTON SUIT SON
   LIBELLE, ET NE SE PREND PLUS D OFFICE.
   Cette regle portait width:100%. Elle avait ete dessinee pour le bouton
   UNIQUE d un formulaire, ou la pleine largeur est juste ; mais elle est la
   classe du geste principal de toute la maison, et partout ou ce geste vit
   PARMI d autres, elle ecrasait ses voisins.
   LE COMPTE, parce qu une opinion ne corrige rien : deux cent soixante-quatorze
   emplois dans soixante fichiers, et TRENTE-TROIS endroits qui avaient deja du
   defaire ce width a la main — seize regles dans cette feuille et dix-sept
   styles poses en ligne dans les composants. Mesure a l ecran le meme jour :
   1 090 px pour un mot de 81 dans la file du Kompass, 648 px pour un mot de 48
   dans le lecteur de rapport, et le plus gros controle d un panneau etait celui
   qu on ne peut pas presser.
   CE QUE LE CHANGEMENT NE PEUT PAS CASSER : un bouton ne devient jamais
   introuvable ni illisible, il devient AUSSI LARGE QUE SON MOT. La seule chose
   qui comptait vraiment, la pleine largeur au pouce, est deja dite par les
   conteneurs qui la veulent (.aktionen-unten, .kp-akt, .blr-neu-akt, .lnp-akt
   et les autres), et ces regles-la n ont pas bouge.
   QUI VEUT LA PLEINE LARGEUR LA DEMANDE : .btn-prim-breit, ci-dessous. */
.btn-prim{background:linear-gradient(180deg,${C.primSoft},${C.prim});color:#221A08;border:none;padding:13px;border-radius:12px;font-weight:900;font-size:var(--fs-lg);box-shadow:0 6px 18px rgba(194,154,75,.35),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .13s}
/* Le geste qui prend toute la place, dit en toutes lettres. */
.btn-prim-breit{width:100%}
.btn-prim:hover{transform:translateY(-1px)}.btn-prim:disabled{opacity:.45;transform:none;box-shadow:none}
.sm{padding:9px 13px;font-size:var(--fs-sm)}
.linkbtn{background:none;border:none;color:${C.prim};font-weight:800;font-size:var(--fs-sm);padding:0}
.linkbtn.mt{margin-top:10px}
/* 05.09 : ✎ / 🗑 dans l'en-tête d'une fiche (Dokumente & Scheine) mesuraient
   15 × 51 px au pouce (a9-r07, loi L2 : 44 px). La cible grandit, la ligne non. */
.kf-item-h .linkbtn{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;margin:-10px 0;padding:0 4px}
.iconbtn{background:${C.shell3};border:none;color:#B9C2CC;width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center}
.mini{background:${C.shell3};border:none;color:#C6CDD6;width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:var(--fs-lg)}
.mini.danger{color:#E3A0A0}.mini:hover{background:#2A3140}

/* ---------- Forms ---------- */
.inp{border:1.5px solid ${C.line};border-radius:11px;padding:11px 12px;font-size:var(--fs-lg);background:#fff;color:${C.ink};width:100%;transition:border-color .13s}
.inp:focus{outline:none;border-color:${C.prim};box-shadow:0 0 0 3px rgba(47,115,119,.12)}
.inp.cell{padding:7px 9px;font-size:var(--fs-md);border-radius:8px}.inp.pin{width:76px}
.inp.search{max-width:280px}
/* 04.09.2026 (15 h), audit des champs — LES FAMILLES (R1, R3, R4, R8) : une regle pour des dizaines de champs */
.inp[type=number],.inp.num{text-align:right;font-variant-numeric:tabular-nums}
.inp.sm{padding:9px 13px;font-size:var(--fs-md)} /* R3 : .sm etait ecrase par .inp — 18 champs mentaient */
.inp.mini{height:auto;padding:7px 9px;font-size:var(--fs-md);border-radius:9px;width:9ch} /* R4 : plus le .mini du bouton-icone */
.inp.w-menge{width:calc(6ch + 24px)}.inp.w-zeit{width:calc(8ch + 24px)}.inp.w-betrag{width:calc(10ch + 24px)}.inp.w-kurz{width:20ch}.inp.w-text{width:100%;min-width:24ch} /* R8 : largeurs nommees en ch — + le padding de .inp (border-box), sinon « 100 » ne tient pas (Wilfrid 17 h 10, Bewertungsregeln) */
@media(max-width:390px){.inp[class*="w-"]{max-width:100%}}
.lbl{font-size:var(--fs-xxs);font-weight:900;color:var(--tx-muted);letter-spacing:.5px;text-transform:uppercase;margin:8px 0 5px;display:block}
.hint{font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.55;background:${C.lineSoft};padding:10px 12px;border-radius:10px;margin-top:8px}
.errbox{background:${C.redSoft};color:${C.red};border:1px solid #F0C9C9;padding:10px;border-radius:10px;font-size:var(--fs-md);margin-top:8px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rowbtns{display:flex;gap:10px;flex-wrap:wrap}
textarea.inp{resize:vertical;font-size:var(--fs-sm);line-height:1.55;font-family:inherit} /* R2 : toute textarea de la maison */
textarea.inp:not(.chat-ta):not(.chat-ta-ed){min-height:96px} /* R2 : trois lignes au moins pour un motif, une question, un message */

/* ---------- Toasts ---------- */
.toasts{position:fixed;bottom:18px;right:18px;display:flex;flex-direction:column;gap:8px;z-index:100}
.toast{background:${C.shell};color:#fff;padding:11px 16px;border-radius:12px;font-size:var(--fs-md);font-weight:700;box-shadow:var(--sh2);animation:tin .18s ease}
.toast.warn{background:${C.amber}}.toast.err{background:${C.red}}
@keyframes tin{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}

/* ---------- Login ---------- */
.login{min-height:100vh;display:grid;grid-template-columns:1.1fr 1fr}
.lg-brand{background:${C.shell};position:relative;overflow:hidden;display:flex;align-items:center;padding:48px}
.lg-deco{position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(220,187,122,.05) 0 2px,transparent 2px 30px)}
.lg-brand-in{position:relative;max-width:520px}
.lg-logo{display:flex;gap:14px;align-items:center;margin-bottom:26px}
.lg-rail{width:5px;height:46px;border-radius:3px;background:linear-gradient(${C.prim},${C.prim});display:block}
.lg-rail.sm{height:36px;width:4px}
.lg-kick{color:${C.primSoft};font-size:var(--fs-md);letter-spacing:3px;font-weight:900}
.lg-kick2{color:#8894A2;font-size:var(--fs-xxs);letter-spacing:2px;font-weight:700;margin-top:2px}
.lg-brand h1{color:#fff;font-size:56px;line-height:.96;margin:0 0 16px;font-weight:900;letter-spacing:-1.8px}
.lg-brand p{color:#B9C2CC;font-size:var(--fs-lg);line-height:1.6;margin:0 0 16px}
.mode-badge{display:inline-block;font-size:var(--fs-xs);font-weight:800;padding:6px 12px;border-radius:20px}
.mode-badge.team{background:rgba(47,107,51,.28);color:#A5DBAA;border:1px solid rgba(47,107,51,.5)}
.mode-badge.lokal{background:rgba(255,255,255,.09);color:#B9C2CC;border:1px solid rgba(255,255,255,.14)}
.lg-kpis{display:flex;gap:22px;margin-top:26px}
.lg-kpis div{display:flex;flex-direction:column}
.lg-kpis b{color:#fff;font-size:var(--fs-3xl);font-weight:900}
.lg-kpis span{color:#8894A2;font-size:var(--fs-xxs);text-transform:uppercase;letter-spacing:.5px;font-weight:800;margin-top:2px}
.lg-form{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:36px 22px;background:${C.paper}}
.lg-card{background:#fff;border:1px solid ${C.line};border-radius:22px;box-shadow:var(--sh2);padding:26px;width:100%;max-width:420px}
.seg{display:flex;flex-wrap:wrap;gap:2px;background:${C.lineSoft};border-radius:12px;padding:4px;margin-bottom:16px}
.seg button{flex:1 1 auto;min-width:max-content;min-height:44px;border:none;background:transparent;padding:11px 10px;border-radius:9px;font-weight:800;font-size:var(--fs-md);color:var(--tx-muted);white-space:nowrap}
.seg button.on{background:${C.shell};color:#fff;box-shadow:var(--sh)}
.lg-div{height:1px;background:${C.line};margin:18px 0 14px}
.lg-src{display:flex;gap:10px}
.lg-foot{margin-top:18px;color:${C.slate2};font-size:var(--fs-xs)}

/* ---------- Dispo Shell ---------- */
.shell{display:grid;grid-template-columns:236px 1fr;min-height:100vh}
/* Capture du 11.09.2026 : "le menu doit rester accessible meme en defilant".
   La coquille est deja pensee pour ca -- position:sticky + height:100vh ici,
   .side-nav plus bas garde son propre defilement interne (flex:1;
   min-height:0;overflow-y:auto) quand la liste depasse la fenetre, et
   .shell reserve la colonne (grid-template-columns:236px 1fr) : le contenu
   ne peut pas passer dessous puisque sticky ne sort jamais du flux normal,
   contrairement a fixed. Ce qui manquait reellement : un z-index explicite
   -- sans lui .side n'est prioritaire sur RIEN de positionne dans le
   contenu (aucun z-index n'est "au-dessus" par defaut, seul l'ordre du DOM
   deciderait). Il passe desormais au-dessus de l'entete (.mainbar,
   z-index:20) et rejoint la meme famille que la barre Mitarbeiter (.tabbar,
   z-index:30 -- "toujours visible"), tout en restant sous les tiroirs,
   voiles et modales (side-ov, side-schleier, k2-modal : 1000 et plus). */
.side{background:linear-gradient(180deg,#1A2740 0%,#152136 55%,#111B2E 100%);box-shadow:inset -1px 0 0 rgba(194,154,75,.13);display:flex;flex-direction:column;padding:16px 12px;position:sticky;top:0;height:100vh;z-index:30}
.side-brand{display:flex;gap:11px;align-items:center;padding:6px 10px 16px;margin-bottom:6px;border-bottom:1px solid rgba(194,154,75,.12)}
.side-brand b{color:#fff;font-size:var(--fs-xl);font-weight:900;letter-spacing:1.5px;display:block}
.side-brand span{color:${C.primSoft};font-size:var(--fs-xxs);font-weight:700;display:block;margin-top:1px}
.side-nav{display:flex;flex-direction:column;gap:3px;flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#3A4656 transparent;padding-bottom:6px}
/* "Mitarbeiter-Ansicht" = groupe de nav identique aux autres, séparé par un filet subtil */
.mvs-grp{margin-top:8px;padding-top:4px;border-top:1px solid rgba(255,255,255,.08)}
.mvs-grp .side-grp-items button{padding-top:8px;padding-bottom:8px}
.mvs-grp .side-grp-items .av,.mvs-grp .side-grp-items .av-img{flex:0 0 auto;border-radius:50%}
/* Salutation subtile à la connexion — petite pastille translucide en haut, s'efface */
.wtoast{position:fixed;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:10px;padding:8px 15px 8px 9px;border-radius:999px;background:rgba(16,22,32,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(194,154,75,.32);box-shadow:0 12px 30px rgba(0,0,0,.32);color:#EAF0F6;cursor:pointer;max-width:calc(100vw - 24px);animation:wtIn .4s cubic-bezier(.2,.9,.3,1.2),wtOut .5s ease 1.9s forwards}
.wtoast .av,.wtoast .av-img{border-radius:50%;box-shadow:0 0 0 2px rgba(194,154,75,.5);flex:0 0 auto}
.wtoast-t{font-size:var(--fs-md);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wtoast-t b{font-weight:800}
.wtoast-wave{display:inline-block;transform-origin:70% 70%;animation:wsWave 1.4s ease-in-out infinite}
@keyframes wtIn{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes wtOut{to{opacity:0;transform:translate(-50%,-14px)}}
@keyframes wsWave{0%,60%,100%{transform:rotate(0)}20%{transform:rotate(20deg)}40%{transform:rotate(-10deg)}}
/* Barre démo raffinée : bandeau sombre glassy + menu déroulant élégant (bac à sable) */
.demo-bar{position:sticky;top:0;z-index:9500;display:flex;align-items:center;gap:10px;padding:calc(7px + env(safe-area-inset-top)) 14px 7px;min-height:40px;box-sizing:border-box;background:rgba(11,17,26,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid rgba(194,154,75,.32);box-shadow:0 6px 20px rgba(0,0,0,.4)}
.demo-badge{font-size:var(--fs-xxs);font-weight:900;letter-spacing:.8px;text-transform:uppercase;color:#12253D;background:linear-gradient(135deg,#D4BC85,#B99A56);padding:5px 11px;border-radius:999px;flex:0 0 auto;box-shadow:0 3px 10px rgba(194,154,75,.4)}
.demo-exit{flex:0 0 auto;margin-left:auto;width:28px;height:28px;border-radius:9px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#C7D0DB;font-size:var(--fs-lg);cursor:pointer;line-height:1}
.demo-exit:hover{background:rgba(255,255,255,.13);color:#fff}
.demoact .mainbar{top:calc(40px + env(safe-area-inset-top))}
.drp{position:relative;flex:1 1 auto;max-width:280px;min-width:0}
.drp-btn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-radius:11px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#EAF0F6;font-family:inherit;font-size:var(--fs-md);font-weight:700;cursor:pointer}
.drp-btn:hover{background:rgba(255,255,255,.1)}
.drp-cur{display:flex;align-items:center;gap:8px;min-width:0}
.drp-lbl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.drp-btn>i{font-style:normal;color:#C29A4B;font-size:var(--fs-xs);transition:transform .2s;flex:0 0 auto}
.drp.open .drp-btn>i{transform:rotate(180deg)}
.drp-ov{position:fixed;inset:0;z-index:15}
.drp-panel{position:absolute;top:calc(100% + 7px);left:0;right:0;background:rgba(17,23,33,.98);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.1);border-radius:15px;box-shadow:0 24px 56px rgba(0,0,0,.55);padding:7px;max-height:64vh;overflow-y:auto;z-index:20;animation:drpIn .18s ease}
@keyframes drpIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.drp-sec{font-size:var(--fs-3xs);font-weight:900;letter-spacing:.7px;text-transform:uppercase;color:#7E8B9C;padding:9px 10px 4px}
.drp-item{width:100%;display:flex;align-items:center;gap:10px;padding:9px 10px;border:none;border-radius:10px;background:none;color:#C7D0DB;font-family:inherit;font-size:var(--fs-md);font-weight:600;cursor:pointer;text-align:left;transition:background .12s,color .12s}
.drp-item:hover{background:rgba(255,255,255,.07);color:#fff}
.drp-item.on{background:rgba(194,154,75,.15);color:#EAD9AE}
.drp-item .av,.drp-item .av-img{border-radius:50%;flex:0 0 auto}
.drp-ic{width:22px;text-align:center;font-size:var(--fs-lg);flex:0 0 auto}
.side-nav button{display:flex;align-items:center;gap:11px;background:transparent;border:none;color:#9BA6B2;padding:10px 12px;border-radius:11px;font-size:var(--fs-md);font-weight:700;position:relative;transition:background .14s,color .14s,transform .14s}
.side-nav button svg{opacity:.72;transition:opacity .14s}
.side-nav button:hover{background:rgba(255,255,255,.045);color:#DCE3EB}
.side-nav button:hover svg{opacity:.95}
.side-nav button.on{background:linear-gradient(90deg,rgba(194,154,75,.20),rgba(194,154,75,.03));color:#fff;box-shadow:inset 0 0 0 1px rgba(194,154,75,.20)}
.side-nav button.on svg{opacity:1;color:${C.primSoft}}
.side-nav button.on:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:3px;border-radius:0 2px 2px 0;background:linear-gradient(180deg,${C.primSoft},${C.prim});box-shadow:0 0 10px rgba(194,154,75,.55)}
.side-nav .badge{margin-left:auto;background:${C.red};color:#fff;font-size:var(--fs-xxs);font-weight:900;min-width:17px;height:17px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;padding:0 4px}
/* ============================================================
   12.09.2026 — LE PIED DE LA BARRE, RAFFINÉ (ordre de Wilfrid : « rends cela
   plus raffiné, plus premium, plus chic »). Le vocabulaire est celui de la
   maison, pas un style de plus : le filet d'or de l'en-tête, le verre dépoli
   des cartes, le liseré intérieur clair qui donne l'épaisseur, et les chiffres
   tabulaires pour qu'un pourcentage ne danse pas quand il change.
   ============================================================ */
.side-foot{display:flex;flex-direction:column;gap:9px;padding:14px 4px 2px;margin-top:auto;flex-shrink:0;
  border-top:1px solid rgba(194,154,75,.16);min-width:0;max-width:100%;position:relative}
.side-foot:before{content:"";position:absolute;top:-1px;left:4px;right:4px;height:1px;
  background:linear-gradient(90deg,transparent,rgba(194,154,75,.55),transparent)}
.mode-pill{font-size:var(--fs-3xs);font-weight:800;text-transform:uppercase;letter-spacing:1.6px;padding:5px 10px;border-radius:999px;text-align:center;opacity:.92}
.mode-pill.team{background:rgba(47,107,51,.25);color:#A5DBAA}.mode-pill.lokal{background:rgba(255,255,255,.08);color:#9BA6B2}
.side-out{display:flex;align-items:center;gap:9px;background:rgba(255,255,255,.02);
  border:1px solid rgba(255,255,255,.10);color:#AEB9C6;padding:11px 13px;border-radius:12px;
  font-size:var(--fs-sm);font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
.side-out:hover{background:${C.shell2}}
.main{min-width:0}
.mainbar{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 26px;background:rgba(244,246,249,.85);backdrop-filter:blur(8px);position:sticky;top:0;z-index:20;border-bottom:1px solid ${C.line}}
.mainbar-t{font-size:var(--fs-2xl);font-weight:900;letter-spacing:-.3px}
.content{padding:22px 26px 80px;max-width:1440px}
.wp{display:flex;gap:6px;align-items:center}
.wp select{border:1.5px solid ${C.line};border-radius:10px;padding:8px 11px;font-size:var(--fs-md);font-weight:800;background:#fff}
.wp button{border:1.5px solid ${C.line};background:#fff;border-radius:10px;width:34px;height:36px;font-size:var(--fs-xl)}
.wp button:disabled{opacity:.35}

/* ---------- Cockpit ---------- */
.cock-head{display:flex;justify-content:space-between;align-items:center;gap:18px;background:#fff;border:1px solid ${C.line};border-radius:var(--r2);padding:18px 22px;margin-bottom:16px;box-shadow:var(--sh)}
.cock-date{font-size:var(--fs-2xl);font-weight:900}
.cock-sub{color:var(--tx-muted);font-size:var(--fs-md);font-weight:600;margin-top:3px}
.ring-wrap{display:flex;flex-direction:column;align-items:center;gap:4px}
.ring-label{font-size:var(--fs-xxs);font-weight:800;color:var(--tx-muted);text-transform:uppercase;letter-spacing:.4px}
.cock-cols{display:grid;grid-template-columns:1.25fr 1fr;gap:16px;margin-top:16px}
.time-pill{background:${C.primPale};color:var(--tx-gold);font-weight:900;font-size:var(--fs-sm);padding:4px 9px;border-radius:9px;font-variant-numeric:tabular-nums;white-space:nowrap}
.warnrow{border-left:4px solid;background:${C.lineSoft};border-radius:9px;padding:10px 12px;font-size:var(--fs-md);font-weight:600;margin-bottom:8px}
.okrow{display:flex;gap:9px;align-items:center;color:${C.green};font-weight:700;font-size:var(--fs-md);padding:8px 2px}
/* UN JETON NE DOIT PAS ELARGIR SON CONTENEUR — MAIS IL DOIT RESTER LISIBLE.
   Premiere tentative : max-width + ellipse. Wilfrid l'a vu tout de suite —
   « Ausfallschicht unbezahlt » devenait « Ausfallschicht unbez… ». Un statut
   tronque est PIRE qu'un statut sur deux lignes : on ne sait plus si la
   Schicht est payee ou non, et c'est exactement ce que le libelle existe pour
   dire.
   Donc il revient a la ligne au lieu de deborder ou d'etre coupe. Un jeton de
   deux lignes reste un jeton ; un jeton illisible n'est plus rien.
   Attention : PAS de backtick dans ce fichier — le CSS vit dans un template
   literal, et un backtick de commentaire ferme la chaine. Fait deux fois. */
/* 13.09.2026 — UN MOT NE SE COUPE PAS EN DEUX, ET LA MAISON L AVAIT DEJA
   PAYE DEUX FOIS. « NI / CHT / IM / BEST / AN / D » a l ecran de Wilfrid, puis
   la pastille de covoiturage cassee entre son pictogramme et sa lettre. Les
   deux fois, une rustine LOCALE : elargir une colonne, forcer nowrap sur une
   classe. La racine restait ici. Troisieme fois le 13.09 : « GESPERR / T FUR /
   BUP » dans la matrice des documents.
   overflow-wrap:anywhere ne se contente pas d autoriser la coupure : il rend
   la largeur MINIMALE de la boite egale a UN CARACTERE. N importe quelle
   colonne etroite peut donc l ecraser a une lettre par ligne, meme quand la
   place existait. break-word autorise la meme coupure de secours, mais garde
   la largeur minimale du PLUS LONG MOT : la colonne doit lui laisser cette
   place, et le mot reste entier. C est exactement ce que les deux rustines
   d avant cherchaient a obtenir, une par une. */
.wchip{font-size:var(--fs-xxs);font-weight:900;padding:3px 8px;border-radius:9px;text-transform:uppercase;letter-spacing:.3px;max-width:100%;overflow-wrap:break-word}
/* ---------- LE FAIT : un libelle et un nombre ----------
   .wchip est un JETON DE STATUT — uppercase, 900, nowrap, minuscule. Il est
   fait pour « KEIN SAKRA », « MIT AUTO » : trois mots qu'on lit d'un coup.

   Toute la journee du 15.08 je l'ai detourne pour porter des FAITS CHIFFRES —
   « CA. 165.00 EUR, OHNE FAHRZEUGANTEIL, UNTERKUNFT, KRAFTSTOFF ». Une phrase
   de soixante caracteres en capitales grasses qui ne peut pas revenir a la
   ligne : elle deborde, elle crie, et elle ecrase les vrais jetons a cote.

   Un fait n'est pas un statut. Il se lit posement, il porte un nombre qu'on
   compare, et il a le droit de revenir a la ligne. D'ou cette classe. */
.wfakt{display:inline-flex;align-items:baseline;gap:5px;padding:3px 9px;
  border-radius:9px;background:${C.lineSoft};border:1px solid ${C.line};
  font-size:var(--fs-xxs);line-height:1.5;max-width:100%}
.wfakt .k{color:${C.slate2};font-weight:600}
/* Chiffres a chasse fixe : deux montants l'un sous l'autre doivent s'aligner,
   sinon on les compare a l'oeil et on se trompe. */
.wfakt .v{color:var(--tx-muted);font-weight:700;font-variant-numeric:tabular-nums}
/* Le complement — « ohne Unterkunft », « geteilt durch 3 ». Il DOIT rester
   lisible (c'est lui qui dit ce que le nombre ignore) mais il ne doit pas
   pousser le nombre hors de l'ecran : il tronque, le nombre jamais. */
.wfakt .r{color:${C.slate2};font-weight:400;overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wfakt.gut{background:${C.greenSoft};border-color:#D6E4D8}.wfakt.gut .v{color:${C.green}}
.wfakt.warn{background:${C.amberSoft};border-color:#EDDCC6}.wfakt.warn .v{color:${C.amber}}
.wfakt.schlecht{background:${C.redSoft};border-color:#EDD3D0}.wfakt.schlecht .v{color:${C.red}}

/* ---------- LA RANGEE DE BANDEAU ----------
   Huit bandeaux empiles portaient huit copies du meme style en ligne
   (display:flex, flexWrap:wrap, gap:8, alignItems:center). Huit copies d'une
   meme intention, c'est huit occasions de diverger — et c'est deja arrive :
   certains avaient alignItems:flex-start, d'autres non.

   Le titre a une largeur MINIMALE fixe : sans elle, les huit titres commencent
   a huit abscisses differentes et l'oeil ne trouve plus la colonne. */
.geld-banner.reihe{display:flex;flex-wrap:wrap;gap:8px;align-items:center;
  margin-bottom:8px;padding:8px 14px}
.geld-banner.reihe>b{min-width:132px;flex-shrink:0}
.geld-banner.reihe .grow{flex:1}
@media(max-width:700px){.geld-banner.reihe>b{min-width:0;flex-basis:100%}}
/* ---------- LE TIROIR DE BEFUND : trois niveaux, une seule forme ----------
   Il se rendait avec un filet de 3px, un titre en gras et un compte entre
   parentheses — le tout en styles en ligne. Trois problemes :
   le titre ne se distinguait pas des lignes qu'il coiffe, « (1) » entre
   parentheses se lit comme une note et pas comme un compte, et les couleurs
   de niveau vivaient dans le JSX au lieu de la feuille.

   L'ordre des niveaux a un sens — ce qui EMPECHE, ce qui alerte, ce qu'on
   ignore — et la forme doit le porter : le fond se fonce avec la gravite,
   pas seulement le filet. Un lecteur presse doit voir le rouge avant de lire.
*/
.befund{display:flex;flex-direction:column;gap:6px;margin-top:8px}
/* Le filet du niveau NEUTRE en slate2, pas en line : mesure a l'ecran, un filet #EAE5DB sur un fond #F1ECE2 est invisible — deux tons du meme beige.
   Un accent qu'on ne voit pas n'accentue rien, et les trois niveaux se
   mettaient alors a se ressembler, ce qui est exactement ce que la hierarchie
   existe pour empecher. */
.befund-sek{border-left:3px solid ${C.slate2};border-radius:0 8px 8px 0;
  padding:6px 10px;background:${C.lineSoft}}
.befund-sek.verboten{border-left-color:${C.red};background:${C.redSoft}}
.befund-sek.warnung{border-left-color:${C.amber};background:${C.amberSoft}}
.befund-kopf{display:flex;align-items:center;gap:6px;font-size:var(--fs-xxs);
  font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:var(--tx-muted)}
.befund-sek.verboten .befund-kopf{color:${C.red}}
.befund-sek.warnung .befund-kopf{color:${C.amber}}
/* Le compte est un JETON, pas une parenthese : on le voit sans le chercher. */
.befund-kopf .n{background:#fff;border:1px solid ${C.line};border-radius:999px;
  padding:0 6px;font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.befund-zeile{margin-top:3px;font-size:var(--fs-xxs);color:var(--tx-muted);line-height:1.6}
.befund-zeile b{color:${C.ink};margin-right:6px}
.wchip.red{background:${C.redSoft};color:${C.red}}.wchip.amber{background:${C.amberSoft};color:${C.amber}}.wchip.blue{background:#E7EEF6;color:${C.blue}}

/* ---------- KPI / Sections ---------- */
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px}
.kpis.big{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.kpi{background:#fff;border-radius:var(--r);padding:14px 15px;position:relative;overflow:hidden;border:1px solid ${C.line};box-shadow:var(--sh)}
.kpi .ka{position:absolute;left:0;top:0;bottom:0;width:4px}
.kpi-row{display:flex;justify-content:space-between;align-items:flex-start}
.kv{font-size:var(--fs-3xl);font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:-.3px}
.kv.long{font-size:var(--fs-xl)}
.kpi{min-width:0}
.kic{opacity:.75}
.kl{font-size:var(--fs-3xs);font-weight:900;color:var(--tx-muted);margin-top:8px;text-transform:uppercase;letter-spacing:.4px}
.sec{background:#fff;border-radius:var(--r2);margin-bottom:16px;overflow:hidden;box-shadow:var(--sh);border:1px solid ${C.line}}
.sec-h{background:${C.shell};display:flex;align-items:center;border-bottom:2px solid ${C.prim}}
.sec-n{background:${C.prim};color:#221A08;font-weight:900;font-size:var(--fs-sm);padding:9px 13px;min-width:38px;text-align:center}
.sec-t{color:#fff;font-weight:800;font-size:var(--fs-sm);letter-spacing:.7px;padding:9px 14px}
.sec-act{margin-left:auto;padding-right:14px}
.sec-act .linkbtn{color:${C.primSoft}}
.sec-sub{font-size:var(--fs-sm);color:var(--tx-muted);padding:10px 18px 0}.sec-b{padding:15px 18px}
.empty{background:#fff;border-radius:var(--r);padding:26px;text-align:center;color:var(--tx-muted);font-size:var(--fs-md);border:1.5px dashed ${C.line}}
.bar{display:flex;align-items:center;gap:12px;margin-bottom:10px}
.bl{font-size:var(--fs-md);font-weight:700;width:140px;flex-shrink:0}
.bt{flex:1;height:18px;background:${C.lineSoft};border-radius:6px;overflow:hidden}
.bf{height:100%;border-radius:6px;transition:width .3s}
.bv{font-size:var(--fs-sm);color:var(--tx-muted);font-weight:700;width:100px;text-align:right;font-variant-numeric:tabular-nums}
/* Tableaux bornés : hauteur max + défilement interne + en-tête collant (lisible quand c'est long) */
.table-scroll{overflow:auto;max-height:62vh}
.table-scroll thead th{position:sticky;top:0;z-index:2;background:#fff;border-bottom:none;box-shadow:inset 0 -2px 0 ${C.prim}}
td.r,th.r{white-space:nowrap}
.tbl{width:100%;border-collapse:collapse;font-size:var(--fs-md)}
.tbl th{text-align:left;font-size:var(--fs-xxs);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.5px;padding:7px 8px;border-bottom:2px solid ${C.prim};white-space:nowrap}
.tbl td{padding:8px;border-bottom:1px solid ${C.lineSoft};vertical-align:middle}.tbl .r{text-align:right}
.b{font-weight:800}.pet{color:${C.prim};font-weight:900}.fns{color:var(--tx-muted)}.mono{font-variant-numeric:tabular-nums}
.tagfn{background:${C.shell};color:${C.primSoft};font-size:var(--fs-xxs);font-weight:900;padding:3px 8px;border-radius:7px;white-space:nowrap}
.km{width:76px;border:1.5px solid ${C.line};border-radius:7px;padding:6px;text-align:right}
.dayblk{margin-bottom:14px}
.dayname{font-size:var(--fs-xs);font-weight:900;color:${C.prim};text-transform:uppercase;letter-spacing:.8px;padding-bottom:7px;margin-bottom:4px;border-bottom:1px solid ${C.lineSoft}}
.drow{display:flex;align-items:center;gap:11px;padding:7px 0;font-size:var(--fs-md);flex-wrap:wrap}
.drow.warn{background:${C.amberSoft};border-radius:9px;padding:10px;margin-bottom:6px}
.drow.dim{opacity:.45}
.w150{width:150px;flex-shrink:0;overflow-wrap:break-word}.grow{flex:1}
/* 01.10.2026 — LE PLANCHER DE LA COLONNE DE TEXTE (Wortlaut 308 : « ca par
   exemple c est une honte », capture du Baustellen-Postfach au telephone).
   CE QUE LE 04.09 VOULAIT, et qui reste vrai : un nom compose ou un nom de
   fichier SANS ESPACE ne doit plus deborder la ligne. Sa correction avait
   pose min-width:0 sur .drow .grow.
   CE QUE CETTE CORRECTION A FABRIQUE, mesure au telephone le 01.10 : avec
   flex:1 (donc base 0) et plus AUCUN plancher, la colonne de texte se laisse
   comprimer jusqu a la largeur d une lettre des que ses voisins sont larges —
   une phrase de quarante caracteres coupee au milieu des mots a cote de deux
   boutons. Le defaut n avait pas ete vu parce que la regle avait ete jugee
   sur un NOM DE FICHIER et jamais sur une PHRASE.
   CE QUE CELLE-CI FAIT : un plancher de 18 caracteres, borne a 100% pour que
   la colonne passe a sa propre ligne (le flex-wrap du .drow est deja la) au
   lieu de s ecraser ; et overflow-wrap:anywhere, qui tient la promesse du
   04.09 pour la chaine sans espace, qui etait son vrai cas. */
.drow .grow{min-width:min(100%,18ch);overflow-wrap:break-word}

/* ---------- Plan Edit ---------- */
.plan-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.conf-pill{background:#fff;border:1.5px solid ${C.line};padding:9px 15px;border-radius:20px;font-size:var(--fs-sm);font-weight:800;color:var(--tx-gold)}
.addweek{margin-left:auto;display:flex;gap:8px}.addweek .inp{width:150px;padding:9px}
.print-title{display:none}
.bcard{background:#fff;border-radius:var(--r2);margin-bottom:14px;overflow:hidden;box-shadow:var(--sh);border:1px solid ${C.line}}
.bhead{background:${C.shell};padding:10px 14px;display:flex;align-items:center;gap:12px}
.bname-in{background:transparent;border:none;color:${C.primSoft};font-size:var(--fs-xl);font-weight:900;flex:1}
.bname-in::placeholder{color:#6b7482}.bname-in:focus{outline:none;border-bottom:1px solid ${C.prim}}
.bhead-btns{display:flex;gap:7px}
.hinweis-row{display:flex;align-items:center;gap:10px;background:${C.primPale};padding:9px 14px;border-bottom:1px solid ${C.line}}
.hinweis-ic{color:${C.primDeep};font-weight:900}
.hinweis-in{flex:1;border:none;background:transparent;font-size:var(--fs-md);color:${C.ink}}
.hinweis-in:focus{outline:none}
.addr-row{display:flex;align-items:center;gap:10px;background:${C.primPale};padding:9px 14px;border-bottom:1px solid ${C.line}}
.addr-ic{color:${C.primDeep};font-weight:900}
.kmwrap{display:inline-flex;align-items:center;gap:6px;justify-content:flex-end}
.kmauto{font-style:normal;background:${C.primPale};color:var(--tx-gold);font-size:var(--fs-3xs);font-weight:900;padding:2px 6px;border-radius:7px;text-transform:uppercase}
.totrow2 td{border-top:2px solid ${C.prim};background:${C.lineSoft}}
.daychips{display:flex;gap:6px;padding:10px 14px;border-bottom:1px solid ${C.lineSoft};flex-wrap:wrap}
.daychip{border:1.5px solid ${C.line};background:${C.lineSoft};color:var(--tx-muted);font-weight:900;font-size:var(--fs-sm);padding:8px 0;width:46px;border-radius:10px;transition:all .13s}
.daychip:hover{border-color:${C.slate2}}
.daychip.on{background:${C.prim};border-color:${C.prim};color:#221A08;box-shadow:0 3px 10px rgba(47,115,119,.3)}
.edday{padding:11px 14px;border-bottom:1px solid ${C.lineSoft}}
.edday-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.edday-h b{font-size:var(--fs-md);width:88px}
.ed-in{border:1.5px solid ${C.line};border-radius:9px;padding:7px 9px;font-size:var(--fs-md);background:#fff}
.ed-in:focus{outline:none;border-color:${C.prim}}
.ed-in.t{width:114px}.ed-in.s{width:106px}
/* LE SELECT DE STATUT SE DIMENSIONNE SUR SON CONTENU.
   Il valait 132px en dur. Mesure du 15.08 : "Ausfallschicht unbezahlt" demande
   151px de texte, plus la fleche et les marges — le statut le plus lourd de
   consequence (la Schicht est-elle payee ?) etait le seul qu'on ne pouvait pas
   lire en entier.
   Et une largeur fixe ne survit pas a la traduction : le meme libelle fait
   "Poste annule non paye" en francais, plus long encore. Un chiffre en dur
   dans une feuille de style est un pari sur la langue de celui qui l'a ecrit.
   width:auto prend la plus large des options, donc toutes les lignes gardent
   la meme largeur : on ne perd pas l'alignement en gagnant la lisibilite. */
.st-sel{width:auto;min-width:132px;max-width:100%}
.chk{display:flex;align-items:center;gap:4px;font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted)}
.chk.kr.on{color:${C.red}}
/* Test final 10.08 · S-145 — UNE CASE DE 19 PX NE SE COCHE PAS AVEC DES GANTS.
   Mesuré à 344 px : la case native fait 13×13 et son label 88×19. Le minimum
   tactile est 44 px (WCAG 2.5.5). Sur un chantier, en hiver, une cible d'un
   tiers de la taille se rate — et une case de paie ratée se coche à côté.
   On agrandit la ZONE, pas le dessin : la case garde son allure, seule la
   surface qui reçoit le doigt grandit. */
@media(pointer:coarse),(max-width:560px){
  .chk{min-height:44px;padding:0 6px;margin:-6px 0}
  .chk input[type=checkbox]{width:22px;height:22px;flex:0 0 auto}
}
.edpers{padding-left:88px}
.edp-row{display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap}
.edp-row .ed-in{min-width:168px}
.edp-del{background:transparent;border:none;color:${C.red};font-size:var(--fs-2xl);line-height:1}
.btn-addp{background:${C.lineSoft};border:1.5px dashed ${C.slate2};color:${C.ink2};padding:8px 14px;border-radius:10px;font-size:var(--fs-sm);font-weight:700;transition:all .13s}
.btn-addp:hover{border-color:${C.prim};color:${C.prim}}

/* ---------- Wochen-Mosaik (7 Tage) ---------- */
.wm{margin-bottom:16px}
.wm-lbl{font-size:var(--fs-xs);font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--tx-muted);margin:0 0 12px 2px}
.wm-head{display:flex;align-items:baseline;gap:12px;margin:0 0 12px 2px;flex-wrap:wrap}
.wm-kw{font-size:var(--fs-lg);font-weight:900;color:${C.ink};letter-spacing:.2px}
.wm-range{font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted)}
.wm-found{font-size:var(--fs-xs);font-weight:800;color:var(--tx-gold);background:${C.primPale};border:1px solid ${C.primSoft};padding:2px 9px;border-radius:20px;margin-left:auto}
.fsearch{margin-bottom:14px}
.fsearch-bar{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid ${C.line};border-radius:12px;padding:8px 12px;box-shadow:var(--sh)}
.fsearch-bar:focus-within{border-color:${C.prim};box-shadow:0 0 0 3px rgba(185,154,86,.15)}
.fsearch-ic{font-size:var(--fs-lg);flex-shrink:0}
.fsearch-bar input{flex:1;border:none;background:transparent;font-size:var(--fs-lg);color:${C.ink};outline:none;font-weight:600;min-width:0}
.fsearch-bar input::placeholder{color:${C.slate2};font-weight:500}
.fsearch-fbtn{background:${C.lineSoft};border:1px solid ${C.line};color:var(--tx-body);font-size:var(--fs-sm);font-weight:800;padding:7px 12px;border-radius:9px;cursor:pointer;white-space:nowrap;flex-shrink:0}
.fsearch-fbtn.on{background:${C.primPale};border-color:${C.primSoft};color:var(--tx-gold)}
.fsearch-x{background:${C.lineSoft};border:none;color:var(--tx-muted);width:28px;height:28px;border-radius:50%;font-size:var(--fs-xl);line-height:1;cursor:pointer;flex-shrink:0}
.fsearch-x:hover{background:${C.line};color:${C.ink}}
.fsearch-facets{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:9px;padding:11px 12px;background:#fff;border:1px solid ${C.line};border-radius:12px;box-shadow:var(--sh)}
.fsearch-facets select{border:1.5px solid ${C.line};border-radius:9px;padding:7px 9px;font-size:var(--fs-sm);font-weight:700;color:${C.ink};background:#fff;cursor:pointer}
.fsearch-facets select:focus{outline:none;border-color:${C.prim}}
.fsearch-chk{display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-sm);font-weight:800;color:var(--tx-body);background:${C.lineSoft};border:1px solid ${C.line};padding:7px 11px;border-radius:9px;cursor:pointer}
.wm-warn{font-size:var(--fs-sm);color:#F0C674;flex-shrink:0;margin-left:1px}
.wm-del{margin-left:2px;background:transparent;border:none;color:#9db0c4;font-size:var(--fs-xl);line-height:1;cursor:pointer;padding:0 2px;opacity:0;flex-shrink:0;transition:opacity .1s}
.wm-card:hover .wm-del,.wm-card:focus-within .wm-del{opacity:1}
.wm-del:hover{color:#E3A0A0}
/* n°326 : la croix qui declenche la cascade ne se peint pas comme celle qui
   vide un jour. Meme ambre que .wm-warn — le vocabulaire de l'avertissement
   existe deja dans cette mosaique, on ne lui en invente pas un second. */
.wm-del.kaskade{color:#F0C674}
.wm-resize{max-width:980px;margin:8px auto 2px;height:18px;display:flex;align-items:center;justify-content:center;cursor:ns-resize;touch-action:none}
.wm-resize-grip{width:56px;height:5px;border-radius:3px;background:${C.line};transition:background .12s}
.wm-resize:hover .wm-resize-grip{background:${C.prim}}

/* ---------- WhatsApp-Export (Premium) ---------- */
.wax-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.wax-prog{margin-left:auto;display:flex;gap:18px;font-size:var(--fs-sm);color:var(--tx-muted);font-weight:700;align-items:center}
.wax-prog span{display:inline-flex;align-items:center;gap:6px}.wax-prog b{color:${C.ink};font-size:var(--fs-lg)}
.wax-pd{width:8px;height:8px;border-radius:50%;display:inline-block}.wax-pd.sent{background:${C.green}}.wax-pd.ok{background:${C.green}}
.wax-grid{display:grid;grid-template-columns:264px 1fr;gap:16px;align-items:start}
.wax-list{display:flex;flex-direction:column;gap:6px;max-height:74vh;overflow:auto;padding-right:2px}
.wax-row{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid ${C.line};border-radius:11px;padding:10px 12px;cursor:pointer;text-align:left;width:100%;transition:all .12s}
.wax-row:hover{border-color:${C.slate2};box-shadow:var(--sh)}
.wax-row.on{border-color:${C.prim};box-shadow:0 0 0 2px rgba(185,154,86,.18);background:${C.primPale}}
.wax-dot{width:9px;height:9px;border-radius:50%;background:${C.slate2};flex-shrink:0}.wax-dot.sent{background:${C.green}}.wax-dot.ok{background:${C.green}}
.wax-rn{font-size:var(--fs-md);font-weight:800;color:${C.ink};flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wax-rc{font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted);background:${C.lineSoft};padding:1px 7px;border-radius:20px;flex-shrink:0}
.wax-tag{font-size:var(--fs-3xs);font-weight:900;padding:2px 7px;border-radius:20px;flex-shrink:0;letter-spacing:.2px}
.wax-tag.sent{background:#DCF8C6;color:#0B6B39}.wax-tag.ok{background:${C.greenSoft};color:${C.green}}.wax-tag.off{background:${C.lineSoft};color:var(--tx-muted)}
.wax-detail{background:#fff;border:1px solid ${C.line};border-radius:14px;overflow:hidden;box-shadow:var(--sh)}
.wax-dhead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;border-bottom:1px solid ${C.lineSoft};flex-wrap:wrap}
.wax-dname{font-size:var(--fs-lg);font-weight:900;color:${C.ink};display:flex;align-items:center;gap:8px}
.wax-dmeta{font-size:var(--fs-xs);color:var(--tx-muted);font-weight:600;margin-top:2px}
.wax-sentchip{font-size:var(--fs-xxs);font-weight:900;color:#0B6B39;background:#DCF8C6;padding:2px 8px;border-radius:20px}
.wax-dbtns{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.wax-phone{background:#E7DED6;padding:22px 20px;max-height:60vh;overflow:auto}
.wax-bubble{background:#DCF8C6;border-radius:12px;border-top-right-radius:3px;padding:12px 14px 8px;max-width:560px;margin-left:auto;font-size:var(--fs-sm);line-height:1.55;color:#0b1e12;white-space:pre-wrap;word-break:break-word;box-shadow:0 1px 1px rgba(0,0,0,.13);position:relative}
.wax-time{display:block;text-align:right;font-size:var(--fs-xxs);color:#4a9c6b;font-weight:800;margin-top:3px}
@media(max-width:760px){.wax-grid{grid-template-columns:1fr}.wax-list{max-height:none}}
.wm-scroll{overflow:auto;padding-bottom:6px;border-radius:14px}
.wm-grid{display:grid;grid-template-columns:repeat(7,minmax(168px,1fr));gap:10px;min-width:1080px}
.wm-col{background:${C.paper};border:1px solid ${C.lineSoft};border-radius:14px;padding:11px;display:flex;flex-direction:column;gap:9px;min-height:200px}
.wm-col.we{background:${C.lineSoft}}
.wm-col.today{box-shadow:inset 0 0 0 2px ${C.primSoft}}
.wm-dh{display:flex;align-items:baseline;gap:7px;padding:2px 2px 10px;border-bottom:1.5px solid ${C.lineSoft}}
.wm-dh .wm-d{font-size:var(--fs-lg);font-weight:900;color:${C.ink};letter-spacing:.3px}
.wm-dh .wm-n{font-size:var(--fs-sm);font-weight:700;color:${C.slate2}}
.wm-col.today .wm-dh{border-bottom-color:${C.prim}}.wm-col.today .wm-d{color:${C.primDeep}}
.wm-card{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.slate2};border-radius:0 12px 12px 0;box-shadow:var(--sh);cursor:pointer;height:152px;display:flex;flex-direction:column;overflow:hidden;transition:box-shadow .12s,transform .12s}
.wm-card:hover{box-shadow:var(--sh2);transform:translateY(-1px)}
.wm-card:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.wm-card.st-g{border-left-color:${C.green}}.wm-card.st-b{border-left-color:${C.blue}}.wm-card.st-a{border-left-color:${C.amber}}.wm-card.st-r{border-left-color:${C.red}}.wm-card.st-x{border-left-color:${C.slate2}}
.wm-card-h{background:linear-gradient(120deg,#183258,#22467F);padding:8px 11px;display:flex;align-items:center;gap:7px;flex-shrink:0}
.wm-rail{width:3px;align-self:stretch;min-height:15px;border-radius:2px;background:linear-gradient(${C.primSoft},${C.prim});flex-shrink:0}
.wm-name{color:${C.primSoft};font-size:var(--fs-md);font-weight:900;line-height:1.16;flex:1;min-width:0;white-space:normal;overflow-wrap:break-word}
.wm-multi{font-size:var(--fs-3xs);font-weight:900;color:${C.primSoft};background:rgba(185,154,86,.16);border:1px solid rgba(185,154,86,.45);padding:1px 6px;border-radius:20px;white-space:nowrap;flex-shrink:0}
.wm-card-b{padding:8px 11px;flex:1;display:flex;flex-direction:column;overflow:hidden}
.wm-meta{font-size:var(--fs-xs);color:var(--tx-muted);font-weight:600;margin:0 0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wm-team{display:flex;flex-direction:column;gap:3px;flex:1;overflow:hidden}
.wm-prow{display:flex;align-items:center;gap:6px;font-size:var(--fs-xs);line-height:1.25}
.wm-fn{font-weight:900;color:var(--tx-gold);background:${C.primPale};padding:1px 6px;border-radius:6px;font-size:var(--fs-3xs);white-space:nowrap;flex-shrink:0}
.wm-nm{color:var(--tx-body);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.wm-car{font-size:var(--fs-xs);flex-shrink:0}
.wm-more{font-size:var(--fs-xxs);font-weight:800;color:${C.slate2};margin-top:1px}
.wm-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:auto;padding-top:6px;border-top:1px solid ${C.lineSoft}}
.wm-conf{font-size:var(--fs-xs);font-weight:800;color:${C.green}}.wm-conf.muted{color:${C.slate2}}
.wm-flags{display:flex;gap:4px}
.wm-fl{font-size:var(--fs-3xs);font-weight:900;color:var(--tx-muted);background:${C.lineSoft};padding:2px 6px;border-radius:5px;letter-spacing:.3px}
.wm-fl.on{color:#fff;background:${C.green}}
.wm-add{border:1.5px dashed ${C.line};background:none;color:${C.slate2};font-weight:800;font-size:var(--fs-sm);padding:10px;border-radius:10px;cursor:pointer;margin-top:4px}
.wm-add:hover{border-color:${C.prim};color:${C.primDeep}}
.wm-free{font-size:var(--fs-md);font-weight:700;color:${C.slate2};text-align:center;padding:16px 0}
.wm-slot{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.primSoft};border-radius:0 12px 12px 0;box-shadow:var(--sh);cursor:pointer;height:152px;display:flex;flex-direction:column;overflow:hidden;transition:all .14s}
.wm-slot:hover{border-color:${C.prim};border-left-color:${C.prim};box-shadow:var(--sh2);transform:translateY(-1px)}
.wm-slot-h{background:linear-gradient(120deg,#1b3560,#274a82);padding:8px 11px;display:flex;align-items:center;gap:7px;flex-shrink:0;opacity:.6;transition:opacity .14s}
.wm-slot:hover .wm-slot-h{opacity:.92}
.wm-slot-hn{color:${C.primSoft};font-size:var(--fs-sm);font-weight:800;letter-spacing:.2px}
.wm-slot-b{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px}
.wm-slot-ic{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${C.primPale};color:var(--tx-gold);font-size:var(--fs-3xl);font-weight:700;border:1px solid ${C.primSoft};transition:all .14s}
.wm-slot:hover .wm-slot-ic{background:linear-gradient(180deg,${C.primSoft},${C.prim});color:#221A08;border-color:${C.prim}}
.wm-slot-t{font-size:var(--fs-xxs);font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:${C.slate2};transition:color .14s}
.wm-slot:hover .wm-slot-t{color:${C.primDeep}}
.bcard-flash{outline:3px solid ${C.prim};outline-offset:3px;border-radius:var(--r2)}

/* ---------- Kasten „dessiné" (Desktop-Edit) ---------- */
.k2{border:1px solid ${C.line}}
.k2-head{background:linear-gradient(120deg,${C.shell},${C.shell2});padding:12px 16px;display:flex;align-items:center;gap:12px}
.k2-rail{width:5px;align-self:stretch;min-height:26px;border-radius:3px;background:linear-gradient(${C.primSoft},${C.prim});flex-shrink:0}
.k2-name{background:transparent;border:none;color:${C.primSoft};font-size:var(--fs-xl);font-weight:900;flex:1;letter-spacing:.2px;min-width:80px}
.k2-name::placeholder{color:#6b7482}.k2-name:focus{outline:none;border-bottom:1px solid ${C.prim}}
.k2-span{background:rgba(185,154,86,.16);border:1px solid rgba(185,154,86,.5);color:${C.primSoft};font-size:var(--fs-xs);font-weight:900;padding:3px 10px;border-radius:20px;white-space:nowrap;flex-shrink:0}
.k2-hbtns{display:flex;gap:7px;flex-shrink:0}
.k2-mini{background:rgba(255,255,255,.08);border:none;color:${C.primSoft};width:30px;height:30px;border-radius:8px;font-size:var(--fs-lg);display:inline-flex;align-items:center;justify-content:center}
.k2-mini:hover{background:rgba(255,255,255,.16)}.k2-mini.danger{color:#E3A0A0}
.k2-strip{display:flex;align-items:center;gap:10px;background:${C.primPale};padding:8px 16px;border-bottom:1px solid ${C.line}}
.k2-ic{color:${C.primDeep};font-weight:900;flex-shrink:0}
.k2-in{border:1.5px solid ${C.line};border-radius:9px;padding:7px 9px;font-size:var(--fs-md);background:#fff;color:${C.ink}}
.k2-in:focus{outline:none;border-color:${C.prim};box-shadow:0 0 0 3px rgba(185,154,86,.15)}
.k2-in.flat{border:none;background:transparent;flex:1;padding:5px 0;min-width:80px}.k2-in.flat:focus{box-shadow:none}
.k2-rechnr{max-width:180px;flex:0 1 180px}
.k2-in.t{width:120px}.k2-in.s{width:110px}.k2-in.grow{flex:1;min-width:150px}
.k2-days{display:flex;gap:6px;padding:10px 16px;border-bottom:1px solid ${C.lineSoft};flex-wrap:wrap}
.k2-day{padding:13px 16px;border-bottom:1px solid ${C.lineSoft}}
.k2-dayh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.k2-dn{font-size:var(--fs-md);font-weight:900;color:${C.ink};min-width:78px}
.k2-logi{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.k2-teamwrap{overflow-x:auto}
.k2-team{width:100%;border-collapse:collapse;min-width:540px}
.k2-team th{font-size:var(--fs-xxs);text-transform:uppercase;letter-spacing:.5px;color:var(--tx-muted);font-weight:800;text-align:left;padding:0 8px 7px;border-bottom:2px solid ${C.prim}}
.k2-team th.c{text-align:center;min-width:46px}
.k2-team td{padding:6px 8px;border-bottom:1px solid ${C.lineSoft};vertical-align:middle}
/* Capture du 11.09.2026 : cette colonne d'action ne porte presque toujours
   qu'une croix de suppression -- "width:46px" (une largeur FIXE) lui allait
   donc. Le Material y ajoute EN PLUS, parfois, un jeton de statut rouge
   ("nicht im Bestand", "fehlt X") : force dans 46px avec l'overflow-wrap
   anywhere du jeton (.wchip), le mot se repliait lettre par lettre --
   "NI / CHT / IM / BEST / AN / D" a l'ecran de Wilfrid -- au lieu de revenir
   a la ligne entre deux MOTS. min-width (au lieu de width) laisse la colonne
   grandir jusqu'au mot le plus long quand il le faut, comme .absenz-tbl le
   fait deja plus bas dans ce fichier ; les lignes qui n'ont que la croix ne
   changent pas. Jamais d'abreviation : le libelle reste entier. */
.k2-team td.c{text-align:center;min-width:46px}
/* 12.09.2026 — LA PASTILLE DE COVOITURAGE SE CASSAIT EN DEUX. Dans la colonne
   « 🚗 » du plan (46 px), .wchip porte overflow-wrap:anywhere — utile pour
   les longues pastilles de la colonne Unterkunft, fatal pour celle-ci : le
   pictogramme restait en haut et la lettre (F, M, !, V) tombait dessous, hors
   de la ligne. Un pictogramme et sa lettre sont UN mot : ils ne se coupent
   pas, et leur colonne prend la largeur qu'il leur faut. */
.k2-team td.k2-auto{white-space:nowrap}
.wchip.fg{display:inline-flex;align-items:center;gap:2px;white-space:nowrap;overflow-wrap:normal;padding:3px 6px;vertical-align:middle}
.k2-in.cell{width:100%}
.k2-team td .wchip{margin-left:6px}
.k2-subh{display:flex;align-items:center;gap:7px;margin:15px 0 8px;font-size:var(--fs-xxs);text-transform:uppercase;letter-spacing:.5px;color:var(--tx-muted);font-weight:800}
.k2-mat{min-width:460px}
/* Meme capture : dans cette colonne du Material, la pastille rouge partageait
   la meme ligne que la croix de suppression (juste apres elle, cote a cote)
   -- c'est ce partage qui ecrasait le mot avant meme que min-width n'entre
   en jeu. Elle passe sur sa propre ligne, sous la croix. */
.k2-mat td.c .wchip{display:block;margin:4px 0 0;white-space:nowrap}   /* 11.09 17 h 20, mesure d écran : 2,8 lignes à 108 px de colonne ; la colonne grandit, le mot ne se coupe plus */
.k2-foot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 16px;background:${C.lineSoft};border-top:1px solid ${C.line}}
.k2-chk{display:inline-flex;align-items:center;gap:5px;font-size:var(--fs-sm);font-weight:800;color:var(--tx-body);background:#fff;border:1px solid ${C.line};padding:5px 10px;border-radius:20px;cursor:pointer}
.k2-chk.kr.on{color:${C.red};border-color:${C.red}}
.k2-flags{margin-left:auto;display:flex;gap:8px}
.k2-close{background:${C.primPale};border:1px solid ${C.primSoft};color:var(--tx-gold);font-size:var(--fs-xs);font-weight:900;padding:6px 11px;border-radius:8px;white-space:nowrap;cursor:pointer}
.k2-close:hover{background:#fff}
.k2-full{margin:0;box-shadow:var(--sh2)}
.k2-modal{position:fixed;inset:0;z-index:1000;background:rgba(8,14,22,.6);overflow-y:auto;padding:22px 14px}
.k2-modal-panel{max-width:920px;margin:0 auto}
.k2-below{max-width:960px;margin:20px auto 0;scroll-margin-top:14px}
.k2-detail{max-width:980px;margin:22px auto 0;scroll-margin-top:14px}
.k2-ph{display:flex;flex-direction:column;align-items:center;gap:12px;padding:46px 22px;text-align:center;color:var(--tx-muted);font-size:var(--fs-md);font-weight:600;line-height:1.55;background:#fff;border:1.5px dashed ${C.line};border-radius:16px;max-width:520px;margin:0 auto}
.k2-ph-ic{width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${C.primPale};border:1px solid ${C.primSoft};font-size:var(--fs-3xl)}
.k2-empty{display:flex;flex-direction:column;align-items:center;gap:10px;padding:28px 18px;text-align:center;color:var(--tx-muted);font-size:var(--fs-md);font-weight:600;line-height:1.5}
.k2-empty-ic{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${C.primPale};border:1px solid ${C.primSoft};font-size:var(--fs-3xl)}
/* ⛽ Kraftstoff & Tankbelege im Baustellenkasten (Dossier chantier, lecture seule) */
.k2-fuel{padding:2px 16px 14px}
.k2-fuelsum{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 13px;background:${C.primPale};border:1px solid ${C.primSoft};border-radius:10px;font-size:var(--fs-md);color:${C.ink}}
.k2-fuelsum b{font-weight:900;color:${C.primDeep}}
.k2-fuelsum-l{font-size:var(--fs-xxs);text-transform:uppercase;letter-spacing:.5px;color:var(--tx-muted);font-weight:800}
.k2-fuelsum-sep{color:var(--tx-muted)}
.k2-fuelsum .fns{margin-left:auto}
.k2-tblist{list-style:none;margin:9px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.k2-tblist li{padding:8px 12px;background:#fff;border:1px solid ${C.line};border-left:3px solid ${C.amber};border-radius:9px;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body)}
.k2-tb-ma{font-weight:800;color:${C.ink}}
.k2-tb-note{color:var(--tx-body)}
[data-theme=dark] .k2-tblist li{background:#161C26;border-color:#28323F;border-left-color:${C.amber}}
.bcard.k2{scroll-margin-top:12px}

/* ---------- Matrix ---------- */
.matrix-scroll{overflow:auto;background:#fff;border-radius:var(--r2);border:1px solid ${C.line};box-shadow:var(--sh)}
.matrix{border-collapse:collapse;font-size:var(--fs-sm);min-width:100%}
.matrix th,.matrix td{border:1px solid ${C.lineSoft};text-align:center;padding:0}
.matrix .stick{position:sticky;left:0;background:${C.shell};color:#fff;text-align:left;padding:8px 12px;font-weight:800;z-index:2;min-width:168px}
.matrix thead .stick{z-index:3}
.kwcol{background:${C.shell2};color:#fff;font-weight:800;padding:7px 6px;cursor:pointer;white-space:nowrap;font-size:var(--fs-xs);min-width:64px}
.kwcol small{display:block;color:#8894A2;font-size:var(--fs-3xs);margin-top:3px}.kwcol:hover{background:${C.prim}}
.mcell{height:42px;min-width:54px;vertical-align:middle;line-height:1.15}
.mcell.has b{display:block;font-size:var(--fs-md)}.mcell.has span{display:block;font-size:var(--fs-3xs);opacity:.75}
.mcell.tot{background:${C.lineSoft};font-weight:800;color:var(--tx-muted)}
.totrow .stick{background:${C.prim};color:#221A08}
.sumcol{background:${C.lineSoft};font-weight:900;color:var(--tx-gold);padding:6px 10px;position:sticky;right:0;min-width:70px}

/* ---------- WhatsApp ---------- */
.wa-card{background:#fff;border-radius:var(--r2);margin-bottom:14px;overflow:hidden;border:1.5px solid ${C.line};box-shadow:var(--sh)}
.wa-card.sent{border-color:#BBD8BD;background:linear-gradient(180deg,#fff,#F7FBF7)}
.wa-head{padding:13px 17px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid ${C.lineSoft}}
.wa-name{font-size:var(--fs-lg);font-weight:900}.wa-meta{font-size:var(--fs-sm);color:var(--tx-muted);margin-top:3px}
.conf-badge{background:${C.greenSoft};color:${C.green};font-size:var(--fs-xxs);font-weight:900;padding:3px 9px;border-radius:10px;margin-left:8px;vertical-align:middle}
.wa-btns{display:flex;gap:8px}
.btn-wa{display:inline-flex;align-items:center;gap:7px;background:#25D366;color:#0A2E1F;padding:10px 14px;border-radius:11px;font-weight:900;font-size:var(--fs-md);box-shadow:0 4px 12px rgba(37,211,102,.35)}
.wa-msg{background:${C.lineSoft};margin:0;padding:13px 17px;font-size:var(--fs-sm);line-height:1.6;font-family:inherit;white-space:pre-wrap;color:${C.ink2}}

/* ---------- Anträge ---------- */
.antrag-row{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid ${C.lineSoft}}
.antrag-ic{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:var(--fs-xl);color:#fff;flex-shrink:0}
.antrag-ic.sm{width:30px;height:30px;border-radius:9px;font-size:var(--fs-lg)}
/* .antrag-ic portait sa couleur EN LIGNE dans le JSX ; le bleu de la maison
   devient une classe, comme ses soeurs. Blanc sur le bleu de la maison : 6,1:1. */
.antrag-ic.blau{background:${C.blue}}
.antrag-body{flex:1}.antrag-t{font-size:var(--fs-lg)}.antrag-d{font-size:var(--fs-md);color:${C.ink2};margin-top:3px}
.antrag-m{font-size:var(--fs-xs);color:var(--tx-muted);margin-top:4px}
.antrag-btns{display:flex;gap:8px}
.antrag-btns .ok{background:${C.green};color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:800;font-size:var(--fs-sm)}
.antrag-btns .no{background:#fff;color:${C.red};border:1.5px solid #EACBCB;padding:9px 14px;border-radius:10px;font-weight:800;font-size:var(--fs-sm)}
.stpill{font-size:var(--fs-xxs);font-weight:900;padding:5px 11px;border-radius:11px;text-transform:uppercase}
.stpill.g{background:${C.greenSoft};color:${C.green}}.stpill.r{background:${C.redSoft};color:${C.red}}
.param-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}

/* ---------- MA App ---------- */
.maapp{max-width:520px;margin:0 auto;min-height:100vh;display:flex;flex-direction:column;background:${C.paper}}
.mahead{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(14px + env(safe-area-inset-top)) 16px 14px;background:${C.shell};position:sticky;top:0;z-index:20}
.mahead-l{display:flex;gap:12px;align-items:center}
.av{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,${C.prim},${C.primDeep});color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:var(--fs-lg)}
.ma-name{color:#fff;font-size:var(--fs-xl);font-weight:900}.ma-sub{color:${C.primSoft};font-size:var(--fs-xxs);font-weight:700}
.macontent{flex:1;padding:14px 14px 130px}
/* n°303 · Wortlaut 162 — le MOT de la vue empruntée. Il tient tout en haut de
   l'ecran, il ne cache rien, et il dit ou l'on agit : sur son propre ecran. */
.ma-nurlesen{display:flex;flex-direction:column;gap:4px;margin:0 0 12px;padding:10px 12px;border-radius:12px;
  background:#F3F1E9;border:1px solid #E2D9BD;color:${C.ink}}
.ma-nurlesen b{font-size:var(--fs-sm);font-weight:900;letter-spacing:.2px}
.ma-nurlesen span{font-size:var(--fs-xxs);font-weight:600;line-height:1.45;color:var(--tx-muted)}
.filebtn.is-gesperrt{opacity:.5;cursor:not-allowed}
/* PROPRIETAIRE : coquille (App). La barre d onglets appartient au cadre de
   l app — aucune grammaire de module ne la redefinit. */
.tabbar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:520px;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-top:1px solid ${C.line};display:flex;z-index:30;padding-bottom:env(safe-area-inset-bottom)}
.tabbar button{flex:1;background:none;border:none;display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 0 8px;color:${C.slate2};font-size:var(--fs-xxs);font-weight:800}
.tabbar button.on{color:${C.prim}}
.tabbar button.on svg{filter:drop-shadow(0 2px 5px rgba(47,115,119,.4))}
.ma-week{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.ma-hsum{font-size:var(--fs-sm);font-weight:800;color:var(--tx-muted)}
.next-card{border-radius:var(--r2);padding:14px 16px;color:#fff;background:linear-gradient(135deg,${C.shell2},${C.shell});box-shadow:var(--sh2);margin-bottom:10px}
.next-card.d1,.next-card.today{background:linear-gradient(135deg,#7A1A1A,${C.red})}
.next-card.d3{background:linear-gradient(135deg,#9A4E17,${C.amber})}
.next-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.next-kick{font-size:var(--fs-3xs);font-weight:900;letter-spacing:1.4px;color:rgba(255,255,255,.8)}
.next-count{font-size:var(--fs-sm);font-weight:800;color:${C.primSoft}}
.next-main{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:7px;flex-wrap:wrap}
.next-main b{font-size:var(--fs-xl)}.next-main span{font-size:var(--fs-sm);opacity:.9}
.next-psa{margin-top:9px;font-size:var(--fs-sm);background:rgba(255,255,255,.14);padding:8px 10px;border-radius:10px;line-height:1.4}
.next-psa.soft{background:rgba(255,255,255,.1)}
.wecker-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}
.btn-ics,.btn-notif{border:none;border-radius:14px;padding:12px;font-weight:900;font-size:var(--fs-sm);text-align:left;line-height:1.25}
.btn-ics{background:linear-gradient(180deg,${C.primSoft},${C.prim});color:#221A08;box-shadow:0 6px 16px rgba(194,154,75,.35)}
.btn-notif{background:#fff;border:1.5px solid ${C.line};color:${C.ink}}
.btn-notif.on{border-color:${C.green};color:${C.green}}
.btn-ics small,.btn-notif small{display:block;font-weight:600;font-size:var(--fs-xxs);opacity:.75;margin-top:3px}
.autochip{background:${C.lilacSoft};color:${C.lilac};padding:10px 14px;border-radius:12px;font-size:var(--fs-sm);font-weight:700;margin-bottom:10px}
.mdays{}
.mday{margin-bottom:12px}.mday.off{opacity:.5}
.mday-h{display:flex;align-items:center;gap:10px;padding:4px 2px 7px}
.mday-date{width:38px;height:38px;border-radius:12px;background:#fff;border:1.5px solid ${C.line};display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.mday-date b{font-size:var(--fs-lg)}.mday-date em{font-size:var(--fs-3xs);color:var(--tx-muted);font-style:normal;font-weight:800}
.mday.today .mday-date{background:${C.prim};border-color:${C.prim}}
.mday.today .mday-date b,.mday.today .mday-date em{color:#fff}
.mday-name{font-size:var(--fs-sm);font-weight:900;text-transform:uppercase}
.today-dot{background:${C.prim};color:#221A08;font-size:var(--fs-3xs);font-weight:900;padding:2px 7px;border-radius:8px;margin-left:8px;font-style:normal}
.frei{color:${C.slate2};font-style:italic;font-size:var(--fs-sm);margin-left:auto}
.mcard{background:#fff;border-radius:var(--r);padding:13px;margin-bottom:8px;border:1px solid ${C.line};border-left:4px solid ${C.prim};box-shadow:var(--sh)}
.mc-t{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:7px;gap:10px}
.mc-t b{font-size:var(--fs-lg)}.mc-time{font-size:var(--fs-md);font-weight:900;color:${C.prim};white-space:nowrap;font-variant-numeric:tabular-nums}
.mc-r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mc-k{font-size:var(--fs-sm);color:var(--tx-muted)}
.mc-kollegen{margin-top:8px;font-size:var(--fs-xs);color:var(--tx-muted);font-weight:600}
.mc-hinweis{margin-top:8px;background:${C.primPale};color:var(--tx-gold);border-radius:10px;padding:8px 10px;font-size:var(--fs-sm);font-weight:700}
.ma-warn{margin-top:8px;background:${C.redSoft};color:${C.red};border-radius:10px;padding:8px 10px;font-size:var(--fs-sm);font-weight:800}
.mc-acc{margin-top:9px;border-top:1px dashed ${C.line};padding-top:8px}
.acc{width:100%;background:${C.lineSoft};border:none;border-radius:10px;padding:9px 11px;font-size:var(--fs-sm);font-weight:800;display:flex;align-items:center;gap:8px;margin-top:6px;color:${C.ink}}
.acc i{font-style:normal;background:${C.shell};color:${C.primSoft};font-size:var(--fs-3xs);padding:1px 7px;border-radius:8px}
.acc .chev{margin-left:auto;transition:transform .15s;color:var(--tx-muted)}
.acc.open .chev{transform:rotate(180deg)}
.acc-list{margin:6px 0 2px;padding:2px 0 2px 6px;list-style:none}
.acc-list li{font-size:var(--fs-sm);padding:5px 8px 5px 24px;position:relative;line-height:1.4}
.acc-list li:before{content:"☐";position:absolute;left:4px;color:${C.prim};font-weight:900}
.acc-list.safe li:before{content:"›";color:${C.prim}}
.cbar{position:fixed;bottom:calc(58px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:100%;max-width:520px;padding:12px 14px;background:linear-gradient(transparent,${C.paper} 30%);z-index:25}
.cbtn{width:100%;background:linear-gradient(180deg,#3a7d3f,${C.green});color:#fff;border:none;padding:14px;border-radius:14px;font-size:var(--fs-lg);font-weight:900;box-shadow:0 8px 22px rgba(47,107,51,.35)}
.cbtn:disabled{background:${C.slate2};box-shadow:none}
.cok{width:100%;background:#fff;color:${C.green};border:2px solid ${C.green};padding:12px;border-radius:14px;font-size:var(--fs-lg);font-weight:900;text-align:center}
.konto .kpis{grid-template-columns:repeat(2,1fr);margin-bottom:14px}
.spark{width:100%;display:block}
.spark-legend{display:flex;justify-content:space-between;font-size:var(--fs-xxs);color:var(--tx-muted);font-weight:700;margin-top:4px}
.antr-btns{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.antr-btns.big{margin-bottom:14px}
.antr-btns button{background:#fff;border:1.5px solid ${C.line};border-radius:14px;padding:14px 6px;font-size:var(--fs-3xl);display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .13s,border-color .13s;box-shadow:var(--sh)}
.antr-btns button:hover{transform:translateY(-1px);border-color:${C.prim}}
.antr-btns span{font-size:var(--fs-xs);font-weight:800;color:${C.ink}}
.antr-list{background:#fff;border:1px solid ${C.line};border-radius:var(--r2);padding:6px 14px;box-shadow:var(--sh)}
.antr-item{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid ${C.lineSoft};font-size:var(--fs-sm)}
.antr-item:last-child{border-bottom:none}
.antr-detail{display:block;color:var(--tx-muted);font-size:var(--fs-xs);margin-top:2px}
.st-chip{font-size:var(--fs-3xs);font-weight:900;padding:4px 9px;border-radius:10px;text-transform:uppercase}
.st-chip.eingereicht{background:${C.amberSoft};color:${C.amber}}
.st-chip.genehmigt{background:${C.greenSoft};color:${C.green}}
.st-chip.abgelehnt{background:${C.redSoft};color:${C.red}}
.prof-row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid ${C.lineSoft};font-size:var(--fs-md)}
.prof-row span{color:var(--tx-muted);font-weight:600}
.modal-bg{position:fixed;inset:0;background:rgba(16,19,25,.55);display:flex;align-items:center;justify-content:center;z-index:50;backdrop-filter:blur(3px);padding:14px;box-sizing:border-box}
.modal{background:#fff;border-radius:22px;width:100%;max-width:520px;max-height:92vh;overflow:auto;animation:flIn .26s cubic-bezier(.2,.9,.3,1.15)}
/* UPDATE 2 · 29.09.2026 (clause 219) — LA SEULE RÈGLE DE STYLE DE LA MISSION B4.
   Le panneau de Schicht et l'aperçu d'import portent des tableaux et des
   champs longs ; 520 px les coupait en colonnes d'un mot. Seule max-width
   change : le width:100% d'au-dessus garde la pleine largeur du téléphone,
   et .modal-bg garde sa gouttière de 14 px — sous 430 px rien ne déborde,
   parce qu'aucune largeur EN PIXELS n'est imposée ici.
   (Aucun accent grave dans ce fichier : il refermerait le gabarit.) */
.modal.modal-weit{max-width:880px}
@keyframes up{from{transform:translateY(30px);opacity:.6}to{transform:none;opacity:1}}
.modal-h{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid ${C.lineSoft};font-size:var(--fs-xl)}
.modal-x{margin-left:auto;background:none;border:none;font-size:var(--fs-4xl);color:var(--tx-muted);line-height:1}
.modal-b{--modal-b-oben:16px;padding:var(--modal-b-oben) 18px 24px;display:flex;flex-direction:column}
.modal-b .btn-prim{margin-top:14px}

/* ---------- Print ---------- */
@media print{
 .no-print,.side,.mainbar,.toasts{display:none!important}
 .print-only{display:inline!important}
 .shell{display:block}.content{padding:0;max-width:none}
 .table-scroll{max-height:none!important;overflow:visible!important}
 .table-scroll thead th{position:static!important}
 .app-bg{background:#fff}
 .print-title{display:block;font-size:var(--fs-xl);font-weight:900;margin-bottom:12px}
 .bcard{box-shadow:none;border:1px solid #bbb;break-inside:avoid}
 .edday{border-bottom:1px solid #ddd}
}

/* ---------- Responsive ---------- */
@media(max-width:1020px){.shell{grid-template-columns:200px 1fr}.kpis.big{grid-template-columns:repeat(4,1fr)}.cock-cols{grid-template-columns:1fr}}
@media(max-width:820px){
 .login{grid-template-columns:1fr}.lg-brand{padding:34px 24px}.lg-brand h1{font-size:42px}
 .shell{grid-template-columns:1fr}
 /* Ici vivait une règle ".side{position:fixed;bottom:0;top:auto;height:auto;width:100%;flex-direction:row;…}"
    (barre de navigation en bas d'écran). Retirée le 23.09.2026 : code mort. L'aside est toujours rendu avec les
    deux classes "side no-print" (App.jsx), et sur toute la plage 0 à 820 px la règle ".side.no-print" du tiroir,
    dans le bloc @media(max-width:1020px) plus bas, la supplantait entièrement : elle pose les dix mêmes propriétés
    avec deux classes contre une, plus !important sur position et flex-direction, sous une requête qui ne dépend
    que de la largeur. Morte depuis l'arrivée du tiroir mobile (commit e0c31dca). Vérifié hors ligne par simulation
    de cascade (93 largeurs de 240 à 1100 px, tiroir ouvert et fermé, thème clair et sombre) : aucune valeur
    calculée ne change ; témoin positif, retirer le tiroir en change 5 560. */
 /* 23.09.2026 : ici vivaient aussi cinq règles de l'ancienne barre du bas, retirées comme code mort :
    ".side-brand,.side-foot .mode-pill,.side-out span{display:none}", ".side-nav{flex-direction:row;…}",
    ".side-nav button.on:before{…bottom:0;height:3px}", ".side-foot{flex-direction:row;padding:0}" et
    ".side-out{border:none;padding:8px}". Le tiroir, dans le second bloc @media(max-width:1020px) plus bas,
    les supplante toutes (!important ou deux classes contre une), et le "flex-direction:row" du pied reste posé
    par la règle ".side-foot" du premier bloc 1020px. Preuve dans un vrai navigateur (page de banc, iframes de
    320 à 1280 px, tiroir ouvert et fermé, thème clair et sombre) : retirées ensemble avec les six du bloc
    1020px, aucune propriété calculée ni aucun rectangle ne change ; témoins positifs vivants. La règle
    ".side-nav button" qui suit RESTE : elle donne encore min-width:58px aux en-têtes de groupe (.side-grp-h). */
 .side-nav button{flex-direction:column;gap:3px;font-size:var(--fs-3xs);padding:7px 6px;min-width:58px}
 .content{padding:16px 14px 96px}
 .kpis,.kpis.big{grid-template-columns:repeat(2,1fr)}
 .param-grid{grid-template-columns:1fr}
 .edpers{padding-left:0}.addweek{margin-left:0;width:100%}
 .mainbar{padding:12px 14px}
}

/* ===== V8 ===== */
/* Logo COULEUR d'origine (train Josan-Bahnbetrieb) sur pastille blanche pour
   rester lisible sur le fond navy (Wortlaut 18.07 : « ce logo entièrement »). */
.logo-chip{background:#fff;border-radius:12px;padding:6px 12px;display:inline-flex;align-items:center;
  box-shadow:0 5px 16px -7px rgba(6,20,38,.55),inset 0 0 0 1px rgba(194,154,75,.3)}
.logo-chip img{display:block}
.av-img{border-radius:13px;object-fit:cover;display:block;background:#fff}
.q-chip{display:inline-block;background:rgba(255,255,255,.14);color:#fff;font-weight:800;font-size:var(--fs-sm);padding:6px 14px;border-radius:999px;margin:12px 0 4px;letter-spacing:.4px}
.q-mini{font-size:var(--fs-3xs);font-weight:800;letter-spacing:1px;color:${C.sky};padding:2px 18px 10px}
.side-brand{padding:16px 18px 4px}
.side-grp{margin-bottom:4px}
.side-grp-l{font-size:var(--fs-3xs);letter-spacing:1.3px;color:#51678A;font-weight:800;padding:12px 18px 5px}
.mainbar-t{font-weight:900;font-size:var(--fs-lg);color:${C.ink};letter-spacing:.2px}
.kpi-row{display:flex;align-items:center;justify-content:space-between}
.kic{opacity:.5}
.lg-logo{margin-bottom:16px}
.lg-div{height:1px;background:${C.line};margin:18px 0 14px}
.lg-src{display:flex;gap:10px;flex-wrap:wrap}
.errbox{background:${C.redSoft};color:${C.red};font-size:var(--fs-sm);font-weight:700;padding:9px 12px;border-radius:10px;margin:4px 0 10px}
.seg2{display:inline-flex;background:${C.lineSoft};border-radius:12px;padding:3px;gap:3px}
.seg2 button{border:none;background:transparent;padding:9px 16px;border-radius:9px;font-weight:800;font-size:var(--fs-sm);color:var(--tx-muted);cursor:pointer;font-family:inherit}
.seg2 button.on{background:#fff;color:var(--tx-gold);box-shadow:0 1px 5px rgba(10,27,46,.14)}
.seg2.wide{display:flex;width:100%;margin-bottom:12px}
.seg2.wide button{flex:1}
.mp{display:inline-flex;align-items:center;gap:8px}
.mp.center{display:flex;justify-content:center;margin-bottom:14px}
.mp button{width:34px;height:34px;border-radius:10px;border:1.5px solid ${C.line};background:#fff;font-size:var(--fs-xl);cursor:pointer;color:${C.ink};font-weight:800}
.mp button:disabled{opacity:.3;cursor:default}
.mp-l{font-weight:900;font-size:var(--fs-lg);color:${C.ink};min-width:160px;text-align:center}
.sakra-chip{display:inline-flex;align-items:center;background:#FFF3CF;color:var(--tx-gold);font-weight:900;font-size:var(--fs-xxs);padding:3px 8px;border-radius:9px;letter-spacing:.3px}
.ed-line2{display:flex;gap:8px;margin:-2px 0 10px;padding-left:88px}
.ed-line2 .grow{flex:1;min-width:120px}
.st-big{display:inline-block;margin:4px 8px 4px 0;padding:8px 13px;border-radius:10px;font-size:var(--fs-sm);font-weight:700}
.st-big.g{background:${C.greenSoft};color:${C.green}}.st-big.a{background:${C.amberSoft};color:${C.amber}}
.st-big.r{background:${C.redSoft};color:${C.red}}.st-big.n{background:${C.lineSoft};color:${C.slate}}
.msgs-layout{display:grid;grid-template-columns:280px 1fr;gap:14px;align-items:start}
.msgs-list{background:#fff;border:1px solid ${C.line};border-radius:16px;overflow:hidden}
.msgs-item{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border:none;border-bottom:1px solid ${C.lineSoft};background:#fff;cursor:pointer;text-align:left;font-family:inherit}
.msgs-item:last-child{border-bottom:none}
.msgs-item.on{background:${C.primPale}}
.mi-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.mi-body b{font-size:var(--fs-md);color:${C.ink}}
.mi-body em{font-style:normal;font-size:var(--fs-xs);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.msg-thread{background:#fff;border:1px solid ${C.line};border-radius:16px;padding:14px;display:flex;flex-direction:column;min-height:440px}
.bubbles{flex:1;overflow:auto;max-height:56vh;display:flex;flex-direction:column;gap:8px;padding:4px 2px}
/* PROPRIETAIRE : kommunikation (fil de messages). Toute autre grammaire qui
   veut une bulle passe par ces classes — elle ne les redefinit pas. */
.bub{max-width:80%;background:${C.lineSoft};border-radius:14px 14px 14px 4px;padding:9px 12px;align-self:flex-start}
/* 05.09 : blanc sur l or plein (#B0893C) lisait 3,2:1 — sous la loi. Meme
   famille, un cran plus clair, et l encre de la maison par-dessus : 7,8:1. */
.bub.me{background:${C.primSoft};color:${C.ink};border-radius:14px 14px 4px 14px;align-self:flex-end}
.bub-t{font-size:var(--fs-md);line-height:1.45;white-space:pre-wrap;word-break:break-word}
.bub-m{font-size:var(--fs-3xs);opacity:.65;margin-top:3px;font-weight:700}
.bub-n{display:flex;align-items:center;gap:6px;font-size:var(--fs-xxs);font-weight:800;color:${C.primDeep};margin-bottom:4px}
.chat-input{display:flex;gap:8px;margin-top:10px}
.chat-input .inp{flex:1;margin:0}
/* 01.10.2026 · Wortlaut 318 — CETTE REGLE N A PLUS BESOIN DE FORCER LA
   CASCADE. Elle portait DEUX fois la cascade forcee, uniquement pour defaire
   le width:100% que .btn-prim prenait d office ; le defaut etant corrige a la
   racine, les deux tombent, et le plafond de la maison descend d autant.
   ET SA CIBLE ATTEINT ENFIN LE POUCE : sans rembourrage vertical, ce bouton
   mesurait DIX-HUIT pixels de haut — mesure a l ecran, a 1 440 px comme a
   375 — pour une regle de maison qui en exige quarante-quatre. Le defaut est
   anterieur a ce lot ; il se ferme ici parce qu on ne laisse pas un rouge
   derriere soi. */
.sendbtn{width:auto;padding:0 16px;min-height:var(--tap);display:flex;align-items:center;justify-content:center}
.chatwrap{max-width:780px;margin:0 auto}
.team-strip{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px}
.team-pill{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid ${C.line};border-radius:999px;padding:3px 10px 3px 4px;font-size:var(--fs-xs);font-weight:700;color:${C.ink}}
.team-pill em{font-style:normal}
/* P6 — Chat par Schicht (liste des Schichten = fils de discussion) */
.chat-schichtliste{display:flex;flex-direction:column;gap:10px}
.chat-schicht-karte{display:flex;flex-direction:column;gap:6px;text-align:left;width:100%;background:#fff;border:1px solid ${C.line};border-radius:14px;padding:12px 14px;cursor:pointer;font-family:inherit;transition:box-shadow .15s,border-color .15s}
.chat-schicht-karte:hover{border-color:${C.prim};box-shadow:0 3px 12px rgba(16,24,38,.10)}
/* 12.09.2026 — LE COURRIER DES MITARBEITER (ordre de Wilfrid : écrire à une
   Abteilung, et un écran de réception côté Disposition). */
.chat-abt{margin-bottom:14px;padding:12px 14px;border:1px solid ${C.line};border-radius:16px;background:${C.card}}
.chat-abt-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;margin-bottom:10px}
.chat-abt-h b{font-size:var(--fs-lg);color:${C.ink}}
.chat-abt-gitter{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.chat-abt-karte{display:flex;align-items:center;gap:9px;text-align:left;width:100%;background:#fff;
  border:1px solid ${C.line};border-radius:12px;padding:9px 11px;cursor:pointer;position:relative}
.chat-abt-karte:hover{border-color:${C.prim};box-shadow:0 3px 12px rgba(16,24,38,.10)}
.chat-abt-karte.neu{border-color:${C.prim};background:${C.skyPale}}
.chat-abt-karte.archiv{opacity:.72}
.cak-ic{font-size:var(--fs-2xl);line-height:1}
.cak-txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.cak-txt b{font-size:var(--fs-md);color:${C.ink}}
.cak-txt small{font-size:var(--fs-xxs);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:22ch}
.chat-abt-archiv{margin-top:10px}
.chat-abt-archiv summary{cursor:pointer;font-size:var(--fs-sm);font-weight:800;color:var(--tx-muted);padding:4px 0}
.chat-post-zeile{display:flex;align-items:stretch;gap:8px}
.chat-post-zeile .chat-schicht-karte{flex:1;min-width:0}
.chat-post-zeile>.btn-ghost{flex:0 0 auto;align-self:center;white-space:nowrap}
.chat-schicht-karte.neu{border-color:${C.prim}}
.chat-schicht-karte.archiv{opacity:.72;background:${C.paper}}
[data-theme=dark] .chat-abt{background:#1B222D;border-color:#28323F}
[data-theme=dark] .chat-abt-karte{background:#151B24;border-color:#28323F}
[data-theme=dark] .cak-txt b{color:#D8DFE9}
.csk-head{display:flex;align-items:center;gap:8px}
.csk-bst{font-weight:900;font-size:var(--fs-lg);color:${C.primDeep};flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.csk-tag{font-size:var(--fs-3xs);font-weight:900;letter-spacing:.4px;text-transform:uppercase;padding:2px 8px;border-radius:999px}
.csk-tag.aktiv{background:#E9F3EA;color:${C.green}}
.csk-tag.archiv{background:${C.lineSoft};color:var(--tx-muted)}
.csk-badge{min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:${C.red};color:#fff;font-size:var(--fs-xxs);font-weight:900;display:inline-flex;align-items:center;justify-content:center}
.csk-meta{font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted)}
.csk-team{display:flex;flex-wrap:wrap;gap:5px}
.csk-pill{display:inline-flex;align-items:center;gap:5px;background:${C.lineSoft};border-radius:999px;padding:2px 9px 2px 3px;font-size:var(--fs-xs);font-weight:700;color:${C.ink}}
.chat-fil-head{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.cfh-titel{display:flex;flex-direction:column;line-height:1.25;flex:1;min-width:0}
.cfh-titel b{font-size:var(--fs-lg);color:${C.primDeep};overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cfh-titel .fns{font-size:var(--fs-xs)}
.chat-team-strip .chat-team-pill{cursor:pointer;border:1px solid ${C.line};background:#fff;font-family:inherit}
.chat-team-strip .chat-team-pill:hover{border-color:${C.prim}}
.chat-team-pill .ctp-msg{opacity:.65;font-size:var(--fs-sm);margin-left:2px}
.chat-team-strip,.chat-team-liste{margin-bottom:10px}
.chat-team-liste{display:flex;flex-direction:column;gap:8px}
.chat-team-zeile{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.chat-team-zeile .chat-team-pill{cursor:pointer;border:1px solid ${C.line};background:#fff;font-family:inherit;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px}
.chat-team-zeile .chat-team-pill:hover{border-color:${C.prim}}
.cfh-contact{flex:0 0 auto}
[data-theme=dark] .chat-team-zeile .chat-team-pill{background:#1B222D;border-color:#28323F}
.chat-datei{font-weight:700;opacity:.85}
.lohn-form{display:grid;grid-template-columns:1fr 150px 1fr auto;gap:10px;align-items:center}
.filebtn{justify-content:center;cursor:pointer}
.filebtn.full{width:100%;margin:4px 0 10px}
.tbl.loehne input.lohn,.inp.lohn{width:56px;padding:6px;text-align:right;font-variant-numeric:tabular-nums} /* R5 : la classe lohn tient partout */
.tbl.loehne th small{display:block;font-size:var(--fs-3xs);font-weight:700;opacity:.65}
.geld-hero{background:linear-gradient(135deg,${C.primDeep},${C.prim});border-radius:18px;padding:22px;color:#fff;text-align:center;margin-bottom:14px;box-shadow:0 10px 26px rgba(0,72,144,.28)}
.gh-l{font-size:var(--fs-xxs);font-weight:800;letter-spacing:1.3px;opacity:.85}
.gh-v{font-size:38px;font-weight:900;margin:6px 0 2px}
.gh-m{font-size:var(--fs-sm);opacity:.92;font-weight:600}
.prof-photo{display:flex;align-items:center;gap:16px}
.tab-badge{position:absolute;top:5px;right:calc(50% - 24px);background:${C.red};color:#fff;font-size:var(--fs-3xs);font-weight:900;min-width:15px;height:15px;border-radius:8px;display:flex;align-items:center;justify-content:center;padding:0 4px;font-style:normal}
.tabbar button{position:relative}
.antr-btns.four{grid-template-columns:repeat(2,1fr)}
.mahead-l{display:flex;align-items:center;gap:11px}
.mahead-r{display:flex;align-items:center;gap:10px}
.mc-line{font-size:var(--fs-sm);color:var(--tx-body);margin-top:5px}
/* n°64 — LE TREFFPUNKT QUI DÉBORDAIT. Une URL de carte n'a aucune espace :
   sans césure explicite elle sort de son cadre et pousse tout le reste, sur
   les six écrans qui l'affichent. Le lien est désormais réduit à un mot
   (voir lib/treffpunkt.js) ; ceci reste le filet pour un texte libre long. */
.tp-zeile{overflow-wrap:break-word;word-break:break-word;min-width:0}
.tp-link{margin-left:6px;white-space:nowrap;text-decoration:underline;font-weight:700}
.mc-sakra{margin-top:6px;background:#FFF3CF;color:#7a5f12;font-size:var(--fs-sm);font-weight:700;padding:6px 10px;border-radius:9px}
.mc-sakra.self{background:linear-gradient(135deg,${C.primDeep},${C.prim});color:#fff}
.m-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:16px}
@media(max-width:980px){.ed-line2{padding-left:0;flex-wrap:wrap}.lohn-form{grid-template-columns:1fr 1fr}}

.psa-row{display:grid;grid-template-columns:150px 1fr 1fr;gap:10px;margin-bottom:12px;align-items:start}
.psa-fn{font-weight:900;font-size:var(--fs-sm);color:${C.ink};padding-top:8px}
.inp.ta{resize:vertical;min-height:64px;font-size:var(--fs-sm);line-height:1.55;font-family:inherit}
@media(max-width:1020px){
 .shell{grid-template-columns:1fr;display:block}
 .main{padding-bottom:86px}
 .content{padding-bottom:96px}
 /* Ici vivait une règle ".side{position:fixed;bottom:0;top:auto;left:0;right:0;z-index:60;…;overflow-x:auto;gap:4px}"
    (barre de navigation en bas d'écran, du premier commit). Retirée le 23.09.2026 : code mort, comme sa sœur du
    bloc @media(max-width:820px). L'aside est toujours rendu avec les deux classes "side no-print" (App.jsx), et
    dans ce même intervalle de largeur la règle ".side.no-print" du tiroir, dans le second bloc
    @media(max-width:1020px) plus bas, pose ses quatorze propriétés avec deux classes contre une (son
    "overflow:hidden" couvre "overflow-x"). Morte depuis l'arrivée du tiroir mobile (commit e0c31dca). Vérifié hors
    ligne par simulation de cascade (93 largeurs de 240 à 1100 px, tiroir ouvert et fermé, thème clair et sombre,
    raccourcis overflow, gap, padding et border décomposés) : aucune valeur calculée ne change ; témoin positif,
    retirer le tiroir en change 6 232. */
 /* 23.09.2026 : ici vivaient aussi six règles de l'ancienne barre du bas, retirées comme code mort :
    ".side-brand{display:none}", ".side-nav{display:flex;flex-direction:row;…}", ".side-grp{display:flex;margin:0}",
    ".side-grp-l{display:none}" (aucun élément ne porte cette classe), ".side-nav button{white-space:nowrap;…}"
    et ".mode-pill{display:none}" (la pastille n'est plus rendue nulle part). Le tiroir, dans le second bloc
    @media(max-width:1020px) plus bas, les supplantait toutes. Même preuve dans un vrai navigateur que pour les
    cinq du bloc 820px. La règle ".side-foot" qui suit RESTE : son align-items:center s'applique encore au pied
    du tiroir, et son flex-direction:row est désormais le seul à poser cette valeur sous 820 px. */
 .side-foot{display:flex;flex-direction:row;align-items:center;gap:6px;padding:0;border:none}
 .mainbar{flex-wrap:wrap;gap:8px}
 .kpis.big{grid-template-columns:repeat(2,1fr)}
 .cock-cols{grid-template-columns:1fr}
 .edday-h{flex-wrap:wrap}
 .lohn-form{grid-template-columns:1fr}
 .psa-row{grid-template-columns:1fr}
 .psa-fn{padding-top:0}
 .tbl{font-size:var(--fs-xs)}
 .matrix-scroll{max-width:100vw}
}
@media(max-width:620px){.gh-v{font-size:var(--fs-5xl)}.mp-l{min-width:120px}.wa-head{flex-direction:column;align-items:flex-start;gap:8px}}

.sec{border-radius:18px;box-shadow:0 10px 30px rgba(18,37,61,.05)}
.sec-h{letter-spacing:1.4px}
.kpi{border-radius:16px;box-shadow:0 6px 18px rgba(18,37,61,.05)}
.bcard,.wa-card,.msg-thread,.msgs-list{border-radius:18px;box-shadow:0 10px 30px rgba(18,37,61,.05)}
.btn-prim,.btn-dark,.btn-ghost,.btn-ics,.btn-wa{border-radius:12px}
.lg-brand{background:linear-gradient(160deg,${C.shell} 0%,${C.shell3} 100%)}
.geld-hero{background:linear-gradient(135deg,${C.ink} 0%,${C.prim} 130%)}
.side-nav button.on{box-shadow:inset 0 0 0 1px rgba(185,154,86,.35)}

/* ===== V10: Rollen & neue Ansichten ===== */
.role-chip{background:rgba(185,154,86,.16);border:1px solid rgba(185,154,86,.4);color:#D4BC85;font-size:var(--fs-xxs);font-weight:900;letter-spacing:.6px;text-transform:uppercase;padding:6px 10px;border-radius:9px;text-align:center;white-space:nowrap}
.role-desc{display:block;font-size:var(--fs-xxs);color:var(--tx-muted);font-weight:600;margin-top:3px;text-transform:none;letter-spacing:0;line-height:1.4}
.mat-mg{width:74px!important;text-align:right}
.zug-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
@media(max-width:1020px){.zug-grid{grid-template-columns:1fr}.role-chip{display:none}}

/* ===== V10.1: Themen, Kraftstoff, Finanzen, Lohn-Monat, MA breit ===== */
.topic-chip{display:inline-block;font-style:normal;color:#fff;font-size:var(--fs-3xs);font-weight:900;padding:2px 7px;border-radius:8px;margin-right:6px;text-transform:uppercase;letter-spacing:.4px;vertical-align:middle}
.tsel{flex:0 0 132px;width:132px}
.fuel-cols{display:grid;grid-template-columns:1.25fr .95fr;gap:16px;align-items:start}
.fuel-params{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;max-width:430px}
.fin-form{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center}
.fin-form .inp{width:auto;flex:1 1 132px;min-width:112px}
.mat-msg{display:flex;gap:8px;margin-top:10px;align-items:center}
.mat-msg .inp{flex:1}
.lm-row{cursor:pointer}
.lm-row:hover td{background:${C.lineSoft}}
.lm-det td{background:${C.skyPale};font-size:var(--fs-sm);border-bottom:1px solid #EFE7D2}
.btn-problem{background:${C.redSoft};border:1.5px solid #EACBCB;color:${C.red};font-weight:800;font-size:var(--fs-sm);border-radius:10px;padding:8px 12px;margin-top:9px;width:100%}
.btn-problem:hover{background:#F6DFDF}
@media(max-width:1100px){.fuel-cols{grid-template-columns:1fr}}




/* ===== V15 · PREMIUM REDESIGN ===== */
:root{--r:16px;--r2:20px;
 --sh:0 1px 2px rgba(13,18,28,.04),0 6px 24px rgba(13,18,28,.07);
 --sh2:0 14px 44px rgba(13,18,28,.16);
 --gold:linear-gradient(135deg,#D9B36A 0%,${C.prim} 55%,#A9823D 100%);
 --navy:linear-gradient(135deg,#101722 0%,#1B2740 60%,#233350 100%)}
::selection{background:rgba(194,154,75,.28)}
html{scrollbar-width:thin;scrollbar-color:#C6CDD6 transparent}
*::-webkit-scrollbar{width:9px;height:9px}
*::-webkit-scrollbar-thumb{background:#C6CDD6;border-radius:8px;border:2px solid transparent;background-clip:content-box}
:focus-visible{outline:2px solid rgba(194,154,75,.75);outline-offset:2px;border-radius:8px}
.app-bg{background-image:
 radial-gradient(1200px 520px at 88% -10%,rgba(194,154,75,.09),transparent 60%),
 radial-gradient(900px 460px at -10% 0%,rgba(38,80,115,.07),transparent 55%),
 linear-gradient(180deg,#F6F7F9,#F1F3F6)}
/* — Finitions globales — */
html{scroll-behavior:smooth}
/* — Sections / Karten — */
.sec{border-radius:var(--r2);border:1px solid rgba(19,26,38,.07);box-shadow:var(--sh);overflow:hidden;transition:box-shadow .22s}
.sec:hover{box-shadow:0 3px 6px rgba(13,18,28,.05),0 12px 34px rgba(13,18,28,.09)}
.sec-h{background:var(--navy);border-bottom:none;position:relative}
.sec-h:after{content:"";position:absolute;left:0;right:0;bottom:0;height:2.5px;background:linear-gradient(90deg,${C.primDeep},var(--gold) 42%,${C.primSoft});opacity:.95}
.sec-n{background:var(--gold);color:#221A08;border-radius:0 0 12px 0;font-size:var(--fs-sm);box-shadow:2px 2px 8px rgba(0,0,0,.18)}
.sec-t{letter-spacing:1.1px;font-size:var(--fs-sm);text-shadow:0 1px 2px rgba(0,0,0,.25)}
.sec-b{padding:17px 20px}
.sec-sub{padding:11px 20px 0;line-height:1.55}
/* — KPI — */
.kpi{border-radius:var(--r);border:1px solid rgba(19,26,38,.07);background:linear-gradient(180deg,#FFFFFF,#FBFBFC);transition:transform .18s,box-shadow .18s}
.kpi:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(13,18,28,.10)}
.kpi .ka{width:5px;border-radius:0 4px 4px 0}
.kv{font-size:var(--fs-3xl);letter-spacing:-.4px}
.kl{font-size:var(--fs-3xs);letter-spacing:.7px}
/* — Buttons — */
.btn-prim{background:var(--gold);border-radius:13px;letter-spacing:.3px;box-shadow:0 8px 22px rgba(194,154,75,.38),inset 0 1px 0 rgba(255,255,255,.4)}
.btn-prim:hover{transform:translateY(-1px);box-shadow:0 11px 28px rgba(194,154,75,.48),inset 0 1px 0 rgba(255,255,255,.4)}
.btn-prim:active{transform:translateY(0)}
.btn-dark{background:var(--navy);border-radius:13px;letter-spacing:.2px;box-shadow:0 6px 18px rgba(16,23,34,.28)}
.btn-dark:hover{transform:translateY(-1px);box-shadow:0 9px 24px rgba(16,23,34,.36)}
.btn-ghost{border-radius:13px;border:1.5px solid rgba(19,26,38,.13);background:rgba(255,255,255,.85)}
.btn-ghost:hover{border-color:${C.prim};color:${C.primDeep};transform:translateY(-1px)}
.linkbtn{font-weight:800;text-underline-offset:3px}
.linkbtn:hover{text-decoration:underline}
/* — Inputs — */
.inp{border-radius:12px;border:1.5px solid rgba(19,26,38,.13);background:rgba(255,255,255,.95);transition:border-color .15s,box-shadow .15s,background .15s}
.inp:hover{border-color:rgba(19,26,38,.24)}
.inp:focus{outline:none;border-color:${C.prim};box-shadow:0 0 0 4px rgba(194,154,75,.14);background:#fff}
.lbl{font-size:var(--fs-xxs);letter-spacing:.6px}
/* — Tabellen — */
.tbl th{font-size:var(--fs-3xs);letter-spacing:.8px;border-bottom:2px solid rgba(194,154,75,.35)}
[data-theme=dark] .table-scroll thead th{background:#1B222D;box-shadow:inset 0 -2px 0 rgba(194,154,75,.4)}
.tbl td{padding:9px 10px}
.tbl tbody tr{transition:background .12s}
.tbl tbody tr:hover td{background:rgba(194,154,75,.05)}
/* — Sidebar — */
.side{background:var(--navy);box-shadow:inset -1px 0 0 rgba(255,255,255,.05)}
/* Test final 10.08 · S-146 — LES TITRES DE SECTION ÉTAIENT SOUS LE SEUIL.
   Mesuré en thème sombre : rgb(104,120,140) sur rgb(20,25,34) = 3,9:1, pour un
   texte de 11,5 px — le seuil WCAG applicable est 4,5:1 (le seuil allégé de
   3:1 ne vaut qu'à partir de 18,66 px en gras). L'or PLEIN garde l'identité
   Atelier et monte à 6,7:1. C'est le menu : s'il se lit mal, tout le reste
   devient difficile à atteindre. */
.side-grp-l,.side .side-grp-l,.side-nav .side-grp-l{color:#C29A4B;letter-spacing:1.4px;font-size:var(--fs-3xs)}
.side-nav button{border-radius:12px;transition:background .16s,color .16s,transform .16s}
.side-nav button:hover{transform:translateX(2px)}
.side-nav button.on{background:linear-gradient(90deg,rgba(194,154,75,.22),rgba(194,154,75,.04));box-shadow:inset 0 0 0 1px rgba(194,154,75,.22)}
.side-nav button.on:before{background:var(--gold);width:3.5px;box-shadow:0 0 10px rgba(194,154,75,.6)}
.role-chip{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);border-radius:10px;padding:7px 10px;font-size:var(--fs-xs);color:#C9D2DD;font-weight:800}
.mainbar{backdrop-filter:blur(10px);background:rgba(246,247,249,.82);border-bottom:1px solid rgba(19,26,38,.07);position:sticky;top:0;z-index:15}
.mainbar-t{letter-spacing:.4px}
/* — Segmente / Chips — */
.seg2 button,.seg button{border-radius:10px;transition:all .15s}
.seg2 button.on{box-shadow:0 3px 10px rgba(16,23,34,.22)}
.wchip{border-radius:999px;font-weight:800;box-shadow:inset 0 0 0 1px rgba(0,0,0,.03)}
/* — Login pur & edel — */
.login{background:linear-gradient(120deg,#0E141D 0%,#15202F 45%,#1C2C44 100%)}
.lg-brand{background:transparent}
.lg-brand .lg-deco{background:radial-gradient(circle at 30% 30%,rgba(194,154,75,.35),transparent 62%);filter:blur(6px);animation:lgFloat 9s ease-in-out infinite alternate}
@keyframes lgFloat{from{transform:translate(0,0) scale(1)}to{transform:translate(26px,-18px) scale(1.08)}}
.lg-brand-in h1{font-size:44px;letter-spacing:-.5px;line-height:1.04;background:linear-gradient(120deg,#FFFFFF 30%,#E3C57F 85%);-webkit-background-clip:text;background-clip:text;color:transparent}
.lg-brand-in p{color:#9DA9B8;font-size:var(--fs-md);line-height:1.7}
.lg-kpis div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:10px 14px;backdrop-filter:blur(4px)}
.lg-kpis b{color:#E3C57F}
.lg-form{background:linear-gradient(180deg,rgba(246,247,249,.97),rgba(241,243,246,.97))}
.lg-card{border-radius:26px;border:1px solid rgba(19,26,38,.08);box-shadow:0 24px 70px rgba(10,16,26,.28);backdrop-filter:blur(8px);background:rgba(255,255,255,.94)}
.seg{border-radius:999px;padding:5px;background:rgba(19,26,38,.06)}
.seg button{border-radius:999px;letter-spacing:.2px}
.seg button.on{background:var(--navy)}
.lg-foot{letter-spacing:.5px}
.mode-badge{border-radius:999px}
/* — Modals: Premium-Hero wie Erst-Login — */
.modal-bg{backdrop-filter:blur(7px);background:rgba(10,15,24,.58)}
.modal{border-radius:24px;box-shadow:0 30px 80px rgba(8,14,24,.55);animation:flIn .3s cubic-bezier(.2,.9,.3,1.15)}
.modal-h{background:var(--navy);color:#fff;padding:20px 22px;border-bottom:none;position:relative;overflow:hidden;font-size:var(--fs-xl)}
.modal-h:before{content:"";position:absolute;width:220px;height:220px;border-radius:50%;right:-70px;top:-110px;background:radial-gradient(circle,rgba(194,154,75,.30),transparent 70%)}
.modal-h:after{content:"";position:absolute;left:0;right:0;bottom:0;height:2.5px;background:var(--gold)}
.modal-h b{letter-spacing:.2px;position:relative;flex:1 1 auto;min-width:0;overflow-wrap:break-word} /* F5 */
.modal-h .antrag-ic{width:44px;height:44px;border-radius:14px;font-size:var(--fs-3xl);box-shadow:0 6px 16px rgba(0,0,0,.3),inset 0 0 0 2px rgba(255,255,255,.18);position:relative}
.modal-h .m-x{color:rgba(255,255,255,.75);position:relative;font-size:var(--fs-3xl)}
.modal-h .m-x:hover{background:rgba(255,255,255,.12);color:#fff}
.modal>.lbl,.modal>div>.lbl{margin-top:12px}
.modal .lbl{color:var(--tx-muted)}
.modal>.inp,.modal>.row2,.modal>.hint,.modal>.filebtn,.modal>.linkbtn{margin-left:22px;margin-right:22px}
.modal>.lbl{margin-left:22px;margin-right:22px}
/* Les champs pleine largeur (width:100%) enfants directs du modal débordaient
   du cadre : 100% + 44px de marges. On retranche les marges pour qu'ils tiennent. */
.modal>.inp,.modal>.filebtn.full{width:calc(100% - 44px)}
.modal>.m-actions{margin:18px 0 0;padding:14px 22px calc(16px + env(safe-area-inset-bottom));border-top:1px solid rgba(19,26,38,.07);background:linear-gradient(180deg,rgba(246,247,249,.6),rgba(241,243,246,.9))}
.m-actions .btn-prim{background:var(--gold);min-width:150px}
@media(min-width:720px){
 .modal-bg{align-items:center}
 .modal{border-radius:24px;max-width:500px}
 .modal{animation:flIn .3s cubic-bezier(.2,.9,.3,1.15)}
}
/* — MA-App — */
.mahead{background:var(--navy);box-shadow:0 4px 20px rgba(10,16,26,.25)}
.ma-name{letter-spacing:.2px}
.macontent{padding-top:18px}
.tabbar{background:rgba(255,255,255,.88);backdrop-filter:blur(16px);border-top:1px solid rgba(19,26,38,.08);box-shadow:0 -8px 30px rgba(13,18,28,.08)}
.tabbar button{transition:color .15s,transform .15s}
.tabbar button.on{transform:translateY(-2px)}
.tabbar button.on:after{content:"";display:block;width:5px;height:5px;border-radius:50%;background:${C.prim};margin:2px auto 0;box-shadow:0 0 8px rgba(194,154,75,.8)}
.mcard{border-radius:var(--r2);border:1px solid rgba(19,26,38,.08);box-shadow:var(--sh);transition:transform .18s,box-shadow .18s}
.mcard:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(13,18,28,.11)}
.geld-hero{border-radius:var(--r2);background:var(--navy);position:relative;overflow:hidden}
.geld-hero:before{content:"";position:absolute;width:280px;height:280px;border-radius:50%;right:-90px;top:-130px;background:radial-gradient(circle,rgba(194,154,75,.32),transparent 70%)}
.geld-hero .gh-v{background:linear-gradient(120deg,#FFF 20%,#E3C57F 80%);-webkit-background-clip:text;background-clip:text;color:transparent;position:relative}
.cbtn{background:var(--gold);border-radius:14px;box-shadow:0 8px 24px rgba(194,154,75,.4)}
/* — Toasts — */
.toast{background:rgba(19,26,38,.92);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.08);border-radius:14px;box-shadow:0 12px 34px rgba(10,16,26,.35);animation:toastIn .3s cubic-bezier(.2,.9,.3,1.2)}
@keyframes toastIn{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}
/* — Inhalt: sanftes Einblenden je Ansicht — */
/* n°301 — FAMILLE (iii), LE DÉCLENCHEUR QUE PLUS RIEN NE PEUT ATTEINDRE.
   Cette règle portait « animation:fadeUp .30s ease both ». Le mot « both »
   fige l'état FINAL de l'animation POUR TOUJOURS ; cet état contenait un
   transform, que Chromium calcule en matrix(1,0,0,1,0,0) — l'identité,
   mais qui n'est PAS « none ». Un transform non nul fait de CHAQUE vue de
   premier niveau un BLOC CONTENEUR pour ses descendants position:fixed
   ET un contexte d'empilement. Conséquence : toute modale de l'app
   (.modal-bg, .datei-vorschau-bg, .k2-modal, .cbar…) n'était plus ancrée
   au viewport mais à la boîte de sa vue, et son z-index était enfermé
   sous celui de l'en-tête. Le bouton de fermeture devenait inatteignable :
   le onClick était juste, il était lu, il n'était plus jamais appelé.
   MESURE DU 20.08 (chunk index-CFQtxrWI.js, Material-Verfolgung, Scannen) :
   .modal-bg (inset:0) rendait 262,-309 · 1142x840 au lieu de
   0,0 · 1440x420, et son croix tombait à y = -40 — hors écran,
   document.elementFromPoint rendait null.
   L'animation ne porte donc plus AUCUN transform : seule l'opacité varie.
   « backwards » suffit et remplace « both » — l'état final EST l'état
   naturel, il n'y a rien à figer après coup. L'opacité ne crée pas de bloc
   conteneur, et le contexte d'empilement qu'elle ouvre disparaît avec
   l'animation.
   NE JAMAIS remettre ici transform / translate / scale / rotate /
   perspective / filter / backdrop-filter / will-change / contain : le banc
   n°301 échoue si l'un d'eux revient. */
.content>*{animation:fadeIn .30s ease backwards}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
/* — Dark-Mode-Anpassungen V15 — */
[data-theme=dark] .app-bg{background:linear-gradient(180deg,#10141B,#141922)}
[data-theme=dark] .sec{border-color:#28323F}
[data-theme=dark] .kpi{background:linear-gradient(180deg,#1B222D,#171E28)}
[data-theme=dark] .mainbar{background:rgba(16,20,27,.82)}
[data-theme=dark] .btn-ghost{background:rgba(27,34,45,.85)}
[data-theme=dark] .inp{background:rgba(21,27,36,.95)}
[data-theme=dark] .tabbar{background:rgba(16,21,29,.88)}
[data-theme=dark] .lg-form{background:linear-gradient(180deg,rgba(18,23,31,.97),rgba(15,19,26,.97))}
[data-theme=dark] .lg-card{background:rgba(24,30,40,.94);border-color:#2A3442}
[data-theme=dark] .modal{background:#1B222D}
[data-theme=dark] .modal>.m-actions{background:linear-gradient(180deg,rgba(22,28,38,.6),rgba(18,23,31,.9));border-color:#28323F}
[data-theme=dark] .tbl tbody tr:hover td{background:rgba(194,154,75,.07)}

/* ===== V13 ===== */
.lang-sel{background:linear-gradient(180deg,rgba(255,255,255,.065),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.11);color:#C8D2DE;border-radius:12px;padding:9px 10px;
  font-size:var(--fs-sm);font-weight:700;width:100%;box-shadow:inset 0 1px 0 rgba(255,255,255,.07);
  transition:border-color .16s,background .16s}
.lang-sel:hover{border-color:rgba(194,154,75,.42);background:linear-gradient(180deg,rgba(194,154,75,.12),rgba(255,255,255,.02))}
.lg-lang{position:absolute;top:14px;right:14px;width:auto;background:#fff;border:1.5px solid ${C.line};color:${C.body};z-index:5}
.ma-lang{width:auto;background:#fff;border:1.5px solid ${C.line};color:var(--tx-body);padding:5px 6px;border-radius:9px;font-size:var(--fs-xs)}
[data-theme=dark] .ma-lang{background:#1B222D;border-color:#303C4C;color:#C4CEDA}
.lg-card{position:relative}
.chartbox{width:100%}
.chart-legend{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:6px;padding:0 2px}
.cl-item{display:inline-flex;gap:6px;align-items:center;font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted)}
.cl-item i{width:12px;height:5px;border-radius:3px;display:inline-block}
.cl-x{margin-left:auto;font-size:var(--fs-xxs);color:var(--tx-muted);font-weight:600}
.sb-v{font-size:var(--fs-3xs);font-weight:800;color:var(--tx-muted);white-space:nowrap}
.bst-card{border:1px solid ${C.line};border-radius:14px;padding:12px 14px;margin-bottom:10px;background:linear-gradient(180deg,#FDFDFE,#F8F9FB)}
.bst-h{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:6px}
.bst-r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:5px 0;border-top:1px dashed ${C.lineSoft}}
/* Messages premium */
.msg-toolbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.tchip{display:inline-flex;gap:6px;align-items:center;background:#fff;border:1.5px solid ${C.line};border-radius:999px;padding:5px 12px;font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted);transition:all .13s}
.tchip i{width:8px;height:8px;border-radius:50%;display:inline-block}
.tchip:hover{border-color:${C.prim};color:${C.ink}}
.tchip.on{background:${C.ink};border-color:${C.ink};color:#fff}
.tchip-n{background:${C.red};color:#fff;border-radius:9px;font-size:var(--fs-3xs);min-width:15px;height:15px;display:inline-flex;align-items:center;justify-content:center;padding:0 4px}
.msgs-list>.inp.msearch{margin:2px 6px 8px;width:calc(100% - 12px);max-width:calc(100% - 12px);border-radius:10px;background:${C.paper}}
.mi-meta{display:flex;flex-direction:column;align-items:flex-end;gap:4px;margin-left:auto}
.mi-meta time{font-size:var(--fs-xxs);color:var(--tx-muted);font-weight:700}
.mi-dot{width:8px;height:8px;border-radius:50%}
.thread-head{display:flex;gap:10px;align-items:center;padding:10px 14px;border-bottom:1px solid ${C.lineSoft};background:linear-gradient(180deg,#FBFCFD,#F6F8FA);border-radius:14px 14px 0 0}
/* En-tête du fil : avatar + (nom au-dessus, tél·nombre en-dessous). min-width:0
   permet la troncature « … » au lieu que le nom passe à la ligne et se tasse. */
.th-info{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.th-name{font-size:var(--fs-lg);font-weight:800;color:${C.ink};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.th-meta{font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.day-sep{display:flex;align-items:center;gap:10px;margin:14px 0 8px;color:var(--tx-muted);font-size:var(--fs-xxs);font-weight:900;letter-spacing:.6px;text-transform:uppercase}
.day-sep:before,.day-sep:after{content:"";flex:1;height:1px;background:${C.lineSoft}}
.bub-who{font-size:var(--fs-3xs);font-weight:900;letter-spacing:.4px;color:var(--tx-muted);margin-bottom:3px;text-transform:uppercase}
.bub.me .bub-who{text-align:right;color:${C.ink2}}
.bub{box-shadow:0 1px 3px rgba(16,24,38,.06)}
/* Anträge premium */
.antrag-card,.antr-item{transition:box-shadow .15s,transform .15s}
.antrag-card:hover,.antr-item:hover{box-shadow:0 6px 18px rgba(16,24,38,.09);transform:translateY(-1px)}
.stpill{box-shadow:inset 0 0 0 1px rgba(0,0,0,.04)}
/* MA: freie Tage + Geburtstag */
.frei-strip{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#F1F6F1;border:1px dashed #CFE4D0;border-radius:12px;padding:8px 12px;margin-bottom:12px}
.fs-l{font-size:var(--fs-sm);font-weight:900;color:${C.green}}
.fs-day{background:#fff;border:1px solid #DCE9DD;border-radius:999px;padding:3px 10px;font-size:var(--fs-xs);font-weight:800;color:var(--tx-body)}
.bday-banner{background:linear-gradient(90deg,#C29A4B,#E3C57F,#C29A4B);color:#221A08;text-align:center;font-weight:900;font-size:var(--fs-lg);padding:calc(10px + env(safe-area-inset-top)) 12px 10px;letter-spacing:.3px;animation:bdayShine 3s linear infinite;background-size:200% 100%}
@keyframes bdayShine{0%{background-position:0% 0}100%{background-position:200% 0}}
/* Erst-Login Premium */
.fl-bg{backdrop-filter:blur(6px);background:rgba(12,18,28,.55)}
.fl-card{width:min(480px,94vw);background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px rgba(8,14,24,.45);animation:flIn .35s cubic-bezier(.2,.9,.3,1.2)}
@keyframes flIn{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
.fl-hero{position:relative;background:linear-gradient(135deg,${C.shell} 0%,#1E2B3E 55%,#2A3A52 100%);color:#fff;padding:26px 26px 20px;text-align:center;overflow:hidden}
.fl-deco{position:absolute;border-radius:50%;opacity:.16;background:radial-gradient(circle,${C.prim},transparent 70%)}
.fl-deco.d1{width:220px;height:220px;top:-90px;right:-60px}
.fl-deco.d2{width:180px;height:180px;bottom:-80px;left:-50px}
.fl-ava{margin:14px auto 10px;width:78px;height:78px;border-radius:50%;padding:3px;background:linear-gradient(135deg,${C.prim},#E3C57F);display:flex;align-items:center;justify-content:center}
.fl-hero h2{margin:2px 0 6px;font-size:var(--fs-3xl);letter-spacing:.2px}
.fl-hero p{margin:0;font-size:var(--fs-sm);color:#B9C4D2;line-height:1.5}
.fl-wave{display:inline-block;animation:flWave 1.8s ease-in-out infinite;transform-origin:70% 70%}
@keyframes flWave{0%,60%,100%{transform:rotate(0)}10%{transform:rotate(16deg)}20%{transform:rotate(-8deg)}30%{transform:rotate(12deg)}40%{transform:rotate(-4deg)}}
.fl-steps{display:flex;gap:7px;justify-content:center;margin-top:14px}
.fl-dot{width:26px;height:5px;border-radius:3px;background:rgba(255,255,255,.18);transition:background .2s}
.fl-dot.on{background:${C.prim}}
.fl-dot.done{background:rgba(194,154,75,.5)}
.fl-body{padding:20px 24px 18px}
.fl-h{font-size:var(--fs-md);font-weight:900;letter-spacing:.4px;margin-bottom:10px;color:${C.ink}}
.fl-langs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.fl-lang{display:flex;flex-direction:column;gap:4px;align-items:center;background:${C.paper};border:2px solid transparent;border-radius:13px;padding:10px 4px;font-size:var(--fs-2xl);transition:all .15s}
.fl-lang span{font-size:var(--fs-xxs);font-weight:800;color:var(--tx-body)}
.fl-lang:hover{border-color:${C.line}}
.fl-lang.on{border-color:${C.prim};background:#FCF7EC;box-shadow:0 3px 10px rgba(194,154,75,.18)}
.fl-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.fl-nav{display:flex;justify-content:space-between;align-items:center;margin-top:18px;gap:10px}
.fl-cta{background:linear-gradient(135deg,${C.prim},#D9B36A);color:#221A08;border:none;border-radius:12px;padding:12px 22px;font-size:var(--fs-lg);font-weight:900;letter-spacing:.3px;box-shadow:0 6px 16px rgba(194,154,75,.35);transition:transform .12s,box-shadow .12s}
.fl-cta:hover{transform:translateY(-1px);box-shadow:0 9px 22px rgba(194,154,75,.45)}
.fl-skip{display:block;margin:14px auto 0;background:none;border:none;color:var(--tx-muted);font-size:var(--fs-xs);font-weight:700;text-decoration:underline}
.fl-skip:hover{color:${C.ink}}
[data-theme=dark] .fl-card{background:#1B222D}
[data-theme=dark] .fl-body .fl-h{color:#E4EAF2}
[data-theme=dark] .fl-lang{background:#161C26}
[data-theme=dark] .fl-lang.on{background:#252118}
[data-theme=dark] .tchip{background:#1B222D;border-color:#303C4C;color:#96A2B2}
[data-theme=dark] .tchip.on{background:${C.prim};border-color:${C.prim};color:#221A08}
[data-theme=dark] .thread-head{background:#161C26;border-color:#232D3A}
[data-theme=dark] .th-name{color:#E4EAF2}
[data-theme=dark] .th-meta{color:#9AA6B4}
[data-theme=dark] .bst-card{background:#1B222D;border-color:#28323F}
[data-theme=dark] .frei-strip{background:#182219;border-color:#2A3D2C}
[data-theme=dark] .fs-day{background:#1B222D;border-color:#2A3D2C;color:#C4CEDA}
[data-theme=dark] .msearch{background:#151B24}

/* ===== V12 ===== */
.mc-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:9px}
/* ---- Utilitaires typographiques des tableaux (n°93 — audit : .r/.b/.c
   étaient utilisés 570× sans être définis : chiffres non alignés, noms non
   gras). r = droite (chiffres tabulaires), b = gras, c = centré. ---- */
.r{text-align:right;font-variant-numeric:tabular-nums}
.b{font-weight:800}
.c{text-align:center}
/* print-only : visible SEULEMENT à l'impression (pendant de .no-print). */
.print-only{display:none}

/* ---- VERLAUF — le journal global (n°99) : lisible, dense, mobile ---- */
.vlf-filter{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
.vlf-filter .inp{max-width:190px}
.vlf-filter .vlf-such{flex:1 1 220px;max-width:none}
.vlf-liste{display:grid;gap:8px;margin-top:8px}
.vlf-e{background:#fff;border:1px solid ${C.line};border-left:3px solid ${C.prim};
  border-radius:12px;padding:9px 12px}
.vlf-e-h{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px}
.vlf-dom{font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted);background:${C.paper};
  border:1px solid ${C.line};border-radius:999px;padding:2px 9px;white-space:nowrap}
/* 06.09.2026 — l interlettrage est parti d ici (ordre du 05.09 : « les textes
   sont moches »). Il ne se remplace pas plus bas : il se retire. */
.vlf-akt{font-size:var(--fs-md);color:${C.ink}}
.vlf-zeit{font-size:var(--fs-xs);font-weight:700;color:${C.slate2};font-variant-numeric:tabular-nums;white-space:nowrap}
.vlf-e-m{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:4px}
.vlf-wandel em{font-style:normal;color:${C.prim};padding:0 3px}
.vlf-grund{margin-top:4px;font-size:var(--fs-sm);color:var(--tx-body)}
/* §12.3 — ce qu'un changement a ENTRAÎNÉ, et le renvoi d'une correction. */
.vlf-folgen{margin-top:4px;font-size:var(--fs-sm);font-weight:700;color:${C.primDeep}}
.vlf-korrigiert,.vlf-korrektur{margin-top:4px;font-size:var(--fs-xs);font-weight:800;
  color:${C.amber}}
.vlf-korrigiert{opacity:.9}
.vlf-korr-akt{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:5px}
.vlf-ref{margin-top:2px;word-break:break-word}
[data-theme=dark] .vlf-e{background:#151B24;border-color:#2A3442;border-left-color:${C.prim}}
[data-theme=dark] .vlf-dom{background:#1B222D;border-color:#303C4C;color:#96A2B2}
[data-theme=dark] .vlf-akt{color:#E7EDF5}
[data-theme=dark] .vlf-grund{color:#B6C0CC}
/* n°93 (2e vague) : le Verlauf en téléphone — les filtres pleine largeur,
   deux par ligne ; l'horodatage passe sous le titre sans casser la ligne. */
@media(max-width:640px){
  .vlf-filter .inp{max-width:none;flex:1 1 45%}
  .vlf-filter .vlf-such{flex:1 1 100%}
  .vlf-e{padding:10px 12px}
  .vlf-zeit{flex-basis:100%;order:9}
}

/* ---- Präsenz-Kontrolle « Plan ⇄ Realität » (n°93 : enfin habillée) ---- */
.pkx{display:grid;gap:14px}
.pkx-card{background:#fff;border:1px solid ${C.line};border-radius:16px;padding:14px 16px;
  box-shadow:0 1px 2px rgba(15,23,42,.05),0 8px 24px -18px rgba(15,23,42,.25)}
.pkx-h{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin-bottom:6px}
.pkx-h>b{font-size:var(--fs-lg);color:${C.ink}}
.pkx-tag{font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted);background:${C.paper};
  border:1px solid ${C.line};border-radius:999px;padding:3px 10px}
.pkx-bilanz{display:flex;flex-wrap:wrap;gap:4px 14px;padding:8px 12px;margin:2px 0 8px;
  background:${C.paper};border:1px solid ${C.line};border-radius:12px}
.pkx-bilanz b{color:${C.primDeep}}
.pkx-row{display:grid;grid-template-columns:minmax(180px,1.4fr) auto auto auto;
  align-items:center;gap:8px 16px;padding:9px 4px;border-top:1px dashed ${C.line}}
.pkx-row:first-of-type{border-top:0}
.pkx-name{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;min-width:0}
.pkx-zeit{white-space:nowrap}
.pkx-ist{display:inline-flex;align-items:center;gap:6px}
.pkx-ist .inp.mini{width:74px;text-align:center}
.pkx-actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;
  margin-top:10px;padding-top:10px;border-top:1px solid ${C.line}}
[data-theme=dark] .pkx-card{background:#151B24;border-color:#2A3442;box-shadow:none}
[data-theme=dark] .pkx-h>b{color:#E7EDF5}
[data-theme=dark] .pkx-tag{background:#1B222D;border-color:#303C4C;color:#96A2B2}
[data-theme=dark] .pkx-bilanz{background:#1B222D;border-color:#2A3442}
[data-theme=dark] .pkx-bilanz b{color:#9CC3F5}
[data-theme=dark] .pkx-row{border-top-color:#2A3442}
[data-theme=dark] .pkx-actions{border-top-color:#2A3442}
.anw-btns{display:inline-flex;gap:5px;flex-wrap:wrap}
.anw{border:1.5px solid ${C.line};background:#fff;border-radius:999px;padding:4px 10px;font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted);transition:all .12s}
.anw:hover{border-color:${C.prim};color:${C.primDeep}}
.anw.on{background:${C.primPale};border-color:${C.prim};color:var(--tx-gold)}
.mc-ln{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;background:${C.paper};border:1px dashed ${C.line};border-radius:10px;padding:7px 10px;font-size:var(--fs-sm)}
.ist-form{display:inline-flex;gap:6px;align-items:center}
/* n°411 (K-0200, mesuré 27x26 à 375px) : la loi du pouce « s'applique PLEINEMENT … croix de fermeture … partout, à toutes les largeurs » — 44x44 minimum, le glyphe centré. */
.m-x{margin-left:auto;background:transparent;border:none;font-size:var(--fs-3xl);color:var(--tx-muted);line-height:1;padding:2px 6px;border-radius:8px;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center}
.m-x:hover{background:${C.lineSoft};color:${C.ink}}
.notfall{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#FDF0EE;border:1px solid #F3D1CC;border-radius:var(--r);padding:12px 14px;margin-top:16px}
.notfall b{color:${C.red};font-size:var(--fs-md)}
.verf-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.verf-day{display:flex;flex-direction:column;align-items:center;gap:2px;background:#EFF6EF;border:1.5px solid #CFE4D0;border-radius:11px;padding:7px 2px;transition:all .12s;min-width:0}
.verf-day .vd-w{font-size:var(--fs-3xs);font-weight:900;letter-spacing:.4px;color:var(--tx-muted);text-transform:uppercase}
.verf-day .vd-d{font-size:var(--fs-xs);font-weight:800;color:var(--tx-body);font-variant-numeric:tabular-nums}
.verf-day .vd-s{font-size:var(--fs-md);font-weight:900;color:${C.green}}
.verf-day.vx{background:#FBEDEB;border-color:#EFC9C3}.verf-day.vx .vd-s{color:${C.red}}
.verf-day.vp{background:#FFF6E0;border-color:#EBD9A8}.verf-day.vp .vd-s{color:#8F7434}
.stackbars{display:flex;align-items:flex-end;gap:10px;padding:4px 2px 0}
.sb-col{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;min-width:0}
.sb-bar{width:100%;max-width:56px;flex:1;display:flex;flex-direction:column-reverse;background:${C.lineSoft};border-radius:8px 8px 4px 4px;overflow:hidden}
.sb-bar div{width:100%}
.sb-l{font-size:var(--fs-3xs);font-weight:800;color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
/* Les commandes du pied : une pastille pour le thème, une pour le mot de
   passe, et le pas-à-pas de la taille serti entre les deux. Même hauteur,
   même rayon, même liseré : trois objets d'une seule famille. */
.ui-tgl{display:flex;align-items:stretch;gap:7px}
.ui-tgl .ui-ic{flex:0 0 auto;width:40px;display:flex;align-items:center;justify-content:center;
  background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.025));
  border:1px solid rgba(255,255,255,.11);color:#C8D2DE;border-radius:12px;font-size:var(--fs-lg);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.07);
  transition:border-color .16s,background .16s,color .16s,transform .16s}
.ui-tgl .ui-ic:hover{color:#fff;border-color:rgba(194,154,75,.5);
  background:linear-gradient(180deg,rgba(194,154,75,.20),rgba(194,154,75,.07))}
.ui-tgl .ui-ic:active{transform:translateY(1px)}
.fs-grp{flex:1 1 auto;display:flex;align-items:center;justify-content:space-between;gap:2px;min-width:0;
  background:linear-gradient(180deg,rgba(255,255,255,.065),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.11);border-radius:12px;padding:3px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}
.fs-btn{flex:0 0 auto;width:34px;height:100%;min-height:30px;display:flex;align-items:center;justify-content:center;
  background:none;border:none;color:#C8D2DE;border-radius:9px;padding:0;
  transition:background .16s,color .16s}
.fs-btn:hover:not([disabled]){background:rgba(194,154,75,.22);color:#fff}
.fs-btn:active:not([disabled]){background:rgba(194,154,75,.34)}
.fs-btn[disabled]{opacity:.28;cursor:not-allowed}
.fs-zeichen{display:inline-block;font-weight:500;line-height:1;font-size:var(--fs-2xl);opacity:1}
.fs-zeichen.moins:before{content:"−"}
.fs-zeichen.plus:before{content:"+"}
/* 29.09.2026 — ECART 4 DU SWEEP : le temoin de taille debordait sur 726
   captures. Il portait min-width:0, c est a dire la permission expresse de
   se laisser ecraser a rien entre ses deux boutons, et rien ne disait au
   texte de tenir sur une ligne. La plus longue valeur possible est
   200 % (SCHRIFT_STUFEN s arrete a 200, src/lib/ui-schrift.js) : cinq
   signes, dont trois chiffres a chasse fixe. 6ch leur laissent la place,
   le pas d approche passe de 1 px a 0,5 px pour ne pas la reprendre. */
.fs-wert{flex:1 1 auto;text-align:center;min-width:6ch;white-space:nowrap;color:${C.primSoft};font-size:var(--fs-xxs);
  font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:.5px}
.ui-tgl button:hover{color:#fff}
.ui-tgl button[disabled]{cursor:not-allowed}
/* 12.09.2026 — la taille se règle à volonté : l'échelle --fs-* est recalculée
   à la racine (lib/ui-schrift.js), donc TOUT suit, la barre latérale et les
   fenêtres comprises. L'ancien zoom sur deux conteneurs ne grossissait que le
   milieu de l'écran, et grossissait aussi les bordures et les images. */

[data-theme=dark]{color-scheme:dark}
[data-theme=dark] body,[data-theme=dark] .app-bg,[data-theme=dark] .main{background:#141922}
[data-theme=dark] .content{color:#D8DFE9}
[data-theme=dark] .mainbar{background:#141922;border-bottom-color:#232C39}
[data-theme=dark] .mainbar-t{color:#E4EAF2}
[data-theme=dark] .sec,[data-theme=dark] .kpi,[data-theme=dark] .mcard,[data-theme=dark] .modal,[data-theme=dark] .konto,[data-theme=dark] .wa-card{background:#1B222D;border-color:#28323F;color:#D8DFE9}
[data-theme=dark] .empty{background:#1B222D;border-color:#2E3947;color:#8D99A8}
[data-theme=dark] .sec-b .b,[data-theme=dark] .kpi .kl{color:#96A2B2}
[data-theme=dark] th{background:#161C26!important;color:#8D99A8!important;border-color:#28323F!important}
[data-theme=dark] td{border-color:#242E3B!important;color:#CDD6E2}
[data-theme=dark] tr:hover td{background:#1F2835}
[data-theme=dark] .inp,[data-theme=dark] select.inp,[data-theme=dark] textarea.inp{background:#151B24;border-color:#303C4C;color:#E0E6EF}
[data-theme=dark] .drow{border-color:#232D3A}
[data-theme=dark] .prof-row{border-color:#232D3A}
[data-theme=dark] .hint{color:#7E8B9C}
[data-theme=dark] .fns,[data-theme=dark] .muted,[data-theme=dark] .mc-k,[data-theme=dark] .mc-kollegen{color:#8D99A8}
[data-theme=dark] .btn-ghost{background:#1F2835;border-color:#303C4C;color:#C4CEDA}
[data-theme=dark] .mc-ln{background:#161C26;border-color:#2A3442}
[data-theme=dark] .anw{background:#1B222D;border-color:#303C4C;color:#96A2B2}
[data-theme=dark] .mahead{background:#10151D;border-bottom-color:#232C39}
[data-theme=dark] .ma-name{color:#E4EAF2}
[data-theme=dark] .maapp,[data-theme=dark] .macontent{background:#141922;color:#D8DFE9}
[data-theme=dark] .tabbar{background:#10151D;border-top-color:#232C39}
[data-theme=dark] .tabbar button{color:#7E8B9C}
[data-theme=dark] .tabbar button.on{color:${C.primSoft}}
[data-theme=dark] .verf-day{background:#182219;border-color:#2A3D2C}
[data-theme=dark] .verf-day.vx{background:#2A1B19;border-color:#4A2B27}
[data-theme=dark] .verf-day.vp{background:#28220F;border-color:#4A3F1E}
[data-theme=dark] .verf-day .vd-d{color:#C4CEDA}
[data-theme=dark] .notfall{background:#241719;border-color:#41262A}
[data-theme=dark] .geld-hero{background:linear-gradient(135deg,#233732,#1B2A26);border-color:#2E4038}
[data-theme=dark] .sb-bar{background:#232D3A}
[data-theme=dark] .cok{background:#16281C;color:#7FC08B}
[data-theme=dark] .acc-list{background:#161C26;color:#C4CEDA}
[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}

/* ===== V11 ===== */
.mcard.storno{opacity:.55}
.mcard.storno .mc-t b{text-decoration:line-through}
.geld-banner{background:linear-gradient(90deg,${C.shell},${C.shell3});color:#D5DBE2;border-radius:12px;padding:10px 16px;font-size:var(--fs-sm);font-weight:700;margin-bottom:14px;border:1px solid rgba(185,154,86,.35)}
.geld-banner b{color:#fff}
.frei-list{display:flex;gap:6px;flex-wrap:wrap;padding:6px 0 4px 88px}
@media(max-width:1020px){.frei-list{padding-left:0}}
@media(min-width:900px){
 .maapp{max-width:none}
 .mahead{padding:14px 4vw}
 .macontent{max-width:1180px;margin:0 auto;width:100%;padding:18px 26px 150px}
 .mdays{display:grid;grid-template-columns:repeat(2,1fr);gap:0 22px}
 .tabbar{max-width:780px}
 .cbar{max-width:780px}
}
@media(min-width:1400px){.mdays{grid-template-columns:repeat(3,1fr)}}
@media(max-width:620px){
 .row2{grid-template-columns:1fr!important}
 .addr-row{flex-wrap:wrap}.addr-row .hinweis-in{flex:1 1 100%}
 .hinweis-row{flex-wrap:wrap}
 .fin-form{flex-direction:column;align-items:stretch}
 .fin-form .inp{flex:0 0 auto;width:100%}
 .drow .w150{width:100%}
 .plan-toolbar{flex-wrap:wrap;gap:8px}
 .ed-line2{flex-direction:column}
 .edp-row{flex-wrap:wrap}
 .content{padding:14px 12px 118px}
 .side-foot .role-chip{display:none}
 .lg-card{padding:20px}
 .mainbar-t{font-size:var(--fs-lg)}
}

/* ===== V16 · Responsive impeccable + menu mobile raffiné (accordéon) ===== */
/* 11.09.2026, 17 h 20 — mesuré à l'écran (recette rz-el-css-pastille-und-side-nav) :
   la barre latérale DÉFILAIT avec le contenu (top −1131 px) malgré position:sticky.
   Cause : un overflow-x hidden posé à la fois sur html ET sur body fait de body un CONTENEUR DE DÉFILEMENT
   (un overflow non visible sur un axe rend l'autre axe auto) ; le sticky se colle
   alors au scrollport de body, qui ne défile jamais (c'est html qui défile), et
   n'engage donc jamais. body coupe désormais par overflow-x:clip, qui ne crée
   aucun conteneur de défilement ; html garde hidden (le viewport reste le seul
   à défiler). */
html{max-width:100vw;overflow-x:hidden}
body{max-width:100vw;overflow-x:clip}
img,svg,canvas,video{max-width:100%;height:auto}
.shell,.content,.login,.lg-brand,.lg-brand-in,.lg-form,.sec,.sec-b,.mainbar,.kpis,.cock-cols,.msgs-layout,.bcard{min-width:0}
.burger{display:none;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;min-height:44px;border-radius:12px;border:1.5px solid rgba(19,26,38,.14);background:rgba(255,255,255,.92);font-size:var(--fs-2xl);line-height:1;cursor:pointer;color:#12253D;flex:0 0 auto;padding:0}
.burger:active{transform:scale(.94)}
.mainbar-tools{display:flex;align-items:center;gap:7px;margin-left:auto;flex:0 0 auto}
.mbt{width:38px;height:38px;border-radius:11px;border:1px solid rgba(19,26,38,.12);background:rgba(255,255,255,.88);font-size:var(--fs-lg);cursor:pointer;display:flex;align-items:center;justify-content:center;color:#12253D;flex:0 0 auto;padding:0;box-shadow:0 5px 15px rgba(18,37,61,.06)}
.mbt-lang{height:38px;border-radius:11px;border:1px solid rgba(19,26,38,.12);background:rgba(255,255,255,.88);font-size:var(--fs-sm);font-weight:750;padding:0 8px;color:#12253D;max-width:92px}
.side-close{display:none}
.side-ov{position:fixed;inset:0;background:rgba(6,12,22,.5);z-index:8500;backdrop-filter:blur(2px);animation:ovIn .2s ease}
@keyframes ovIn{from{opacity:0}to{opacity:1}}
.side-grp{border-bottom:1px solid rgba(255,255,255,.05)}
.side-grp-h{display:flex;align-items:center;gap:8px;width:100%;background:none;border:none;cursor:pointer;font-size:var(--fs-xxs);letter-spacing:.8px;color:#8A97A6;font-weight:800;padding:12px 16px;text-transform:uppercase;font-family:inherit;text-align:left;border-radius:10px;transition:background .15s,color .15s}
.side-grp-h:hover{background:rgba(255,255,255,.05);color:#C4CEDA}
.side-grp-h span{flex:1}
.grp-badge{background:#B99A56;color:#12253D;font-size:var(--fs-3xs);font-weight:900;border-radius:8px;padding:1px 6px;font-style:normal}
.grp-caret{display:inline-block;transition:transform .25s;transform:rotate(90deg);font-style:normal;font-size:var(--fs-xl);color:#6B7C97;font-weight:700;line-height:1}
.side-grp.gopen .grp-caret{transform:rotate(-90deg)}
.side-grp-items{max-height:0;overflow:hidden;transition:max-height .32s ease}
.side-grp.gopen .side-grp-items{max-height:720px}
/* 11.08 (Wilfrid) : « à Mitarbeiter-Ansicht on ne voit pas tous les
   Mitarbeiter ». La liste les contenait TOUS (data.stammdaten.mitarbeiter,
   71 personnes) — c'est ce bloc qui les coupait : 720 px à ~38 px la ligne,
   soit 19 visibles, et overflow:hidden rendait les 52 autres inatteignables.
   Pas hors écran : IMPOSSIBLES à atteindre, sans même un défilement.
   Les autres groupes de nav y échappaient déjà (:not(.mvs-grp) plus bas) —
   celui-ci était le seul tronqué, et c'est le seul dont la longueur dépend
   des données. On lui donne son propre défilement.
   NB : pas de backtick dans ce fichier — la CSS vit dans un template
   literal, un accent grave y terminerait la chaîne. Appris à l'écran. */
.side-grp.gopen.mvs-grp .side-grp-items{max-height:min(52vh,720px);overflow-y:auto;
  overscroll-behavior:contain}
/* Desktop premium : sections toujours ouvertes + intitulés dorés discrets (Mitarbeiter-Ansicht reste accordéon) */
.side-grp:not(.mvs-grp){border-bottom:none;margin-bottom:1px}
.side-grp:not(.mvs-grp) .side-grp-h{cursor:default;color:${C.prim};opacity:.62;font-size:var(--fs-3xs);letter-spacing:1.4px;padding:15px 14px 5px}
.side-grp:not(.mvs-grp) .side-grp-h:hover{background:none;color:${C.prim}}
.side-grp:not(.mvs-grp) .grp-caret{display:none}
.side-grp:not(.mvs-grp) .side-grp-items{max-height:none;overflow:visible}
[data-theme=dark] .burger,[data-theme=dark] .mbt,[data-theme=dark] .mbt-lang{background:rgba(27,34,45,.9);color:#C4CEDA;border-color:#2A3442}

@media(max-width:900px){
 .login{grid-template-columns:1fr!important}
 .lg-brand{padding:24px 18px}
 .lg-brand-in{width:100%;max-width:100%}
 .lg-brand h1{font-size:clamp(26px,8vw,40px)!important;line-height:1.07;letter-spacing:-.4px;overflow-wrap:break-word}
 .lg-brand p{max-width:100%;overflow-wrap:break-word}
 .lg-kpis{flex-wrap:wrap;gap:8px 16px}
 .lg-form{padding:24px 18px}
 .mode-badge,.mode-badge.team{max-width:100%;white-space:normal;height:auto;line-height:1.4}
 .matrix-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}
 .table-scroll{overflow:auto;-webkit-overflow-scrolling:touch;max-width:100%;max-height:70vh}
 .content{overflow-x:hidden}
}
@media(max-width:540px){
 .lg-brand h1{font-size:clamp(22px,7.2vw,31px)!important}
 .kpis,.kpis.big{grid-template-columns:1fr 1fr!important}
}

/* — Mobile : menu latéral (départements en accordéon) · outils séparés en haut à droite — */
@media(max-width:1020px){
 .burger{display:inline-flex}
 .shell{grid-template-columns:1fr!important;display:block}
 /* wrap : si le contenu de gauche (ex. sélecteur de semaine WhatsApp) est trop large,
    les outils (thème/langue/déconnexion) passent à la ligne au lieu de sortir de l'écran. */
 /* z-index 40 : SOUS .modal-bg (50) — un header au-dessus des modales rendait
    leurs boutons cliquables backdrop ouvert et coupait les bottom-sheets. */
 .mainbar{display:flex!important;align-items:center;gap:8px;flex-wrap:wrap;row-gap:8px;position:sticky;top:0;z-index:40}
 .mainbar-t{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .mainbar-tools{display:flex!important;align-items:center;gap:6px;margin-left:auto;flex:0 0 auto}
 .mbt{width:37px;height:37px;border-radius:10px;border:1.5px solid rgba(19,26,38,.13);background:rgba(255,255,255,.92);font-size:var(--fs-lg);cursor:pointer;display:flex;align-items:center;justify-content:center;color:#12253D;flex:0 0 auto;padding:0}
 .mbt:active{transform:scale(.94)}
 /* 30.09.2026 : 78 px lisaient « Deutscl » a 768 (84 demandes) ; la borne suit la police. */
 .mbt-lang{height:37px;border-radius:10px;border:1.5px solid rgba(19,26,38,.13);background:rgba(255,255,255,.92);font-size:var(--fs-sm);font-weight:700;padding:0 6px;color:#12253D;max-width:calc(6.5em + 24px)}
 .mbt svg{width:18px;height:18px}
 .plan-toolbar{flex-wrap:wrap;gap:8px;max-width:100%}
 .seg2{flex-wrap:wrap;max-width:100%;row-gap:3px}
 .seg2 button{flex:1 1 auto;white-space:nowrap}
 .rowbtns,.fin-form,.mat-msg,.addr-row,.hinweis-row{flex-wrap:wrap}
 select.inp,.tsel,.inp{max-width:100%}
 /* ---- Tiroir mobile élégant : sections toujours dépliées (fini les taps), gros boutons ---- */
 .side.no-print{position:fixed!important;top:0;left:0;right:auto;bottom:0;width:86vw;max-width:344px;height:100dvh;flex-direction:column!important;align-items:stretch;transform:translateX(-106%);transition:transform .32s cubic-bezier(.32,.72,0,1);z-index:9000;overflow:hidden;padding:0;box-shadow:none;border-top:none;gap:0;background:linear-gradient(184deg,#1A2740 0%,#152136 55%,#111B2E 100%)}
 .side.open{transform:translateX(0)!important}
 /* 30.09.2026 : l ombre ne vit qu avec le tiroir OUVERT. Ferme, il sort de
    106 %, mais son ombre (26 px de decalage, 64 px de flou) debordait sur
    les 70 premiers pixels de l ecran : un voile gris le long du bord gauche
    de chaque page, a 768 comme a 375 px (mesure). */
 .side.no-print.open{box-shadow:26px 0 64px rgba(0,0,0,.5)}
 .side-brand{display:flex!important;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 16px 14px;border-bottom:1px solid rgba(194,154,75,.16);margin:0;flex:0 0 auto}
 .side-close{display:inline-flex!important;align-items:center;justify-content:center;margin-left:auto;width:38px;height:38px;border-radius:11px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#C4CEDA;font-size:var(--fs-xl);cursor:pointer;flex:0 0 auto;padding:0;line-height:1}
 .side-close:active{transform:scale(.93)}
 .side-nav{flex-direction:column!important;flex:1 1 auto!important;width:100%;overflow-x:hidden;overflow-y:auto;gap:0;padding:8px 10px 10px;-webkit-overflow-scrolling:touch}
 /* 12.09.2026, ordre de Wilfrid : « arrange bien l'espacement entre les
    menus de la nav sur mobile ». Mesuré avant : des écarts de 0, 1 et 3 px
    au hasard entre les entrées, et un titre de groupe qui prenait 44 px
    sans qu'on voie où un groupe finit. Le rythme est désormais explicite :
    14 px AVANT un groupe (la respiration), le titre collé à ses entrées,
    4 px entre deux entrées. Le premier groupe ne pousse pas la liste. */
 .side-grp{display:block!important;margin:14px 0 0;border-bottom:none}
 .side-nav .side-grp:first-child{margin-top:0}
 /* En-tête des sections régulières = simple étiquette (non cliquable) */
 /* 29.09.2026, P3 (clause 228, regle 4A.2) — « cursor:default » et
    « background:none!important » disaient : CE TITRE NE SE CLIQUE PAS. Le
    repli des groupes les contredit desormais, et un !important ne se
    surcharge que par un autre !important : les deux se corrigent donc ICI,
    a la source, plutot que d etre recouverts. Le plafond de 105 ne monte
    pas — il descend d un cran. Le reste de la regle ne bouge pas. */
 .side-nav .side-grp:not(.mvs-grp) button.side-grp-h{min-height:0;flex-direction:row!important;justify-content:flex-start;align-items:center;gap:8px;width:100%;font-size:var(--fs-xxs);font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#C29A4B;padding:4px 14px 7px;background:none;cursor:pointer;text-align:left}
 /* S-146 : #68788C donnait 3,9:1 sur le navy — sous le seuil 4,5 exigé à
    11,5 px. L'or plein monte à 6,7:1 et garde l'identité Atelier. C'est le
    titre de section du MENU : s'il se lit mal, tout le reste devient difficile
    à atteindre. */
 .side-nav .side-grp:not(.mvs-grp) button.side-grp-h:before{content:none!important}
 .side-nav .side-grp:not(.mvs-grp) .side-grp-h span{flex:0 0 auto}
 /* 29.09.2026, P3 — LE CHEVRON REVIENT SUR TELEPHONE. Il etait cache par
    un !important, donc insurchargeable : la ligne part. Sans lui, le titre
    d un groupe se clique sans que rien n annonce qu il s ouvre. */
 .side-grp-h .grp-alert{margin-left:8px}
 /* Sections régulières toujours visibles — 29.09.2026, P3 : QUAND ELLES
    SONT OUVERTES. Cette regle valait dans les DEUX etats : elle rendait le
    repli invisible, et le clic sur un titre de groupe ne faisait rien du
    tout. Le « .gopen » est tout ce qui lui manquait ; ses trois !important
    restent, ils ne gouvernent plus que l etat ouvert. L etat ferme est
    ecrit dans le bloc ANKER-P3-COQUE. */
 .side-grp.gopen:not(.mvs-grp) .side-grp-items{max-height:none!important;overflow:visible!important;display:flex!important;flex-direction:column;gap:4px}
 /* « Mitarbeiter-Ansicht » reste un accordéon (longue liste d'avatars) */
 .mvs-grp button.side-grp-h{flex-direction:row!important;justify-content:flex-start;align-items:center;gap:10px;width:100%;font-size:var(--fs-md);font-weight:800;color:#C7D0DB;padding:13px 14px;border-radius:13px;cursor:pointer}
 .mvs-grp button.side-grp-h:before{content:none!important}
 .mvs-grp .side-grp-h span{flex:1 1 auto}
 .mvs-grp .grp-caret{display:inline-block!important;transform:rotate(90deg)}
 .mvs-grp.gopen .grp-caret{transform:rotate(-90deg)}
 .mvs-grp .side-grp-items{max-height:0;overflow:hidden;transition:max-height .3s ease}
 .mvs-grp.gopen .side-grp-items{max-height:2000px}
 /* Boutons de navigation : grands, lisibles, avec accent doré sur l'actif */
 .side-nav button:not(.side-grp-h){flex-direction:row!important;justify-content:flex-start;gap:14px;font-size:var(--fs-lg);font-weight:700;padding:13px 14px;min-width:0;width:100%;white-space:normal;text-align:left;border-radius:13px;color:#C7D0DB;position:relative}
 .side-nav button:not(.side-grp-h) svg{width:21px;height:21px;flex:0 0 auto;opacity:.82}
 .side-nav button:not(.side-grp-h):active{background:rgba(255,255,255,.06)}
 .side-nav button.on{background:linear-gradient(90deg,rgba(194,154,75,.26),rgba(194,154,75,.05))!important;color:#fff}
 .side-nav button.on svg{opacity:1}
 .side-nav button.on:before{left:0;right:auto;top:9px;bottom:9px;width:3.5px;height:auto;border-radius:0 2px 2px 0}
 .side-nav .badge{margin-left:auto}
 /* Pied du tiroir (mobile) — COMPACT sur 2 lignes (Wortlaut 23.07 : « en bas
    c'est moche et surchargé ») : ligne 1 = thème·taille·mdp + langue ;
    ligne 2 = Profil wechseln | Abmelden côte à côte (Abmelden pleine largeur
    quand le compte n'a qu'un profil). */
 .side-foot{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid rgba(194,154,75,.14);margin:0;flex:0 0 auto}
 .side-foot .role-chip,.side-foot .mode-pill{display:none!important}
 .side-foot .ui-tgl{display:flex!important;gap:6px;grid-column:1/-1;margin:0}
 /* 29.09.2026 — LA LOI DU POUCE, ECART 1 DU SWEEP DU 29.09. Ces deux
    boutons de taille de police fournissaient 1 452 des 3 056 cibles
    fautives de toute l application : presque la moitie, pour une
    regle. Ils mesuraient 40 x 40 alors que la loi du pouce en demande
    44 — et c est BIEN CETTE REGLE qui gagnait : la regle generale
    button{min-height:44px} du bloc 820 px porte une specificite de
    (0,0,1), celle-ci (0,3,0).
    Le boitier passe a 52 px parce qu il ENTOURE le bouton : 44 de
    cible, plus 3 px de rembourrage haut et bas, plus 1 px de liseré
    haut et bas. Les deux pastilles voisines suivent, sinon la rangee
    se decale d un demi-boitier. */
 .side-foot .ui-tgl .ui-ic{flex:0 0 auto;width:46px;min-height:52px;border-radius:12px}
 .side-foot .ui-tgl .fs-grp{flex:1 1 auto;min-height:52px;border-radius:12px}
 .side-foot .ui-tgl .fs-btn{min-height:44px;width:44px}
 .side-foot .ui-tgl button{min-height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.06);color:#C4CEDA;font-size:var(--fs-lg);cursor:pointer;padding:0}
 .side-foot .ui-tgl button:active{transform:scale(.95)}
 .side-foot .lang-sel{display:block!important;grid-column:1/-1;width:100%;min-height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.06);color:#C4CEDA;font-size:var(--fs-sm);font-weight:700;padding:6px 8px}
 .side-foot .side-out{display:flex!important;align-items:center;justify-content:center;gap:7px;border:1px solid rgba(255,255,255,.14);padding:0 10px;min-height:44px;border-radius:12px;font-size:var(--fs-md);color:#D8DFE9;margin:0;white-space:nowrap}
 .side-foot .side-out span{display:inline!important}
 .side-foot .side-wechsel{grid-column:1/2}
 .side-foot .side-out:not(.side-wechsel){grid-column:1/-1}
 .side-foot:has(.side-wechsel) .side-out:not(.side-wechsel){grid-column:2/3}
 .content{padding:16px 14px 40px!important}
 .main{padding-bottom:0!important}
}

/* ===== V17 · Compteur sous-menus + Dark mode or ===== */
.grp-badge{background:rgba(120,132,150,.18);color:#8A97A6;font-size:var(--fs-3xs);font-weight:900;border-radius:8px;padding:1px 7px;font-style:normal;min-width:16px;text-align:center;line-height:1.55}
.grp-alert{background:linear-gradient(135deg,#D4BC85,#B99A56);color:#12253D;font-size:var(--fs-3xs);font-weight:900;border-radius:8px;padding:1px 6px;font-style:normal;box-shadow:0 2px 6px rgba(194,154,75,.4)}
[data-theme=dark] .burger{background:rgba(24,30,40,.95);color:#E7CE8E;border-color:rgba(194,154,75,.42)}
[data-theme=dark] .mbt,[data-theme=dark] .mbt-lang{background:rgba(24,30,40,.95);color:#E7D9B6;border-color:rgba(194,154,75,.34)}
[data-theme=dark] .mbt svg{color:#E7CE8E}
[data-theme=dark] .grp-badge{background:rgba(194,154,75,.22);color:#E9D290}
[data-theme=dark] .side-grp-h{color:#BAC5D3}
[data-theme=dark] .side-grp-h:hover{color:#EBD79A;background:rgba(194,154,75,.13)}
[data-theme=dark] .grp-caret{color:#C29A4B}
[data-theme=dark] .side-nav button.on{color:#EBD79A}
[data-theme=dark] .side-nav button.on:before{background:#C29A4B}
[data-theme=dark] .mainbar{background:rgba(15,19,26,.92);border-bottom:1px solid rgba(194,154,75,.18)}
[data-theme=dark] .mainbar-t{color:#EFE6CE}
[data-theme=dark] .sec-h:after{opacity:1;height:3px}
[data-theme=dark] .kv{color:#F1E7CD}
[data-theme=dark] .kl{color:#9aa6b4}
[data-theme=dark] .linkbtn{color:#E7CE8E}
[data-theme=dark] .seg2{background:rgba(255,255,255,.05)}
[data-theme=dark] .seg2 button{color:#AEB9C6}
[data-theme=dark] .seg2 button.on{background:linear-gradient(135deg,#D4BC85,#B99A56);color:#1a1206;box-shadow:0 2px 8px rgba(194,154,75,.35)}
[data-theme=dark] .side.no-print{background:linear-gradient(180deg,#141b26,#10141b)}
[data-theme=dark] .side-ov{background:rgba(4,8,14,.62)}
.pause-row{display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}
.pause-in{width:82px!important;flex:0 0 auto;text-align:center}
.pause-lbl{font-size:var(--fs-sm);font-weight:800;color:#5B6B82}
[data-theme=dark] .pause-lbl{color:#AEB9C6}

/* ===== V18 · Größere Nachrichten-Box + Bearbeiten/Löschen (30 Min) ===== */
.chat-input.big{flex-direction:column;align-items:stretch;gap:8px}
.chat-ta{width:100%;min-height:82px;max-height:220px;resize:vertical;line-height:1.45;font-family:inherit;box-sizing:border-box}
.chat-send-row{display:flex;align-items:center;gap:8px}
.chat-send-row .tsel{flex:0 0 auto;width:auto;min-width:118px;max-width:190px}
.chat-send-row .sendbtn{margin-left:auto}
.ist-form.ed{display:flex;align-items:flex-start;gap:6px;flex-wrap:wrap;width:100%}
.chat-ta-ed{width:100%;min-width:180px;min-height:54px;max-height:170px;resize:vertical;line-height:1.4;font-family:inherit;box-sizing:border-box}
.bub .linkbtn.del{color:#E1616A}
/* La bulle de l emetteur est claire depuis le 05.09 : ses actions reprennent
   l encre de la maison, plus le blanc qui s y perdait. */
.bub.me .linkbtn{color:${C.ink}}
.bub.me .linkbtn.del{color:${C.red}}
.msg-editbar{display:inline-flex;gap:8px;align-items:center}
.chat-note{font-size:var(--fs-xxs);font-weight:700;color:var(--tx-muted);opacity:.85;margin-top:6px;display:flex;align-items:center;gap:5px}
[data-theme=dark] .chat-ta,[data-theme=dark] .chat-ta-ed{background:rgba(20,26,35,.92);color:#E7EAF0;border-color:rgba(194,154,75,.3)}
[data-theme=dark] .chat-note{color:#9aa6b4}
[data-theme=dark] .chat-schicht-karte{background:#1B222D;border-color:#28323F;color:#D8DFE9}
[data-theme=dark] .csk-pill{background:rgba(255,255,255,.06);color:#D8DFE9}
[data-theme=dark] .csk-tag.archiv{background:rgba(255,255,255,.06);color:#9aa6b4}
[data-theme=dark] .chat-team-strip .chat-team-pill{background:#1B222D;border-color:#28323F}
/* Puces de sélection de destinataires (Direktnachricht An / CC) */
.chip-pick{display:inline-flex;align-items:center;gap:7px;padding:5px 12px 5px 6px;border-radius:999px;border:1.5px solid ${C.line};background:transparent;color:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer;font-family:inherit;transition:border-color .12s,background .12s}
.chip-pick .av,.chip-pick .av-img{border-radius:50%}
.chip-pick:hover:not(:disabled){border-color:${C.prim}}
.chip-pick.on{background:linear-gradient(135deg,${C.primSoft},${C.prim});color:#12253D;border-color:transparent}
.chip-pick:disabled{opacity:.4;cursor:not-allowed}
[data-theme=dark] .chip-pick{border-color:rgba(255,255,255,.16);color:#C7D0DB}
[data-theme=dark] .chip-pick.on{color:#1a1206}
/* Feed / Posteingang défilables quand c'est long */
.feed-scroll{max-height:58vh;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:rgba(120,132,150,.45) transparent;padding-right:4px}
.feed-scroll::-webkit-scrollbar{width:8px}
.feed-scroll::-webkit-scrollbar-track{background:transparent}
.feed-scroll::-webkit-scrollbar-thumb{background:rgba(120,132,150,.35);border-radius:8px}
.feed-scroll::-webkit-scrollbar-thumb:hover{background:rgba(120,132,150,.55)}
/* Réseaux sociaux Josan (profil Mitarbeiter) */
.soc-row{display:flex;flex-wrap:wrap;gap:10px}
.soc{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;color:#fff;font-weight:800;font-size:var(--fs-md);text-decoration:none;box-shadow:0 4px 14px rgba(18,37,61,.12);transition:transform .12s,filter .12s,box-shadow .12s}
.soc:hover{transform:translateY(-1px);filter:brightness(1.07);box-shadow:0 7px 20px rgba(18,37,61,.18)}
.soc svg{flex:0 0 auto}
.soc-fb{background:#1877F2}
.soc-ig{background:linear-gradient(45deg,#F58529 0%,#DD2A7B 45%,#8134AF 72%,#515BD4 100%)}
.soc-tt{background:#111}
/* Bandeau d'import quand aucun plan n'est chargé */
.import-banner{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:14px 18px;margin-bottom:16px;border-radius:14px;background:linear-gradient(135deg,rgba(194,154,75,.16),rgba(194,154,75,.04));border:1px solid rgba(194,154,75,.4);font-weight:700}
/* Journal des fichiers Excel importés */
.import-log{margin-top:12px;padding:10px 14px;border-radius:12px;background:rgba(194,154,75,.08);border:1px solid rgba(194,154,75,.25)}
.import-log-item{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;padding:4px 0;font-size:var(--fs-md);border-top:1px solid rgba(194,154,75,.12)}
.import-log-item:first-of-type{border-top:none}

/* ===== V19 · Mitteilungen mobil (Master-Detail) ===== */
.msg-back{display:none;align-items:center;justify-content:center;width:34px;height:34px;margin-right:2px;border:none;background:${C.paper};border-radius:10px;font-size:var(--fs-3xl);font-weight:800;color:var(--tx-gold);cursor:pointer;font-family:inherit;flex:0 0 auto;line-height:1;padding:0}
.msg-back:active{transform:scale(.92)}
@media(max-width:820px){
 /* minmax(0,1fr) : sans le 0, la piste grid ne descend pas sous la largeur
    mini du contenu et déborde de l'écran (Mitteilungen Disposition). */
 .msgs-layout{grid-template-columns:minmax(0,1fr)}
 .msgs-layout.m-list .msg-thread{display:none}
 .msgs-layout.m-thread .msgs-list{display:none}
 .msg-back{display:inline-flex}
 .msg-thread{min-height:auto;padding:10px;min-width:0}
 .bubbles{max-height:64vh}
 .msgs-list{max-height:none}
 .msg-toolbar{gap:5px}
 .thread-head{padding:9px 8px}
}
[data-theme=dark] .msg-back{background:rgba(24,30,40,.9);color:#E7CE8E}

/* ===== V20 · Filet de sécurité responsive (tous les onglets) ===== */
@media(max-width:820px){
 .content table{min-width:0}
 .table-scroll,.matrix-scroll,.tblwrap,.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}
 .kpis,.kpis.big{gap:10px}
 .sec-b{overflow-x:hidden}
 .toolbar,.rowbtns,.fin-form,.mat-msg,.addr-row,.hinweis-row,.plan-toolbar,.edday-h,.wa-head,.antr-btns,.lg-src,.filters,.mp{flex-wrap:wrap}
 .inp,select.inp,textarea.inp,.tsel{max-width:100%}
 h1,h2,h3,.mainbar-t,.sec-h,.gh-v{overflow-wrap:break-word;word-break:break-word}
 .modal,.fl-card{max-width:100%}
 .antr-btns.four,.antr-btns{grid-template-columns:repeat(2,1fr)}
 .antrag-row{flex-wrap:wrap}
 .antrag-btns{flex:1 1 100%;justify-content:flex-end;margin-top:6px}
 .antrag-btns .ok,.antrag-btns .no{flex:0 0 auto}
}
@media(max-width:540px){
 .kpis,.kpis.big{grid-template-columns:1fr 1fr}
 .antr-btns.four,.antr-btns{grid-template-columns:1fr 1fr}
 .chat-send-row .tsel{min-width:96px}
}

/* ===== V21 · Finition premium : Dark-Mode complet des composants récents + accessibilité mouvement + contrastes AA ===== */

/* — Accessibilité : respect de « Réduire les animations » (OS) — */
@media (prefers-reduced-motion: reduce){
 *,*::before,*::after{animation-duration:.001ms!important;animation-delay:0ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;transition-delay:0ms!important;scroll-behavior:auto!important}
 html{scroll-behavior:auto!important}
 .boot-in .dot{animation:none!important;transform:none!important;opacity:1!important}
}

/* — Contrastes (mode clair) : liens & libellés discrets remontés au niveau AA — */
.linkbtn{color:${C.primDeep}}
.tabbar button{color:var(--tx-muted)}
.frei{color:var(--tx-muted)}
.wm-more{color:var(--tx-muted)}
.wm-dh .wm-n{color:var(--tx-muted)}

/* — Cohérence or : suppression des halos turquoise hérités de l'ancien thème — */
.daychip.on{box-shadow:0 3px 10px rgba(194,154,75,.3)}
.tabbar button.on svg{filter:drop-shadow(0 2px 5px rgba(194,154,75,.4))}

/* — Unification radius/ombres (WhatsApp & plan alignés sur --r2/--sh) — */
.bcard,.wa-card,.msg-thread,.msgs-list{border-radius:var(--r2)}
.kpi,.wa-card,.msg-thread,.msgs-list{box-shadow:var(--sh)}

/* — Feedback d'interaction (survol/pression) — */
.btn-ghost{transition:border-color .13s,color .13s,transform .13s}
.btn-dark:active{transform:translateY(0);box-shadow:var(--sh)}
.fsearch-fbtn:not(.on):hover{border-color:${C.slate2};color:${C.ink}}
.msgs-item:not(.on):hover{background:${C.lineSoft}}
.chip-pick{transition:border-color .12s,background .12s,color .12s}
.k2-chk:not(.on):hover{border-color:${C.slate2}}

/* ================= DARK-MODE : composants premium récents ================= */
/* — Cockpit — */
[data-theme=dark] .cock-head{background:#1B222D;border-color:#28323F}
[data-theme=dark] .cock-date{color:#E4EAF2}
[data-theme=dark] .warnrow{background:#161C26;color:#CDD6E2}
[data-theme=dark] .time-pill{background:rgba(194,154,75,.16);color:#E7D9B6}
/* — Sélecteur de semaine + pastilles jour MA — */
[data-theme=dark] .wp select,[data-theme=dark] .wp button{background:#1B222D;border-color:#303C4C;color:#D8DFE9}
[data-theme=dark] .mday-date{background:#1B222D;border-color:#303C4C}
/* — Recherche Baustelle (barre + facettes) — */
[data-theme=dark] .fsearch-bar,[data-theme=dark] .fsearch-facets{background:#1B222D;border-color:#28323F}
[data-theme=dark] .fsearch-bar input{color:#E0E6EF}
[data-theme=dark] .fsearch-bar input::placeholder{color:#7E8B9C}
[data-theme=dark] .fsearch-facets select{background:#151B24;border-color:#303C4C;color:#E0E6EF}
[data-theme=dark] .fsearch-fbtn,[data-theme=dark] .fsearch-x,[data-theme=dark] .fsearch-chk{background:#151B24;border-color:#303C4C;color:#C4CEDA}
[data-theme=dark] .fsearch-fbtn.on{background:rgba(194,154,75,.16);border-color:rgba(194,154,75,.5);color:#E7D9B6}
/* — Wochen-Mosaik (colonnes + cartes + en-têtes) — */
[data-theme=dark] .wm-kw{color:#EFE6CE}
[data-theme=dark] .wm-range{color:#9AA6B4}
[data-theme=dark] .wm-col{background:#161C26;border-color:#28323F}
[data-theme=dark] .wm-col.we{background:#12171F;border-color:#242E3B}
[data-theme=dark] .wm-dh{border-bottom-color:#28323F}
[data-theme=dark] .wm-dh .wm-d{color:#E4EAF2}
[data-theme=dark] .wm-card,[data-theme=dark] .wm-slot{background:#1B222D;border-color:#28323F}
[data-theme=dark] .wm-nm{color:#C4CEDA}
[data-theme=dark] .wm-meta{color:#9AA6B4}
[data-theme=dark] .wm-more,[data-theme=dark] .wm-dh .wm-n,[data-theme=dark] .frei{color:#9AA6B4}
[data-theme=dark] .wm-foot{border-top-color:#28323F}
[data-theme=dark] .wm-fl{background:#161C26;color:#8D99A8}
[data-theme=dark] .wm-add{border-color:#303C4C;color:#9AA6B4}
[data-theme=dark] .wm-slot-ic{background:rgba(194,154,75,.14);border-color:rgba(194,154,75,.4);color:#E7D9B6}
/* — Kasten dessiné (carte + strips + inputs + pied) — */
[data-theme=dark] .bcard{background:#1B222D;border-color:#28323F;color:#D8DFE9}
[data-theme=dark] .k2-strip{background:#231F16;border-bottom-color:#3A3320}
[data-theme=dark] .k2-ic{color:#E7D9B6}
[data-theme=dark] .k2-in{background:#151B24;border-color:#303C4C;color:#E0E6EF}
[data-theme=dark] .k2-in.flat{background:transparent}
[data-theme=dark] .k2-dn,[data-theme=dark] .k2-day{color:#E4EAF2}
[data-theme=dark] .k2-days,[data-theme=dark] .k2-day{border-bottom-color:#242E3B}
[data-theme=dark] .k2-team td{border-bottom-color:#242E3B}
[data-theme=dark] .k2-foot{background:#161C26;border-top-color:#28323F}
[data-theme=dark] .k2-chk{background:#1B222D;border-color:#303C4C;color:#C4CEDA}
[data-theme=dark] .k2-close{background:rgba(194,154,75,.14);border-color:rgba(194,154,75,.4);color:#E7D9B6}
[data-theme=dark] .k2-ph,[data-theme=dark] .k2-empty{background:#1B222D;border-color:#2E3947;color:#8D99A8}
[data-theme=dark] .daychip{background:#161C26;border-color:#303C4C;color:#9AA6B4}
/* — Stunden-Matrix — */
[data-theme=dark] .matrix-scroll{background:#1B222D;border-color:#28323F}
[data-theme=dark] .matrix .mcell.tot,[data-theme=dark] .matrix .sumcol{background:#161C26;color:#96A2B2}
/* — WhatsApp : châssis assombri, aperçu de chat volontairement conservé (look WhatsApp) — */
[data-theme=dark] .wax-detail{background:#1B222D;border-color:#28323F}
[data-theme=dark] .wax-dhead{border-bottom-color:#242E3B}
[data-theme=dark] .wax-dname,[data-theme=dark] .wax-prog b{color:#E4EAF2}
[data-theme=dark] .wax-row{background:#1B222D;border-color:#28323F}
[data-theme=dark] .wax-row.on{background:rgba(194,154,75,.14);border-color:${C.prim}}
[data-theme=dark] .wax-rn{color:#E4EAF2}
[data-theme=dark] .wax-rc{background:#232D3A;color:#9AA6B4}

/* ===== V22 · Micro-interactions cohérentes + garde-fou mobile en-tête Kasten ===== */
/* — Feedback survol/pression aligné sur le reste de l'app — */
.btn-prim{transition:transform .13s,box-shadow .13s}
.iconbtn{transition:background .14s,color .14s,transform .1s}
.iconbtn:hover{background:#24405F;color:#fff}
.iconbtn:active{transform:scale(.94)}
.k2-mini,.k2-close,.fsearch-fbtn{transition:background .13s,border-color .13s,color .13s}
.cbtn{transition:transform .12s,box-shadow .12s}
.cbtn:active:not(:disabled){transform:scale(.98)}
/* — Mobile : en-tête du Kasten ouvert — éviter que les boutons soient rognés sous ~375px — */
@media(max-width:620px){
 .k2-head{flex-wrap:wrap}
 .k2-name{min-width:0}
 .k2-hbtns{margin-left:auto}
}

/* ===== V23 · Look « Atelier » — éditorial ivoire chaud, serif d'affichage, en-têtes calmes ===== */
:root{
 --gold:linear-gradient(135deg,#CBA75F 0%,#B0893C 52%,#8C6C2B 100%);
 --sh:0 1px 2px rgba(26,39,56,.04),0 6px 20px rgba(26,39,56,.06);
 --sh2:0 3px 10px rgba(26,39,56,.06),0 22px 50px rgba(26,39,56,.13);
}
/* Fond ivoire chaud */
.app-bg{background-image:
 radial-gradient(1200px 540px at 88% -12%,rgba(176,137,60,.09),transparent 60%),
 radial-gradient(900px 460px at -8% 0%,rgba(40,56,75,.05),transparent 55%),
 linear-gradient(180deg,#FBF9F5,#F6F2EA)}
[data-theme=dark] .app-bg{background:linear-gradient(180deg,#0E141B,#121821)}
/* Serif éditorial : uniquement les grands affichages, jamais les données opérationnelles */
.mainbar-t,.cock-date{font-weight:600;text-transform:none;letter-spacing:.01em}
.cock-date{font-size:var(--fs-3xl)}
.geld-hero .gh-v,.fl-hero h2,.next-main b{font-weight:600}
/* En-têtes de section : calmes & éditoriaux (fini le bloc navy) */
.sec-h{background:linear-gradient(180deg,#FFFFFF,#FBF7EF);border-bottom:1px solid #EBE4D7}
.sec-h:after{left:0;right:auto;width:56px;height:2px;background:#B0893C;opacity:.95}
.sec-n{background:transparent;color:#8F6E2C;font-weight:700;font-size:var(--fs-xl);box-shadow:none;border-radius:0}
.sec-t{color:#1A2738;text-transform:none;letter-spacing:.01em;font-size:var(--fs-lg);font-weight:600;text-shadow:none}
.sec-act .linkbtn{color:#8F6E2C}
.sec-sub{color:#5F656F}
[data-theme=dark] .sec-h{background:linear-gradient(180deg,#1E2836,#18212D);border-bottom:1px solid #2A3543}
[data-theme=dark] .sec-h:after{background:#D8B978;opacity:.9}
[data-theme=dark] .sec-n{color:#E4C98D}
[data-theme=dark] .sec-t{color:#EAF0F6}
/* KPI : surfaces tièdes */
.kpi{background:linear-gradient(180deg,#FFFFFF,#FCFAF5);border-color:#ECE6DA}
[data-theme=dark] .kpi{background:linear-gradient(180deg,#1B2430,#17202B);border-color:#28323F}
/* Cartes & hero : bords tièdes */
.sec,.cock-head,.bcard,.wa-card,.msgs-list,.msg-thread{border-color:#ECE6DA}
[data-theme=dark] .sec,[data-theme=dark] .cock-head,[data-theme=dark] .bcard{border-color:#28323F}
/* Boutons : ghost tiède */
.btn-ghost{border-color:#E2D9C8;background:#FFFEFC}
[data-theme=dark] .btn-ghost{background:#1F2835;border-color:#303C4C}
/* Tableaux : filet or discret */
.tbl th{border-bottom-color:rgba(176,137,60,.34)}
.tbl tbody tr:hover td{background:rgba(176,137,60,.05)}

/* ===== V24 · Wochenplan « Atelier » — cartes calmes à liseré + équipe en pastilles ===== */
.wm-kw{font-weight:600;font-size:var(--fs-2xl);color:#1A2738;letter-spacing:0}
.wm-range{color:#5F656F}
.wm-scroll{border-radius:0}
.wm-grid{gap:14px}
.wm-col{background:transparent;border:none;border-radius:0;padding:0;gap:12px;min-height:0}
.wm-col.we,.wm-col.today{background:transparent;box-shadow:none}
/* En-tête du jour : grand numéro serif + jour, filet or « heute » */
.wm-dh{border-bottom:1px solid #EBE4D7;padding:2px 4px 11px;align-items:baseline;gap:9px;position:relative}
.wm-dh .wm-n{font-size:var(--fs-3xl);font-weight:600;color:#1A2738;letter-spacing:0}
.wm-dh .wm-d{font-size:var(--fs-xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#9AA0A8}
.wm-today{margin-left:auto;font-size:var(--fs-3xs);font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#8F6E2C}
.wm-col.we .wm-dh .wm-n,.wm-col.we .wm-dh .wm-d{color:#A9A399}
.wm-col.today .wm-dh{border-bottom-color:transparent}
.wm-col.today .wm-dh:after{content:"";position:absolute;left:4px;right:4px;bottom:-1px;height:2px;border-radius:2px;background:linear-gradient(90deg,#B0893C,#E4D3A6)}
.wm-col.today .wm-dh .wm-n{color:#8F6E2C}
/* Carte */
.wm-card{background:#fff;border:1px solid #EAE5DB;border-left:1px solid #EAE5DB;border-radius:13px;
 box-shadow:0 1px 2px rgba(26,39,56,.04),0 5px 16px rgba(26,39,56,.05);
 padding:12px 13px 11px 15px;height:186px;overflow:hidden;position:relative;display:flex;flex-direction:column;cursor:pointer;
 transition:transform .14s,box-shadow .14s,border-color .14s}
.wm-card:hover{transform:translateY(-2px);box-shadow:0 3px 10px rgba(26,39,56,.06),0 18px 40px rgba(26,39,56,.10);border-color:#E1D8C7}
.wm-card:focus-visible{outline:2px solid #B0893C;outline-offset:2px}
.wm-spine{position:absolute;left:0;top:12px;bottom:12px;width:3px;border-radius:0 3px 3px 0;background:#9AA0A8}
.wm-card.st-g,.wm-card.st-b,.wm-card.st-a,.wm-card.st-r,.wm-card.st-x{border-left-color:#EAE5DB}
.wm-card.st-g .wm-spine{background:#3E7A4C}.wm-card.st-b .wm-spine{background:#3C6598}.wm-card.st-a .wm-spine{background:#B06A22}.wm-card.st-r .wm-spine{background:#A2332F}.wm-card.st-x .wm-spine{background:#9AA0A8}
.wm-span{display:inline-flex;align-items:center;gap:5px;font-size:var(--fs-3xs);font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-gold);background:#F4EBD6;border:1px solid #E4D3A6;padding:2px 8px;border-radius:20px;margin-bottom:8px}
.wm-top{display:flex;align-items:flex-start;justify-content:space-between;gap:6px}
/* 29.09.2026 — ECART 3 DU SWEEP, LE CAS D ECOLE. 840 occurrences : le nom
   de la Baustelle de la matrice du Wochenplan etait rendu dans une boite
   de 34 a 51 px pour un texte qui en demandait 142 a 177, coupe par
   text-overflow:ellipsis. « VT2609-B07 Kaiserslautern » devenait
   « VT26… » : l ecran ne disait jamais de quel chantier il parlait, et il
   ne disait pas non plus qu il ne le disait pas.
   Le nom se lit desormais ENTIER, sur autant de lignes qu il en faut. La
   coupure de secours est break-word et non anywhere : la boite garde la
   largeur minimale du plus long MOT, donc « Kaiserslautern » ne part pas
   en une lettre par ligne (garde v10.ein-wort-bricht-nicht-in-der-mitte).
   La carte grandit : c est le prix, et c est le bon. */
.wm-name{font-size:var(--fs-md);font-weight:700;color:#1A2738;line-height:1.2;letter-spacing:-.005em;flex:1;min-width:0;white-space:normal;overflow-wrap:break-word}
.wm-state{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;font-size:var(--fs-3xs);font-weight:800;letter-spacing:.03em;text-transform:uppercase;padding:3px 6px;border-radius:20px;white-space:nowrap}
.wm-state .wm-sd{width:5px;height:5px;border-radius:50%}
.wm-state.st-g{background:#EAF2EB;color:${C.green}}.wm-state.st-g .wm-sd{background:#3E7A4C}
.wm-state.st-b{background:#E9F0F7;color:#3C6598}.wm-state.st-b .wm-sd{background:#3C6598}
.wm-state.st-a{background:#F8EFE3;color:#8A5119}.wm-state.st-a .wm-sd{background:#8A5119}
.wm-state.st-r{background:#F7E9E7;color:#A2332F}.wm-state.st-r .wm-sd{background:#A2332F}
.wm-state.st-x{background:#F1ECE2;color:var(--tx-muted)}.wm-state.st-x .wm-sd{background:#9AA0A8}
.wm-meta{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;overflow:hidden;margin:7px 0 9px;font-size:var(--fs-xs);color:#45505F;font-weight:500;flex-shrink:0}
.wm-top,.wm-span{flex-shrink:0}
.wm-meta b{font-weight:700;color:#1A2738}
.wm-meta .wm-kunde{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.wm-meta .wm-dot{width:3px;height:3px;border-radius:50%;background:#9AA0A8;display:inline-block;flex:0 0 auto}
.wm-anr{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.03em;color:var(--tx-gold);background:#F4EBD6;padding:1px 6px;border-radius:6px;flex:0 0 auto}
.wm-crew{display:flex;flex-direction:column;gap:7px;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;margin-right:-3px;padding-right:3px;scrollbar-width:thin;scrollbar-color:#D8CFBF transparent}
.wm-crew::-webkit-scrollbar{width:5px}.wm-crew::-webkit-scrollbar-thumb{background:#D8CFBF;border-radius:4px}
[data-theme=dark] .wm-crew{scrollbar-color:#3A4656 transparent}[data-theme=dark] .wm-crew::-webkit-scrollbar-thumb{background:#3A4656}
.wm-crow{display:flex;align-items:center;gap:8px}
.wm-ava{width:25px;height:25px;border-radius:50%;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:var(--fs-3xs);font-weight:800;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22)}
.wm-ci{min-width:0;display:flex;flex-direction:column;line-height:1.22}
.wm-ci b{font-size:var(--fs-xs);font-weight:600;color:#1A2738;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wm-ci em{font-size:var(--fs-3xs);font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#9AA0A8;font-style:normal}
.wm-car{margin-left:auto;font-size:var(--fs-sm);flex:0 0 auto}
.wm-more{font-size:var(--fs-xxs);font-weight:700;color:#5F656F;padding-left:2px}
/* Update 15 (28.09.2026) : le materiel du jour sur la carte du mosaique. Une
   seule regle — les puces heritent la taille et la couleur du conteneur, pour
   qu'aucun second reglage ne vieillisse a cote de celui-ci. */
.wm-mat{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:5px;font-size:var(--fs-3xs);font-weight:600;color:#5F656F;flex-shrink:0}
.wm-foot{display:flex;align-items:center;gap:9px;margin-top:auto;padding-top:9px;border-top:1px solid #F0EBE0;flex-shrink:0}
.wm-ticks{display:flex;gap:4px}
.wm-tick{font-size:var(--fs-3xs);font-weight:800;letter-spacing:.05em;color:var(--tx-muted);border:1px solid #EAE5DB;border-radius:5px;padding:2px 5px;background:#FCFAF6}
.wm-tick.on{color:${C.green};border-color:#BBD8BD;background:#EAF2EB}
.wm-conf{margin-left:auto;font-size:var(--fs-xxs);font-weight:700;color:#5F656F}
.wm-conf.done{color:#3E7A4C}
.wm-warn{color:#8A5119;font-size:var(--fs-sm);flex:0 0 auto;margin-left:1px}
/* Emplacement vide raffiné */
.wm-slot{background:transparent;border:1px dashed #E0D6C4;border-left:1px dashed #E0D6C4;border-radius:13px;height:186px;
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:16px 10px;box-shadow:none;cursor:pointer;
 transition:border-color .15s,color .15s,background .15s}
.wm-slot:hover{border-color:#E4D3A6;background:rgba(176,137,60,.05);box-shadow:none;transform:none}
.wm-slot-ic{width:28px;height:28px;border-radius:50%;border:1px solid #D8CBAF;background:transparent;color:#9C8442;font-size:var(--fs-lg);font-weight:400;display:flex;align-items:center;justify-content:center;transition:all .15s}
.wm-slot:hover .wm-slot-ic{border-color:#B0893C;color:#8F6E2C;background:rgba(176,137,60,.08)}
.wm-slot-t{font-size:var(--fs-3xs);font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#9AA0A8;transition:color .15s}
.wm-slot:hover .wm-slot-t{color:#8F6E2C}
.wm-add{border:1px dashed #E0D6C4;color:#9AA0A8;background:transparent;border-radius:10px;font-size:var(--fs-xs);font-weight:700;padding:9px}
.wm-add:hover{border-color:#E4D3A6;color:#8F6E2C}
.wm-free{color:#A9A399}

/* — Dark « Atelier » du board — */
[data-theme=dark] .wm-col{background:transparent}
[data-theme=dark] .wm-card.st-g,[data-theme=dark] .wm-card.st-b,[data-theme=dark] .wm-card.st-a,[data-theme=dark] .wm-card.st-r,[data-theme=dark] .wm-card.st-x{border-left-color:#28323F}
[data-theme=dark] .wm-kw{color:#EAF0F6}
[data-theme=dark] .wm-range{color:#8B96A4}
[data-theme=dark] .wm-dh{border-bottom-color:#26313F}
[data-theme=dark] .wm-dh .wm-n{color:#EAF0F6}
[data-theme=dark] .wm-dh .wm-d{color:#7B8695}
[data-theme=dark] .wm-col.we .wm-dh .wm-n,[data-theme=dark] .wm-col.we .wm-dh .wm-d{color:#6C7784}
[data-theme=dark] .wm-today,[data-theme=dark] .wm-col.today .wm-dh .wm-n{color:#E4C98D}
[data-theme=dark] .wm-col.today .wm-dh:after{background:linear-gradient(90deg,#D8B978,#4A3D22)}
[data-theme=dark] .wm-card{background:#161F2C;border-color:#28323F;box-shadow:0 1px 2px rgba(0,0,0,.3),0 8px 20px rgba(0,0,0,.32)}
[data-theme=dark] .wm-card:hover{border-color:#33404F;box-shadow:0 4px 14px rgba(0,0,0,.4),0 20px 44px rgba(0,0,0,.5)}
[data-theme=dark] .wm-name{color:#EAF0F6}
[data-theme=dark] .wm-meta{color:#AAB6C4}
[data-theme=dark] .wm-meta b{color:#EAF0F6}
[data-theme=dark] .wm-anr,[data-theme=dark] .wm-span{color:#E4C98D;background:#221D12;border-color:#4A3D22}
[data-theme=dark] .wm-ci b{color:#E9EEF4}
[data-theme=dark] .wm-ci em,[data-theme=dark] .wm-more,[data-theme=dark] .wm-conf{color:#8B96A4}
[data-theme=dark] .wm-foot{border-top-color:#242E3B}
[data-theme=dark] .wm-tick{color:#7B8695;border-color:#2E3A49;background:#141C27}
[data-theme=dark] .wm-tick.on{color:#6FB07D;border-color:#2C4A33;background:#16241A}
[data-theme=dark] .wm-state.st-g{background:#16241A;color:#6FB07D}
[data-theme=dark] .wm-state.st-b{background:#15212E;color:#7BA3D4}
[data-theme=dark] .wm-state.st-a{background:#241A10;color:#D69A5C}
[data-theme=dark] .wm-state.st-r{background:#271615;color:#D97C77}
[data-theme=dark] .wm-state.st-x{background:#1B2430;color:#8B96A4}
[data-theme=dark] .wm-slot{border-color:#38414E}
[data-theme=dark] .wm-slot:hover{border-color:#4A3D22;background:rgba(216,185,120,.06)}
[data-theme=dark] .wm-slot-ic{border-color:#4A3D22;color:#C9A75F}
[data-theme=dark] .wm-slot-t{color:#7B8695}

/* ===== V25 · Atelier — éditeur Kasten dessiné + bandeau stats calmés ===== */
/* En-tête de l'éditeur : fini le navy → clair, nom serif encre, accents or */
.k2-head{background:linear-gradient(180deg,#FFFFFF,#FBF7EF);border-bottom:1px solid #EBE4D7}
.k2-rail{background:linear-gradient(180deg,#B0893C,#8F6E2C)}
.k2-name{color:#1A2738;font-weight:600;font-size:var(--fs-2xl);letter-spacing:.005em}
.k2-name::placeholder{color:#B7AE9E}
.k2-name:focus{border-bottom:1px solid #B0893C}
.k2-name-edit{display:flex;flex-direction:column;gap:2px;flex:1;min-width:160px;padding:5px 9px;border:1px solid #DED5C5;border-radius:9px;background:#fff;cursor:text}
.k2-name-edit:focus-within{border-color:#B0893C;box-shadow:0 0 0 3px rgba(176,137,60,.12)}
.k2-name-label{font-size:var(--fs-3xs);line-height:1;text-transform:uppercase;letter-spacing:.08em;color:#8F6E2C;font-weight:800}
.k2-name-edit .k2-name{width:100%;padding:0;min-height:24px}
.k2-span{background:#F4EBD6;border:1px solid #E4D3A6;color:var(--tx-gold)}
.k2-mini{background:#F1ECE2;color:var(--tx-gold)}
.k2-mini:hover{background:#EAE1D0}
.k2-mini.danger{color:#A2332F}
[data-theme=dark] .k2-head{background:linear-gradient(180deg,#1E2836,#18212D);border-bottom-color:#2A3543}
[data-theme=dark] .k2-name{color:#EAF0F6}
[data-theme=dark] .k2-name::placeholder{color:#6C7784}
[data-theme=dark] .k2-name-edit{background:#141C27;border-color:#34404E}

/* Aperçu fiable des photos et pièces jointes (sans pop-up navigateur). */
.datei-vorschau-bg{position:fixed;inset:0;z-index:120;background:rgba(10,15,24,.76);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}
.datei-vorschau{width:min(1040px,96vw);height:min(820px,92vh);background:#fff;border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden;display:flex;flex-direction:column}
.datei-vorschau-h{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #E6E0D5;min-height:48px}
.datei-vorschau-h>b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.datei-vorschau-inhalt{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#F2F0EB;padding:12px;overflow:auto}
.datei-vorschau-inhalt>img{display:block;max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;box-shadow:0 4px 20px rgba(0,0,0,.12)}
.datei-vorschau-inhalt>iframe{width:100%;height:100%;border:0;border-radius:8px;background:#fff}
.datei-mini-hinweis{width:min(560px,90%);min-height:310px;border:1px solid #D7C8A6;border-radius:18px;background:linear-gradient(145deg,#FFFCF5,#F2E8D4);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:28px;box-sizing:border-box;color:#1A2738}
.datei-mini-hinweis>span{font-size:72px}.datei-mini-hinweis>b{font-size:var(--fs-3xl);overflow-wrap:anywhere}.datei-mini-hinweis>p{margin:0;max-width:440px;font-weight:650}.datei-mini-hinweis>small{color:#706759}
.pf-foto-platzhalter{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:var(--fs-4xl);background:linear-gradient(145deg,#F5EBD7,#E6D5AF);color:#72561E}.pf-foto-platzhalter small{font-size:var(--fs-3xs);font-weight:800;letter-spacing:.08em;text-transform:uppercase}
[data-theme=dark] .datei-vorschau{background:#161F2C;color:#EAF0F6}
[data-theme=dark] .datei-vorschau-h{border-color:#2D3948}
[data-theme=dark] .datei-vorschau-inhalt{background:#0E151F}
[data-theme=dark] .datei-mini-hinweis{background:linear-gradient(145deg,#1E2937,#121A25);border-color:#5B4824;color:#EAF0F6}.datei-mini-hinweis>small{color:#8D98A6}
@media(max-width:640px){.datei-vorschau-bg{padding:0}.datei-vorschau{width:100vw;height:100dvh;border-radius:0}.datei-vorschau-h{padding:8px}.datei-vorschau-h .btn-ghost{font-size:0}.datei-vorschau-h .btn-ghost:first-letter{font-size:var(--fs-xl)}}
[data-theme=dark] .k2-span{background:#221D12;border-color:#4A3D22;color:#E4C98D}
[data-theme=dark] .k2-mini{background:#222E3C;color:#E4C98D}
[data-theme=dark] .k2-mini:hover{background:#2A3644}
/* Bandeau stats du Wochenplan : navy → strip clair raffiné */
.geld-banner{background:linear-gradient(180deg,#FFFFFF,#FBF7EF);color:#45505F;border:1px solid #EBE4D7;box-shadow:var(--sh)}
.geld-banner b{color:#1A2738}
[data-theme=dark] .geld-banner{background:linear-gradient(180deg,#1B2430,#161F2C);color:#AAB6C4;border-color:#28323F}
[data-theme=dark] .geld-banner b{color:#EAF0F6}

/* ===== V26 · Finitions Atelier — derniers gaps froids & dark-mode (audit multi-agents) ===== */
/* Mitteilungen : trou dark-mode complet (panneaux + aperçus + bulles reçues) */
[data-theme=dark] .msgs-list{background:#1B222D;border-color:#28323F}
[data-theme=dark] .msgs-item{background:#1B222D;border-bottom-color:#242E3B}
[data-theme=dark] .msgs-item.on{background:rgba(194,154,75,.14)}
[data-theme=dark] .msgs-item:not(.on):hover{background:#1F2835}
[data-theme=dark] .mi-body b{color:#E4EAF2}
[data-theme=dark] .mi-body em{color:#9AA6B4}
[data-theme=dark] .msg-thread{background:#1B222D;border-color:#28323F}
[data-theme=dark] .bub:not(.me){background:#222C3A;color:#E4EAF2}
[data-theme=dark] .bub:not(.me) .bub-who{color:#9AA6B4}
.thread-head{background:linear-gradient(180deg,#FDFBF6,#F6F1E7)}
/* Stammdaten / Mein Zugang : role-chip (règle sidebar) illisible sur carte ivoire → jeton or */
.sec .role-chip{background:#F4EBD6;border:1px solid #E4D3A6;color:var(--tx-gold)}
[data-theme=dark] .sec .role-chip{background:#221D12;border-color:#4A3D22;color:#E4C98D}
/* Lohn-Monat : ligne de détail dépliée, pendant dark manquant */
[data-theme=dark] .lm-det td{background:#201B12;border-bottom-color:#3A3320;color:#CDD6E2}
/* LineChart : quadrillage + étiquettes d'axe froids → tièdes (grille = <line>, axes = <g> text) */
.chartbox svg line{stroke:#E7E0D2}
[data-theme=dark] .chartbox svg line{stroke:#2A3340}
.chartbox svg g text{fill:#9C927F}
[data-theme=dark] .chartbox svg g text{fill:#8C8676}
/* Cartes bilan (.bst-card) : dégradé bleuté froid → blanc chaud */
.bst-card{background:linear-gradient(180deg,#FFFFFF,#FCFAF5)}
/* Stunden-Matrix : bordures internes de cellules, pendant dark manquant */
[data-theme=dark] .matrix th,[data-theme=dark] .matrix td{border-color:#28323F}
/* Matrix : sous-libellé KW froid → or discret (fond navy inchangé) */
.kwcol small{color:rgba(212,188,133,.7)}
/* App Mitarbeiter : pendants dark manquants (accordéon, encarts, bandeau auto, bouton problème) */
[data-theme=dark] .acc{background:#161C26;color:#C4CEDA}
[data-theme=dark] .mc-hinweis{background:#221D12;color:#E4C98D}
[data-theme=dark] .ma-warn{background:#241719;color:#D97C77}
[data-theme=dark] .autochip{background:#1F1A2B;color:#C3B2DE}
[data-theme=dark] .btn-problem{background:#241719;border-color:#41262A;color:#D97C77}
[data-theme=dark] .btn-problem:hover{background:#2E1D1B}

/* Erlös je Baustelle : bandeau d'alerte facture stornée */
.bst-storno{background:#F7E9E7;border:1px solid #EBC9C6;border-left:3px solid #A2332F;color:#8A2A26;border-radius:10px;padding:9px 12px;margin:2px 0 8px;font-size:var(--fs-sm);font-weight:700;line-height:1.45}
[data-theme=dark] .bst-storno{background:#271615;border-color:#4A2B27;color:#E4A6A2}

/* ---------- P2 · Cloche unifiée & centre de notifications ---------- */
.nbell-wrap{position:relative;flex:0 0 auto}
.nbell{position:relative;width:37px;height:37px;border-radius:10px;border:1.5px solid rgba(19,26,38,.13);background:rgba(255,255,255,.92);color:#12253D;display:inline-flex;align-items:center;justify-content:center;padding:0;transition:border-color .13s,background .13s,color .13s,transform .13s}
.nbell:hover{border-color:${C.slate2};transform:translateY(-1px)}
.nbell:active{transform:scale(.94)}
.nbell.has{color:var(--tx-gold);border-color:${C.primSoft};background:${C.primPale}}
/* 29.09.2026 — ECART 4 DU SWEEP : 2 220 debordements, la plus grosse part
   du compte, et toujours le meme objet — le « 99+ » de la cloche, present
   sur tout ecran de bureau. La pastille etait un ROND fige (16 x 16) avec
   4 px de rembourrage : trois signes n y tiennent pas, et rien ne leur
   interdisait de passer a la ligne dans une boite haute de 16 px.
   Elle devient une GELULE : la hauteur reste maitresse (18 px, interligne
   1 pour que la ligne ne depasse jamais la boite), le rayon suit la
   hauteur, et la largeur grandit avec le texte au lieu de le couper.
   Un seul chiffre garde un rond, parce que min-width vaut la hauteur. */
.nbell-badge{position:absolute;top:-5px;right:-5px;background:${C.red};color:#fff;font-size:var(--fs-3xs);font-weight:900;min-width:18px;height:18px;line-height:1;white-space:nowrap;border-radius:999px;display:flex;align-items:center;justify-content:center;padding:0 5px;font-style:normal;box-shadow:0 0 0 2px ${C.paper};font-variant-numeric:tabular-nums}
/* .nbell-ov retiré le 12.09.2026 : voile cadré sur la barre, il ne fermait rien (NotificationBell.jsx) */
.nbell-panel{position:absolute;top:calc(100% + 9px);right:0;width:384px;max-width:calc(100vw - 24px);background:${C.card};border:1px solid ${C.line};border-radius:16px;box-shadow:var(--sh2);z-index:45;overflow:hidden;animation:ncIn .18s cubic-bezier(.2,.9,.3,1.1)}
@keyframes ncIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
/* n°93/94 : le CONTENEUR du centre de notifications + l'horodatage — ils
   n'avaient AUCUN style (audit classes orphelines). */
.ncenter{display:flex;flex-direction:column;min-width:0}
.nc-zeit{color:${C.slate2};font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
/* Deux actions coexistent maintenant dans cet en-tete (« tout marquer lu »
   et « nettoyer les reglees ») : sans retour a la ligne, la seconde sortait
   du panneau, coupee au milieu d'un mot. */
.nc-head{display:flex;align-items:center;gap:7px 10px;flex-wrap:wrap;padding:13px 15px 10px;border-bottom:1px solid ${C.lineSoft}}
.nc-head b{font-size:var(--fs-lg);font-weight:900;letter-spacing:-.2px;color:${C.ink};margin-right:auto}
.nc-alle{background:none;border:none;color:${C.prim};font-weight:800;font-size:var(--fs-xs);padding:0;white-space:nowrap;transition:color .13s}
.nc-alle:hover{color:${C.primDeep}}
.nc-close{margin-left:auto;flex:0 0 auto;width:26px;height:26px;border-radius:8px;border:1px solid ${C.lineSoft};background:none;color:${C.slate2};font-size:var(--fs-sm);font-weight:800;display:inline-flex;align-items:center;justify-content:center;padding:0;transition:color .13s,border-color .13s}
/* le X reste a droite de SA ligne, meme quand l'en-tete passe a la ligne */
.nc-close:hover{color:${C.ink};border-color:${C.slate2}}
.nc-filter{display:flex;gap:5px;padding:9px 13px;border-bottom:1px solid ${C.lineSoft}}
/* 12.09.2026 — MESURE D'ECRAN : le filtre « Alle » du panneau des cloches
   faisait 41 px de large pour 44 de haut. La loi du pouce (L2) veut 44 dans
   les DEUX sens ; la hauteur venait d'une regle globale, la largeur suivait
   le mot. Un mot court fabriquait donc une cible trop petite, et seul le
   plus court des quatre etait fautif — c'est pourquoi personne ne l'avait
   vu a l'oeil. */
.nc-filter button{border:1.5px solid ${C.line};background:#fff;color:var(--tx-muted);font-weight:800;font-size:var(--fs-xxs);padding:5px 10px;min-width:44px;border-radius:999px;transition:all .13s}
.nc-filter button:hover{border-color:${C.slate2}}
.nc-filter button.on{background:${C.shell};border-color:${C.shell};color:#fff}
.nc-body{max-height:min(58vh,480px);overflow-y:auto;padding:5px 8px 10px}
.nc-sec{font-size:var(--fs-3xs);font-weight:900;letter-spacing:.7px;text-transform:uppercase;color:var(--tx-muted);padding:10px 8px 5px;display:flex;align-items:center;gap:7px}
/* §11.1 — la prochaine chose à faire, et les groupes « un fait = un problème ». */
.nc-naechste{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;
  margin:8px 0 4px;padding:10px 12px;border:1px solid ${C.prim}44;border-radius:12px;cursor:pointer;
  background:linear-gradient(180deg,${C.primPale},#fff)}
.nc-naechste b{font-size:var(--fs-3xs);letter-spacing:.7px;text-transform:uppercase;color:${C.primDeep}}
.nc-naechste span{font-size:var(--fs-md);font-weight:800;color:${C.ink}}
.nc-naechste i{font-style:normal;font-size:var(--fs-xs);color:var(--tx-muted)}
.nc-modus{margin-left:auto;border:none;background:none;color:${C.blue};font-size:var(--fs-3xs);
  font-weight:800;text-transform:none;letter-spacing:0;cursor:pointer;text-decoration:underline}
.nc-gruppe{border-bottom:1px solid ${C.lineSoft}}
.nc-gruppe-h{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:none;background:none;
  padding:11px 10px;cursor:pointer;font-family:inherit;font-size:var(--fs-sm);color:${C.ink}}
.nc-gruppe-h b{font-weight:800}
.nc-gruppe-h .fns{font-size:var(--fs-xs);color:var(--tx-muted)}
.nc-gruppe-pf{color:${C.slate2}}
.nc-gruppe .nc-item{padding-left:26px;background:${C.paper}}
.nc-sec i{font-style:normal;background:${C.redSoft};color:${C.red};min-width:16px;height:16px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;padding:0 4px;font-size:var(--fs-3xs)}
.nc-item{display:flex;gap:9px;padding:10px 11px 10px 9px;border-radius:11px;border-left:3px solid transparent;cursor:pointer;transition:background .13s}
.nc-item:hover,.nc-item:focus-visible{background:${C.skyPale}}
.nc-item.p-kritisch{border-left-color:${C.red}}
.nc-item.p-wichtig{border-left-color:${C.amber}}
.nc-item.p-info{border-left-color:${C.line}}
.nc-item.erledigt{opacity:.6}
.nc-dot{flex:0 0 auto;width:8px;height:8px;border-radius:50%;margin-top:5px;background:${C.slate2};box-shadow:0 0 0 3px ${C.lineSoft}}
.p-kritisch>.nc-dot{background:${C.red};box-shadow:0 0 0 3px ${C.redSoft}}
.p-wichtig>.nc-dot{background:${C.amber};box-shadow:0 0 0 3px ${C.amberSoft}}
.nc-main{min-width:0;flex:1}
.nc-t{font-size:var(--fs-md);font-weight:800;color:${C.ink};display:flex;align-items:center;gap:6px}
.nc-neu{width:7px;height:7px;border-radius:50%;background:${C.prim};display:inline-block;flex:0 0 auto}
.nc-x{font-size:var(--fs-sm);color:var(--tx-body);line-height:1.45;margin-top:2px}
.nc-meta{display:flex;gap:8px;align-items:center;margin-top:4px;font-size:var(--fs-xxs);color:var(--tx-muted);font-weight:700}
.nc-frist{background:${C.amberSoft};color:${C.amber};padding:2px 7px;border-radius:8px;font-weight:900;font-variant-numeric:tabular-nums;white-space:nowrap}
.nc-frist.ueber{background:${C.redSoft};color:${C.red}}
.nc-ack{margin-top:7px;background:linear-gradient(180deg,${C.primSoft},${C.prim});color:#221A08;border:none;padding:7px 12px;border-radius:9px;font-weight:900;font-size:var(--fs-xs);box-shadow:0 3px 10px rgba(176,137,60,.3);transition:transform .13s}
.nc-ack:hover{transform:translateY(-1px)}
/* REFINEMENT #11 — Handlungen contextuelles au clic (registre typ→actions) */
.nc-aktionen{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}
.nc-akt{border:1px solid ${C.line};background:${C.card};color:var(--tx-body);padding:6px 11px;border-radius:9px;font-weight:800;font-size:var(--fs-xs);line-height:1.1;cursor:pointer;transition:transform .12s,background .12s,border-color .12s;white-space:nowrap}
.nc-akt:hover{transform:translateY(-1px)}
.nc-akt.prim{border-color:transparent}
.nc-akt-bestaetigen{color:${C.primDeep};border-color:${C.primSoft}}
.nc-akt-bestaetigen.prim{background:linear-gradient(180deg,${C.primSoft},${C.prim});color:#221A08;box-shadow:0 3px 10px rgba(176,137,60,.3)}
.nc-akt-nav.prim{background:${C.blue};color:#fff;box-shadow:0 3px 10px rgba(60,101,152,.28)}
.nc-akt-ablehnen{color:${C.red};border-color:${C.redSoft}}
.nc-akt-ablehnen:hover{background:${C.redSoft}}
.nc-akt-snooze{margin-left:auto;color:var(--tx-muted);font-weight:700;background:transparent}
.nc-akt-snooze:hover{background:${C.lineSoft}}
.nc-leer{padding:26px 14px;text-align:center;color:var(--tx-muted);font-size:var(--fs-sm)}
.nc-leer b{display:block;font-size:var(--fs-3xl);margin-bottom:6px;filter:grayscale(.3);opacity:.8}
/* Barre Mitarbeiter (navy) : cloche assortie aux .iconbtn, mobile-first */
.mahead .nbell{background:${C.shell3};border:none;color:#B9C2CC;width:38px;height:38px;border-radius:11px}
.mahead .nbell:hover{background:#24405F;color:#fff;transform:none}
.mahead .nbell.has{background:#24405F;color:${C.primSoft}}
.mahead .nbell-badge{box-shadow:0 0 0 2px ${C.shell}}
@media(max-width:620px){.nbell-panel{position:fixed;top:calc(60px + env(safe-area-inset-top));left:10px;right:10px;width:auto;max-width:none}.nc-body{max-height:min(64vh,560px)}}
/* Thème sombre */
[data-theme=dark] .nbell{background:rgba(27,34,45,.9);color:#C4CEDA;border-color:#2A3442}
[data-theme=dark] .nbell.has{color:#E7CE8E;border-color:rgba(194,154,75,.4);background:rgba(194,154,75,.12)}
[data-theme=dark] .nbell-badge{box-shadow:0 0 0 2px #10151D}
[data-theme=dark] .nbell-panel{background:#151B24;border-color:#2A3442}
[data-theme=dark] .nc-head b{color:#E8EDF3}
[data-theme=dark] .nc-head,[data-theme=dark] .nc-filter{border-bottom-color:#232C39}
[data-theme=dark] .nc-filter button{background:#1B222D;border-color:#2A3442;color:#93A0AF}
[data-theme=dark] .nc-filter button.on{background:${C.primSoft};border-color:${C.primSoft};color:#221A08}
[data-theme=dark] .nc-item:hover,[data-theme=dark] .nc-item:focus-visible{background:#1B2430}
[data-theme=dark] .nc-item.p-info{border-left-color:#2A3442}
[data-theme=dark] .nc-dot{box-shadow:0 0 0 3px #232C39}
[data-theme=dark] .nc-t{color:#E8EDF3}
[data-theme=dark] .nc-x{color:#A7B2BF}
[data-theme=dark] .nc-akt{background:#1B222D;border-color:#2A3442;color:#C4CEDA}
[data-theme=dark] .nc-akt-bestaetigen{color:${C.primSoft};border-color:rgba(194,154,75,.4)}
[data-theme=dark] .nc-akt-bestaetigen.prim{color:#221A08}
[data-theme=dark] .nc-akt-nav.prim{color:#fff}
[data-theme=dark] .nc-akt-ablehnen{color:#E7908B;border-color:rgba(162,51,47,.5)}
[data-theme=dark] .nc-akt-ablehnen:hover{background:rgba(162,51,47,.18)}
[data-theme=dark] .nc-akt-snooze{color:#93A0AF}
[data-theme=dark] .nc-akt-snooze:hover{background:#232C39}

/* ---------- P2 · Bestätigung tri-état (vue MA + Wochenboard) ---------- */
.bst{margin-top:9px;border-top:1px dashed ${C.line};padding-top:8px;display:flex;flex-direction:column;gap:7px}
.bst-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.bst-pill{font-weight:900;font-size:var(--fs-xs);padding:4px 10px;border-radius:9px;letter-spacing:.2px;white-space:nowrap}
.bst-pill.gruen{background:${C.greenSoft};color:${C.green}}
.bst-pill.orange{background:${C.amberSoft};color:${C.amber}}
.bst-pill.rot{background:${C.redSoft};color:${C.red}}
.bst-grund{font-size:var(--fs-xs);color:var(--tx-muted);font-style:italic}
.bst-ok{background:linear-gradient(180deg,#3a7d3f,${C.green});color:#fff;border:none;padding:8px 14px;border-radius:10px;font-weight:900;font-size:var(--fs-sm);box-shadow:0 4px 12px rgba(62,122,76,.25)}
.bst-ok:disabled,.bst-nein:disabled,.bst-later:disabled,.bst-wbtn:disabled{opacity:.5}
.bst-nein{background:#fff;color:${C.red};border:1.5px solid #E8C9C7;padding:7px 13px;border-radius:10px;font-weight:800;font-size:var(--fs-sm)}
.bst-nein.solid{background:${C.red};color:#fff;border-color:${C.red}}
.bst-later{background:#fff;color:${C.amber};border:1.5px solid #EFD8BD;padding:7px 13px;border-radius:10px;font-weight:800;font-size:var(--fs-sm)}
.bst-form{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.bst-form .inp{flex:1;min-width:150px}
/* La phrase qui dit POURQUOI le bouton est inerte : sur une ligne à elle
   (flex-basis 100%), sinon elle se glisse entre deux boutons et se lit
   comme une étiquette de bouton. */
.bst-hint{flex-basis:100%;font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.35}
.bst-band{background:${C.amberSoft};border:1px solid #EFD8BD;color:#7C4713;border-radius:10px;padding:8px 10px;font-size:var(--fs-sm);display:flex;flex-direction:column;gap:3px}
.bst-band b{font-size:var(--fs-sm)}
/* 11.08 : ceinture ET bretelles. Le lien de carte ne s'imprime plus ici
   (SchichtBestaetigung le remplace par son etiquette), mais une valeur longue
   sans espace — adresse, nom de Baustelle — sortirait encore du cadre sur
   telephone. Ce qui deborde doit revenir a la ligne, jamais etre coupe. */
.bst-diff{font-size:var(--fs-xs);overflow-wrap:break-word;word-break:break-word;min-width:0}
.bst-band{min-width:0}
.bst-diff s{opacity:.55;font-weight:600}
.bst-diff b{color:#7C4713}
.mcard.bst-geaendert{border-left-color:${C.amber}}
.mcard.bst-abgelehnt{border-left-color:${C.red}}
.bst-woche{display:flex;align-items:center;gap:10px;background:${C.amberSoft};border:1px solid #EFD8BD;border-radius:14px;padding:11px 13px;margin:0 0 10px;flex-wrap:wrap}
.bst-woche span{font-size:var(--fs-sm);font-weight:700;color:#7C4713}
.bst-woche-txt{display:flex;flex-direction:column;gap:5px;flex:1;min-width:190px}
.bst-neu{line-height:1.45}
.ub-chip.blau{background:${C.skyPale};color:${C.blue};border:1px solid ${C.lineSoft}}
.bst-wbtn{margin-left:auto;background:linear-gradient(180deg,#3a7d3f,${C.green});color:#fff;border:none;padding:11px 16px;border-radius:12px;font-weight:900;font-size:var(--fs-md);box-shadow:0 6px 16px rgba(62,122,76,.3)}
.cbar-hint{width:100%;background:#fff;border:2px solid #EFD8BD;color:${C.amber};padding:12px;border-radius:14px;font-size:var(--fs-md);font-weight:800;text-align:center}
.cbar-hint.rot{border-color:#E8C9C7;color:${C.red}}
.wm-ci b.bst-nm-gruen{color:${C.green}}
.wm-ci b.bst-nm-orange{color:${C.amber}}
.wm-ci b.bst-nm-rot{color:${C.red}}
[data-theme=dark] .bst{border-top-color:#28323F}
[data-theme=dark] .bst-pill.gruen{background:#16281C;color:#7FC08B}
[data-theme=dark] .bst-pill.orange{background:#2E2213;color:#D9A05B}
[data-theme=dark] .bst-pill.rot{background:#2E1717;color:#D98080}
[data-theme=dark] .bst-band,[data-theme=dark] .bst-woche{background:#2E2213;border-color:#4A3A1E;color:#E3C089}
[data-theme=dark] .bst-band b,[data-theme=dark] .bst-diff b,[data-theme=dark] .bst-woche span{color:#E3C089}
[data-theme=dark] .bst-nein,[data-theme=dark] .bst-later{background:#1B222D}
[data-theme=dark] .cbar{background:linear-gradient(transparent,#141922 30%)}
[data-theme=dark] .cbar-hint{background:#1B222D;border-color:#4A3A1E;color:#D9A05B}
[data-theme=dark] .cbar-hint.rot{border-color:#4A2222;color:#D98080}
[data-theme=dark] .wm-ci b.bst-nm-gruen{color:#7FC08B}
[data-theme=dark] .wm-ci b.bst-nm-orange{color:#D9A05B}
[data-theme=dark] .wm-ci b.bst-nm-rot{color:#D98080}

/* ---------- P2 · Wer hat nicht bestätigt + Rückmeldung WhatsApp ---------- */
.ub{display:flex;flex-direction:column;gap:4px}
.ub-row{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.amber};border-radius:14px;padding:12px 14px;margin-bottom:9px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ub-row.late{border-left-color:${C.red}}
.ub-main{flex:1;min-width:230px;display:flex;flex-direction:column;gap:5px}
.ub-name{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:var(--fs-lg)}
.ub-chip{font-size:var(--fs-xxs);font-weight:900;padding:3px 8px;border-radius:8px;white-space:nowrap}
.ub-chip.rot{background:${C.redSoft};color:${C.red}}
.ub-chip.rot2{background:#fff;border:1px solid #E8C9C7;color:${C.red}}
.ub-chip.orange{background:${C.amberSoft};color:${C.amber}}
.ub-meta{font-size:var(--fs-xs);color:var(--tx-muted);display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.ub-late{color:${C.red}}
.ub-stufe{font-weight:800;padding:2px 8px;border-radius:8px;background:${C.lineSoft};color:var(--tx-muted)}
.ub-stufe.s2{background:${C.amberSoft};color:${C.amber}}
.ub-stufe.s3{background:${C.redSoft};color:${C.red}}
.ub-btns{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
.ub-btns .btn-wa.sm{padding:7px 12px;font-size:var(--fs-sm);border-radius:10px}
.ub-btns .btn-ghost.on{border-color:${C.prim};color:${C.prim}}
.ub-erf{width:100%;border-top:1px dashed ${C.line};padding-top:10px;display:flex;flex-direction:column;gap:7px}
.ub-erf-h{font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted)}
.ub-erf-row{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.ub-erf-row .inp{flex:1;min-width:160px}
.ub-erf-q{display:flex;align-items:center;gap:7px;font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted)}
.ub-erf-q .inp{flex:0 0 auto;min-width:132px}
.ub-erf-s{display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);padding:4px 0}
.ub-erf-s span{flex:1;min-width:180px}
.bst-ok.mini,.bst-nein.mini{padding:5px 11px;font-size:var(--fs-sm)}
.ub-rk{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.blue};border-radius:14px;padding:12px 14px;margin-bottom:9px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ub-rk-main{flex:1;min-width:250px;display:flex;flex-direction:column;gap:5px;font-size:var(--fs-md)}
.ub-konflikt{background:${C.amberSoft};border:1px solid #EFD8BD;color:#7C4713;border-radius:10px;padding:7px 10px;font-size:var(--fs-xs);font-weight:700}
.ub-hist{font-size:var(--fs-xs);color:var(--tx-muted);display:flex;flex-direction:column;gap:4px;padding:4px 2px}
.ub-hist-i.verworfen{opacity:.7}
.ub-fall{background:#fff;border:1px solid #E8C9C7;border-left:4px solid ${C.red};border-radius:14px;padding:12px 14px;margin-bottom:9px;display:flex;flex-direction:column;gap:6px}
.ub-fall-t{font-size:var(--fs-sm)}
.ub-fall-b{font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.5}
.ub-fall .btn-ghost{align-self:flex-start}
[data-theme=dark] .ub-row,[data-theme=dark] .ub-rk,[data-theme=dark] .ub-fall{background:#151B24;border-color:#232C39}
[data-theme=dark] .ub-chip.rot{background:#2E1717;color:#D98080}
[data-theme=dark] .ub-chip.rot2{background:transparent;border-color:#4A2222;color:#D98080}
[data-theme=dark] .ub-chip.orange{background:#2E2213;color:#D9A05B}
[data-theme=dark] .ub-chip.blau{background:#1B2432;border-color:#2C3A4E;color:#8FB2DE}
[data-theme=dark] .ub-stufe{background:#1B222D;color:#93A0AF}
[data-theme=dark] .ub-stufe.s2{background:#2E2213;color:#D9A05B}
[data-theme=dark] .ub-stufe.s3{background:#2E1717;color:#D98080}
[data-theme=dark] .ub-erf{border-top-color:#28323F}
[data-theme=dark] .ub-konflikt{background:#2E2213;border-color:#4A3A1E;color:#E3C089}

/* ---------- P3 · Kraftstoff-Anfrage MA (Stepper 5 étapes + Meine Anfragen) ---------- */
.kf-entry{border-color:${C.primSoft}!important;background:linear-gradient(180deg,#fff,${C.primPale})!important}
.kf-bereich{display:flex;flex-direction:column;gap:10px}
.kf-head{display:flex;align-items:center;gap:10px;min-height:18px}
.kfs{display:flex;flex-direction:column;gap:12px}
.kfs-head{position:relative;display:flex;gap:2px;background:#fff;border:1px solid ${C.line};border-radius:16px;padding:10px 8px 14px;box-shadow:var(--sh)}
.kfs-dot{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;background:none;border:none;padding:0;color:${C.slate2};font-weight:800}
.kfs-dot i{font-style:normal;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:var(--fs-sm);background:${C.lineSoft};color:var(--tx-muted);transition:background .2s,color .2s}
.kfs-dot span{font-size:var(--fs-3xs);letter-spacing:.4px;text-transform:uppercase}
.kfs-dot.on i{background:linear-gradient(180deg,${C.primSoft},${C.prim});color:#221A08;box-shadow:0 3px 10px rgba(176,137,60,.4)}
.kfs-dot.on{color:${C.prim}}
.kfs-dot.done i{background:${C.greenSoft};color:${C.green}}
.kfs-dot.done{color:${C.green};cursor:pointer}
.kfs-bar{position:absolute;left:14px;right:14px;bottom:6px;height:3px;border-radius:2px;background:${C.lineSoft};overflow:hidden}
.kfs-bar div{height:100%;border-radius:2px;background:linear-gradient(90deg,${C.primSoft},${C.prim});transition:width .3s}
.kfs-body{background:#fff;border:1px solid ${C.line};border-radius:16px;padding:16px;box-shadow:var(--sh);display:flex;flex-direction:column;gap:8px}
.kfs-t{font-weight:900;font-size:var(--fs-lg);margin-bottom:4px}
.kfs-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px}
.kfs-opts.sm2{margin:0}
.kfs-opt{background:#fff;border:1.5px solid ${C.line};border-radius:13px;padding:11px 8px;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:var(--fs-2xl);transition:border-color .13s,transform .13s}
.kfs-opt b{font-size:var(--fs-md);color:${C.ink}}
.kfs-opt span{font-size:var(--fs-xxs);color:var(--tx-muted);text-align:center;line-height:1.35}
.kfs-opt.on{border-color:${C.prim};background:${C.primPale};box-shadow:inset 0 0 0 1px ${C.prim}}
.kfs-list{display:flex;flex-direction:column;gap:7px}
.kfs-schicht{display:flex;align-items:center;gap:11px;background:#fff;border:1.5px solid ${C.line};border-radius:13px;padding:10px 12px;text-align:left;transition:border-color .13s}
.kfs-schicht.on{border-color:${C.prim};background:${C.primPale}}
.kfs-sd{display:flex;flex-direction:column;align-items:center;min-width:46px}
.kfs-sd b{font-size:var(--fs-md);color:${C.ink}}
.kfs-sd em{font-style:normal;font-size:var(--fs-xxs);color:var(--tx-muted);text-transform:uppercase;font-weight:800}
.kfs-sm{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.kfs-sm b{font-size:var(--fs-md);color:${C.ink}}
.kfs-sm span{font-size:var(--fs-xs);color:var(--tx-muted)}
.kfs-check{color:${C.green};font-weight:900;font-size:var(--fs-xl)}
.kfs-umweg{border:1.5px dashed ${C.line};border-radius:13px;padding:10px;display:flex;flex-direction:column;gap:7px}
.kfs-umweg.miss{border-color:${C.amber};background:${C.amberSoft}}
.kfs-un{font-size:var(--fs-xxs);font-weight:900;color:var(--tx-muted);letter-spacing:.5px;text-transform:uppercase}
.kfs-umweg .linkbtn.del,.linkbtn.del{color:${C.red}}
.kfs-hr{display:flex;flex-direction:column;gap:7px;border-top:1px dashed ${C.line};padding-top:10px;margin-top:4px}
.kfs-nav{display:flex;gap:10px;align-items:center}
.kfs-nav .grow{flex:1}
.btn-prim.kfs-weiter{width:auto;padding:12px 26px}
.kfs-upl{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kfs-upok{font-size:var(--fs-sm);font-weight:700;color:${C.ink};display:inline-flex;align-items:center;gap:7px;background:${C.lineSoft};border-radius:10px;padding:7px 11px}
.kfs-recap{display:flex;flex-direction:column;gap:8px;border:1px solid ${C.lineSoft};border-radius:13px;padding:11px 12px;background:${C.skyPale}}
.kf-row{display:flex;gap:10px;font-size:var(--fs-sm);align-items:baseline}
.kf-k{font-weight:900;color:var(--tx-muted);white-space:nowrap;font-size:var(--fs-xs)}
.kf-v{color:${C.ink};font-weight:600}
.kf-route{display:flex;flex-direction:column;gap:3px;padding:4px 0 4px 3px;border-left:2px solid ${C.primSoft};margin-left:4px}
.kf-route.sm{margin:5px 0 5px 4px}
.kf-pt{display:flex;gap:8px;font-size:var(--fs-sm);color:${C.ink};align-items:baseline}
.kf-pt i{font-style:normal;color:${C.prim};font-size:var(--fs-xxs);min-width:12px;text-align:center}
.kf-pt.ziel i{color:${C.green}}
.kf-pt.rueck i,.kf-pt.rueck span{color:var(--tx-muted)}
.kf-pt em{font-style:italic;color:var(--tx-muted);font-size:var(--fs-xs)}
.kf-vorschlag{background:linear-gradient(135deg,${C.primPale},${C.skyPale});border:1px solid ${C.primSoft};border-radius:14px;padding:14px;text-align:center;display:flex;flex-direction:column;gap:3px}
.kf-vt{font-size:var(--fs-xxs);font-weight:900;letter-spacing:.6px;text-transform:uppercase;color:${C.primDeep}}
.kf-vv{font-size:var(--fs-5xl);font-weight:900;color:${C.ink}}
.kf-vh{font-size:var(--fs-xs);font-weight:700;color:${C.amber}}
.kf-liste{display:flex;flex-direction:column;gap:9px}
/* Une liste peut defiler, mais ses cartes gardent toujours leur hauteur
   naturelle. Sans cette garde, overflow:hidden sur une carte la rendait
   compressible et masquait son contenu (Material-QR, LN, Dokumente). */
.kf-liste>.kf-item{flex:0 0 auto}
/* P5 : grille de Kacheln (cockpit GF · Abteilungen, Berichte) */
.gf-kacheln{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.gf-kachel-haupt{font-size:var(--fs-3xl);font-weight:900;color:${C.ink};letter-spacing:-.3px;margin:2px 0}
.kf-saldo{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.green};border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;box-shadow:var(--sh)}
.kf-saldo.neg{border-left-color:${C.red}}
.kf-saldo-l{flex:1;display:flex;flex-direction:column;gap:2px;min-width:170px}
.kf-saldo-v{font-size:var(--fs-3xl);font-weight:900;color:${C.green}}
.kf-saldo.neg .kf-saldo-v{color:${C.red}}
.kf-saldo-h{font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.4}
/* Coupure sur salaire (Wortlaut 25.07, 24) : annoncée en ambre tant que la
   paie n'a pas tranché, verte une fois le compte remis à zéro. */
.kf-abzug{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;padding:10px 13px;
  border-radius:12px;font-size:var(--fs-md);line-height:1.45;border:1px solid ${C.line};background:#fff;box-shadow:var(--sh)}
.kf-abzug.warn{border-left:4px solid ${C.amber};background:linear-gradient(180deg,rgba(214,158,46,.07),transparent)}
.kf-abzug.ok{border-left:4px solid ${C.green};background:linear-gradient(180deg,rgba(45,140,80,.07),transparent)}
.kf-abzug b{font-weight:900}
/* Bandeau hors ligne (P8) : discret mais impossible à manquer, tout en haut,
   au-dessus de tout le reste. Il ne s'affiche que s'il a quelque chose à dire. */
.off-leiste{position:sticky;top:0;z-index:9800;display:flex;align-items:center;gap:9px;flex-wrap:wrap;
  padding:7px 14px;color:#fff;font-size:var(--fs-sm);line-height:1.45;box-shadow:0 4px 14px rgba(0,0,0,.28)}
.off-leiste b{font-weight:900;letter-spacing:.01em}
.off-alt{opacity:.92}
.off-punkt{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.92);flex:none;
  animation:offPuls 1.6s ease-in-out infinite}
@keyframes offPuls{0%,100%{opacity:1}50%{opacity:.35}}
.off-btn{margin-left:auto;padding:5px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.55);
  background:rgba(255,255,255,.16);color:#fff;font-weight:800;font-size:var(--fs-sm);cursor:pointer;font-family:inherit}
.off-btn:disabled{opacity:.55;cursor:default}
.off-wartend{margin-left:8px}   /* n°404-suite : ce qui attend un OK, dit a part */
.kf-bew{display:flex;align-items:baseline;gap:8px;font-size:var(--fs-sm);background:#fff;border:1px solid ${C.lineSoft};border-radius:11px;padding:8px 12px;flex-wrap:wrap}
.kf-bew-g{font-weight:800;color:${C.ink}}
.kf-bew-n{flex:1;color:var(--tx-muted);font-size:var(--fs-xs);min-width:120px}
.kf-bew-d{color:${C.slate2};font-size:var(--fs-xxs)}
.kf-bew-b.neg{color:${C.red}}
.kf-bew-b.pos{color:${C.green}}
.kf-item{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.slate2};border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;box-shadow:var(--sh)}
.kf-item.orange{border-left-color:${C.amber}}
.kf-item.gruen{border-left-color:${C.green}}
.kf-item.rot{border-left-color:${C.red}}
.kf-item.blau{border-left-color:${C.blue}}
.kf-item-h{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.kf-item-t{font-size:var(--fs-md);min-width:0;overflow-wrap:break-word} /* F2 */
/* 05.09 (20 h 30) — URGENCE DE WILFRID : « Eskalation et Radar, les Öffnen ne sont pas alignes ». La liste
   partage .kf-item-h (flex-wrap:wrap) : un titre long renvoyait le bouton a la ligne, tantot a droite, tantot
   dessous. Sous .esk-liste l en-tete ne se plie plus : le titre se plie DANS sa colonne, le bouton reste dans
   la sienne, a droite, a la meme largeur minimale sur chaque ligne. Les autres listes ne bougent pas. */
.esk-liste .kf-item-h{flex-wrap:nowrap;align-items:center}
.esk-liste .kf-item-t{flex:1 1 auto;min-width:0}
.esk-liste .kf-item-h .btn-ghost.sm{flex:0 0 auto;min-width:5.5em;text-align:center;white-space:nowrap}
.kf-item-d{margin-left:auto;font-size:var(--fs-xxs);color:${C.slate2}}
.kf-item-g{font-size:var(--fs-sm);color:var(--tx-muted);font-style:italic}
.kf-item-z{display:flex;gap:12px;flex-wrap:wrap;font-size:var(--fs-sm);color:var(--tx-body)}
/* 11.08 — un constat du Prüfassistent qui MENE quelque part. Il garde
   exactement la mine de la ligne de texte (même police, même couleur, même
   alignement) : ce n'est pas un bouton d'action, c'est un chemin. Seuls le
   curseur, le chevron et le survol disent qu'on peut cliquer. */
button.kf-item-z-klick{width:100%;text-align:left;align-items:center;background:transparent;
  border:0;border-radius:8px;padding:4px 6px;margin:0 -6px;cursor:pointer;font:inherit;
  color:inherit;transition:background .12s ease}
button.kf-item-z-klick:hover{background:rgba(0,0,0,.045)}
button.kf-item-z-klick:focus-visible{outline:2px solid var(--c-gold,#C29A4B);outline-offset:1px}
[data-theme=dark] button.kf-item-z-klick:hover{background:rgba(255,255,255,.07)}
.kf-spring{opacity:.45;font-size:1.1em;line-height:1}
button.kf-item-z-klick:hover .kf-spring{opacity:.9}
.kf-frei{color:${C.green};font-weight:700}
.kf-chip{font-size:var(--fs-xxs);font-weight:900;padding:3px 9px;border-radius:999px;text-transform:uppercase;letter-spacing:.3px;white-space:nowrap}
/* F1 (04.09) : .wchip a recu ce filet apres « Ausfallschicht unbezahlt » ; ses cinq soeurs gardaient le nowrap qui les fait deborder — un jeton de deux lignes reste un jeton. */
/* Meme regle, memes raisons : ce sont des jetons de STATUT, faits de mots. */
.kf-chip,.bst-pill,.ub-chip,.tagfn,.nc-akt{max-width:100%;overflow-wrap:break-word;white-space:normal}
.sec-h .wchip,.sec-h .conf-pill,.sec-h .kf-chip{flex:0 0 auto;margin:0 0 6px 14px} /* F4 : un badge dans un en-tete de section ne se comprime pas */
.kf-chip.orange{background:${C.amberSoft};color:${C.amber}}
.kf-chip.gruen{background:${C.greenSoft};color:${C.green}}
.kf-chip.rot{background:${C.redSoft};color:${C.red}}
.kf-tuev-weg{color:${C.red}}
.kf-chip.blau{background:#E7EEF6;color:${C.blue}}
.kf-chip.grau{background:${C.lineSoft};color:var(--tx-muted)}
.kf-abl{background:${C.redSoft};border:1px solid #F0C9C9;border-radius:10px;padding:8px 11px;font-size:var(--fs-sm);color:${C.red};font-weight:700}
.ln-ok{font-size:var(--fs-xs);font-weight:800;color:${C.green}}
.linkbtn.warn{color:${C.red}}
.kf-beleg{border:1.5px dashed ${C.amber};background:${C.amberSoft};border-radius:13px;padding:11px;display:flex;flex-direction:column;gap:8px}
.kf-beleg-h{font-size:var(--fs-sm);color:#7C4713}
.kf-beleg-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.inp.kf-betrag{width:120px;flex:0 0 auto;text-align:right;font-variant-numeric:tabular-nums} /* R9 */
.kf-ocr{font-size:var(--fs-sm);font-weight:800;color:${C.blue};background:#E7EEF6;border-radius:9px;padding:5px 9px}
.kf-ocr.laeuft{color:${C.slate};background:${C.lineSoft};animation:pulse 1s infinite alternate}
/* n°242 : la classe "warn" était écrite dans le JSX depuis le premier jour et
   n'existait nulle part ici — l'avertissement « fichier sans montant lisible »
   sortait dans le MÊME bleu que le chiffre lu. Un avertissement qui a l'air
   d'une information n'avertit personne. */
.kf-ocr.warn{color:${C.red};background:${C.redSoft};font-weight:900}
.btn-prim.kf-beleg-send{width:auto;padding:10px 16px;font-size:var(--fs-md);margin-left:auto}
.kf-belegok{font-size:var(--fs-sm);color:var(--tx-body)}
[data-theme=dark] .kfs-head,[data-theme=dark] .kfs-body,[data-theme=dark] .kf-item,
[data-theme=dark] .kf-saldo,[data-theme=dark] .kf-bew{background:#151B24;border-color:#232C39}
[data-theme=dark] .kfs-opt,[data-theme=dark] .kfs-schicht{background:#1B222D;border-color:#2E3947}
[data-theme=dark] .kfs-opt b,[data-theme=dark] .kfs-sm b,[data-theme=dark] .kfs-sd b,[data-theme=dark] .kf-v,[data-theme=dark] .kf-pt,[data-theme=dark] .kfs-upok{color:#D8DFE9}
[data-theme=dark] .kfs-opt.on,[data-theme=dark] .kfs-schicht.on{background:#26221A;border-color:${C.prim}}
[data-theme=dark] .kfs-recap{background:#1B222D;border-color:#28323F}
[data-theme=dark] .kf-vorschlag{background:#26221A;border-color:#4A3A1E}
[data-theme=dark] .kf-vv{color:#EAD9AC}
[data-theme=dark] .kf-beleg{background:#2E2213;border-color:#4A3A1E}
[data-theme=dark] .kf-beleg-h{color:#E3C089}
[data-theme=dark] .kf-chip.grau{background:#1B222D;color:#93A0AF}
[data-theme=dark] .kf-entry{background:#26221A!important;border-color:#4A3A1E!important}
[data-theme=dark] .kfs-dot i{background:#1B222D;color:#93A0AF}
[data-theme=dark] .kfs-bar{background:#232C39}

/* ---------- P4 · LN-Management (file ohne LN/RE, Prüfung, Ansprechpartner, Re-Zuordnung, Verlauf) ---------- */
.wchip.green{background:${C.greenSoft};color:${C.green}}
.wchip.gold{background:${C.primPale};color:var(--tx-gold)} /* 04.09 : variante nommee, plus d encre en ligne (Kosten-Inventar) */
.wchip.slate{background:${C.lineSoft};color:var(--tx-muted)}
.ln-mgmt{display:flex;flex-direction:column;gap:12px}
.ln-card{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.slate2};border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;box-shadow:var(--sh)}
.ln-card-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ln-card-tag{font-size:var(--fs-xs);font-weight:800;color:${C.slate2};white-space:nowrap}
.ln-card-t{font-size:var(--fs-lg)}
.ln-card-g{font-size:var(--fs-sm);color:var(--tx-muted);font-style:italic}
.ln-card-z{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:var(--fs-sm);color:var(--tx-body)}
.ln-sakra{font-weight:700;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
.ln-contact{display:inline-flex;gap:10px;flex-wrap:wrap;margin-left:6px}
.ln-contact a{font-size:var(--fs-sm)}
.ln-abl{background:${C.redSoft};border:1px solid #F0C9C9;border-radius:10px;padding:8px 11px;font-size:var(--fs-sm);color:${C.red};font-weight:700}
.ln-card-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:2px}
.ln-panel{background:${C.lineSoft};border:1px solid ${C.line};border-radius:11px;padding:10px;display:flex;flex-direction:column;gap:8px;margin-top:4px}
.ln-panel-t{font-size:var(--fs-sm);font-weight:800;color:${C.ink}}
.ln-panel .inp{width:100%}
.btn-mini{border:none;border-radius:9px;padding:7px 13px;font-size:var(--fs-sm);font-weight:800;cursor:pointer;background:${C.ink};color:#fff}
.btn-mini:disabled{opacity:.4;cursor:not-allowed}
.btn-mini.green{background:${C.green}}
.btn-mini.red{background:${C.red}}
.ln-h4{margin:14px 0 6px;font-size:var(--fs-sm);letter-spacing:.5px;color:var(--tx-muted)}
.ln-verlauf{display:flex;flex-direction:column;gap:2px}
.ln-vrow{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid ${C.lineSoft};font-size:var(--fs-md)}
.seg2.wrap{flex-wrap:wrap}
/* 30.09.2026 · Wortlaut 270 ① — LES ONGLETS DES LEISTUNGSNACHWEISE TIENNENT
   SUR UNE LIGNE AU TELEPHONE. La revue premium du 30.09 les a photographies
   a 375 px sur cinq lignes, avant le moindre contenu. Sous 430 px la rangee
   defile dans son cadre, comme les filtres des Aufgaben (.aufg-filter), et
   l ecran ramene l onglet ouvert au milieu (LnManagementView, reiterRef).
   Le selecteur porte trois classes parce que deux regles plus fortes ou
   plus tardives l emporteraient sinon : .seg2.wrap juste au-dessus, et
   .seg2 button{flex:1 1 auto} du bloc telephone. Au bureau, rien ne
   change : la rangee revient a la ligne comme avant. */
@media(max-width:430px){
 .seg2.wrap.ln-reiter{flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;
  scrollbar-width:thin;max-width:100%}
 .seg2.wrap.ln-reiter>button{flex:none}
}
[data-theme=dark] .ln-card{background:#151B24;border-color:#232C39}
[data-theme=dark] .ln-panel{background:#1B222D;border-color:#2E3947}
[data-theme=dark] .ln-card-t,[data-theme=dark] .ln-panel-t{color:#D8DFE9}
[data-theme=dark] .ln-vrow{border-color:#232C39}

/* ---------- P4 · Rapprochement Rechnung (Vorschlag 1:1 + file manuelle) ---------- */
.rg-card{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.slate2};border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:7px;box-shadow:var(--sh)}
.rg-card.vorschlag{border-left-color:${C.green}}
.rg-card.manuell{border-left-color:${C.amber}}
.rg-card.abgelehnt{border-left-color:${C.slate2};opacity:.9}
.rg-card.offen{border-left-color:${C.slate2}}
.rg-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rg-t{font-size:var(--fs-lg);font-weight:800}
.rg-g{font-size:var(--fs-sm);color:var(--tx-muted);font-style:italic}
.rg-vs{background:${C.greenSoft};border:1px solid #BFE0C4;border-radius:11px;padding:9px 12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:var(--fs-md)}
.rg-vs b{font-size:var(--fs-lg);color:${C.ink}}
.rg-vs .rg-num{font-family:var(--jf-mono);font-weight:800}
.rg-man{background:${C.amberSoft};border:1px solid #EAD5A6;border-radius:11px;padding:9px 12px;font-size:var(--fs-sm);color:${C.ink}}
.rg-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:1px}
.rg-pick{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:2px}
.rg-pick .inp{min-width:180px}
[data-theme=dark] .rg-card{background:#151B24;border-color:#232C39}

/* ---------- P4 · Sakra-Kanal (canal groupe LN-Management ↔ Sakras) ---------- */
.kanal{display:flex;flex-direction:column;gap:10px}
.kanal-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:var(--fs-sm);color:var(--tx-body)}
.kanal-mem{display:flex;gap:6px;flex-wrap:wrap}
.kanal-mem .wchip{background:${C.primPale};color:var(--tx-gold)}
.kanal-thread{background:#fff;border:1px solid ${C.line};border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:var(--sh)}
.kanal-msgs{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;padding:2px}
.kanal-b{max-width:80%;border-radius:14px;padding:8px 12px;font-size:var(--fs-md);line-height:1.4;background:${C.lineSoft};align-self:flex-start;border:1px solid ${C.line}}
.kanal-b.mine{align-self:flex-end;background:${C.primPale};border-color:${C.primSoft}}
.kanal-b.rolle{background:#EEF3FA;border-color:#D8E4F1}
.kanal-b-h{display:flex;gap:8px;align-items:baseline;margin-bottom:2px}
.kanal-b-von{font-weight:800;font-size:var(--fs-sm);color:${C.ink}}
.kanal-b-ts{font-size:var(--fs-xxs);color:var(--tx-muted)}
.kanal-compose{display:flex;gap:8px;align-items:flex-end;border-top:1px dashed ${C.line};padding-top:9px}
.kanal-compose textarea{flex:1;min-height:42px}
[data-theme=dark] .kanal-thread{background:#1B222D;border-color:#28323F}
[data-theme=dark] .kanal-b{background:#212a36;border-color:#2E3947}
[data-theme=dark] .kanal-b.mine{background:#243247;border-color:#33465f}
[data-theme=dark] .kanal-b.rolle{background:#1e2937;border-color:#2c3a4d}
/* P6 : membres (appel), annonces épinglées, message épinglé */
.kanal-mitglieder{display:flex;flex-direction:column;gap:6px;background:#fff;border:1px solid ${C.line};border-radius:14px;padding:10px;box-shadow:var(--sh)}
.kanal-mitglied{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:4px 2px;border-bottom:1px dashed ${C.lineSoft}}
.kanal-mitglied:last-child{border-bottom:none}
.km-name{font-weight:800;font-size:var(--fs-sm);color:${C.ink};flex:1;min-width:120px}
.kanal-pins{display:flex;flex-direction:column;gap:8px}
.kanal-pin{display:flex;gap:8px;align-items:flex-start;background:${C.primPale};border:1px solid ${C.primSoft};border-left:4px solid ${C.prim};border-radius:12px;padding:9px 11px}
.kanal-pin-ic{font-size:var(--fs-lg);line-height:1.3}
.kanal-pin-b{flex:1;font-size:var(--fs-md);line-height:1.42;color:${C.ink}}
.kanal-pin-h{display:flex;gap:8px;align-items:baseline;justify-content:space-between;margin-bottom:2px}
.kanal-b.gepinnt{border-color:${C.primSoft};box-shadow:0 0 0 1px ${C.primPale} inset}
.kanal-pinbtn{margin-left:6px;font-size:var(--fs-xs)}
[data-theme=dark] .kanal-mitglieder{background:#1B222D;border-color:#28323F}
[data-theme=dark] .kanal-pin{background:#242f22;border-color:#3a4a33;border-left-color:${C.prim}}
[data-theme=dark] .kanal-pin-b,[data-theme=dark] .km-name{color:#E7ECF2}

/* ---------- P6 · Schwarzes Brett (Anschläge) ---------- */
.an-form{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid ${C.line};border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:var(--sh)}
.an-form-row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
.an-lbl{display:flex;flex-direction:column;gap:3px;font-size:var(--fs-xs);font-weight:800;color:var(--tx-body)}
.an-lbl .inp{min-width:150px}
.an-liste{display:flex;flex-direction:column;gap:10px}
.an-item{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.prim};border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;gap:6px;box-shadow:var(--sh)}
.an-item.ungelesen{border-left-color:${C.red};background:${C.primPale}}
.an-item-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.an-item-titel{font-weight:900;font-size:var(--fs-md);color:${C.ink}}
.an-item-text{font-size:var(--fs-md);line-height:1.45;color:${C.ink2};white-space:pre-wrap}
.an-item-f,.ma-an-f{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-top:1px dashed ${C.lineSoft};padding-top:6px}
.ma-anschlaege{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.ma-an-head{display:flex;align-items:center;gap:8px;font-weight:900;font-size:var(--fs-sm);color:${C.primDeep}}
.ma-an-item{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.prim};border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:5px;box-shadow:var(--sh)}
.ma-an-item.ungelesen{border-left-color:${C.red};background:${C.primPale}}
.ma-an-titel{font-weight:900;font-size:var(--fs-md);color:${C.ink}}
.ma-an-text{font-size:var(--fs-sm);line-height:1.45;color:${C.ink2};white-space:pre-wrap}
[data-theme=dark] .an-form,[data-theme=dark] .an-item,[data-theme=dark] .ma-an-item{background:#1B222D;border-color:#28323F}
[data-theme=dark] .an-item.ungelesen,[data-theme=dark] .ma-an-item.ungelesen{background:#242015}
[data-theme=dark] .an-item-titel,[data-theme=dark] .an-item-text,[data-theme=dark] .ma-an-titel,[data-theme=dark] .ma-an-text{color:#E7ECF2}

/* ---------- P3 · Kraftstoff-Leitstand (gestionnaire : file, Prüfung, saldi, Bericht) ---------- */
.kf-lt{display:flex;flex-direction:column;gap:12px}
.seg2 .seg-badge{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;margin-left:6px;padding:0 4px;border-radius:999px;background:${C.red};color:#fff;font-size:var(--fs-xxs);font-weight:900;font-style:normal;vertical-align:1px}
/* Quatre éléments qui n'avaient AUCUNE mise en forme — trouvés par le banc
   des classes le 08.08.2026. Leur contenu s'affichait collé : « ✓ Aktiv »
   contre son bouton, un nom contre ses boutons de présence, un formulaire
   empilé sans respiration. */
/* Deux conteneurs d'écran qui n'espaçaient rien : leurs sections se
   touchaient, contrairement à tous les autres écrans (.kf-lt). */
.wax,.diagnose{display:flex;flex-direction:column;gap:12px}
.konto-st{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:var(--fs-xs)}
.mc-team-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:5px 0;
  border-bottom:1px solid ${C.lineSoft};font-size:var(--fs-sm)}
.mc-team-row:last-child{border-bottom:none}
.fp-periode-form{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}
.ln-done{margin-top:10px}.ln-done>summary{cursor:pointer;padding:4px 0}

/* Bandeau de chiffres — la valeur d'abord, son libellé dessous. Ces deux
   classes étaient UTILISÉES par les nouveaux écrans (Prüfassistent,
   Material, Kraftstoff) sans avoir jamais été définies : le navigateur ne
   signale rien, il colle simplement « 1417,09 €Brutto gesamt ». Une classe
   inventée ne casse pas — elle ne fait rien, ce qui est pire à trouver. */
.kf-zahlen{display:flex;gap:10px;flex-wrap:wrap;margin-top:4px}
.kf-zahl{flex:1;min-width:158px;display:flex;flex-direction:column;gap:3px;
  border:1px solid ${C.lineSoft};border-radius:12px;padding:10px 13px;background:${C.skyPale}}
.kf-zahl b{font-size:var(--fs-xl);font-weight:800;color:${C.ink};line-height:1.15;
  font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.kf-zahl b.green{color:${C.green}}.kf-zahl b.red{color:${C.red}}.kf-zahl b.amber{color:${C.amber}}
/* n°113 — « red » ne colorait que les chips et les KPI. Sur une CELLULE de
   tableau, la classe ne faisait rien : le Lohn affichait « −116,84 € » de
   versement, c'est-à-dire un salarié qui doit de l'argent à la maison, dans
   le même bleu marine que les montants ordinaires. Le n°72 l'avait déjà posée
   ainsi dans le Verlauf — jamais rouge depuis. Une seule règle répare les
   deux écrans, et toutes les cellules qui la porteront plus tard. */
td.red,td.red b{color:${C.red}}
.kf-zahl>span{font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted);
  letter-spacing:.2px;line-height:1.35}
.kf-lt-betraege{display:flex;gap:10px;flex-wrap:wrap}
.kf-lt-b{flex:1;min-width:150px;display:flex;flex-direction:column;gap:3px;border:1px solid ${C.lineSoft};border-radius:12px;padding:9px 12px;background:${C.skyPale}}
.kf-lt-b b{font-size:var(--fs-xl);color:${C.ink}}
.kf-lt-b.frei{background:${C.primPale};border-color:${C.primSoft}}
.kf-lt-b.frei .inp.kf-betrag{width:130px}
.kf-lt-akt{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kf-lt-form{flex:1 1 100%;display:flex;flex-direction:column;gap:6px;border-top:1px dashed ${C.line};padding-top:9px}
.kf-datei{display:inline-flex;flex-direction:column;gap:6px}
.kf-datei-bild{max-width:min(340px,100%);border:1px solid ${C.line};border-radius:11px;box-shadow:var(--sh)}
.kf-pruef{border:1.5px dashed ${C.blue};background:#F3F7FC;border-radius:13px;padding:11px;display:flex;flex-direction:column;gap:8px}
.kf-pruef-h{font-size:var(--fs-sm);color:${C.blue}}
.kf-pruef-vs{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.kf-pruef-box{display:flex;flex-direction:column;gap:2px;border:1px solid ${C.line};border-radius:11px;padding:8px 14px;background:#fff}
.kf-pruef-box b{font-size:var(--fs-2xl);color:${C.ink}}
.kf-pruef-box.ocr b{color:${C.blue}}
.kf-pruef-mitte{font-size:var(--fs-xl);font-weight:900;color:var(--tx-muted)}
.kf-pruef-vs.weicht .kf-pruef-box{border-color:${C.red};background:${C.redSoft}}
.kf-pruef-vs.weicht .kf-pruef-mitte{color:${C.red}}
.kf-pruef-abw{font-size:var(--fs-xs);font-weight:900;color:${C.red};background:${C.redSoft};border-radius:9px;padding:5px 9px}
.kf-txchat{display:flex;flex-direction:column;gap:6px}
.kf-txchat-b{display:flex;flex-direction:column;gap:6px;border:1px solid ${C.lineSoft};border-radius:12px;padding:9px;background:${C.skyPale}}
.kf-txmsg{display:flex;flex-direction:column;gap:1px;background:#fff;border:1px solid ${C.lineSoft};border-radius:10px;padding:6px 10px;max-width:88%}
.kf-txmsg.ma{align-self:flex-end;background:${C.primPale};border-color:${C.primSoft}}
.kf-txmsg-w{font-size:var(--fs-xxs);font-weight:900;color:var(--tx-muted);text-transform:uppercase;letter-spacing:.3px}
.kf-txmsg-t{font-size:var(--fs-sm);color:${C.ink}}
.kf-txmsg-d{font-size:var(--fs-xxs);color:${C.slate2}}
.kf-saldozeile{display:flex;align-items:center;gap:11px;flex-wrap:wrap;background:#fff;border:1px solid ${C.line};border-radius:12px;padding:9px 13px;margin-bottom:7px;box-shadow:var(--sh)}
/* Inventaire des coûts (Wortlaut 25.07, 26-27) : une ligne = une catégorie,
   sa règle réglable, ce que ça donne et ce que ça coûte. Cinq colonnes sur
   grand écran, empilées sur téléphone — « Ergebnis » relit la règle en clair,
   « Betrag » porte l'argent. */
/* 04.09.2026 (constat de Wilfrid, 14 h) — UNE SEULE ECHELLE DE TYPE. Ce tableau portait quatre tailles pour
   quatre colonnes de meme rang (nom --fs-lg, sous-ligne sans taille, selecteur --fs-lg, pastilles --fs-xxs/900,
   retour au standard en .linkbtn or/800) et neuf cartes flottantes. Etiquette --fs-xs, nom --fs-md/600,
   tout le reste --fs-sm — et UNE carte, UNE ombre, des lignes separees par un filet. */
/* 06.09.2026 (ordre de Wilfrid, 03 h 35 : « les textes sont trop grossiers ») — TROIS MESURES.
   (1) L'ETIQUETTE DE COLONNE PESAIT PLUS QUE CELLE DE LA MAISON : --fs-xs (11 px) ici, --fs-xxs
       (10 px) partout ailleurs (.tbl th). Elle rentre dans le rang.
   (2) DEUX INTERLETTRES : .06em sur l'en-tete, .02em sur la pastille. Wilfrid les a fait retirer
       le 05.09 (« les textes sont moches ») ; il n'en reste aucun dans ce tableau.
   (3) L'ARGENT N'AVAIT PAS DE COLONNE. Le montant d'une categorie courait dans la sous-ligne
       grise — « 3 Position(en) · 600,00 € » — a gauche, en graisse 400, colle a un compte. Neuf
       lignes de chiffres qu'aucun oeil ne pouvait additionner. Il a sa colonne : seul, en gras
       700, a droite, en chiffres tabulaires ; la sous-ligne ne compte plus que les positions.
   Et sous 820 px, ou l'en-tete disparait, chaque cellule dit son nom par data-l ; sous 640 px la
   ligne s'empile en une seule colonne. */
.ki-tabelle{background:${C.card};border:1px solid ${C.line};border-radius:12px;box-shadow:var(--sh);overflow:hidden}
.ki-kopf,.ki-zeile{display:grid;grid-template-columns:minmax(160px,1.3fr) minmax(176px,1.2fr) auto minmax(128px,.9fr) minmax(96px,auto);gap:12px;align-items:center;padding:10px 14px}
.ki-kopf{font-size:var(--fs-xxs);font-weight:600;text-transform:uppercase;color:var(--tx-muted);background:${C.lineSoft};border-bottom:1px solid ${C.line}}
.ki-kopf>span:nth-child(4),.ki-kopf>span:nth-child(5){text-align:right}
.ki-zeile{border-top:1px solid ${C.line}}
.ki-zeile:first-of-type{border-top:none}
.ki-kat{display:flex;flex-direction:column;gap:2px;min-width:0}
.ki-kat b{font-size:var(--fs-md);font-weight:600;line-height:1.35;color:${C.ink}}
.ki-kat-sub{font-size:var(--fs-sm);font-weight:400;font-style:normal;font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.ki-wahl{width:100%;max-width:100%;min-height:44px;height:44px;padding:11px 12px;border-radius:11px;font-size:var(--fs-sm)}
.ki-wahl-z{min-width:0}
.ki-status{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ki-status .wchip{display:inline-flex;align-items:center;min-height:24px;font-size:var(--fs-xs);font-weight:600;text-transform:none;border:none}
button.ki-reset{background:${C.lineSoft};color:var(--tx-gold)}
button.ki-reset:disabled{opacity:.45;cursor:default}
.ki-wirkt{display:flex;align-items:baseline;justify-content:flex-end;gap:6px;min-width:0;text-align:right;font-size:var(--fs-sm);font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.ki-wirkt-ic{color:${C.ink}}
.ki-wirkt-t{color:var(--tx-muted)}
.ki-betrag{display:flex;justify-content:flex-end;min-width:0;text-align:right;font-size:var(--fs-md);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;color:${C.ink}}
.ki-summe{font-variant-numeric:tabular-nums}
@media(max-width:820px){
  .ki-kopf{display:none}
  .ki-zeile{grid-template-columns:1fr auto;gap:8px;padding:12px 14px}
  .ki-kat{grid-column:1/-1}
  .ki-wahl,.ki-wahl-z,.ki-status{grid-column:1/-1}
  .ki-zeile>[data-lbl]:before{content:attr(data-lbl);font-size:var(--fs-xxs);font-weight:600;text-transform:uppercase;color:var(--tx-muted)}
  .ki-wahl-z:before{display:block;margin-bottom:4px}
  .ki-wirkt{justify-content:flex-start;gap:8px;text-align:left}
  .ki-betrag{justify-content:flex-end}
}
@media(max-width:640px){
  .ki-zeile{grid-template-columns:1fr}
  .ki-wirkt,.ki-betrag{grid-column:1/-1;justify-content:space-between}
}
[data-theme=dark] .ki-tabelle{background:#151B24;border-color:#232C39}
[data-theme=dark] .ki-kopf{background:#1B222D;border-bottom-color:#232C39}
[data-theme=dark] .ki-zeile{border-top-color:#232C39}
/* 06.09.2026 — LE THEME SOMBRE, POUR LES DEUX. La colonne de l argent est neuve :
   sans son pendant elle serait restee en encre claire (#1A2738) sur le fond
   sombre de la table (#151B24), donc invisible. Les trois textes secondaires du
   tableau (etiquette de colonne, sous-ligne, mot de la colonne Ergebnis)
   gardaient l ardoise du theme clair : ils prennent celle de la nuit. */
[data-theme=dark] .ki-kat b,[data-theme=dark] .ki-wirkt-ic,[data-theme=dark] .ki-betrag{color:#D8DFE9}
[data-theme=dark] .ki-kopf,[data-theme=dark] .ki-kat-sub,[data-theme=dark] .ki-zeile>[data-lbl]:before,[data-theme=dark] .ki-wirkt,[data-theme=dark] .ki-wirkt-t{color:#93A0AF}
[data-theme=dark] .wchip.gold{background:#26221A;color:#D4BC85}
.kf-saldozeile-n{flex:1;min-width:140px}
.kf-saldozeile .kf-bew-b{font-size:var(--fs-lg)}
.kf-frei-tgl{display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted);border:1.5px solid ${C.line};border-radius:999px;padding:5px 11px;cursor:pointer;transition:border-color .13s,color .13s}
.kf-frei-tgl.on{border-color:${C.green};color:${C.green};background:${C.greenSoft}}
.kf-saldozeile-verlauf{flex-basis:100%;display:flex;flex-direction:column;gap:5px}
[data-theme=dark] .kf-lt-b,[data-theme=dark] .kf-txchat-b{background:#1B222D;border-color:#28323F}
[data-theme=dark] .kf-lt-b b,[data-theme=dark] .kf-pruef-box b,[data-theme=dark] .kf-txmsg-t{color:#D8DFE9}
[data-theme=dark] .kf-lt-b.frei{background:#26221A;border-color:#4A3A1E}
[data-theme=dark] .kf-pruef{background:#16202B;border-color:#2E5E8C}
[data-theme=dark] .kf-pruef-box,[data-theme=dark] .kf-txmsg,[data-theme=dark] .kf-saldozeile{background:#151B24;border-color:#232C39}
[data-theme=dark] .kf-txmsg.ma{background:#26221A;border-color:#4A3A1E}
[data-theme=dark] .kf-pruef-vs.weicht .kf-pruef-box{background:#2E1717;border-color:#7A2E2E}
[data-theme=dark] .kf-datei-bild{border-color:#28323F}

/* ---------- P3 · Fuhrpark embryonnaire (véhicules, TÜV-Ampel, Zuordnung, Einstellungen Verbrauch) ---------- */
.fp-einst{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}
.fp-einst .lbl{display:flex;flex-direction:column;gap:4px;margin:0}
.fp-einst .inp{width:130px}
.btn-prim.fp-einst-btn{width:auto;padding:10px 18px;font-size:var(--fs-md)}
.fp-fahrt-strecke{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.fp-fahrt-route{min-width:0;overflow-wrap:anywhere}
.fp-fahrt-strecke>.kf-chip{flex:0 0 auto}
.fp-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.fp-form .lbl{display:flex;flex-direction:column;gap:4px;margin:0}
.fp-form .lbl:last-child{grid-column:1/-1}
.fp-typ{display:flex;gap:8px;margin-top:4px}
.fp-typ .btn-ghost.fp-typ-on{border-color:${C.prim};color:var(--tx-gold);background:${C.primPale};box-shadow:inset 0 0 0 1px ${C.prim}}
.fp-hist{display:flex;flex-direction:column;gap:5px;border-top:1px dashed ${C.line};padding-top:8px}
.fp-hist-z{display:flex;align-items:center;gap:9px;flex-wrap:wrap;font-size:var(--fs-sm);color:var(--tx-body);background:${C.skyPale};border:1px solid ${C.lineSoft};border-radius:10px;padding:6px 10px}
.fp-hist-z b{color:${C.ink}}
.fp-hist-z span{color:var(--tx-muted)}
[data-theme=dark] .fp-hist-z{background:#1B222D;border-color:#28323F}
[data-theme=dark] .fp-hist-z b{color:#D8DFE9}
/* 29.09.2026 — cette regle sombre ne posait QUE le fond : la couleur
   restait celle du theme clair. Tant que c etait l or de la marque, cela
   passait de justesse ; maintenant que le clair porte l or LISIBLE SUR
   CREME, le sombre doit dire le sien (meme valeur que .wchip.gold). */
[data-theme=dark] .fp-typ .btn-ghost.fp-typ-on{background:#26221A;color:${C.primSoft}}

/* ---------- P5 : profil Verwaltung (Dokumente/planbar, Schulungen, Urlaub, Kosten, medizinisch) ---------- */
.vw-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;align-items:start}
.vw-grid2 .sec{margin-bottom:0}
.vw-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}

/* ---------- Wortlaut 17.07 : récap « Mitarbeiter mit Auto » + Bericht dynamique ---------- */
.kf-per{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.kf-per-nav{display:inline-flex;align-items:center;gap:7px}
.kf-per-nav .btn-ghost.sm{min-width:32px;justify-content:center;font-weight:900}
.kf-per-lbl{font-size:var(--fs-sm);color:${C.ink};min-width:110px;text-align:center}
.kf-recap-sum{display:flex;gap:14px;flex-wrap:wrap;font-size:var(--fs-sm);color:var(--tx-muted);margin-bottom:9px}
.kf-recap-sum b{color:${C.ink}}
.kf-recap-sum .rot,.kf-recap-sum .rot b{color:${C.red}}
.kf-recap{display:flex;flex-direction:column;gap:6px}
.kf-recap-z{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff;border:1px solid ${C.line};border-radius:12px;padding:8px 12px;box-shadow:var(--sh)}
.kf-recap-d{font-size:var(--fs-xs);font-weight:900;color:var(--tx-muted);min-width:86px}
.kf-recap-n{font-size:var(--fs-md);color:${C.ink};min-width:130px}
.kf-recap-b{flex:1;min-width:120px;font-size:var(--fs-sm);color:var(--tx-muted)}
.kf-recap-u{font-size:var(--fs-xs);font-weight:800;color:var(--tx-muted)}
.kf-recap-c{display:inline-flex;gap:5px;flex-wrap:wrap}
.kf-ber-z{cursor:pointer}
.kf-ber-z:hover td{background:${C.skyPale}}
.kf-ber-z.on td{background:${C.primPale}}
.kf-ber-detail{margin-top:12px;display:flex;flex-direction:column;gap:7px}
.kf-fahrten{display:flex;flex-direction:column;gap:7px}
.kf-fahrt{background:#fff;border:1px solid ${C.line};border-radius:12px;padding:9px 12px;box-shadow:var(--sh)}
[data-theme=dark] .kf-recap-z,[data-theme=dark] .kf-fahrt{background:#151B24;border-color:#232C39}
[data-theme=dark] .kf-per-lbl,[data-theme=dark] .kf-recap-n,[data-theme=dark] .kf-recap-sum b{color:#D8DFE9}
[data-theme=dark] .kf-ber-z:hover td{background:#1B222D}
[data-theme=dark] .kf-ber-z.on td{background:#26221A}

/* ---- P5 : coin todo (calendrier, segments, organisation, messages) ---- */
.td-seg{display:inline-flex;border:1px solid ${C.line};border-radius:10px;overflow:hidden}
.td-seg button{background:#fff;border:none;padding:6px 12px;font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted);cursor:pointer}
.td-seg button.on{background:${C.prim};color:#221A08}
.td-cal{border:1px solid ${C.line};border-radius:14px;overflow:hidden;background:#fff}
.td-cal-h{display:flex;align-items:center;justify-content:center;gap:14px;padding:8px;background:${C.shell};border-bottom:1px solid ${C.line}}
.td-cal-h b{font-size:var(--fs-lg);min-width:150px;text-align:center;color:var(--tx-body)}
.td-cal-grid{display:grid;grid-template-columns:repeat(7,1fr)}
.td-cal-wd{text-align:center;font-size:var(--fs-xxs);font-weight:800;letter-spacing:.4px;color:${C.slate2};padding:6px 0;background:${C.shell};text-transform:uppercase}
.td-cal-d{position:relative;min-height:52px;border:1px solid ${C.lineSoft};background:#fff;cursor:pointer;padding:4px 5px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:2px}
.td-cal-d:hover{background:${C.shell}}
.td-cal-d.aus{background:#FAFAF8;color:var(--tx-muted)}
.td-cal-d.aus .td-cal-n{color:${C.slate2};opacity:.6}
.td-cal-d.heute{outline:2px solid ${C.prim};outline-offset:-2px}
.td-cal-d.sel{background:#E7EEF6}
.td-cal-d.hat{border-left:3px solid ${C.blue}}
.td-cal-d.krit{border-left:3px solid ${C.amber}}
.td-cal-d.ueber{border-left:3px solid ${C.red}}
.td-cal-n{font-size:var(--fs-sm);font-weight:700;color:var(--tx-body)}
.td-cal-b{align-self:flex-end;margin-top:auto;font-size:var(--fs-xxs);font-weight:900;background:${C.prim};color:#221A08;border-radius:999px;min-width:17px;height:17px;display:flex;align-items:center;justify-content:center;padding:0 4px}
.td-org{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#E7EEF6;border-radius:10px;padding:8px 10px;margin-top:2px}
.td-org .inp{width:auto;flex:0 0 auto}
/* 05.09 — LE DETAIL D UNE AUFGABE (Wilfrid : « ca doit s ouvrir pour qu on voie
   le detail de tout ce qui a ete ecrit »). L en-tete devient le bouton qui
   deplie : il en porte le curseur et l anneau de focus, sans changer sa forme. */
.td-karte-h{cursor:pointer;border-radius:var(--r-s)}
.td-karte-h:focus-visible{outline:none;box-shadow:var(--ring)}
.td-karte-caret{flex:0 0 auto;color:${C.slate2};font-size:var(--fs-md);line-height:1;padding-left:2px}
.td-detail{margin-top:var(--sp-2);border-top:1px solid ${C.lineSoft};padding-top:var(--sp-2);display:flex;flex-direction:column;gap:var(--sp-2)}
.td-detail-dl{display:grid;grid-template-columns:max-content 1fr;gap:3px var(--sp-3);margin:0;font-size:var(--fs-sm)}
.td-detail-dl dt{color:var(--tx-muted);font-size:var(--fs-xs);font-weight:800;padding-top:1px}
.td-detail-dl dd{margin:0;color:var(--tx-body);min-width:0;overflow-wrap:break-word}
.td-detail-text{white-space:pre-wrap}
.td-detail-sub ul{margin:3px 0 0;padding-left:18px;font-size:var(--fs-sm);color:var(--tx-body)}
.td-detail-sub li{margin:2px 0}
@media(max-width:620px){.td-detail-dl{grid-template-columns:1fr}.td-detail-dl dd{margin-bottom:var(--sp-1)}}
[data-theme=dark] .td-detail{border-top-color:#2A3442}
[data-theme=dark] .td-detail-dl dt{color:#9AA6B4}
[data-theme=dark] .td-detail-dl dd,[data-theme=dark] .td-detail-sub ul{color:#E4EAF2}
.td-thread{margin-top:6px;border-top:1px dashed ${C.line};padding-top:7px;display:flex;flex-direction:column;gap:5px}
.td-msg{font-size:var(--fs-sm);color:var(--tx-body)}
.td-msg-in{display:flex;gap:7px}
.td-msg-in .inp{flex:1}
[data-theme=dark] .td-cal,[data-theme=dark] .td-seg button,[data-theme=dark] .td-cal-d{background:#151B24;border-color:#232C39;color:#D8DFE9}
[data-theme=dark] .td-cal-h,[data-theme=dark] .td-cal-wd{background:#1B222D;border-color:#28323F}
[data-theme=dark] .td-cal-h b,[data-theme=dark] .td-cal-n{color:#D8DFE9}
[data-theme=dark] .td-cal-d.aus{background:#12171F}
[data-theme=dark] .td-cal-d:hover{background:#1B222D}
[data-theme=dark] .td-cal-d.sel{background:#26221A}
[data-theme=dark] .td-org{background:#1B222D}
[data-theme=dark] .td-seg button.on{color:#221A08}

/* ---- P5 : Notation & Stellungnahme ---- */
.k2-strip.st-banner{background:${C.redSoft};border-top:1px solid #F0C9C9;border-bottom:1px solid #F0C9C9}
.st-banner-b{font-size:var(--fs-sm);color:${C.red};line-height:1.4}
.st-banner-b b{color:${C.red}}
.st-verursacher{margin-top:8px;display:flex;flex-direction:column;gap:6px}
.st-chips{display:flex;flex-wrap:wrap;gap:6px}
.team-pill.on{background:${C.prim};color:#221A08;border-color:${C.prim}}
[data-theme=dark] .k2-strip.st-banner{background:#2E1616;border-color:#5A2A2A}

/* ---- P5 : Sonstige Anträge (Tausch/Vorschuss) & Check-in ---- */
.sa-typ{display:inline-flex;gap:8px;margin-bottom:10px}
.sa-typ button{background:#fff;border:1px solid ${C.line};border-radius:10px;padding:7px 13px;font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted);cursor:pointer}
.sa-typ button.on{background:${C.prim};color:#221A08;border-color:${C.prim}}
.checkin-btn{background:${C.green};color:#fff;border:none;border-radius:12px;padding:12px 16px;font-size:var(--fs-lg);font-weight:800;cursor:pointer;display:flex;align-items:center;gap:8px;width:100%;justify-content:center}
.checkin-btn:disabled{opacity:.6;cursor:default}
.checkin-ok{background:${C.greenSoft};color:${C.green};border-radius:12px;padding:11px 14px;font-size:var(--fs-md);font-weight:700;display:flex;align-items:center;gap:8px}
[data-theme=dark] .sa-typ button{background:#151B24;border-color:#232C39;color:#D8DFE9}

/* ---- CORRECTION 3 : Cockpit Diagnostic / System-Health (nur Administrator) ---- */
.dg-gesamt{display:flex;align-items:center;gap:14px;border:1.5px solid ${C.line};border-radius:14px;padding:14px 16px}
.dg-gesamt-ic{font-size:var(--fs-5xl);line-height:1}
.dg-gesamt-t{font-size:var(--fs-xl);font-weight:900}
.dg-gesamt-s{font-size:var(--fs-sm);color:var(--tx-muted);margin-top:2px;font-weight:600}
.dg-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-bottom:16px}
.dg-card{background:#fff;border:1.5px solid ${C.line};border-radius:var(--r2);overflow:hidden;box-shadow:var(--sh)}
.dg-card-top{display:flex;align-items:center;gap:9px;padding:11px 14px}
.dg-card-ic{font-size:var(--fs-2xl)}
.dg-card-t{font-weight:900;font-size:var(--fs-md);letter-spacing:.3px;flex:1}
.dg-ampel{font-size:var(--fs-sm);font-weight:800}
.dg-card-b{padding:13px 15px}
.dg-card-v{font-size:var(--fs-3xl);font-weight:900;margin-bottom:6px}
.dg-card-h{font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.5;margin-bottom:8px}
.dg-kv{display:flex;justify-content:space-between;gap:10px;font-size:var(--fs-sm);padding:4px 0;border-top:1px solid ${C.lineSoft}}
.dg-kv span{color:var(--tx-muted)}.dg-kv b{font-variant-numeric:tabular-nums}
.dg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.dg-mini{background:${C.paper};border:1px solid ${C.line};border-left:4px solid ${C.slate2};border-radius:10px;padding:11px 12px}
.dg-mini-v{font-size:var(--fs-3xl);font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
.dg-mini-l{font-size:var(--fs-xs);color:var(--tx-muted);font-weight:700;margin-top:5px;line-height:1.3}
.dg-err{display:flex;gap:11px;align-items:flex-start;padding:10px;border:1px solid ${C.line};border-radius:11px;margin-bottom:8px;background:${C.redSoft}}
.dg-err-ic{font-size:var(--fs-xl);line-height:1.4}
.dg-err-b{flex:1;min-width:0}
.dg-err-m{font-size:var(--fs-md);font-weight:700;color:${C.ink};word-break:break-word}
.dg-err-meta{font-size:var(--fs-xs);margin-top:3px}
.dg-kats{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.dg-kat{background:${C.lineSoft};border-radius:20px;padding:5px 12px;font-size:var(--fs-sm);color:var(--tx-body)}
[data-theme=dark] .dg-card{background:#1B222D;border-color:#28323F}
[data-theme=dark] .dg-mini{background:#151B24;border-color:#28323F}
[data-theme=dark] .dg-err{background:#2E1616;border-color:#5A2A2A}
[data-theme=dark] .dg-err-m{color:#EAD3D3}
[data-theme=dark] .dg-kat{background:#232C39;color:#C7D0DC}
[data-theme=dark] .dg-kv{border-color:#232C39}

/* ===================================================================
   P7 — Statistiker (Kosten-Zuordnung · Rentabilität · Defizit-Analyse)
   Tout scopé sous .stk pour zéro collision avec les autres profils.
   =================================================================== */
.stk .tnum{font-variant-numeric:tabular-nums}
.stk .muted{color:${C.slate2}}
.stk .btn{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1.5px solid ${C.line};color:${C.ink};padding:9px 13px;border-radius:11px;font-weight:800;font-size:var(--fs-sm);transition:border-color .13s,transform .13s,background .13s}
.stk .btn:hover{border-color:${C.slate2};transform:translateY(-1px)}
.stk .btn:disabled{opacity:.45;transform:none;cursor:default}
.stk .btn.sm{padding:7px 11px;font-size:var(--fs-sm)}
.stk .btn.ok{background:linear-gradient(180deg,${C.primSoft},${C.prim});border-color:transparent;color:#221A08;box-shadow:0 4px 12px rgba(194,154,75,.28)}
.stk .btn.ok:hover{transform:translateY(-1px)}
.stk .btn.warn{border-color:${C.amber};color:${C.amber};background:${C.amberSoft}}
.stk .btn.ghost{background:transparent;border-color:${C.line};color:var(--tx-muted)}
.stk .st-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;align-items:center}
.stk .st-actions .inp{width:auto;min-width:180px;flex:0 1 220px}
/* PeriodSwitch */
.stk .st-period{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.stk .st-period .seg{margin-bottom:0;flex:0 1 auto}
.stk .st-nav{display:flex;align-items:center;gap:8px}
.stk .st-nav>b{min-width:118px;text-align:center;font-size:var(--fs-md);font-variant-numeric:tabular-nums}
.stk .st-nav button{border:1.5px solid ${C.line};background:#fff;color:${C.ink};width:44px;height:44px;border-radius:10px;font-weight:900;font-size:var(--fs-xl)}
.stk .st-nav button:hover{border-color:${C.prim};color:${C.prim}}
.stk .st-nav .st-heute{width:auto;padding:0 12px;font-size:var(--fs-sm)}
.stk .st-sortl{font-size:var(--fs-xs);color:var(--tx-muted);font-weight:700;display:flex;flex-direction:column;gap:3px}
.stk .st-sortl .inp{padding:7px 9px;font-size:var(--fs-sm)}
/* Bandeau Pauschal-Umlage (traçabilité) */
.stk .st-pausch{background:${C.lilacSoft};border:1px solid #DED2EC;border-left:4px solid ${C.lilac};border-radius:11px;padding:10px 13px;font-size:var(--fs-sm);line-height:1.55;color:${C.ink2};margin-bottom:12px}
/* Tableau rentabilité */
.stk table.st-rent tbody tr.st-neg td{background:${C.redSoft}}
.stk .st-rot{color:${C.red}}
.stk .st-gruen{color:${C.green}}
.stk table.st-rent tfoot .st-sum td{border-top:2px solid ${C.prim};font-weight:800;background:${C.skyPale}}
.stk .st-warnhint{background:${C.amberSoft};color:${C.amber};font-weight:600}
/* Formulaire eigene Kosten */
.stk .st-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end;margin-top:10px}
.stk .st-form label{display:flex;flex-direction:column;gap:5px;font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted)}
.stk .st-form .btn{align-self:end;height:42px}
/* Verdict Defizit-Analyse */
.stk .st-verdict{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;font-size:var(--fs-md);margin-bottom:14px}
.stk .st-verdict.neg{background:${C.redSoft};border:1px solid #E9C9C6;color:${C.ink}}
.stk .st-verdict.pos{background:${C.greenSoft};border:1px solid #CBE1CF;color:${C.ink}}
/* n°87 : l'incomplet n'est ni vert ni rouge — il ATTEND. Le neutre est un
   verdict, pas une absence de verdict. */
.stk .st-verdict.warn{background:${C.lineSoft};border:1px solid ${C.line};color:${C.ink}}
.stk .st-verdict .st-basis{margin-left:auto;font-size:var(--fs-xs);color:var(--tx-muted);font-weight:700}
.stk table.tbl tbody tr.st-neg td{background:${C.redSoft}}
[data-theme=dark] .stk .btn{background:#151B24;border-color:#28323F;color:#E6ECF3}
[data-theme=dark] .stk .btn.ghost{background:transparent;color:#93A0AF}
[data-theme=dark] .stk .st-nav button{background:#151B24;border-color:#28323F;color:#E6ECF3}
[data-theme=dark] .stk table.st-rent tbody tr.st-neg td,[data-theme=dark] .stk table.tbl tbody tr.st-neg td{background:#2E1616}
[data-theme=dark] .stk table.st-rent tfoot .st-sum td{background:#1B222D}
[data-theme=dark] .stk .st-pausch{background:#20182E;border-color:#3A2C50;color:#D9CFE9}
[data-theme=dark] .stk .st-verdict.neg{background:#2E1616;border-color:#5A2A2A}
[data-theme=dark] .stk .st-verdict.pos{background:#14261A;border-color:#2C4A34}
[data-theme=dark] .stk .st-verdict.warn{background:#20242B;border-color:#3A4150}
[data-theme=dark] .stk .muted{color:#8D99A8}

/* ============================================================
   P8 — REFONTE PREMIUM · Headers & Navigation (Wortlaut 18.07 :
   « les headers, la navigation doivent être plus beaux, plus raffinés »).
   Passe cohérente navy/or : header glassy + filet doré, boutons-outils
   en pastilles élégantes, tiroir de navigation affiné (marque, groupes,
   état actif lumineux, hover fluide). Bloc final → gagne la cascade.
   ============================================================ */
/* --- Header (barre supérieure) --- */
.mainbar{padding:15px 26px;background:linear-gradient(180deg,rgba(250,251,252,.93),rgba(243,245,248,.82));-webkit-backdrop-filter:saturate(1.35) blur(14px);backdrop-filter:saturate(1.35) blur(14px);border-bottom:1px solid rgba(19,26,38,.06);box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 8px 22px -16px rgba(16,26,44,.55)}
.mainbar:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,rgba(194,154,75,.55),transparent);pointer-events:none}
.mainbar-t{position:relative;display:inline-flex;align-items:center;gap:11px;font-weight:800;letter-spacing:-.2px;color:${C.ink}}
.mainbar-t:before{content:"";width:4px;height:18px;border-radius:3px;background:linear-gradient(180deg,${C.primSoft},${C.prim});box-shadow:0 0 10px rgba(194,154,75,.5);flex:0 0 auto}
/* --- Boutons-outils (pastilles raffinées, mobile) --- */
.mainbar-tools{gap:7px}
.burger,.mbt,.mbt-lang{border:1px solid rgba(19,26,38,.10)!important;background:linear-gradient(180deg,#ffffff,#eef1f5)!important;box-shadow:0 2px 6px -3px rgba(16,26,44,.4),0 1px 0 rgba(255,255,255,.85) inset!important;transition:transform .13s,box-shadow .13s,border-color .13s,background .13s!important}
.burger:hover,.mbt:hover,.mbt-lang:hover{transform:translateY(-1px);border-color:rgba(194,154,75,.55)!important;box-shadow:0 7px 16px -7px rgba(16,26,44,.55)!important}
.burger:active,.mbt:active{transform:translateY(0) scale(.95)!important}
/* --- Tiroir de navigation (drawer / sidebar) --- */
.side{box-shadow:inset -1px 0 0 rgba(194,154,75,.16),6px 0 34px -20px rgba(0,0,0,.7)}
/* Marque JOSAN Cockpit (Wortlaut 18.07 : « redesign josan cockpit dans l'app,
   plus beau, desktop » + logo rempli de couleur & lignes d'or retracées). */
.side-brand{gap:13px;padding:16px 14px 16px;border-bottom:1px solid transparent;position:relative;align-items:center}
.side-brand:after{content:"";position:absolute;left:14px;right:14px;bottom:0;height:1px;
  background:linear-gradient(90deg,transparent,rgba(194,154,75,.7),rgba(194,154,75,.25),transparent)}
/* Logo doré (LOGO_GOLD) posé sur le navy, comme l'écran de connexion — écriture
   + dessin en or, pas de pastille crème (Wortlaut 18.07). Taille un peu plus
   grande + halo doré discret pour le mettre en valeur. */
/* Logo couleur d'origine sur pastille blanche (lisible sur le navy) */
.side-brand .logo-chip{background:#fff;border-radius:13px;padding:6px 12px;flex:0 0 auto;position:relative;
  box-shadow:0 7px 18px -8px rgba(0,0,0,.55),inset 0 0 0 1px rgba(194,154,75,.32)}
.side-brand .logo-chip img{display:block;filter:none}
/* Wordmark raffiné : JOSAN (dégradé clair) + Cockpit (or, espacé) */
.side-brand{min-width:0}
.side-wordmark{min-width:0;white-space:nowrap;flex:0 1 auto}
.side-wordmark b,.side-brand b{font-size:var(--fs-xl);font-weight:900;letter-spacing:2px;line-height:1;white-space:nowrap;
  background:linear-gradient(90deg,#ffffff,#EFE6CE);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.side-wordmark span,.side-brand span{color:${C.primSoft};font-size:var(--fs-3xs);font-weight:800;letter-spacing:2.6px;text-transform:uppercase;margin-top:4px;white-space:nowrap}
/* La marque ne pousse jamais le bouton ✕ hors écran (mobile) */
.side-brand .logo-chip{flex:0 0 auto}
.side-nav{scrollbar-color:rgba(194,154,75,.42) transparent}
.side-nav::-webkit-scrollbar{width:6px}
.side-nav::-webkit-scrollbar-thumb{background:rgba(194,154,75,.34);border-radius:6px}
.side-nav button{transition:background .16s,color .16s,transform .16s,box-shadow .16s}
.side-nav button.on{background:linear-gradient(90deg,rgba(194,154,75,.24),rgba(194,154,75,.045));box-shadow:inset 0 0 0 1px rgba(194,154,75,.28),0 6px 16px -9px rgba(194,154,75,.6)}
.side-nav button.on:before{width:3.5px;box-shadow:0 0 12px rgba(194,154,75,.72)}
/* Items de nav : jamais de retour à la ligne ni de débordement (Wortlaut 18.07 :
   « les noms ne doivent pas déborder ou avoir d'Umbruch ») — 1 ligne + ellipse. */
.side-nav button:not(.side-grp-h){white-space:nowrap;min-width:0}
.side-nav button:not(.side-grp-h)>span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.side-nav button:not(.side-grp-h)>svg{flex:0 0 auto}
.side-grp-h{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.side-out{transition:background .15s,border-color .15s,color .15s}
.side-out:hover{border-color:rgba(194,154,75,.45)}
/* --- Barre démo (bac à sable) : bandeau plus fin et raffiné --- */
.demo-bar{background:linear-gradient(180deg,rgba(13,20,30,.96),rgba(9,14,22,.95));border-bottom:1px solid rgba(194,154,75,.42)}
/* --- Notif dynamique : flash de la carte Schicht ciblée (deep-link MA) --- */
@keyframes mcardFlash{0%{box-shadow:0 0 0 0 rgba(194,154,75,.0)}18%{box-shadow:0 0 0 3px rgba(194,154,75,.75),0 10px 30px -8px rgba(194,154,75,.55)}100%{box-shadow:0 0 0 0 rgba(194,154,75,0)}}
.mcard.mcard-flash{animation:mcardFlash 1.8s ease}
/* --- Couleur Bestätigung sur la grosse carte (PlanEdit) — Wortlaut 18.07 :
   la couleur rouge/vert s'affiche aussi pendant la planification. Texte seul
   (jamais le fond) pour ne pas gêner la saisie. --- */
.k2-team input.k2-in.bst-nm-gruen{color:${C.green};font-weight:800}
.k2-team input.k2-in.bst-nm-orange{color:${C.amber};font-weight:800}
.k2-team input.k2-in.bst-nm-rot{color:${C.red};font-weight:800}
[data-theme=dark] .k2-team input.k2-in.bst-nm-gruen{color:#7FC08B}
[data-theme=dark] .k2-team input.k2-in.bst-nm-orange{color:#D9A05B}
[data-theme=dark] .k2-team input.k2-in.bst-nm-rot{color:#D98080}
/* --- Dark theme --- */
[data-theme=dark] .mainbar{background:linear-gradient(180deg,rgba(19,24,32,.94),rgba(13,17,23,.86));border-bottom:1px solid rgba(194,154,75,.16)}
[data-theme=dark] .mainbar:after{background:linear-gradient(90deg,transparent,rgba(194,154,75,.4),transparent)}
[data-theme=dark] .mainbar-t{color:#EFE6CE}
[data-theme=dark] .burger,[data-theme=dark] .mbt,[data-theme=dark] .mbt-lang{background:linear-gradient(180deg,#212832,#161c23)!important;border-color:rgba(194,154,75,.32)!important;box-shadow:0 2px 8px -4px rgba(0,0,0,.65)!important}
[data-theme=dark] .burger:hover,[data-theme=dark] .mbt:hover,[data-theme=dark] .mbt-lang:hover{border-color:rgba(194,154,75,.62)!important}

/* ============================================================
   P8 — QA MOBILE (Wortlaut 18.07 : « la vue téléphone n'est pas bonne …
   adopte tout que la vue téléphone soit bonne pour tout l'app »).
   Bug majeur : les en-têtes de section (.sec-h) avec une barre d'outils
   (sélecteur de mois + boutons PDF/Excel/CSV…) ne wrappaient pas → le titre
   était écrasé et s'affichait VERTICALEMENT (une lettre par ligne). Correctif
   global : le titre garde sa ligne, la barre d'outils passe dessous.
   ============================================================ */
@media(max-width:760px){
  .sec-h{flex-wrap:wrap;row-gap:6px;align-items:center}
  .sec-h .sec-t{white-space:nowrap;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
  .sec-h .sec-act{margin-left:auto}
  /* toute barre d'outils dans l'en-tête (div direct) passe à la ligne, alignée */
  .sec-h>div{flex-wrap:wrap;justify-content:flex-start;row-gap:6px}
  .sec-h button,.sec-h .btn,.sec-h .mp,.sec-h select{white-space:nowrap}
  /* le sélecteur de période (Tag/Woche/Monat/Jahr) et le month-picker restent compacts */
  .st-period{flex-wrap:wrap;gap:8px}
  .mp{flex:0 0 auto}
}
/* Tables larges (Lohn, Rentabilität, LN…) : molette de défilement horizontale
   nette + indice visuel sur mobile (le conteneur .tbl-wrap/.table-scroll scrolle). */
@media(max-width:760px){
  .tbl-wrap,.table-scroll{-webkit-overflow-scrolling:touch;overflow-x:auto;position:relative}
  .tbl-wrap table,.table-scroll table{min-width:max-content}
}

/* ============================================================
   Tables / listes / mosaïque à HAUTEUR BORNÉE + scroll interne (Wortlaut
   18.07 : « les tableaux ne doivent pas être unendlich grand — 40 Mitarbeiter →
   taille fixe et on scrolle »). En-tête figé (sticky) pour garder les colonnes.
   max-height ne s'active que si le contenu dépasse → petits tableaux inchangés.
   ============================================================ */
.tbl-wrap{max-height:min(64vh,600px);overflow:auto}
.tbl-wrap thead th{position:sticky;top:0;z-index:2;background:#fff}
[data-theme=dark] .tbl-wrap thead th{background:#141b26}
/* Mosaïque / Einsatzplan : la table d'équipe d'un Kasten (jusqu'à ~40 MA) borne
   sa hauteur et scrolle (verticalement ET horizontalement). */
.k2-teamwrap{max-height:min(52vh,460px);overflow:auto}
.k2-teamwrap thead th{position:sticky;top:0;z-index:2;background:${C.paper}}
[data-theme=dark] .k2-teamwrap thead th{background:#141b26}
/* Matrice Monat/Quartal : borne aussi la hauteur si beaucoup de lignes. */
.matrix-scroll{max-height:min(66vh,620px);overflow:auto}
/* Longues listes de cartes (Kosten, Anfragen, Belege, Aufgaben…) : bornées. */
.kf-liste{max-height:min(60vh,560px);overflow-y:auto;padding-right:2px}
.kf-liste.ganz{max-height:none;overflow:visible;padding-right:0} /* 04.09 (17 h), Wilfrid : « le cadre des Stellungnahmen est petit, on ne voit pas les notes » — les Stellungnahmen et la Noten-Übersicht se lisent en entier, jamais dans une lucarne de 60 vh */

/* Prévision carburant (P8) : mini-grille de cartes, responsive. */
.prog-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.prog-card{background:${C.paper};border:1px solid ${C.line};border-radius:14px;padding:12px 14px;
  display:flex;flex-direction:column;gap:5px}
.prog-card.hi{border-color:${C.prim};box-shadow:inset 0 0 0 1px ${C.prim}22}
.prog-k{font-size:var(--fs-xs);letter-spacing:.4px;text-transform:uppercase;color:var(--tx-body);font-weight:700}
.prog-v{font-size:var(--fs-3xl);font-weight:800;color:${C.ink};font-variant-numeric:tabular-nums}
.prog-card.hi .prog-v{color:${C.prim}}
@media(max-width:520px){.prog-v{font-size:var(--fs-2xl)}}

/* ===================================================================
   V18 · EN-TÊTES PREMIUM (desktop + mobile) — Mitarbeiter & Dispo
   Objectif Wortlaut 18.07 : « redesigner tous les headers PC + mobile ;
   la vue mobile n'est pas bonne ; le bouton Abmelden chez les Mitarbeiter
   n'est pas visible ». Bloc en fin de feuille = priorité de cascade.
   =================================================================== */

/* ---- MITARBEITER : le header ne déborde JAMAIS, Abmelden toujours atteignable ---- */
/* La gauche (logo + nom) peut rétrécir et tronquer ; la droite (outils) ne rétrécit jamais. */
.mahead{gap:10px;border-bottom:1px solid rgba(194,154,75,.18);
  background:linear-gradient(180deg,#17212F 0%,#111926 100%)}
.mahead-l{flex:1 1 auto;min-width:0}
.mahead-l>div{min-width:0}
.ma-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.ma-sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.mahead-r{flex:0 0 auto}
.mahead-r .iconbtn{background:rgba(255,255,255,.08);color:#E7EDF5;border:1px solid rgba(255,255,255,.12)}
.mahead-r .iconbtn:active{transform:scale(.94)}

@media(max-width:560px){
 .mahead{padding:calc(11px + env(safe-area-inset-top)) 13px 11px;gap:8px}
 .mahead-l{gap:9px}
 .mahead-r{gap:6px}
 /* Cibles tactiles ≥40px (standard V19) — Abmelden « toujours atteignable » */
 .mahead-r .iconbtn{width:40px;height:40px;border-radius:11px;font-size:var(--fs-xl)}
 .mahead-r .iconbtn svg{width:18px;height:18px}
 .mahead .nbell{width:40px;height:40px}
 .mahead-r .av,.mahead-r .av-img{display:none}      /* avatar redondant avec le nom → gagne de la place */
 .ma-lang{padding:9px 6px;font-size:var(--fs-xs);max-width:62px}
 .ma-name{font-size:var(--fs-lg)}
 .ma-sub{font-size:var(--fs-xxs)}
 .maapp{max-width:none}                               /* jamais bridé sous 560px */
}
@media(max-width:360px){
 .ma-sub{display:none}                                /* iPhone SE : une ligne de moins */
}

/* ---- DISPO : barre supérieure premium (fine ligne dorée, cohérente avec le tiroir) ---- */
.mainbar{border-bottom:1px solid rgba(194,154,75,.16)}

/* ---- Garde-fou global : aucune barre ne provoque de scroll horizontal de page ---- */
.mahead,.mainbar{max-width:100%}

/* ===================================================================
   V19 · MOBILE RESPONSIVE — débordements + cibles tactiles ≥40px
   (audit multi-agents 18.07 : 14 défauts confirmés adversarialement).
   Bloc en fin de feuille → gagne la cascade sur les règles de base de
   même spécificité quand le média correspond.
   =================================================================== */

/* -- 1. KPI : les valeurs longues (€ / h) ne se coupent plus sur téléphone -- */
@media(max-width:540px){
 .kv{white-space:normal;overflow-wrap:break-word;font-size:clamp(15px,4.6vw,22px);line-height:1.12}
 .kv.long{font-size:clamp(13px,4vw,16.5px)}
}
/* 04.09.2026 (ronde RESPONSIVE, coquille) : 360 -> 420 px. Une tuile KPI a
   besoin d'environ 170 px pour poser son grand chiffre ET sa sous-ligne ;
   a 400 px d'ecran, deux colonnes laissaient 175 px moins les gouttieres et
   le grand chiffre repliait au milieu d'un montant. Une colonne sous 420. */
@media(max-width:420px){.kpis:not(.dz-kpis),.kpis.big{grid-template-columns:1fr!important}} /* bat le !important 1fr 1fr du bloc ≤540px ; 01.10 clause 311 : sauf les quatre etats du Datencenter, un chiffre et un mot, qui tiennent a deux par rangee (bloc REDESIGN-311 · DATENCENTER) */

/* -- 2. Profil · Verfügbarkeit : 7 colonnes lisibles, dates sans chevauchement -- */
.verf-grid{grid-template-columns:repeat(7,minmax(0,1fr))}
@media(max-width:540px){
 .verf-grid{gap:4px}
 .verf-day{padding:7px 1px;overflow:hidden}
 .verf-day .vd-d{font-size:var(--fs-xxs);letter-spacing:-.3px;white-space:nowrap}
 .verf-day .vd-w{font-size:var(--fs-3xs)}
}

/* -- 3. Paramètres carburant : une colonne sur téléphone -- */
@media(max-width:620px){.fuel-params{grid-template-columns:1fr;max-width:100%}}

/* -- 4. Rechnung · Leistungszeitraum-Vorschlag : 2 date-pickers empilés sur mobile -- */
.zr-cell{display:flex;align-items:center;gap:6px}
.zr-cell .zr-date{width:138px;flex:0 0 auto}
@media(max-width:760px){
 .zr-cell{flex-direction:column;align-items:stretch;gap:4px}
 .zr-cell .zr-date{width:100%;flex:1 1 auto}
 .zr-cell .zr-sep{display:none}
}

/* -- 5. Tableaux Matrix / Kasten-Team : largeur naturelle + scroll horizontal propre -- */
@media(max-width:820px){.k2-teamwrap table,.matrix-scroll table{min-width:max-content}}

/* -- 6. Barre supérieure Dispo : padding mobile réel (récupère ~52px sur 360px) -- */
@media(max-width:820px){.mainbar{padding:12px 14px}}

/* ---- Cibles tactiles ≥44px sur téléphone (loi du pouce ; 40 -> 44 le 04.09.2026, K-1844 mesuré par sonde) ---- */

/* 7. MaPlan : présence + actions LN / Ist / Route */
@media(max-width:900px){
 .anw{min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:8px 12px}
 .mc-actions .linkbtn,.mc-ln .linkbtn{min-height:40px;display:inline-flex;align-items:center;padding:8px 6px}
}

/* 7a. Verlauf : filtres pleine largeur, entrées lisibles au pouce */
@media(max-width:760px){
 .vlf-filter{gap:6px}
 .vlf-filter .inp,.vlf-filter .vlf-such{max-width:none;flex:1 1 100%;min-height:44px}
 .vlf-filter .btn-ghost{flex:1 1 100%;min-height:44px}
 .vlf-e-h{gap:4px 8px}
 .vlf-zeit{width:100%;order:9}
}

/* 7b. Präsenz-Kontrolle : sur téléphone, chaque personne devient une CARTE
   empilée — nom en tête, temps/Ist/présence en lignes pleines, doigts ≥40px */
@media(max-width:820px){
 .pkx-row{grid-template-columns:1fr;gap:8px;padding:12px 2px}
 .pkx-zeit{white-space:normal}
 .pkx-ist{width:100%;justify-content:flex-start}
 .pkx-ist .inp.mini{flex:1 1 0;max-width:110px;min-height:44px}
 .pkx-actions{justify-content:stretch}
 .pkx-actions .btn-ghost{flex:1 1 auto;min-height:44px}
 .pkx-bilanz{gap:4px 10px;font-size:var(--fs-sm)}
}

/* 8. Boutons-glyphes de tableau (✎ 🗑 ⬇ öffnen) : hauteur de frappe + écart ; flèches mois/semaine */
@media(max-width:760px){
 .linkbtn{min-height:40px;display:inline-flex;align-items:center;justify-content:center;padding:0 8px}
 .kf-item-h,.drow,.ln-card-actions,.kf-lt-akt{gap:14px}
 .mp button,.wp button{width:40px;height:40px;font-size:var(--fs-xl)}
}

/* 9. Outils du header Dispo + onglets .seg2 : 40px */
@media(max-width:1020px){
 .mbt{width:40px;height:40px}
 .mbt-lang{height:40px}
 .mainbar-tools .nbell{width:40px;height:40px}
 .seg2 button{min-height:40px;display:inline-flex;align-items:center;justify-content:center}
}

/* 10. En-tête du Kasten : Zuklappen / Postfach / Duplizieren / Löschen */
@media(max-width:620px){
 .k2-mini{width:40px;height:40px;font-size:var(--fs-xl)}
 .k2-close{padding:10px 14px;min-height:40px;display:inline-flex;align-items:center;justify-content:center}
 .k2-hbtns{gap:9px}
}

/* 11+13. Navigation semaine / jours + ligne-jour du Kasten empilée */
@media(max-width:430px){
 .wp button{width:40px;height:40px;font-size:var(--fs-2xl)}
 .daychip{padding:11px 0;min-height:40px;box-sizing:border-box}
 .k2-dayh .k2-in{min-height:40px}
 .k2-dayh .k2-in.t,.k2-dayh .k2-in.s{flex:1 1 100%;width:100%}
}

/* ===================================================================
   V20 · EN-TÊTES DE SECTION (.sec-h) — premium & 100 % lisibles mobile
   Wortlaut 18.07 : « tous ces menus doivent avoir leur header mieux
   redesigné, plus beau et surtout mobile responsive » (ex. RECHNUNGEN —
   LEISTUNGSZEITRAUM tronqué). Le titre ne se coupe plus : il passe à la
   ligne ; l'accent doré + la typo serif sont affinés. S'applique partout.
   =================================================================== */
.sec-h{
  background:linear-gradient(180deg,#FFFFFF 0%,#FAF6EC 100%);
  border-bottom:1px solid #ECE3D2;
  align-items:center;flex-wrap:wrap;row-gap:2px;position:relative;
}
.sec-h:after{content:"";position:absolute;left:0;right:auto;bottom:-1px;
  width:48px;height:2.5px;border-radius:0 3px 3px 0;
  background:linear-gradient(90deg,${C.primDeep},${C.primSoft});opacity:.95}
.sec-n{background:transparent;color:${C.primDeep};font-weight:700;font-size:var(--fs-xl);padding:12px 4px 12px 16px;min-width:0;
  box-shadow:none;border-radius:0;flex:0 0 auto;line-height:1}
.sec-t{color:${C.ink};font-weight:600;font-size:var(--fs-lg);
  letter-spacing:.15px;text-transform:none;text-shadow:none;line-height:1.28;
  padding:12px 14px 12px 9px;white-space:normal;overflow-wrap:break-word;
  flex:1 1 auto;min-width:0}
/* 311 . LE PLANCHER DE LA COLONNE DE TEXTE D UN EN-TETE. La regle de base
   .sec-t pose min-width:0, qui retire le plancher naturel de CSS : la colonne
   peut alors descendre SOUS son contenu minimal, et un mot long se coupe en
   son milieu (faute n°3 de l etalon) ou la phrase s ecrit a la verticale
   (faute n°2). Le balayage des rangees flex en compte 80 apres calibrage :
   71 titres et 9 etiquettes, tous dans un .sec-h.
   CE N EST PAS UNE CORRECTION, C EST UNE PREVENTION, et je le dis comme tel :
   sur les quatre largeurs mesurees au navigateur le 01.10 (320, 375, 762,
   1430), AUCUN titre n etait ecrase, et ce plancher y est donc INERTE. Il ne
   mord que si des boutons assez larges viennent un jour serrer le titre. La
   valeur est celle de l etalon pour cette faute, bornee a 100 % pour qu une
   colonne passe a SA ligne au lieu de pousser la rangee hors de l ecran. */
.sec-h>.sec-t{min-width:min(100%,18ch)}
.sec-h .wchip,.sec-h .conf-pill{flex:0 0 auto}
[data-theme=dark] .sec-h{background:linear-gradient(180deg,#1E2836,#18212D);border-bottom-color:#2A3543}
[data-theme=dark] .sec-t{color:#EAF0F6}
[data-theme=dark] .sec-n{color:#E4C98D}

/* Mobile : le titre s'affiche EN ENTIER (fini l'ellipsis de V19) ; l'action
   éventuelle passe proprement à la ligne. */
@media(max-width:760px){
 /* 311 . le retrait de DROITE vaut celui de GAUCHE. Mesure du 01.10 a
    375 px : le contenu commencait a 14,8 px du bord de la carte et finissait
    a 6,8 px de l autre, pour un rayon d arrondi de 14 px. Le coin du dernier
    bouton tombait donc DANS l arrondi, ce qui se lit comme un bouton coupe.
    14 px est le retrait gauche deja pose par .sec-n, pas un nombre choisi. */
 .sec-h{padding-right:14px}
 /* 311 . le titre ne reclame plus la rangee ENTIERE : avec 1 1 100% il
    poussait le pictogramme, qui est insecable, sur une ligne a lui tout seul.
    Mesure du 01.10 a 375 px : .sec-n sur 32,3 px seul, puis le titre sur
    347,6 px a la rangee suivante, et un en-tete de 122 px de haut (178 px a
    320 px). Mais 1 1 auto seul ne suffisait pas : mesure du meme jour, le
    titre laissait alors assez de place pour UN bouton, qui venait se serrer
    contre lui pendant que le second tombait seul a la ligne, colle au bord
    arrondi de la carte. La base vaut donc la rangee MOINS la place du
    pictogramme : le titre garde le pictogramme a cote de lui, et tous les
    boutons descendent ENSEMBLE a la rangee suivante.
    48 px est mesure, pas choisi : le plus large pictogramme releve dans
    l app fait 44,8 px (32,3 et 40 px sur les deux autres releves), et 48 px
    est le premier cran de huit au-dessus. Si un pictogramme passait un jour
    cette largeur, le titre reprendrait sa propre rangee, ce qui est l etat
    d avant et non une casse. La promesse du 18.07 (le titre s affiche en
    ENTIER) tient toujours : elle est portee par white-space et par
    overflow-wrap, pas par la pleine largeur. */
 .sec-h .sec-t{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;
   font-size:var(--fs-lg);flex:1 1 calc(100% - 48px);padding-bottom:4px}
 .sec-h .sec-n{font-size:var(--fs-lg);padding:11px 4px 4px 14px}
 .sec-h>.grow{display:none}  /* 311 . sur telephone c est le titre qui pousse, par son flex-grow */
 /* 311 . UNE SEULE marge automatique pousse le groupe ; plusieurs le
    DISPERSENT. Une marge auto absorbe l espace libre, et quand chaque bouton
    en porte une, cet espace se PARTAGE entre elles. Mesure du 01.10 a 375 px :
    Kategorien ordnen a x=57, Papierkorb a x=256, un trou de 65 px au milieu ;
    a 320 px, trou de 37,4 px, et sur l en-tete a trois boutons le troisieme
    partait seul a x=181,6, ni a gauche ni a droite. L auto ne va donc plus
    qu au PREMIER. La gouttiere passe a GAUCHE pour la meme raison : quand une
    rangee de boutons deborde, le premier de la rangee suivante se posait a
    x=0, c est a dire sur le bord arrondi de la carte. A gauche, il garde ses
    huit pixels. La marque de force disparait au passage : elle n avait plus
    rien a battre, et l ecran du chat garde la sienne, plus specifique. */
 .sec-h button,.sec-h .btn,.sec-h .btn-ghost,.sec-h .btn-prim{margin:0 0 8px 8px}
 .sec-h button:first-of-type,.sec-h .btn:first-of-type,.sec-h .btn-ghost:first-of-type,.sec-h .btn-prim:first-of-type{margin-left:auto}
 .sec-h .wchip,.sec-h .conf-pill{margin:0 0 6px 14px}
}

/* ===================================================================
   V21 · Multi-profils par compte — PAGE DE CHOIX DU PROFIL (après login).
   Wortlaut 18.07 : « après la page d'accueil il doit y avoir une deuxième
   page où celui qui a plusieurs profils peut choisir ». Design premium
   navy/or cohérent avec l'écran d'accueil ; cartes de profil tap ≥40px.
   =================================================================== */
.pw-root{position:relative;min-height:100vh;min-height:100dvh;overflow:hidden;
  background:#070E17;display:flex;align-items:center;justify-content:center;font-family:var(--jf)}
/* Photo de chantier (jour) — nette autour du panneau, très léger travelling */
.pw-bg1{position:absolute;inset:0;background:#0A1523 url("/profilwahl-bg.jpg") center 46%/cover no-repeat;
  transform:scale(1.04);will-change:transform;animation:pwKen 44s ease-in-out infinite alternate}
/* Voile sobre — juste ce qu'il faut ; le verre du panneau fait le contraste */
.pw-bg2{position:absolute;inset:0;background:
  radial-gradient(62% 52% at 50% 44%,rgba(212,188,133,.10) 0%,transparent 62%),
  linear-gradient(180deg,rgba(6,11,19,.40) 0%,rgba(6,11,19,.30) 42%,rgba(3,8,14,.72) 100%),
  radial-gradient(128% 108% at 50% 44%,transparent 44%,rgba(2,6,11,.72) 100%)}
/* ============================================================
   12.09.2026 — LE CHOIX DU PROFIL, POUR UN COMPTE QUI EN PORTE BEAUCOUP.
   Ordre de Wilfrid : « quand il y a beaucoup de profils à choisir sur le
   desktop c'est très moche ; rends cette partie très stylée, très chic, même
   sur le mobile, rends cela ultra premium ».

   MESURÉ AVANT : quatorze profils dans une grille de DEUX colonnes, panneau
   figé à 600 px. Sur un écran de 1280 × 860, le panneau faisait 1290 px de
   haut — la page se mettait à défiler, huit tuiles visibles sur quatorze, et
   680 px de largeur perdus à côté.

   APRÈS : la grille se remplit d'elle-même (auto-fit), donc deux colonnes à
   peu de profils et quatre quand il y en a quatorze ; la tuile devient une
   LIGNE (pictogramme à gauche, rôle et rôle-en-clair à droite) qui se lit plus
   vite qu'un carré et tient sur 72 px ; le panneau ne dépasse jamais l'écran,
   il fait défiler ses tuiles derrière un fondu, et garde son titre et sa
   sortie toujours visibles. Le verre, l'or et le liseré intérieur sont ceux de
   la maison — on ne dessine pas un style de plus, on tient celui qui existe.
   ============================================================ */
.pw-panel{position:relative;z-index:3;width:100%;max-width:min(1040px,94vw);margin:0 20px;
  display:flex;flex-direction:column;max-height:min(92dvh,980px);
  background:
    radial-gradient(120% 80% at 50% 0%,rgba(212,188,133,.10) 0%,transparent 58%),
    linear-gradient(180deg,rgba(20,33,52,.74),rgba(8,15,26,.86));
  border:1px solid rgba(255,255,255,.13);border-radius:30px;padding:34px 30px 24px;
  box-shadow:
    0 60px 120px -40px rgba(0,0,0,.92),
    0 2px 0 rgba(255,255,255,.05) inset,
    0 0 0 1px rgba(212,188,133,.10);
  backdrop-filter:blur(34px) saturate(1.4);-webkit-backdrop-filter:blur(34px) saturate(1.4);
  animation:pwRise .5s ease both}
/* Le second liseré, à l'intérieur : c'est lui qui donne l'épaisseur d'un
   cadre, et non un trait plus épais qui alourdirait. */
.pw-panel:after{content:"";position:absolute;inset:7px;border-radius:23px;pointer-events:none;
  border:1px solid rgba(255,255,255,.05)}
/* Le filet d'or de la maison, au-dessus du titre. */
.pw-panel:before{content:"";position:absolute;top:0;left:18%;right:18%;height:1px;z-index:1;
  background:linear-gradient(90deg,transparent,rgba(212,188,133,.85),transparent)}
/* L'en-tête : une marque en petites capitales d'or, le titre, la consigne. */
.pw-kopf{flex:0 0 auto;text-align:center;padding-bottom:16px}
.pw-marke{display:block;color:${C.primSoft};font-size:var(--fs-3xs);font-weight:800;
  letter-spacing:4px;text-transform:uppercase;opacity:.85;margin-bottom:8px}
.pw-h1{margin:0;text-align:center;color:#fff;font-weight:800;font-size:var(--fs-3xl);letter-spacing:-.2px}
/* Le panier des familles : c'est LUI qui défile, pas la page. */
.pw-korb{flex:1 1 auto;min-height:0;overflow-y:auto;padding:2px 2px 8px;margin:0 -2px;display:flex;flex-direction:column;gap:16px;
  scrollbar-width:thin;scrollbar-color:rgba(212,188,133,.45) transparent;
  -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent 100%);
  mask-image:linear-gradient(180deg,transparent 0,#000 12px,#000 calc(100% - 12px),transparent 100%)}
.pw-korb::-webkit-scrollbar{width:6px}
.pw-korb::-webkit-scrollbar-thumb{background:rgba(212,188,133,.40);border-radius:99px}
/* Le titre d'une famille : un mot, et un filet d'or qui court jusqu'au bord. */
.pw-fam-h{display:flex;align-items:center;gap:12px;margin:0 2px 9px;
  color:${C.primSoft};font-size:var(--fs-3xs);font-weight:800;letter-spacing:2.4px;text-transform:uppercase}
.pw-fam-h:after{content:"";flex:1 1 auto;height:1px;
  background:linear-gradient(90deg,rgba(212,188,133,.40),transparent)}
.pw-sub{margin:7px 0 20px;text-align:center;color:#AEB9C6;font-size:var(--fs-sm);font-weight:500;
  text-transform:uppercase;letter-spacing:2.2px}
/* La grille se remplit d'elle-même : le nombre de colonnes SUIT le nombre de
   profils et la largeur de l'écran, au lieu d'être écrit une fois pour toutes. */
.pw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(248px,1fr));gap:10px;
  overflow-y:auto;padding:2px 2px 6px;margin:0 -2px;min-height:0;
  scrollbar-width:thin;scrollbar-color:rgba(212,188,133,.45) transparent;
  -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 14px,#000 calc(100% - 14px),transparent 100%);
  mask-image:linear-gradient(180deg,transparent 0,#000 14px,#000 calc(100% - 14px),transparent 100%)}
.pw-grid::-webkit-scrollbar{width:6px}
.pw-grid::-webkit-scrollbar-thumb{background:rgba(212,188,133,.40);border-radius:99px}
/* La tuile est une LIGNE : on lit le rôle, pas une vignette à déchiffrer. */
.pw-tile{position:relative;overflow:hidden;display:flex;flex-direction:row;align-items:center;text-align:left;gap:13px;
  padding:12px 14px;cursor:pointer;font-family:inherit;min-height:72px;
  background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.09);border-radius:16px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.06);
  transition:background .18s,border-color .18s,transform .18s,box-shadow .18s;animation:pwRise .45s ease both}
.pw-tile:hover{background:linear-gradient(180deg,rgba(212,188,133,.14),rgba(212,188,133,.05));
  border-color:rgba(212,188,133,.46);transform:translateY(-2px);
  box-shadow:0 10px 26px -14px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.10)}
.pw-tile:active{transform:translateY(0)}
/* Le chevron ne paraît qu'au survol : il dit « on entre ici ». */
.pw-tile:after{content:"";position:absolute;right:14px;top:50%;width:7px;height:7px;
  border-right:2px solid rgba(212,188,133,.9);border-top:2px solid rgba(212,188,133,.9);
  transform:translateY(-50%) rotate(45deg);opacity:0;transition:opacity .18s,right .18s}
.pw-tile:hover:after{opacity:1;right:11px}
.pw-ic{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:14px;
  font-size:var(--fs-2xl);background:radial-gradient(circle at 30% 25%,rgba(185,154,86,.30),rgba(185,154,86,.10));
  border:1px solid rgba(185,154,86,.38);box-shadow:inset 0 1px 0 rgba(255,255,255,.14);transition:transform .18s}
.pw-tile:hover .pw-ic{transform:scale(1.06)}
.pw-txt{display:flex;flex-direction:column;gap:2px;align-items:flex-start;min-width:0}
.pw-role{color:#fff;font-weight:800;font-size:var(--fs-md);letter-spacing:.1px;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis;max-width:100%}
.pw-desc{color:#93A0B0;font-size:var(--fs-xs);font-weight:500;line-height:1.35;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.pw-out{margin:18px auto 2px;display:flex;align-items:center;gap:8px;background:transparent;
  border:1px solid rgba(255,255,255,.10);
  color:#8894A2;font-weight:700;font-size:var(--fs-sm);font-family:inherit;cursor:pointer;padding:9px 18px;border-radius:999px;
  transition:color .16s,background .16s,border-color .16s}
.pw-out:hover{color:#fff;background:rgba(255,255,255,.07);border-color:rgba(212,188,133,.40)}
.pw-out svg{width:16px;height:16px}
@keyframes pwKen{from{transform:scale(1.03)}to{transform:scale(1.09)}}
@keyframes pwRise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:520px){.pw-panel{padding:28px 18px 20px;border-radius:22px}.pw-grid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.pw-bg1{animation:none;transform:scale(1.02)}.pw-panel,.pw-tile{animation:none}}

/* ---------- Material-Verfolgung QR (mobile-first) ---------- */
.mat-verf .mat-qr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.mat-verf .mat-qr-karte{display:flex;gap:12px;align-items:center}
.mat-verf .mat-qr-karte .qr-wrap{flex:0 0 auto}
.mat-verf .seg2.wrap{flex-wrap:wrap}
.mat-verf .seg2 button{white-space:nowrap}
@media(max-width:520px){
  .mat-verf .mat-qr-grid{grid-template-columns:1fr}
  .mat-verf .mat-qr-karte{gap:10px}
  .mat-verf .plan-toolbar{gap:6px}
  .mat-verf .plan-toolbar .btn-prim{width:100%}
  .mat-verf .seg2.wrap{width:100%}
  .mat-verf .seg2.wrap button{flex:1 1 46%}
}
/* Modales du suivi : plein écran confortable sur mobile */
@media(max-width:520px){
  .modal-bg{align-items:flex-end;padding:0}
  .modal-bg>.modal{max-width:100%;width:100%;border-radius:20px 20px 0 0;max-height:94vh}
}

/* ---------- Mitarbeiter · Mein Material (mobile premium) ---------- */
.ma-mat-shell{max-width:980px;margin:0 auto;padding-bottom:24px}
.ma-mat-hero{position:relative;overflow:hidden;margin:0 0 14px;padding:22px;border-radius:22px;color:#fff;
  background:linear-gradient(135deg,#0C1826 0%,#152C43 68%,#214663 100%);
  box-shadow:0 18px 44px rgba(12,24,38,.20)}
.ma-mat-hero:after{content:"";position:absolute;width:210px;height:210px;right:-85px;top:-95px;border-radius:50%;
  background:radial-gradient(circle,rgba(176,137,60,.35),rgba(176,137,60,0) 70%);pointer-events:none}
.ma-mat-hero-copy{position:relative;z-index:1;max-width:580px}
.ma-mat-eyebrow{display:inline-flex;align-items:center;gap:6px;color:#E7D5A8;font-size:var(--fs-xs);font-weight:900;letter-spacing:.12em;text-transform:uppercase}
.ma-mat-hero h2{margin:8px 0 5px;font-size:var(--fs-4xl);line-height:1.1;letter-spacing:-.02em}
.ma-mat-hero p{margin:0;color:#C4CEDA;font-size:var(--fs-md);line-height:1.55;max-width:560px}
.ma-mat-scan{position:relative;z-index:1;width:100%;margin:18px 0 14px;padding:13px 16px;border:1px solid rgba(255,255,255,.18);
  border-radius:16px;background:linear-gradient(135deg,#B0893C,#D2B66E);color:#171207;cursor:pointer;
  display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:12px;text-align:left;box-shadow:0 10px 26px rgba(0,0,0,.18)}
.ma-mat-scan>span{grid-row:1/3;font-size:var(--fs-5xl);align-self:center}.ma-mat-scan b{font-size:var(--fs-lg)}.ma-mat-scan small{font-size:var(--fs-xs);opacity:.76}
.ma-mat-stats{position:relative;z-index:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px}
.ma-mat-stats>div{display:flex;flex-direction:column;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.09)}
.ma-mat-stats strong{font-size:var(--fs-3xl);font-variant-numeric:tabular-nums}.ma-mat-stats span{font-size:var(--fs-xxs);color:#BFCAD6;font-weight:700}
.ma-mat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin-top:12px}
.ma-mat-card{padding:14px;border:1px solid #E7D5B2;border-radius:17px;background:linear-gradient(180deg,#FFFDF8,#FFF9EE);box-shadow:0 8px 22px rgba(44,35,20,.07)}
.ma-mat-card-top{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center}
.ma-mat-card-icon{display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:13px;background:#F2E7CC;font-size:var(--fs-3xl)}
.ma-mat-card-top b{display:block;font-size:var(--fs-lg);line-height:1.25}.ma-mat-card-top small{display:block;margin-top:2px;color:var(--tx-muted);font-size:var(--fs-xxs)}
.ma-mat-qty{display:flex;align-items:center;justify-content:center;min-width:42px;height:42px;padding:0 9px;border-radius:13px;background:#0C1826;color:#fff;font-size:var(--fs-2xl);font-variant-numeric:tabular-nums}
.ma-mat-meta{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.ma-mat-meta span{padding:5px 8px;border-radius:999px;background:#F5F1E8;color:var(--tx-muted);font-size:var(--fs-xxs);font-weight:700}
.ma-mat-qr-preview{width:100%;display:flex;align-items:center;justify-content:center;gap:14px;margin:0 0 10px;padding:10px;border:1px dashed #C9A85E;border-radius:14px;background:#fff;color:${C.ink};cursor:pointer;text-align:left}
.ma-mat-qr-preview>span:last-child{display:flex;flex-direction:column;gap:3px;min-width:0}.ma-mat-qr-preview>span:last-child b{font-size:var(--fs-sm)}.ma-mat-qr-preview>span:last-child small{font-size:var(--fs-xxs);color:var(--tx-muted);line-height:1.3}
.ma-mat-return{width:100%;min-height:42px;border:0;border-radius:12px;background:#0C1826;color:#fff;font-weight:800;cursor:pointer}
.ma-mat-empty{display:flex;align-items:center;gap:12px;margin-top:12px;padding:16px;border-radius:16px;background:#EFF8F1;border:1px solid #CDE7D2;color:#275C34}
.ma-mat-empty>span{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:#3E7A4C;color:#fff;font-size:var(--fs-3xl)}
.ma-mat-empty b,.ma-mat-empty small{display:block}.ma-mat-empty small{margin-top:2px;color:#52745A;font-size:var(--fs-xs)}
.ma-mat-history{display:grid;gap:7px}.ma-mat-history-row{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(110px,auto) auto;gap:10px;align-items:center;padding:10px;border:1px solid ${C.line};border-radius:13px;background:#fff}
.ma-mat-history-row>span{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:11px;font-weight:900}.ma-mat-history-row>span.raus{background:#FFF0D9;color:#9B5C12}.ma-mat-history-row>span.rein{background:#EAF6ED;color:#2D693C}
.ma-mat-history-row b,.ma-mat-history-row small{display:block}.ma-mat-history-row b{font-size:var(--fs-sm)}.ma-mat-history-row small{margin-top:2px;color:var(--tx-muted);font-size:var(--fs-xxs)}
.ma-mat-history-value{text-align:right}.ma-mat-history-value strong{display:block;font-size:var(--fs-xl);font-variant-numeric:tabular-nums}
/* n°160 : la marque d'une rectification, sur le jour qu'elle vise. Discrète,
   mais pas décorative — elle porte son motif dans son title. */
.richtig-marke{display:inline-flex;align-items:center;gap:3px;margin-left:6px;padding:1px 7px;
  border-radius:999px;background:#FFF0D9;color:#9B5C12;font-size:var(--fs-xxs);font-weight:800;
  border:1px solid #E8C79A;cursor:help;white-space:nowrap}
[data-theme=dark] .richtig-marke{background:#3A2A12;color:#F0C98A;border-color:#5A4423}
.ma-mat-history-doc{max-width:260px;overflow-wrap:anywhere}
/* n°157 : une Ausgabe annulée se lit d'un coup d'oeil dans le Verlauf du MA. */
.ma-mat-history-row small.ma-mat-history-storno{color:#9B1C1C;font-weight:800}
/* PROPRIETAIRE : material. La feuille d action du materiel — les autres
   grammaires la reutilisent, elles ne la redefinissent pas.
   05.09 : sans hauteur maximale, une feuille longue sortait par le bas de
   l ecran sans ascenseur ; elle defile DANS elle-meme, jamais la page. */
.ma-mat-sheet{max-width:460px;max-height:min(92vh,calc(100svh - 24px));overflow:auto}
.ma-mat-form-error{grid-column:1/-1;color:${C.red}!important;font-weight:700}
[data-theme=dark] .ma-mat-card{background:#171D26;border-color:#4A3A1E}[data-theme=dark] .ma-mat-card-top small,[data-theme=dark] .ma-mat-meta span{color:#9EAABA}
[data-theme=dark] .ma-mat-meta span{background:#222A35}.ma-mat-return{transition:transform .13s,background .13s}.ma-mat-return:hover{background:#17314A;transform:translateY(-1px)}
[data-theme=dark] .ma-mat-history-row{background:#151B24;border-color:#293340}
[data-theme=dark] .ma-mat-qr-preview{background:#111822;border-color:#8E7135;color:#E7EDF5}
.antr-separated button{position:relative;min-height:94px}.antr-separated button small{font-size:var(--fs-3xs);color:var(--tx-muted);font-weight:650}
.antr-separated .antr-tausch{border-color:#B8D5F0;background:linear-gradient(180deg,#F8FCFF,#EDF6FF)}
.antr-separated .antr-vorschuss{border-color:#E8D19B;background:linear-gradient(180deg,#FFFDF7,#FFF6DE)}
.antr-separated .antr-checkin{border-color:#BFDCC5;background:linear-gradient(180deg,#FAFFFB,#ECF8EF)}
.antrag-dispo-split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.antrag-dispo-split>.sec:last-child{grid-column:1/-1}
.antrag-einzeln.tausch{border-top:3px solid #4385B9}.antrag-einzeln.vorschuss{border-top:3px solid #B0893C}
.antrag-einzeln-hint{margin-bottom:12px;padding:9px 11px;border-radius:10px;background:#F5F7FA}
.antrag-archiv{margin-top:12px;border-top:1px solid ${C.line};padding-top:9px}.antrag-archiv summary{cursor:pointer;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:800}.antrag-archiv .kf-liste{margin-top:9px}
[data-theme=dark] .antr-separated .antr-tausch,[data-theme=dark] .antr-separated .antr-vorschuss,[data-theme=dark] .antr-separated .antr-checkin{background:#171D26}
[data-theme=dark] .antrag-einzeln-hint{background:#202833}
@media(max-width:600px){
  .ma-mat-shell{margin:-4px -2px 0}.ma-mat-hero{margin:0 0 10px;padding:18px 15px;border-radius:0 0 22px 22px}
  .ma-mat-hero h2{font-size:var(--fs-3xl)}.ma-mat-stats>div{padding:9px 8px}.ma-mat-stats strong{font-size:var(--fs-2xl)}.ma-mat-stats span{font-size:var(--fs-3xs)}
  .ma-mat-grid{grid-template-columns:1fr}.ma-mat-open .sec-b,.ma-mat-history-sec .sec-b{padding:12px 10px}
  .ma-mat-history-row{grid-template-columns:auto minmax(0,1fr) auto}.ma-mat-history-doc{grid-column:2/4;max-width:none;margin-top:-5px}.ma-mat-history-value{grid-column:3;grid-row:1}
  .ma-mat-card{padding:13px}.ma-mat-qr-preview{justify-content:flex-start}.ma-mat-return{min-height:46px;font-size:var(--fs-md)}.ma-mat-sheet{border-radius:22px 22px 0 0!important}
  .antrag-dispo-split{grid-template-columns:1fr}.antrag-dispo-split>.sec:last-child{grid-column:auto}
}
.mat-pruef-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.mat-pruef-foto{display:block;width:100%;height:190px;object-fit:cover;border-radius:12px;border:1px solid ${C.line};background:${C.lineSoft}}
.mat-foto-btn{display:block;width:100%;padding:0;margin:0;border:none;background:none;cursor:zoom-in;text-align:inherit;font:inherit}
.mat-foto-btn:focus-visible{outline:2px solid ${C.blue};outline-offset:2px;border-radius:12px}
/* Classe manquante : compteur « draußen » en rouge (MaterialAktionSheet). */
.neg{color:${C.red}}
/* État « en attente » réutilisable (remplace les styles inline #FFF6E9). */
.okrow.warte{background:${C.amberSoft};color:${C.amber};border-radius:9px;padding:8px 10px}
[data-theme=dark] .okrow.warte{background:#2E2412;color:#E4C98D}
/* ---------- Dark mode des blocs matériel (aucune règle n'existait) ---------- */
[data-theme=dark] .mat-pruef-details,[data-theme=dark] .ma-mat-handover-info,[data-theme=dark] .antrag-upload-pruefung{background:#1B222D;border-color:#28323F;color:#C7D0DB}
[data-theme=dark] .mat-qr-settings{background:#171D26;border-color:#4A3A1E}
[data-theme=dark] .mat-qr-switch{background:#1B222D;border-color:#28323F;color:#C7D0DB}
[data-theme=dark] .mat-qr-switch.on{background:#3A2F16;border-color:#8E7135;color:#E4C98D}
[data-theme=dark] .mat-engpass{background:#241315;border-color:#5A2A2A;box-shadow:var(--sh-2)}
[data-theme=dark] .mat-engpass-card{background:rgba(255,255,255,.05);border-color:#5A2A2A}
/* 05.09 : le bloc clair est passe aux rouges de la maison — la version sombre
   reprend les memes roles (titre, second plan, pastille) pour que l alerte se
   lise pareil des deux cotes. */
[data-theme=dark] .mat-engpass-ic{background:#8E2B27;color:#fff;box-shadow:var(--sh-2)}
[data-theme=dark] .mat-engpass-h b{color:#E39A96}
[data-theme=dark] .mat-engpass-h small,[data-theme=dark] .mat-engpass-card span{color:#9AA6B4}
[data-theme=dark] .mat-admin-danger{background:#241315;border-color:#5A2A2A}
[data-theme=dark] .ma-mat-empty{background:#15241A;border-color:#2C4A34;color:#9FD3AC}
[data-theme=dark] .ma-mat-empty small{color:#7FA989}
[data-theme=dark] .mat-pruef-label{background:#3A2F16;color:#E4C98D}
/* Tabbar MA 6 onglets sur très petits écrans */
@media(max-width:390px){.tabbar button{font-size:var(--fs-3xs);gap:2px;padding:8px 0 7px}.tabbar button svg{width:20px;height:20px}}
/* Hero « Mein Material » : signature serif/or du reste de l'app */
.ma-mat-hero h2{font-weight:600;letter-spacing:.01em}
.ma-mat-eyebrow{display:block}
.ma-mat-eyebrow:after{content:"";display:block;width:34px;height:2px;margin-top:6px;background:linear-gradient(90deg,#D4BC85,transparent)}
.ma-mat-scan:active{transform:scale(.985)}
/* ============================================================
   V21 — ULTRA PREMIUM sur les surfaces récentes (Material-QR Dispo,
   recherche, chat, aperçu fichiers). Signature navy/or + serif,
   cartes crème, reliefs doux, transitions calmes. Dark inclus.
   ============================================================ */
/* ---- Onglets du suivi (segments) : pilules raffinées, actif or ---- */
.mat-verf .seg2{background:transparent;gap:6px;padding:0;border:none;box-shadow:none}
.mat-verf .seg2 button{border:1px solid ${C.line};background:#fff;border-radius:999px;padding:8px 14px;
  font-size:var(--fs-xs);font-weight:800;letter-spacing:.02em;color:var(--tx-body);box-shadow:0 1px 2px rgba(26,39,56,.05);
  transition:border-color .15s,box-shadow .15s,transform .13s,background .15s}
.mat-verf .seg2 button:hover{border-color:#D4BC85;transform:translateY(-1px)}
.mat-verf .seg2 button.on{background:linear-gradient(135deg,#B0893C,#D2B66E);border-color:#B0893C;color:#171207;
  box-shadow:0 6px 16px rgba(176,137,60,.28)}
[data-theme=dark] .mat-verf .seg2 button{background:#1B222D;border-color:#28323F;color:#C7D0DB}
[data-theme=dark] .mat-verf .seg2 button.on{background:linear-gradient(135deg,#B0893C,#D2B66E);color:#171207}
/* ---- CTA Scanner (Dispo) : même prestige que le bouton MA ---- */
.mat-verf .plan-toolbar .btn-prim{width:auto;padding:10px 18px;border-radius:14px;
  background:linear-gradient(135deg,#B0893C,#D2B66E);color:#171207;border:none;font-weight:900;
  box-shadow:0 8px 20px rgba(176,137,60,.30);transition:transform .13s,box-shadow .15s}
.mat-verf .plan-toolbar .btn-prim:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(176,137,60,.36)}
.mat-verf .plan-toolbar .btn-prim:active{transform:scale(.985)}
/* ---- Cartes article (grille QR) : plaque crème + QR encadré or ---- */
.mat-verf .mat-qr-karte{padding:14px;border:1px solid #E7D5B2;border-radius:17px;
  background:linear-gradient(180deg,#FFFDF8,#FFF9EE);box-shadow:0 8px 22px rgba(44,35,20,.07);
  transition:transform .15s,box-shadow .18s,border-color .15s}
.mat-verf .mat-qr-karte:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(44,35,20,.12);border-color:#D4BC85}
.mat-verf .mat-qr-karte .qr-wrap{padding:7px;border:1px dashed #C9A85E;border-radius:14px;background:#fff}
.mat-verf .mat-qr-karte>div>b{font-weight:600;font-size:var(--fs-lg);letter-spacing:.005em}
.mat-verf .mat-qr-karte .fns:first-of-type{font-family:var(--jf-mono);color:#8F6E2C;font-weight:700;letter-spacing:.04em}
[data-theme=dark] .mat-verf .mat-qr-karte{background:#171D26;border-color:#4A3A1E}
[data-theme=dark] .mat-verf .mat-qr-karte .qr-wrap{background:#fff;border-color:#8E7135}
/* ---- Cartes de suivi (Rückgaben/Vorschläge/Bericht) : relief + titres serif ---- */
/* 06.09 (02 h 50) — WILFRID : « a Material › Verlauf il faut arranger les ecritures, et storniert ne se voit pas bien ».
   Le journal des mouvements (.mv-journal) : une ligne annulee se lit comme annulee — bande rouge, article barre,
   texte en retrait — et son jeton vit dans la colonne AKTION, la ou l oeil lit le geste ; la colonne Dokumentation
   s ordonne en trois lignes (etat et notiz / auteur / jetons) au lieu d une seule ligne qui court. */
.mv-journal tr.storniert td{color:var(--tx-muted)}
.mv-journal tr.storniert td.b{text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:${C.red}}
.mv-journal tr.storniert td:first-child{box-shadow:inset 4px 0 0 ${C.red}}
.mv-journal tr.fehlgeschlagen td:first-child{box-shadow:inset 4px 0 0 ${C.amber}}
.mv-journal .mv-storno{margin-left:6px;font-size:var(--fs-xs);padding:3px 9px;background:${C.red};color:#fff;vertical-align:middle;white-space:nowrap}
.mv-journal .mv-fehl{margin-left:6px;font-size:var(--fs-xs);padding:3px 9px;vertical-align:middle;white-space:nowrap}
.mv-journal .mv-doku{display:flex;flex-direction:column;gap:3px;min-width:0}
.mv-journal .mv-doku-meta{color:var(--tx-muted);font-size:var(--fs-xs)}
.mv-journal .mv-doku-chips{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.mv-journal .mv-doku-chips:empty{display:none}
.mv-journal .mv-doku-chips .wchip{margin-left:0!important}
[data-theme=dark] .mv-journal tr.storniert td{color:#9AA6B4}
[data-theme=dark] .mv-journal .mv-doku-meta{color:#9AA6B4}
.mat-verf .kf-liste .kf-item{border-radius:15px;box-shadow:0 4px 14px rgba(26,39,56,.06);
  transition:transform .15s,box-shadow .18s}
.mat-verf .kf-liste .kf-item:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(26,39,56,.10)}
.mat-verf .kf-item-t{font-weight:600;letter-spacing:.005em}
/* ---- Prüfung : photo présentée comme une pièce d'archive ---- */
.mat-verf .mat-pruef-grid article{border-radius:17px;box-shadow:0 8px 22px rgba(44,35,20,.08)}
.mat-verf .mat-pruef-grid .mat-foto-btn{padding:6px;border:1px dashed #C9A85E;border-radius:15px;background:#fff}
.mat-verf .mat-pruef-grid .mat-pruef-foto{border:none;border-radius:11px}
.mat-verf .mat-pruef-grid .btn-mini{min-height:40px;border-radius:12px;font-weight:900;letter-spacing:.02em}
[data-theme=dark] .mat-verf .mat-pruef-grid .mat-foto-btn{background:#10151D;border-color:#8E7135}
/* ---- Planungs-Assistent : bouton 1-Klick « einplanen » (or premium) ---- */
.assist-plus{background:linear-gradient(135deg,#C9A85E,#B08D3F);color:#1B2233;border-radius:999px;
  padding:5px 12px;box-shadow:0 2px 6px rgba(176,141,63,.35);transition:transform .12s,box-shadow .12s}
.assist-plus:hover{transform:translateY(-1px);box-shadow:0 4px 10px rgba(176,141,63,.5)}
[data-theme=dark] .assist-plus{color:#0E1420}
/* ---- Journal : table éditoriale ---- */
.mat-verf .tbl th{font-size:var(--fs-xxs);letter-spacing:.10em;text-transform:uppercase;color:#8F6E2C;
  border-bottom:2px solid #E7D5B2;padding-bottom:8px}
.mat-verf .tbl tbody tr:nth-child(even){background:rgba(212,188,133,.06)}
.mat-verf .tbl tbody tr{transition:background .12s}
.mat-verf .tbl tbody tr:hover{background:rgba(212,188,133,.14)}
[data-theme=dark] .mat-verf .tbl th{color:#D4BC85;border-bottom-color:#4A3A1E}
/* ---- Réglages QR par catégorie : plaque dorée ---- */
.mat-verf .mat-qr-settings{border-radius:16px;box-shadow:0 6px 18px rgba(44,35,20,.07)}
.mat-verf .mat-qr-settings>b{font-weight:600;color:#8F6E2C}
.mat-verf .mat-qr-switch{border-radius:999px;padding:7px 13px;font-weight:800;transition:all .15s;cursor:pointer}
.mat-verf .mat-qr-switch.on{background:linear-gradient(135deg,#B0893C,#D2B66E);border-color:#B0893C;color:#171207;
  box-shadow:0 4px 12px rgba(176,137,60,.25)}
.mat-verf .mat-qr-switch input{accent-color:#8F6E2C}
/* ---- Résultats de recherche (Dispo + MA) : rangées joaillerie ---- */
.modal [role=listbox] [role=option]{border:1px solid ${C.line};border-radius:14px;background:#fff;
  padding:10px 12px;box-shadow:0 2px 8px rgba(26,39,56,.05);transition:border-color .14s,box-shadow .16s,transform .13s}
.modal [role=listbox] [role=option]:hover{transform:translateY(-1px)}
.modal [role=listbox] [role=option][aria-selected="true"]{border-color:#B0893C;
  background:linear-gradient(180deg,#FFFDF8,#FFF7E8);box-shadow:0 8px 20px rgba(176,137,60,.18)}
.modal [role=listbox] [role=option]>span:first-child{display:flex;align-items:center;justify-content:center;
  width:38px;height:38px;border-radius:12px;background:#F2E7CC;flex:0 0 auto}
.modal [role=listbox] [role=option] b{font-weight:600;font-size:var(--fs-md)}
[data-theme=dark] .modal [role=listbox] [role=option]{background:#1B222D;border-color:#28323F}
[data-theme=dark] .modal [role=listbox] [role=option][aria-selected="true"]{background:linear-gradient(180deg,#241E10,#1B222D);border-color:#8E7135}
[data-theme=dark] .modal [role=listbox] [role=option]>span:first-child{background:#2E2412}
/* ---- Aperçu fichiers : en-tête éditorial ---- */
.datei-vorschau-h b{font-weight:600;font-size:var(--fs-lg);letter-spacing:.005em}
.datei-vorschau-h{border-bottom:none;box-shadow:inset 0 -2px 0 #D4BC85}
/* ---- Chat : fil et cartes au niveau du reste ---- */
.chat-schicht-karte:hover{border-color:#D4BC85;box-shadow:0 10px 24px rgba(26,39,56,.10);transform:translateY(-1px)}
.chat-schicht-karte{transition:box-shadow .16s,border-color .15s,transform .14s}
.csk-bst{font-weight:600;font-size:var(--fs-lg)}
.chat-anhang img{box-shadow:0 6px 18px rgba(26,39,56,.14)}
.chat-send-row .btn-ghost.sm{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:var(--fs-xl);padding:0}
.sendbtn{box-shadow:0 6px 16px rgba(176,137,60,.28)}
/* ---- Bandeau « Material draußen (QR) » du Kasten ---- */
.k2-strip .wchip{box-shadow:0 1px 3px rgba(26,39,56,.08)}

/* ---------- Chat : pièces jointes ---------- */
.chat-anhang{display:block;border:none;background:none;padding:0;margin:0 0 6px;cursor:zoom-in;max-width:100%}
.chat-anhang img{display:block;max-width:min(240px,100%);max-height:180px;border-radius:12px;border:1px solid rgba(0,0,0,.08);object-fit:cover}
.bub.me .chat-anhang img{border-color:rgba(26,39,56,.18)}
.chat-anhang-chip{display:flex;align-items:center;gap:6px;margin:6px 2px 0;padding:6px 10px;border:1px dashed ${C.line};border-radius:10px;font-size:var(--fs-sm);color:var(--tx-body);max-width:100%}
.chat-anhang-chip .linkbtn{font-size:var(--fs-xl);line-height:1}
[data-theme=dark] .chat-anhang-chip{border-color:#3A4656;color:#C7D0DB}
.mat-pruef-label{padding:8px 10px;border-radius:10px;background:#FFF3D6;color:#7A4B00;font-size:var(--fs-xs);font-weight:850}
.mat-pruef-details,.ma-mat-handover-info{display:grid;gap:5px;padding:10px 11px;border:1px solid ${C.line};border-radius:11px;background:${C.lineSoft};font-size:var(--fs-xs);overflow-wrap:break-word}
.ma-mat-handover-info>b{color:${C.ink}}.ma-mat-depot-photo{display:grid;gap:5px;color:${C.blue};font-size:var(--fs-xs);font-weight:800;text-decoration:none}.ma-mat-depot-photo .mat-pruef-foto{height:180px}
.antrag-upload-pruefung{display:grid;gap:7px;margin:8px 0;padding:9px 10px;border:1px solid ${C.line};border-radius:11px;background:${C.lineSoft}}.antrag-upload-pruefung .mat-pruef-foto{max-width:420px}
/* §7 — la timeline d'un Antrag : où en est la demande, sans appeler personne. */
.antrag-timeline{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:8px 0 2px}
.antrag-tl-schritt{position:relative;font-size:var(--fs-3xs);font-weight:800;letter-spacing:.3px;
  text-transform:uppercase;padding:3px 9px;border-radius:999px;border:1px solid ${C.line};color:${C.slate2}}
.antrag-tl-schritt+.antrag-tl-schritt::before{content:"›";position:absolute;left:-7px;color:${C.slate2};font-weight:700}
.antrag-tl-schritt.tl-erledigt{background:${C.greenSoft};border-color:${C.green}44;color:${C.green}}
.antrag-tl-schritt.tl-aktuell{background:${C.shell};border-color:${C.shell};color:#fff}
.antrag-tl-schritt.tl-entfaellt{opacity:.42;text-decoration:line-through}
.mat-print-toolbar .inp{width:auto;min-width:150px}.mat-print-toolbar .search{flex:1 1 220px}
@media(max-width:600px){.mat-pruef-grid{grid-template-columns:1fr}.mat-pruef-foto{height:210px}.mat-print-toolbar>*{flex:1 1 100%;width:100%!important}}

/* Mitarbeiter-Navigation: barre inférieure fixe sur téléphone ET sur PC. */
.tabbar button{min-width:0;min-height:52px}.tabbar button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(min-width:900px){
  .maapp{padding-bottom:0}
  .tabbar{position:fixed;top:auto;bottom:0;left:0;right:0;transform:none;width:100%;max-width:none;margin:0;z-index:30;padding:8px 24px calc(8px + env(safe-area-inset-bottom));border:0;border-top:1px solid rgba(19,26,38,.10);border-radius:0;background:#FFF;box-shadow:0 -8px 28px rgba(15,28,45,.09)}
  .tabbar button{flex-direction:row;justify-content:center;gap:8px;min-height:46px;padding:9px 14px;border-radius:12px;font-size:var(--fs-xs);color:#667386;letter-spacing:.01em;transition:background .18s,color .18s,box-shadow .18s}
  .tabbar button svg{opacity:.78}.tabbar button:hover{color:#17263A;background:#F5F7FA}
  .tabbar button.on{color:#775A20;background:linear-gradient(180deg,#FBF5E7,#F2E5C6);box-shadow:inset 0 0 0 1px rgba(194,154,75,.22);transform:none}
  .tabbar button.on svg{opacity:1}.tabbar button.on:after{display:none}
  .macontent{padding-bottom:112px}
  [data-theme=dark] .tabbar{background:#10151D;border-top-color:#232C39;box-shadow:0 -8px 28px rgba(0,0,0,.35)}
  [data-theme=dark] .tabbar button:hover{color:#EAF0F6;background:rgba(255,255,255,.06)}
  [data-theme=dark] .tabbar button.on{color:#E4C98D;background:linear-gradient(180deg,rgba(194,154,75,.16),rgba(194,154,75,.06))}
  .tabbar button{position:relative}
  .tab-badge{top:4px;right:6px}
}

/* Material: alertes et réglages raffinés. */
/* 05.09 : ce bloc portait SIX rouges etrangers a la maison (#F0C9C4, #FFF9F7,
   #FFF1EE, #B42318, #7A271A, #8B5A52, #7A514A) et deux ombres teintees en
   rouge — la seule alerte de l app qui ne parlait pas la langue des autres.
   Rouges de la palette, ombre du socle ; la version sombre suit dessous. */
.mat-engpass{margin:0 0 14px;padding:15px;border:1px solid ${C.line};border-radius:16px;background:${C.redSoft};box-shadow:var(--sh-2)}
.mat-engpass-h{display:flex;align-items:flex-start;gap:11px;margin-bottom:10px}.mat-engpass-ic{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:${C.red};color:#fff;box-shadow:var(--sh-2)}
.mat-engpass-h b{display:block;color:${C.red}}.mat-engpass-h small{display:block;margin-top:2px;color:var(--tx-muted)}.mat-engpass-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}
.mat-engpass-card{padding:10px 11px;border:1px solid ${C.line};border-radius:12px;background:${C.card}}.mat-engpass-card b{display:block}.mat-engpass-card span{font-size:var(--fs-xs);color:var(--tx-muted)}
.mat-qr-settings{margin:10px 0 14px;padding:13px;border:1px solid rgba(194,154,75,.25);border-radius:15px;background:linear-gradient(145deg,#FFFCF5,#F8F3E8)}.mat-qr-switches{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}.mat-qr-switch{display:inline-flex;align-items:center;gap:7px;padding:8px 10px;border:1px solid rgba(19,26,38,.10);border-radius:999px;background:#fff;font-size:var(--fs-xs);font-weight:750;cursor:pointer}.mat-qr-switch.on{border-color:#C29A4B;background:#F4E8CB;color:#6E5421}
.mat-audit-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.mat-admin-danger{padding:11px;border:1px solid #F0C9C4;border-radius:13px;background:#FFF8F7}
@media(max-width:600px){.mat-engpass-grid{grid-template-columns:1fr}.mat-qr-switch{flex:1 1 145px}.tabbar{bottom:0}}

/* Vorschlag : aucun cadre ni action ne peut sortir de l'ecran, sur desktop ou mobile. */
.mat-vorschlag-card{width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow:hidden}
/* 06.09 (03 h 05) — WILFRID : « a Vorschlag il faut retravailler les textes ». Les faits en grille, la phrase dessous. */
.mat-vorschlag-card .mv-fakten{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px 14px;margin:2px 0 0}
.mat-vorschlag-card .mv-fakt{min-width:0}
.mat-vorschlag-card .mv-fakt dt{font-size:var(--fs-xxs);color:var(--tx-muted);text-transform:uppercase}
.mat-vorschlag-card .mv-fakt dd{margin:0;font-size:var(--fs-md);font-weight:700;color:${C.ink};overflow-wrap:break-word;font-variant-numeric:tabular-nums}
.mat-vorschlag-card .mv-detail{font-size:var(--fs-sm);color:var(--tx-body);margin-top:2px;font-style:normal}
[data-theme=dark] .mat-vorschlag-card .mv-fakt dd{color:#E4EAF2}
[data-theme=dark] .mat-vorschlag-card .mv-fakt dt{color:#9AA6B4}
.mat-vorschlag-card>*{min-width:0;max-width:100%}.mat-vorschlag-card .kf-item-g{overflow-wrap:break-word}
.mat-vorschlag-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0;max-width:100%}
.mat-vorschlag-actions>*{max-width:100%}.mat-vorschlag-reject{display:grid;grid-template-columns:minmax(180px,1fr) auto auto;gap:7px;align-items:center;flex:1 1 520px;min-width:0;max-width:100%}
.mat-vorschlag-reject .inp{width:100%;min-width:0;box-sizing:border-box}
@media(max-width:720px){
  .mat-vorschlag-card{padding:12px 10px}.mat-vorschlag-actions{flex-direction:column;align-items:stretch}
  .mat-vorschlag-actions>button,.mat-vorschlag-actions>.bst-ok,.mat-vorschlag-actions>.bst-nein{width:100%;min-height:46px;white-space:normal}
  .mat-vorschlag-reject{display:flex;flex-direction:column;align-items:stretch;flex-basis:auto;width:100%}
  .mat-vorschlag-reject>*{width:100%!important;min-height:44px}
  .modal-bg{overflow:hidden}.modal-bg>.modal{max-width:100vw;max-height:100dvh;overflow-x:hidden;overscroll-behavior:contain}
  .modal-b,.fp-form{min-width:0}.fp-form>*{min-width:0;max-width:100%}.fp-form .inp{width:100%;box-sizing:border-box}
}

/* ===================================================================
   V22 · NAVIGATION — barres rangées + mobile vérifié (audit 23.07).
   En fin de feuille : gagne la cascade à spécificité égale.
   =================================================================== */
/* -- Dispo mobile : la mainbar tient sur UNE ligne — les outils déjà
      offerts par le pied du tiroir ☰ (thème, langue, mot de passe)
      disparaissent, le titre garde la place (ellipsis). -- */
@media(max-width:640px){
  .m-dup{display:none!important}
  .mainbar{padding:10px 13px;row-gap:6px}
  .mainbar-tools{gap:6px}
  /* ligne 1 : ☰ + titre + outils ; ligne 2 : sélecteur de semaine plein large */
  .wp{order:5;flex:1 1 100%;min-width:0;max-width:100%}
  .wp select{flex:1 1 auto;min-width:0;max-width:none}
}
/* -- MA mobile : priorité au NOM (identité) — sous 430px le logo image
      et le sélecteur de langue cèdent la place (langue reste changeable
      dans l'onglet Profil), les 4 boutons 40px + le nom complet tiennent. -- */
@media(max-width:430px){
  .mahead-l .logo-chip{display:none}
  .mahead-l{gap:0}
  .mahead-r .ma-lang{display:none}
  .mahead-r{gap:5px}
}
/* -- Scan QR sur téléphone : l'action (Ausgabe/Mitnahme) doit être DIRECTEMENT
      visible — le gros bloc QR (qu'on vient de scanner) cède la place à une
      ligne compacte, et le sheet s'ancre en HAUT de l'écran. -- */
.mat-sheet-kompakt{display:none}
@media(max-width:640px){
  .mat-sheet-kopf{display:none!important}
  .mat-sheet-kompakt{display:block;margin:2px 0 6px}
  .ma-mat-sheet,.mat-aktion-sheet{align-self:flex-start;margin-top:6px;width:100%;max-width:none}
}
/* -- Tabbar MA : NETTE, pas floue (Wortlaut 23.07 : « la barre de menu est
      trop floue en bas ») — fond OPAQUE, plus aucun backdrop-blur, ombre
      discrète. Pleine largeur classique (pas de barre flottante). -- */
.tabbar{background:#FFFFFF;backdrop-filter:none;-webkit-backdrop-filter:none;
  border-top:1px solid rgba(19,26,38,.12);box-shadow:0 -6px 22px rgba(15,28,45,.10)}
[data-theme=dark] .tabbar{background:#10151D;border-top-color:#232C39;box-shadow:0 -6px 22px rgba(0,0,0,.4)}

/* -- Pied du tiroir : encore un cran plus fin -- */
@media(max-width:1020px){
  .side-foot .ui-tgl .ui-ic,.side-foot .ui-tgl .fs-grp{min-height:38px}
  .side-foot .ui-tgl button{font-size:var(--fs-lg)}
  .side-foot .lang-sel{min-height:38px}
  .side-foot .side-out{min-height:42px;font-size:var(--fs-md)}
}

/* -- SIDEBAR DISPO (desktop) : pied COMPACT (Wortlaut 23.07 « trop touffu
      en bas ») — 5 blocs empilés → grille 2 colonnes sur 2 lignes :
      [🌙🔡🔑 | langue] puis [Profil wechseln | Abmelden]. -- */
@media(min-width:1021px){
  .side-foot{display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:10px 4px 0;align-items:stretch}
  /* 12.09.2026 — LE PIED PORTE DEUX SÉLECTEURS DEPUIS LE n°439 (la police se
     choisit). La grille n'en attendait qu'un : la rangée des boutons se
     retrouvait écrasée sur une demi-largeur avec cinq pictogrammes, et les
     deux sélecteurs empilés dans l'autre moitié, coupés au milieu d'un mot.
     La rangée des boutons prend donc toute la largeur, et les deux sélecteurs
     partagent la rangée suivante. */
  .side-foot .ui-tgl{grid-column:1/-1;margin:0;gap:5px}
  .side-foot .ui-tgl .ui-ic{width:40px}
  .side-foot .lang-sel{grid-column:1/-1;width:100%;height:100%;min-height:34px}
  .side-foot .mode-pill{grid-column:1/-1;padding:3px 8px;font-size:var(--fs-3xs);opacity:.85}
  .side-foot .side-wechsel{grid-column:1/2;justify-content:center;padding:9px 6px;font-size:var(--fs-sm);gap:6px}
  .side-foot .side-out:not(.side-wechsel){grid-column:1/-1;justify-content:center}
  .side-foot:has(.side-wechsel) .side-out:not(.side-wechsel){grid-column:2/3;padding:9px 6px;font-size:var(--fs-sm);gap:6px}
}

/* -- n°117 : la classe .offline-banner vivait ici. Son composant promettait
      que rien ne serait enregistré hors ligne, pendant que .off-leiste
      promettait le contraire — et c'est .off-leiste qui dit vrai. La classe
      part avec lui : laissée seule, elle aurait fini par être réutilisée par
      un futur écran, qui aurait hérité de la promesse fausse sans le savoir.
      (Ce fichier est un template literal : pas de backtick dans un
      commentaire — le mien a fermé la chaîne et cassé cinq bancs.) -- */

/* 12.09.2026 — LE CHOIX DE LA POLICE SE VOIT.
   Wilfrid, deux fois : « on ne peut plus choisir les fontes de police ? »,
   puis « rends le choix des fontes plus visible ». Il etait la, au meme
   endroit, mais depuis que celui de la langue a quitte le pied il restait seul
   et gris, affichant « Standard » — un mot qui ne dit ni police, ni langue, ni
   theme. Un cartouche « Aa » a d'abord ete pose a sa gauche ; refuse
   (« enleve le Aa »). Il se distingue donc par son liseré doré, et il porte
   la fonte qu'il propose : App.jsx ecrit le selecteur DANS la police choisie
   et chaque option dans la sienne. Aucune ligne de plus au pied. */
.schrift-sel{border-color:rgba(194,154,75,.38)!important;color:#E7DCC2!important;
  background:linear-gradient(180deg,rgba(26,39,64,.92),rgba(17,27,46,.92))!important}
.schrift-sel:hover,.schrift-sel:focus{border-color:rgba(194,154,75,.66)!important;
  color:#F2E3BE!important;
  background:linear-gradient(180deg,rgba(31,46,74,.96),rgba(21,33,54,.96))!important}
/* 12.09.2026, ordre de Wilfrid : « la selection doit etre dans le meme theme
   que la nav, bleu nuit or ». La liste deroulante est rendue par le systeme,
   pas par la page : sans ces deux regles Windows la peint en blanc, et le
   choix d'une police ouvrait un rectangle blanc au milieu d'une barre bleu
   nuit. Les teintes sont celles du degrade de la barre (#1A2740 / #111B2E),
   la ligne choisie prend l'or de la maison. */
.schrift-sel option{background:#152136;color:#E7DCC2}
.schrift-sel option:checked,.schrift-sel option:hover{
  background:linear-gradient(0deg,#C29A4B,#C29A4B);color:#111B2E}

/* -- Multi-profils : « Profil wechseln » dans le pied du tiroir (sans Abmelden) --
   12.09.2026 : redessine en carte doree pendant une heure, puis remis tel quel
   sur decision de Wilfrid (« remets comme c'etait, c'etait beau »). Ce qui le
   rendait introuvable n'etait pas sa forme : c'etait la QUATRIEME ligne du
   pied, la pastille « Lokal », partie depuis. -- */
.side-wechsel{border-color:rgba(194,154,75,.4)!important;color:#E4C98D!important}
.side-wechsel:hover{background:rgba(194,154,75,.12)!important}

/* -- Fuhrpark 23.07 : signature sur téléphone + clauses du protocole -- */
.signatur-wrap{border:1.5px dashed #C9A85E;border-radius:14px;background:#FFFDF8;padding:6px}
.signatur-pad{display:block;width:100%;border-radius:10px;background:#fff;cursor:crosshair}
.signatur-fuss{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 2px}
[data-theme=dark] .signatur-wrap{background:#171D26;border-color:#8E7135}
[data-theme=dark] .signatur-pad{background:#E9EDF2}
.fz-prot-check{display:flex;flex-direction:row!important;gap:9px;align-items:flex-start;padding:9px 11px;border:1px solid rgba(194,154,75,.35);border-radius:12px;background:#FBF7EC;cursor:pointer}
.fz-prot-check input{width:19px;height:19px;margin-top:1px;flex:0 0 auto}
[data-theme=dark] .fz-prot-check{background:#2A2416;border-color:#8E7135;color:#E4D9BE}

/* -- Tabbar MA : contraste AA des onglets inactifs en dark (10px bold
      sur #10151D — l'ancien #72767E rendait ~3.8:1). -- */
[data-theme=dark] .tabbar button{color:#8E99A8}
[data-theme=dark] .tabbar button.on{color:${C.primSoft}}
@media(min-width:900px){
  [data-theme=dark] .tabbar button{color:#7E8B9C}
  [data-theme=dark] .tabbar button.on{color:#E4C98D}
}


/* -- Wortlaut 24.07 : « la barre navigateur chez les mitarbeiter doit etre
   mieux designer (vue computer) ». Le défaut : les boutons portaient flex:1
   et s'étiraient sur TOUTE la largeur — sur un écran 24" chaque onglet faisait
   300 px de large, très loin les uns des autres et visuellement vide.
   Correctif : le groupe est CENTRÉ et de largeur naturelle, la barre reste
   ancrée en bas sur toute la largeur (pas de barre flottante — décision du
   23.07 pour les Mitarbeiter). Cible tactile et lisibilité conservées. -- */
@media(min-width:900px){
  .tabbar{justify-content:center;gap:4px;padding:9px 24px calc(9px + env(safe-area-inset-bottom));
    border-top:1px solid rgba(19,26,38,.09);box-shadow:0 -10px 34px rgba(15,28,45,.10)}
  .tabbar button{flex:0 0 auto;min-width:112px;justify-content:center;gap:9px;
    min-height:44px;padding:10px 18px;border-radius:11px;font-size:var(--fs-sm);font-weight:750;
    letter-spacing:.005em}
  .tabbar button svg{width:19px;height:19px;opacity:.72}
  .tabbar button:hover{background:#F2F5F9;color:#17263A}
  .tabbar button:hover svg{opacity:.95}
  /* Onglet actif : pastille sobre + trait supérieur, sans déplacement du texte
     (le décalage vertical faisait « sauter » la barre au changement d'onglet). */
  .tabbar button.on{color:#6E5219;background:linear-gradient(180deg,#FCF7EB,#F4E8CD);
    box-shadow:inset 0 0 0 1px rgba(194,154,75,.28);position:relative}
  .tabbar button.on::before{content:"";position:absolute;top:-9px;left:18px;right:18px;height:2px;
    border-radius:0 0 2px 2px;background:${C.prim}}
  .tabbar button.on svg{opacity:1}
  [data-theme=dark] .tabbar button:hover{background:#1A212C;color:#E7EDF5}
  [data-theme=dark] .tabbar button.on{color:#E8D5A8;background:linear-gradient(180deg,#232A36,#1B222D);
    box-shadow:inset 0 0 0 1px rgba(194,154,75,.30)}
}
/* Très grands écrans : on borne la zone cliquable pour qu'elle reste groupée. */
@media(min-width:1400px){
  .tabbar button{min-width:124px;padding:10px 22px}
}

/* ===================================================================
   n°93 · FINITION GLOBALE — « tous les menus ultra beaux, très chics
   et surtout mobile responsive ». En toute fin de feuille, sur les
   PRIMITIVES partagées : chaque écran en profite d'un seul coup.
   =================================================================== */
/* -- .btn vaut PARTOUT. Avant : stylé seulement sous .stk — dans la
      Verwaltung il s'affichait en bouton de navigateur BRUT. Même robe
      que .stk .btn (qui garde la main là où il s'applique). -- */
.btn{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1.5px solid ${C.line};color:${C.ink};padding:9px 13px;border-radius:11px;font-weight:800;font-size:var(--fs-sm);cursor:pointer;transition:border-color .13s,transform .13s,background .13s}
.btn:hover{border-color:${C.slate2};transform:translateY(-1px)}
.btn:disabled{opacity:.45;transform:none;cursor:default}
[data-theme=dark] .btn{background:#151B24;border-color:#28323F;color:#E6ECF3}

/* -- Tableaux : zébrage discret + la ligne s'éclaire sous le curseur —
      la lecture d'une longue liste devient traçable à l'œil. -- */
.tbl tbody tr:nth-child(even) td{background:rgba(26,39,56,.024)}
.tbl tbody tr:hover td{background:rgba(176,137,60,.07)}
[data-theme=dark] .tbl tbody tr:nth-child(even) td{background:rgba(255,255,255,.024)}
[data-theme=dark] .tbl tbody tr:hover td{background:rgba(212,188,133,.08)}

/* -- Clavier : un anneau de focus net et doré, jamais l'outline brute. -- */
.btn:focus-visible,.btn-ghost:focus-visible,.btn-dark:focus-visible,.btn-prim:focus-visible,
.linkbtn:focus-visible,.iconbtn:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}

/* -- Téléphone : iOS ZOOME tout champ sous 16px au focus — on l'en
      empêche ; et chaque bouton offre une cible tactile de 44px. -- */
@media(max-width:640px){
  .inp{font-size:var(--fs-xl)}
  .btn,.btn-ghost,.btn-dark,.stk .btn{min-height:44px}
  .linkbtn{min-height:32px;padding:4px 2px}
  .sec-b{padding:13px 12px}
}

/* ===================================================================
   n°93 (2e vague) · LES ÉCRANS DES DERNIERS JOURS — Abwesenheiten,
   saisie ☎, panneau Absenzen & Lohn, Steuerklasse, bannière n°105.
   Chic, sombre ET mobile — chaque écran neuf naît fini.
   =================================================================== */
/* -- ABWESENHEITEN (n°103) : pilules de statut — teintes de la maison. -- */
.abw-pille{display:inline-block;font-weight:800;font-size:var(--fs-xs);padding:3px 10px;border-radius:999px;letter-spacing:.3px}
.abw-pille.aktiv{background:${C.redSoft};color:${C.red}}
.abw-pille.kommend{background:${C.amberSoft};color:${C.amber}}
.abw-pille.vorbei{background:${C.lineSoft};color:var(--tx-muted)}
[data-theme=dark] .abw-pille.aktiv{background:rgba(162,51,47,.22);color:#F0A9A5}
[data-theme=dark] .abw-pille.kommend{background:rgba(176,106,34,.2);color:#EFC08A}
[data-theme=dark] .abw-pille.vorbei{background:#1B222D;color:#93A0AF}
/* -- le bandeau « Heute abwesend » : chips nominatives qui se replient. -- */
.abw-heute{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center;font-size:var(--fs-md)}
.abw-chip{display:inline-flex;align-items:center;gap:5px;background:${C.redSoft};color:${C.red};
  font-weight:800;font-size:var(--fs-sm);padding:5px 11px;border-radius:999px;border:1px solid rgba(162,51,47,.18)}
.abw-alle-da{background:${C.greenSoft};color:${C.green};font-weight:800;font-size:var(--fs-sm);padding:5px 11px;border-radius:999px}
[data-theme=dark] .abw-chip{background:rgba(162,51,47,.18);color:#F0A9A5;border-color:rgba(162,51,47,.35)}
[data-theme=dark] .abw-alle-da{background:rgba(62,122,76,.2);color:#9ED0AA}
.abw-quelle{font-size:var(--fs-sm);color:var(--tx-muted)}
/* -- L'interrupteur du header. Il etait ecrit BLANC SUR NAVY — et le
   commentaire le disait. Le jour ou les en-tetes de section sont passes du
   bloc navy au blanc editorial, .sec-t et .sec-n ont ete recolores, celui-ci
   non : blanc sur blanc, invisible, sans la moindre erreur nulle part.
   Il suit maintenant la couleur du titre a cote duquel il vit. -- */
.abw-tgl{display:inline-flex;align-items:center;gap:7px;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:700;
  padding:6px 14px;cursor:pointer;white-space:nowrap}
[data-theme=dark] .abw-tgl{color:#B8C2CF}
.abw-tgl input{width:16px;height:16px;accent-color:${C.prim}}

/* -- SAISIE ☎ (n°103) : une grille de champs étiquetés — pas un serpent. -- */
.tel-form{display:grid;grid-template-columns:repeat(4,minmax(150px,1fr));gap:10px 12px;align-items:end}
.tel-form label{display:flex;flex-direction:column;gap:5px;font-size:var(--fs-xs);font-weight:800;
  color:var(--tx-muted);text-transform:uppercase;letter-spacing:.4px}
.tel-form .inp{width:100%;box-sizing:border-box}
.tel-form .tel-notiz{grid-column:1/-1}
.tel-form .tel-akt{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
[data-theme=dark] .tel-form label{color:#93A0AF}

/* -- PANNEAU ABSENZEN & LOHN (n°104) : cases cochables au doigt. -- */
.absenz-tbl input[type=checkbox]{width:19px;height:19px;accent-color:${C.prim};cursor:pointer}
.absenz-tbl td.c,.absenz-tbl th.c{min-width:52px}

/* -- STEUERKLASSE (n°102) : libellés légaux longs — la colonne reste sage,
      le menu déroulant montre tout. -- */
.inp.cell.stkl{max-width:150px;text-overflow:ellipsis}

/* -- BANNIÈRE n°105 : deux actions — elles se groupent, jamais ne débordent. -- */
.import-banner .btn-ghost{white-space:nowrap}

/* -- n°107 : la rangée RECHNUNGSNUMMERN du Kasten (Projekt-Nr · Share-ID ·
      SAP-Nr) — discrète sous la ligne Kunde/A-Nr., s'empile en téléphone. -- */
.k2-rech{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:4px 0 2px;padding-left:2px}
.k2-rech .k2-in{flex:1 1 140px;min-width:0;max-width:220px}
.k2-rech-t{font-size:var(--fs-md);opacity:.75;cursor:help}
@media(max-width:640px){.k2-rech .k2-in{max-width:none;flex:1 1 45%}}

/* -- .fgrid : LA grille de formulaire de la maison (n°93, 2e vague) —
      champs étiquetés, jamais une soupe de placeholders. .f2 = double
      largeur, .fakt = rangée d'actions alignée à droite. Réutilisable
      par TOUS les modules. -- */
.fgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px 12px;align-items:end}
.fgrid label{display:flex;flex-direction:column;gap:5px;font-size:var(--fs-xs);font-weight:800;
  color:var(--tx-muted);text-transform:uppercase;letter-spacing:.4px;min-width:0}
.fgrid .inp{width:100%;box-sizing:border-box}
.fgrid .f2{grid-column:span 2}
.fgrid .fakt{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
[data-theme=dark] .fgrid label{color:#93A0AF}

/* -- UNTERKUNFT (Bloc 24) : cartes de logement — faits en puces. -- */
.uk-karte{background:#fff;border:1px solid ${C.line};border-left:3px solid ${C.prim};
  border-radius:14px;padding:13px 15px;margin-top:12px;
  box-shadow:0 1px 2px rgba(15,23,42,.04),0 8px 22px -18px rgba(15,23,42,.22)}
.uk-kopf{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px}
.uk-name{font-size:var(--fs-lg);letter-spacing:.2px;color:${C.ink}}
/* PROPRIETAIRE : unterkunft. La bande de faits est nee ici ; statistik et
   fuhrpark s en servent — ils n en changent pas la definition. */
.uk-fakten{display:flex;flex-wrap:wrap;gap:5px 8px;margin-top:7px}
.uk-fakten>span{font-size:var(--fs-sm);color:var(--tx-body);background:${C.paper};border:1px solid ${C.lineSoft};
  border-radius:999px;padding:3px 10px;max-width:100%;overflow-wrap:break-word}
.uk-zahlungen{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}
.uk-akt{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
[data-theme=dark] .uk-karte{background:#151B24;border-color:#2A3442;border-left-color:${C.prim}}
[data-theme=dark] .uk-name{color:#E7EDF5}
[data-theme=dark] .uk-fakten>span{background:#1B222D;border-color:#303C4C;color:#B6C0CC}

/* -- LOHN-KLÄRUNG (Bloc 13) : le dialogue vit AU cas — trois voix. -- */
.klr-zeit{font-size:var(--fs-xs);font-weight:700;color:${C.slate2};font-variant-numeric:tabular-nums}
.klr-dialog{margin-top:7px;font-size:var(--fs-md);line-height:1.5;padding:8px 12px;border-radius:10px;overflow-wrap:break-word}
.klr-dialog i{color:var(--tx-muted);font-size:var(--fs-xs)}
.klr-dialog.frage{background:${C.amberSoft};border-left:3px solid ${C.amber}}
.klr-dialog.antwort{background:${C.skyPale};border-left:3px solid ${C.blue}}
.klr-dialog.fertig{background:${C.greenSoft};border-left:3px solid ${C.green}}
[data-theme=dark] .klr-dialog.frage{background:rgba(176,106,34,.14)}
[data-theme=dark] .klr-dialog.antwort{background:rgba(60,101,152,.16)}
[data-theme=dark] .klr-dialog.fertig{background:rgba(62,122,76,.16)}

/* -- PROJEKTE & NACHTRÄGE (n°108) : cartes cliquables, barre de budget
      à trois humeurs, onglets KW/Monat/Jahr, lignes Baustellen dépliées. -- */
.pj-karte{cursor:pointer;transition:transform .15s,box-shadow .15s}
.pj-karte:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(13,18,28,.10)}
.pj-balken{position:relative;height:22px;border-radius:999px;background:${C.lineSoft};overflow:hidden;margin-top:8px;min-width:180px}
.pj-fuell{position:absolute;top:0;bottom:0;left:0;border-radius:999px;transition:width .3s}
.pj-fuell.ok{background:linear-gradient(90deg,${C.greenSoft},${C.green})}
.pj-fuell.warnung{background:linear-gradient(90deg,${C.amberSoft},${C.amber})}
.pj-fuell.ueber{background:linear-gradient(90deg,${C.redSoft},${C.red})}
.pj-balken-t{position:relative;z-index:1;font-size:var(--fs-xs);font-weight:800;line-height:22px;padding:0 10px;color:${C.ink};display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} /* F6 */
[data-theme=dark] .pj-balken{background:#1B222D}
[data-theme=dark] .pj-balken-t{color:#E7EDF5}
.pj-tabs{display:flex;gap:4px;padding:0 10px}
/* Meme oubli que .abw-tgl : ces onglets vivent dans un en-tete de section
   devenu blanc. Le navigateur ne pouvait pas le montrer — la section ne
   s affiche qu avec un projet, et la demo n en a aucun. */
.pj-tabs button{background:transparent;border:1px solid ${C.line};color:var(--tx-muted);border-radius:8px;padding:5px 12px;font-weight:800;font-size:var(--fs-xs);cursor:pointer}
[data-theme=dark] .pj-tabs button{border-color:#2A3543;color:#B8C2CF}
.pj-tabs button.on{background:${C.prim};border-color:${C.prim};color:#221A08}
.pj-bst td{background:${C.paper};font-size:var(--fs-sm)}
[data-theme=dark] .pj-bst td{background:#10151D}
@media(max-width:640px){.pj-tabs{width:100%;justify-content:flex-end;padding:6px 10px}}

/* -- n°110 : LE GROS WARNUNG — LN/Tankbeleg inexistant, il CRIE (rouge,
      plein cadre, impossible à rater) tant que rien n'est bearbeitet. -- */
.warn-gross{background:linear-gradient(135deg,rgba(162,51,47,.14),rgba(162,51,47,.05));
  border:2px solid ${C.red};border-radius:14px;padding:12px 16px;margin:0 0 14px;
  color:${C.red};font-size:var(--fs-md);line-height:1.6;display:flex;flex-direction:column;gap:6px;
  box-shadow:0 4px 18px rgba(162,51,47,.15)}
.warn-gross b{letter-spacing:.4px}
.warn-gross-sub{display:block;font-size:var(--fs-sm);color:var(--tx-body);font-weight:600}
[data-theme=dark] .warn-gross{background:linear-gradient(135deg,rgba(162,51,47,.22),rgba(162,51,47,.08));color:#F0A9A5}
[data-theme=dark] .warn-gross-sub{color:#B6C0CC}
.mat-storno-warn{margin-top:12px}
.mat-storno-warn-kopf{overflow-wrap:break-word}
.mat-storno-row{display:grid;grid-template-columns:minmax(140px,1fr) max-content minmax(180px,1.35fr) max-content max-content;
  align-items:center;gap:8px 12px;padding:9px 0;border-top:1px solid rgba(162,51,47,.18)}
.mat-storno-name,.mat-storno-meta{min-width:0;overflow-wrap:break-word}
.mat-storno-menge{white-space:nowrap;text-align:right}
.mat-storno-row>.wchip{justify-self:start}
.mat-storno-row>.linkbtn{justify-self:end}
[data-theme=dark] .mat-storno-row{border-top-color:rgba(240,169,165,.2)}
@media(max-width:620px){
  .mat-storno-warn{padding:14px;gap:8px}
  .mat-storno-row{grid-template-columns:minmax(0,1fr) max-content;gap:6px 10px;padding:12px 0;align-items:start}
  .mat-storno-name{grid-column:1}.mat-storno-menge{grid-column:2}
  .mat-storno-meta{grid-column:1/-1;line-height:1.45}
  .mat-storno-row>.wchip{grid-column:1;align-self:center}
  .mat-storno-row>.linkbtn{grid-column:2;min-height:44px;white-space:normal;text-align:center}
}
@media(prefers-reduced-motion:no-preference){
  .warn-gross{animation:warnPuls 2.4s ease-in-out 3}
  @keyframes warnPuls{0%,100%{box-shadow:0 4px 18px rgba(162,51,47,.15)}50%{box-shadow:0 4px 26px rgba(162,51,47,.4)}}
}

/* -- MOBILE : tout ce qui précède s'empile proprement. -- */
@media(max-width:640px){
  .fgrid{grid-template-columns:1fr 1fr}
  .fgrid .f2{grid-column:1/-1}
  .fgrid .fakt button{flex:1 1 auto;min-height:44px}
  .uk-akt button{flex:1 1 45%;min-height:42px}
  .tel-form{grid-template-columns:1fr 1fr}
  .tel-form .tel-akt button{flex:1 1 auto;min-height:44px}
  .abw-tgl{padding:6px 12px 10px;width:100%;justify-content:flex-end}
  .abw-md{display:none}                    /* la colonne Quelle cède la place aux dates */
  .import-banner{flex-direction:column;align-items:stretch;text-align:center}
  .import-banner .btn-prim,.import-banner .btn-ghost{width:100%;justify-content:center}
  .inp.cell.stkl{max-width:120px}
}
@media(max-width:390px){
  .tel-form{grid-template-columns:1fr}
}

/* ============================================================
   LE TÉLÉPHONE DU CHANTIER — audit 08.08.2026.

   Mesuré sur un vrai gabarit mobile (375x812, tactile, UA Android) : la
   mise en page tient — aucun débordement horizontal sur onze écrans, y
   compris la grille 66x6 des documents. Ce qui ne tenait pas, c'est la
   LISIBILITÉ et le CONFORT DU POUCE, et précisément sur l'écran des
   ouvriers.

   ① L'ÉCHELLE. Les libellés de la barre d'onglets du Mitarbeiter —
   Plan · Stunden · Chat · Material · Anträge · Profil — étaient à 9 px.
   Sur cet écran, 23 blocs de texte sur 43 étaient à 11 px ou moins. On
   relève le BAS de l'échelle, là où le texte vit ; les titres ne bougent
   pas. Un seul endroit à corriger plutôt que trente classes.

   ② LE POUCE. Apple recommande 44 px, Material 48. On mesurait 32 px sur
   « ✕ Ablehnen » — refuser une vacation — et 36 px sur « 112 ». Ce sont
   deux gestes qu'on ne veut pas rater : avec des gants, en plein soleil,
   en mouvement. Le plancher vaut pour l'action, pas pour la décoration.
   ============================================================ */
@media(max-width:640px){
  :root{
    --fs-3xs:11px; --fs-xxs:11.5px; --fs-xs:12px; --fs-sm:13px; --fs-md:14px;
  }
  /* Confirmer / refuser une Schicht, signaler un problème, ouvrir une
     rubrique, appeler les secours : au moins 44 px de haut. */
  .bst-ok,.bst-nein,.bst-later,.bst-wbtn,
  .btn-problem,
  .mc-acc .acc,
  .notfall .btn-wa,
  .wp select{
    min-height:44px;
  }
  /* « Später einrichten » faisait 15 px de haut : un lien qu'on rate. */
  .fl-skip{min-height:44px;padding:12px 10px}

  /* ------------------------------------------------------------
     n°382 (28.08) — LE RESTE DE L'ÉCRAN DE TÉLÉPHONE. Le bloc
     ci-dessus nommait huit cibles, une par une, au fil des écrans
     où on les avait ratées. La matrice de l'Œil, jouée POUR LA
     PREMIÈRE FOIS sur un écran AUTHENTIFIÉ (sonde SCHIRM
     lohn-ecran-oeil, production, 375 px), en a mesuré QUARANTE-
     QUATRE d'un coup sur le seul écran LOHN-MONAT : le menu
     latéral entier, la barre du haut, les onglets, les flèches de
     mois, et les liens d'action dans les tableaux. Ce ne sont pas
     quarante-quatre défauts : c'est UNE famille — le chrome du
     téléphone n'avait jamais été mesuré, seulement les écrans
     métier au coup par coup.

     Chaque ligne ci-dessous porte la mesure d'AVANT, lue à
     l'écran en production, jamais une estimation.

     Toutes ces cibles fautaient par la HAUTEUR (leur largeur
     dépassait déjà 44 px), sauf les carrées, dont on fixe les
     deux dimensions. ------------------------------------------ */

  /* Le tiroir : fermer (38x38), thème/taille/mot de passe (47x38),
     la langue (137x38), « Profil wechseln » et « Abmelden » (42 de
     haut — la règle des 44 px existait bien à la ligne 1434, mais
     un bloc ≤1020px écrit PLUS BAS dans ce fichier la ramenait à
     42 : la cascade avait le dernier mot, pas l'intention). */
  .side-close{width:44px;height:44px}
  /* 29.09.2026 — 52 et non 44 : ce sont les CONTENANTS de la cible, pas la
     cible. Le bouton de taille fait 44, son boitier ajoute 3 px de
     rembourrage et 1 px de liseré de chaque cote. Ecrire 44 ici laissait
     la cible deborder de son cadre — et cette ligne-ci, ecrite plus BAS
     que celle du bloc 820 px, avait le dernier mot (meme piege que le 42
     signale quatre lignes plus haut). */
  .side-foot .ui-tgl .ui-ic,.side-foot .ui-tgl .fs-grp{min-height:52px}
  .side-foot .lang-sel{min-height:44px}
  .side-foot .side-out{min-height:44px}

  /* « Mitarbeiter-Ansicht » est le SEUL en-tête de groupe qui reste
     un vrai accordéon sur téléphone : 43 px, un de moins. */
  .mvs-grp button.side-grp-h{min-height:44px}

  /* Les autres en-têtes de groupe (GESCHÄFTSFÜHRUNG, KOORDINATION,
     STEUERUNG, …) mesuraient 35 à 37 px — et le remède évident, les
     grossir à 44, aurait été le mauvais : ce sont SEIZE d'entre eux,
     soit ~150 px de vide ajoutés dans un tiroir qui défile déjà, POUR
     REPOUSSER LA VRAIE NAVIGATION SOUS LE POUCE. Or ils ne sont pas
     des cibles : sur téléphone comme sur bureau, leurs items sont
     TOUJOURS dépliés (max-height:none plus haut), le 'gopen' que leur
     clic pose ne change rien à l'écran, et le curseur dit déjà
     << default >>. Ce sont des ÉTIQUETTES écrites en <button> par
     héritage. On le rend vrai : rien à toucher, donc rien à rater.
     Le texte reste lu par les lecteurs d'écran ; seul le doigt passe
     au travers. */
  .side-grp:not(.mvs-grp) .side-grp-h{pointer-events:none}

  /* La barre du haut : le menu (42x42), la cloche (40x40), la loupe
     et le thème (40x40). Ouvrir le menu est le geste le plus joué de
     toute l'app sur téléphone. */
  .burger{width:44px;height:44px}
  .mbt{width:44px;height:44px}
  .mbt-lang{min-height:44px}
  /* La cloche se nomme DEUX fois avec un parent (.mainbar-tools .nbell
     et .mahead .nbell, plus bas dans ce fichier) : un simple '.nbell'
     ici perdait la specificite et la laissait a 40 px — mesure a
     l'appui, elle etait le SEUL fautif restant au premier rejeu apres
     correctif. Meme lecon que le '.side-out' ramene a 42 : dans ce
     fichier, une regle de fond se pose avec le parent qui l'a
     emportee, jamais avec le nom seul. */
  .nbell{width:44px;height:44px}
  .mainbar-tools .nbell{width:44px;height:44px}
  .mahead .nbell{width:44px;height:44px}

  /* Les onglets d'un module (Lohn-Monat, Nachweis, Büro, Abzüge,
     Klärung, Konditionen) : 40 px de haut. */
  .seg2 button{min-height:44px}

  /* Les flèches de mois et de semaine : 40x40. Se tromper de flèche,
     c'est lire le mauvais mois de paie. */
  .mp button,.wp button{width:44px;height:44px}

  /* Les liens d'action DANS les tableaux : « Wie kommt der Betrag
     zustande? » et « 10 offen → » faisaient 32 px. Ils ouvrent
     l'explication d'un montant : c'est une action, pas une note de
     bas de page. 'inline-flex' garde leur place dans la phrase. */
  .linkbtn{min-height:44px;display:inline-flex;align-items:center}

  /* ------------------------------------------------------------
     n°385 (28.08) — LA LOI DU POUCE HORS DU CHROME. Les deux blocs
     ci-dessus corrigeaient ce qui entoure les écrans : le tiroir, la
     barre du haut, les onglets, les flèches. Le premier balayage
     COMPLET mené ailleurs que dans le Lohn (sonde chrome-handy-daumen,
     production, 375 px, quatre modules) a trouvé TRENTE cibles sous
     44 px qui appartiennent aux écrans EUX-MÊMES : Wochenplan 15,
     Material 14, Fahrzeugliste 1, Unterkunft 0.

     Chaque ligne porte la mesure d'AVANT, lue à l'écran en production
     (largeur × hauteur), jamais une estimation. Presque toutes
     fautaient par la HAUTEUR ; deux font exception et sont dites.

     CE QUI N'EST PAS ICI, ET POURQUOI. Le même balayage, poussé
     jusqu'aux Stammdaten, y compte MILLE SEPT CENT CINQUANTE-CINQ
     cibles sous 44 px : ce n'est plus une famille de boutons, c'est
     un tableau de saisie de soixante-neuf lignes rendu tel quel sur
     un téléphone. Grossir ses cellules ne le rendrait pas utilisable,
     seulement plus long. Ce fait est numéroté à part (n°386) ; son
     dossier a été jugé la nuit même, et le bloc qui suit dit ce que
     le recensement complet en a séparé.
     ------------------------------------------------------------ */

  /* LE WOCHENPLAN — la croix qui vide un jour (15x17). Elle avait
     DEUX défauts, et le second est le pire : opacity:0 jusqu'au
     survol, or un doigt ne survole rien. Sur téléphone elle était
     donc INVISIBLE et pourtant cliquable — une cible de 15 px qu'on
     ne peut ni viser ni éviter. On la rend visible ET atteignable.
     Le geste reste protégé par sa question (setLoeschFrage) : un
     doigt qui glisse ouvre une demande de confirmation, il ne
     supprime pas. La ligne de titre passe en flex-wrap : dans une
     carte large de ~150 px, un bouton de 44 px pousserait sinon le
     statut hors du cadre (la carte est overflow:hidden, il serait
     coupé sans un mot). */
  .wm-top{flex-wrap:wrap;row-gap:4px}
  .wm-del{opacity:1;width:44px;height:44px;padding:0;margin-left:auto;
          display:flex;align-items:center;justify-content:center}
  /* « + Schicht », en bas d'une colonne pleine (94x35). */
  .wm-add{min-height:44px}

  /* LA BARRE DE RECHERCHE du Wochenplan — le champ lui-même faisait
     190x21 : le plus petit champ de saisie mesuré de toute l'app, et
     c'est celui qu'on ouvre en premier. Le cadre rend 6 px de son
     rembourrage pour que la barre n'enfle pas de la même hauteur. */
  .fsearch-bar{padding:5px 10px}
  .fsearch-bar input{min-height:44px}
  .inp.sm,.inp.mini,.fsearch-facets select,.fsearch-chk{min-height:44px} /* R3, R4, R6 (04.09) */
  .fsearch-fbtn{min-height:44px}                     /* ⚙ Filter, 73x33 */
  /* Le ✕ qui vide la recherche (28x28) n'apparaît qu'une fois quelque
     chose de saisi : il n'était donc PAS dans le balayage, et cette
     ligne est posée sans preuve d'écran. Elle est dite pour ce
     qu'elle est — le jour où une sonde saisira un mot, la mesure le
     confirmera ou le démentira. */
  .fsearch-x{width:44px;height:44px}

  /* LE CHOIX D'OPTIMISATION du plan (select, 187x35) et, avec lui,
     tous les champs .k2-in du Kasten. La règle se pose DEUX fois :
     un bloc @media(max-width:430px) écrit plus haut donne 40 px à
     « .k2-dayh .k2-in », deux classes, et deux classes battent une
     — la même leçon de cascade que la cloche du n°382. */
  .k2-in{min-height:44px}
  .k2-dayh .k2-in{min-height:44px}

  /* LE MATÉRIEL — « + Material » (94x34), et le bouton d'envoi du fil
     de discussion (50x18, le plus petit bouton d'action mesuré). Ce
     dernier est vide de texte : c'est une icône seule, donc rien ne
     le fait grandir par son contenu. Ces deux familles ne sont pas
     des boutons du Material : .btn-addp ouvre aussi une ligne dans
     l'Inventar, les Zuschlag-Regeln et les Stammdaten ; .sendbtn est
     le bouton d'envoi de TOUS les fils de l'app. */
  .btn-addp{min-height:44px}
  .btn-prim.sendbtn,.sendbtn{min-height:44px}

  /* LA FAHRZEUGLISTE — « Speichern » (111x37). Même remarque : ce
     bouton est celui de la Fuhrpark ENTIÈRE, des Anträge et des
     rôles. */
  .btn-prim.fp-einst-btn{min-height:44px}

  /* ET UNE DETTE DU n°382, QUE LA TRAVERSÉE A RÉVÉLÉE. Le correctif
     ci-dessus donnait 44 px de HAUTEUR à .linkbtn — la loi, elle,
     parle de la plus petite des deux dimensions. Sur les Stammdaten,
     trois boutons « Reset » mesurent 41x44 : hauts comme il faut,
     trop étroits de trois pixels. Une règle à moitié appliquée se lit
     comme une règle appliquée. */
  .linkbtn{min-width:44px;justify-content:center}

  /* ------------------------------------------------------------
     n°386 (28.08) — CE QUE LE RECENSEMENT A SÉPARÉ. Le même balayage,
     poussé jusqu'aux STAMMDATEN, y comptait 1751 cibles sous 44 px. Le
     constat les décrivait sur un échantillon des soixante premières,
     c'est-à-dire les trois premières lignes d'un tableau qui en compte
     soixante-quinze. Recensées TOUTES, par gabarit, elles se coupent en
     deux tas très inégaux :

       · 1746 vivent DANS le tableau des Mitarbeiter — un seul gabarit
         répété par ligne et par colonne, dont 1071 champs de salaire
         (input[number].inp.cell.lohn, 56x31), 225 champs de texte
         (211x33), 75 dates, 75 e-mails, 75 nombres, 150 listes
         déroulantes et 75 croix de suppression. C'est la question de
         FORME que le n°386 pose — que montre-t-on d'un tableau de
         saisie de soixante-quinze lignes sur un téléphone — et qu'un
         worker ne tranche pas. Elle est partie en FRAGEN (Q21) et RIEN
         ici ne la préempte : pas une seule règle de ce bloc n'entre
         dans le tableau.

       · CINQ vivent hors de lui. Celles-là ne posent aucune question :
         elles relèvent de la loi du pouce ordinaire, celle que les
         n°382 et n°385 ont déjà tranchée.
     ------------------------------------------------------------ */

  /* LES TROIS CROIX « Stufe entfernen » DE LA PAUSENREGEL (25x21).
     Elles ne sont pas décoratives : la règle de pause se retranche des
     heures brutes dans TOUS les bilans et dans le calcul de la paie —
     rater cette croix, ou la toucher sans le vouloir, déplace des
     heures nettes. Le geste n'a pas de question de confirmation ; il
     est en revanche journalisé (pauseJournal) et le bouton
     « Standard » remet les trois échelons d'origine.
     La règle est SCOPÉE à .pause-row, et c'est délibéré : le même
     .edp-del vit dans dix-neuf autres endroits de l'app, dont le
     tableau des Mitarbeiter, où il fait ces 75 croix — le grossir sans
     scope répondrait à la question de forme que ce tick a justement
     refusé de trancher. */
  /* ET CE QUE LA MESURE NE POUVAIT PAS DIRE. Posee seule, la regle
     ci-dessous passait le balayage (44x44, vue trois fois, aucune sous
     le seuil) et CASSAIT la lecture : .pause-row est en flex-wrap, une
     croix de 44 px n'y tient plus, elle passait donc a la ligne
     suivante, a GAUCHE, a mi-chemin entre l'echelon qu'elle retire et
     le suivant. Trois croix flottant entre trois lignes : on ne peut
     plus dire laquelle retire quoi, et le geste retranche des minutes
     de pause de toutes les paies. Elle sort donc du flux et se pose au
     bout de SA ligne, centree sur elle ; la ligne lui reserve sa place
     par un rembourrage a droite, de sorte que rien ne passe dessous.
     C'est la lecon du n385 rejouee dans l'autre sens : la-bas un
     bouton grandi menacait de pousser le statut hors de sa carte, ici
     il a change de ligne — dans les deux cas, seul l'ecran le dit. */
  .pause-row{position:relative;padding-right:52px}
  .pause-row .edp-del{min-width:44px;min-height:44px;
                      display:inline-flex;align-items:center;justify-content:center;
                      position:absolute;right:0;top:50%;transform:translateY(-50%)}

  /* ET DEUX BOUTONS RADIO NATIFS (13x13) QUI RESTENT — le choix de la
     règle de blocage des Nachweise. Ils ne sont pas corrigés, et c'est
     dit plutôt que caché : une case native mesure 13 px dans tous les
     navigateurs, et ce que le doigt vise est son <label>, qui l'active
     en entier. La sonde mesure désormais CE label et l'écrit dans le
     gabarit même du rapport, à côté de la case, pour qu'on voie d'un
     coup si le doigt avait, oui ou non, une cible. Savoir si la loi du
     pouce se lit sur la case ou sur le label qui la porte est une
     question de doctrine, posée en Q22 (Q21 porte le tableau, celle-ci
     porte la case), et non un min-height à poser au jugé. */
}

/* 04.09.2026 (00 h 30), session — loi du pouce sur les boutons d'envoi du Lohn (R01, sonde lohn-ecran-oeil : 28 px de haut) */
@media(max-width:820px){ .off-btn{min-height:44px;display:inline-flex;align-items:center;padding:10px 14px} }

/* 04.09.2026 (00 h 40), session — R07 (K-1843) : la colonne des noms de la matrice des documents reste lisible quand la grille est poussee (sticky, fond opaque, les deux themes). */
.table-scroll .tbl td.b:first-child,.table-scroll .tbl th:first-child{position:sticky;left:0;z-index:1;background:#fff}
[data-theme=dark] .table-scroll .tbl td.b:first-child,[data-theme=dark] .table-scroll .tbl th:first-child{background:#1B222D}
/* 04.09.2026 (00 h 40), session — R01 (sonde a9-r01-lohn-monat-themen) : les surfaces creme (skyPale) gardaient leur creme en theme sombre ; chacune recoit son pendant sombre. */
/* 05.09 (kommunikation) : la seconde moitie du selecteur avait perdu son
   prefixe de theme — en theme CLAIR, une notification qui prend le focus au
   clavier rendait de l encre sur du charbon (#1A2738 sur #1B222D, environ
   1,05:1). Le prefixe revient ; le survol sombre ne change pas. */
[data-theme=dark] .nc-item:hover,[data-theme=dark] .nc-item:focus-visible{background:#1B222D}
/* 04.09.2026 (03 h), session — LA LOI DU POUCE, UNE FOIS POUR TOUTES AU TELEPHONE. Le couloir A de la
   ronde 5 a mesure huit ecrans avec des cibles de 15 a 42 px (cloche, Mitteilungen, LN, Material-QR,
   System-Health, Abwesenheiten, Dokumente, Durchführung). Plutot que huit rustines : toute cible
   interactive fait au moins 44 px de haut sous 820 px ; les gestes destructeurs de System-Health aussi. */
@media(max-width:820px){
 button,[role=button],.btn,.btn-ghost,.linkbtn,.iconbtn,.chip,.seg button,.off-btn,.anw,.nbell-panel button,.nbell-panel .linkbtn,.vlf-filter .chip{min-height:44px;box-sizing:border-box}
 .nbell-panel .filter button,.nbell-panel .chip{padding:10px 12px}
 label.toggle,label:has(> input[type=checkbox]){min-height:44px;display:inline-flex;align-items:center;gap:8px}
 .diag-actions button,.sh-actions button{min-height:44px;padding:10px 14px}
}

/* 04.09.2026 (03 h 50), session — classes demandees par les constructeurs de la ronde 6 (ecrans de reprise, corbeilles, file hors ligne, chat corrigeable, postes d une note) ; styles.js leur est interdit. */
.wax-tage{margin-top:10px;padding:10px 12px;border:1px solid ${C.line};border-radius:10px;background:var(--card)}
.wax-tage-h{font-size:var(--fs-3xs);letter-spacing:.06em;text-transform:uppercase;opacity:.7;margin-bottom:6px}
.wax-tagz{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid ${C.line}}
.wax-tagz:first-of-type{border-top:0}
.wax-tagn{min-width:44px;font-weight:600}
.wax-tagst{font-size:var(--fs-3xs);padding:1px 7px;border-radius:999px;border:1px solid ${C.line}}
.wax-tagst.st-bestaetigt{color:var(--green);border-color:var(--green)}
.wax-tagst.st-abgelehnt{color:${C.red};border-color:${C.red}}
.wax-tagst.st-offen{opacity:.65}
.fuss-warte{margin:6px 0;padding:5px 8px;border-radius:8px;font-size:var(--fs-xs);background:color-mix(in srgb,${C.amber} 18%,transparent);color:${C.amber}}
/* 05.09 : « verweigert — wartet auf dein OK » est une ATTENTE, pas une faute :
   ambre, comme tout ce qui attend un geste (a9-r22 : aucune boîte rouge sur
   l'écran du rapprochement — le module signale, il ne tranche pas). */
.fuss-warte-halt{color:${C.amber}}
.fuss-fremd{margin:4px 0;padding:5px 8px;border-radius:8px;font-size:var(--fs-xs);display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:color-mix(in srgb,var(--slate) 16%,transparent);opacity:.9}
.fuss-konto{font-family:var(--jf-mono);font-size:var(--fs-3xs);opacity:.75;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* ---- 04.09.2026 (05 h 40), session — classes rendues par les constructeurs de la ronde 7 (css_manquant) ---- */
.kf-revision{width:100%;flex-basis:100%;margin-top:6px}
.kf-revision .inp.ta{width:100%;box-sizing:border-box}
.antrag-kollege-antwort{margin-top:6px;padding:6px 0 0 8px;border-left:3px solid ${C.line}}
.nc-rueck{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px;padding-top:6px;border-top:1px dashed ${C.line}}
.nc-rueck-b{color:var(--tx-muted);background:transparent;border:1px solid ${C.line}}
.nc-rueck-b:disabled{opacity:.5;cursor:not-allowed}
.nc-rueck-g{flex:1;min-width:140px} /* 04.09 (16 h) : hauteur de .inp, loi du pouce */
.nc-grund{flex:1 1 100%;min-width:140px;margin-bottom:4px} /* 04.09 (16 h) : hauteur de .inp */
.nc-ablehngrund{color:${C.red}}
.nc-alle-zurueck{opacity:.85}
.an-geaendert{margin:2px 0 4px;color:${C.amber}}
.an-bearb{margin:6px 0;padding:8px;border:1px dashed ${C.line};border-radius:8px;background:${C.paper}}
.an-offene{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:4px}
.an-offene-namen{flex:1 1 100%;line-height:1.45}
.dist-korr{margin:4px 0 8px}
.dist-korr-b{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid ${C.line};border-radius:8px;max-height:340px;overflow-y:auto}
.dist-korr-z{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid ${C.line}}
.dist-korr-s{flex:1 1 220px;min-width:0;overflow-wrap:break-word}
.dist-korr-km{width:80px;text-align:right}
.dist-korr-g{flex:1;min-width:150px}
.off-fremd{margin-left:8px;opacity:.9}
.fuss-halt{margin:4px 0;padding:5px 8px;border-radius:8px;font-size:var(--fs-xs);display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:color-mix(in srgb,${C.red} 12%,transparent)}
.fuss-verwerfen{margin-left:auto;padding:3px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:inherit;font-size:var(--fs-3xs);cursor:pointer}
.fuss-korb{margin:4px 0}
.fuss-korb-kopf{width:100%;text-align:left;padding:4px 8px;border:0;background:transparent;color:inherit;font-size:var(--fs-xs);opacity:.8;cursor:pointer}
.fuss-grund{font-size:var(--fs-3xs);opacity:.75;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Les avis de la file vivent DANS la grille du pied de menu. Un texte long
   (« verweigert — wartet auf dein OK ») utilisait sa largeur min-content comme
   largeur de colonne et étirait le fond du menu jusque sur la page. Chaque
   avis occupe sa propre ligne et se replie dans la largeur réelle du tiroir. */
.side-foot>.fuss-warte,.side-foot>.fuss-halt,.side-foot>.fuss-korb,.side-foot>.fuss-fremd{
  grid-column:1/-1;min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:break-word;white-space:normal}
.side-foot .fuss-warte-halt,.side-foot .fuss-grund{white-space:normal;overflow-wrap:break-word}
.vw-archiv{margin-top:12px;border-top:1px solid ${C.line};padding-top:9px}
.vw-archiv summary{cursor:pointer;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:800}
.vw-archiv .kf-liste{margin-top:9px}
.pf-korb{margin-top:10px;border-top:1px solid ${C.line};padding-top:9px}
.pf-korb summary{cursor:pointer;color:var(--tx-muted);font-size:var(--fs-xs);font-weight:800}
.kf-item.grau{border-left-color:${C.slate}}
[data-theme=dark] .kf-item.grau{border-left-color:#5A6675}
/* ---- 04.09.2026 (07 h), session — couloir A ronde 8 : K-1923 (theme sombre), K-1924/K-1926/K-1927 (loi du pouce, largeur) ---- */
/* K-1923 : la palette C est unique pour les deux themes ; #8A5119 lit 2,49:1 et #3E7A4C 3,12:1 sur #1B222D. Jetons sombres, sur le modele de .bst-pill.orange (l.2045).
   !important : le module Lohn pose AMBER_LESBAR en ligne (banc R01 A9 ②) — le jeton sombre doit gagner sur cette encre claire. */
[data-theme=dark] .wchip.amber{background:#2E2213;color:#D9A05B!important}
[data-theme=dark] .wchip.green{background:#1E3524;color:#8FD19E!important}
[data-theme=dark] .kf-chip.orange{background:#2E2213;color:#D9A05B}
/* K-1927 la croix du panneau de la cloche (26 px) ; K-1926 ✎ et × des Mitteilungen (41 / 25 px) ; K-1924 le « · » de la matrice Dokumente (32 px) : la HAUTEUR etait tenue par la loi globale, la LARGEUR non. */
.ma-punkt.amber{color:${C.amber}}.ma-punkt.green{color:${C.green}}[data-theme=dark] .ma-punkt.amber{color:#D9A05B}[data-theme=dark] .ma-punkt.green{color:#8FD19E} /* K-1946 : les glyphes • ✓ du Monatsabschluss */
[data-theme=dark] .kf-chip.orange{color:#D9A05B!important} /* K-1946 : ANSEHEN gardait l encre claire posee en ligne */
/* ---- 04.09.2026 (12 h 40), session — classes rendues par les constructeurs de la ronde ABC (css_manquant) ---- */
.kf-papierkorb{border-left-style:dashed;opacity:.86}
.kf-item.klickbar{cursor:pointer} /* 04.09 (14 h 30), Wilfrid : la tuile et la ligne d un Bericht s ouvrent au clic */
.kf-item.klickbar:hover{border-color:${C.amber}}
.kf-item.klickbar:focus-visible{outline:2px solid ${C.amber};outline-offset:2px}
/* ---- 04.09.2026 (15 h 40), session — classes rendues par la ronde des audits (tuiles et lignes qui s ouvrent, etiquettes en ligne flex) ---- */
.drow.klickbar{cursor:pointer;border-radius:9px}
.drow.klickbar:hover{background:${C.amberSoft}}
.drow.klickbar:focus-visible{outline:2px solid ${C.amber};outline-offset:2px}
tr.klickbar{cursor:pointer}
tr.klickbar:hover>td{background:${C.lineSoft}}
tr.klickbar:focus-visible{outline:2px solid ${C.amber};outline-offset:-2px}
.warnrow.klickbar{cursor:pointer}
.warnrow.klickbar:hover{border-color:${C.amber}}
.warnrow.klickbar:focus-visible{outline:2px solid ${C.amber};outline-offset:2px}
.kpi.klickbar{cursor:pointer}
.kpi.klickbar:hover{border-color:${C.amber}}
.kpi.klickbar:focus-visible{outline:2px solid ${C.amber};outline-offset:2px}
@keyframes tr-fokus{0%{background:${C.amberSoft}}100%{background:transparent}}
.tbl tr.tr-fokus>td{animation:tr-fokus 1.6s ease-out} /* 04.09 (16 h 45) : la ligne ouverte par une alerte se montre */
.tbl tr[tabindex]:focus{outline:none}
.kf-chip.klickbar{cursor:pointer} /* 04.09 (15 h 30) : le chip « Beleg fehlt » s ouvre — meme patron que les cinq autres */
.kf-chip.klickbar:hover{border-color:${C.amber}}
.kf-chip.klickbar:focus-visible{outline:2px solid ${C.amber};outline-offset:2px}
.uk-akt .lbl{display:flex;flex-direction:column;gap:4px;margin:0}
.kf-lt-akt>.lbl,.kf-item-z>.lbl,.kf-item-z span>.lbl{margin:0;min-width:0}
/* 01.10.2026 (Wortlaut 308, suite) — LE PLANCHER RENDU AUX COLONNES DE TEXTE,
   ET A ELLES SEULES. Le balayage des rangees flex (83 cas au zero ecrit) en
   impute 61 a deux rangees : .kf-item-h et .kf-lt-akt. Le zero y est pose par
   un selecteur UNIVERSEL (.kf-item-h>*) et par la ligne ci-dessus, et il
   retire a leurs libelles le plancher naturel de CSS — le defaut de la capture
   de Wilfrid, au meme endroit, dans d autres ecrans.
   POURQUOI PAS SUR LE SELECTEUR UNIVERSEL : rendre le plancher a TOUS les
   enfants le donnerait aussi aux boutons, et un bouton d une icone deviendrait
   large de dix-huit caracteres. Le zero reste donc leur regle ; seules les
   colonnes qui portent du TEXTE recoivent le plancher.
   Le calcul est celui du 01.10 : 18 caracteres, borne a 100% pour que la
   colonne passe a sa ligne au lieu de pousser la rangee hors de l ecran. */
.kf-item-h>.lbl,.kf-item-h>.sec-t,.kf-item-h>.kf-item-t,.kf-item-h>.kf-item-g,.kf-item-h>.hint,.kf-item-h>.grow,.kf-item-h>.fns,.kf-lt-akt>.lbl,.kf-lt-akt>.sec-t,.kf-lt-akt>.hint,.kf-lt-akt>.grow,.kf-lt-akt>.fns{min-width:min(100%,18ch)}
.kf-lt-akt>.lbl:has(.inp.w-text),.kf-item-z span>.lbl:has(.inp.w-text){flex:1 1 24ch}
.kf-lt-akt>.lbl:has(textarea.inp){flex:1 1 100%} /* 04.09 (16 h 10) : une Notiz de trois lignes prend sa ligne entiere, jamais 29 px a cote des boutons */
.st-erledigt>summary{cursor:pointer;list-style:none;display:block}
.st-erledigt>summary::-webkit-details-marker{display:none}
.st-erledigt>summary::before{content:"▸";margin-right:6px;color:var(--tx-muted)}
.st-erledigt[open]>summary::before{content:"▾"}
.st-erledigt>summary:focus-visible{outline:2px solid ${C.amber};outline-offset:2px}
.st-erledigt-sum .kf-item-h{display:flex;flex-wrap:wrap;min-width:0}
.chat-tage-liste{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.dispo-chat .chat-schichtliste{margin-top:8px}
.dispo-chat .bubbles{max-height:52vh;overflow-y:auto;padding:8px 0}
.dispo-chat .cfh-titel{display:flex;flex-direction:column;line-height:1.3}
.vw-korb{margin-top:12px;border:1px solid ${C.line};border-radius:8px;background:${C.card};padding:8px 10px}
.vw-korb>summary{cursor:pointer;font-weight:600;color:var(--tx-muted);list-style:none;padding:2px 0}
.vw-korb[open]>summary{margin-bottom:6px;color:${C.ink}}
.vw-korb>summary::-webkit-details-marker{display:none}
.uk-beendete{margin-top:14px;border:1px solid ${C.line};border-radius:8px;background:${C.card};padding:8px 10px}
.uk-beendete>summary{cursor:pointer;font-weight:600;color:var(--tx-muted);list-style:none;padding:2px 0}
.uk-beendete>summary::-webkit-details-marker{display:none}
.uk-beendete[open]>summary{margin-bottom:6px;color:${C.ink}}
.stk .st-massen{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
.stk .st-massen .fns{color:var(--tx-muted)}
.stk .st-wahl{display:inline-flex;align-items:center;margin-right:6px;flex:0 0 auto}
.stk .st-wahl input{width:16px;height:16px;accent-color:var(--gold);cursor:pointer;margin:0}
/* 04.09 (14 h) : les sections voisines de l ecran statzuord sur la meme echelle que l inventaire */
.stk .kf-item-t{font-weight:600}
.stk .kf-item-g{font-style:normal}
.stk .kf-chip{font-size:var(--fs-xs);font-weight:600;letter-spacing:.02em;text-transform:none}
.stk .sec-h .wchip{font-size:var(--fs-xs);font-weight:600;letter-spacing:.02em}
/* ---- 04.09.2026 (13 h 55), Wilfrid : la saisie de date, premium et harmonieuse partout (composant DatumFeld) ---- */
/* 311 . LE CHAMP RESERVE ONZE CARACTERES, MAIS LE CALQUE N EN VOIT PAS LA
   MOITIE. Le texte de la date est pose par un calque absolu (.datum-anzeige)
   a 12 px du bord gauche et 40 px du bord droit, les 40 laissant la place a
   l icone du calendrier. Un plancher de 11ch sur le CHAMP laisse donc au
   texte 11ch moins 52 px. Mesure du 01.10 sur la porte du Nachweis-Paket du
   Datencenter, balayage au pixel : le calque deborde de 36 px a toutes les
   largeurs de 761 a 1400, et de 29 px de 280 a 375. Un debordement CONSTANT,
   donc ce n est pas la mise en page qui serre le champ : c est le plancher
   qui ne compte pas ses propres retraits. Les deux nombres sont deja dans la
   feuille, on ne fait que les additionner, et on borne a 100 % pour qu un
   champ ne pousse jamais sa rangee hors de l ecran. */
.datum-feld{position:relative;display:inline-flex;align-items:center;min-height:44px;min-width:min(100%,calc(11ch + 52px));cursor:pointer}
.datum-feld input[type=date]{color:transparent;caret-color:transparent;background:transparent;width:100%;cursor:pointer;font-variant-numeric:tabular-nums}
.datum-feld input[type=date]{border:0;outline:none;box-shadow:none;padding:0;margin:0;font:inherit;min-height:44px;appearance:none;-webkit-appearance:none} /* 04.09 (16 h 10, Porte #3 a9-r08) : la cible du doigt est l input, pas le wrapper — 44 px sur lui aussi */ /* l input interieur : ni bordure ni hauteur propres — le wrapper .inp les porte */
/* The native control fills the frame instead of adding its height to the frame's padding. */
.datum-feld.inp input[type=date]{position:absolute;inset:0;width:100%;height:100%;min-height:44px;
  min-width:0;padding:0;padding-inline:inherit;border-radius:inherit;box-sizing:border-box}
/* 01.10.2026 : min-height 44px et non 0 — l'input absolu remplit un cadre qui fait déjà 44 px,
   la valeur ne change rien à l'écran ; mais la cible du doigt se MESURE sur l'input (loi du
   pouce, banc F2 ⑥ à 375 px), et « 100 % d'un parent » ne se calcule pas hors navigateur. */
.datum-feld input[type=date]:focus{color:inherit;background:#fff}
.datum-feld input[type=date]::-webkit-calendar-picker-indicator{opacity:0;cursor:pointer}
.datum-feld input:focus ~ .datum-anzeige,.datum-feld input:focus ~ .datum-icon{opacity:0}
.datum-anzeige{position:absolute;left:12px;right:40px;pointer-events:none;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${C.ink};font-size:var(--fs-md)}
.datum-feld.leer .datum-anzeige{color:${C.slate2};font-style:italic}
.datum-icon{position:absolute;right:10px;pointer-events:none;opacity:.7;font-size:var(--fs-md)}
.datum-feld.aus{opacity:.55;cursor:not-allowed}
.datum-feld.aus input[type=date]{cursor:not-allowed}
input[type=date],input[type=datetime-local],input[type=month],input[type=time]{font-variant-numeric:tabular-nums;min-height:44px}
[data-theme=dark] .datum-feld input[type=date]:focus{background:#1B222D}
[data-theme=dark] .datum-anzeige{color:#EEF1F5}
[data-theme=dark] .datum-feld.leer .datum-anzeige{color:#7B8593}
@media(max-width:820px){.nc-close{width:44px;height:44px}.edp-del{min-width:44px;min-height:44px} /* K-1947 : la croix × des Mitteilungen est un .edp-del hors .pause-row */.bub-akt .linkbtn,.chat-anhang-chip .linkbtn{min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center}.btn-ghost.sm{min-width:44px}}
.abw-fg-entschieden{display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 3px 0;}
.kf-item.st-papierkorb .kf-item-t{text-decoration:line-through;text-decoration-thickness:1px}
.kf-item.st-papierkorb .kf-chip{filter:grayscale(1)}
.noten-posten{display:flex;flex-direction:column;gap:4px;margin-top:6px;padding-top:6px;border-top:1px dashed var(--c-line,#E3E7EC)}
.noten-posten-z{display:flex;align-items:center;flex-wrap:wrap;gap:4px}
.bub-akt{display:inline-flex;gap:4px;margin-left:6px;opacity:.55}
.bub-akt:hover,.bub:hover .bub-akt{opacity:1}
.bub-korr{font-style:italic;opacity:.7}
.bub-edit{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:4px}

/* ---- 04.09.2026 (18 h), session — ronde FORMATAGE (Wilfrid : « c est grossier »), regles rendues par les constructeurs ---- */
/* Lohnabrechnung hochladen : la rangee replie, la date entre dans le cadre (remplace la grille 1fr 150px 1fr auto de la l.799) */
.lohn-form{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px 14px}
.lohn-feld{display:flex;flex-direction:column;gap:5px;min-width:0;flex:0 1 auto}
.lohn-feld>.lbl{margin:0}
.inp.w-monat{width:calc(12ch + 44px)}
/* 30.09.2026 — UN MOIS NE SE ROGNE PAS DANS UN EN-TETE. La rangee .sec-h
   passe a la ligne ; le champ de mois, lui, s y laissait retrecir, et
   « September 2026 » se lisait « September 202 » (mesure a 768 px, en-tete
   des Buero-Stunden : 158 px pour 199 demandes). Il garde sa largeur
   naturelle, et descend a la ligne quand la place manque. */
.sec-h>.inp[type=month]{flex:0 0 auto}
.lohn-feld-datei{flex:1 1 22ch}
.lohn-feld-datei .filebtn{justify-content:flex-start;text-align:left;max-width:100%;min-width:0;min-height:44px}
.lohn-feld-datei .filebtn>span{min-width:0;overflow-wrap:anywhere}
.lohn-akt{margin-left:auto}
.lohn-akt .linkbtn{display:inline-flex;align-items:center;gap:6px;min-height:44px}
.btn-prim.lohn-up{width:auto;padding:12px 22px;font-size:var(--fs-md);min-height:44px}
@media(max-width:560px){.lohn-form>.lohn-feld,.lohn-form>.lohn-akt{flex:1 1 100%;margin-left:0}.lohn-form .inp,.lohn-feld-datei .filebtn,.btn-prim.lohn-up{width:100%}}
/* .tnum n existait que sous .stk (l.2630) : la ronde formatage l emploie partout — chiffres tabulaires, alignes a droite dans un tableau */
.tnum{font-variant-numeric:tabular-nums}
.tbl td.tnum,.tbl th.tnum{text-align:right}
/* Unterkunft Übersicht : jetons sous le grand chiffre, sous-ligne, lignes d alerte a trois colonnes */
.kpi-chips{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}
.kpi-sub{display:block;margin-top:7px;font-size:var(--fs-xs);line-height:1.45;overflow-wrap:break-word}
.drow .grow{overflow-wrap:break-word}
.drow .mono{flex:0 0 auto;text-align:right}
[data-theme=dark] .wchip.slate{background:#1B222D;color:#93A0AF}
/* Verwaltung KOSTEN : recap a trois etages, table avec pied, ligne Verpflegung en flex */
.kos-akt{margin:0 12px}
.kos-summen .lbl{margin:0}
.kos-vpf-z{display:flex;align-items:center;gap:8px;min-width:0}
.kos-vpf-n{flex:1;min-width:0;font-weight:800;overflow-wrap:break-word}
.kos-betrag,.kos-vpf-z .inp.w-betrag{text-align:right;font-variant-numeric:tabular-nums}
.kos-zuord{overflow-wrap:break-word;min-width:14ch}
.kos-datum{white-space:nowrap;font-variant-numeric:tabular-nums}
.kos-tab-akt{display:flex;gap:6px;justify-content:flex-end}
.kos-bereich>.sec-b>.kf-liste{max-height:none;overflow:visible;padding-right:0}
@media(max-width:620px){
 .kos-vpf-z{display:grid;grid-template-columns:minmax(0,1fr) minmax(104px,132px) var(--tap);gap:var(--sp-2);align-items:center;padding:var(--sp-2) 0;border-bottom:var(--bd-soft)}
 .kos-vpf-z:last-child{border-bottom:0}
 .kos-vpf-n{grid-column:1/-1;white-space:normal;line-height:1.4}
 .kos-vpf-z>.kf-chip{grid-column:1;grid-row:2;justify-self:start}
 .kos-vpf-z>.inp.w-betrag{grid-column:2;grid-row:2;width:100%;min-width:0}
 .kos-vpf-z>.btn-ghost{grid-column:3;grid-row:2;min-width:var(--tap);min-height:var(--tap);padding:0;justify-content:center}
}
/* 06.09.2026 (ordre de Wilfrid, 03 h 35) — LE PIED METTAIT TOUT EN 800. Le mot
   « Gesamt », le compte des lignes et le montant pesaient le meme poids : trois
   rangs, une seule graisse. Le poids revient a .b — le mot et l argent — et le
   compte redescend au corps de texte.
   06.09 (agent Klaerung) : les deux accents graves inverses qui entouraient
   .b fermaient le template literal de la feuille — styles.js cessait d etre
   du JavaScript et TOUS les bancs de design tombaient d un coup. C est la
   regle que design.kein-backtick-in-styles.test.js nomme : ici, et ici seul,
   on cite un selecteur SANS accent grave inverse. */
.tbl tfoot tr.kos-sum td{border-top:2px solid ${C.prim};border-bottom:none;background:${C.skyPale}}
.tbl tfoot tr.kos-sum td.fns{font-weight:400}
[data-theme=dark] .tbl tfoot tr.kos-sum td{background:#1B222D}
/* Verlauf — wer hat was getan : filtres etiquetes en rangee, horodatage en colonne fixe, acteur en puce, jours groupes */
.vlf-filter{align-items:flex-end}
.vlf-filter .vlf-f{display:flex;flex-direction:column;flex:1 1 170px;min-width:0}
.vlf-filter .vlf-f.wide{flex:2 1 240px}
.vlf-filter .vlf-f .lbl{margin:0 0 3px}
.vlf-filter .vlf-f .inp{flex:none;width:100%;max-width:none;min-height:44px}
.vlf-e-h .grow{min-width:0}
.vlf-e-m{align-items:center}
.vlf-e-m .kf-chip{text-transform:none;letter-spacing:0}
.vlf-grund{overflow-wrap:break-word}
.vlf-zahl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 2px;font-size:var(--fs-sm)}
.vlf-mehr{display:flex;justify-content:center;margin-top:12px}
.vlf .dayname{display:flex;align-items:center;gap:6px;color:var(--tx-muted);border-bottom-color:${C.line}}
[data-theme=dark] .vlf .dayname{color:#8D99A8;border-bottom-color:#2A3442}
@media(max-width:760px){.vlf-filter .vlf-f,.vlf-filter .vlf-f.wide{flex:1 1 100%}}
/* Fahrgemeinschaft : KPI a trois etages, jeton d etat en colonne fixe, valeur a droite, sous-ligne */
.fg-kpi .kl{margin:0 0 6px}
.fg-kpi-sub{display:block;margin-top:6px;font-size:var(--fs-sm);line-height:1.35;color:var(--tx-muted);font-variant-numeric:tabular-nums;overflow-wrap:break-word}
[data-theme=dark] .fg-kpi-sub{color:#8D99A8}
.kpi .ka.blau{background:${C.blue}}
.kpi .ka.gruen{background:${C.green}}
.kpi .ka.gold{background:${C.prim}}
.drow>.w150.dchip{display:flex;align-items:flex-start}
.drow>.w150.dchip>.wchip{width:100%;min-height:22px;display:inline-flex;align-items:center;justify-content:center;text-align:center}
.drow>.mono.dwert{margin-left:auto;flex:0 0 auto;font-size:var(--fs-sm);font-weight:800;white-space:nowrap;color:${C.ink}}
[data-theme=dark] .drow>.mono.dwert{color:#E7EDF5}
.drow .fns.drow-sub{display:block;margin-top:2px;font-size:var(--fs-sm);line-height:1.35;overflow-wrap:break-word}
@media(max-width:540px){.drow>.w150.dchip{width:100%}.drow>.mono.dwert{margin-left:0}}
/* Projekte & Nachträge : cartes structurees, chiffres a droite, alertes de budget en classes */
.pj-abstand{margin-top:10px}
.pj-zahl{margin-left:auto;flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:12ch;text-align:right}
.pj-zahl>b{font-size:var(--fs-lg);color:${C.ink};white-space:nowrap;letter-spacing:-.2px}
.pj-zahl>.fns{font-size:var(--fs-xxs);white-space:nowrap}
[data-theme=dark] .pj-zahl>b{color:#E7EDF5}
.pj-mz{display:flex;flex-direction:column;gap:1px;min-width:9ch}
.pj-mz>b{font-size:var(--fs-md);color:${C.ink};white-space:nowrap}
[data-theme=dark] .pj-mz>b{color:#E7EDF5}
.pj-warn{margin-top:6px;padding:6px 10px;border-radius:9px;font-size:var(--fs-sm);font-weight:700;background:${C.amberSoft};color:${C.amber};overflow-wrap:break-word}
.pj-warn.ueber{background:${C.redSoft};color:${C.red}}
.pj-weg{margin-left:4px}
.pj-zelle-chip{margin-right:3px}
.inp.ueber{border-color:${C.red};color:${C.red};font-weight:800}
.inp.korr{background:${C.primPale}}
[data-theme=dark] .inp.korr{background:#26221A}
@media(max-width:640px){.pj-zahl{margin-left:0;align-items:flex-start;text-align:left}}
/* Wilfrid 18 h 25 : « toutes les colonnes ou il y a des dates : trop d espace, trop large, grossier » — un champ de date a LA LARGEUR D UNE DATE, jamais celle de sa colonne */
.datum-feld.inp{width:calc(16ch + 44px);max-width:100%;flex:0 0 auto;font-weight:400;text-transform:none}
.datum-feld.inp.w-text,.datum-feld.inp.grow,.datum-feld.inp.voll{width:100%;flex:1 1 auto}
.datum-feld.inp.cell,.datum-feld.inp.mini{width:calc(16ch + 36px);min-height:40px}
.inp.w-datum{width:calc(16ch + 44px)}
.datum-anzeige{left:11px;right:34px;font-size:var(--fs-md);letter-spacing:.1px}
.datum-icon{right:9px;font-size:var(--fs-sm)}
input[type=date].inp,input[type=month].inp{width:calc(12ch + 44px);max-width:100%}
/* 30.09.2026 — LA LARGEUR D UN MOIS. La regle de Wilfrid (« la largeur d une
   date, jamais celle de sa colonne ») vaut pour le mois aussi, mais un mois
   ne s ecrit pas en douze signes : « September 2026 » en demande 119 px la
   ou le champ ne lui en laissait qu environ 110, et se lisait « September
   202 » (mesure a 768 px, en-tete des Buero-Stunden). Quinze signes couvrent
   le plus long des mois des six langues ; sous 560 px la regle d apres
   rend toujours la pleine largeur. */
input[type=month].inp{width:calc(15ch + 44px)}
.tbl td .datum-feld.inp{min-height:36px}
@media(max-width:560px){.datum-feld.inp,input[type=date].inp,input[type=month].inp{width:100%}}
/* ALLE AUFGABEN — ALLE ABTEILUNGEN (Wilfrid 18 h 15 : « redesign, c est grossier » ; 18 h 20 : « trop d espace aux dates ») */
.taa-kopf-akt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.taa-kpis{margin-bottom:12px}
.taa-kpi .kl{margin:0 0 6px}
.taa-kpi-an{border-color:${C.prim};box-shadow:inset 0 0 0 1px ${C.prim}}
.kpi .ka.orange{background:${C.amber}}
.kpi .ka.rot{background:${C.red}}
.kpi .ka.grau{background:${C.slate2}}
.taa-filter{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 10px;margin-bottom:12px}
.taa-f{display:flex;flex-direction:column;flex:0 1 auto;min-width:0}
.taa-f.wide{flex:1 1 24ch}
.taa-f>.lbl{margin:0 0 3px}
.taa-f .inp{min-height:44px}
.taa-f .inp.w-text{min-width:0}
.taa-f-datum{flex:0 0 auto}
.taa-form{margin-bottom:12px}
.taa-form-akt{margin-top:8px}
.taa-breit{grid-column:1/-1}
.taa-datei-in{display:none}
.taa-datei-chip{margin-right:4px}
.taa-gruppen{gap:12px}
.taa-gruppe{gap:8px}
.taa-gruppe-ic{font-size:var(--fs-lg);line-height:1;flex:0 0 auto}
.taa-zeilen{display:flex;flex-direction:column;gap:8px}
.taa-gruppe .taa-zeile{box-shadow:none;border-radius:10px;padding:8px 10px;gap:5px;background:transparent}
[data-theme=dark] .taa-gruppe .taa-zeile{background:transparent}
.drow.taa-row{gap:10px;padding:0;align-items:flex-start;flex-wrap:wrap}
.taa-t{display:block;font-size:var(--fs-md);font-weight:800;color:${C.ink};overflow-wrap:break-word}
[data-theme=dark] .taa-t{color:#E7EDF5}
.taa-marken{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:0 0 auto}
.taa-akt{justify-content:flex-end;gap:6px;margin-top:2px}
.taa-det{margin-top:2px}
.taa-chk{display:block}
.taa-anhang{cursor:pointer}
.taa-tagzeile{display:flex;flex-direction:column;gap:2px}
@media(max-width:560px){.taa-filter .taa-f,.taa-filter .taa-f.wide,.taa-filter .taa-f-datum{flex:1 1 100%}.taa-f>select.inp,.taa-f>input.inp{width:100%;max-width:none}.taa-akt{justify-content:flex-start}}
/* Baustellen-Chat (Wilfrid 18 h 50 : « mal formate, tres moche quand on ouvre un fil archive ») */
.kf-item-n{flex:0 0 auto;font-size:var(--fs-lg);line-height:1}
@media(max-width:760px){.dispo-chat .sec-h>.btn-ghost.sm{order:-1;flex:0 0 auto;margin:0 0 6px 12px!important}}
.dispo-chat .bubbles .dayname{margin-top:6px}
/* Ziele/Aufgaben : la consigne « Nachzubessern » (Wilfrid 19 h 55) */
.hint.orange{background:${C.amberSoft};color:${C.amber};border-left:3px solid ${C.amber}}
[data-theme=dark] .hint.orange{background:#2E2213;color:#D9A05B}
/* ---- ronde RESPONSIVE (Wilfrid 20 h 25 : « toute l app mobile responsive, d urgence ») — regles rendues par les constructeurs ---- */
/* Dispo legacy : la table qui devient carte sous 620 px */
.table-scroll.ts-karten{overflow:auto}
.tbl.tbl-karten{width:100%}
/* 29.09.2026 — ECART 5 DU SWEEP : replier un tableau en cartes ne doit pas
   lui retirer sa SORTIE DE SECOURS. overflow:visible effacait les deux
   axes d un coup ; si une cellule restait plus large que le cadre, plus
   aucun ancetre ne pouvait la faire defiler et le contenu etait
   simplement hors de portee au telephone (la page, elle, ne defile pas :
   4B.3 est tenue par ailleurs). L axe vertical reste libre — sans hauteur
   maximale il ne produit aucune barre. */
@media(max-width:620px){.table-scroll.ts-karten{overflow-x:auto;overflow-y:visible;max-height:none}}
@media(max-width:620px){.tbl.tbl-karten,.tbl.tbl-karten tbody,.tbl.tbl-karten tr,.tbl.tbl-karten td{display:block;width:100%}}
@media(max-width:620px){.tbl.tbl-karten thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}}
@media(max-width:620px){.tbl.tbl-karten tbody tr{background:${C.card};border:1px solid ${C.line};border-left:4px solid ${C.prim};border-radius:14px;padding:10px 12px;margin-bottom:10px;box-shadow:var(--sh)}}
@media(max-width:620px){.tbl.tbl-karten tbody tr:hover td{background:transparent}}
@media(max-width:620px){.tbl.tbl-karten td{border-bottom:0;padding:5px 0;text-align:left}.tbl.tbl-karten td.r{text-align:left}}
@media(max-width:620px){.tbl.tbl-karten td[data-lbl]:before{content:attr(data-lbl);display:block;font-size:var(--fs-xxs);font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:var(--tx-muted);margin-bottom:3px}}
@media(max-width:620px){.tbl.tbl-karten td .inp,.tbl.tbl-karten td .datum-feld,.tbl.tbl-karten td select.inp{width:100%;max-width:100%;min-height:44px}}
@media(max-width:620px){.tbl.tbl-karten td:last-child{display:flex;justify-content:flex-end;padding-top:8px}.tbl.tbl-karten td:last-child .edp-del{min-width:44px;min-height:44px}}
@media(max-width:620px){.tbl.tbl-karten td .konto-st{gap:10px}.tbl.tbl-karten td .konto-st .linkbtn{min-height:44px;display:inline-flex;align-items:center}}
[data-theme=dark] .tbl.tbl-karten tbody tr{background:#1B222D;border-color:#28323F}
/* les largeurs nommees qui remplacent les px du JSX */
.row2.row2-eng{max-width:380px;margin:0 auto}
@media(max-width:560px){.row2.row2-eng{max-width:100%}}
.k2-in.k2-in-uk{min-width:78px}
@media(max-width:560px){.k2-in.k2-in-uk{min-width:0;width:100%}}
.inp.w-vertrag{min-width:150px}
@media(max-width:620px){.inp.w-vertrag{min-width:0;width:100%}}
.inp.w-name{max-width:260px}
@media(max-width:560px){.inp.w-name{max-width:100%;width:100%}}
/* Stundenlöhne : police reduite et cellules au pouce */
@media(max-width:620px){.tbl.loehne{font-size:var(--fs-xs)}.tbl.loehne th,.tbl.loehne td{padding:5px 4px}.tbl.loehne th small{font-size:var(--fs-3xs)}}
@media(max-width:620px){.tbl.loehne input.lohn,.tbl.loehne .inp.lohn{width:64px;min-height:44px}.tbl.loehne .inp.cell{min-height:44px}.tbl.loehne .inp.cell.stkl{max-width:96px}}
/* Wochenplan : la mosaique defile DANS son cadre */
@media(max-width:620px){.wm-scroll{max-width:100%;overscroll-behavior-x:contain;scroll-snap-type:x proximity;padding-bottom:10px}}
@media(max-width:620px){.wm-grid{grid-template-columns:repeat(7,152px);min-width:max-content;gap:8px}}
@media(max-width:620px){.wm-col{scroll-snap-align:start;padding:9px;min-height:0}.wm-card{height:auto;min-height:132px}}
@media(max-width:620px){.wm-add,.wm-slot{min-height:44px}.wm-del{opacity:1;min-width:44px;min-height:44px}}
/* Wochenplan : barre d outils, recherche/filtres, bandeau Simulation */
@media(max-width:560px){.plan-toolbar>.btn-dark,.plan-toolbar>.btn-ghost,.plan-toolbar>.btn-prim{min-height:44px}}
@media(max-width:560px){.plan-toolbar .conf-pill{flex:1 1 100%;min-height:44px;display:flex;align-items:center;justify-content:center;text-align:center}}
@media(max-width:390px){.plan-toolbar>.btn-dark,.plan-toolbar>.btn-ghost{flex:1 1 100%;justify-content:center}}
@media(max-width:390px){.addweek{flex-wrap:wrap}.addweek .inp{width:100%}.addweek>.btn-ghost{flex:1 1 100%;min-height:44px;justify-content:center}}
@media(max-width:560px){.fsearch-bar{flex-wrap:wrap;row-gap:8px}.fsearch-bar input{flex:1 1 100%;order:-1;min-height:44px}.fsearch-fbtn{min-height:44px}.fsearch-x{width:44px;height:44px}}
@media(max-width:560px){.fsearch-facets select,.fsearch-chk{flex:1 1 100%;min-height:44px}}
@media(max-width:560px){.geld-banner.reihe{padding:10px 12px}.geld-banner.reihe>.grow{display:none}.geld-banner.reihe>.linkbtn{flex:1 1 100%;min-height:44px;text-align:left}}
/* Wochen-Übersicht : premiere colonne figee mais sobre */
@media(max-width:620px){.matrix .stick{min-width:112px;padding:7px 9px;font-size:var(--fs-xs)}.kwcol{min-width:52px;padding:6px 4px}.mcell{min-width:46px;height:44px}.sumcol{min-width:56px;padding:6px}}
/* Wochenbilanz : barres « Stunden pro Funktion » */
@media(max-width:560px){.bar{flex-wrap:wrap;gap:5px 10px}.bar .bl{width:100%}.bar .bt{flex:1 1 auto;min-width:120px}.bar .bv{width:auto;min-width:74px}}
/* actions des .drow au pouce */
@media(max-width:620px){.drow>.linkbtn,.drow>.edp-del{min-height:44px;display:inline-flex;align-items:center}}
/* WhatsApp */
@media(max-width:560px){.wax-phone{padding:14px 12px}.wax-bubble{max-width:100%;margin-left:0}.wax-prog{margin-left:0;flex:1 1 100%;gap:14px}}
@media(max-width:560px){.wax-dbtns .btn-ghost.sm,.wax-dbtns .btn-wa{min-height:44px}.wax-tagz{flex-wrap:wrap}.wax-tagz .btn-ghost.sm{flex:1 1 100%;min-height:44px}}
/* Anträge : boutons de decision au pouce */
@media(max-width:620px){.antrag-btns .ok,.antrag-btns .no{min-height:44px}}
/* ZAHLEN (statistik, verwaltung, projekte, lohn) : cartes sous 620 dans .tbl-wrap aussi, et la carte ne pousse plus le corps (min-width:max-content annule) */
@media(max-width:620px){.tbl-wrap.ts-karten .tbl.tbl-karten,.table-scroll.ts-karten .tbl.tbl-karten{min-width:0}}
.tbl-wrap.ts-karten{overflow:auto}
@media(max-width:620px){.tbl-wrap.ts-karten{overflow:visible;max-height:none}}
@media(max-width:620px){.tbl.tbl-karten td[colspan]{display:block;font-size:var(--fs-sm)}.tbl.tbl-karten tbody tr.st-neg{border-left-color:${C.red}}.tbl.tbl-karten tbody tr.st-neg td{background:transparent}}
.stk .st-aufteilung{grid-column:1/-1}
.stk .st-aufteilung-l{margin:0}
.stk .kf-chip.st-gross{font-size:var(--fs-md);padding:5px 11px}
.stk .kf-lt-akt.st-defz-kopf{margin-bottom:10px}
.kf-item.kf-item-btn{width:100%;text-align:left;font:inherit;color:inherit}
.btn-prim.uk-btn{width:auto;padding:11px 20px;font-size:var(--fs-md)}
@media(max-width:560px){.btn-prim.uk-btn{width:100%}}
.tbl.schmal{max-width:420px}
@media(max-width:620px){.tbl.schmal{max-width:none}}
.ma-punkt{font-weight:900;width:20px;flex:0 0 auto;text-align:center}
.hint.rot{background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600}
[data-theme=dark] .hint.rot{background:#2E1616;color:#E39A96;border-left-color:#E39A96}
.tbl td.rot{color:${C.red}}
[data-theme=dark] .tbl td.rot{color:#E39A96}
.stk .st-pausch.gruen{background:${C.greenSoft};border-color:#CFE3D4;border-left-color:${C.green}}
[data-theme=dark] .stk .st-pausch.gruen{background:#182A1D;border-color:#2C4633;color:#C9DDCE}
.stk .st-pausch-kopf{border-bottom:1px solid ${C.lineSoft};margin-bottom:4px;padding-bottom:6px}
.stk .st-pausch-summe{font-weight:900;font-size:var(--fs-lg)}
.stk .st-pausch-z{padding:4px 0}
.stk .st-pausch .fns{margin-top:6px}
/* FAHRTEN (unterkunft, fahrgemeinschaft, fuhrpark) : cartes « etiquette / valeur » (data-label), formulaire une colonne, pouce dans la carte d Unterkunft */
@media(max-width:620px){
 .tbl.tbl-karten{display:block;min-width:0;width:100%}
 .tbl.tbl-karten thead{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
 .tbl.tbl-karten tbody{display:block}
 .tbl.tbl-karten tbody tr{display:block;border:1px solid ${C.line};border-radius:12px;padding:9px 11px;margin-bottom:8px;background:${C.paper}}
 .tbl.tbl-karten tbody tr:hover td{background:transparent}
 .tbl.tbl-karten tbody td{display:flex;align-items:baseline;justify-content:space-between;gap:10px;border:none;padding:4px 0;text-align:left;overflow-wrap:break-word}
 .tbl.tbl-karten tbody td[data-label]:before{content:attr(data-label);flex:0 0 42%;font-size:var(--fs-xxs);font-weight:900;letter-spacing:.5px;text-transform:uppercase;color:var(--tx-muted)}
 .tbl.tbl-karten tbody td[data-lbl]:before{flex:0 0 42%;display:inline;margin:0}
 .tbl.tbl-karten tbody td:first-child{display:block;font-size:var(--fs-md);font-weight:800;color:${C.ink};padding:0 0 6px;margin-bottom:5px;border-bottom:1px solid ${C.lineSoft}}
 .tbl.tbl-karten tbody td:first-child:before{content:none}
 .tbl.tbl-karten tbody td.r{text-align:right}
 .table-scroll:has(>.tbl.tbl-karten){max-height:none;overflow:visible}
}
[data-theme=dark] .tbl.tbl-karten tbody td:first-child{color:#E7EDF5;border-bottom-color:#28323F}
@media(max-width:560px){.fgrid{grid-template-columns:1fr}.fgrid .f2{grid-column:1/-1}}
@media(max-width:640px){.uk-akt button,.uk-akt .inp{min-height:44px}}
.uk-akt select.inp{width:auto;max-width:100%}
/* 311 . le plancher de l etiquette se pose ICI, et pas plus haut avec celui
   du titre : cette regle vient APRES, a specificite egale, et reposait donc
   le zero. C est le piege du Wortlaut 308, le meme jour et sur le meme
   element. Neuf etiquettes etaient concernees, relevees par le balayage des
   rangees flex apres son calibrage. */
.sec-h>.lbl{display:flex;flex-direction:column;gap:3px;align-items:flex-start;margin:0 0 6px 14px;min-width:min(100%,18ch)}
@media(max-width:760px){.sec-h>.lbl{flex:1 1 100%;margin:0 14px 6px}}
/* KOMMUNIKATION (bestaetigung, durchfuehrung, abwesenheit, antraege, anschlaege, einsatzsteuerung) — la carte suit la grammaire commune ; ici ses complements */
@media(max-width:620px){.tbl.tbl-karten td.abw-md{display:none}.tbl.tbl-karten td.b:first-child{position:static;background:transparent}.table-scroll.ts-karten{background-image:none}}
.fgrid>.lbl:has(textarea.inp.ta){grid-column:1/-1}
.ub-meta>.fns{flex:1 1 100%;min-width:0;overflow-wrap:break-word}
@media(max-width:820px){.ub-btns .btn-wa{min-height:44px;display:inline-flex;align-items:center;box-sizing:border-box}}
@media(max-width:560px){.ub-erf-q{flex-direction:column;align-items:stretch;width:100%}.ub-erf-q .inp{width:100%;min-width:0}.ub-erf-row>.bst-ok,.ub-erf-row>.bst-nein{flex:1 1 100%;justify-content:center}}
.bst-row,.bst-form{gap:10px}
@media(max-width:390px){.bst-row>.bst-ok,.bst-row>.bst-nein,.bst-form>.bst-nein,.bst-form>.bst-later,.kf-lt-akt>.bst-ok,.kf-lt-akt>.bst-nein{flex:1 1 100%;display:inline-flex;align-items:center;justify-content:center}}
/* 01.10.2026 (Wortlaut 308) : cette regle vient APRES le plancher pose plus haut et
   gagnait par l ORDRE, a specificite egale — le plancher n arrivait donc jamais
   jusqu a cette colonne. Meme calcul, pose ici. */
.kf-item-h>.kf-item-g{margin:0;min-width:min(100%,18ch);flex:1 1 auto;overflow-wrap:break-word}
@media(max-width:820px){.antrag-dispo-split{grid-template-columns:1fr}.antrag-dispo-split>.sec:last-child{grid-column:auto}}
.fp-form>.lbl.fbreit{grid-column:1/-1}
.sa-typ{flex-wrap:wrap;max-width:100%}
.an-form-row>.inp.an-grund{flex:1 1 22ch;min-width:0}
@media(max-width:560px){.an-form-row>.inp.an-grund{flex:1 1 100%}.ma-an-f>.linkbtn{min-height:44px;min-width:44px;padding:0 12px;border:1px solid ${C.line};border-radius:11px;display:inline-flex;align-items:center;justify-content:center}}
.adr-liste{flex-basis:100%;min-width:0}
/* PLANUNG (dateien, datencenter, kraftstoff, material, ln, notation) : cartes par ENVELOPPE .table-scroll.tbl-karten (etiquette data-l), rangees de champs, modales nommees, vignettes photo */
/* 29.09.2026 — ECART 5 DU SWEEP, LE CAS MESURE : vingt captures, toutes a
   375 px, toutes sur PLANUNG > Datencenter, sur dix profils et dans les
   deux themes. L enveloppe des cartes est bien celle-ci (DatencenterView
   rend div.table-scroll.tbl-karten > table.tbl) et c est elle qui
   effacait l axe horizontal. Meme correction que pour .ts-karten. */
@media(max-width:620px){.table-scroll.tbl-karten{overflow-x:auto;overflow-y:visible;max-height:none}.tbl-karten .tbl,.tbl-karten .tbl tbody,.tbl-karten .tbl tr,.tbl-karten .tbl td{display:block;width:auto;min-width:0}.tbl-karten .tbl thead{display:none}.tbl-karten .tbl tr{background:#fff;border:1px solid ${C.line};border-left:4px solid ${C.slate2};border-radius:14px;padding:10px 12px;margin-bottom:9px;box-shadow:var(--sh)}.tbl-karten .tbl td{border:none;padding:3px 0;display:flex;gap:11px;align-items:flex-start;text-align:left;white-space:normal;overflow-wrap:break-word;font-size:var(--fs-md)}.tbl-karten .tbl td:before{content:attr(data-l);flex:0 0 38%;max-width:150px;padding-top:3px;color:var(--tx-muted);font-size:var(--fs-xxs);font-weight:900;letter-spacing:.5px;text-transform:uppercase}.tbl-karten .tbl td[colspan]:before{content:none}.tbl-karten .tbl td>*{min-width:0}.tbl-karten .tbl td.b{font-size:var(--fs-lg)}.tbl-karten .tbl td .kf-lt-akt,.tbl-karten .tbl td .inp{flex:1 1 auto;min-width:0}.tbl-karten .tbl td.b:first-child,.tbl-karten .tbl th:first-child{position:static;background:transparent}[data-theme=dark] .tbl-karten .tbl tr{background:#151B24;border-color:#232C39}}
.feld-reihe{align-items:flex-end}
.feld-reihe>.lbl{display:flex;flex-direction:column;gap:4px;margin:0;min-width:0}
@media(max-width:560px){.feld-reihe>.lbl{flex:1 1 100%}.feld-reihe>.lbl .inp{width:100%;max-width:100%}}
.modal.gross{max-width:900px}
.modal.mittel{max-width:760px}
.modal.schmal{max-width:420px}
@media(min-width:641px){.mat-aktion-sheet{max-width:460px}}
.m-actions .btn-prim,.m-actions .btn-ghost{width:auto}
@media(max-width:560px){.modal,.modal.gross,.modal.mittel,.modal.schmal{max-width:100%;max-height:90dvh}.m-actions{flex-direction:column-reverse;align-items:stretch}.m-actions>*{width:100%}}
.pf-foto{display:flex;flex-direction:column;gap:3px;width:120px;max-width:100%;flex:0 0 auto;border:none;background:none;padding:0;text-align:left;cursor:pointer;font-family:inherit;color:inherit}
.pf-foto>span:first-child{display:flex;align-items:center;justify-content:center;width:100%;height:84px;border-radius:10px;overflow:hidden;background:${C.lineSoft}}
.pf-foto>span:first-child img{width:100%;height:100%;object-fit:cover}
/* 29.09.2026 — ECART 3 DU SWEEP : 448 occurrences. Le nom sous la
   vignette de photo etait coupe a 120 px, la largeur de la vignette, sans
   que rien ne le dise. Il descend maintenant sur plusieurs lignes ; un
   nom de fichier sans espace se coupe en dernier recours (break-word,
   jamais anywhere : la boite garde la largeur du plus long mot). */
.pf-foto-n{display:block;max-width:100%;white-space:normal;overflow-wrap:break-word;color:var(--tx-muted)}
.pf-foto-akt{justify-content:flex-start;text-align:left}
.pf-fotos{align-items:flex-start;gap:12px}
.pf-fotos>div{display:flex;flex-direction:column;gap:2px;width:120px;max-width:100%}
[data-theme=dark] .pf-foto>span:first-child{background:#1B222D}
@media(max-width:390px){.pf-foto,.pf-fotos>div{width:calc(50% - 6px)}.pf-foto>span:first-child{height:76px}}
.mat-sheet-kopf{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
.mat-sheet-kopf>div{flex:1 1 160px;min-width:0}
.mat-verf .mat-qr-karte>div{flex:1 1 auto;min-width:0}
.mat-verf .mat-qr-karte>div>b{display:block;overflow-wrap:anywhere}
/* Dokumente-Matrix (Wilfrid 22 h 40) : le nom et le jeton « gesperrt » ne se touchent plus */
.ma-dok-name{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:100%}
.ma-dok-name>.kf-chip{flex:0 0 auto}
/* ---- fin ronde FORMATAGE ---- */

/* 04.09.2026 (ronde RESPONSIVE) — DEUX CLASSES SANS REGLE, posees par
   l ecran Datencenter pendant la ronde (.dz-vorschau-bild /
   .dz-vorschau-pdf) : le banc design.klassen-existieren les signalait, et
   une classe inconnue n echoue pas — elle ne fait RIEN, l apercu s affichait
   sans taille. Regle minimale, dans l esprit de l ecran : l image tient dans
   la modale, le PDF a une hauteur et defile. Si l agent Datencenter rend les
   memes regles dans son css_manquant, NE PAS les poser deux fois. */
.dz-vorschau-bild{display:block;width:100%;max-width:100%;max-height:60vh;object-fit:contain;
  border-radius:12px;border:1px solid ${C.line};background:${C.paper}}
.dz-vorschau-pdf{display:block;width:100%;height:min(62vh,560px);border-radius:12px;border:1px solid ${C.line};background:${C.paper}}
@media(max-width:560px){.dz-vorschau-bild{max-height:52vh}.dz-vorschau-pdf{height:min(56vh,420px)}}

/* ============================================================
   04.09.2026 (20 h 25) · RONDE RESPONSIVE — LA COQUILLE (agent SHELL)
   Wilfrid : « rends d urgence toute l application mobile responsive,
   c est tres tres moche ».

   Ce bloc est le DERNIER de la feuille : a specificite egale il gagne la
   cascade, donc il corrige sans avoir a reecrire les blocs anciens. Il ne
   touche QUE la coquille — tiroir, barre du haut, .content, modales,
   toasts, choix du profil. Les vues ont leurs propres agents.

   Ce qui existait deja et qu on COMPLETE (jamais double) : le tiroir
   .side.open + son voile .side-ov + le bouton .burger (bloc
   @media(max-width:1020px) plus haut), le repli de .sec-h a 760, le
   repli de .drow .w150 a 620, .table-scroll, .kf-lt-akt.
   ============================================================ */

/* -- Le voile du tiroir porte enfin son nom de maison. .side-ov garde ses
      regles (fond, animation) ; .side-schleier dit CE QUE C EST : l ecran
      sombre qui ferme le tiroir au toucher. Les deux classes voyagent
      ensemble sur le meme element. -- */
.side-schleier{position:fixed;inset:0;z-index:8500;touch-action:none;overscroll-behavior:contain}
@media(min-width:1021px){.side-schleier{display:none}}

/* -- Tiroir (drawer) : largeur de la maison + defilement interne. Sous 820 px
      il ne prend jamais plus de 86 % de l ecran ni plus de 320 px, et c est le
      tiroir qui defile, pas la page derriere (le corps est verrouille par la
      coquille, App.jsx). -- */
@media(max-width:820px){
  .side.no-print{width:min(86vw,320px);max-width:320px;overscroll-behavior:contain}
  .side-nav{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
  .side-foot{position:relative;z-index:1}
  /* deux colonnes de tuiles entre 420 et 820 px (une seule sous 420, bloc V19) */
  .kpis,.kpis.big{grid-template-columns:repeat(2,minmax(0,1fr))}
  /* loi du pouce dans les en-tetes et les rangees d actions */
  .sec-act .btn,.sec-act .btn-ghost,.sec-act .btn-prim,.sec-act button{min-height:44px;display:inline-flex;align-items:center;justify-content:center}
  .kf-lt-akt>button,.kf-lt-akt>.btn,.kf-lt-akt>.btn-ghost,.kf-lt-akt>.btn-prim{min-height:44px}
}

/* -- Telephone (<=560) : la coquille entiere. -- */
@media(max-width:560px){
  /* 1 · BARRE DU HAUT — le titre sur UNE ligne avec ellipse, les outils au
        pouce. Les doublons (.m-dup) sont caches a 640 : ils vivent dans le
        pied du tiroir. La cloche reste, et le selecteur de langue AUSSI
        (n439 : « la langue reste atteignable sur telephone »).
        30.09.2026 — il lisait « Deuts » : 60 px pour une langue qui en
        demande 80 (mesure a 375 px, la plus longue des six). Sa borne suit
        maintenant la police, et la barre garde sa place (224 px sur 343). */
  .mainbar{padding:8px 10px;gap:6px;row-gap:6px}
  .mainbar-t{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-lg)}
  .mainbar-tools{gap:5px;flex:0 0 auto;margin-left:auto}
  .burger,.mainbar .mbt{width:44px;height:44px;min-width:44px;min-height:44px;font-size:var(--fs-xl)}
  .burger{font-size:var(--fs-2xl)}
  .mainbar .mbt-lang{min-height:44px;max-width:calc(6.5em + 24px);padding:0 4px;font-size:var(--fs-xs);text-align:center}
  .mainbar .nbell{width:44px;height:44px;min-width:44px;min-height:44px}
  .mainbar .nbell-wrap{flex:0 0 auto}

  /* 2 · LE CONTENU — 10 px de marge, aucune largeur minimale.
        (!important : le bloc @media(max-width:1020px) en pose deja un.) */
  /* 29.09.2026, P3 — LA BARRE MOBILE EST FIXE : LE CONTENU LUI FAIT PLACE.
     44 px de bas de page etaient justes tant que rien ne flottait au-dessus.
     La barre de quatre plus Mehr (regle 4A.5) se pose en position:fixed sur
     la zone sure : sans cette place, la derniere ligne de chaque ecran vit
     SOUS la barre, lisible nulle part et cliquable nulle part. La valeur est
     nommee (--mobbar-raum, bloc ANKER-P3-COQUE) et non recopiee, pour qu une
     barre plus haute ne laisse pas cette regle derriere elle. Le !important
     etait deja la et le reste : le bloc @media(max-width:1020px) en pose un. */
  .content{padding:10px 10px calc(var(--mobbar-raum) + var(--sicher-unten))!important;min-width:0;max-width:100%;overflow-x:hidden}
  .sec{margin-bottom:12px;border-radius:14px;min-width:0}
  .sec-b{padding:11px 12px}
  .sec-sub{padding:9px 12px 0}
  .sec-n{padding:8px 10px;min-width:32px}
  .sec-t{padding:8px 10px;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
  .sec-h{flex-wrap:wrap;row-gap:4px;align-items:center}
  .sec-act{margin-left:auto;padding-right:10px}

  /* 3 · TABLEAUX — un cran plus petit, et le bord dit qu on peut faire
        glisser (degrade blanc fixe + ombre qui ne se montre que du cote ou
        il reste du tableau : c est le defilement lui-meme qui la revele). */
  .tbl{font-size:var(--fs-sm)}
  .tbl th,.tbl td{padding:6px 7px}
  .table-scroll,.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;
    background-image:linear-gradient(90deg,${C.card} 34%,rgba(255,255,255,0)),
      linear-gradient(90deg,rgba(255,255,255,0),${C.card} 66%),
      radial-gradient(farthest-side at 0 50%,rgba(26,39,56,.16),rgba(26,39,56,0)),
      radial-gradient(farthest-side at 100% 50%,rgba(26,39,56,.16),rgba(26,39,56,0));
    background-position:0 0,100% 0,0 0,100% 0;background-repeat:no-repeat;
    background-size:34px 100%,34px 100%,13px 100%,13px 100%;
    background-attachment:local,local,scroll,scroll}
  [data-theme=dark] .table-scroll,[data-theme=dark] .tbl-wrap{
    background-image:linear-gradient(90deg,#1B222D 34%,rgba(27,34,45,0)),
      linear-gradient(90deg,rgba(27,34,45,0),#1B222D 66%),
      radial-gradient(farthest-side at 0 50%,rgba(0,0,0,.5),rgba(0,0,0,0)),
      radial-gradient(farthest-side at 100% 50%,rgba(0,0,0,.5),rgba(0,0,0,0))}

  /* 4 · LISTES ET LIGNES — tout replie, rien ne se comprime a 29 px. */
  .kf-item-h{flex-wrap:wrap;row-gap:6px;min-width:0}
  .kf-item-h>*{min-width:0}
  .kf-lt-akt{flex-wrap:wrap;gap:8px}
  .kf-lt-akt>button:only-child,.kf-lt-akt>.btn:only-child,
  .kf-lt-akt>.btn-ghost:only-child,.kf-lt-akt>.btn-prim:only-child{width:100%;justify-content:center}

  /* 5 · FORMULAIRES — l etiquette AU-DESSUS, le champ pleine largeur, sauf
        les largeurs nommees courtes (une quantite, une heure, une date). */
  .lbl{display:block;width:100%}
  .inp,select.inp,textarea.inp{width:100%;max-width:100%}
  .inp.w-menge,.inp.w-zeit,.inp.w-datum,.inp.w-monat{width:auto;max-width:100%}

  /* 6 · MODALES ET BOITE frage() — la boite de la maison (Bestaetigen) porte
        sa largeur EN LIGNE (92vw) : seul !important la ramene dans l ecran. */
  .modal-bg{padding:8px;align-items:flex-end}
  .modal-bg>.modal,.modal-bg[role=dialog]>.modal{width:calc(100vw - 16px)!important;max-width:calc(100vw - 16px)!important;
    max-height:90dvh;display:flex;flex-direction:column;border-radius:18px}
  .modal-h{flex:0 0 auto}
  .modal-b,.modal-bg[role=dialog]>.modal>div:not(.modal-h):not(.m-actions){flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
  /* 30.09.2026 : ICI .modal-b devient le defileur ; son air haut est donc
     ce que ses en-tetes colles doivent couvrir (.sd-kopf, .iv-kopf). Au
     bureau le defileur est la carte .modal, sans rembourrage : rien a
     couvrir, et le decalage reste a zero. */
  .modal-b{--modal-b-klebt:var(--modal-b-oben)}
  .modal>.m-actions,.modal .m-actions{flex:0 0 auto;flex-direction:column;align-items:stretch;gap:8px;margin-top:12px}
  .m-actions>button,.m-actions .btn,.m-actions .btn-ghost,.m-actions .btn-prim{width:100%;min-width:0;min-height:44px;justify-content:center}
  .modal .inp,.modal>.inp,.modal textarea.inp{width:100%;max-width:100%}
  .modal>.inp,.modal>.filebtn.full{width:calc(100% - 24px)}
  .modal>.inp,.modal>.row2,.modal>.hint,.modal>.filebtn,.modal>.linkbtn,.modal>.lbl{margin-left:12px;margin-right:12px}

  /* 7 · TOASTS — en bas, pleine largeur : sur 390 px une phrase de 60 signes
        collee a droite sortait de l ecran. */
  .toasts{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));align-items:stretch}
  .toast{width:100%;text-align:center}

  /* 8 · PROFIL WAEHLEN — une carte par ligne, cibles au pouce. */
  .pw-panel{margin:0 10px;padding:24px 14px 18px}
  .pw-grid{grid-template-columns:1fr}
  .pw-tile{min-height:64px}
  .pw-out{min-height:44px}
}

/* -- Petit telephone (<=390) : le grand chiffre descend d un cran, sinon il
      replie au milieu d un montant. -- */
@media(max-width:390px){
  .kv{font-size:var(--fs-xl)}
  .kv.long{font-size:var(--fs-lg)}
  .mainbar-tools{gap:4px}
}
/* ---- fin ronde RESPONSIVE · coquille ---- */

/* ===================================================================
   V25 · LA LANGUE DE DESIGN PREMIUM DE LA MAISON — 05.09.2026
   Wilfrid, 08 h : « les couleurs sont deja bonnes, mais le rendu doit
   etre plus premium partout ; tout doit etre plus raffine, plus luxueux
   — et mobile responsive ».

   LA PALETTE NE BOUGE PAS. Ce bloc ne pose aucune couleur neuve en theme
   clair : il pose la MATIERE — espacements, rayons, ombres, bordures,
   transitions — sous forme de jetons, puis met a niveau les composants de
   base partages et comble les surfaces qui n avaient pas de pendant sombre.

   POURQUOI IL VIT A LA FIN : a specificite egale, la derniere declaration
   gagne. C est ce qu on veut pour une FINITION (ombre, cadence, etat) et
   c est exactement pourquoi ce bloc ne touche JAMAIS une propriete que les
   rondes responsive posent plus haut — padding de .sec-b, largeur des
   champs, hauteurs au pouce, rayons du telephone. Le telephone garde le
   dernier mot.

   Trois valeurs sont EPINGLEES par des bancs et ne bougent pas :
   .sec-b{padding:17px 20px}, le degrade clair de .sec-h, et la derniere
   couleur de .sec-t (#1A2738). On ne les redeclare pas ici.

   Reference : docs/AUTOPILOT/V10/DESIGN-PREMIUM-2026-09-05.md
   (Rappel propre a ce fichier : aucun backtick dans un commentaire.)
   =================================================================== */
:root{
 /* Espacement — 4 / 8 / 12 / 16 / 24 / 32 / 48. Sept paliers, pas un de plus. */
 --sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-4:16px;--sp-5:24px;--sp-6:32px;--sp-7:48px;
 /* Rayons — le petit (pose SUR une surface), l objet courant, le contenant. */
 --r-s:10px;--r-m:14px;--r-l:20px;
 /* Ombres — trois niveaux doux, teintes ENCRE : du noir pur sur de l ivoire
    rend une ombre grise et sale. Deux couches chacune — un contact serre qui
    pose l objet, une diffusion large qui le souleve. Une seule couche donne
    un carton decoupe ; deux donnent un objet. */
 --sh-1:0 1px 2px rgba(26,39,56,.05);
 --sh-2:0 1px 2px rgba(26,39,56,.04),0 8px 24px rgba(26,39,56,.07);
 --sh-3:0 2px 6px rgba(26,39,56,.05),0 24px 56px rgba(26,39,56,.14);
 /* Mouvement — 170 ms pour ce qu on touche, 220 ms pour ce qui apparait.
    Ease-out : un mouvement qui demarre vite et finit doux est un objet ;
    un mouvement lineaire est une machine. */
 --tr:170ms cubic-bezier(.2,.7,.3,1);
 --tr-slow:220ms cubic-bezier(.2,.7,.3,1);
 /* Bordures — 1 px de la palette. Jamais #ddd, #ccc ni rgba(0,0,0,.1) :
    un gris froid sur l ivoire de la maison se voit comme une tache. */
 --bd:1px solid ${C.line};--bd-soft:1px solid ${C.lineSoft};--bd-strong:1px solid #E2D9C8;
 /* L anneau de focus et la cible du pouce. */
 --ring:0 0 0 3px rgba(176,137,60,.22);--tap:44px;
 /* Deux jetons etaient DEMANDES par la feuille sans avoir jamais ete definis
    (.wax-tage lit var(--card), .wax-tagst.st-bestaetigt lit var(--green)).
    Une declaration dont la variable n existe pas est simplement jetee par le
    navigateur, sans erreur et sans trace : le fond et la couleur ne sont
    jamais arrives. Ils existent desormais, dans les deux themes. */
 --card:${C.card};--green:${C.green};
 /* ===============================================================
    LES TROIS JETONS DU TEXTE (29.09.2026, sweep visuel du 29.09,
    ecart 2 de docs/UPDATES-13/BILD-SWEEP-releve.md).

    CE QUI ETAIT MESURE. La feuille peignait son texte secondaire avec
    DEUX valeurs de la palette, les memes dans les deux themes :
    C.body (#45505F) et C.slate (#5F656F). Sur l ivoire de la maison
    elles rendent 7,72:1 et 5,53:1 — la loi est tenue. Sur les fonds
    du theme sombre, qui eux ont bien change, elles rendent 1,95:1 a
    3,00:1. Le sweep a compte 222 ecrans sur 252 chez master, et les
    fautifs se repetaient d un ecran a l autre : ce n etait pas une
    page, c etaient DEUX JETONS qui traversent toute l application.

    POURQUOI UNE VARIABLE ET PAS UNE REGLE SOMBRE DE PLUS. Ajouter
    240 regles [data-theme=dark] aurait double la surface a maintenir
    et laisse la 241e naitre fausse. Un jeton se declare une fois par
    theme et suit l element ou qu il aille — c est le point 1 de la
    charte 4B pris au mot : la couleur vient du theme, et d elle
    seule. Les valeurs sombres sont choisies contre le fond le PLUS
    CLAIR du theme sombre (#1B222D, la carte), donc elles tiennent
    aussi sur #141922, #151B24, #10151D, #232C39 et #28323F.

    --tx-gold NE CHANGE PAS avec le theme, et c est voulu : il n est
    employe que par des regles qui posent elles-memes leur fond pale
    dans le meme bloc. Le jeton ne peut donc jamais atterrir sur une
    surface sombre. L or de la MARQUE (C.prim, les liserés, les
    degrades, le logo du boot) n est pas touche : seul l or qui porte
    du TEXTE devient lisible.

    Cinq regles gardent leur couleur litterale parce que leur fond
    clair est FIGE (aucune regle sombre ne le retourne) : .lg-lang,
    .st-big.n, .kf-ocr.laeuft, .dok-hinweis, .dok-zahl. Un jeton qui
    s eclaircit en sombre y peindrait du gris clair sur du creme.

    Garde : src/__tests__/charte4b.sweep-29-09.test.js
    =============================================================== */
 --tx-body:${C.body};--tx-muted:${C.slate};--tx-gold:#6F5926;
}
[data-theme=dark]{
 /* En sombre on ne DIFFUSE pas, on eclaire le bord : la lumiere vient du
    haut. Une grosse ombre noire sur un fond noir est invisible et coute du
    GPU pour rien. */
 --sh-1:0 1px 2px rgba(0,0,0,.28);
 --sh-2:0 1px 2px rgba(0,0,0,.30),0 8px 22px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.05);
 --sh-3:0 2px 6px rgba(0,0,0,.35),0 24px 52px rgba(0,0,0,.50),inset 0 1px 0 rgba(255,255,255,.06);
 --bd:1px solid #28323F;--bd-soft:1px solid #242E3B;--bd-strong:1px solid #3A4656;
 --ring:0 0 0 3px rgba(212,188,133,.26);
 --card:#1B222D;--green:#8FD19E;
 /* Texte secondaire du theme sombre. Mesure contre #1B222D, le fond le
    plus clair du theme : 5,84:1 pour le courant, 6,34:1 pour le
    libelle. Ils restent un cran SOUS le texte principal (#D8DFE9,
    11,92:1), pour que la hierarchie se voie encore. */
 --tx-body:#A4AFBE;--tx-muted:#9AA4B2;
}
/* Le papier est blanc dans les deux themes. Sans ce retour, imprimer
   depuis le theme sombre poserait du gris clair sur du blanc. Ce bloc
   vient APRES [data-theme=dark] : a specificite egale, c est l ordre
   qui tranche, et il doit gagner. */
@media print{:root,[data-theme=dark]{--tx-body:${C.body};--tx-muted:${C.slate};--tx-gold:#6F5926}}

/* — FOCUS : l anneau se voit sur TOUTE cible, carte cliquable comprise. — */
:focus-visible{outline:2px solid ${C.prim};outline-offset:2px;border-radius:8px}
[data-theme=dark] :focus-visible{outline-color:${C.primSoft}}

/* — BOUTONS : une seule cadence, un seul ecrasement, un seul desactive.
     L etat actif ne change JAMAIS de couleur — il ecrase, c est tout. — */
.btn-dark,.btn-ghost,.btn-prim,.linkbtn,.iconbtn,.chip-pick{
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr),background var(--tr),color var(--tr)}
.btn-ghost{box-shadow:var(--sh-1)}
.btn-ghost:hover:not(:disabled){box-shadow:var(--sh-2)}
.btn-dark:active:not(:disabled),.btn-ghost:active:not(:disabled),.btn-prim:active:not(:disabled){
 transform:translateY(0) scale(.985)}
.btn-dark:disabled,.btn-ghost:disabled,.btn-prim:disabled,.linkbtn:disabled,.iconbtn:disabled{
 opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}

/* — CHAMPS : anneau de focus plus net, invite discrete, desactive LISIBLE
     (on baisse le FOND, jamais l opacite du texte : un champ verrouille doit
     encore se lire — c est souvent sa valeur qui compte). — */
.inp:focus{box-shadow:var(--ring)}
.inp::placeholder{color:${C.slate2};opacity:1}
.inp:disabled,.inp[readonly]{background:${C.lineSoft};color:var(--tx-muted);cursor:not-allowed}
[data-theme=dark] .inp:disabled,[data-theme=dark] .inp[readonly]{background:#161C26;color:#9AA6B4}
.lbl{}

/* — SURFACES : la carte se pose, le panneau se souleve d un cran au survol. — */
.sec{box-shadow:var(--sh-2);transition:box-shadow var(--tr-slow),border-color var(--tr-slow)}
.sec:hover{box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 36px rgba(26,39,56,.10)}
[data-theme=dark] .sec:hover{box-shadow:var(--sh-2)}
.kpi,.kf-item,.kf-saldo,.mcard{box-shadow:var(--sh-2)}
.kf-item{transition:box-shadow var(--tr),border-color var(--tr),transform var(--tr)}

/* — BANDEAUX : un bandeau est DANS la carte, pas SUR elle. Donc jamais
     d ombre — sinon l ecran devient un empilement de boites et l oeil ne
     sait plus quel niveau il regarde. — */
.hint,.warnrow,.errbox,.befund-sek{box-shadow:none}
/* 05.09 (correction) : le lisere gauche pose ici sur TOUS les .hint doublait
   le lisere PORTEUR DE SENS de .hint.orange et .hint.rot — un bandeau neutre
   ne signale rien, il informe. Seule la respiration reste. */
.hint{line-height:1.55}
/* Le fond de .hint restait CREME en theme sombre — aucune regle ne le
   reprenait : gris sur beige, soit environ 2,9:1. */
[data-theme=dark] .hint{background:#161C26;color:#9AA6B4}

/* — ETAT VIDE : une forme, pas une phrase perdue au milieu du blanc. — */
.empty{border:1.5px dashed ${C.line};border-radius:var(--r-m);padding:var(--sp-5);line-height:1.55}
.empty-ic{display:block;font-size:var(--fs-4xl);line-height:1;opacity:.45;margin-bottom:var(--sp-2)}
[data-theme=dark] .empty-ic{opacity:.55}

/* — CHARGEMENT : le squelette DIT la forme du contenu. Trois barres de
     largeurs differentes valent mieux qu une roue qui tourne — l oeil sait
     deja ou regarder quand les donnees arrivent. Le balayage s arrete sous
     prefers-reduced-motion (garde globale posee plus haut dans ce fichier). — */
.skel{position:relative;overflow:hidden;background:${C.lineSoft};border-radius:var(--r-s)}
.skel:after{content:"";position:absolute;inset:0;
 background:linear-gradient(90deg,transparent,rgba(255,255,255,.62),transparent);
 transform:translateX(-100%);animation:skelZug 1.4s ease-in-out infinite}
@keyframes skelZug{to{transform:translateX(100%)}}
.skel-z{height:12px;margin-bottom:var(--sp-2)}
.skel-z.lang{width:100%}.skel-z.mittel{width:72%}.skel-z.kurz{width:44%}
.skel-kreis{width:36px;height:36px;border-radius:50%}
.skel-karte{background:${C.card};border:var(--bd);border-radius:var(--r-m);
 padding:var(--sp-4);box-shadow:var(--sh-2);display:flex;flex-direction:column;gap:var(--sp-2)}
[data-theme=dark] .skel{background:#232D3A}
[data-theme=dark] .skel:after{background:linear-gradient(90deg,transparent,rgba(255,255,255,.09),transparent)}

/* — PASTILLES : une seule forme dans toute la maison. Des capitales serrees
     se collent ; +.04em, c est la difference entre un jeton et une tache. — */
.wchip,.kf-chip,.stpill,.tagfn{line-height:1.4}
.stpill,.tagfn{border-radius:999px}
[data-theme=dark] .stpill.g{background:#1E3524;color:#8FD19E}
[data-theme=dark] .stpill.r{background:#2A1614;color:#E39A96}

/* — LE FAIT CHIFFRE ET LE TIROIR DE BEFUND gardaient leurs fonds cremes en
     theme sombre : aucune regle ne les reprenait. Une surface sans pendant
     sombre n est pas un oubli, c est un defaut — elle rend creme sur du
     charbon. — */
[data-theme=dark] .wfakt{background:#161C26;border-color:#28323F}
[data-theme=dark] .wfakt .k,[data-theme=dark] .wfakt .r{color:#9AA6B4}
[data-theme=dark] .wfakt .v{color:#CDD6E2}
[data-theme=dark] .wfakt.gut{background:#16261A;border-color:#2A4230}
[data-theme=dark] .wfakt.gut .v{color:#8FD19E}
[data-theme=dark] .wfakt.warn{background:#2E2213;border-color:#453320}
[data-theme=dark] .wfakt.warn .v{color:#D9A05B}
[data-theme=dark] .wfakt.schlecht{background:#2A1614;border-color:#432420}
[data-theme=dark] .wfakt.schlecht .v{color:#E39A96}
[data-theme=dark] .befund-sek{background:#161C26;border-left-color:#5A6675}
[data-theme=dark] .befund-kopf,[data-theme=dark] .befund-zeile{color:#9AA6B4}
[data-theme=dark] .befund-zeile b{color:#E4EAF2}
[data-theme=dark] .befund-kopf .n{background:#1B222D;border-color:#2E3947;color:#9AA6B4}
[data-theme=dark] .befund-sek.verboten{background:#2A1614;border-left-color:#E39A96}
[data-theme=dark] .befund-sek.verboten .befund-kopf{color:#E39A96}
[data-theme=dark] .befund-sek.warnung{background:#2E2213;border-left-color:#D9A05B}
[data-theme=dark] .befund-sek.warnung .befund-kopf{color:#D9A05B}

/* — TABLEAUX : le filet de la derniere ligne pendait dans le vide. — */
.tbl th{}
.tbl tbody tr:last-child td{border-bottom:0}
/* ---- fin V25 · langue de design premium ---- */
/* == ANKER-MA-A == app mitarbeiter — premium 05.09 ==================
   L ECRAN DU SALARIE, EN MATIERE. Rien de ce qui est DIT ne change :
   memes onglets, memes cartes, memes mots, meme ordre des choses. Ce qui
   change, c est la matiere — surfaces, ombres teintees encre, un seul
   rayon par surface, chiffres alignes, etiquettes larges, titres serres,
   cibles au pouce, et un pendant sombre pour chaque surface qui restait
   creme.
   TROIS DEFAUTS MESURES SE REPARENT ICI :
     1. .mc-team-meldung — le bloc ou le Sakra declare qui etait vraiment
        la — n avait AUCUNE regle dans toute la feuille : il tombait nu au
        milieu de la carte, sans fond, sans retrait, sans marge ;
     2. .today-dot et le chiffre du jour courant portaient du BLANC sur
        l or de la maison : 3,2:1, sous le plancher de 4,5:1 ;
     3. six surfaces de cet ecran (.antr-btns, .antr-list, .st-chip,
        .btn-notif, .mc-sakra, .ma-nurlesen) n avaient pas de pendant
        sombre : elles rendaient creme sur du charbon.
   Ce bloc ne touche AUCUNE propriete posee par les rondes responsive plus
   haut (padding de .sec-b, hauteurs au pouce, largeurs de champs, barre
   d onglets) ; ses media queries sont en FIN de bloc — le telephone garde
   le dernier mot.
   (Rappel propre a ce fichier : aucun backtick dans un commentaire.) */
/* 1 · LA BARRE DU HAUT — un titre d ecran se lit, il ne crie pas ; le 900
   appartient au chiffre et a la pastille (langue de design, regle 8). */
.ma-name{font-weight:600;line-height:1.2}
.ma-sub{}
.mahead{box-shadow:0 1px 0 rgba(194,154,75,.22),0 10px 26px rgba(12,24,38,.22)}
[data-theme=dark] .mahead{box-shadow:0 1px 0 rgba(194,154,75,.14),0 8px 22px rgba(0,0,0,.45)}
.ma-nurlesen{box-shadow:none}
.ma-nurlesen b{font-weight:800}
.ma-nurlesen span{line-height:1.55}
[data-theme=dark] .ma-nurlesen{background:#1F1B12;border-color:#3E3620;color:#E4EAF2}
[data-theme=dark] .ma-nurlesen span{color:#BCB49C}
/* 2 · LE CHIFFRE COMPARABLE EST A CHASSE FIXE : un decompte qui change de
   largeur a chaque seconde fait sauter la ligne entiere. */
.ma-hsum,.next-count,.gh-v,.gh-m,.mday-date b,.acc i,.vd-d,.mc-team-row{font-variant-numeric:tabular-nums}
.gh-l{}
.gh-v{line-height:1.05}
.gh-m{line-height:1.5}
/* 3 · LA CARTE DE LA PROCHAINE SCHICHT flotte : deux couches d ombre
   ENCRE, jamais du noir pur. */
.next-card{border-radius:var(--r-l);box-shadow:0 2px 6px rgba(26,39,56,.10),0 20px 44px rgba(26,39,56,.20)}
.next-top{flex-wrap:wrap;row-gap:4px}
.next-kick{line-height:1.3}
.next-main b{line-height:1.25;min-width:0;overflow-wrap:break-word}
.next-psa{border-radius:var(--r-s);line-height:1.55;box-shadow:none}
/* 4 · LE JOUR, SA CARTE, SES BANDEAUX. Une carte porte UN rayon ; ce qui
   est pose sur elle en porte un plus petit. Un bandeau est DANS la carte,
   pas SUR elle : jamais d ombre. */
.mday-h{padding:var(--sp-1) 2px var(--sp-2)}
.mday-date{border:var(--bd);border-radius:var(--r-s);box-shadow:var(--sh-1)}
.mday-date b{}
.mday-name{font-weight:800}
/* Blanc sur or = 3,2:1 (plancher de la maison 4,5:1, sonde a9-r01). Meme
   or, meme pastille — l encre de la maison a la place du blanc. */
.today-dot{color:#221A08}
.mday.today .mday-date b,.mday.today .mday-date em{color:#221A08}
.mcard{border-radius:var(--r-m);transition:box-shadow var(--tr),border-color var(--tr),transform var(--tr)}
.mcard:hover{box-shadow:0 2px 6px rgba(26,39,56,.06),0 16px 38px rgba(26,39,56,.12)}
.mc-t{flex-wrap:wrap;row-gap:4px}
.mc-t b{font-weight:700;line-height:1.25;min-width:0;overflow-wrap:break-word}
.mc-line,.mc-kollegen,.mc-k{line-height:1.5;overflow-wrap:break-word}
.mc-hinweis,.mc-sakra,.mc-ln{box-shadow:none;border-radius:var(--r-s);line-height:1.5}
.mc-hinweis{line-height:1.55}
.frei-strip,.autochip,.notfall{box-shadow:none;line-height:1.5}
.fs-l{}
.fs-day{}
/* LE BLOC DU SAKRA (.mc-team-meldung, la ou il declare qui etait vraiment
   la) n avait AUCUNE regle dans toute la feuille : il tombait nu au milieu
   de la carte. C est un bandeau — fond doux, liseret d etat, aucune ombre. */
.mc-team-meldung{margin-top:var(--sp-2);padding:var(--sp-2) var(--sp-3);
 border-radius:var(--r-s);background:${C.lineSoft};border-left:3px solid ${C.prim};box-shadow:none}
.mc-team-meldung>.fns{line-height:1.55;margin-bottom:var(--sp-1)}
.mc-team-row{overflow-wrap:break-word}
[data-theme=dark] .mc-team-meldung{background:#161C26;border-left-color:${C.primSoft}}
[data-theme=dark] .mc-team-row{border-bottom-color:#242E3B}
[data-theme=dark] .mc-sakra{background:#28220F;color:#E4C98D}
[data-theme=dark] .mc-sakra.self{background:linear-gradient(135deg,#3A2D12,#6E5219);color:#F4E8CD}
/* 5 · LES SIX ETATS SUR LES CIBLES DE CET ECRAN. L etat actif ECRASE, il
   ne change jamais de couleur ; le desactive baisse l opacite sans jamais
   couper les evenements (le lecteur d ecran garde le mot). */
.acc{border-radius:var(--r-s);transition:background var(--tr),color var(--tr)}
.acc .chev{transition:transform var(--tr)}
.acc-list li{line-height:1.55}
.anw{border-width:1px;transition:background var(--tr),border-color var(--tr),color var(--tr)}
.anw:active:not(:disabled){transform:scale(.97)}
.anw:disabled{opacity:.45;cursor:not-allowed}
.btn-ics,.btn-notif{border-radius:var(--r-m);line-height:1.3}
.btn-ics{box-shadow:0 1px 2px rgba(26,39,56,.06),0 8px 20px rgba(176,137,60,.28)}
.btn-notif{border:var(--bd);box-shadow:var(--sh-1)}
.btn-ics small,.btn-notif small{line-height:1.4}
.btn-problem{border-width:1px;border-radius:var(--r-m);transition:background var(--tr),border-color var(--tr)}
.cbtn,.cok,.cbar-hint{border-radius:var(--r-m)}
.cbtn{box-shadow:0 2px 6px rgba(26,39,56,.08),0 14px 32px rgba(55,110,68,.26)}
.cbar-hint{border-width:1px;line-height:1.5;box-shadow:var(--sh-1)}
.sa-typ button{border-radius:var(--r-s);transition:background var(--tr),border-color var(--tr),color var(--tr)}
.btn-ics:active:not(:disabled),.btn-notif:active:not(:disabled),.cbtn:active:not(:disabled),
.btn-problem:active:not(:disabled),.sa-typ button:active:not(:disabled){transform:translateY(0) scale(.985)}
.btn-ics:disabled,.btn-notif:disabled,.btn-problem:disabled,
.sa-typ button:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
[data-theme=dark] .btn-notif{background:#1B222D;border-color:#303C4C;color:#D8DFE9}
[data-theme=dark] .btn-notif.on{border-color:#4F8760;color:#8FD19E}
[data-theme=dark] .sa-typ button{background:#1B222D;border-color:#303C4C;color:#AEB9C6}
/* 6 · LES DEMANDES — huit tuiles, une liste, une pastille d etat. Aucune
   d elles n avait de pendant sombre : blanc creme sur charbon. */
.antr-btns button{border:var(--bd);border-radius:var(--r-m);box-shadow:var(--sh-1);
 transition:transform var(--tr),border-color var(--tr),box-shadow var(--tr)}
.antr-btns button:hover:not(:disabled){box-shadow:var(--sh-2)}
.antr-btns button:active:not(:disabled){transform:translateY(0) scale(.985)}
.antr-btns button:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.antr-btns span{line-height:1.3;overflow-wrap:break-word}
.antr-separated button small{line-height:1.4}
.antr-list{border:var(--bd);border-radius:var(--r-l);box-shadow:var(--sh-2)}
.antr-item{border-bottom:var(--bd-soft)}
.antr-item b{font-weight:700}
.antr-detail{line-height:1.5;overflow-wrap:break-word}
.st-chip{border-radius:999px;line-height:1.4}
[data-theme=dark] .antr-btns>button{background:#1B222D;border-color:#28323F}
[data-theme=dark] .antr-btns span{color:#D8DFE9}
[data-theme=dark] .antr-list{background:#151B24;border-color:#232C39}
[data-theme=dark] .antr-item{border-bottom-color:#232C39}
[data-theme=dark] .antr-detail{color:#8D99A8}
[data-theme=dark] .st-chip.eingereicht{background:#2E2213;color:#D9A05B}
[data-theme=dark] .st-chip.genehmigt{background:#16261A;color:#8FD19E}
[data-theme=dark] .st-chip.abgelehnt{background:#2A1614;color:#E39A96}
/* 7 · LE PROFIL — photo, donnees, nachweise, disponibilites. */
.prof-photo{flex-wrap:wrap;gap:var(--sp-4)}
.prof-row{border-bottom:var(--bd-soft)}
.prof-row span{}
.prof-row b{font-weight:700;min-width:0;overflow-wrap:break-word}
.verf-day{border-width:1px;border-radius:var(--r-s);
 transition:background var(--tr),border-color var(--tr),transform var(--tr)}
.verf-day:active:not(:disabled){transform:scale(.97)}
.verf-day:disabled{opacity:.45;cursor:not-allowed}
.vd-w{}
.soc{border-radius:var(--r-m);box-shadow:var(--sh-1);
 transition:transform var(--tr),box-shadow var(--tr),filter var(--tr)}
.soc:hover{box-shadow:var(--sh-2)}
.soc:active{transform:translateY(0) scale(.985)}
/* 8 · LE CHAT DU SALARIE — la bulle se pose, elle ne flotte pas. (Portee
   au .maapp : la bulle appartient AUSSI au territoire Kommunikation.) */
.maapp .bub{box-shadow:0 1px 2px rgba(26,39,56,.06)}
.maapp .bub-t{line-height:1.5}
.chat-note{line-height:1.5}
/* 9 · LES FICHES DU PROFIL (vehicule, logement, covoiturage) : les faits
   se lisent, ils ne se serrent pas. */
.uk-fakten>span{border:var(--bd-soft);line-height:1.5;overflow-wrap:break-word}
/* 10 · LA COLONNE DU TELEPHONE SUR UN GRAND ECRAN. Entre 621 et 899 px
   l app tient dans 520 px au milieu d une page vide : on lui donne son
   bord, comme a un appareil pose sur la table. */
@media(min-width:621px) and (max-width:899px){
 .maapp{border-left:var(--bd);border-right:var(--bd);box-shadow:var(--sh-2)}
}
/* 11 · LE DOIGT N A PAS DE SURVOL : un deplacement au :hover reste colle
   apres le tap et fait vibrer la carte sous le pouce. */
@media(hover:none){
 .mcard:hover{transform:none;box-shadow:var(--sh-2)}
 .antr-btns button:hover{transform:none}
 .soc:hover{transform:none;filter:none}
}
/* 12 · LE TELEPHONE — 360 et 390 d abord. */
@media(max-width:640px){
 /* 10 px de marge (langue de design, section 9) : quatre pixels rendus au
    contenu de chaque cote, la ou la carte du jour est la plus serree. */
 .macontent{padding-left:10px;padding-right:10px}
 .geld-hero{padding:var(--sp-5) var(--sp-4)}
 .mday-h{padding-top:0}
}
@media(max-width:430px){
 /* La grille des disponibilites : sept colonnes de 38 px au pouce, sous la
    loi des 44. Les colonnes gardent leur semaine ET leur taille — ce qui
    depasse defile DANS la grille, jamais dans la page (loi L1). */
 .verf-grid{grid-template-columns:repeat(7,minmax(44px,1fr));gap:6px 4px;
  overflow-x:auto;overscroll-behavior-x:contain;padding:2px 0 6px}
 /* von / bis / speichern tenaient a trois sur 176 px de large. */
 .ist-form{flex-wrap:wrap}
 .wecker-row{grid-template-columns:1fr}
}
@media(max-width:390px){
 /* Le chiffre heros descend d un cran (langue de design, section 9). */
 .gh-v{font-size:var(--fs-4xl)}
}
/* == ANKER-MA-B == fin app mitarbeiter — premium 05.09 == */
/* ===== unterkunft & fahrgemeinschaft — premium 05.09 =====
   Ordre de Wilfrid (08 h) : la palette ne bouge pas, la MATIERE monte
   d un cran ; le FOND ne change pas ; tout se tient a 360/390/768/1440.
   Tout est porte par .uk-bereich / .fg-bereich, deux poignees AJOUTEES a
   la racine des deux Bereich : .uk-karte, .uk-kopf, .uk-fakten et
   .uk-akt vivent aussi chez Lohn, Projekte et Statistik, et la matiere
   neuve doit s arreter a la frontiere du territoire. Aucune classe
   existante n est renommee ni supprimee.
   Reference : docs/AUTOPILOT/V10/DESIGN-PREMIUM-2026-09-05.md */
.uk-bereich .uk-karte,.fg-bereich .uk-karte{border:var(--bd);border-left:4px solid ${C.prim};border-radius:var(--r-m);padding:var(--sp-3) var(--sp-4);margin-top:var(--sp-3);min-width:0;background:linear-gradient(180deg,#FFFFFF,#FCFAF5);box-shadow:var(--sh-2);transition:box-shadow var(--tr),border-color var(--tr)}
.uk-bereich .uk-karte:hover,.fg-bereich .uk-karte:hover{border:var(--bd-strong);border-left:4px solid ${C.prim};box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 36px rgba(26,39,56,.10)}
[data-theme=dark] .uk-bereich .uk-karte,[data-theme=dark] .fg-bereich .uk-karte{background:linear-gradient(180deg,#1B222D,#171E28);border-color:#28323F;border-left-color:${C.prim}}
[data-theme=dark] .uk-bereich .uk-karte:hover,[data-theme=dark] .fg-bereich .uk-karte:hover{box-shadow:var(--sh-2)}
.uk-bereich .uk-karte.uk-karte-dim{opacity:.65;border-left-color:${C.slate2}}
.uk-bereich .uk-name,.fg-bereich .uk-name{font-weight:700;line-height:1.25;overflow-wrap:break-word}
.uk-bereich .uk-kopf,.fg-bereich .uk-kopf{gap:var(--sp-2)}
.uk-bereich .uk-kopf .wchip,.fg-bereich .uk-kopf .wchip{font-variant-numeric:tabular-nums;min-height:22px;display:inline-flex;align-items:center}
.uk-bereich .uk-fakten,.fg-bereich .uk-fakten{gap:var(--sp-1) var(--sp-2);margin-top:var(--sp-2)}
.uk-bereich .uk-fakten>span,.fg-bereich .uk-fakten>span{border:var(--bd-soft);line-height:1.5}
.uk-bereich .uk-fakten>span b,.fg-bereich .uk-fakten>span b{font-weight:700;color:${C.ink};font-variant-numeric:tabular-nums}
[data-theme=dark] .uk-bereich .uk-fakten>span b,[data-theme=dark] .fg-bereich .uk-fakten>span b{color:#E7EDF5}
.uk-bereich .uk-zahlungen{gap:var(--sp-1);margin-top:var(--sp-2);font-variant-numeric:tabular-nums}
.uk-bereich .uk-akt,.fg-bereich .uk-akt{gap:var(--sp-2);margin-top:var(--sp-3)}
.uk-bereich .uk-beendete{border:var(--bd);border-radius:var(--r-m);background:${C.card};padding:var(--sp-2) var(--sp-3);margin-top:var(--sp-4);box-shadow:var(--sh-1)}
.uk-bereich .uk-beendete>summary{min-height:var(--tap);display:flex;align-items:center;gap:var(--sp-2);font-weight:700;border-radius:var(--r-s)}
.uk-bereich .uk-beendete>summary:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
[data-theme=dark] .uk-bereich .uk-beendete{background:#1B222D;border-color:#28323F}
.fg-bereich details.hint>summary{min-height:var(--tap);display:flex;align-items:center;gap:var(--sp-2);font-weight:700;cursor:pointer;border-radius:var(--r-s)}
.fg-bereich details.hint>summary:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.uk-empty,.fg-empty{margin-top:var(--sp-3)}
.uk-zplan-akt{white-space:nowrap}
@media(max-width:620px){
 .uk-bereich .uk-karte .tbl.tbl-karten tbody tr,.uk-bereich .uk-beendete .tbl.tbl-karten tbody tr{background:${C.card};border:var(--bd);border-left:4px solid ${C.prim};border-radius:var(--r-s);padding:var(--sp-3);margin-bottom:var(--sp-2);box-shadow:var(--sh-1)}
 [data-theme=dark] .uk-bereich .uk-karte .tbl.tbl-karten tbody tr,[data-theme=dark] .uk-bereich .uk-beendete .tbl.tbl-karten tbody tr{background:#1B222D;border-color:#28323F;border-left-color:${C.prim}}
 .uk-bereich .tbl.tbl-karten td>.datum-feld.inp{width:auto;max-width:none;min-width:0;flex:1 1 0}
 .uk-bereich .tbl.tbl-karten td>.datum-feld.inp input[type=date]{min-width:0}
 .uk-bereich .uk-karte .tbl.tbl-karten td:last-child,.uk-bereich .uk-beendete .tbl.tbl-karten td:last-child{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:var(--sp-2);white-space:normal;padding-top:var(--sp-2)}
 .uk-bereich .tbl.tbl-karten td:last-child .linkbtn{min-height:var(--tap);display:inline-flex;align-items:center}
 .uk-bereich .tbl.tbl-karten td .inp{min-height:var(--tap)}
 .uk-bereich .uk-zplan-akt{white-space:normal}
}
@media(max-width:640px){
 .uk-bereich .uk-karte,.fg-bereich .uk-karte{padding:var(--sp-3);border-radius:var(--r-s)}
 .uk-bereich .uk-akt button,.fg-bereich .uk-akt button{min-height:var(--tap)}
 .uk-bereich .uk-akt .linkbtn,.fg-bereich .uk-akt .linkbtn{min-height:var(--tap);display:inline-flex;align-items:center}
 .uk-bereich .table-scroll,.fg-bereich .table-scroll{max-width:100%}
}
@media(max-width:390px){.fg-bereich .fg-kpi .kv{font-size:var(--fs-xl)}}
/* ---- fin unterkunft & fahrgemeinschaft — premium 05.09 ---- */

/* cockpit & tuiles — premium 05.09 */
/* ===================================================================
   COCKPIT & TUILES — 05.09.2026, territoire 2/13.

   Ordre de Wilfrid : « les couleurs sont deja bonnes, mais le rendu doit
   etre plus premium partout ». Aucune couleur de C.* ne bouge ici, aucune
   classe n est renommee, aucun mot n est change : ce bloc travaille la
   MATIERE du tableau de bord — la surface de l en-tete, la respiration des
   tuiles, le poids des etiquettes, la forme des bandeaux, la cible du pouce.

   Il est place APRES la ronde responsive, donc chaque propriete qu il pose
   hors media-query est une propriete qu aucune ronde telephone ne posait
   (verifie ligne a ligne) ; ses propres media-queries redonnent le dernier
   mot au telephone.
   =================================================================== */

/* -- L EN-TETE DU COCKPIT EST UN PANNEAU (§6), PAS UNE BARRE.
      Il portait --r2 (18px) et --sh (une ombre grise, noir pur) sur un
      padding de 18/22 px pris nulle part dans l echelle. Il prend le rayon
      du CONTENANT, l ombre encre a deux couches, et l espacement de la
      maison. Le filet dore de 2 px — la seule bordure epaisse autorisee sur
      un en-tete — dit ou l ecran commence, comme sur .sec-h. -- */
.cock-head{border:var(--bd);border-radius:var(--r-l);box-shadow:var(--sh-2);
 padding:var(--sp-5);gap:var(--sp-5);margin-bottom:var(--sp-4);
 position:relative;min-width:0}
.cock-head>div{min-width:0}
.cock-head:after{content:"";position:absolute;left:var(--sp-5);top:0;
 width:56px;height:2px;background:${C.prim};opacity:.9;border-radius:0 0 2px 2px}
[data-theme=dark] .cock-head:after{background:${C.primSoft};opacity:.8}
/* La date est un TITRE : serree, chiffres a chasse fixe (deux dates l une
   sous l autre s alignent), et elle revient a la ligne plutot que de pousser
   l anneau hors de l ecran. */
.cock-date{line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.cock-sub{line-height:1.55;font-variant-numeric:tabular-nums;
 margin-top:var(--sp-1);overflow-wrap:break-word}
/* L anneau de confirmation : son etiquette est une ETIQUETTE (800, capitales
   larges), pas un titre en gras. */
.ring-wrap{gap:var(--sp-1);flex:0 0 auto}
.ring-label{font-weight:800;line-height:1.3;
 text-align:center;font-variant-numeric:tabular-nums}

/* -- LES TUILES. Une tuile est une CARTE : rayon de l objet courant, ombre
      encre a deux couches (posee plus haut par V25), padding sur l echelle.
      Le liseré d etat descend a 4 px — la valeur autorisee — et le padding
      gauche le degage exactement.
      La BORDURE au repos n est PAS reprise ici, a dessein : elle vaut deja
      #ECE6DA (bloc « bords tiedes »), et une declaration border posee a la
      fin de la feuille battrait dans la cascade les modificateurs des autres
      territoires — .taa-kpi-an, qui marque d or la tuile-filtre active. -- */
.kpi{border-radius:var(--r-m);
 padding:var(--sp-4) var(--sp-4) var(--sp-4) calc(var(--sp-4) + 4px);
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr)}
.kpi .ka{width:4px}
/* Une tuile qui ne s ouvre pas ne se souleve pas : le survol PROMETTAIT un
   geste que la moitie des tuiles n a pas. L elevation appartient desormais a
   celles qui portent .klickbar — les six etats, et rien de plus. */
.kpi:hover{transform:none;box-shadow:var(--sh-2)}
/* La COULEUR du bord au survol n est volontairement pas reprise : la maison
   la pose deja en ambre (.kpi.klickbar:hover, plus haut dans cette feuille) —
   c est son affordance, et la recouvrir effacerait aussi le bord dore de la
   tuile-filtre active d un autre territoire. Seuls l elevation et l ombre
   passent a la cadence de la langue. */
.kpi.klickbar:hover{transform:translateY(-2px);
 box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 36px rgba(26,39,56,.10)}
.kpi.klickbar:active{transform:translateY(0);box-shadow:var(--sh-2)}
[data-theme=dark] .kpi.klickbar:hover{box-shadow:var(--sh-2)}
.kpi-row{gap:var(--sp-2);min-width:0}
.kpi-row>.kv{min-width:0}
.kic{flex:0 0 auto}
/* Le poids 900 est reserve au CHIFFRE et au CHIP. Une etiquette de tuile va
   a 800, en capitales larges — sans quoi les capitales se collent. */
.kl{font-weight:800;line-height:1.3;margin-top:var(--sp-2)}
.kpi-sub{line-height:1.55;font-variant-numeric:tabular-nums;margin-top:var(--sp-2)}
.kpi-chips{gap:var(--sp-2);margin-top:var(--sp-2)}

/* -- LES BANDEAUX DU COCKPIT. Un bandeau est DANS la carte : pas d ombre
      (posee par V25), le rayon du petit objet, l espacement de l echelle, et
      surtout : un avertissement nomme un chantier, une personne, une heure —
      il doit pouvoir revenir a la ligne au lieu d elargir la page. -- */
.warnrow{border-radius:var(--r-s);padding:var(--sp-3);margin-bottom:var(--sp-2);
 line-height:1.5;overflow-wrap:break-word;min-width:0}
/* « Keine Konflikte — sauber geplant. » etait une phrase verte posee sur le
   blanc, sans forme : elle ne se lisait pas comme un ETAT. C est le pendant
   exact de .warnrow — meme rayon, meme padding, meme liseré — en vert. */
.okrow{background:${C.greenSoft};border-left:3px solid ${C.green};
 border-radius:var(--r-s);padding:var(--sp-3);gap:var(--sp-2);
 line-height:1.5;overflow-wrap:break-word;min-width:0;box-shadow:none}
.okrow>span{min-width:0}
.okrow>svg{flex:0 0 auto}
/* .okrow.warte est le meme bandeau en ambre : son liseré suit sa couleur. */
.okrow.warte{border-left-color:${C.amber}}
[data-theme=dark] .okrow{background:#16261A;color:#8FD19E;border-left-color:#2A4230}
[data-theme=dark] .okrow.warte{border-left-color:#D9A05B}
.time-pill{border-radius:var(--r-s);line-height:1.4}

/* -- LE TIROIR DE BEFUND : meme forme que les deux bandeaux ci-dessus. -- */
.befund{gap:var(--sp-2)}
.befund-sek{border-radius:0 var(--r-s) var(--r-s) 0;padding:var(--sp-2) var(--sp-3)}
.befund-kopf{gap:var(--sp-2);line-height:1.3}
.befund-kopf .n{font-weight:800;line-height:1.6}
.befund-zeile{margin-top:var(--sp-1);line-height:1.55;overflow-wrap:break-word}

/* -- LE TREND. Les deux titres des courbes vivaient en styles EN LIGNE
      (fontWeight:900, px) : un poids de chiffre sur une
      etiquette, et une valeur d espacement prise nulle part. Ils deviennent
      une classe — 800, capitales larges, comme toute etiquette de la maison. -- */
.trend-lbl{display:block;font-size:var(--fs-xxs);font-weight:800;
 text-transform:uppercase;color:var(--tx-muted);
 line-height:1.3;margin-bottom:var(--sp-1)}
.trend-lbl.zweit{margin-top:var(--sp-3)}
.spark-legend{font-weight:800;margin-top:var(--sp-2);
 font-variant-numeric:tabular-nums}

/* -- L ACTION QUI REFUSE portait sa couleur en style en ligne (color:C.red),
      donc sans pendant sombre : rouge #A2332F sur charbon, environ 3:1. -- */
.linkbtn.gefahr{color:${C.red}}
[data-theme=dark] .linkbtn.gefahr{color:#E39A96}

/* -- LOI DU POUCE (§9.3) : sous 820 px, tout ce qui s ouvre fait 44 px. Les
      lignes d avertissement du cockpit et les deux verdicts des Ist-Zeiten
      etaient des cibles de 30 a 34 px de haut. -- */
@media(max-width:820px){
 .kpi.klickbar{min-height:44px}
 .warnrow.klickbar{min-height:44px;display:flex;align-items:center}
 .drow>.linkbtn{min-height:44px;display:inline-flex;align-items:center}
}

/* -- TELEPHONE (<=640) : l en-tete s empile — la date en 22 px et un anneau
      de 64 px cote a cote ne tiennent pas dans 360 px de large. La carte
      descend d un cran de densite, comme .sec-b le fait deja. -- */
@media(max-width:640px){
 .cock-head{flex-direction:column;align-items:flex-start;
  gap:var(--sp-3);padding:var(--sp-4);border-radius:var(--r-m)}
 .cock-head:after{left:var(--sp-4)}
 .cock-date{font-size:var(--fs-xl)}
 .ring-wrap{flex-direction:row;align-items:center;gap:var(--sp-3);align-self:stretch}
 .cock-cols{gap:var(--sp-3);margin-top:var(--sp-3)}
 .kpi{padding:var(--sp-3) var(--sp-3) var(--sp-3) calc(var(--sp-3) + 4px)}
 .warnrow,.okrow{padding:var(--sp-3);font-size:var(--fs-sm)}
}
/* -- THEME SOMBRE : quatre textes du cockpit n avaient AUCUN pendant sombre
      et gardaient C.slate (#5F656F) sur le charbon (#1B222D) — environ 3,3:1,
      sous le plancher de 4,5:1 de la maison. -- */
[data-theme=dark] .cock-sub{color:#9AA6B4}
[data-theme=dark] .ring-label{color:#9AA6B4}
[data-theme=dark] .spark-legend{color:#9AA6B4}
[data-theme=dark] .trend-lbl{color:#9AA6B4}
/* Le jeton Sakra porte ses deux couleurs en dur et aucune regle ne le
   reprenait en sombre : meme ambre, deux themes. */
[data-theme=dark] .sakra-chip{background:#2E2213;color:#E4C98D}
/* ---- fin cockpit & tuiles ---- */

/* ===================================================================
   koordination, notation & berichte — premium 05.09
   (koordination : Aufgaben, Ziele, Berichte Tag/Woche · notation :
    Bewertung, Stellungnahme · verlauf : le journal, son filtre, son CSV ·
    diagnose : Diagnose, Backup, Speicher)

   LA FORME SEULE. Aucun ecran ne perd un mot, un champ, une porte ni un
   ordre : on pose la matiere de la langue de design (docs/AUTOPILOT/V10/
   DESIGN-PREMIUM-2026-09-05.md) sur des surfaces qui existaient deja.

   CE BLOC NE TOUCHE QUE DES CLASSES DE CE TERRITOIRE — vlf-*, taa-*,
   gf-*, dg-*, st-*, noten-*, ma-ohne-note, koo-* — et jamais une
   propriete posee par les rondes responsive au-dessus : le telephone
   garde le dernier mot.
   =================================================================== */

/* — 1 · LES QUATRE CLASSES QUI ETAIENT ECRITES SANS EXISTER.
     Le navigateur ne signale pas une classe inconnue : il rend l element
     sans mise en forme, sans erreur et sans trace. Ces quatre-la etaient
     dans un className depuis leur premier jour et n ont jamais rien fait. — */
.vlf-filter .vlf-einheit{min-width:12ch}
.vlf-filter .vlf-wann{flex:0 1 200px;justify-content:flex-end}
.vlf-filter .vlf-wann .inp{width:100%;max-width:none;min-height:44px}
.taa-unter{display:flex;flex-direction:column;gap:var(--sp-1);margin-top:var(--sp-1)}
.taa-unter .taa-chk{padding:var(--sp-1) 0}
.ma-ohne-note{margin-top:var(--sp-3)}
.ma-ohne-note .kf-item-t{font-weight:700}
.ma-ohne-note select.inp{flex:1 1 22ch;min-width:0;max-width:100%}

/* — 2 · VERLAUF — le journal se descend a l oeil : une colonne de temps
     tabulaire, un acte en tete, le reste en second plan.
     C.slate2 (#9AA0A8) portait l HORODATAGE, c est-a-dire du texte lu :
     3,0:1 sur blanc. La regle 13 de la maison lui interdit le texte — il
     ne tient que des filets et des puces. Meme discretion, ton lisible. — */
.vlf-liste{gap:var(--sp-2)}
.vlf-e{border-radius:var(--r-m);box-shadow:var(--sh-1);
 transition:box-shadow var(--tr),border-color var(--tr)}
.vlf-e:hover{box-shadow:var(--sh-2);border-color:#E2D9C8}
.vlf-zeit{color:var(--tx-muted);font-weight:800}
.vlf-dom{border-radius:999px}
.vlf-akt{font-weight:700}
.vlf-grund,.vlf-folgen,.vlf-ref{line-height:1.55}
.vlf-zahl{font-variant-numeric:tabular-nums}
.vlf-zahl b{font-weight:800;color:${C.ink}}
.vlf .kpi .kv{font-variant-numeric:tabular-nums}
.vlf .dayname{font-weight:800}
.vlf-korr-akt{gap:var(--sp-2)}
/* Le squelette du journal : quatre compteurs et cinq lignes. L oeil sait
   ou regarder avant que la donnee arrive — une roue qui tourne ne dit rien. */
.vlf-skel,.koo-skel{display:flex;flex-direction:column;gap:var(--sp-3)}
.vlf-skel-kopf,.koo-skel-kopf{display:flex;flex-wrap:wrap;gap:var(--sp-3)}
.vlf-skel-kopf .skel,.koo-skel-kopf .skel{flex:1 1 130px;height:64px;border-radius:var(--r-m)}
.vlf-skel-z{display:flex;flex-direction:column;gap:var(--sp-2)}
[data-theme=dark] .vlf-zeit{color:#9AA6B4}
[data-theme=dark] .vlf-zahl b{color:#E7EDF5}
[data-theme=dark] .vlf-e:hover{border-color:#3A4656}

/* — 3 · KOORDINATION — Aufgaben, Ziele, Berichte.
     Les chiffres d un tableau de bord se comparent : ils sont a chasse
     fixe. Les titres de carte descendent de 800 a 700 (regle 8 : 900 est
     au chiffre et au chip, 700 au titre de carte). — */
.koo-block{margin-top:var(--sp-3)}
.koo-betraege{margin-top:var(--sp-3)}
.koo-betraege .lbl{margin:0}
.koo-betraege b{font-variant-numeric:tabular-nums}
.koo-zahl{font-variant-numeric:tabular-nums}
.koo-zahl.neg{color:${C.red}}
.koo-zahl.pos{color:${C.green}}
.koo-neg{color:${C.red};font-weight:800}
.koo-wartet{color:${C.amber};font-weight:700}
.koo-sec-btn{margin:0 var(--sp-3)}
.koo-liste{margin-top:var(--sp-2)}
.koo-liste-w{margin-top:var(--sp-3)}
.koo-akt{margin-top:var(--sp-2)}
.koo-form{margin-top:var(--sp-3);border-radius:var(--r-m)}
.koo-digest{margin-bottom:var(--sp-3);border-radius:var(--r-m)}
.koo-digest-z{margin-top:var(--sp-1);line-height:1.55}
.koo-warnzeile{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-2)}
.koo-wrap{flex-wrap:wrap}
/* Le bandeau d alerte n avait aucune couleur de liseré dans la feuille :
   chaque ecran l ecrivait a la main, en #B45A1B — un ambre etranger a la
   palette. Il vient desormais de C.amber, et le bandeau n a pas d ombre. */
.koo-warn{background:${C.amberSoft};border-left-color:${C.amber};color:${C.amber};box-shadow:none}
.koo-tbl{max-height:300px;overflow-y:auto}
.taa-kpi .kv,.taa-gruppe .kf-chip{font-variant-numeric:tabular-nums}
.taa-t{font-weight:700}
.taa-zeile{transition:background var(--tr),box-shadow var(--tr),border-color var(--tr)}
.taa-form{border-radius:var(--r-m)}
.taa-gruppen{gap:var(--sp-3)}
.taa-zeilen{gap:var(--sp-2)}
.taa-filter{gap:var(--sp-2) var(--sp-3)}
.gf-kacheln{gap:var(--sp-3)}
.gf-kachel-haupt{font-variant-numeric:tabular-nums;line-height:1.05}
.gf-kachel-metriken{flex-direction:column;align-items:flex-start;gap:var(--sp-1)}
.gf-metrik{display:inline-flex;align-items:baseline;gap:var(--sp-1);line-height:1.55}
.gf-metrik b{font-variant-numeric:tabular-nums}
.gf-metrik.alarm{color:${C.red};font-weight:700}
.gf-filter{max-width:220px}
[data-theme=dark] .koo-zahl.neg,[data-theme=dark] .koo-neg,
[data-theme=dark] .gf-metrik.alarm{color:#E39A96}
[data-theme=dark] .koo-zahl.pos{color:#8FD19E}
[data-theme=dark] .koo-wartet{color:#D9A05B}
[data-theme=dark] .koo-warn{background:#2E2213;border-left-color:#D9A05B;color:#D9A05B}

/* — 4 · NOTATION — Bewertung et Stellungnahme.
     .noten-posten tirait son filet de var(--c-line,#E3E7EC) : une variable
     qui n existe nulle part, donc un gris froid en repli — exactement le
     gris que la regle 6 interdit sur l ivoire de la maison. — */
.noten-posten{border-top:1px dashed ${C.line};gap:var(--sp-1);margin-top:var(--sp-2);padding-top:var(--sp-2)}
.noten-posten-z{gap:var(--sp-1) var(--sp-2);padding:var(--sp-1) 0;border-bottom:1px solid ${C.lineSoft}}
.noten-posten-z:last-child{border-bottom:0}
.noten-posten-z .kf-chip{font-variant-numeric:tabular-nums}
.st-verursacher{gap:var(--sp-2)}
.st-verursacher>.lbl{margin:0}
.st-chips{gap:var(--sp-2)}
.st-formular{margin-bottom:var(--sp-3);border-radius:var(--r-m)}
.st-panel{margin-top:var(--sp-3);border-radius:var(--r-m)}
.st-breit{grid-column:1/-1}
.st-liste{margin-top:var(--sp-3)}
.st-teil{margin-top:var(--sp-2)}
.st-kopf-chip{margin-left:var(--sp-2)}
.st-akt{margin-top:var(--sp-2);flex-wrap:wrap;gap:var(--sp-2)}
.st-akt>.lbl.st-akt-l{margin:0}
.st-schuld{flex-wrap:wrap;gap:var(--sp-2);align-items:center;padding:var(--sp-1) 0}
.st-schuld-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.st-quelle{font-size:var(--fs-xs)}
.st-antwort{margin-left:var(--sp-5)}
.st-antwort-lang{width:100%}
.st-regel-feld{display:flex;gap:var(--sp-2);align-items:center}
.st-regel-t{margin-top:var(--sp-2)}
.st-regel-chk{margin-left:var(--sp-2)}
.st-erledigt-sum{padding:var(--sp-1) 0}
.st-erledigt>summary::before{color:var(--tx-muted)}
[data-theme=dark] .noten-posten{border-top-color:#28323F}
[data-theme=dark] .noten-posten-z{border-bottom-color:#242E3B}
[data-theme=dark] .st-erledigt>summary::before{color:#9AA6B4}

/* — 5 · DIAGNOSE — Diagnose, Backup, Speicher.
     Une carte porte UN rayon et UNE ombre a deux couches ; 1,5 px de bord
     etait le seul endroit de la maison a le faire (regle 7). Le journal
     d erreurs est un BANDEAU : il est dans la carte, donc sans ombre, avec
     son lisere d etat a gauche. — */
.dg-cards{gap:var(--sp-4)}
.dg-card{border-width:1px;border-radius:var(--r-l);box-shadow:var(--sh-2)}
.dg-card-top{padding:var(--sp-3) var(--sp-4);gap:var(--sp-2)}
.dg-card-t{font-weight:700;font-size:var(--fs-md)}
.dg-ampel{}
.dg-card-b{padding:var(--sp-3) var(--sp-4)}
.dg-card-v{font-variant-numeric:tabular-nums;line-height:1.05;margin-bottom:var(--sp-2)}
.dg-card-h{line-height:1.55;margin-bottom:var(--sp-2)}
.dg-kv{padding:var(--sp-1) 0;border-top-color:${C.lineSoft}}
.dg-gesamt{border-width:1px;border-radius:var(--r-l);padding:var(--sp-4) var(--sp-5);gap:var(--sp-4)}
.dg-gesamt-t{font-weight:700;font-size:var(--fs-xl)}
.dg-gesamt-s{line-height:1.55;font-variant-numeric:tabular-nums}
.dg-grid{gap:var(--sp-3)}
.dg-mini{border-radius:var(--r-m);padding:var(--sp-3);box-shadow:var(--sh-1)}
.dg-mini-l{line-height:1.4}
.dg-err{border-radius:var(--r-m);border-left:4px solid ${C.red};gap:var(--sp-3);
 padding:var(--sp-3);margin-bottom:var(--sp-2);box-shadow:none}
.dg-err-meta{line-height:1.55}
.dg-kats{gap:var(--sp-2);margin-top:var(--sp-3)}
.dg-kat{border-radius:999px}
/* Ce que trois ecrans ecrivaient a la main en style={{maxHeight:…}} : une
   liste de constats defile DANS son cadre, jamais la page derriere elle. */
.dg-log{max-height:180px;overflow:auto;overflow-wrap:anywhere}
.dg-log.klein{max-height:160px}
.dg-tools{margin-top:var(--sp-2);flex-wrap:wrap;gap:var(--sp-2)}
.dg-mono{margin-top:var(--sp-2);overflow-wrap:anywhere}
.dg-mono-z{margin-top:var(--sp-1)}
.dg-mono-z.leise{opacity:.8}
.dg-mono-k{min-width:104px;display:inline-block}
.dg-mono.leise{opacity:.75}
.dg-liste{margin-top:var(--sp-3)}
.dg-teil{margin-top:var(--sp-2)}
.dg-bereit{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-2)}
.dg-an{font-weight:800;border-color:#E2D9C8}
.dg-datei-in{display:none}
/* Un desactive garde son texte lisible et dit pourquoi il ne repond pas :
   opacite .45 et curseur, jamais pointer-events:none seul (regle 14). */
.dg-datei-btn{cursor:pointer}
.dg-datei-btn.disabled{opacity:.45;cursor:not-allowed;box-shadow:none}
[data-theme=dark] .dg-gesamt-s{color:#9AA6B4}
[data-theme=dark] .dg-kv{border-top-color:#242E3B}

/* — 6 · LE TELEPHONE. Quatre largeurs, et rien qui deborde : 360, 390,
     768, 1440. Ce qui est large defile dans son propre cadre ; ce qui se
     touche fait 44 px ; un tableau devient des cartes nommees. — */
@media(max-width:760px){
 .gf-kacheln{grid-template-columns:1fr}
 .dg-cards{grid-template-columns:1fr}
 .gf-filter{max-width:none;width:100%}
}
@media(max-width:640px){
 .dg-gesamt{flex-direction:column;align-items:flex-start;gap:var(--sp-3);padding:var(--sp-4)}
 .dg-grid{grid-template-columns:repeat(auto-fit,minmax(132px,1fr))}
 .koo-tbl{max-height:none;overflow:visible}
 .st-antwort{margin-left:0}
 .noten-posten-z{align-items:stretch}
 .noten-posten-z .inp{flex:1 1 100%;width:100%;max-width:none;min-height:44px}
 .noten-posten-z .btn-ghost{flex:1 1 100%;justify-content:center}
 .ma-ohne-note select.inp{flex:1 1 100%;width:100%}
 .koo-betraege .kf-lt-b{min-width:132px}
 .taa-unter .taa-chk{min-height:44px;display:flex;align-items:center}
 .vlf-korr-akt .inp{flex:1 1 100%;max-width:none}
 .dg-log,.dg-log.klein{max-height:220px}
 .dg-mono-k{min-width:0;display:block}
}
@media(max-width:390px){
 .gf-kachel-haupt,.dg-card-v,.dg-mini-v{font-size:var(--fs-xl)}
 .dg-gesamt-t{font-size:var(--fs-lg)}
}
/* ---- fin koordination, notation & berichte ---- */

/* ===================================================================
   coquille & navigation — premium 05.09
   Territoire 1/13 : le rail lateral, l en-tete d ecran, le tiroir du
   telephone, l attente, le choix de profil, la barre demo.

   RIEN N EST RENOMME, RIEN N EST SUPPRIME — les sondes SCHIRM et les
   bancs KETTE lisent ce DOM par ses classes. On AJOUTE la finition.

   POURQUOI CE BLOC EST SI PRUDENT : a specificite egale, la derniere
   declaration gagne, MEME contre une media query ecrite plus haut. Il
   ne redeclare donc AUCUNE propriete que les rondes responsive posent
   (padding de .mainbar, largeurs et hauteurs du tiroir, tailles au
   telephone) ; ce qui doit changer au telephone est ecrit ici DANS sa
   propre media query. Le telephone garde le dernier mot.
   =================================================================== */

/* — 1 · LE TITRE D ECRAN (langue §5). Il etait en 900 : sur une barre
     claire, un titre en 900 CRIE au lieu de nommer, et il ecrasait la
     hierarchie sec-t / kf-item-t / hint qui vit dessous. 600, serre. La
     TAILLE ne bouge pas : les rondes responsive la posent. — */
.mainbar-t{font-weight:600;line-height:1.2}

/* — 2 · LA BARRE DU HAUT est POSEE sur le contenu, elle ne flotte pas :
     un contact serre plus une diffusion tres basse (langue §3), teintes
     encre. En sombre l ombre laisse la place au bord eclaire. — */
.mainbar{box-shadow:0 1px 0 rgba(26,39,56,.05),0 10px 22px -20px rgba(26,39,56,.55)}
[data-theme=dark] .mainbar{box-shadow:0 1px 0 rgba(0,0,0,.42),inset 0 -1px 0 rgba(255,255,255,.05)}

/* — 3 · LES SIX ETATS DE LA NAVIGATION (langue §7). Le repos et le
     survol existaient ; l ECRASEMENT et l ANNEAU DE FOCUS manquaient —
     en tabulant dans le rail, on ne voyait pas ou l on etait. L anneau
     est dore pale sur les surfaces sombres, dore plein sur le chrome
     clair, blanc sur le bandeau hors ligne : 2 px, offset 2 px partout. — */
.side-nav button:active,.side-grp-h:active,.drp-item:active{transform:translateX(0) scale(.99)}
.side-nav button:focus-visible,.side-grp-h:focus-visible,.side-close:focus-visible,
.side-out:focus-visible,.lang-sel:focus-visible,.ui-tgl button:focus-visible,
.drp-btn:focus-visible,.drp-item:focus-visible,.demo-exit:focus-visible,
.pw-tile:focus-visible,.pw-out:focus-visible{outline:2px solid ${C.primSoft};outline-offset:2px}
.burger:focus-visible,.mbt:focus-visible,.mbt-lang:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.off-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}
/* Un bouton eteint se dit par l opacite, jamais par un pointer-events nu :
   le lecteur d ecran perdrait l information (langue §7). */
.side-out:disabled,.ui-tgl button:disabled,.off-btn:disabled{opacity:.45;transform:none;cursor:not-allowed}

/* — 4 · L ENTREE COURANTE se lit sans lire : le lisere dore existait, le
     poids ne suivait pas — la ligne active pesait comme ses voisines. — */
.side-nav button.on{font-weight:800}

/* — 5 · LA PASTILLE DE MODE est une pastille (langue §2 : 999px), et ses
     capitales respirent (langue §5.2). — */
.mode-pill{border-radius:999px;line-height:1.4}

/* — 6 · LES COMPTEURS DU RAIL sont des chiffres comparables : chasse
     fixe, sinon 11 et 41 ne tombent pas au meme endroit (langue §5.3). — */
.side-nav .badge,.grp-alert,.demo-badge{font-variant-numeric:tabular-nums}

/* — 7 · CE QUI FLOTTE porte les DEUX couches de l ombre haute (§3) : le
     panneau du selecteur de demo n en avait qu une, et se decoupait. — */
.drp-panel{box-shadow:0 2px 6px rgba(0,0,0,.42),0 24px 56px rgba(0,0,0,.55)}
.drp-item{transition:background var(--tr),color var(--tr)}

/* — 8 · LE MOUVEMENT DE LA COQUILLE rentre dans la fenetre 150–220 ms
     (langue §8). Le tiroir glissait en 320 ms et les groupes se depliaient
     en 320 : au-dessus de 260, l app parait lente. Aucune propriete de
     POSITION n est touchee — seulement la cadence. — */
.side.no-print{transition:transform var(--tr-slow)}
.side-grp-items{transition:max-height var(--tr-slow)}
.mvs-grp .side-grp-items{transition:max-height var(--tr-slow)}

/* — 9 · L ECRAN DE DEMARRAGE. Le sous-titre << WIRD GELADEN >> lisait
     4,16:1 en #6E7C8E sur le bleu de nuit — sous le plancher de 4,5 de la
     maison (sonde a9-r01). Meme famille de gris, un cran plus clair :
     5,8:1. La palette C.* ne bouge pas — c est un gris de coquille. — */
.boot-sub{color:#8894A2}
.boot-mark i{}

/* — 10 · L ATTENTE << Laedt … >> n avait aucune forme : un mot pose en
     style EN LIGNE au milieu de l ivoire, en #8894A2, soit 2,9:1 sur
     C.paper. Elle devient une surface de la maison — le mot ne change
     pas — et elle emprunte le filet de l ecran de demarrage, pour que la
     coquille se reconnaisse d un ecran a l autre. — */
.laedt{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;
 align-items:center;justify-content:center;gap:var(--sp-4);padding:var(--sp-5);
 text-align:center;color:var(--tx-muted);font-family:var(--jf);
 font-size:var(--fs-lg);font-weight:600}
.laedt-balken{width:158px;max-width:60vw;height:3px;border-radius:3px;
 background:${C.lineSoft};overflow:hidden}
.laedt-balken span{display:block;height:100%;width:42%;border-radius:3px;
 background:linear-gradient(90deg,transparent,${C.primSoft},${C.prim},transparent);
 animation:bootslide 1.25s ease-in-out infinite}
[data-theme=dark] .laedt{color:#9AA6B4}
[data-theme=dark] .laedt-balken{background:#242E3B}

/* — 11 · LE CHOIX DE PROFIL. Une pile de polices ecrite A LA MAIN vivait
     dans .pw-root (langue §5) — elle passait entre les mailles du banc a
     cause de son apostrophe ; elle est passee a var(--jf) la ou elle
     etait ecrite. Ici, la tuile : elle portait un rayon a elle (18) au
     milieu de trois rayons de maison. — */
.pw-tile{border-radius:var(--r-l)}
.pw-role{}
.pw-desc{line-height:1.55}
.pw-h1{line-height:1.15}

/* — 12 · LE BANDEAU HORS LIGNE : son chiffre est comparable d un passage
     a l autre, et le bouton d envoi prend les six etats. — */
.off-leiste b{font-variant-numeric:tabular-nums}
.off-btn{transition:background var(--tr),border-color var(--tr)}
.off-btn:not(:disabled):hover{background:rgba(255,255,255,.24)}
.off-btn:not(:disabled):active{transform:scale(.97)}

/* — 13 · LA LOI DU POUCE, LA OU ELLE MANQUAIT ENCORE (langue §9.3 : 44 px
     en HAUTEUR ET EN LARGEUR sous 820 px).
       · la croix de la barre demo mesurait 28 x 28 — c est la SEULE
         sortie du bac a sable, et on la ratait avec des gants ;
       · le pied du tiroir etait releve a 44 sous 640 SEULEMENT : entre
         641 et 820 (tablette, telephone couche) un bloc ecrit plus haut
         le ramenait a 38 et a 42. Les memes lignes, au bon seuil. — */
@media(max-width:820px){
 .demo-exit{width:44px;height:44px;min-width:44px;min-height:44px;font-size:var(--fs-xl)}
 .side-close{width:44px;height:44px}
 /* 29.09.2026 — 52 : voir la note du bloc precedent. Le contenant porte la
    cible de 44 plus son rembourrage et ses lisères. */
 .side-foot .ui-tgl .ui-ic,.side-foot .ui-tgl .fs-grp{min-height:52px}
 .side-foot .lang-sel{min-height:44px}
 .side-foot .side-out{min-height:44px}
}
/* Les fleches du selecteur de semaine, DANS LA BARRE DU HAUT : 34 px de large.
   La hauteur avait ete relevee, la largeur non — et la loi du pouce se mesure
   dans les DEUX sens. Nomme avec son parent : le meme selecteur vit aussi chez
   le Mitarbeiter, qui n est pas ce territoire.
   Et LA BARRE DU HAUT SE GLISSAIT SOUS LA BARRE DEMO : son decalage colle du
   haut valait 40 px — la hauteur de .demo-bar AVANT que la loi du pouce ne
   porte sa croix et son selecteur a 44 px. La barre demo mesure desormais
   7 + 44 + 7 = 58 px ; l en-tete se calait 18 px trop haut et passait derriere
   elle des le premier defilement. */
@media(max-width:820px){
 .mainbar .wp button{width:44px;min-width:44px}
 .demoact .mainbar{top:calc(58px + env(safe-area-inset-top))}
}
/* ---- fin coquille & navigation — premium 05.09 ---- */

/* ============ verwaltung & documents — premium 05.09 ============
   Territoire 6/13 : Dokumente & Scheine, Dokumenttyp-Register, Schulungen,
   Urlaub-Verwaltung, Kosten, PSA & Kleidung, Medizinische Unterlagen,
   Bestaetigungen (Personalakte), Datencenter et Dokument-Pruefung.

   AUCUNE COULEUR NEUVE : la palette C.* est figee. Ce bloc travaille la
   MATIERE — surface, rayon, ombre, bordure, rythme, hierarchie, etats — et
   le telephone. Il ne redeclare aucune des trois valeurs epinglees
   (.sec-b, le degrade de .sec-h, la derniere couleur de .sec-t), et rien
   de ce que les rondes responsive posent plus haut hors de sa propre
   media query : le telephone garde le dernier mot.
   Reference : docs/AUTOPILOT/V10/DESIGN-PREMIUM-2026-09-05.md
   ================================================================ */

/* — LES DEUX TIROIRS D ARCHIVE (Papierkorb, Archivierte Dokumente). Un
     tiroir est DANS la carte, pas SUR elle : donc jamais d ombre. Le rayon
     de l objet courant, le bord de la palette — et au pouce une poignee de
     44 px, parce qu un summary de 17 px de haut n est pas une cible. — */
.vw-korb{border:var(--bd);border-radius:var(--r-m);padding:var(--sp-2) var(--sp-3);margin-top:var(--sp-3);box-shadow:none;transition:border-color var(--tr)}
.vw-korb:hover{border-color:#E2D9C8}
.vw-archiv{border-top:var(--bd-soft);padding-top:var(--sp-3);margin-top:var(--sp-3)}
.vw-korb>summary,.vw-archiv>summary{padding:var(--sp-2) 0;line-height:1.4;border-radius:var(--r-s);transition:color var(--tr)}
.vw-korb>summary:hover,.vw-archiv>summary:hover{color:${C.ink}}
.vw-korb>summary:focus-visible,.vw-archiv>summary:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.vw-korb>.hint,.vw-archiv>.hint{margin-top:var(--sp-2)}
.vw-korb .kf-liste,.vw-archiv .kf-liste{gap:var(--sp-3)}
@media(max-width:820px){.vw-korb>summary,.vw-archiv>summary{min-height:var(--tap);padding:var(--sp-3) 0}}
[data-theme=dark] .vw-korb{background:#1B222D;border-color:#28323F}
[data-theme=dark] .vw-korb:hover{border-color:#3A4656}
[data-theme=dark] .vw-archiv{border-top-color:#242E3B}
[data-theme=dark] .vw-korb[open]>summary,[data-theme=dark] .vw-archiv[open]>summary{color:#EAF0F6}

/* — LES DEUX RADARS DE « DOKUMENTE & SCHEINE ». Une ligne qui s ouvre au
     clic doit se voir comme telle : elle se souleve d un cran au survol,
     elle s ecrase a l appui — sans jamais changer de couleur. — */
.vw-grid2{gap:var(--sp-4);align-items:start}
.vw-grid2 .kf-item.klickbar{transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr)}
.vw-grid2 .kf-item.klickbar:hover{transform:translateY(-2px);box-shadow:var(--sh-2)}
.vw-grid2 .kf-item.klickbar:active{transform:translateY(0);box-shadow:var(--sh-1)}
/* Les deux radars vivent dans une grille auto-fit a minmax(300px,1fr) : sous
   360 px de fenetre, une colonne de 300 px plus les marges POUSSE la page (la
   loi L1 tombe). Au telephone, une seule colonne, point. */
@media(max-width:640px){.vw-grid2{grid-template-columns:1fr}}
@media(max-width:620px){.vw-grid2{gap:var(--sp-3)}}
@media(prefers-reduced-motion:reduce){.vw-grid2 .kf-item.klickbar:hover{transform:none}}

/* — LES TABLEAUX DU TERRITOIRE EN CARTES (.vw-tbl, sous 620 px). La
     grammaire commune est posee plus haut (.tbl.tbl-karten + data-lbl) ;
     ici la finition : une carte par ligne, le nom en titre a 700, l
     etiquette large en capitales, le chiffre a chasse fixe. — */
@media(max-width:620px){
 .tbl.tbl-karten.vw-tbl tbody tr{border:var(--bd);border-left:4px solid ${C.prim};border-radius:var(--r-m);padding:var(--sp-3);margin-bottom:var(--sp-3);background:${C.card};box-shadow:var(--sh-2)}
 .tbl.tbl-karten.vw-tbl tbody td{padding:var(--sp-1) 0}
 .tbl.tbl-karten.vw-tbl tbody td:first-child{font-size:var(--fs-md);font-weight:700;text-align:left;padding:0 0 var(--sp-2);margin-bottom:var(--sp-2);border-bottom:var(--bd-soft)}
 .tbl.tbl-karten.vw-tbl tbody td[data-lbl]:before{font-weight:800;color:var(--tx-muted)}
 .tbl.tbl-karten.vw-tbl tbody td.r{text-align:right;font-variant-numeric:tabular-nums}
 .tbl.tbl-karten.vw-tbl tbody td.no-print{flex-wrap:wrap;justify-content:flex-end;gap:var(--sp-2);padding-top:var(--sp-2)}
 [data-theme=dark] .tbl.tbl-karten.vw-tbl tbody tr{background:#1B222D;border-color:#28323F;border-left-color:${C.prim}}
 [data-theme=dark] .tbl.tbl-karten.vw-tbl tbody td:first-child{border-bottom-color:#242E3B}
}

/* — LE PIED DE « KOSTEN » EN FORME CARTE : le total devient la DERNIERE
     carte de la pile, et ses cellules vides cessent d occuper une ligne
     pour rien. — */
@media(max-width:620px){
 .tbl.tbl-karten.vw-tbl tfoot,.tbl.tbl-karten.vw-tbl tfoot tr.kos-sum,.tbl.tbl-karten.vw-tbl tfoot tr.kos-sum td{display:block;width:100%}
 .tbl.tbl-karten.vw-tbl tfoot tr.kos-sum{border:var(--bd);border-left:4px solid ${C.prim};border-radius:var(--r-m);padding:var(--sp-3);margin-top:var(--sp-2);background:${C.skyPale}}
 .tbl.tbl-karten.vw-tbl tfoot tr.kos-sum td{border:none;padding:var(--sp-1) 0;text-align:left;background:transparent}
 .tbl.tbl-karten.vw-tbl tfoot tr.kos-sum td:empty{display:none}
 .tbl.tbl-karten.vw-tbl tfoot tr.kos-sum td.r{text-align:right;font-size:var(--fs-lg)}
 [data-theme=dark] .tbl.tbl-karten.vw-tbl tfoot tr.kos-sum{background:#1B222D;border-color:#28323F}
}

/* — LE RECAP DES COUTS : trois roles, trois formes. L etiquette large en
     capitales, le chiffre serre et tabulaire, la part en texte d aide. — */
.kos-summen{gap:var(--sp-3)}
.kos-summen .kf-lt-b{border-radius:var(--r-m)}
.kos-summen .kf-lt-b b{font-variant-numeric:tabular-nums;line-height:1.05}
.kos-summen .lbl{}
.kos-summen .fns{line-height:1.55}

/* — LES TROIS BARRES DU DATENCENTER (portee, recherche, categories). Une
     seule cadence, la gouttiere de l echelle, et au pouce des boutons qui
     se repartissent la ligne au lieu de se serrer. — */
.dz-leiste{margin-top:var(--sp-3);gap:var(--sp-2)}
.dz-leiste>.btn-ghost.sm{white-space:nowrap}
/* — L ETAT « ENFONCE » QUI N EXISTAIT NULLE PART DANS CE TERRITOIRE.
     .fp-typ-on n est peint que sous un parent .fp-typ : les six filtres du
     Datencenter, ses deux bascules d en-tete et le bouton « Pflicht » du
     registre le portaient SANS ce parent — un Papierkorb ouvert avait
     exactement l air d un Papierkorb ferme. Et les quatre onglets du panneau
     PRUEFUNG portaient .on, defini seulement pour .seg, .side-nav, .drp-item
     et .daychip. Aucune couleur neuve : bord, encre et fond pale de la
     primaire, comme partout ailleurs dans la maison. — */
.dz-leiste>.btn-ghost.fp-typ-on,.dz-kopf.fp-typ-on,.tbl.vw-tbl .btn-ghost.fp-typ-on,.pruef-tab.on{border-color:${C.prim};color:var(--tx-gold);background:${C.primPale};box-shadow:inset 0 0 0 1px ${C.prim}}
.pruef-tab{transition:background var(--tr),border-color var(--tr),color var(--tr)}
[data-theme=dark] .dz-leiste>.btn-ghost.fp-typ-on,[data-theme=dark] .dz-kopf.fp-typ-on,[data-theme=dark] .tbl.vw-tbl .btn-ghost.fp-typ-on,[data-theme=dark] .pruef-tab.on{background:#26221A;color:${C.primSoft}}
@media(max-width:620px){.dz-leiste>.btn-ghost.sm{flex:1 1 auto;justify-content:center}.dz-leiste>.inp.search{flex:1 1 100%;max-width:100%}}

/* — L ETAT VIDE DU TERRITOIRE. Une phrase perdue au milieu du blanc n est
     pas un etat : .empty lui donne une forme, une icone et une
     respiration ; .vw-leer ne fait que la detacher de ce qui precede. — */
.vw-leer{margin-top:var(--sp-3)}

/* — UN SEUL ECART VERTICAL NOMME pour les blocs du territoire qui portaient
     un margin en px dans le JSX (8, 10, 14) : le palier --sp-4. — */
.vw-abstand{margin-top:var(--sp-4)}

/* — LE CHARGEMENT DIT LA FORME DE CE QUI ARRIVE : un squelette, jamais une
     roue qui tourne (le balayage s arrete deja sous prefers-reduced-motion,
     garde globale posee plus haut). — */
.vw-skel{display:flex;flex-direction:column;gap:var(--sp-3);margin-top:var(--sp-3)}
.vw-skel .skel-karte{gap:var(--sp-2)}

/* — LA MATRICE « ALLE MITARBEITER × DOKUMENTTYPEN » garde son defilement
     dans son cadre (la sonde a9-r07 la mesure ainsi) ; ce qui change ici,
     c est la respiration du nom et de son jeton. — */
.ma-dok-name{gap:var(--sp-2)}
/* La LIGNE CHOISIE de la matrice se peignait avec un rgba(49,89,138,.08)
   ecrit en dur dans le JSX — un bleu froid etranger a l ivoire de la maison.
   Meme intention, teinte de la palette, et la cellule collante suit. */
.vw-ma-zeile{cursor:pointer}
/* VT10F 10.09.2026 (SCHIRM a9-r07 @ handy390, loi du pouce L2) : la ligne
   d'un homme dans « Dokumente & Scheine » est une cible tactile (elle ouvre
   son dossier) et ne faisait que 34-40 px sur téléphone. >= 44 px au doigt. */
@media(max-width:620px){.tbl .vw-ma-zeile>td{padding-top:11px;padding-bottom:11px}}
.vw-ma-zeile.on>td{background:${C.primPale}}
.table-scroll .tbl .vw-ma-zeile.on td.b:first-child{background:${C.primPale}}
[data-theme=dark] .vw-ma-zeile.on>td,[data-theme=dark] .table-scroll .tbl .vw-ma-zeile.on td.b:first-child{background:#26221A}

/* Des jetons cote a cote sont des elements d une meme ligne : --sp-2. */
.pruef-chips{gap:var(--sp-2)}

/* — L APERCU D UNE PIECE dans la boite du Datencenter : rayon de la maison
     (--r-s), bord de la palette, et une hauteur en svh — sur un telephone
     couche, 60 vh de PDF poussaient les boutons hors de l ecran. — */
.dz-vorschau{display:block;max-width:100%;max-height:60svh;border-radius:var(--r-s);border:var(--bd)}
.dz-vorschau-pdf{display:block;width:100%;height:60svh;border-radius:var(--r-s);border:var(--bd)}
@media(max-width:560px){.dz-vorschau{max-height:46svh}.dz-vorschau-pdf{height:46svh}}

/* ---- fin verwaltung & documents ---- */

/* ============ kommunikation — premium 05.09 ============
   Territoire 10/13 : la cloche et son panneau, le centre de
   notifications, le Schwarzes Brett (bureau et telephone), les fils de
   chat, la confirmation des Schichten, le tableau des non-confirmees,
   la conduite d intervention (Durchfuehrung, Praesenz) et les Antraege
   cote Disposition.
   CE QUI CHANGE : la MATIERE seulement — surfaces, ombres teintees
   encre, bordures de la palette, rayons de role, poids par role,
   chiffres a chasse fixe, les six etats, mouvement de 170 a 220 ms,
   pendants sombres, et le pouce au telephone. Aucun ecran ne perd un
   mot, un champ, un geste ni un ordre.
   CE QUE CE BLOC REPARE, ET QUI SE MESURE :
   · une douzaine de surfaces cremes tombaient telles quelles en theme
     sombre (.nc-naechste, .nc-gruppe .nc-item, .checkin-ok,
     .ub-konflikt, .ub-stufe, .ub-chip.rot2, .csk-tag.aktiv,
     .team-pill …) ;
   · C.primDeep (#8F7434) portait du TEXTE LU sur fond nuit — environ
     3,3:1 — dans le nom d un fil, l auteur d une bulle, l en-tete du
     Brett et le titre de la prochaine action ;
   · .antrag-tl-schritt lisait en C.slate2, que la regle 13 reserve aux
     filets et aux puces (2,6:1 sur blanc) ;
   · .chat-anhang img portait rgba(0,0,0,.08) et .antrag-einzeln-hint
     un gris froid (#F5F7FA) : deux gris etrangers a l ivoire.
   Ce bloc ne redeclare AUCUNE propriete posee par les rondes
   responsive ; ses media queries n ajoutent que ce qui manquait.
   (Rappel du fichier : aucun backtick dans un commentaire.)
   ======================================================== */
/* — LA CLOCHE ET SON PANNEAU · §3 : ce qui flotte porte --sh-3 ;
     §8 : ce qui apparait prend 220 ms en ease-out. — */
.nbell{border:var(--bd);border-radius:var(--r-s);box-shadow:var(--sh-1);
 transition:border-color var(--tr),background var(--tr),color var(--tr),transform var(--tr),box-shadow var(--tr)}
.nbell:hover{border:var(--bd-strong);transform:translateY(-1px);box-shadow:var(--sh-2)}
.nbell:active{transform:translateY(0) scale(.96);box-shadow:var(--sh-1)}
.mahead .nbell{border:none;box-shadow:none}
.mahead .nbell:hover{transform:none;box-shadow:none}
.nbell-panel{border:var(--bd);border-radius:var(--r-l);box-shadow:var(--sh-3);
 animation:ncIn 220ms cubic-bezier(.2,.7,.3,1)}

/* — LE CENTRE DE NOTIFICATIONS · §5 : un poids par role. Le titre du
     panneau descend de 900 a 600, la ligne de 800 a 700 ; 900 reste au
     chiffre et au jeton. — */
.ncenter{min-width:0}
.nc-head{border-bottom:var(--bd-soft)}
.nc-head b{font-weight:600;line-height:1.28}
.nc-alle{transition:color var(--tr)}
.nc-close{border:var(--bd);border-radius:var(--r-s);
 transition:color var(--tr),border-color var(--tr),background var(--tr)}
.nc-close:hover{background:${C.lineSoft}}
.nc-filter{border-bottom:var(--bd-soft)}
.nc-filter button{border:var(--bd);
 transition:background var(--tr),border-color var(--tr),color var(--tr)}
.nc-filter button:active{transform:scale(.97)}
.nc-body{overscroll-behavior:contain}
.nc-sec{font-weight:800}
.nc-sec i{border-radius:999px;font-weight:800;font-variant-numeric:tabular-nums}
.nc-modus{}
/* La prochaine chose a faire : une carte posee, pas un pave. */
.nc-naechste{border-radius:var(--r-m);box-shadow:var(--sh-1);
 transition:box-shadow var(--tr),transform var(--tr),border-color var(--tr)}
.nc-naechste:hover{transform:translateY(-1px);box-shadow:var(--sh-2)}
.nc-naechste:active{transform:translateY(0) scale(.995);box-shadow:var(--sh-1)}
.nc-naechste b{}
.nc-naechste span{font-weight:700;overflow-wrap:break-word}
.nc-naechste i{line-height:1.55}

/* Une ligne de notification : lisere d etat 4 px, rayon de l objet
   courant, survol qui pose une ombre au lieu de changer de couleur. */
.nc-item{border-radius:var(--r-m);border-left-width:4px;
 transition:background var(--tr),box-shadow var(--tr)}
.nc-item:hover{box-shadow:var(--sh-1)}
.nc-item.erledigt{opacity:.55}
.nc-main{min-width:0}
.nc-t{font-weight:700;min-width:0;overflow-wrap:break-word}
.nc-x{line-height:1.55;overflow-wrap:break-word}
.nc-meta{font-variant-numeric:tabular-nums}
.nc-frist{border-radius:999px}
.nc-neu{box-shadow:0 0 0 3px ${C.primPale}}
.nc-gruppe{border-bottom:var(--bd-soft)}
.nc-gruppe-h{border-radius:var(--r-s);transition:background var(--tr)}
.nc-gruppe-h:hover{background:${C.lineSoft}}
.nc-gruppe-h b{font-weight:700;min-width:0;overflow-wrap:break-word}
.nc-gruppe-h .fns{line-height:1.55}
.nc-akt{border-radius:var(--r-s);
 transition:transform var(--tr),background var(--tr),border-color var(--tr),box-shadow var(--tr)}
.nc-akt:hover{box-shadow:var(--sh-1)}
.nc-akt:active{transform:translateY(0) scale(.97);box-shadow:none}
.nc-akt:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.nc-rueck{border-top-color:${C.line}}

/* §7 — L ETAT VIDE EST UNE FORME, pas une phrase perdue dans du blanc ;
   le CHARGEMENT dit la forme de ce qui arrive : trois barres de
   largeurs differentes valent mieux qu une roue qui tourne. */
.nc-leer{border:1.5px dashed ${C.line};border-radius:var(--r-m);
 margin:var(--sp-3) var(--sp-2);padding:var(--sp-5) var(--sp-4);line-height:1.55}
.nc-leer b{font-size:var(--fs-4xl);opacity:.45;filter:none;margin-bottom:var(--sp-2)}
.nc-skel{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-3) var(--sp-2)}
.an-item,.ma-an-item{border-radius:var(--r-m);box-shadow:var(--sh-2);
 transition:box-shadow var(--tr),border-color var(--tr)}
.an-item-titel,.ma-an-titel{font-weight:700;overflow-wrap:break-word}
.an-item-text,.ma-an-text{line-height:1.55}
.an-item-f,.ma-an-f{border-top-color:${C.lineSoft}}
.an-form{border-radius:var(--r-m);border:var(--bd);box-shadow:var(--sh-1)}
.an-bearb{border-radius:var(--r-s);box-shadow:none}
.an-lbl{}
.an-liste{gap:var(--sp-3)}
.an-offene-namen{line-height:1.55;overflow-wrap:break-word}
.ma-an-head{font-weight:800}
.ma-anschlaege{gap:var(--sp-2)}
/* — BESTAETIGUNG · un bandeau est DANS la carte : lisere d etat a
     gauche, rayon du petit, aucune ombre. — */
.bst-woche,.bst-band{border:var(--bd-soft);border-left:4px solid ${C.amber};
 border-radius:var(--r-s);box-shadow:none}
.bst-woche span,.bst-band b{line-height:1.55}
.bst-neu{line-height:1.55;overflow-wrap:break-word}
.bst-storno{line-height:1.55}
.bst-pill{border-radius:999px}
.bst-grund{line-height:1.55;overflow-wrap:break-word}
.bst-hint{line-height:1.55}
.bst-ok,.bst-nein,.bst-later,.bst-wbtn{border-radius:var(--r-m);
 transition:transform var(--tr),box-shadow var(--tr),background var(--tr),border-color var(--tr)}
.bst-nein,.bst-later{border-width:1px}
.bst-ok:hover:not(:disabled),.bst-wbtn:hover:not(:disabled){transform:translateY(-1px)}
.bst-nein:hover:not(:disabled),.bst-later:hover:not(:disabled){box-shadow:var(--sh-1)}
.bst-ok:active:not(:disabled),.bst-nein:active:not(:disabled),
.bst-later:active:not(:disabled),.bst-wbtn:active:not(:disabled){transform:translateY(0) scale(.97)}
.bst-ok:disabled,.bst-nein:disabled,.bst-later:disabled,.bst-wbtn:disabled{
 opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.ub-row,.ub-rk,.ub-fall{border-radius:var(--r-m);box-shadow:var(--sh-2)}
.ub-name{min-width:0;overflow-wrap:break-word;font-weight:700}
.ub-meta{line-height:1.55;font-variant-numeric:tabular-nums}
.ub-chip,.ub-stufe{border-radius:999px}
.ub-fall-b{line-height:1.55}
.ub-konflikt{border:var(--bd-soft);border-left:3px solid ${C.amber};
 border-radius:var(--r-s);box-shadow:none;line-height:1.55}
.ub-hist{line-height:1.55}
.ub-erf{border-top-color:${C.line}}
.ub-erf-h,.ub-erf-q{}
.pkx-card{border:var(--bd);border-radius:var(--r-l);box-shadow:var(--sh-2)}
.pkx-h>b{font-weight:700}
.pkx-tag{border:var(--bd)}
.pkx-bilanz{border:var(--bd-soft);border-left:3px solid ${C.slate2};
 border-radius:var(--r-s);box-shadow:none;font-variant-numeric:tabular-nums}
.pkx-zeit,.pkx-ist{font-variant-numeric:tabular-nums}
.pkx-row{border-top-color:${C.lineSoft}}
.pkx-actions{border-top:var(--bd-soft)}
.pkx-unbesetzt{padding:0;overflow:hidden}
.pkx-unbesetzt>summary{cursor:pointer;min-height:var(--tap);display:flex;align-items:center;gap:var(--sp-2);padding:var(--sp-3);font-weight:700;line-height:1.45;overflow-wrap:break-word}
.pkx-unbesetzt>summary:focus-visible{outline:2px solid ${C.prim};outline-offset:-2px}
.pkx-unbesetzt-liste{display:grid;gap:var(--sp-1);max-height:280px;overflow:auto;padding:var(--sp-2) var(--sp-3) var(--sp-3);border-top:var(--bd-soft)}
.pkx-unbesetzt-z{padding:var(--sp-2);border:var(--bd-soft);border-radius:var(--r-s);background:${C.card};line-height:1.45;overflow-wrap:break-word}
[data-theme=dark] .pkx-unbesetzt-z{background:#1B222D;border-color:#2A3442}
.anw{border-width:1px;transition:background var(--tr),border-color var(--tr),color var(--tr),transform var(--tr)}
.anw:active{transform:scale(.97)}
.ln-panel{border:var(--bd-soft);border-left:3px solid ${C.slate2};
 border-radius:var(--r-s);box-shadow:none}
.btn-mini{border-radius:var(--r-s);
 transition:transform var(--tr),box-shadow var(--tr),background var(--tr)}
.btn-mini:hover:not(:disabled){transform:translateY(-1px);box-shadow:var(--sh-1)}
.btn-mini:active:not(:disabled){transform:translateY(0) scale(.97);box-shadow:none}
.btn-mini:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.checkin-btn{border-radius:var(--r-m);box-shadow:var(--sh-1);
 transition:transform var(--tr),box-shadow var(--tr)}
.checkin-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:var(--sh-2)}
.checkin-btn:active:not(:disabled){transform:translateY(0) scale(.99);box-shadow:var(--sh-1)}
.checkin-btn:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.checkin-ok{border:var(--bd-soft);border-left:3px solid ${C.green};
 border-radius:var(--r-s);box-shadow:none;line-height:1.55}
.antrag-ic{box-shadow:var(--sh-1)}
.antrag-t{font-weight:700}
.antrag-d{line-height:1.55}
.antrag-m{line-height:1.55;font-variant-numeric:tabular-nums}
.antrag-btns .ok,.antrag-btns .no{border-radius:var(--r-s);border-width:1px;
 transition:transform var(--tr),box-shadow var(--tr),background var(--tr),border-color var(--tr)}
.antrag-btns .ok:active,.antrag-btns .no:active{transform:translateY(0) scale(.97)}
.antrag-einzeln-hint{background:${C.lineSoft};border-left:3px solid ${C.slate2};
 border-radius:var(--r-s);box-shadow:none;line-height:1.55}
.antrag-upload-pruefung{border:var(--bd-soft);border-left:3px solid ${C.slate2};
 border-radius:var(--r-s);box-shadow:none}
.antrag-tl-schritt{color:var(--tx-muted)}
.antrag-kollege-antwort{line-height:1.55}
.antrag-archiv{border-top:var(--bd)}
.sa-typ{flex-wrap:wrap;max-width:100%}
.sa-typ button{border-radius:var(--r-s);
 transition:background var(--tr),border-color var(--tr),color var(--tr),transform var(--tr)}
.sa-typ button:active{transform:scale(.97)}
.msgs-list,.msg-thread{border-radius:var(--r-l);box-shadow:var(--sh-2)}
.msgs-item{transition:background var(--tr)}
.bubbles{overscroll-behavior:contain}
.bub{box-shadow:var(--sh-1)}
.bub-t{line-height:1.55}
.bub-m{font-variant-numeric:tabular-nums}
.bub-n{overflow-wrap:break-word}
.bubbles .dayname{font-weight:800}
.chat-datei{overflow-wrap:anywhere}
.chat-note{line-height:1.55}
.chat-anhang img{border:var(--bd)}
.chat-anhang-chip{border-radius:var(--r-s)}
.chat-schicht-karte{border-radius:var(--r-m);box-shadow:var(--sh-2);
 transition:box-shadow var(--tr),border-color var(--tr),transform var(--tr)}
.chat-schicht-karte:hover{transform:translateY(-2px)}
.chat-schicht-karte:active{transform:translateY(0) scale(.995)}
.chat-schichtliste{gap:var(--sp-3)}
.csk-bst{font-weight:700}
.csk-badge,.csk-meta{font-variant-numeric:tabular-nums}
.csk-tag,.csk-pill{}
.cfh-titel b{font-weight:700}
.team-pill,.chat-team-pill{}
.chat-team-strip .chat-team-pill,.chat-team-zeile .chat-team-pill{
 transition:background var(--tr),border-color var(--tr),color var(--tr),transform var(--tr)}
.chat-team-strip .chat-team-pill:active,.chat-team-zeile .chat-team-pill:active{transform:scale(.97)}
.sendbtn{transition:transform var(--tr),box-shadow var(--tr)}
.sendbtn:active:not(:disabled){transform:scale(.96)}
/* — LE TELEPHONE · §9 : rien ne deborde a 360 / 390, l etiquette passe
     au-dessus du champ, le geste seul prend la ligne entiere. — */
@media(max-width:1020px){
 .antrag-dispo-split{grid-template-columns:minmax(0,1fr)}
 .antrag-dispo-split>.sec:last-child{grid-column:auto}
}
@media(max-width:560px){
 /* 311 . LES DEUX CHAMPS DES MITTEILUNGEN GARDENT LEUR INVITE. Cette ligne
    mettait leur plancher a ZERO sous 560 px, pour que les rangees tiennent.
    Un champ ne passe jamais a la ligne : il TRONQUE, et son invite est la
    seule chose qui dise ce qu on attend de celui qui ecrit. Mesure du
    01.10 a 375 px, texte plus rembourrage du champ :
      Grund (Pflicht)                 117,5 + 26 = 144 px, soit 13,4 ch
      Grund der Ablehnung (optional)  253,9 + 26 = 280 px, soit 26,1 ch
    Les deux planchers sont bornes a 100 % : sur un ecran plus etroit que
    l invite, le champ prend sa rangee au lieu de pousser la sienne hors de
    l ecran. Les trois autres classes de cette ligne ne sont pas mesurees et
    gardent leur zero. */
 .ub-main,.ub-rk-main,.bst-woche-txt{min-width:0}
 .nc-rueck-g{min-width:min(100%,14ch)}
 .nc-grund{min-width:min(100%,27ch)}
 .ub-row{align-items:stretch}
 .ub-main{flex:1 1 100%;width:100%}
 .ub-btns{width:100%}
 .ub-btns>*{flex:1 1 140px;min-height:var(--tap);justify-content:center}
 .bst-form .inp,.ub-erf-row .inp,.ub-erf-q .inp{min-width:0;flex:1 1 100%}
 .an-form-row>.an-lbl{flex:1 1 100%}
 .an-lbl .inp{min-width:0}
 .bst-wbtn{margin-left:0;width:100%}
 .sa-typ{display:flex}
 .sa-typ button{flex:1 1 auto}
 .nc-leer{margin:var(--sp-3) var(--sp-1)}
}
[data-theme=dark] .nc-head,[data-theme=dark] .nc-filter{border-bottom-color:#242E3B}
[data-theme=dark] .nc-close{border-color:#2A3442;color:#93A0AF}
[data-theme=dark] .nc-close:hover{background:#232C39;color:#E8EDF3}
[data-theme=dark] .nc-alle{color:${C.primSoft}}
[data-theme=dark] .nc-alle:hover{color:#E7CE8E}
[data-theme=dark] .nc-modus{color:#9CC3F5}
[data-theme=dark] .nc-sec i{background:#2E1717;color:#E39A96}
[data-theme=dark] .nc-frist{background:#2E2213;color:#D9A05B}
[data-theme=dark] .nc-frist.ueber{background:#2E1717;color:#E39A96}
[data-theme=dark] .nc-naechste{background:linear-gradient(180deg,#26221A,#1B222D);
 border-color:rgba(194,154,75,.34)}
[data-theme=dark] .nc-naechste b{color:${C.primSoft}}
[data-theme=dark] .nc-naechste span{color:#E8EDF3}
[data-theme=dark] .nc-naechste i{color:#9AA6B4}
[data-theme=dark] .nc-gruppe{border-bottom-color:#242E3B}
[data-theme=dark] .nc-gruppe-h{color:#D8DFE9}
[data-theme=dark] .nc-gruppe-h:hover{background:#1B2430}
[data-theme=dark] .nc-gruppe .nc-item{background:#151B24}
[data-theme=dark] .nc-neu{box-shadow:0 0 0 3px rgba(194,154,75,.18)}
[data-theme=dark] .nc-leer{border-color:#2A3442;color:#9AA6B4}
[data-theme=dark] .nc-rueck{border-top-color:#2A3442}
[data-theme=dark] .nc-rueck-b{border-color:#2A3442;color:#9AA6B4}
[data-theme=dark] .nc-ablehngrund{color:#E39A96}
[data-theme=dark] .ma-an-head{color:${C.primSoft}}
[data-theme=dark] .an-item-f,[data-theme=dark] .ma-an-f{border-top-color:#242E3B}
[data-theme=dark] .an-bearb{background:#151B24;border-color:#2E3947}
[data-theme=dark] .an-geaendert{color:#D9A05B}
[data-theme=dark] .bst-woche,[data-theme=dark] .bst-band{border-left-color:#D9A05B}
[data-theme=dark] .bst-grund,[data-theme=dark] .bst-hint{color:#9AA6B4}
[data-theme=dark] .bst-nein{border-color:#4A2B27;color:#E39A96}
[data-theme=dark] .bst-later{border-color:#4A3A1E;color:#D9A05B}
[data-theme=dark] .ub-late{color:#E39A96}
[data-theme=dark] .ub-erf{border-top-color:#2A3442}
[data-theme=dark] .ub-chip.rot{background:#2E1717;color:#E39A96}
[data-theme=dark] .ub-chip.rot2{background:#1B222D;border-color:#4A2B27;color:#E39A96}
[data-theme=dark] .ub-chip.orange{background:#2E2213;color:#D9A05B}
[data-theme=dark] .ub-chip.blau{background:#182434;border-color:#2A3442;color:#9CC3F5}
[data-theme=dark] .ub-stufe{background:#232C39;color:#9AA6B4}
[data-theme=dark] .ub-stufe.s2{background:#2E2213;color:#D9A05B}
[data-theme=dark] .ub-stufe.s3{background:#2E1717;color:#E39A96}
[data-theme=dark] .ub-konflikt{background:#2E2213;border-color:#4A3A1E;
 border-left-color:#D9A05B;color:#E3C089}
[data-theme=dark] .pkx-card{box-shadow:var(--sh-2)}
[data-theme=dark] .pkx-bilanz{border-left-color:#5A6675}
[data-theme=dark] .pkx-row{border-top-color:#242E3B}
[data-theme=dark] .ln-panel{border-left-color:#5A6675}
[data-theme=dark] .checkin-ok{background:#16261A;border-color:#2A4230;
 border-left-color:#8FD19E;color:#8FD19E}
[data-theme=dark] .antrag-einzeln-hint,[data-theme=dark] .antrag-upload-pruefung{border-left-color:#5A6675}
[data-theme=dark] .antrag-tl-schritt{border-color:#2A3442;color:#9AA6B4}
[data-theme=dark] .antrag-tl-schritt.tl-erledigt{background:#16261A;border-color:#2A4230;color:#8FD19E}
[data-theme=dark] .antrag-kollege-antwort{border-left-color:#2A3442}
[data-theme=dark] .antrag-archiv{border-top-color:#28323F}
[data-theme=dark] .antrag-btns .no{background:#1B222D;border-color:#4A2B27;color:#E39A96}
[data-theme=dark] .team-pill{background:#1B222D;border-color:#28323F;color:#D8DFE9}
[data-theme=dark] .bub-n{color:${C.primSoft}}
[data-theme=dark] .bubbles .dayname{color:${C.primSoft};border-bottom-color:#242E3B}
[data-theme=dark] .csk-bst,[data-theme=dark] .cfh-titel b{color:${C.primSoft}}
[data-theme=dark] .csk-tag.aktiv{background:#16261A;color:#8FD19E}
[data-theme=dark] .chat-anhang img{border-color:#2A3442}
.csk-ini{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;
 border-radius:50%;border:var(--bd-soft);background:${C.lineSoft};color:${C.ink};font-weight:700}
[data-theme=dark] .csk-ini{background:#232C39;border-color:#2A3442;color:#E8EDF3}
.bub.me .csk-ini{background:rgba(26,39,56,.12);border-color:rgba(26,39,56,.2);color:${C.ink}}
/* ---- fin kommunikation — premium 05.09 ---- */
/* == wochenplan & kasten — premium 05.09 == */
/* ===================================================================
   TERRITOIRE 3/13 : PLANUNG > Wochenplan — le selecteur de semaine, la
   barre du plan, la mosaique des sept jours (.wm-*), le Kasten dessine
   (.k2-*) et les panneaux d Einsatzsteuerung (.geld-banner.reihe).
   Reference : docs/AUTOPILOT/V10/DESIGN-PREMIUM-2026-09-05.md
   (Rappel propre a ce fichier : aucun backtick dans un commentaire.)
   =================================================================== */
/* IL NE CHANGE NI UNE COULEUR DE LA PALETTE, NI UN MOT, NI UN GESTE :
   bordures ramenees a 1 px de la palette (1,5 sur .wp, .k2-in,
   .daychip), rayons des trois roles, chiffres a chasse fixe la ou deux
   valeurs se comparent, les six etats sur chaque cible, la loi du
   pouce la ou les rondes l avaient laissee a 30 ou 40 px, et les
   pendants sombres qui manquaient. */
/* CE BLOC NE REDECLARE AUCUNE PROPRIETE POSEE PAR LES RONDES
   RESPONSIVE, sauf pour DURCIR la loi du pouce (40 -> 44) la ou elle
   etait a moitie appliquee : une regle a moitie appliquee se lit comme
   une regle appliquee. Ses propres media viennent en fin de bloc.
*/
/* · .wp — le selecteur ouvre l ecran, on le voit mille fois par jour.
   · .plan-toolbar .conf-pill — un compteur (12/18, 148:30 h) est un
     chiffre comparable : chasse fixe. Sa couleur mesurait 3,2:1 sur
     blanc (C.prim) ; le meme or, un cran plus profond, mesure 4,7:1 —
     le ton que la maison emploie deja pour son or lu (.sec-n).
*/
/* · .wm-* — la mosaique gagne l ecrasement qui lui manquait (on ne
     change pas de couleur en pressant, on pose l objet) ; l emplacement
     vide dit enfin qu il est refuse en lecture seule — opacite et
     curseur, JAMAIS pointer-events seul, sinon le lecteur d ecran perd
     l information qu il y a la une commande ; et la croix qui vide un
     jour cesse de dependre d un survol des qu il y a un doigt.
*/
/* · .k2-* — champs a 1 px, anneau de focus de la maison, le nom du
     jour redescend de 900 a 700 (900 est reserve au chiffre et au
     chip), et six surfaces qui rendaient CREME sur du charbon.
   · .dist-korr-* — un kilometrage se compare donc il s aligne ; le
     filet de la derniere ligne pendait dans le vide ; la lucarne de
     340 px ne connaissait pas la hauteur d un telephone.
*/
/* · .gb-* — les trois panneaux d Einsatzsteuerung portaient leur cadre
     en style EN LIGNE : 2 px de bleu, d or ou de rouge, et un gris
     #555 pour le texte d aide. 2 px n existe pas dans la langue (sauf
     le filet dore d en-tete), et un gris fige en ligne ne connait pas
     le theme sombre — il rendait environ 2:1 sur du charbon. Le cadre
     devient 1 px de la palette avec un lisere de 4 px qui porte la
     couleur d etat, et le texte d aide passe par la feuille.
   =================================================================== */
.wp button{border:var(--bd);border-radius:var(--r-m);box-shadow:var(--sh-1);color:${C.ink};
 transition:border-color var(--tr),box-shadow var(--tr),transform var(--tr),background var(--tr)}
.wp button:hover:not(:disabled){border:var(--bd-strong);box-shadow:var(--sh-2)}
.wp button:active:not(:disabled){transform:scale(.97);box-shadow:var(--sh-1)}
.wp button:disabled{opacity:.45;box-shadow:none;cursor:not-allowed}
.wp select{border:var(--bd);border-radius:var(--r-m);box-shadow:var(--sh-1);
 font-variant-numeric:tabular-nums;transition:border-color var(--tr),box-shadow var(--tr)}
.wp select:hover{border:var(--bd-strong)}
.wp select:focus{outline:none;border-color:${C.prim};box-shadow:var(--ring)}
[data-theme=dark] .wp button,[data-theme=dark] .wp select{border-color:#303C4C}
.plan-toolbar .conf-pill{border:var(--bd);border-radius:999px;box-shadow:var(--sh-1);
 color:#8F6E2C;font-variant-numeric:tabular-nums}
[data-theme=dark] .plan-toolbar .conf-pill{background:#1B222D;border-color:#28323F;color:#E4C98D}
.addweek .inp{font-variant-numeric:tabular-nums}
.wm-range,.wm-dh .wm-n,.wm-meta b,.wm-conf,.wm-found{font-variant-numeric:tabular-nums}
.wm-found{border-radius:999px;padding:3px 10px}
[data-theme=dark] .wm-found{background:#221D12;border-color:#4A3D22;color:#E4C98D}
[data-theme=dark] .wm-free{color:#6C7784}
.wm-card{transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr)}
.wm-card:active{transform:translateY(0) scale(.995);box-shadow:var(--sh-1)}
.wm-slot{transition:border-color var(--tr),color var(--tr),background var(--tr)}
.wm-slot:active:not(:disabled){transform:scale(.99)}
.wm-slot:disabled{opacity:.45;cursor:not-allowed}
.wm-slot:disabled:hover{background:transparent;border-color:${C.line}}
.wm-slot:disabled:hover .wm-slot-ic{background:transparent;border-color:#D8CBAF;color:#9C8442}
.wm-slot:disabled:hover .wm-slot-t{color:${C.slate2}}
.wm-add{transition:border-color var(--tr),color var(--tr),background var(--tr)}
.wm-add:active{transform:scale(.99)}
@media(pointer:coarse){.wm-card .wm-del{opacity:1}}
.wm-resize-grip{transition:background var(--tr)}
[data-theme=dark] .wm-resize-grip{background:#3A4656}
[data-theme=dark] .wm-resize:hover .wm-resize-grip{background:#D8B978}
.k2-in{border:var(--bd);border-radius:var(--r-s);
 transition:border-color var(--tr),box-shadow var(--tr)}
.k2-in:focus{box-shadow:var(--ring)}
.k2-dn{font-weight:700}
.k2-team th{}
.k2-team td{font-variant-numeric:tabular-nums}
.k2-fuelsum{border-radius:var(--r-s);font-variant-numeric:tabular-nums}
.daychip{border:var(--bd);border-radius:var(--r-s);
 transition:border-color var(--tr),background var(--tr),color var(--tr),box-shadow var(--tr)}
.daychip:active{transform:scale(.97)}
.k2-chk{border:var(--bd);border-radius:999px;
 transition:border-color var(--tr),background var(--tr),color var(--tr),transform var(--tr)}
.k2-chk:active{transform:scale(.98)}
.k2-close{border-radius:var(--r-s);
 transition:background var(--tr),border-color var(--tr),color var(--tr),transform var(--tr)}
.k2-close:active{transform:scale(.97)}
.k2-mini{border-radius:var(--r-s)}
.k2-mini:active:not(:disabled){transform:scale(.94)}
.k2-mini:disabled{opacity:.45;cursor:not-allowed;transform:none}
.k2-ph{border-radius:var(--r-l)}
.k2-empty{line-height:1.55}
[data-theme=dark] .k2-foot{background:#161C26;border-top-color:#28323F}
[data-theme=dark] .k2-fuelsum{background:#221D12;border-color:#4A3D22;color:#E9EEF4}
[data-theme=dark] .k2-fuelsum b{color:#E4C98D}
[data-theme=dark] .k2-fuelsum-l,[data-theme=dark] .k2-fuelsum-sep,
[data-theme=dark] .k2-subh{color:#9AA6B4}
[data-theme=dark] .k2-tblist li{background:#1B222D;border-color:#28323F;color:#C4CEDA}
[data-theme=dark] .k2-ph-ic,[data-theme=dark] .k2-empty-ic{background:#221D12;border-color:#4A3D22}
.dist-korr-b{border:var(--bd);border-radius:var(--r-m);max-height:min(60vh,340px)}
.dist-korr-z{border-bottom:var(--bd-soft)}
.dist-korr-z:last-child{border-bottom:0}
.dist-korr-km{font-variant-numeric:tabular-nums}
.dist-korr-s{line-height:1.55}
.gb-fokus{border:var(--bd);border-left:4px solid ${C.slate2}}
.gb-fokus.gb-oben{align-items:flex-start}
.gb-fokus.gb-blau{border-left-color:${C.blue}}
.gb-fokus.gb-gold{border-left-color:${C.prim}}
.gb-fokus.gb-rot{border-left-color:${C.red}}
.gb-fokus.gb-saat{border-style:dashed;border-left-style:solid}
.gb-note{color:var(--tx-muted);line-height:1.55}
[data-theme=dark] .gb-fokus{border-color:#28323F}
[data-theme=dark] .gb-fokus.gb-blau{border-left-color:#7BA3D4}
[data-theme=dark] .gb-fokus.gb-gold{border-left-color:#D8B978}
[data-theme=dark] .gb-fokus.gb-rot{border-left-color:#D97C77}
[data-theme=dark] .gb-note{color:#9AA6B4}
/* Le jeton bleu de l en-tete du Kasten (Unterkunft) etait le seul .wchip
   sans pendant sombre : il rendait bleu pale sur du charbon. */
[data-theme=dark] .wchip.blue{background:#15212E;color:#7BA3D4}
/* Le bouton primaire est pleine largeur par nature ; dans une LIGNE de
   correction il coupe la ligne en deux. Il reprend sa taille d objet. */
.dist-korr-z .btn-prim{width:auto;padding:9px 16px;font-size:var(--fs-md)}
@media(max-width:820px){
 .wp button{width:var(--tap);height:var(--tap)}
 .wp select{min-height:var(--tap)}
 .daychip{min-height:var(--tap)}
 .k2-mini{width:var(--tap);height:var(--tap)}
 .k2-close{min-height:var(--tap);display:inline-flex;align-items:center;justify-content:center}
 .k2-chk{min-height:var(--tap);padding:0 14px}
 .wm-resize{height:var(--tap)}
 .wm-add,.wm-slot{min-height:var(--tap)}
}
@media(max-width:640px){
 .k2-strip{flex-wrap:wrap;row-gap:var(--sp-2);padding:var(--sp-2) var(--sp-3)}
 .k2-strip .k2-rechnr{flex:1 1 100%;max-width:none}
 .k2-modal{padding:var(--sp-3) var(--sp-2)}
 .k2-day{padding:var(--sp-3)}
}
@media(max-width:620px){
 .wm-slot{height:auto;padding:var(--sp-3) var(--sp-2)}
 .wm-slot{min-height:88px}
}
/* ---- fin wochenplan & kasten — premium 05.09 ---- */

/* === composants partages & dialogues — premium 05.09 (territoire 13/13) ===
   src/components/*, la boite de la maison (frage(), Bestaetigen), les
   champs et les selects, les boutons, les chips, les lignes-cartes, les
   etats vides, les squelettes, le focus visible, le mouvement sobre.
   Ce qui est vu partout est juge partout : ces regles sont TRANSVERSALES,
   aucune ne nomme un module. Une finition de POSTE qui entrerait en
   conflit avec une regle de telephone deja posee plus haut vit dans un
   @media(min-width:641px) : le telephone garde le dernier mot. */

/* — 1 · LA BOITE DE LA MAISON ET TOUTES LES MODALES. Ce qui flotte porte
     --sh-3 (contact serre + diffusion large), un rayon de CONTENANT, et une
     apparition de 220 ms en ease-out : au dela de 260 ms l app parait lente,
     et un rebond fait sautiller une boite qui annonce un geste destructeur. */
.modal{box-shadow:var(--sh-3);animation:flIn var(--tr-slow) cubic-bezier(.2,.7,.3,1)}
.modal-h b{font-weight:600;line-height:1.25}
.modal-h:after{height:2px} /* le filet dore d un en-tete fait 2 px, pas 2,5 */
.m-x{transition:background var(--tr),color var(--tr)}
@media(min-width:641px){.modal{border-radius:var(--r-l)}}
/* Au telephone la boite tient DANS l ecran visible : 100svh est la seule
   hauteur qui exclut la barre d adresse deployee, et le corps defile a
   l interieur (regle deja posee par la ronde coquille). */
@media(max-width:640px){
  .modal-bg>.modal,.modal-bg[role=dialog]>.modal{max-height:min(90dvh,calc(100svh - 16px))}
}

/* — LA BOITE frage() (Bestaetigen) : sa largeur, son corps et ses blocs
     vivaient EN LIGNE dans le JSX — des paddings hors echelle que personne
     ne pouvait relire ni reprendre en theme sombre. */
.frage-box{max-width:460px;width:92vw}
/* 30.09.2026 — LA QUESTION AU-DESSUS DE TOUT VOILE DE CONTENU. Elle vivait
   au niveau de .modal-bg (50) : le voile de la phase C (60), l apercu d un
   fichier (120) et .k2-modal (1000) la couvraient, et la question posee
   depuis eux restait derriere, invisible. Elle passe au-dessus d eux, et
   reste sous le tiroir du telephone et ses voiles (8500 et plus). */
.modal-bg.frage-bg{z-index:1100}
.frage-b{padding:var(--sp-1) 22px 0}
.frage-t{margin:var(--sp-2) 0 0;font-size:var(--fs-lg);line-height:1.5}
.frage-det{margin-top:var(--sp-3);white-space:pre-line}
.frage-blk{margin-top:var(--sp-3)}
.frage-lbl{margin-bottom:var(--sp-2)}
.frage-geheim{display:flex;gap:var(--sp-2);align-items:stretch}
.inp.frage-voll{width:100%;max-width:100%}
@media(max-width:560px){
  .frage-geheim{flex-wrap:wrap}
  .frage-geheim>.inp{flex:1 1 100%}
  .frage-geheim>.btn-ghost{flex:1 1 100%;justify-content:center;min-height:var(--tap)}
}

/* — 2 · LES RANGEES DE RESULTATS (recherche Dispo et Mitarbeiter). La
     selection au clavier portait son anneau EN LIGNE dans le JSX, en double
     de l etat aria-selected. Les six etats vivent dans la feuille. */
.modal [role=listbox] [role=option]{border-radius:var(--r-m);box-shadow:var(--sh-1)}
.modal [role=listbox] [role=option]:hover{box-shadow:var(--sh-2)}
.modal [role=listbox] [role=option]:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.modal [role=listbox] [role=option]:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.modal [role=listbox] [role=option] .fns{line-height:1.55}
/* Le curseur clavier : la liste garde le focus sur le champ (aria-activedescendant),
   donc :focus-visible ne peut PAS le dire — c est aria-selected qui le porte. */
.modal [role=listbox] [role=option][aria-selected="true"]{outline:2px solid ${C.prim};outline-offset:1px}
@media(max-width:820px){.modal [role=listbox] [role=option]{min-height:var(--tap)}}
@media(hover:none){.modal [role=listbox] [role=option]:hover{transform:none}}

/* — 3 · LA PASTILLE D EQUIPE, vue dans quinze ecrans, n avait aucun pendant
     sombre : creme sur du charbon. Une surface sans version sombre est un
     defaut, pas un oubli. */
.team-pill{transition:border-color var(--tr),background var(--tr),box-shadow var(--tr),transform var(--tr)}
.team-pill:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
[data-theme=dark] .team-pill{background:#1B222D;border-color:#28323F;color:#E4EAF2}

/* — 4 · LES CIBLES AU POUCE (loi L2 : 44 px sous 820). On ne touche QUE la
     HAUTEUR des boutons larges : une largeur minimale dans une barre etroite
     pousserait la page hors de l ecran, ce que la loi I interdit. */
@media(max-width:820px){
  .btn-dark,.btn-ghost,.btn-prim,.filebtn{min-height:var(--tap)}
  .iconbtn,.mini,.m-x{min-width:var(--tap);min-height:var(--tap)}
}
/* 05.09 : .btn-mini n etait releve que sous 640 px — entre 641 et 820 il
   retombait a environ 32 px de haut, sous la loi du pouce. Meme seuil que
   ses freres, 820 px. */
@media(max-width:820px){
  .btn-mini{min-height:var(--tap);display:inline-flex;align-items:center;justify-content:center}
}
/* Le desactive dit son etat sans se cacher du lecteur d ecran. */
.btn-mini:disabled,.chip-pick:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}

/* — 6 · LES BANDEAUX : dans la carte, jamais sur elle. Aucune ombre (posee
     au bloc V25), un lisere d etat, un rayon de PETIT objet — et un pendant
     sombre pour la boite d erreur, qui n en avait pas. */
.errbox{border-radius:var(--r-s);border:var(--bd-soft);border-left:3px solid ${C.red};line-height:1.55}
[data-theme=dark] .errbox{background:#2A1614;color:#E39A96;border-color:#432420;border-left-color:#E39A96}

/* — 7 · LES CHIFFRES S ALIGNENT. Deux montants l un sous l autre se
     comparent a l oeil ; sans chasse fixe on se trompe de ligne. */
.tbl td.r,.tbl th.r,.tbl td.mono,.tbl th.mono,.tbl td.tnum,.tbl th.tnum,
.drow .mono,.kf-item .mono,.kf-item-z .mono{font-variant-numeric:tabular-nums}

/* — 8 · TABLEAU DEVENU CARTE (sous 620) : la carte prend la matiere de la
     maison — rayon d objet, ombre a deux couches, etiquette de colonne
     large comme un chip. La regle est etendue, jamais reecrite. */
@media(max-width:620px){
  .tbl.tbl-karten tbody tr{border-radius:var(--r-m);box-shadow:var(--sh-2);
    padding:var(--sp-3);margin-bottom:var(--sp-3)}
  .tbl.tbl-karten td[data-lbl]:before{margin-bottom:var(--sp-1)}
}
[data-theme=dark] .tbl.tbl-karten tbody tr{box-shadow:var(--sh-2)}

/* Editable employee cards need full-width fields, unlike label/value tables. */
@media(max-width:620px){
  .tbl.tbl-karten.stamm-mitarbeiter tbody td[data-lbl]{display:block;min-width:0;
    padding:var(--sp-2) 0;text-align:left}
  .tbl.tbl-karten.stamm-mitarbeiter tbody td[data-lbl]:before{content:attr(data-lbl);
    display:block;margin:0 0 var(--sp-1);font-weight:800}
  .tbl.tbl-karten.stamm-mitarbeiter tbody td[data-lbl]>.inp{width:100%;max-width:100%;
    min-width:0;min-height:var(--tap);font-size:var(--fs-md)}
  .tbl.tbl-karten.stamm-mitarbeiter .datum-feld input[type=date]{min-width:0}
  .tbl.tbl-karten.stamm-mitarbeiter .konto-st{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
  .tbl.tbl-karten.stamm-mitarbeiter td[data-lbl]>.btn-ghost{min-height:var(--tap)}
}
@media(min-width:621px){
  .stamm-mitarbeiter td:nth-child(1)>.inp{min-width:28ch}
  .stamm-mitarbeiter td:nth-child(2)>.inp{min-width:22ch}
  .stamm-mitarbeiter td:nth-child(3)>.inp{min-width:17ch}
  .stamm-mitarbeiter td:nth-child(4)>.datum-feld{min-width:calc(16ch + 36px)}
  .stamm-mitarbeiter td:nth-child(5)>.inp{min-width:30ch}
}
@media(max-width:820px){
  .datum-feld.inp,.tbl td .datum-feld.inp{min-height:var(--tap)}
}

/* — 9 · LA LIGNE-CARTE ET LA FICHE : les six etats, y compris celui qui
     n existe pas au doigt — hover. L etat actif ECRASE, il ne colore pas. */
.kf-item.klickbar:hover{transform:translateY(-2px);
  box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 36px rgba(26,39,56,.10)}
.kf-item.klickbar:active{transform:translateY(0);box-shadow:var(--sh-2)}
.drow.klickbar{transition:background var(--tr)}
[data-theme=dark] .kf-item.klickbar:hover{box-shadow:var(--sh-2)}
@media(hover:none){
  .kf-item.klickbar:hover,.drow.klickbar:hover{transform:none}
  .kf-item.klickbar:hover{box-shadow:var(--sh-2)}
}
@media(max-width:560px){.drow{gap:var(--sp-2);row-gap:var(--sp-1)}}

/* — 10 · LES BOUTONS DE CONTACT (ContactActions). Ils portaient leurs
     tailles EN LIGNE (11 / 12,5 px, hors echelle) et n avaient ni focus, ni
     etat actif, ni pendant sombre. Les COULEURS ne bougent pas : ce sont
     exactement celles qui etaient en ligne. */
.contact-actions{display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.contact-actions .ca-name{font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.4}
.contact-actions.ca-sm .ca-name{font-size:var(--fs-xxs)}
.ca-btn{display:inline-flex;align-items:center;gap:var(--sp-1);padding:5px 10px;
  border:1px solid transparent;border-radius:var(--r-s);
  font-weight:800;font-size:var(--fs-sm);line-height:1.4;
  white-space:nowrap;text-decoration:none;box-shadow:var(--sh-1);
  transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr)}
.ca-btn.ca-sm{padding:3px 8px;font-size:var(--fs-xs)}
.ca-btn:hover{transform:translateY(-1px);box-shadow:var(--sh-2)}
.ca-btn:active{transform:translateY(0);box-shadow:var(--sh-1)}
.ca-btn:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.ca-tel{background:${C.primPale};color:var(--tx-gold);border-color:${C.primSoft}}
/* 05.09 : #25D366 est le vert d une marque, pas celui de la maison — et il
   rendait 1,9:1 sous du blanc. Vert de la palette : 6,2:1. */
.ca-wa{background:${C.green};color:#fff}
.ca-mail{background:${C.lineSoft};color:${C.ink};border-color:${C.line}}
[data-theme=dark] .contact-actions .ca-name{color:#9AA6B4}
[data-theme=dark] .ca-tel{background:#2E2412;color:#E7C98C;border-color:#5A4423}
[data-theme=dark] .ca-mail{background:#242E3B;color:#E4EAF2;border-color:#28323F}
@media(hover:none){.ca-btn:hover{transform:none}}
@media(max-width:820px){.ca-btn{min-height:var(--tap);padding-left:var(--sp-3);padding-right:var(--sp-3)}}

/* — 11 · LA SIGNATURE AU DOIGT. Le bouton de remise a zero mesurait 15 px
     de haut sous le pouce, juste sous la zone ou l on vient de signer. */
.signatur-wrap{border-radius:var(--r-m)}
.signatur-pad{border-radius:var(--r-s)}
.signatur-fuss{gap:var(--sp-2);padding:var(--sp-1) var(--sp-2)}
.signatur-fuss .fns{line-height:1.55;min-width:0;overflow-wrap:break-word}
.signatur-fuss .linkbtn{min-height:var(--tap);display:inline-flex;align-items:center;flex:0 0 auto}
[data-theme=dark] .signatur-fuss .fns{color:#9AA6B4}

/* — 12 · L APERCU DE FICHIER. Il flotte, donc --sh-3 ; sous 640 il occupe
     tout l ecran (rayon 0, 100dvh, regle posee plus haut) — c est pourquoi
     la finition du POSTE est enfermee dans son propre @media. */
@media(min-width:641px){
  .datei-vorschau{border-radius:var(--r-l);box-shadow:var(--sh-3)}
}
.datei-vorschau-h{gap:var(--sp-2)}
.datei-mini-hinweis>p{line-height:1.55}
@media(max-width:820px){
  .datei-vorschau-h .btn-ghost,.datei-vorschau-h .m-x{min-height:var(--tap)}
}

/* — 13 · LES TOASTS flottent au-dessus de tout : --sh-3, un rayon d objet,
     et une apparition de 220 ms au lieu de 300. */
.toast{border-radius:var(--r-m);box-shadow:var(--sh-3);
  animation-duration:var(--tr-slow);animation-timing-function:cubic-bezier(.2,.7,.3,1)}

/* — 14 · LE CHARGEMENT D UN ECRAN A LA DEMANDE. Un ecran a une forme
     connue : trois barres la disent mieux qu une phrase seule. Le mot de la
     maison reste, sous le squelette. */
.skel-lade{display:flex;flex-direction:column;gap:var(--sp-2)}
.skel-lade .fns{margin-top:var(--sp-2);line-height:1.55;display:block}

/* — 15 · LA MARQUE DE RECTIFICATION : un compte se lit a chasse fixe, et
     des capitales serrees se collent. */
.richtig-marke{font-variant-numeric:tabular-nums}
/* ---- fin composants partages & dialogues ---- */
/* ==== fuhrpark & kraftstoff — premium 05.09 ==== */
/* Ordre de Wilfrid (05.09.2026, 08 h) : plus premium partout, et toute
   l app responsive. LE FOND NE BOUGE PAS — memes ecrans, memes mots,
   memes gestes : ce bloc ne travaille QUE la matiere (surfaces, ombres,
   bordures, rayons, espacements, poids, etats, mouvement, pouce).
   PERIMETRE : selecteurs propres au territoire (kfs-*, fp-*, fz-prot-*,
   kf-pruef-*, kf-tx*, kf-route/kf-pt, kf-vorschlag, kf-recap-*, kf-per-*,
   kf-fahrt*, kf-ber-*, kf-abzug, kf-ocr, kf-belegok, kf-papierkorb,
   kf-datei*, kf-frei*, kf-tuev-weg, kf-revision). Les surfaces COMMUNES
   (.sec, .kf-item, .kf-chip, .hint, .kf-lt-akt, .kf-lt-b, .kf-zahl) sont
   posees par le socle en V25 : on ne les redeclare pas — sauf deux
   definitions ABSENTES, reparees juste dessous.
   Reference : docs/AUTOPILOT/V10/DESIGN-PREMIUM-2026-09-05.md
   (Rappel du fichier : aucun backtick dans un commentaire.) */
/* 1 · DEUX DEFINITIONS QUI MANQUAIENT — un modificateur sans regle ne
   casse pas, il ne FAIT rien, et c est ce qui le rend introuvable.
   .kf-chip.amber etait ecrit dans trois ecrans (Belege und Konten,
   MitAutoRecap, Lohnabzuege) et n a jamais existe : la pastille
   Lohnabzug vorgeschlagen sortait sans fond ni couleur, au milieu de ses
   soeurs vertes et rouges. Meme paire que .kf-chip.orange.
   PROPRIETAIRE : socle. Declaree UNE seule fois, ICI — trois ecrans la
   posent (Belege und Konten, MitAutoRecap, Lohnabzuege) ; qu aucun d eux ne
   la redeclare chez lui. */
.kf-chip.amber{background:${C.amberSoft};color:${C.amber}}
[data-theme=dark] .kf-chip.amber{background:#2E2213;color:#D9A05B}
/* .kf-hinweis modifiait .kf-abl (la boite ROUGE d un refus) pour dire un
   AVERTISSEMENT qui ne refuse rien — l atelier, le TUEV qui approche.
   Sans regle, l avertissement criait comme une interdiction. Bandeau
   ambre, DANS la carte : pas d ombre, lisere gauche, rayon du petit. */
.kf-abl.kf-hinweis{background:${C.amberSoft};border:var(--bd-soft);
 border-left:3px solid ${C.amber};color:${C.amber};border-radius:var(--r-s);
 box-shadow:none;line-height:1.55}
[data-theme=dark] .kf-abl.kf-hinweis{background:#2E2213;color:#D9A05B;border-left-color:#D9A05B}
/* 2 · LE STEPPER DE LA DEMANDE (kfs-*) — le seul ecran du territoire que
   le Mitarbeiter tient dans la main. Contenant a --r-l, objet a --r-m,
   ombre de carte a deux couches, une seule cadence. */
.kfs{gap:var(--sp-3)}
.kfs-head{border:var(--bd);border-radius:var(--r-l);box-shadow:var(--sh-2);
 padding:var(--sp-3) var(--sp-2) 18px}
.kfs-dot{border-radius:var(--r-s);padding:var(--sp-1) 2px;transition:color var(--tr)}
.kfs-dot i{transition:background var(--tr),color var(--tr),box-shadow var(--tr)}
.kfs-dot span{line-height:1.3}
.kfs-dot:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.kfs-bar{background:${C.lineSoft};border-radius:999px}
.kfs-bar div{transition:width var(--tr-slow)}
.kfs-body{border:var(--bd);border-radius:var(--r-l);box-shadow:var(--sh-2);
 padding:var(--sp-4);gap:var(--sp-2)}
/* 900 est reserve au chiffre et a la pastille : le titre d etape va a 600. */
.kfs-t{font-size:var(--fs-lg);font-weight:600;line-height:1.28;
 margin-bottom:var(--sp-1)}
.kfs-opts{gap:var(--sp-2)}
.kfs-opt{border:var(--bd);border-radius:var(--r-m);
 transition:border-color var(--tr),background var(--tr),box-shadow var(--tr),transform var(--tr)}
.kfs-opt:hover{border-color:#E2D9C8}
.kfs-opt:active{transform:scale(.98)}
.kfs-opt:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.kfs-opt.on{box-shadow:inset 0 0 0 1px ${C.prim},var(--sh-1)}
.kfs-opt b{font-weight:700}
.kfs-opt span{line-height:1.4}
.kfs-list{gap:var(--sp-2)}
.kfs-schicht{border:var(--bd);border-radius:var(--r-m);padding:var(--sp-3);
 transition:border-color var(--tr),background var(--tr),box-shadow var(--tr),transform var(--tr)}
.kfs-schicht:hover{border-color:#E2D9C8;box-shadow:var(--sh-1)}
.kfs-schicht:active{transform:scale(.995)}
.kfs-schicht:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.kfs-sd b,.kfs-sm b{font-weight:700}
.kfs-sd em{}
.kfs-sm span{line-height:1.5}
.kfs-un{}
.kfs-umweg{border-radius:var(--r-m);padding:var(--sp-3);gap:var(--sp-2)}
.kfs-hr{border-top:var(--bd-soft);padding-top:var(--sp-3);margin-top:var(--sp-1);gap:var(--sp-2)}
.kfs-nav{gap:var(--sp-3)}
/* Le recapitulatif du dernier pas est un BANDEAU dans la carte : donc pas
   d ombre, et le rayon de ce qu on POSE sur une surface. */
.kfs-recap{border:var(--bd-soft);border-radius:var(--r-s);padding:var(--sp-3) var(--sp-4);
 gap:var(--sp-2);box-shadow:none}
.kfs-upl{gap:var(--sp-2)}
.kfs-upok{border-radius:999px;padding:var(--sp-2) var(--sp-3)}
[data-theme=dark] .kfs-upok{background:#1B222D;color:#CDD6E2}
/* 3 · LE CHIFFRE PROPOSE — le seul heros de l ecran de demande. */
.kf-vorschlag{border-radius:var(--r-l);padding:var(--sp-5) var(--sp-4);gap:var(--sp-1);
 box-shadow:var(--sh-1)}
.kf-vt{line-height:1.4}
.kf-vv{line-height:1.05;font-variant-numeric:tabular-nums}
.kf-vh{line-height:1.55}
/* 4 · LA ROUTE (start, umwege, ziel) et les faits chiffres. */
.kf-route{gap:var(--sp-1)}
.kf-pt{line-height:1.5}
.kf-pt em{line-height:1.55}
.kf-row{gap:var(--sp-3);line-height:1.5}
.kf-k{text-transform:uppercase}
/* Un montant, un kilometrage, un compteur se comparent a la verticale. */
.kf-v,.kf-vv,.kf-recap-sum b,.kf-pruef-box b{font-variant-numeric:tabular-nums}
/* 5 · LA PRUEFUNG DU TANKBELEG — deux montants face a face. C est un
   BANDEAU dans la carte de la transaction : aucune ombre. */
.kf-pruef{border:var(--bd-soft);border-left:3px solid ${C.blue};border-radius:var(--r-s);
 padding:var(--sp-3) var(--sp-4);gap:var(--sp-2);box-shadow:none}
.kf-pruef-h{line-height:1.55}
.kf-pruef-vs{gap:var(--sp-3)}
.kf-pruef-box{border:var(--bd-soft);border-radius:var(--r-s);padding:var(--sp-2) var(--sp-4);
 box-shadow:none;transition:border-color var(--tr),background var(--tr)}
.kf-pruef-box b{line-height:1.15}
.kf-pruef-abw{border-radius:999px;line-height:1.4}
.kf-ocr{border-radius:999px;line-height:1.4}
.kf-unsicher{color:${C.amber};font-weight:700}
[data-theme=dark] .kf-unsicher{color:#D9A05B}
/* 6 · LE FIL DU TANKBELEG — messages entre le magasin et l homme. */
.kf-txchat{gap:var(--sp-2)}
.kf-txchat-b{border:var(--bd-soft);border-radius:var(--r-m);padding:var(--sp-3);
 gap:var(--sp-2);box-shadow:none}
.kf-txmsg{border-radius:var(--r-s);padding:var(--sp-2) var(--sp-3);box-shadow:none}
.kf-txmsg-w{}
.kf-txmsg-t{line-height:1.5}
/* 7 · LE RECAP DU PLAN (Mitarbeiter mit Auto) et sa navigation de periode. */
.kf-per{gap:var(--sp-3);margin-bottom:var(--sp-3)}
.kf-per-nav{gap:var(--sp-2)}
.kf-per-lbl{font-weight:700;font-variant-numeric:tabular-nums}
.kf-recap-sum{gap:var(--sp-4);margin-bottom:var(--sp-3);line-height:1.55}
.kf-recap{gap:var(--sp-2)}
.kf-recap-z{border:var(--bd);border-radius:var(--r-m);padding:var(--sp-3) var(--sp-4);
 box-shadow:var(--sh-2);transition:border-color var(--tr),box-shadow var(--tr)}
.kf-recap-z:hover{border-color:#E2D9C8}
.kf-recap-d{font-variant-numeric:tabular-nums}
.kf-recap-n{font-weight:700}
.kf-recap-c{gap:var(--sp-2)}
/* Une pastille qui OUVRE quelque chose se voit aussi au clavier. */
.kf-chip.klickbar{cursor:pointer;transition:box-shadow var(--tr),transform var(--tr)}
.kf-chip.klickbar:hover{box-shadow:var(--sh-1)}
.kf-chip.klickbar:active{transform:scale(.97)}
.kf-chip.klickbar:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
/* 8 · LE BERICHT ET LES FAHRTEN. */
.kf-ber-z{transition:background var(--tr)}
.kf-ber-z:focus-visible{outline:2px solid ${C.prim};outline-offset:-2px}
.kf-ber-detail{margin-top:var(--sp-4);gap:var(--sp-2)}
.kf-fahrten{gap:var(--sp-2)}
.kf-fahrt{border:var(--bd);border-radius:var(--r-m);padding:var(--sp-3) var(--sp-4);
 box-shadow:var(--sh-2)}
/* 9 · LE COMPTE DU MITARBEITER — coupures annoncees, pieces, corbeille. */
.kf-abzug{margin-top:var(--sp-2);padding:var(--sp-3) var(--sp-4);gap:var(--sp-2);
 box-shadow:none;line-height:1.5}
.kf-abzug b{font-variant-numeric:tabular-nums}
.kf-belegok{line-height:1.55}
.kf-frei{font-variant-numeric:tabular-nums}
.kf-frei-tgl{border:var(--bd);transition:border-color var(--tr),color var(--tr),background var(--tr)}
.kf-frei-tgl:focus-within{outline:2px solid ${C.prim};outline-offset:2px}
.kf-papierkorb .kf-item-t{color:var(--tx-muted)}
.kf-datei{gap:var(--sp-2)}
.kf-datei-bild{border-radius:var(--r-m);box-shadow:var(--sh-2)}
/* Le fichier disparu se disait dans un rouge ecrit a la main dans le JSX. */
.kf-datei-fehlt{font-style:normal;color:${C.red};font-weight:700}
[data-theme=dark] .kf-datei-fehlt{color:#E39A96}
.kf-revision{margin-top:var(--sp-2);gap:var(--sp-2)}
.kf-tuev-weg{font-variant-numeric:tabular-nums}
/* 10 · LE CHARGEMENT — un contenu de forme connue arrive en SQUELETTE,
   jamais derriere une phrase seule au milieu du blanc. Le mot reste (meme
   texte, meme clef) : il coiffe les barres et porte le role status. Le
   balayage s arrete sous prefers-reduced-motion, par la garde globale
   posee plus haut dans ce fichier. */
.kf-laden{display:flex;flex-direction:column;gap:var(--sp-2);
 background:${C.card};border:var(--bd);border-radius:var(--r-m);
 padding:var(--sp-4);box-shadow:var(--sh-2)}
.kf-laden-t{font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted);
 line-height:1.55;margin-bottom:var(--sp-1)}
[data-theme=dark] .kf-laden{background:#1B222D;border-color:#28323F}
[data-theme=dark] .kf-laden-t{color:#9AA6B4}
/* 11 · LE FUHRPARK — reglages, formulaire de vehicule, historique. */
.fp-einst{gap:var(--sp-3)}
.fp-form{gap:var(--sp-3)}
.fp-typ{gap:var(--sp-2)}
.fp-typ .btn-ghost{transition:border-color var(--tr),background var(--tr),color var(--tr),transform var(--tr)}
.fp-typ .btn-ghost:active{transform:scale(.98)}
.fp-form-fehler{margin-top:var(--sp-2)}
.fp-hist{border-top:var(--bd-soft);padding-top:var(--sp-2);gap:var(--sp-1)}
.fp-hist-z{border:var(--bd-soft);border-radius:var(--r-s);padding:var(--sp-2) var(--sp-3);
 gap:var(--sp-2);line-height:1.5;box-shadow:none}
.fp-hist-z b{font-weight:700}
.fp-periode-form{gap:var(--sp-3)}
/* La case a cocher d un protocole signe : une vraie cible, pas un carre. */
.fz-prot-check{border:1px solid rgba(176,137,60,.35);border-radius:var(--r-m);
 padding:var(--sp-3);gap:var(--sp-3);line-height:1.5;
 transition:border-color var(--tr),background var(--tr)}
.fz-prot-check:hover{border-color:${C.prim}}
.fz-prot-check:focus-within{outline:2px solid ${C.prim};outline-offset:2px}
[data-theme=dark] .fz-prot-check{background:#26221A;border-color:#4A3A1E;color:#E0E7F0}
/* 12 · RESPONSIVE — 360 / 390 / 768 / 1440. Rien ne deborde, rien ne se
   chevauche, et sous le pouce tout fait 44 px (loi L2).
   Les quatre tableaux du parc (Fuehrerscheine, Protokolle, Versicherung,
   Kfz-Kosten) prennent l enveloppe .table-scroll.tbl-karten — grammaire
   data-l, deja posee par la maison. Ici, seulement le confort du geste
   DANS la carte, et la cellule sans etiquette qui ne reserve rien. */
@media(max-width:620px){
 .tbl-karten .tbl td .linkbtn{min-width:var(--tap);min-height:var(--tap);
  display:inline-flex;align-items:center;justify-content:center}
}
@media(max-width:820px){
 .kfs-dot,.kfs-opt,.kfs-schicht{min-height:var(--tap)}
 .kfs-nav>.btn-ghost,.kfs-nav>.btn-prim,.kfs-upl>.btn-ghost{min-height:var(--tap)}
 .kfs-umweg>.linkbtn,.kfs-upok>.linkbtn{min-height:var(--tap);min-width:var(--tap);
  display:inline-flex;align-items:center;justify-content:center}
 .kf-per-nav .btn-ghost.sm{min-width:var(--tap);min-height:var(--tap)}
 .kf-frei-tgl{min-height:var(--tap)}
 .fz-prot-check{min-height:var(--tap)}
 .fp-typ .btn-ghost{min-height:var(--tap)}
 .kf-datei>.linkbtn{min-height:var(--tap);display:inline-flex;align-items:center}
 .kf-pruef .kf-lt-akt>.btn-ghost,.kf-pruef .kf-lt-akt>.bst-ok{min-height:var(--tap)}
}
@media(max-width:640px){
 /* Densite du telephone : la carte descend d un cran. */
 .kfs-body,.kf-laden{padding:var(--sp-3)}
 .kfs-head{border-radius:var(--r-m);padding:var(--sp-2) var(--sp-1) 16px}
 .kfs-body{border-radius:var(--r-m)}
 .kf-vorschlag{border-radius:var(--r-m);padding:var(--sp-4) var(--sp-3)}
 .kf-recap-z,.kf-fahrt{padding:var(--sp-3)}
 /* Une ligne de recap devient un bloc : la date, le nom, puis le reste. */
 .kf-recap-z{align-items:flex-start;gap:var(--sp-2)}
 .kf-recap-d,.kf-recap-n{min-width:0}
 .kf-recap-b{flex:1 1 100%;min-width:0}
 .kf-recap-c{flex:1 1 100%}
 .kf-per{gap:var(--sp-2)}
 .kf-per-nav{flex:1 1 100%;justify-content:space-between}
 .kf-per-lbl{min-width:0;flex:1 1 auto}
 /* Le formulaire du parc tient sur une colonne, ses champs pleine largeur. */
 .fp-einst{gap:var(--sp-2)}
 .fp-einst .lbl,.fp-einst .inp{width:100%}
 .fp-einst>.btn-prim.fp-einst-btn{width:100%}
 .fp-postfach-kopf{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:var(--sp-2)}
 .fp-postfach-kopf>.kf-item-t{grid-column:1/-1}
 .fp-postfach-kopf>.grow{display:none}
 .fp-postfach-kopf>.kf-chip{grid-column:1;justify-self:start}
 .fp-postfach-kopf>.fp-einst-btn{grid-column:1/-1;width:100%;justify-content:center}
 .fp-fahrt-strecke{align-items:flex-start;flex-direction:column}
 .fp-periode-form>.lbl,.fp-periode-form .inp{width:100%}
 .kfs-recap{padding:var(--sp-3)}
 /* Deux montants face a face ne tiennent pas sur 360 px : ils s empilent,
    et le signe egal cesse d etre un mur entre eux. */
 .kf-pruef{padding:var(--sp-3)}
 .kf-pruef-vs{gap:var(--sp-2)}
 .kf-pruef-box{flex:1 1 100%}
 .kf-pruef-mitte{width:100%;text-align:center}
 .kf-txmsg{max-width:100%}
 .kf-datei-bild{max-width:100%}
 .inp.kf-betrag{width:100%}
}
@media(max-width:390px){
 /* Le chiffre heros descend d un cran. */
 .kf-vv{font-size:var(--fs-4xl)}
 .kf-pruef-box b{font-size:var(--fs-xl)}
}
/* ---- fin fuhrpark & kraftstoff — premium 05.09 ---- */
/* ===================================================================
   MATERIAL & QR — PREMIUM 05.09.2026   (territoire 7/13)

   « Les couleurs sont deja bonnes, mais le rendu doit etre plus
   premium partout » (Wilfrid, 05.09, 08 h). La palette ne bouge donc
   pas d un pixel : ce bloc ne travaille que la MATIERE des ecrans du
   materiel et du QR — MaterialLage, Artikel im Lager, Ausgabe et
   Rueckgabe, le Radar, le Journal des Bewegungen, la Pruefung, et
   les feuilles beschaedigt / verloren.

   Il vit en FIN de feuille : a specificite egale la derniere regle
   gagne, et c est ce qu on veut d une finition (ombre, rayon,
   cadence, etat). Toute propriete qu une ronde responsive posait
   pour le telephone est reprise plus bas dans SA propre requete
   media : le telephone garde le dernier mot.

   Rien de ce qui suit ne renomme, ne supprime ni ne deplace une
   classe : on ajoute. Reference :
   docs/AUTOPILOT/V10/DESIGN-PREMIUM-2026-09-05.md
   =================================================================== */

/* -- 1. LES CARTES. Une seule ombre pour toute la maison — deux
      couches teintees encre : un contact serre qui pose l objet, une
      diffusion large qui le souleve. Les ombres brunes (44,35,20) que
      le materiel portait depuis V21 rendaient gris sale sur l ivoire.
      Un rayon par surface : --r-m pour l objet courant. -- */
.mat-verf .mat-qr-karte,
.mat-verf .kf-liste .kf-item,
.mat-verf .mat-pruef-grid article,
.ma-mat-card{border-radius:var(--r-m);box-shadow:var(--sh-2);
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr)}
/* Une rangee de registre n est pas une carte qui flotte : elle se pose.
   Trente diffusions de 24 px l une sous l autre font un brouillard. */
.ma-mat-history-row{border-radius:var(--r-m);box-shadow:var(--sh-1)}
.mat-verf .mat-qr-karte:hover,
.mat-verf .kf-liste .kf-item:hover,
.ma-mat-card:hover{transform:translateY(-2px);
 box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 36px rgba(26,39,56,.11)}
/* Un doigt ne survole rien : au telephone la carte ne se souleve pas. */
@media(hover:none){
 .mat-verf .mat-qr-karte:hover,
 .mat-verf .kf-liste .kf-item:hover,
 .ma-mat-card:hover{transform:none;box-shadow:var(--sh-2)}
}
[data-theme=dark] .mat-verf .mat-qr-karte:hover,
[data-theme=dark] .mat-verf .kf-liste .kf-item:hover,
[data-theme=dark] .ma-mat-card:hover{box-shadow:var(--sh-2)}
/* Le cadre dore du QR reste la signature de l ecran — il gagne le
   rayon de ce qui est POSE SUR une surface, et sa cadence. */
.mat-verf .mat-qr-karte .qr-wrap{border-radius:var(--r-s)}
.mat-verf .mat-qr-karte>div>b{font-weight:700}
.ma-mat-card-icon,.ma-mat-qty,.ma-mat-stats>div{border-radius:var(--r-s)}
.ma-mat-return,.ma-mat-qr-preview{border-radius:var(--r-m)}

/* -- 2. LES BANDEAUX. Un bandeau est DANS la carte, pas SUR elle :
      jamais d ombre, un filet d etat a gauche, le rayon du petit
      objet, et le texte d aide qui respire a 1.55. -- */
.mat-pruef-details,.ma-mat-handover-info{border:var(--bd-soft);
 border-left:3px solid ${C.line};border-radius:var(--r-s);
 padding:var(--sp-3);box-shadow:none;line-height:1.55}
.mat-pruef-label{border-radius:var(--r-s);padding:var(--sp-2) var(--sp-3);
 font-weight:800;line-height:1.4;box-shadow:none}
.mat-admin-danger{border-radius:var(--r-s);border:var(--bd-soft);
 border-left:4px solid ${C.red};padding:var(--sp-3);box-shadow:none}
.ma-mat-empty{border-radius:var(--r-m);box-shadow:none;line-height:1.55}
.mat-verf .hint,.mat-verf .fns,.mat-lage .hint,.mat-lage .fns{line-height:1.55}
[data-theme=dark] .mat-pruef-details,
[data-theme=dark] .ma-mat-handover-info{border-left-color:#3A4656}
[data-theme=dark] .mat-admin-danger{border-left-color:#E39A96}

/* -- 3. LE PANNEAU DES REGLAGES QR. Il n est pas dans une carte : il
      EST le contenant, donc le rayon du contenant et l ombre de la
      carte au repos. Sa bordure venait d un gris froid (19,26,38,.10)
      qui se voyait comme une tache sur l ivoire. -- */
.mat-verf .mat-qr-settings{border-radius:var(--r-l);padding:var(--sp-4);
 box-shadow:var(--sh-2)}
.mat-verf .mat-qr-settings>b{}
.mat-qr-switch{border:var(--bd);font-weight:800;
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr),background var(--tr),color var(--tr)}
.mat-verf .mat-qr-switch:hover{border-color:#D4BC85}
.mat-qr-switch:focus-within{outline:2px solid ${C.prim};outline-offset:2px}
[data-theme=dark] .mat-qr-switch:focus-within{outline-color:${C.primSoft}}
[data-theme=dark] .mat-verf .mat-qr-settings>b{color:#E4C98D}
[data-theme=dark] .mat-verf .mat-qr-karte .fns:first-of-type{color:#D9BE86}

/* -- 4. LE CHIFFRE. Deux quantites l une sous l autre doivent
      s aligner, sinon on les compare a l oeil et on se trompe : un
      inventaire entier se lit ainsi. -- */
.mat-verf .kv,.mat-verf .tbl td,.mat-verf .kf-item-z b,
.mat-verf .drow b,.mat-lage .kf-zahl b,.mat-lage .kf-item-h b,
.ma-mat-qty,.ma-mat-stats strong,.ma-mat-history-value strong,
.ma-mat-history-row b{font-variant-numeric:tabular-nums}
.ma-mat-qty{}

/* -- 5. LE JOURNAL ET L ECHTZEIT. L en-tete d un tableau est une
      etiquette : capitales larges, mais pas au-dela de .08em — plus
      loin, les mots se defont. -- */
.mat-verf .tbl th{}
.mat-verf .tbl td{line-height:1.5}
.mat-verf .tbl tbody tr{transition:background var(--tr)}
[data-theme=dark] .mat-verf .tbl tbody tr:hover{background:rgba(212,188,133,.10)}
/* La cellule qui dit « il n y a rien » occupe la ligne entiere : elle
   se centre et prend l air d un etat vide, pas d une valeur manquante. */
.mat-verf .tbl td.mat-leer{padding:var(--sp-5) var(--sp-3);text-align:center;
 color:var(--tx-muted);line-height:1.55}

/* -- 6. LES SIX ETATS. Repos, survol, ecrasement, focus, desactive,
      vide — les memes partout. « Ins Lager zurueckbringen » et le
      grand bouton de scan etaient les deux seules cibles de l ecran
      MA a n avoir AUCUN etat desactive : grisees par le code, elles
      restaient noires et bombees a l ecran. -- */
.ma-mat-return,.ma-mat-scan,.ma-mat-qr-preview{
 transition:transform var(--tr),box-shadow var(--tr),background var(--tr),border-color var(--tr)}
.ma-mat-return:disabled,.ma-mat-scan:disabled,.ma-mat-qr-preview:disabled{
 opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.ma-mat-return:active:not(:disabled),.ma-mat-qr-preview:active:not(:disabled){transform:scale(.985)}
.ma-mat-scan:focus-visible,.ma-mat-qr-preview:focus-visible{outline-color:#E7D5A8}
.ma-mat-scan small{opacity:.84}
.ma-mat-eyebrow{font-weight:800}
/* La ligne « des propositions du radar attendent » s ouvre au clic :
   elle porte donc le curseur, l anneau et le survol d une cible, pas
   seulement un pointeur pose en style en ligne. */
.mat-verf .okrow.klickbar{cursor:pointer;border-radius:var(--r-s);
 transition:background var(--tr),box-shadow var(--tr)}
.mat-verf .okrow.klickbar:hover{box-shadow:var(--sh-1)}
.mat-verf .okrow.klickbar:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}

/* -- 7. LE CHARGEMENT. Une photo de Rueckgabe arrive APRES l ecran :
      on montre sa FORME, jamais une roue qui tourne — l oeil sait
      deja ou regarder quand l image arrive. Le balayage s arrete sous
      prefers-reduced-motion (garde globale, plus haut). -- */
.mat-laedt:before{content:"";display:block;height:104px;margin-bottom:var(--sp-2);
 border-radius:var(--r-s);background:${C.lineSoft};
 background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.62),transparent);
 background-repeat:no-repeat;background-size:60% 100%;background-position:-60% 0;
 animation:matLaedt 1.4s ease-in-out infinite}
@keyframes matLaedt{to{background-position:160% 0}}
[data-theme=dark] .mat-laedt:before{background-color:#232D3A;
 background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.09),transparent)}

/* -- 8. LES TITRES DE CARTE et l ecran BESTANDSLAGE (MaterialLage).
      Un titre de carte va a 700 et se serre a -.005em : c est ce qui
      le distingue du titre de section (600) sans le faire crier. -- */
.mat-lage .kf-item-t,.mat-verf .kf-item-t{font-weight:700}
.mat-lage .kf-liste .kf-item{border-radius:var(--r-m);box-shadow:var(--sh-2);
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr)}
.mat-lage .kf-item.klickbar:hover{transform:translateY(-2px);
 box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 36px rgba(26,39,56,.11)}
@media(hover:none){.mat-lage .kf-item.klickbar:hover{transform:none;box-shadow:var(--sh-2)}}
[data-theme=dark] .mat-lage .kf-item.klickbar:hover{box-shadow:var(--sh-2)}

/* -- 9. LE HERO « MEIN MATERIAL ». Meme ombre teintee encre que le
      reste de la maison, le rayon du contenant, l espacement sur
      l echelle. -- */
.ma-mat-hero{border-radius:var(--r-l);padding:var(--sp-5);
 box-shadow:0 2px 6px rgba(26,39,56,.10),0 24px 56px rgba(26,39,56,.22)}
.ma-mat-scan{padding:var(--sp-3) var(--sp-4);border-radius:var(--r-m)}

/* -- 10. LES CHAMPS DES BARRES D ACTION (transfert, Sammel-Rueckgabe,
       refus d une Pruefung). Une etiquette au-dessus de son champ,
       jamais a cote ; et le champ ne pousse plus la rangee hors de la
       carte — c est ce qui faisait deborder la page a 360 px. -- */
.mat-verf .kf-lt-akt>.lbl,.mat-verf .kf-item-z .lbl{display:flex;
 flex-direction:column;gap:var(--sp-1);margin:0;min-width:0}
.mat-verf .kf-lt-akt>.inp,.mat-verf .kf-item-z>.inp{max-width:100%}

/* ---------------------------------------------------------------
   LE TELEPHONE — 360 / 390 / 768. Ces requetes viennent APRES tout
   ce qui precede : ce qui est ecrit ici a le dernier mot, comme la
   loi de la maison le demande.
   --------------------------------------------------------------- */

/* Sous 820 px, toute cible fait 44 px — hauteur ET largeur. Un signe
   de transfert de quinze pixels n est pas une cible, c est un piege. */
@media(max-width:820px){
 .mat-verf .seg2 button,.mat-verf .btn-mini,.mat-verf .mat-qr-switch,
 .mat-verf .mat-foto-btn,.ma-mat-return,.ma-mat-qr-preview,
 .ma-mat-scan{min-height:var(--tap)}
 .mat-verf .btn-mini,.mat-verf .mat-pruef-grid .btn-mini{min-height:var(--tap);min-width:var(--tap)}
}

/* Sous 620 px, les deux tableaux du suivi sont deja des cartes
   (.table-scroll.tbl-karten, etiquette data-l). On leur donne la
   matiere des autres cartes — et on rend l en-tete au lecteur
   d ecran : display:none le retirait de l arbre d accessibilite,
   clip-path le garde lisible pour qui n a pas d yeux. */
@media(max-width:620px){
 .mat-verf .tbl-karten .tbl thead{display:block;position:absolute;
  width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
  clip-path:inset(50%);white-space:nowrap;border:0}
 .mat-verf .tbl-karten .tbl tr{border:var(--bd);border-left:4px solid ${C.prim};
  border-radius:var(--r-m);box-shadow:var(--sh-2);
  padding:var(--sp-3) var(--sp-4);margin-bottom:var(--sp-3)}
 .mat-verf .tbl-karten .tbl td{padding:var(--sp-1) 0;gap:var(--sp-3)}
 .mat-verf .tbl-karten .tbl td:before{color:var(--tx-muted);font-weight:800}
 [data-theme=dark] .mat-verf .tbl-karten .tbl tr{border-color:#28323F;
  border-left-color:${C.prim};box-shadow:var(--sh-2)}
 .mat-verf .kf-lt-akt>.lbl,.mat-verf .kf-item-z .lbl{flex:1 1 100%}
 .mat-verf .kf-lt-akt>.lbl>.inp,.mat-verf .kf-item-z .lbl>.inp,
 .mat-verf .kf-lt-akt>.inp,.mat-verf .kf-item-z>.inp{width:100%;
  max-width:100%;min-width:0}
}

/* Sous 640 px : la densite descend d un cran, le hero garde son coin
   arrondi vers le bas, et une feuille de scan tient dans l ecran —
   hauteur reelle du telephone (svh), defilement A L INTERIEUR de la
   feuille, jamais celui de la page. */
@media(max-width:640px){
 .ma-mat-hero{padding:var(--sp-4) var(--sp-3);
  border-radius:0 0 var(--r-l) var(--r-l)}
 .mat-verf .mat-qr-karte,.ma-mat-card{border-radius:var(--r-m)}
 .ma-mat-sheet,.mat-aktion-sheet{max-height:calc(100svh - var(--sp-3));
  overflow-y:auto;overscroll-behavior:contain}
 .mat-verf .kf-lt-akt{gap:var(--sp-2)}
}

/* Sous 390 px, le chiffre heros descend d un cran : a cette largeur
   il mangeait la colonne de son etiquette. */
@media(max-width:390px){
 .ma-mat-stats strong{font-size:var(--fs-xl)}
 .ma-mat-qty{font-size:var(--fs-xl)}
 .mat-verf .kf-lt-akt>*{max-width:100%}
}
/* -- 11. DERNIERS DETAILS. Une carte DANS une feuille flottante ne
       creuse pas une deuxieme profondeur : elle garde son bord et rend
       son ombre. Et trois textes rouges restaient illisibles en theme
       sombre (rouge encre sur charbon, environ 2,4:1). -- */
.mat-aktion-sheet .kf-item,.ma-mat-sheet .kf-item{box-shadow:none;border-radius:var(--r-m)}
[data-theme=dark] .ma-mat-history-row small.ma-mat-history-storno{color:#E39A96}
[data-theme=dark] .ma-mat-form-error{color:#E39A96!important}
[data-theme=dark] .ma-mat-qty,
[data-theme=dark] .ma-mat-return{box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
/* ---- fin material & qr — premium 05.09 ---- */

/* ===================================================================
   statistik & kosten — premium 05.09
   (Rentabilitaet je Baustelle, Kostenmodell / Kosten-Inventar,
    Kosten-Zuordnung, Defizit-Analyse, Wirtschafts-Cockpit, PeriodSwitch)

   LA PALETTE NE BOUGE PAS : pas une couleur neuve ici. On pose la
   MATIERE que la langue de design demande — bords de la palette, rayons
   de role, ombres teintees encre a deux couches, echelle d espacement,
   chiffres tabulaires, six etats, etat vide, squelette, 44 px au pouce,
   cartes sous 620 px, et un pendant sombre pour chaque surface neuve.

   Tout est scope sous .stk (le cadre des quatre ecrans du Statistiker) :
   zero collision avec les autres territoires, qui ecrivent en meme temps.
   =================================================================== */

/* — 1 · LES BOUTONS DU TERRITOIRE. Ils portaient un bord de 1,5 px et un
     rayon de 11 px — deux valeurs etrangeres au vocabulaire de la maison —
     et n avaient ni ecrasement, ni anneau de focus, ni curseur refuse. — */
.stk .btn{border:var(--bd);border-radius:var(--r-m);
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr),background var(--tr),color var(--tr)}
.stk .btn:hover:not(:disabled){border-color:#E2D9C8;box-shadow:var(--sh-2);transform:translateY(-1px)}
.stk .btn:active:not(:disabled){transform:translateY(0) scale(.97);box-shadow:var(--sh-1)}
.stk .btn:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.stk .btn:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.stk .btn.ok{box-shadow:0 1px 2px rgba(26,39,56,.06),0 8px 20px rgba(176,137,60,.24),inset 0 1px 0 rgba(255,255,255,.35)}
.stk .btn.ok:hover:not(:disabled){box-shadow:0 2px 5px rgba(26,39,56,.07),0 14px 30px rgba(176,137,60,.30),inset 0 1px 0 rgba(255,255,255,.4)}
.stk .btn.ghost{box-shadow:none}
.stk .btn.ghost:hover:not(:disabled){background:${C.lineSoft}}
[data-theme=dark] .stk .btn.ghost:hover:not(:disabled){background:#1B222D}

/* — 2 · LA LOI DU POUCE (langue §9.3). Sous 820 px, chaque cible du
     territoire fait 44 px de haut : les cinq exports, les decisions de la
     file, les champs de la barre d actions et du formulaire. — */
@media(max-width:820px){
 .stk .btn,.stk .btn.sm{min-height:var(--tap);padding-top:0;padding-bottom:0}
 .stk .st-actions .inp,.stk .st-form .inp,.stk .st-sortl .inp,.stk .sec-act .inp{min-height:var(--tap)}
 .stk .st-form .btn{height:var(--tap)}
}

/* — 3 · LE COMMUTATEUR DE PERIODE. Le titre de periode est un TITRE : il
     va a 600, serre — le 900 est reserve au chiffre et au chip (langue
     §5.1). Sous 560 px la barre s empile au lieu de pousser la page. — */
.stk .st-period{gap:var(--sp-3);margin-bottom:var(--sp-4)}
.stk .st-nav{gap:var(--sp-2)}
.stk .st-nav button{border:var(--bd);border-radius:var(--r-m);font-weight:700;
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr),color var(--tr)}
.stk .st-nav button:hover{box-shadow:var(--sh-1)}
.stk .st-nav button:active{transform:scale(.97)}
.stk .st-nav button:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.stk .st-nav>b{font-weight:600;color:${C.ink}}
[data-theme=dark] .stk .st-nav>b{color:#E6ECF3}
@media(max-width:560px){
 .stk .st-period{flex-direction:column;align-items:stretch}
 .stk .st-period .seg{width:100%}
 .stk .st-nav{justify-content:space-between}
 .stk .st-nav>b{flex:1 1 auto;min-width:0}
 .stk .st-actions .inp{flex:1 1 100%;min-width:0}
}

/* — 4 · LES BANDEAUX (langue §6). Un bandeau est DANS la carte, jamais
     SUR elle : aucune ombre, un rayon de petit objet, un lisere gauche de
     4 px qui dit l etat, et l espacement pris sur l echelle. — */
.stk .st-pausch{border-radius:var(--r-s);padding:var(--sp-3) var(--sp-4);box-shadow:none;margin-bottom:var(--sp-4)}
.stk .st-pausch-summe{font-variant-numeric:tabular-nums}
.stk .st-pausch .fns{line-height:1.55}
.stk .st-verdict{border-radius:var(--r-s);padding:var(--sp-3) var(--sp-4);box-shadow:none;
 gap:var(--sp-3);margin-bottom:var(--sp-4);line-height:1.55}
.stk .st-verdict.neg{border-left:4px solid ${C.red}}
.stk .st-verdict.pos{border-left:4px solid ${C.green}}
.stk .st-verdict.warn{border-left:4px solid ${C.slate2}}
.stk .st-verdict .st-basis{font-weight:700}
.stk .st-warnhint{border-left:3px solid ${C.amber}}
@media(max-width:560px){
 .stk .st-verdict{flex-direction:column;align-items:flex-start;gap:var(--sp-2)}
 .stk .st-verdict .st-basis{margin-left:0}
}

/* — 5 · LES CHIFFRES SE COMPARENT (langue §5.3). Deux montants l un sous
     l autre doivent s aligner, sinon on les lit a l oeil et on se trompe. — */
.stk .tbl td,.stk .tbl th,.stk .kf-chip,.stk .wchip,.stk .uk-fakten>span{font-variant-numeric:tabular-nums}

/* — 6 · LE TABLEAU DE RENTABILITE. Douze colonnes d argent : l en-tete est
     une ETIQUETTE (800, capitales, +.08em) et la premiere colonne reste
     sous les yeux pendant que l argent defile — la table ne quitte jamais
     son cadre (sonde a9-r19). — */
.stk table.st-rent th{font-weight:800}
.stk table.st-rent tbody tr{transition:background var(--tr)}
.stk table.st-rent tfoot .st-sum td{}
@media(min-width:621px){
 .stk .tbl-wrap.ts-karten table.st-rent thead th:first-child,
 .stk .tbl-wrap.ts-karten table.st-rent tbody td:first-child,
 .stk .tbl-wrap.ts-karten table.st-rent tfoot td:first-child{position:sticky;left:0;z-index:1;background:${C.card}}
 .stk .tbl-wrap.ts-karten table.st-rent thead th:first-child{z-index:3}
 .stk .tbl-wrap.ts-karten table.st-rent tbody tr.st-neg td:first-child{background:${C.redSoft}}
 .stk .tbl-wrap.ts-karten table.st-rent tfoot .st-sum td:first-child{background:${C.skyPale}}
 [data-theme=dark] .stk .tbl-wrap.ts-karten table.st-rent thead th:first-child,
 [data-theme=dark] .stk .tbl-wrap.ts-karten table.st-rent tbody td:first-child{background:#141B26}
 [data-theme=dark] .stk .tbl-wrap.ts-karten table.st-rent tbody tr.st-neg td:first-child{background:#2E1616}
 [data-theme=dark] .stk .tbl-wrap.ts-karten table.st-rent tfoot .st-sum td:first-child{background:#1B222D}
}
/* Sous 620 px la meme table devient des cartes NOMMEES — la grammaire de
   la maison (etiquette data-lbl a gauche, chiffre a droite, la Baustelle
   en titre), posee ici sur .st-rent parce que sa classe est epinglee par
   un banc et ne peut pas recevoir .tbl-karten. */
@media(max-width:620px){
 .stk table.st-rent{display:block;width:100%;min-width:0}
 .stk table.st-rent thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 .stk table.st-rent tbody,.stk table.st-rent tfoot{display:block}
 .stk table.st-rent tbody tr,.stk table.st-rent tfoot tr{display:block;background:${C.card};
  border:var(--bd);border-left:4px solid ${C.prim};border-radius:var(--r-m);
  padding:var(--sp-3);margin-bottom:var(--sp-3);box-shadow:var(--sh-2)}
 .stk table.st-rent td{display:flex;align-items:baseline;justify-content:space-between;
  gap:var(--sp-3);border:0;padding:var(--sp-1) 0;text-align:right;overflow-wrap:break-word}
 .stk table.st-rent td[data-lbl]:before{content:attr(data-lbl);flex:0 0 44%;text-align:left;
  font-size:var(--fs-xxs);font-weight:800;text-transform:uppercase;color:var(--tx-muted)}
 .stk table.st-rent td:first-child{display:block;text-align:left;font-size:var(--fs-md);
  font-weight:700;color:${C.ink};padding:0 0 var(--sp-2);
  margin-bottom:var(--sp-2);border-bottom:var(--bd-soft)}
 .stk table.st-rent td:first-child:before{content:none}
 .stk table.st-rent td:empty{display:none}
 .stk table.st-rent td:last-child{justify-content:flex-end;padding-top:var(--sp-2)}
 .stk table.st-rent td:last-child .btn{min-width:var(--tap)}
 .stk table.st-rent tbody tr.st-neg{border-left-color:${C.red}}
 .stk table.st-rent tbody tr.st-neg td,.stk table.st-rent tbody tr:hover td{background:transparent}
 .stk table.st-rent tfoot tr.st-sum{background:${C.skyPale}}
 .stk table.st-rent tfoot .st-sum td{border-top:0;background:transparent}
 [data-theme=dark] .stk table.st-rent tbody tr{background:#1B222D;border-color:#28323F}
 [data-theme=dark] .stk table.st-rent tfoot tr.st-sum{background:#1B222D;border-color:#28323F}
 [data-theme=dark] .stk table.st-rent td:first-child{color:#E7EDF5;border-bottom-color:#28323F}
 [data-theme=dark] .stk table.st-rent tbody tr.st-neg td{background:transparent}
}

/* — 7 · LE KOSTEN-INVENTAR. Une carte ne contient jamais une carte
     (langue §6) : la table de l inventaire vit DANS la section, elle garde
     donc son bord et perd son ombre. Le retour au standard devient une
     vraie pilule, et le selecteur qui deplace des milliers d euros montre
     enfin son anneau de focus. — */
.stk .ki-tabelle{border:var(--bd);border-radius:var(--r-m);box-shadow:none}
.stk .ki-tabelle .ki-zeile{transition:background var(--tr)}
.stk .ki-tabelle .ki-zeile:hover{background:${C.paper}}
.stk .ki-wahl{border:var(--bd);border-radius:var(--r-m)}
.stk .ki-wahl:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.stk button.ki-reset{border-radius:999px;transition:background var(--tr),color var(--tr)}
.stk button.ki-reset:hover:not(:disabled){background:${C.primPale}}
.stk button.ki-reset:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
[data-theme=dark] .stk .ki-tabelle .ki-zeile:hover{background:#1B222D}
@media(max-width:620px){
 .stk .ki-tabelle .ki-zeile{grid-template-columns:1fr;gap:var(--sp-2)}
 .stk .ki-status,.stk .ki-summe{grid-column:1/-1}
}

/* — 8 · LES ETIQUETTES DE FORMULAIRE. La maison ecrit ses etiquettes en
     capitales, 800, +.06em (langue §5) : le tri, le formulaire des eigene
     Kosten et l aide qui les accompagne parlaient trois langues. — */
.stk .st-form{gap:var(--sp-3);margin-top:var(--sp-3)}
.stk .st-form label,.stk .st-sortl{font-size:var(--fs-xxs);font-weight:800;
 text-transform:uppercase;color:var(--tx-muted)}
.stk .st-form label .inp,.stk .st-sortl .inp{text-transform:none;font-weight:500}
.stk .st-aufteilung-l{}
@media(max-width:560px){.stk .st-form{grid-template-columns:1fr}}

/* — 9 · LES CARTES DE LISTE ET LES PASTILLES CHIFFREES. — */
.stk .kf-item{border-radius:var(--r-m);
 transition:box-shadow var(--tr),border-color var(--tr),transform var(--tr)}
.stk .kf-item.klickbar:hover{transform:translateY(-2px);
 box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 34px rgba(26,39,56,.11)}
.stk .kf-item.kf-item-btn:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.stk .kf-chip.st-gross{font-variant-numeric:tabular-nums}
.stk .st-defz-kopf{gap:var(--sp-2);margin-bottom:var(--sp-3)}
.stk .st-fuelchips{margin:var(--sp-3) 0}

/* — 10 · LE COCKPIT : lignes d alerte, lignes de tableau cliquables et
     cartes du centre de decision. Le survol n existe pas au doigt : ce que
     la ligne dit au survol, elle le dit aussi au repos. — */
.stk .drow.klickbar{border-radius:var(--r-s);padding-left:var(--sp-2);padding-right:var(--sp-2);
 transition:background var(--tr)}
.stk tr.klickbar:focus-visible{outline:2px solid ${C.prim};outline-offset:-2px}
.stk .uk-karte{border-radius:var(--r-m);box-shadow:var(--sh-2);
 transition:box-shadow var(--tr),border-color var(--tr)}
.stk .uk-karte:hover{box-shadow:0 2px 5px rgba(26,39,56,.05),0 14px 34px rgba(26,39,56,.11)}
.stk .uk-fakten>span{border-radius:var(--r-s)}
@media(max-width:620px){.stk .drow>.fns.no-print{flex:1 1 100%}}

/* — 11 · L ETAT VIDE ET LE SQUELETTE (langue §7). L etat vide du
     territoire n avait aucun pendant sombre : il rendait creme sur du
     charbon. — */
.stk .empty{margin-top:var(--sp-3)}
[data-theme=dark] .stk .empty{background:#1B222D;border-color:#28323F;color:#9AA6B4}
.stk .skel-karte{margin-top:var(--sp-3)}

/* — 12 · AUCUN DEFILEMENT HORIZONTAL DE LA PAGE (langue §9.1). Ce qui est
     large defile DANS son cadre ; les longs libelles se coupent au mot. — */
/* 01.10.2026 (Wortlaut 308) — CETTE REGLE REPOSAIT LE DEFAUT. Elle est plus
     forte que .drow .grow et remettait min-width:0 DANS le territoire, donc
     sur les ecrans ou la capture de Wilfrid a ete prise : la correction d au
     dessus n y servait a rien. Son intention reste tenue — rien ne defile
     horizontalement, puisque le plancher est borne a 100%. */
.stk .sec-t,.stk .kf-item-t{overflow-wrap:break-word;min-width:0}
.stk .drow .grow{overflow-wrap:break-word;min-width:min(100%,18ch)}
@media(max-width:620px){
 .stk .table-scroll,.stk .tbl-wrap{max-width:100%}
 .stk .kf-lt-akt>.btn{flex:1 1 auto;justify-content:center}
}
/* ---- fin statistik & kosten — premium 05.09 ---- */

/* ===================================================================
   lohn — premium 05.09
   -------------------------------------------------------------------
   TERRITOIRE : src/modules/lohn/components/* et src/modules/abschluss/*.
   Rien ici ne sort du Lohn : chaque selecteur part d une classe d ANCRAGE
   posee par ce territoire (.lohn-tbl, .lohn-leer, .lohn-zeile-akt,
   .lohn-bar, .lohn-klr, .lohn-pruef, .lohn-summen, .lm-det-t) — jamais
   .lohn-akt, qui appartient DEJA au formulaire des Lohnabrechnungen.
   Aucune classe
   existante n est renommee ni redefinie : on AJOUTE, en fin de feuille,
   la ou la derniere declaration gagne a specificite egale.

   Ce que ce bloc paie, dans l ordre des lois de la maison :
     §5.3  tout chiffre comparable est a chasse fixe ;
     §6    un vide a une FORME, pas une phrase perdue dans du blanc ;
     §9.2  sous 620 px un tableau de paie devient des CARTES nommees ;
     §9.3  44 px au pouce sur tout ce qui se touche dans ces ecrans ;
     §10   chaque surface neuve a son pendant sombre.

   Ce qu il ne touche PAS : .sec-b (padding epingle), le degrade de .sec-h,
   la derniere couleur de .sec-t, et toute propriete posee par les rondes
   responsive plus haut — le telephone garde le dernier mot.
   =================================================================== */

/* — LE VIDE A UNE FORME. Les sondes lisent ces phrases PAR .hint
     (lohn-vorschuss-uebersicht, lohn-a11, lohn-klaerung) : la classe reste,
     et .lohn-leer lui donne le dessin de l etat vide — bord pointille, fond
     de carte, texte centre. Un bandeau devenu message d absence. — */
.hint.lohn-leer{background:${C.card};border:1.5px dashed ${C.line};
 border-radius:var(--r-m);padding:var(--sp-5) var(--sp-4);
 text-align:center;color:var(--tx-muted);line-height:1.55}
[data-theme=dark] .hint.lohn-leer{background:#1B222D;border-color:#2E3947;color:#9AA6B4}

/* — LES CHIFFRES DU LOHN. Deux montants l un sous l autre doivent
     s aligner, sinon on les compare a l oeil et on se trompe. — */
.tbl.lohn-tbl td.r,.tbl.lohn-tbl td.tnum,.tbl.lohn-tbl th.r{font-variant-numeric:tabular-nums}
.lohn-summen .kf-lt-b b{font-variant-numeric:tabular-nums;line-height:1.05}

/* — LE RETRAIT de la ligne de detail vient d une classe, plus d un nombre
     pose dans le JSX. — */
.lm-det-t{padding-left:var(--sp-5)}

/* — LA CELLULE D ACTION d une ligne de paie : ses commandes tiennent sur une
     ligne au poste, et le bouton garde sa largeur propre. — */
.lohn-zeile-akt{white-space:nowrap}
.tbl.lohn-tbl td.lohn-zeile-akt>.btn-prim,
.tbl.lohn-tbl td.lohn-zeile-akt>.btn-ghost{width:auto}

/* — LA LIGNE DE SOMME FERME SON TABLEAU : un filet plus ferme, et le texte
     d aide des cellules respire a 1.55. — */
.tbl.lohn-tbl tbody tr.st-sum td{border-top:var(--bd-strong)}
.tbl.lohn-tbl td .fns{line-height:1.55}

/* ===== SOUS 620 px — LE TABLEAU DE PAIE DEVIENT DES CARTES NOMMEES =====
   La regle generique (.tbl-karten) pose deja le passage en blocs, l entete
   masque facon lecteur d ecran et l etiquette de chaque cellule. Ce qui suit
   ne fait que la FINIR pour les ecrans du Lohn : etiquette a gauche, montant
   a droite sur la meme ligne — c est ainsi qu on lit un decompte sur un
   telephone, pas en deux lignes par cellule.

   L ENTETE MASQUE GARDE SA LARGEUR NATURELLE. Le thead est clippe
   (clip-path) donc invisible ; mais s il herite de la largeur de 1 px de son
   cadre, chaque th se declare TRONQUE aux instruments qui comparent
   scrollWidth et clientWidth (sonde a9-r01, colonne Auszahlung). Une largeur
   max-content le rend a nouveau mesurable — et toujours invisible. */
@media(max-width:620px){
 .tbl.tbl-karten.lohn-tbl thead th{display:block;width:max-content;max-width:none;
  white-space:nowrap;overflow:visible}
 .tbl.tbl-karten.lohn-tbl tbody tr{box-shadow:var(--sh-2);border-radius:var(--r-m);
  padding:var(--sp-3) var(--sp-4);margin-bottom:var(--sp-3)}
 /* La premiere cellule est le TITRE de la carte : elle porte le nom, et un
    filet la separe des faits qui suivent. */
 .tbl.tbl-karten.lohn-tbl tbody td:first-child{font-size:var(--fs-md);font-weight:700;
  line-height:1.25;padding:0 0 var(--sp-2);margin-bottom:var(--sp-2);
  border-bottom:var(--bd-soft)}
 /* Chaque fait tient sur une ligne : son nom a gauche, sa valeur a droite. */
 .tbl.tbl-karten.lohn-tbl tbody td[data-lbl]{display:flex;align-items:baseline;
  justify-content:space-between;gap:var(--sp-3);padding:var(--sp-1) 0;text-align:right}
 .tbl.tbl-karten.lohn-tbl tbody td[data-lbl]:before{margin-bottom:0;flex:0 0 auto;
  text-align:left}
 .tbl.tbl-karten.lohn-tbl tbody td[data-lbl] .inp{flex:1 1 auto;min-width:0;max-width:60%}
 /* Un champ, une case : 44 px au pouce, hauteur ET largeur. */
 .tbl.tbl-karten.lohn-tbl tbody td .inp,
 .tbl.tbl-karten.lohn-tbl tbody td input[type=checkbox]{min-height:var(--tap)}
 .tbl.tbl-karten.lohn-tbl tbody td input[type=checkbox]{min-width:var(--tap)}
 .tbl.tbl-karten.lohn-tbl tbody td.lohn-zeile-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2);
  justify-content:flex-end;white-space:normal;padding-top:var(--sp-2)}
 .tbl.tbl-karten.lohn-tbl tbody td.lohn-zeile-akt .btn-prim,
 .tbl.tbl-karten.lohn-tbl tbody td.lohn-zeile-akt .btn-ghost,
 .tbl.tbl-karten.lohn-tbl tbody td.lohn-zeile-akt .linkbtn,
 .tbl.tbl-karten.lohn-tbl tbody td.lohn-zeile-akt .edp-del{min-height:var(--tap);
  display:inline-flex;align-items:center;justify-content:center}
 /* La ligne de somme se distingue de ses lignes : elle les ferme. */
 .tbl.tbl-karten.lohn-tbl tbody tr.st-sum{border-left-color:${C.ink};background:${C.lineSoft}}
 .tbl.tbl-karten.lohn-tbl tbody tr.st-sum td{border-bottom-color:transparent}
 /* La ligne de detail n a plus a s indenter : elle EST deja une carte. */
 .lm-det-t{padding-left:0}
}
[data-theme=dark] .tbl.tbl-karten.lohn-tbl tbody tr.st-sum{background:#161C26;border-left-color:#6E7A8A}

/* ===== LES BARRES ET LES LISTES DU LOHN AU POUCE (loi L2, 44 px) ===== */
@media(max-width:820px){
 .lohn-bar .seg2 button{min-height:var(--tap);display:inline-flex;align-items:center}
 .lohn-klr .btn-mini,.lohn-klr .linkbtn,
 .lohn-pruef .kf-item-z-klick,.lohn-pruef .linkbtn{min-height:var(--tap);
  display:inline-flex;align-items:center}
}
@media(max-width:640px){
 /* La recherche du Lohn prend la ligne : un champ de 280 px coince entre
    sept onglets ne se saisit pas au doigt. */
 .lohn-bar .inp.search{max-width:100%;width:100%;min-height:var(--tap)}
 .lohn-bar .seg2{flex-wrap:wrap}
 .lohn-klr .rowbtns>.btn-mini,.lohn-klr .rowbtns>.linkbtn{flex:1 1 auto;justify-content:center}
 .lohn-summen .kf-lt-b{min-width:0;flex:1 1 100%}
}
/* ---- fin lohn — premium 05.09 ---- */

/* ===================================================================
   06.09.2026 (03 h 20) · WILFRID — L ONGLET KLAERUNG SE LIT COMME UNE FICHE.
   -------------------------------------------------------------------
   ORDRE : « l onglet Klaerung dans Lohn doit etre mieux designe — les
   textes, etc. »
   CE QUI ETAIT LA : un en-tete ou le numero du cas, le nom, le statut et
   l horodatage se disputaient une seule ligne ; des faits en pastilles
   rondes (.uk-fakten) ou le MOTIF — une phrase entiere — passait pour un
   jeton ; un dialogue de trois lignes sans auteur nomme ni heure lisible ;
   des rangees d actions posees au style en ligne, alignees a gauche.
   CE QUE CE BLOC POSE : l en-tete (numero en chasse fixe, nom, mois,
   statut), la grille de faits — MEME grammaire que la carte Vorschlag du
   Material : etiquette petite en capitales, valeur forte —, le fil de
   messages dates et signes, les gestes alignes a droite et au pouce.
   RIEN N EST RENOMME : .klr-zeit et .klr-dialog (frage / antwort / fertig)
   gardent leur nom et leurs couleurs ; on AJOUTE autour, sous l ancrage
   .lohn-klr, qui n existe que sur cet onglet.
   =================================================================== */
.lohn-klr .klr-leiste{margin-top:var(--sp-2)}
.lohn-klr .klr-sperre,.lohn-klr .klr-kandidaten,.lohn-klr .klr-neu,
.lohn-klr .klr-leer{margin-top:var(--sp-3)}
.lohn-klr .klr-neu-g{margin-top:var(--sp-2)}
.lohn-klr .klr-kandidat{align-items:center;gap:var(--sp-2)}

/* — LA FICHE. Le filet de gauche reste celui de la maison : le statut se dit
     UNE fois, dans son jeton, et pas une deuxieme en couleur de bordure. — */
.lohn-klr .klr-fall{padding:var(--sp-3) var(--sp-4)}
.lohn-klr .klr-kopf{align-items:baseline;gap:var(--sp-1) var(--sp-2)}
/* Le numero se dit au telephone : chasse fixe, chiffres alignes, jamais coupe. */
.lohn-klr .klr-nr{font-family:var(--jf-mono);font-size:var(--fs-sm);font-weight:700;
 font-variant-numeric:tabular-nums;color:var(--tx-muted);background:${C.lineSoft};
 border:var(--bd-soft);border-radius:var(--r-s);padding:2px var(--sp-2);white-space:nowrap}
.lohn-klr .klr-monat{font-size:var(--fs-sm);color:var(--tx-muted);font-variant-numeric:tabular-nums}
[data-theme=dark] .lohn-klr .klr-nr{background:#1B222D;border-color:#303C4C;color:#B6C0CC}
[data-theme=dark] .lohn-klr .klr-monat{color:#9AA6B4}

/* — LES FAITS, dans la langue de la carte Vorschlag (.mv-fakten / .mv-fakt). — */
.lohn-klr .klr-fakten{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
 gap:var(--sp-2) var(--sp-4);margin:var(--sp-3) 0 0}
.lohn-klr .mv-fakt{min-width:0}
.lohn-klr .mv-fakt dt{font-size:var(--fs-xxs);color:var(--tx-muted);text-transform:uppercase}
.lohn-klr .mv-fakt dd{margin:0;font-size:var(--fs-md);font-weight:700;color:${C.ink};
 overflow-wrap:break-word;font-variant-numeric:tabular-nums}
/* Le motif est une PHRASE, pas une valeur : toute la largeur, poids de lecture. */
.lohn-klr .klr-fakt-breit{grid-column:1/-1}
.lohn-klr .klr-fakt-breit dd{font-weight:600;line-height:1.5;font-variant-numeric:normal}
[data-theme=dark] .lohn-klr .mv-fakt dt{color:#9AA6B4}
[data-theme=dark] .lohn-klr .mv-fakt dd{color:#E4EAF2}

/* — LE FIL : trois voix, chacune datee et signee, jamais un paragraphe qui
     court. Le fond et le lisere restent ceux de .klr-dialog. — */
.lohn-klr .klr-faden{display:flex;flex-direction:column;gap:var(--sp-1);margin-top:var(--sp-3)}
.lohn-klr .klr-msg{margin-top:0;padding:var(--sp-2) var(--sp-3)}
.lohn-klr .klr-msg-k{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-1) var(--sp-2)}
.lohn-klr .klr-msg-k b{font-size:var(--fs-sm)}
.lohn-klr .klr-msg-t{margin-top:2px;font-size:var(--fs-md);line-height:1.55;
 color:var(--tx-body);overflow-wrap:break-word}
/* LA VOIX QUI ANNULE — un cas ecarte, une decision reprise. Meme idee que la
   ligne stornee du journal du Material : gris, pas rouge ; ce n est pas une
   alerte, c est un fait reste au dossier. */
.lohn-klr .klr-storno{background:${C.lineSoft};border-left:3px solid ${C.slate2}}
[data-theme=dark] .lohn-klr .klr-msg-t{color:#B6C0CC}
[data-theme=dark] .lohn-klr .klr-storno{background:#1B222D;border-left-color:#4A5666}

/* — CE QU ON ATTEND, ET DE QUI : une ligne a part, pas un bouton grise. — */
.lohn-klr .klr-warte{margin-top:var(--sp-3)}

/* — LES GESTES : a droite, detaches du fil, et le champ d un geste ouvert
     prend la largeur qui reste au lieu d ecraser ses boutons. — */
.lohn-klr .klr-akt{margin-top:var(--sp-3);flex-wrap:wrap;gap:var(--sp-2);justify-content:flex-end}
.lohn-klr .klr-form{flex:1 1 260px;min-width:0;margin:0}
@media(max-width:820px){
 .lohn-klr .klr-akt>.btn-mini,.lohn-klr .klr-akt>.linkbtn{min-height:var(--tap)}
}
@media(max-width:640px){
 .lohn-klr .klr-akt{justify-content:flex-start}
 .lohn-klr .klr-akt>.btn-mini,.lohn-klr .klr-akt>.linkbtn{flex:1 1 auto;justify-content:center}
 .lohn-klr .klr-fakten{grid-template-columns:1fr}
 .lohn-klr .klr-form{flex:1 1 100%}
}
/* ---- fin Klaerung — 06.09 ---- */

/* ============================================================
   VERIFICATEUR — 05.09.2026, RELIQUATS DE LA LOI DU POUCE (L2).
   Balayage de TOUS les @media(max-width:<=820px) de la feuille, regle par
   regle : trois cibles restaient sous 44 px APRES la cascade, parce que leur
   selecteur est plus SPECIFIQUE que la regle generale du 04.09 (l.3913, qui
   pose min-height:44px sur button et ses freres) — et la specificite bat
   l'ordre. Elles vivent toutes les trois dans la MEME barre : l'en-tete de
   l'app Mitarbeiter sous 560 px, celle que soixante-neuf personnes touchent
   au telephone et nulle part ailleurs.
     · .mahead-r .iconbtn — 40x40. C'est le bouton ABMELDEN, et le
       commentaire au-dessus de lui (l.2845) disait « cibles tactiles >=40px
       (standard V19) » : un standard d'avant la loi du pouce, jamais relu.
     · .mahead .nbell — 40x40, la cloche.
     · .ma-lang — 9 px de padding autour d'une ligne de --fs-xs : environ
       33 px de haut, le selecteur de langue.
   Aucune couleur, aucun rayon, aucune place ne bouge : seule la surface que
   le doigt peut atteindre. Le bloc est en FIN de feuille, apres les treize
   territoires, pour qu'aucun d'eux ne le ramene en arriere.
   ============================================================ */
/* Le seuil est celui de la maison — 820 px, pas 560 ni 640. Plusieurs de ces
   cibles etaient relevees a 44 sous 640 SEULEMENT et redescendaient a 38/40
   entre 641 et 820 px (bloc @media(max-width:1020px), l.2947, et la taille de
   base de .iconbtn, l.82) : un telephone tenu a l'horizontale, ou une petite
   tablette, retombait sous la loi. La regle generale du 04.09 ne les rattrape
   pas : elle ne pose qu'une min-height, et c'est la LARGEUR qui manquait. */
@media(max-width:820px){
 .mahead-r .iconbtn{width:var(--tap);height:var(--tap)}
 .mahead .nbell{width:var(--tap);height:var(--tap)}
 .ma-lang{min-height:var(--tap)}
 .mainbar-tools .nbell{width:var(--tap);height:var(--tap)}
 .mbt{width:var(--tap);height:var(--tap);min-width:var(--tap)}
 .mbt-lang{min-height:var(--tap)}
}

/* UNE LUCARNE QUI SURVIVAIT AUX CARTES. Sous 620 px la grammaire « planung »
   ouvre l enveloppe des cartes (l.4305 : overflow visible, plus de hauteur
   maximale) — mais le selecteur de document du Datencenter porte sa hauteur EN
   LIGNE (DokumentWaehler.jsx l.80, maxHeight 50vh), et un style en ligne bat
   une feuille. Resultat au telephone : une pile de cartes coupee a la moitie
   de l ecran, sans ascenseur (l overflow, lui, etait bien passe a visible) —
   les cartes suivantes se posaient PAR-DESSUS le pied de la boite. Le
   !important ne fait qu appliquer l intention deja ecrite trois mille lignes
   plus haut ; il est le seul de ce bloc, et il est pour ca. */
@media(max-width:620px){
 .table-scroll.tbl-karten{max-height:none!important}
}

/* ============================================================
   CORRECTEUR DE FORME — 05.09.2026, territoire « styles.js : textes et
   palette ». Ce bloc ferme la feuille : il ne contient que des regles qui
   doivent gagner sur tout ce qui precede (versions sombres de surfaces
   eclaircies plus haut, et trois definitions qui manquaient).
   Reference : docs/AUTOPILOT/V10/FRONTEND-PREMIUM-OFFEN-2026-09-05.md
   ============================================================ */

/* 1 · LA BULLE DE L EMETTEUR, COTE SOMBRE. Le fond clair pose plus haut
   (l or clair de la palette, voir l entree .bub.me) serait un projecteur dans un
   fil sombre : meme or, mais rabattu, et l encre creme par-dessus (11:1).
   Les enfants de la bulle suivent : ils avaient ete rendus a l encre
   foncee pour le fond clair, il faut les rendre a la lumiere ici. */
[data-theme=dark] .bub.me{background:#3A2F14;color:#F2E7CF}
[data-theme=dark] .bub.me .bub-who{color:#E4C98D}
[data-theme=dark] .bub.me .linkbtn{color:#F2E7CF}
[data-theme=dark] .bub.me .linkbtn.del{color:#FFD9DC}
[data-theme=dark] .bub.me .csk-ini{background:rgba(255,255,255,.14);
 border-color:rgba(255,255,255,.22);color:#F2E7CF}
[data-theme=dark] .bub.me .chat-anhang img{border-color:rgba(255,255,255,.22)}

/* 2 · LE FEU TRICOLORE DE LA DIAGNOSE. DiagnoseView peignait ses trois etats
   avec des couleurs posees en ligne, hors de la feuille : trois classes, les
   verts, ambres et rouges de la maison, et leur pendant sombre. */
.ampel-gruen{color:${C.green}}
.ampel-amber{color:${C.amber}}
.ampel-rot{color:${C.red}}
[data-theme=dark] .ampel-gruen{color:#8FD3A2}
[data-theme=dark] .ampel-amber{color:#E4C98D}
[data-theme=dark] .ampel-rot{color:#E39A96}

/* 3 · L AVERTISSEMENT DE LA SEMAINE, AU TELEPHONE. Sous 620 px, .wm-warn se
   reduit a un signe seul : son motif ne vivait que dans l infobulle, et une
   infobulle ne s ouvre pas au doigt. On donne a lire le title QUI EXISTE
   DEJA — aucun texte neuf, donc rien a traduire. */
@media(max-width:620px){
 .wm-warn::after{content:" " attr(title);font-size:var(--fs-3xs);font-weight:800}
}

/* ============================================================
   VERLAUF — WER HAT WAS GETAN : LE TEXTE ET LA POLICE DE LA LIGNE.
   Ordre de Wilfrid, 06.09.2026 (03 h 40) : « retravaille le texte, la
   police ». Ce bloc ferme la feuille pour ce territoire ; il gagne sur les
   deux passages qui le precedent — le bloc d origine du n°99 et la vague
   premium du 05.09 — sans effacer une seule de leurs lignes.

   CE QUI CLOCHAIT, LU DANS LA FEUILLE :
    · TROIS TAILLES SE DISPUTAIENT UNE MEME LIGNE. L acte en --fs-md,
      l heure et la puce en --fs-xs, la puce de personne en --fs-xxs :
      rien ne disait laquelle etait LA ligne. Une colonne de cent
      cinquante entrees se descend a l oeil, et un oeil ne descend qu une
      taille. Une seule desormais — --fs-sm pour la ligne, --fs-xs pour ce
      qui la commente, --fs-xxs pour les puces.
    · L HEURE CRIAIT (800), L ACTE CHUCHOTAIT (700). L horodatage situe,
      il n annonce pas ; le verbe est le seul mot fort de la ligne. 600
      lui suffit — au-dela, quinze lignes de suite se lisent comme quinze
      titres, et plus rien ne ressort.
    · DEUX INTERLETTRAGES restaient dans ce territoire (.vlf-akt, .1px ;
      .vlf-korrigiert, .2px). Ils sont retires a la source, plus haut.
    · AUCUNE ALTERNANCE. Cent cinquante fonds blancs identiques ne se
      suivent pas du regard : l oeil saute d une ligne, ou en relit une.

   LA STRUCTURE FIXE, dans l ordre exact ou elle se lit :
     heure (mono, chiffres tabulaires) · domaine (puce) · ACTE (600)
     puis   qui (le NOM, l adresse dessous en petit) · cible · avant → apres.
   ============================================================ */

/* — 1 · UNE SEULE FAMILLE, UNE SEULE TAILLE, UN SEUL INTERLIGNE. — */
.vlf-liste .vlf-e{font-family:var(--jf);font-size:var(--fs-sm);line-height:1.4;
 font-variant-numeric:tabular-nums}

/* — 2 · L HEURE. Chasse fixe et chiffres tabulaires : les deux points de
     toutes les lignes tombent l un sous l autre, et la colonne se descend
     comme une regle. Meme poids que le reste — elle situe, elle n annonce
     pas. C.slate2 lui etait interdit (regle 13 : 3,0:1 sur blanc). — */
.vlf-liste .vlf-zeit{font-family:var(--jf-mono);font-size:var(--fs-sm);
 font-weight:400;color:var(--tx-muted);font-variant-numeric:tabular-nums}

/* — 3 · L ACTE — le seul mot fort. Le libelle vient de AKTION_LABEL par
     tt() (K-1676) : jamais le code brut. — */
.vlf-liste .vlf-akt{font-size:var(--fs-sm);font-weight:600;line-height:1.4;color:${C.ink}}

/* — 4 · LES PUCES disent un classement, pas une phrase : la plus petite
     taille de l echelle, le poids qui les tient sans les faire crier, et
     aucun interlettrage (.wchip en pose un pour tout le reste de l app). — */
.vlf-liste .vlf-dom{font-size:var(--fs-xxs);font-weight:700}
.vlf-liste .kf-chip,.vlf-liste .wchip{font-size:var(--fs-xxs);letter-spacing:0}
/* La puce de la PERSONNE, elle, ne porte pas une etiquette mais un CONTENU :
   un nom d homme. Elle descend de 900 a la graisse normale, et le nom seul
   ressort — comme la carte Vorschlag du material : etiquette petite, valeur
   forte, le reste en texte normal. */
.vlf-liste .kf-chip{font-weight:400}

/* — 5 · LA SECONDE LIGNE — qui · cible · avant → apres. C est le petit
     texte : il commente l acte, il ne le double pas. — */
.vlf-liste .vlf-e-m{font-size:var(--fs-xs);line-height:1.4;align-items:baseline;
 gap:var(--sp-1) var(--sp-3);margin-top:var(--sp-1)}
.vlf-liste .vlf-e-m .vlf-ref{margin-top:0;font-size:var(--fs-xs);line-height:1.4;
 font-weight:400;min-width:0}
.vlf-e-f{display:inline-flex;align-items:baseline;gap:var(--sp-2);min-width:0;
 max-width:100%}

/* — 6 · QUI : LE NOM D ABORD, L ADRESSE DESSOUS ET EN PETIT.
     Le journal est append-only : d anciennes entrees portent une adresse
     dans le champ akteur (banc n°128) : une ligne d audit nomme un homme. — */
.vlf-wer-n{font-weight:600}
/* L adresse recule par la TAILLE et la chasse, jamais par une opacite : a
   9 px, .78 sur le beige de la puce tombe a 3,3:1 — sous la regle 13. Elle
   garde donc l encre de la puce (5,1:1) et se distingue autrement. */
.vlf-wer-m{font-family:var(--jf-mono);font-size:var(--fs-3xs);font-weight:400;
 margin-left:5px;overflow-wrap:anywhere}

/* — 7 · AVANT → APRES. Les deux bouts sont des DONNEES, pas de la prose :
     chasse fixe, chiffres tabulaires. La fleche, elle, reste du texte. — */
.vlf-liste .vlf-wandel{font-family:var(--jf-mono);font-size:var(--fs-xs);
 font-variant-numeric:tabular-nums;overflow-wrap:anywhere;min-width:0}
.vlf-liste .vlf-wandel b{font-weight:600}
.vlf-liste .vlf-wandel em{font-family:var(--jf)}

/* — 8 · LE RESTE DE LA CARTE suit la meme echelle : motif, consequences,
     objets emportes, jours couverts, renvois de correction. Un seul corps
     de texte dans toute la carte, un seul interligne. — */
.vlf-liste .vlf-grund,.vlf-liste .vlf-folgen{font-size:var(--fs-xs);line-height:1.4;
 margin-top:var(--sp-1)}
.vlf-liste .vlf-folgen{font-weight:600}
.vlf-liste .vlf-korrigiert,.vlf-liste .vlf-korrektur{font-size:var(--fs-xs);
 font-weight:600}

/* — 9 · UNE LIGNE SUR DEUX SE POSE SUR L IVOIRE DE LA MAISON. Le filet de
     1 px reste : l alternance guide la descente, le filet borne la ligne.
     L alternance repart a chaque intertitre de jour — c est voulu : le
     premier evenement d un jour est toujours sur le fond clair. — */
.vlf-liste .vlf-e:nth-child(even){background:${C.paper}}
[data-theme=dark] .vlf-liste .vlf-e:nth-child(even){background:#171E29}
[data-theme=dark] .vlf-liste .vlf-zeit{color:#9AA6B4}
[data-theme=dark] .vlf-liste .vlf-akt{color:#E7EDF5}

/* — 10 · L HEURE RESTE EN TETE JUSQU AU TELEPHONE. Le bloc de 760 px la
     renvoyait en fin de ligne (order:9) : la structure fixe s inversait des
     la tablette, et la colonne de temps disparaissait la ou on la cherche. — */
@media(max-width:760px){
 .vlf-liste .vlf-zeit{width:auto;flex-basis:auto;order:0}
}

/* — 11 · SOUS 640 px, LA LIGNE DEVIENT UNE CARTE. Chaque fait prend sa
     ligne ; les deux faits qui perdent leur colonne — l heure et l acte —
     disent leur nom avec la grammaire data-l deja posee par la maison, et
     le reste s aligne sous eux. Les puces se nomment toutes seules (📦, 👤)
     et la fleche aussi : on ne leur colle pas d etiquette de plus. — */
@media(max-width:640px){
 .vlf-liste .vlf-e-h,.vlf-liste .vlf-e-m{display:grid;justify-items:start;
  gap:var(--sp-1);align-items:baseline}
 .vlf-liste .vlf-e-h>*,.vlf-liste .vlf-e-m>*{max-width:100%;min-width:0}
 .vlf-liste .vlf-e [data-l]{display:flex;align-items:baseline;gap:var(--sp-2);width:100%}
 /* 88 px : la colonne tient le plus long des six libelles (« MODIFICATION »
    en francais, « DEGISIKLIK » en turc) a 10 px. Et si une langue future
    depasse, l etiquette passe a la ligne DANS sa colonne au lieu de pousser
    la valeur hors de l ecran. */
 .vlf-liste .vlf-e [data-l]:before{content:attr(data-l);flex:0 0 88px;
  color:var(--tx-muted);font-size:var(--fs-xxs);font-weight:700;
  text-transform:uppercase;line-height:1.4;overflow-wrap:break-word}
 /* Ce qui n a pas d etiquette s aligne sur la colonne des valeurs. */
 .vlf-liste .vlf-e-h>.vlf-dom,.vlf-liste .vlf-e-h>.wchip,
 .vlf-liste .vlf-e-m>*:not([data-l]){margin-left:calc(88px + var(--sp-2))}
 [data-theme=dark] .vlf-liste .vlf-e [data-l]:before{color:#93A0AF}
}

/* ============================================================
   06.09.2026 · ORDRE DE WILFRID (03 h 15) — « l onglet Praesenz doit
   egalement etre mieux formate ».

   CE QUI ETAIT MESURE. La regle .pkx-row declarait QUATRE pistes de grille
   (minmax(180px,1.4fr) auto auto auto) pour SIX contenus, dont deux
   CONDITIONNELS : la difference n existe qu avec quatre heures saisies, le
   motif qu avec une absence qualifiee. Une ligne rendait donc 4, 5 ou 6
   enfants dans 4 pistes — les surnumeraires repartaient a la ligne, et d une
   personne a l autre le meme fait ne tombait jamais sous la meme colonne.
   Le motif, la seule phrase qui distingue « Krank (AU) » de
   « unentschuldigt », finissait en queue de ligne, derriere les boutons.

   LA FORME EST CELLE DU JOURNAL DU MATERIAL (.mv-journal) : un en-tete qui
   NOMME les six colonnes, une cellule par fait — toujours presente, un tiret
   quand le fait manque — l absent marque d une bande et d un retrait, et sous
   640 px chaque cellule reprend son etiquette (data-l), la grammaire deja
   posee par la maison.

   .pkx-row.pk-zeile et non .pkx-row seul : la feuille porte plus haut un
   @media(max-width:820px) qui ramene .pkx-row a une colonne, et deux
   regles de meme poids se departagent par l ordre du fichier. La classe
   doublee gagne partout, quel que soit l endroit ou ce bloc atterrit.
   ============================================================ */
.pk-kopf,.pkx-row.pk-zeile{
 grid-template-columns:minmax(132px,1.7fr) minmax(88px,.8fr) minmax(112px,1fr)
  minmax(72px,.55fr) minmax(128px,1.15fr) auto;
 gap:var(--sp-2) var(--sp-4)}
.pk-kopf{display:grid;align-items:end;margin-top:var(--sp-1);
 padding:0 var(--sp-1) var(--sp-1);border-bottom:2px solid ${C.prim}}
.pk-kopf>span{font-size:var(--fs-xxs);font-weight:800;text-transform:uppercase;color:var(--tx-muted)}
.pkx-row.pk-zeile{align-items:center;padding:var(--sp-2) var(--sp-1)}
/* Le filet de l en-tete suffit : la premiere ligne ne redouble pas le trait. */
.pk-kopf+.pkx-row.pk-zeile{border-top:0}
.pk-z{min-width:0;display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1) var(--sp-2)}
/* Les chiffres qui s alignent le sont : Soll, Ist et la difference en tabulaire. */
.pk-soll,.pk-real,.pk-diff,.pk-diff .wchip{font-variant-numeric:tabular-nums}
.pk-leer{color:${C.slate2}}
.pk-status-in{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0}
/* Le motif ne court pas sur trois lignes : deux au plus, la suite en infobulle. */
.pk-grund{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;
 overflow:hidden;line-height:1.35;max-width:100%;overflow-wrap:break-word;color:var(--tx-muted)}
.pk-geste{justify-content:flex-end}
/* LA MARQUE DE L ABSENT — bande a gauche et retrait, le geste exact de la
   ligne annulee du journal du material. */
.pkx-row.pk-fehlt{background:${C.redSoft};border-radius:var(--r-s);
 box-shadow:inset 3px 0 0 ${C.red};padding-left:var(--sp-3)}
[data-theme=dark] .pk-kopf{border-bottom-color:#6E5628}
[data-theme=dark] .pk-kopf>span{color:#96A2B2}
[data-theme=dark] .pk-grund{color:#9AA6B4}
[data-theme=dark] .pk-leer{color:#6C7889}
[data-theme=dark] .pkx-row.pk-fehlt{background:#2C1A1A;box-shadow:inset 3px 0 0 #E39A96}
/* Sous 640 px la ligne se stacke : l en-tete disparait, chaque cellule reprend
   son etiquette par data-l, et le doigt garde ses 44 px. */
@media(max-width:640px){
 .pk-kopf{display:none}
 .pkx-row.pk-zeile{grid-template-columns:1fr;gap:var(--sp-1);padding:var(--sp-3) var(--sp-2)}
 .pkx-row.pk-zeile>[data-l]{display:flex;align-items:flex-start;gap:var(--sp-2)}
 .pkx-row.pk-zeile>[data-l]:before{content:attr(data-l);flex:0 0 38%;max-width:130px;
  padding-top:3px;font-size:var(--fs-xxs);font-weight:800;
  text-transform:uppercase;color:var(--tx-muted)}
 .pkx-row.pk-zeile>[data-l]>*{min-width:0}
 .pk-geste{justify-content:flex-start}
 .pk-geste .anw-btns{flex:1 1 auto}
 .pk-geste .anw{flex:1 1 auto;min-height:var(--tap)}
 [data-theme=dark] .pkx-row.pk-zeile>[data-l]:before{color:#96A2B2}
}

/* ---------- DOKUMENTATION (Wortlaut 189/191, 11.09.2026 23 h) : trois pas, une feuille ---------- */
.dok-schritte{display:flex;gap:8px;flex-wrap:wrap;margin:2px 0 12px}
.dok-schritt{flex:1 1 180px;display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid ${C.line};border-radius:14px;background:${C.paper};color:var(--tx-muted);font-size:var(--fs-sm)}
.dok-schritt.on{border-color:${C.primSoft};background:${C.primPale};color:${C.ink}}
.dok-schritt.done{border-color:${C.greenSoft};background:${C.greenSoft};color:${C.green}}
.dok-schritt .nr{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;background:${C.line};color:${C.ink};flex:none}
.dok-schritt.on .nr{background:var(--gold);color:#221A08}
.dok-schritt.done .nr{background:${C.green};color:#fff}
.dok-wahl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px 14px;padding:12px 14px;border:1px solid ${C.line};border-radius:14px;background:${C.card}}
.dok-wahl .lbl{margin:0}
.dok-wahl .inp{width:100%}
.dok-meta{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;color:var(--tx-muted);font-size:var(--fs-sm)}
/* 12.09.2026 — le nom du fichier ne porte aucune espace : sur un téléphone de
   320 px il dépassait le cadre de quatre pixels. Il se coupe désormais. */
.dok-meta b{color:${C.ink};overflow-wrap:anywhere;min-width:0}
.dok-meta>span{min-width:0;max-width:100%;overflow-wrap:anywhere}
.dok-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px}
.dok-ausgabe{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px;padding:12px 14px;border:1px solid ${C.line};border-radius:14px;background:${C.skyPale}}
.dok-ausgabe .lbl{margin:0;display:flex;align-items:center;gap:8px}
.dok-ausgabe.zu{opacity:.72}
.dok-blatt{margin-top:14px;border:1px solid ${C.line};border-radius:16px;background:${C.card};box-shadow:var(--sh);overflow:hidden}
.dok-blatt-kopf{background:var(--navy);color:#fff;padding:16px 20px;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 16px}
.dok-blatt-kopf h3{margin:0;font-size:var(--fs-xl);color:${C.primSoft};letter-spacing:.2px}
.dok-blatt-kopf .unter{color:rgba(255,255,255,.78);font-size:var(--fs-sm)}
.dok-blatt-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px 16px;padding:12px 20px;border-bottom:1px solid ${C.lineSoft};background:${C.paper}}
.dok-blatt-meta div{font-size:var(--fs-xs);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.4px}
.dok-blatt-meta b{display:block;color:${C.ink};font-size:var(--fs-md);text-transform:none;letter-spacing:0}
.dok-blatt-body{padding:14px 20px 18px}
.dok-kpis{display:flex;flex-wrap:wrap;gap:10px;margin:2px 0 12px}
.dok-kpi{flex:1 1 150px;border:1px solid ${C.lineSoft};border-radius:12px;padding:9px 12px;background:${C.skyPale}}
.dok-kpi span{display:block;font-size:var(--fs-xs);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.4px}
.dok-kpi b{font-size:var(--fs-xl);color:${C.ink}}
.dok-hinweis{border-left:3px solid ${C.prim};background:${C.lineSoft};border-radius:0 10px 10px 0;padding:8px 12px;margin:8px 0;color:${C.body};font-size:var(--fs-sm);font-style:italic}
.dok-text{margin:8px 0;color:var(--tx-body);font-size:var(--fs-sm)}
.dok-abschnitt{margin-top:16px}
.dok-abschnitt-h{display:flex;align-items:center;gap:10px;margin-bottom:6px}
.dok-abschnitt-h h4{margin:0;font-size:var(--fs-md);color:${C.shell3};letter-spacing:.2px}
.dok-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:22px;padding:0 8px;border-radius:11px;font-size:var(--fs-xs);font-weight:700;background:${C.lineSoft};color:${C.slate}}
.dok-zahl.voll{background:${C.greenSoft};color:${C.green}}
.dok-blatt .tbl-wrap{border:1px solid ${C.line};border-radius:10px}
.dok-blatt table.tbl{margin:0}
.dok-blatt table.tbl thead th{background:${C.shell2};color:${C.primSoft};font-size:var(--fs-xs);letter-spacing:.3px;text-transform:uppercase;white-space:nowrap}
.dok-blatt table.tbl tbody tr:nth-child(even) td{background:${C.paper}}
.dok-blatt table.tbl td{vertical-align:top;font-size:var(--fs-sm)}
.dok-blatt table.tbl tfoot td{background:${C.primPale};font-weight:700;color:${C.ink}}
.dok-blatt .leer{color:var(--tx-muted);font-style:italic}
@media (max-width:640px){.dok-blatt-kopf,.dok-blatt-body,.dok-blatt-meta{padding-left:12px;padding-right:12px}}
[data-theme=dark] .dok-wahl,[data-theme=dark] .dok-blatt,[data-theme=dark] .dok-schritt{background:${C.shell2};border-color:${C.shell3};color:#D8DEE6}
[data-theme=dark] .dok-blatt-meta,[data-theme=dark] .dok-kpi,[data-theme=dark] .dok-ausgabe{background:${C.shell3};border-color:${C.shell3}}
[data-theme=dark] .dok-blatt table.tbl tbody tr:nth-child(even) td{background:${C.shell3}}
[data-theme=dark] .dok-meta b,[data-theme=dark] .dok-kpi b,[data-theme=dark] .dok-blatt-meta b{color:#F2EBDD}
.dok-check{display:flex;align-items:center;gap:8px;flex-direction:row}
.dok-check input{width:18px;height:18px;margin:0}
.dok-regeln{margin-top:12px;border:1px solid ${C.line};border-radius:14px;background:${C.paper};padding:8px 14px}
.dok-regeln summary{cursor:pointer;font-weight:700;color:${C.ink};display:flex;flex-wrap:wrap;gap:10px;align-items:baseline}
.dok-regeln-felder{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 14px;margin-top:10px}
.dok-regeln-felder .lbl{margin:0}
.dok-nav{display:block}
.dok-nav-links{display:flex;flex-wrap:wrap;gap:6px 10px;margin-top:6px}
.dok-nav-links a{font-size:var(--fs-sm);color:var(--tx-gold);text-decoration:none;border:1px solid ${C.lineSoft};border-radius:999px;padding:3px 10px;background:${C.card}}
.dok-nav-links a:hover{border-color:${C.prim}}
.dok-objekt{margin-top:22px;scroll-margin-top:80px}
.dok-objekt.e1{border-top:2px solid var(--gold);padding-top:10px}
.dok-objekt.e1 h3{margin:0;font-size:var(--fs-lg);color:var(--navy)}
.dok-objekt.e2{margin-top:14px}
.dok-objekt.e2 h4{margin:0;font-size:var(--fs-md);color:${C.shell3}}
.dok-objekt.e3 h5{margin:0;font-size:var(--fs-sm);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.3px}
.dok-objekt-unter{color:var(--tx-muted);font-size:var(--fs-sm);font-style:italic;margin-top:2px}
.dok-absatz{margin:6px 0 6px 14px;color:var(--tx-body);font-size:var(--fs-sm);border-left:2px solid ${C.lineSoft};padding-left:10px}
.dok-kpi small{display:block;font-size:var(--fs-xs);color:var(--tx-muted);margin-top:2px}
.dok-bilder{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0}
.dok-bild{margin:0;border:1px solid ${C.lineSoft};border-radius:8px;overflow:hidden;background:${C.card}}
.dok-bild img{display:block;width:100%;height:120px;object-fit:cover}
.dok-bild figcaption{padding:6px 8px;font-size:var(--fs-xs);color:var(--tx-body);line-height:1.35}
.dok-bild figcaption span{display:block;color:var(--tx-muted)}
@media print{.dok-bild img{height:auto}}
[data-theme=dark] .dok-regeln{background:${C.shell2};border-color:${C.shell3};color:#D8DEE6}
[data-theme=dark] .dok-objekt.e1 h3{color:${C.primSoft}}
[data-theme=dark] .dok-nav-links a{background:${C.shell3};border-color:${C.shell3};color:${C.primSoft}}

/* ============================================================
   29.09.2026 — UPDATE 2, MISSION B2 : LES DEUX ECRANS DU ZUSATZ.
   « Schicht-Detail » (panneau plein d'une cellule) et « Import-Vorschau »
   (apercu avant ecriture) — concept section 5, ecrans 1 et 2.

   POURQUOI CE BLOC EXISTE. Les deux composants etaient ecrits contre des
   classes sd-* et iv-* qui n'etaient declarees NULLE PART : les ecrans se
   rendaient, aucun banc ne rougissait, et la charte n'etait tenue sur aucun
   point. Un style absent ne se voit pas dans un HTML, il se voit a l'ecran —
   c'est la meme famille que le faux vert du pictogramme.

   ET LE PIEGE DU GABARIT, PAYE UNE FOIS DE PLUS LE 29.09 : ce fichier est UN
   SEUL literal entre accents graves. La premiere version de ce commentaire
   citait les classes entre accents graves — le literal s'est referme au
   milieu du commentaire et styles.js ne se chargeait plus du tout. On cite
   donc sans accent grave, ici et partout sous ce fichier.

   CE QU IL TIENT, POINT PAR POINT DE LA CHARTE 4B :
    · point 1 — AUCUNE couleur en dur : tout vient de l'objet C et des
      variables du theme, clair ET sombre (point 10, les deux etats) ;
    · point 3 — trois largeurs, et sous 430 px (le telephone de chantier)
      une SEULE colonne, des cibles de 44 px, et zero defilement
      horizontal : min-width:0 sur chaque enfant de grille, le texte brut en
      overflow-wrap:break-word, la table dans son .tbl-wrap — jamais la page.
      break-word et PAS anywhere : le banc v10.ein-wort-bricht-nicht-in-der-
      mitte a epingle le premier jet ici meme. anywhere rend la largeur
      minimale d'une boite egale a UN CARACTERE, et une colonne etroite ecrit
      alors « GESPERR / T FÜR / BÜP ». Douze regles de la maison gardent ce
      droit parce qu'elles portent un jeton insecable ; les quatre d'ici
      portent des MOTS, donc elles ne l'ont pas ;
    · point 4 — l'etat vide est .empty, le composant nomme de la maison, et
      il DIT POURQUOI (les phrases sont dans les composants) ;
    · point 6 — un statut se lit dans sa pastille : ici aucune regle ne
      colore un bouton selon un etat de donnee ; .chip-pick.on ne dit que
      « ce choix est le choix courant » ;
    · point 7 — zero !important neuf.
   ============================================================ */
.sd,.iv{display:flex;flex-direction:column;gap:14px;background:${C.card};border:1.5px solid ${C.line};border-radius:var(--r);padding:16px;box-shadow:var(--sh);max-width:100%}
.sd-kopf,.iv-kopf{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}
.sd-kopf-t{flex:1 1 200px;min-width:0}
.sd-kopf h3,.iv-kopf h3{margin:0;font-size:var(--fs-lg);color:${C.ink}}
.sd-kopf-sub,.iv-kopf-sub{font-size:var(--fs-sm);color:var(--tx-muted);margin-top:2px;overflow-wrap:break-word}
.sd-x{flex:0 0 auto;min-width:44px;min-height:44px;border:1.5px solid ${C.line};border-radius:12px;background:${C.card};color:${C.ink};font-size:var(--fs-lg);line-height:1;cursor:pointer}
.sd-x:hover{border-color:${C.slate2}}
.sd-badges{display:flex;flex-wrap:wrap;gap:6px}
.sd-fehler{background:${C.redSoft};color:${C.red};border-radius:10px;padding:10px 12px;font-size:var(--fs-sm);font-weight:700;overflow-wrap:break-word}
.sd-sek,.iv-sek{border-top:1px solid ${C.lineSoft};padding-top:12px;display:flex;flex-direction:column;gap:8px;min-width:0}
.sd-sek-h,.iv-sek-h{margin:0;font-size:var(--fs-xxs);font-weight:900;letter-spacing:.5px;text-transform:uppercase;color:var(--tx-muted)}
.sd-leer,.iv-leer{padding:16px;font-size:var(--fs-sm)}
.sd-zeile,.iv-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0;padding:8px 0;border-bottom:1px solid ${C.lineSoft}}
.sd-zeile:last-child,.iv-zeile:last-child{border-bottom:none}
.sd-wert,.iv-roh{font-size:var(--fs-md);color:${C.ink};min-width:0;overflow-wrap:break-word}
.sd-wert.sd-mini{font-size:var(--fs-xs);color:var(--tx-muted)}
.sd-tel{font-variant-numeric:tabular-nums;white-space:nowrap}
.sd-hinweis-t,.sd-bemerkung-t,.iv-roh{flex:1 1 220px}
.sd-hinweis.kritisch{background:${C.redSoft};border-radius:10px;padding:8px 10px}
.sd-eigentum-f{flex:0 0 auto;font-weight:800;min-width:11ch;color:var(--tx-body)}
.sd-weg{margin-left:auto}
.sd-neu{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:8px;min-width:0}
.sd-neu .inp{flex:1 1 160px;width:auto;min-width:0}
.sd-neu .sd-kat{flex:0 1 180px}
.sd-neu .btn-prim{width:auto;flex:0 0 auto;padding:12px 18px}
.sd-kopie{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:${C.lineSoft};border-radius:10px;padding:10px;min-width:0}
.sd-kopie .hint{flex:1 1 100%;margin-top:0;background:transparent;padding:0}
.sd-kopie-tage{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 100%}
.sd-kopie .btn-prim,.sd-kopie .btn-ghost{width:auto;flex:0 0 auto}
.sd-roh{flex:1 1 100%;min-width:0;font-size:var(--fs-sm)}
.sd-roh>summary{cursor:pointer;color:var(--tx-muted);font-weight:700;list-style:revert}
.sd-roh-t{margin-top:4px;padding:8px 10px;border-left:2px solid ${C.line};background:${C.lineSoft};color:var(--tx-body);overflow-wrap:break-word;white-space:pre-wrap}
.iv-tbl{width:100%}
.iv-tbl td,.iv-tbl th{font-variant-numeric:tabular-nums}
.iv-summe td{font-weight:900;border-top:2px solid ${C.line}}
.iv-zeile.offen{background:${C.amberSoft};border-radius:10px;padding:8px 10px}
.iv-adr{flex:0 0 auto;font-variant-numeric:tabular-nums}
.iv-ziele{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 100%}
.iv-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:10px;border-top:1px solid ${C.lineSoft};padding-top:12px}
.iv-warnung{flex:1 1 100%;margin-top:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.iv-fuss .btn-prim,.iv-fuss .btn-ghost{width:auto;flex:0 0 auto}
/* Le telephone de chantier : 360 a 430 px. Une colonne, 44 px de cible,
   et rien qui depasse en largeur — la page ne defile que vers le bas. */
@media (max-width:430px){
  .sd-telefon,.iv-telefon{width:100%;max-width:100%;border-radius:0;border-left:none;border-right:none;padding:12px;box-shadow:none}
  .sd-telefon .sd-zeile,.iv-telefon .iv-zeile,.sd-telefon .sd-neu,.iv-telefon .iv-ziele{flex-direction:column;align-items:stretch}
  /* 30.09.2026 — EN COLONNE, LA BASE D UN ENFANT DEVIENT SA HAUTEUR. Les
     bases du bureau (160 px pour un champ, 180 px pour le choix de la
     categorie) sont des LARGEURS de ligne ; la ligne mise en colonne, elles
     donnaient un menu de 180 px et des champs de 160 px de haut (mesure a
     375 px : contacts et Hinweise du Schicht-Detail). La colonne rend a
     chaque enfant sa hauteur propre. */
  .sd-telefon .sd-neu>*{flex:0 0 auto}
  .sd-telefon .sd-wert,.iv-telefon .iv-roh{flex:1 1 auto;width:100%}
  .sd-telefon .sd-eigentum-f{min-width:0}
  .sd-telefon .sd-weg{margin-left:0}
  .sd-telefon .inp,.sd-telefon .btn-prim,.sd-telefon .btn-ghost,.sd-telefon .chip-pick,
  .iv-telefon .btn-prim,.iv-telefon .btn-ghost,.iv-telefon .chip-pick{width:100%;min-height:44px}
  .sd-telefon .sd-kopie-tage,.iv-telefon .iv-ziele{display:grid;grid-template-columns:1fr;gap:6px}
  .sd-telefon .sd-kopie-tage .chip-pick{min-height:44px;justify-content:center}
  .iv-telefon .iv-ziele .chip-pick{justify-content:center}
}
/* Le sombre, complet et non partiel (point 10). L'encre claire du sombre est
   ecrite UNE fois, sur une seule liste de selecteurs : le theme n'a pas de
   jeton pour elle (les regles .dok-regeln du gabarit l'ecrivent deja en dur),
   et la repeter serait trois dettes la ou une seule est due. */
/* 29.09.2026 · F4 — la Dokument-Ansicht (.dka-*) REJOINT cette liste au lieu
   de reecrire la meme encre une quatrieme fois : le commentaire ci-dessus dit
   exactement pourquoi (« la repeter serait trois dettes la ou une seule est
   due »), et la charte 4B interdit une couleur en dur de plus. */
[data-theme=dark] .sd,[data-theme=dark] .iv,
[data-theme=dark] .sd-kopf h3,[data-theme=dark] .iv-kopf h3,[data-theme=dark] .sd-wert,
[data-theme=dark] .sd-roh-t,[data-theme=dark] .sd-kopie,
[data-theme=dark] .dka,[data-theme=dark] .dka-titel,[data-theme=dark] .dka-block h4,
[data-theme=dark] .dka-wert,[data-theme=dark] .dka-e-label,[data-theme=dark] .dka-tab td,
[data-theme=dark] .dka-hinweis,
/* 01.10.2026 · L4 — le titre du bloc du responsable de collecte rejoint LA
   MEME liste, pour la meme raison : il porte l encre sombre de la maison,
   invisible sur le fond sombre, et une ecriture de plus de la meme encre serait
   une couleur en dur supplementaire (charte 4B). L ACCENT GRAVE EST INTERDIT
   DANS CE FICHIER : styles.js est un gabarit, et un accent grave y ferme la
   chaine (regle de la maison). */
[data-theme=dark] .dka-sammel>h5,
/* 29.09.2026 · UPDATE 3 — la Checkliste (.ckl-*) rejoint la MEME liste, pour
   la meme raison : une cinquieme ecriture de la meme encre serait une dette
   de plus, et la charte 4B interdit une couleur en dur supplementaire. */
[data-theme=dark] .ckl,[data-theme=dark] .ckl-kopf h3,[data-theme=dark] .ckl-h4,
[data-theme=dark] .ckl-w,[data-theme=dark] .ckl-e-label,[data-theme=dark] .ckl-tab td,
[data-theme=dark] .ckl-hinweis,[data-theme=dark] .ckl-akte,
/* 29.09.2026 · update 4 — la famille .kvb-* rejoint la MEME liste, pour la
   meme raison : une quatrieme ecriture de la meme encre claire serait une
   dette de plus la ou une seule est due, et la charte 4B interdit une couleur
   en dur supplementaire. */
[data-theme=dark] .kvb,[data-theme=dark] .kvb-titel,[data-theme=dark] .kvb-block h4,
[data-theme=dark] .kvb-wert,[data-theme=dark] .kvb-e-label,
[data-theme=dark] .kvb-hinweis,
/* 29.09.2026 · update 5 — les Kundenstammdaten (.kst-*) et la LNW-Vorbereitung
   (.lnwv-*) rejoignent la MEME liste, pour la meme raison qu'au-dessus. */
[data-theme=dark] .kst,[data-theme=dark] .kst-titel,[data-theme=dark] .kst-fiche h4,
[data-theme=dark] .kst-tab td,[data-theme=dark] .kst-zeile,[data-theme=dark] .kst-feld>span,
[data-theme=dark] .lnwv,[data-theme=dark] .lnwv-titel,[data-theme=dark] .lnwv-periode,
[data-theme=dark] .lnwv-hinweis,[data-theme=dark] .lnwv-offen li b,
/* 29.09.2026 · C5 — l'Akte (.akt-*) rejoint la MEME liste, pour la meme
   raison qu'au-dessus : une ecriture de plus de la meme encre claire serait
   une dette la ou une seule est due. */
[data-theme=dark] .akt,[data-theme=dark] .akt-kopf h3,[data-theme=dark] .akt-h4,
[data-theme=dark] .akt-w,[data-theme=dark] .akt-e-label,[data-theme=dark] .akt-tab td,
[data-theme=dark] .akt-hinweis,[data-theme=dark] .akt-nr,[data-theme=dark] .akt-d-nr{color:#D8DEE6}
[data-theme=dark] .sd,[data-theme=dark] .iv{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .sd-x{background:${C.shell3};border-color:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .sd-sek,[data-theme=dark] .iv-sek,[data-theme=dark] .iv-fuss{border-top-color:${C.shell3}}
[data-theme=dark] .sd-zeile,[data-theme=dark] .iv-zeile{border-bottom-color:${C.shell3}}
[data-theme=dark] .sd-roh-t,[data-theme=dark] .sd-kopie{background:${C.shell3};border-left-color:${C.shell3}}
/* Les deux fonds de statut du sombre. Le gabarit fait deja exactement cela
   pour .wchip.amber et .wchip.green (l.4384-4385) : un ton de statut n'a pas
   de jeton de theme, et le rouge doit rester rouge en sombre. Le fond ambre
   est LE MEME que celui de .wchip.amber en sombre — une seule valeur. */
[data-theme=dark] .sd-hinweis.kritisch{background:#2E1A19}
[data-theme=dark] .iv-zeile.offen{background:#2E2213}

/* ============================================================
   F4 · 29.09.2026 — DOKUMENT-ANSICHT (.dka-*), ecran n°4 de la section 5.
   Charte 4B : chaque couleur vient de C.* (aucun hex neuf), aucun !important,
   une colonne sous 430 px, cibles de 44 px, sombre complet.
   L'AMBRE MARQUE L'INCONNU, ici comme sur le papier : ce que le PDF imprime
   « zu ergänzen », l'ecran le montre en ambre. Une seule grammaire visuelle
   pour les deux surfaces — sinon l'ecran rassure et la feuille dement.
   ============================================================ */
.dka{display:flex;flex-direction:column;gap:14px;background:${C.card};border:1px solid ${C.line};
 border-radius:var(--r2);padding:16px;box-shadow:var(--sh);color:${C.ink}}
.dka-kopf{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;position:relative;padding-right:40px}
.dka-titel{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:var(--fs-xl)}
.dka-meta{display:flex;gap:10px;flex-wrap:wrap;color:${C.slate};font-size:var(--fs-sm);width:100%}
.dka-x{position:absolute;top:0;right:0;width:36px;height:36px;border-radius:10px;border:1px solid ${C.line};
 background:${C.paper};color:${C.ink};font-size:var(--fs-xl);line-height:1}
.dka-refus{border-left:3px solid ${C.red};background:${C.redSoft};color:${C.red};
 padding:9px 12px;border-radius:8px;font-size:var(--fs-md);font-weight:700}
.dka-akt{display:flex;gap:8px;flex-wrap:wrap}
.dka-akt>button{min-height:44px}
/* 01.10.2026 . clause 311 . DEUX BANDES PLEINE LARGEUR COUPAIENT LA RANGEE EN
   TROIS. Mesure a 1440 px, document ouvert : onze boutons dans cette rangee,
   neuf en largeur naturelle de 101 a 221 px, et DEUX en 926 px, c est a dire
   toute la largeur, l un sous l autre. La rangee se repliait donc en trois
   morceaux et chaque bouton principal mangeait une ligne entiere pour un
   libelle de deux cents pixels.

   LA CAUSE N EST PAS ICI mais dans .btn-prim, qui porte width:100% parce
   qu elle a ete dessinee pour le bouton unique d un formulaire (constat de la
   fenetre 5, mesure trois fois ailleurs : 1 090 px pour un mot de 81 dans le
   Kompass, 648 px pour un mot de 48 dans le Bericht-Leser). Soixante-quatre
   fichiers emploient cette classe, et quinze s en servent a bon droit : la
   corriger a la racine est une decision pour Wilfrid, pas un geste d ecran.
   Elle est donc BORNEE ici, dans sa rangee, comme la fenetre 5 le fait chez
   elle.

   ET DEUX DEFAUTS SE DECOUVRENT QUAND LA LARGEUR EST RENDUE, invisibles tant
   que width:100% les ecrasait (la fenetre 5 les a payes avant moi) : le
   bouton se retrouve centre et sans rembourrage horizontal. Les deux sont
   repris ici. */
.dka-akt>.btn-prim{width:auto;padding-left:var(--sp-4);padding-right:var(--sp-4)}
.dka-hinweis{background:${C.lineSoft};border-radius:8px;padding:9px 12px;color:${C.body};font-size:var(--fs-sm)}
.dka-warn{border-left:3px solid ${C.amber};padding-left:10px;color:${C.amber};font-size:var(--fs-sm);margin:6px 0 0}
.dka-block{border-top:1px solid ${C.line};padding-top:12px}
.dka-block h4{margin:0 0 8px;font-size:var(--fs-lg);color:${C.ink}}
.dka-block h5{margin:10px 0 6px;font-size:var(--fs-md);color:${C.slate}}
/* Une section du gabarit (« A. Leistung », « B. Prüfpunkte ») : elle groupe et
   respire, elle ne redessine rien. Sans cette regle, la classe etait posee a
   l'ecran sans exister dans la feuille — le banc de la livraison l'a vu. */
.dka-abschnitt{margin-top:10px}
.dka-leer{color:${C.slate};font-size:var(--fs-sm);margin:6px 0 0}
/* La grille : deux colonnes au bureau, UNE seule sous 430 px (point 3). */
.dka-gitter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 18px}
.dka-zeile{display:flex;gap:8px;align-items:baseline;min-width:0;border-bottom:1px solid ${C.lineSoft};padding:4px 0}
.dka-label{flex:0 0 42%;color:${C.slate};font-size:var(--fs-sm);font-weight:700}
/* « break-word » et NON « anywhere » (banc « un mot ne se coupe pas en deux »,
   13.09) : « anywhere » ramene la largeur minimale de la boite a UN caractere,
   et une valeur de document porte des MOTS — un nom de chantier, un Kunde,
   une periode. Le premier jet de ce bloc ecrivait « anywhere » et le garde l'a
   vu. « break-word » autorise la meme coupure de secours mais garde la largeur
   du plus long mot : « Musterfeld » ne descend pas en colonne de lettres.
   ET AUCUN ACCENT GRAVE DANS CE FICHIER : styles.js est un GABARIT, un accent
   grave referme le literal et l'app entiere cesse de se transformer. Ce meme
   commentaire l'a fait une fois, a 07 h 27, et vingt-et-un ecrans sont tombes
   d'un coup — dont dix-huit qui n'ont rien a voir avec cette livraison. */
.dka-wert{flex:1 1 auto;min-width:0;overflow-wrap:break-word;font-size:var(--fs-md);color:${C.ink}}
.dka-wert.offen{color:${C.amber};font-style:italic}
.dka-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.dka-liste li{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:var(--fs-md);
 border-left:3px solid ${C.lineSoft};padding-left:9px}
.dka-liste li.dka-pflicht{border-left-color:${C.red}}
.dka-e-label{font-weight:700;color:${C.ink}}
.dka-e-grund{color:${C.slate};font-size:var(--fs-sm)}
/* Les cases du gabarit : VIDES, et elles le restent. */
.dka-kaesten{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.dka-kaesten li{display:flex;gap:9px;align-items:center;font-size:var(--fs-md)}
.dka-box{flex:none;width:14px;height:14px;border:1.5px solid ${C.slate2};border-radius:3px;background:${C.card}}
.dka-nr{flex:none;min-width:38px;color:${C.slate};font-size:var(--fs-sm);font-weight:700}
.dka-tab-wrap{overflow-x:auto}
.dka-tab{width:100%;border-collapse:collapse;font-size:var(--fs-sm)}
.dka-tab th{text-align:left;background:${C.shell};color:${C.primSoft};padding:6px 8px;font-weight:700}
.dka-tab td{padding:6px 8px;border-bottom:1px solid ${C.lineSoft};color:${C.ink}}
/* Les zones de signature de l'apercu : le trait, le libelle, RIEN au-dessus. */
.dka-sign{display:flex;gap:18px;flex-wrap:wrap;margin-top:12px}
.dka-sign-f{flex:1 1 180px;display:flex;flex-direction:column;gap:4px;min-width:0}
.dka-sign-linie{display:block;height:28px;border-bottom:1px solid ${C.slate2}}
.dka-sign-f small{color:${C.slate};font-size:var(--fs-xs)}
.dka-rueck{display:flex;gap:9px;align-items:center;flex-wrap:wrap;font-size:var(--fs-md)}
.dka-upload{min-height:44px;margin-top:8px}
.dka-datei{display:none}
.dka-versionen{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.dka-v-btn{display:flex;gap:9px;align-items:center;flex-wrap:wrap;width:100%;min-height:44px;text-align:left;
 background:${C.paper};border:1px solid ${C.line};border-radius:12px;padding:8px 12px;color:${C.ink};font-family:inherit}
.dka-version.aktuell .dka-v-btn{border-color:${C.prim};background:${C.primPale}}
@media(max-width:430px){
  .dka{padding:12px;border-radius:var(--r)}
  .dka-gitter{grid-template-columns:1fr}
  .dka-zeile{flex-direction:column;align-items:stretch;gap:2px}
  .dka-label{flex:1 1 auto}
  .dka-akt{flex-direction:column;align-items:stretch}
  .dka-akt>button,.dka-upload{width:100%;justify-content:center}
  .dka-sign-f{flex:1 1 100%}
}
/* Le sombre, complet et non partiel (point 10). Aucune valeur neuve : les
   memes jetons que le bloc .sd/.iv, et l'encre claire vient de la liste
   commune plus haut — pas d'un quatrieme hex. */
[data-theme=dark] .dka{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .dka-block,[data-theme=dark] .dka-zeile,[data-theme=dark] .dka-tab td{border-color:${C.shell3}}
[data-theme=dark] .dka-x,[data-theme=dark] .dka-v-btn{background:${C.shell3};border-color:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .dka-version.aktuell .dka-v-btn{border-color:${C.prim};background:${C.shell}}
[data-theme=dark] .dka-hinweis{background:${C.shell3}}
[data-theme=dark] .dka-box{background:${C.shell3};border-color:${C.slate2}}
[data-theme=dark] .dka-liste li{border-left-color:${C.shell3}}
[data-theme=dark] .dka-liste li.dka-pflicht{border-left-color:${C.red}}

/* ============================================================
   UPDATE 3 · 29.09.2026 — BAUSTELLEN-CHECKLISTE (.ckl-*), phase C.
   Charte 4B : chaque couleur vient de C.* (aucun hex neuf), aucun !important,
   une colonne sous 430 px, cibles de 44 px, sombre complet.
   L'AMBRE MARQUE L'INCONNU, ici comme sur le papier : ce que le PDF imprime
   « zu ergaenzen », l'ecran le montre en ambre. Meme grammaire que .dka-*,
   parce que c'est le meme document vu de deux cotes.
   LA CASE OK EST UN CARRE VIDE, et elle le reste : aucune regle de ce bloc ne
   la remplit, aucun :checked, aucun contenu. Rien ne la coche.
   ============================================================ */
.ckl{display:flex;flex-direction:column;gap:14px;background:${C.card};border:1px solid ${C.line};
 border-radius:var(--r2);padding:16px;box-shadow:var(--sh);color:${C.ink}}
.ckl-kopf{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;position:relative;padding-right:40px}
.ckl-kopf-t{min-width:0;flex:1 1 auto}
.ckl-kopf h3{margin:0;font-size:var(--fs-xl);color:${C.ink}}
.ckl-kopf-sub{color:${C.slate};font-size:var(--fs-sm);overflow-wrap:break-word}
.ckl-x{position:absolute;top:0;right:0;width:44px;height:44px;border-radius:10px;border:1px solid ${C.line};
 background:${C.paper};color:${C.ink};font-size:var(--fs-xl);line-height:1}
.ckl-fehler{border-left:3px solid ${C.red};background:${C.redSoft};color:${C.red};
 padding:9px 12px;border-radius:8px;font-size:var(--fs-md);font-weight:700}
.ckl-sek{border-top:1px solid ${C.line};padding-top:12px;display:flex;flex-direction:column;gap:9px}
.ckl-h4{margin:0;font-size:var(--fs-lg);color:${C.ink}}
.ckl-bandeau{padding:6px 10px;background:${C.shell};color:${C.primSoft};border-radius:8px}
.ckl-zeile{display:flex;gap:9px;align-items:center;flex-wrap:wrap;font-size:var(--fs-md)}
.ckl-akte{font-family:${FONT_MONO};font-weight:700;color:${C.ink}}
.ckl-zeitraum{color:${C.slate};font-size:var(--fs-sm)}
.ckl-nummern{font-family:${FONT_MONO};font-size:var(--fs-sm);margin-top:4px}
.ckl-hinweis{background:${C.lineSoft};border-radius:8px;padding:9px 12px;color:${C.body};font-size:var(--fs-sm)}
.ckl-warn{border-left:3px solid ${C.amber};color:${C.amber}}
.ckl-klein{font-size:var(--fs-xs);color:${C.slate}}
.ckl-quelle{font-family:${FONT_MONO};font-size:var(--fs-xs)}
.ckl-leer{font-size:var(--fs-sm)}
.ckl-mini{margin-left:6px}
/* La grille de l'en-tete : deux colonnes au bureau, une sous 430 px. */
.ckl-gitter{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;margin:0}
.ckl-paar{display:flex;flex-direction:column;gap:2px;min-width:0}
.ckl-paar dt{color:${C.slate};font-size:var(--fs-xs);font-weight:700}
.ckl-paar dd{margin:0;font-size:var(--fs-md);overflow-wrap:break-word}
/* L'inconnu porte sa couleur, la meme qu'au papier — et il est aussi ECRIT
   (« zu ergaenzen ») : une couleur seule ne se lit pas sur un ecran en noir
   et blanc ni par qui ne distingue pas l'ambre. */
.ckl-w{color:${C.ink}}
.ckl-offen{color:${C.amber};font-style:italic}
.ckl-tab-wrap{overflow-x:auto}
.ckl-tab{width:100%;border-collapse:collapse;font-size:var(--fs-sm)}
.ckl-tab th{text-align:left;background:${C.shell};color:${C.primSoft};padding:6px 8px;font-weight:700;
 position:sticky;top:0}
.ckl-tab td{padding:6px 8px;border-bottom:1px solid ${C.lineSoft};color:${C.ink};vertical-align:top}
.ckl-nr{font-family:${FONT_MONO};color:${C.slate};white-space:nowrap}
.ckl-num{text-align:right}
.ckl-ok-sp{width:38px;text-align:center}
/* LE CARRE VIDE. Il n'a ni contenu, ni etat, ni :checked — seul un humain le
   remplit, sur le papier, apres avoir regarde. */
.ckl-box{display:inline-block;width:14px;height:14px;border:1.5px solid ${C.slate2};
 border-radius:3px;background:${C.card}}
.ckl-block{display:flex;flex-direction:column;gap:6px}
.ckl-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.ckl-liste li{display:flex;flex-direction:column;gap:2px;border-left:3px solid ${C.line};padding-left:10px}
.ckl-liste li.ckl-pflicht{border-left-color:${C.red}}
.ckl-e-label{font-weight:700;color:${C.ink}}
.ckl-e-grund{color:${C.slate};font-size:var(--fs-sm)}
.ckl-versionen{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.ckl-v-btn{display:flex;gap:9px;align-items:center;flex-wrap:wrap;width:100%;min-height:44px;text-align:left;
 background:${C.paper};border:1px solid ${C.line};border-radius:12px;padding:8px 12px;color:${C.ink};font-family:inherit}
.ckl-v-nr{font-weight:700}
.ckl-v-zeit{color:${C.slate};font-size:var(--fs-sm)}
.ckl-akt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
/* 29.09.2026 · C5 — L'ENCRE DE CE BOUTON ETAIT BLANCHE SUR L'OR : 3,24:1,
   sous les 4,5:1 de la charte 4B (point 1), mesure par le banc de cascade a
   la fusion des quatre livraisons de la phase C. L'or de la maison ne bouge
   pas (C.prim est inchange, le banc de la charte l'exige) ; c'est l'encre
   qui change, pour un JETON du theme et non une valeur en dur : C.ink donne
   4,66:1. C'est aussi ce que fait .btn-prim de la maison depuis toujours —
   une encre sombre sur l'or, jamais du blanc. */
.ckl-akt-btn{min-height:44px;background:${C.prim};color:${C.ink};border:1px solid ${C.primDeep};
 border-radius:12px;padding:8px 16px;font-family:inherit;font-weight:700}
.ckl-mehr{min-height:44px;background:${C.paper};color:${C.ink};border:1px solid ${C.line};
 border-radius:12px;padding:8px 14px;font-family:inherit;align-self:flex-start}
@media(max-width:430px){
  .ckl{padding:12px;border-radius:var(--r)}
  .ckl-gitter{grid-template-columns:1fr}
  .ckl-akt{flex-direction:column;align-items:stretch}
  .ckl-akt>button,.ckl-mehr{width:100%;justify-content:center}
  .ckl-tab{font-size:var(--fs-xs)}
}
/* Le sombre, complet et non partiel (point 10). Aucune valeur neuve : les
   memes jetons que les blocs .sd / .iv / .dka, et l'encre claire vient de la
   liste commune plus haut — pas d'un hex de plus. */
[data-theme=dark] .ckl{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .ckl-sek,[data-theme=dark] .ckl-tab td{border-color:${C.shell3}}
[data-theme=dark] .ckl-x,[data-theme=dark] .ckl-v-btn,[data-theme=dark] .ckl-mehr{
 background:${C.shell3};border-color:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .ckl-hinweis{background:${C.shell3}}
[data-theme=dark] .ckl-box{background:${C.shell3};border-color:${C.slate2}}
[data-theme=dark] .ckl-liste li{border-left-color:${C.shell3}}
[data-theme=dark] .ckl-liste li.ckl-pflicht{border-left-color:${C.red}}

/* ============================================================
   UPDATE 4 · 29.09.2026 — KONTROLLE VORBEREITEN (.kvb-*), ecran n°5.
   Charte 4B : chaque couleur vient de C.* (aucun hex neuf), aucun !important,
   une colonne sous 430 px, cibles de 44 px, sombre complet.
   MEME GRAMMAIRE QUE .dka-* : l'ambre marque l'inconnu, la pastille porte le
   statut, le rouge porte l'obligation. Deux ecrans qui parlent du meme objet
   (le Dokument) ne peuvent pas avoir deux langues visuelles.
   AUCUN ACCENT GRAVE DANS CE FICHIER : styles.js est un GABARIT, un accent
   grave referme le literal et l'app entiere cesse de se transformer.
   ============================================================ */
.kvb{display:flex;flex-direction:column;gap:14px;background:${C.card};border:1px solid ${C.line};
 border-radius:var(--r2);padding:16px;box-shadow:var(--sh);color:${C.ink}}
.kvb-kopf{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;position:relative;padding-right:40px}
.kvb-titel{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:var(--fs-xl)}
.kvb-meta{display:flex;gap:10px;flex-wrap:wrap;color:${C.slate};font-size:var(--fs-sm);width:100%}
.kvb-x{position:absolute;top:0;right:0;width:36px;height:36px;border-radius:10px;border:1px solid ${C.line};
 background:${C.paper};color:${C.ink};font-size:var(--fs-xl);line-height:1}
.kvb-refus{border-left:3px solid ${C.red};background:${C.redSoft};color:${C.red};
 padding:9px 12px;border-radius:8px;font-size:var(--fs-md);font-weight:700}
.kvb-block{border-top:1px solid ${C.line};padding-top:12px}
.kvb-block h4{margin:0 0 8px;font-size:var(--fs-lg);color:${C.ink}}
.kvb-gitter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 18px}
.kvb-zeile{display:flex;gap:8px;align-items:baseline;min-width:0;border-bottom:1px solid ${C.lineSoft};padding:4px 0}
.kvb-label{flex:0 0 42%;color:${C.slate};font-size:var(--fs-sm);font-weight:700}
/* break-word et non anywhere : un nom de chantier garde ses mots entiers
   (banc « un mot ne se coupe pas en deux », 13.09). */
.kvb-wert{flex:1 1 auto;min-width:0;overflow-wrap:break-word;font-size:var(--fs-md);color:${C.ink}}
.kvb-wert.offen{color:${C.amber};font-style:italic}
.kvb-hinweis{background:${C.lineSoft};border-radius:8px;padding:9px 12px;color:${C.body};
 font-size:var(--fs-sm);margin:8px 0 0}
.kvb-warn{border-left:3px solid ${C.amber};padding-left:10px;color:${C.amber};font-size:var(--fs-sm);margin:6px 0 0}
.kvb-leer{color:${C.slate};font-size:var(--fs-sm);margin:6px 0 0}
.kvb-wahl{display:flex;gap:8px;flex-wrap:wrap}
.kvb-wahl .chip-pick{min-height:44px}
/* Les jours proposes : une cible de 44 px chacun, et l'etat CHOISI se lit sur
   la bordure et le fond, jamais sur la seule couleur du texte. */
.kvb-tage{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.kvb-tag{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:44px;min-width:92px;
 padding:7px 12px;border-radius:12px;border:1px solid ${C.line};background:${C.paper};color:${C.ink};
 font-family:inherit;font-size:var(--fs-sm);text-align:left}
.kvb-tag b{font-size:var(--fs-md)}
.kvb-tag small{color:${C.slate};font-size:var(--fs-xs)}
.kvb-tag.aktiv{border-color:${C.prim};background:${C.primPale}}
.kvb-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.kvb-liste li{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:var(--fs-md);
 border-left:3px solid ${C.lineSoft};padding-left:9px}
.kvb-liste li.kvb-pflicht{border-left-color:${C.red}}
.kvb-e-label{font-weight:700;color:${C.ink}}
.kvb-e-grund{color:${C.slate};font-size:var(--fs-sm)}
.kvb-akt{display:flex;gap:8px;flex-wrap:wrap}
.kvb-akt>button{min-height:44px}
/* Wortlaut 270 ④ : les gestes de la QM-Freigabe, sous le Vorlagenstand. Une
   rangee a elle, et non .kvb-akt : celle-ci est le PIED de l ecran (filet,
   rembourrage, bande collee au bas), et le geste de l ecran reste
   « Kontrollbogen vorbereiten ». Libérer est un acte rare du QM : un bouton
   secondaire, a sa largeur au bureau, sur la ligne au pouce. */
.kvb-freigabe{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.kvb-freigabe>button{min-height:var(--tap)}
/* L'apercu du document vit dans son propre cadre : .dka apporte deja le sien,
   on ne lui en ajoute pas un second. */
.kvb-dok{padding-top:14px}
@media(max-width:430px){
  .kvb{padding:12px;border-radius:var(--r)}
  .kvb-gitter{grid-template-columns:1fr}
  .kvb-zeile{flex-direction:column;align-items:stretch;gap:2px}
  .kvb-label{flex:1 1 auto}
  .kvb-akt,.kvb-wahl{flex-direction:column;align-items:stretch}
  .kvb-akt>button,.kvb-wahl .chip-pick{width:100%;justify-content:center}
  .kvb-freigabe>button{width:100%;justify-content:center}
  .kvb-tage{display:grid;grid-template-columns:1fr;gap:6px}
  .kvb-tag{width:100%}
}
/* Le sombre, complet et non partiel (point 10). Aucune valeur neuve : les
   memes jetons que .dka, et l'encre claire vient de la liste commune plus
   haut, ou cette famille est nommee. */
[data-theme=dark] .kvb{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .kvb-block,[data-theme=dark] .kvb-zeile{border-color:${C.shell3}}
[data-theme=dark] .kvb-x,[data-theme=dark] .kvb-tag{background:${C.shell3};border-color:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .kvb-tag.aktiv{border-color:${C.prim};background:${C.shell}}
[data-theme=dark] .kvb-hinweis{background:${C.shell3}}
[data-theme=dark] .kvb-liste li{border-left-color:${C.shell3}}
[data-theme=dark] .kvb-liste li.kvb-pflicht{border-left-color:${C.red}}

/* ============================================================
   UPDATE 5 · 29.09.2026 — KUNDENSTAMMDATEN (.kst-*) et LNW-VORBEREITUNG
   (.lnwv-*), ecrans n°7 et n°6 de la section 5 du concept.
   Charte 4B : chaque couleur vient de C.* (aucun hex neuf), aucun !important,
   une colonne sous 430 px, cibles de 44 px, sombre complet.
   L'AMBRE MARQUE CE QUI N'EST PAS REGLE, le ROUGE ce qui BLOQUE, et le statut
   se lit dans sa pastille (.wchip) — jamais dans la couleur d'un bouton.
   ============================================================ */
.kst,.lnwv{display:flex;flex-direction:column;gap:14px;background:${C.card};border:1px solid ${C.line};
 border-radius:var(--r2);padding:16px;box-shadow:var(--sh);color:${C.ink}}
.kst-kopf,.lnwv-kopf{display:flex;flex-direction:column;gap:4px;position:relative;padding-right:40px}
.kst-titel,.lnwv-titel{margin:0;font-size:var(--fs-xl)}
.kst-hinweis,.lnwv-hinweis{margin:0;color:${C.body};font-size:var(--fs-sm)}
.lnwv-meta{display:flex;gap:10px;flex-wrap:wrap;color:${C.slate};font-size:var(--fs-sm)}
.lnwv-x{position:absolute;top:0;right:0;width:44px;height:44px;border-radius:10px;border:1px solid ${C.line};
 background:${C.paper};color:${C.ink};font-size:var(--fs-xl);line-height:1}
.kst-refus,.lnwv-refus{border-left:3px solid ${C.red};background:${C.redSoft};color:${C.red};
 padding:9px 12px;border-radius:8px;font-size:var(--fs-md);font-weight:700}
/* Wortlaut 249 : LE CHAMP QUI ATTEND LA FIN DU MOT (GeduldigesFeld).
   Le motif du refus vit SOUS le champ, pas dans une bulle qui part a chaque
   touche. Il prend la meme langue visuelle que .kst-refus (barre rouge,
   fond doux) en plus petit, parce qu il parle d UN champ et non de l ecran.
   Le champ garde toute sa largeur : la boite ne le retrecit pas. */
.gf{display:block;width:100%}
.gf>input,.gf>textarea{width:100%}
.gf-refus{display:block;margin-top:4px;border-left:3px solid ${C.red};background:${C.redSoft};
 color:${C.red};padding:5px 8px;border-radius:6px;font-size:var(--fs-sm);font-weight:600;
 white-space:normal;overflow-wrap:break-word}
@media (max-width:430px){.gf-refus{font-size:var(--fs-xs)}}
.kst-warn,.lnwv-warn{display:flex;flex-direction:column;gap:6px;border-left:3px solid ${C.amber};
 background:${C.amberSoft};color:${C.amber};padding:10px 12px;border-radius:8px;font-size:var(--fs-sm)}
.kst-warn-zeile,.lnwv-warn-zeile{margin:6px 0 0;border-left:3px solid ${C.amber};padding-left:10px;
 color:${C.amber};font-size:var(--fs-sm)}
.kst-tags,.lnwv-tags{display:flex;gap:6px;flex-wrap:wrap}
.kst-tag,.lnwv-tag{background:${C.paper};border:1px solid ${C.line};border-radius:999px;
 padding:5px 11px;min-height:32px;color:${C.ink};font-size:var(--fs-xs);font-family:inherit}
.kst-liste{display:flex;flex-direction:column;gap:4px}
.kst-zeile{display:flex;gap:10px;align-items:center;justify-content:space-between;width:100%;min-height:44px;
 text-align:left;background:${C.paper};border:1px solid ${C.line};border-radius:12px;padding:6px 12px;
 color:${C.ink};font-family:inherit;font-size:var(--fs-md)}
.kst-zeile.kst-aktiv{border-color:${C.prim};background:${C.primPale}}
.kst-name{min-width:0;overflow-wrap:break-word}
.kst-leer,.lnwv-leer{color:${C.slate};font-size:var(--fs-sm);margin:0}
.kst-neu{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}
.kst-neu .btn-ghost{min-height:44px}
.kst-feld{display:flex;flex-direction:column;gap:3px;min-width:0;font-size:var(--fs-sm);color:${C.slate}}
.kst-feld>input,.kst-feld>select,.kst-feld>textarea{min-height:44px;background:${C.paper};color:${C.ink};
 border:1px solid ${C.line};border-radius:10px;padding:8px 10px;font-family:inherit;font-size:var(--fs-md)}
.kst-feld>textarea{min-height:60px}
.kst-fiche{border-top:1px solid ${C.line};padding-top:12px;display:flex;flex-direction:column;gap:10px}
.kst-fiche h4{margin:0;font-size:var(--fs-lg)}
.kst-gitter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px}
.kst-breit{grid-column:1 / -1}
.kst-quelle,.lnwv-quelle{margin:0;color:${C.slate};font-size:var(--fs-sm)}
.kst-codes{border-top:1px solid ${C.lineSoft};padding-top:10px}
.kst-codes h5{margin:0 0 6px;font-size:var(--fs-md);color:${C.slate}}
.kst-tab{width:100%;border-collapse:collapse;font-size:var(--fs-sm)}
.kst-tab th{text-align:left;color:${C.slate};font-size:var(--fs-xs);padding:4px 6px;
 border-bottom:1px solid ${C.line};font-weight:700}
.kst-tab td{padding:6px;border-bottom:1px solid ${C.lineSoft};vertical-align:top;color:${C.ink}}
.kst-fn-name,.kst-kandidat,.kst-grund{display:block;color:${C.slate};font-size:var(--fs-xs);margin-top:2px}
.kst-verboten{color:${C.red};font-weight:700;font-size:var(--fs-xs)}
.kst-code-feld{width:64px;min-height:44px;text-align:center;text-transform:uppercase;
 background:${C.paper};color:${C.ink};border:1px solid ${C.line};border-radius:10px;
 font-family:${FONT_MONO};font-size:var(--fs-md)}
.lnwv-empf{display:flex;gap:9px;align-items:baseline;flex-wrap:wrap;background:${C.lineSoft};
 border-radius:8px;padding:9px 12px;font-size:var(--fs-md);color:${C.ink}}
.lnwv-empf.lnwv-empf-offen{background:${C.amberSoft}}
.lnwv-label{color:${C.slate};font-size:var(--fs-sm);font-weight:700}
.lnwv-fehlt{color:${C.amber};font-weight:700}
.lnwv-perioden{display:flex;flex-direction:column;gap:10px}
.lnwv-periode{border:1px solid ${C.line};border-radius:12px;padding:10px 12px;
 display:flex;flex-direction:column;gap:6px;background:${C.paper};color:${C.ink}}
.lnwv-p-kopf{display:flex;gap:9px;align-items:center;flex-wrap:wrap;font-size:var(--fs-md)}
.lnwv-p-zahlen{display:flex;gap:10px;flex-wrap:wrap;color:${C.slate};font-size:var(--fs-sm)}
.lnwv-offen{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:4px}
.lnwv-offen li{border-left:3px solid ${C.red};padding-left:9px;font-size:var(--fs-sm)}
.lnwv-offen li span{display:block;color:${C.slate};font-size:var(--fs-xs)}
.lnwv-details summary{min-height:44px;display:flex;align-items:center;color:${C.slate};font-size:var(--fs-sm)}
.lnwv-akt{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.lnwv-akt>button{min-height:44px}
@media(max-width:430px){
  .kst,.lnwv{padding:12px;border-radius:var(--r)}
  .kst-gitter{grid-template-columns:1fr}
  .kst-neu,.lnwv-akt{flex-direction:column;align-items:stretch}
  .kst-neu .btn-ghost,.lnwv-akt>button{width:100%;justify-content:center}
  .kst-zeile{flex-direction:column;align-items:flex-start;gap:4px}
  .kst-tab,.kst-tab tbody,.kst-tab tr,.kst-tab td{display:block;width:100%}
  .kst-tab thead{display:none}
  .kst-tab tr{border-bottom:1px solid ${C.line};padding:6px 0}
  .kst-tab td{border-bottom:none;padding:2px 0}
  .kst-code-feld{width:100%}
  .lnwv-empf{flex-direction:column;align-items:flex-start}
}
/* Le sombre, complet et non partiel (point 10). Aucune valeur neuve : les
   memes jetons que les blocs .sd/.iv/.dka, et l'encre claire vient de la
   liste commune plus haut. */
[data-theme=dark] .kst,[data-theme=dark] .lnwv{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .kst-fiche,[data-theme=dark] .kst-codes,[data-theme=dark] .kst-tab th,
[data-theme=dark] .kst-tab td,[data-theme=dark] .lnwv-periode{border-color:${C.shell3}}
[data-theme=dark] .lnwv-x,[data-theme=dark] .kst-zeile,[data-theme=dark] .kst-tag,
[data-theme=dark] .lnwv-tag,[data-theme=dark] .lnwv-periode,
[data-theme=dark] .kst-feld>input,[data-theme=dark] .kst-feld>select,
[data-theme=dark] .kst-feld>textarea,[data-theme=dark] .kst-code-feld{background:${C.shell3};
 border-color:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .kst-zeile.kst-aktiv{border-color:${C.prim};background:${C.shell}}
[data-theme=dark] .lnwv-empf{background:${C.shell3}}
[data-theme=dark] .lnwv-offen li{border-left-color:${C.red}}

/* ============================================================
   C5 · 29.09.2026 — L'AKTE (.akt-*) et LE PANNEAU DE LA PHASE C (.phc-*).
   Charte 4B : chaque couleur vient de C.* (aucun hex neuf), aucun !important,
   une colonne sous 430 px, cibles de 44 px, sombre complet.
   MEME GRAMMAIRE que .dka-*, .ckl-* et .kvb-* : l'ambre marque l'inconnu, la
   pastille porte le statut, le rouge porte l'obligation. Cinq ecrans qui
   parlent du meme dossier ne peuvent pas avoir cinq langues visuelles.
   AUCUN ACCENT GRAVE DANS CE FICHIER : styles.js est un GABARIT, un accent
   grave referme le literal et l'app entiere cesse de se transformer.

   LE VOILE N'EST PAS UN position:fixed SEUL. n°301 et n°438 : un ancetre qui
   porte transform ou filter RECADRE un enfant fixed sur lui-meme, et la
   modale part hors ecran sans que rien ne le dise. Ce voile est donc pose
   par l'hote monte au PREMIER niveau de l'app, hors de toute pile
   transformee — et le banc de la charte le verifie par sa cascade.
   ============================================================ */
.phc-voile{position:fixed;inset:0;z-index:60;background:rgba(8,14,22,.6);
 display:flex;align-items:flex-start;justify-content:center;
 overflow-y:auto;padding:18px 14px;box-sizing:border-box}
/* Le rembourrage s'AJOUTE a la hauteur sans border-box : c'est le defaut
   mesure du 100svh qui deborde. Les deux boites le portent. */
.phc-panel{width:100%;max-width:960px;box-sizing:border-box;position:relative}
.phc-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:10px;
 border:1px solid ${C.line};background:${C.paper};color:${C.ink};font-size:var(--fs-xl);line-height:1}

.akt{display:flex;flex-direction:column;gap:14px;background:${C.card};border:1px solid ${C.line};
 border-radius:var(--r2);padding:16px;box-shadow:var(--sh);color:${C.ink}}
.akt-kopf{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;position:relative;padding-right:52px}
.akt-kopf-t{min-width:0;flex:1 1 auto}
.akt-kopf h3{margin:0;font-size:var(--fs-xl);color:${C.ink}}
.akt-kopf-sub{color:${C.slate};font-size:var(--fs-sm);overflow-wrap:break-word}
.akt-nr{font-family:${FONT_MONO};font-weight:700}
.akt-x{position:absolute;top:0;right:0;width:44px;height:44px;border-radius:10px;border:1px solid ${C.line};
 background:${C.paper};color:${C.ink};font-size:var(--fs-xl);line-height:1}
.akt-fehler{border-left:3px solid ${C.red};background:${C.redSoft};color:${C.red};
 padding:9px 12px;border-radius:8px;font-size:var(--fs-md);font-weight:700}
.akt-sek{border-top:1px solid ${C.line};padding-top:12px;display:flex;flex-direction:column;gap:9px}
.akt-h4{margin:0;font-size:var(--fs-lg);color:${C.ink}}
.akt-zeile{display:flex;gap:9px;align-items:center;flex-wrap:wrap;font-size:var(--fs-md)}
.akt-hinweis{background:${C.lineSoft};border-radius:8px;padding:9px 12px;color:${C.body};font-size:var(--fs-sm)}
.akt-warn{border-left:3px solid ${C.amber};color:${C.amber}}
.akt-klein{font-size:var(--fs-xs);color:${C.slate}}
.akt-quelle{font-family:${FONT_MONO}}
.akt-leer{font-size:var(--fs-sm)}
.akt-nummern{font-family:${FONT_MONO};font-size:var(--fs-sm)}
/* La grille de l'en-tete : deux colonnes au bureau, une sous 430 px. */
.akt-gitter{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;margin:0}
.akt-paar{display:flex;flex-direction:column;gap:2px;min-width:0}
.akt-paar dt{color:${C.slate};font-size:var(--fs-xs);font-weight:700}
.akt-paar dd{margin:0;font-size:var(--fs-md);overflow-wrap:break-word}
/* L'inconnu porte sa couleur, ET il est ECRIT (« zu ergaenzen ») : une
   couleur seule ne se lit ni en noir et blanc ni par qui ne distingue pas
   l'ambre. */
.akt-w{color:${C.ink}}
.akt-offen{color:${C.amber};font-style:italic}
.akt-tab-wrap{overflow-x:auto}
.akt-tab{width:100%;border-collapse:collapse;font-size:var(--fs-sm)}
.akt-tab th{text-align:left;background:${C.shell};color:${C.primSoft};padding:6px 8px;font-weight:700}
.akt-tab td{padding:6px 8px;border-bottom:1px solid ${C.lineSoft};color:${C.ink};vertical-align:top}
.akt-num{text-align:right}
/* 01.10.2026 . UNE PASTILLE FENDUE EN DEUX MOITIES D OVALE.
   Mesure a 480 px : quatre pastilles sur quarante-quatre se cassaient sur
   deux lignes, trois « NICHT BEWERTET » de la table et le « NICHT
   VOLLSTAENDIG » du Nachweis-Paket. Un span inline se fragmente, et
   box-decoration-break vaut slice : chaque moitie recoit la moitie de la
   pilule. L avertissement le plus important de la section se lisait donc en
   deux morceaux, dans un ovale coupe.

   LA FENTE N ARRIVE PAS A TOUTES LES LARGEURS, et c est pour cela qu elle
   avait echappe a la revue : balayage au pixel, elle vit entre 213 et 270 px
   de conteneur, puis entre 411 et 498. A 375 px le conteneur mesure 334 et
   passe entre les deux. C etait un intervalle heureux, pas une garde.

   inline-block empeche la fragmentation : la pilule entoure son texte replie
   au lieu d etre coupee. La regle reste CIBLEE : posee sur .wchip elle-meme,
   elle ferait gagner deux pixels de hauteur aux dix-sept pastilles inline de
   cette seule page et jusqu a neuf a leurs parents, parce qu un padding
   vertical pousse la ligne en inline-block et pas en inline. Ce choix la
   appartient a qui tient .wchip, pas a cet ecran. La maison a d ailleurs deja
   fait le meme geste localement pour .k2-mat td.c .wchip, au 11.09. */
[data-anker="akte.audit-zeilen"] .wchip,
[data-anker="akte.audit-paket-stand"] .wchip{display:inline-block}
.akt-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.akt-liste li{display:flex;flex-direction:column;gap:2px;border-left:3px solid ${C.line};padding-left:10px}
.akt-liste li.akt-pflicht{border-left-color:${C.red}}
.akt-e-label{font-weight:700;color:${C.ink}}
.akt-e-grund{color:${C.slate};font-size:var(--fs-sm)}
.akt-dok{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.akt-d-btn{display:flex;gap:9px;align-items:center;flex-wrap:wrap;width:100%;min-height:44px;text-align:left;
 background:${C.paper};border:1px solid ${C.line};border-radius:12px;padding:8px 12px;color:${C.ink};font-family:inherit}
.akt-d-nr{font-weight:700}
.akt-d-v{font-family:${FONT_MONO};font-size:var(--fs-sm)}
.akt-d-zeit,.akt-d-fix{color:${C.slate};font-size:var(--fs-sm)}
.akt-akt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
/* Les deux portes de la phase C posees sur le Schicht-Detail. Elles vivent
   dans une .sd-sek, donc elles heritent de sa bordure et de son espace ; il
   ne manquait que la RANGEE et la cible de 44 px. */
.sd-phasec{flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px}
.sd-mehr{min-height:44px;background:${C.paper};color:${C.ink};border:1px solid ${C.line};
 border-radius:12px;padding:8px 14px;font-family:inherit}
.sd-mehr:disabled{opacity:.45}
/* L'encre de l'or est SOMBRE, jamais blanche : 4,66:1 contre 3,24:1 — la
   meme lecon que .ckl-akt-btn a coutee a la fusion de la phase C. */
.akt-mehr{min-height:44px;background:${C.paper};color:${C.ink};border:1px solid ${C.line};
 border-radius:12px;padding:8px 14px;font-family:inherit}
@media(max-width:430px){
  .phc-voile{padding:10px 8px}
  .akt{padding:12px;border-radius:var(--r)}
  .akt-gitter{grid-template-columns:1fr}
  .akt-akt,.sd-phasec{flex-direction:column;align-items:stretch}
  .akt-akt>button,.sd-phasec>button{width:100%;justify-content:center}
  .akt-tab{font-size:var(--fs-xs)}
}
/* Le sombre, complet et non partiel (point 10). Aucune valeur neuve : les
   memes jetons que .dka / .ckl / .kvb, et l'encre claire vient de la liste
   commune plus haut, ou ces deux familles sont nommees. */
[data-theme=dark] .akt{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .akt-sek,[data-theme=dark] .akt-tab td{border-color:${C.shell3}}
[data-theme=dark] .akt-x,[data-theme=dark] .phc-x,
[data-theme=dark] .akt-d-btn,[data-theme=dark] .akt-mehr,[data-theme=dark] .sd-mehr{
 background:${C.shell3};border-color:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .akt-hinweis{background:${C.shell3}}
[data-theme=dark] .akt-liste li{border-left-color:${C.shell3}}
[data-theme=dark] .akt-liste li.akt-pflicht{border-left-color:${C.red}}

/* 29.09.2026 · apres la fusion de la phase C — trois classes posees a l'ecran
   sans regle dans la feuille (garde design.klassen-existieren) : l'onglet de la
   LNW-Vorbereitung (.lnw-tab, .lnw-wahl) et l'avertissement du Postfach
   (.ln-warn). Un texte affiche sans mise en forme, sans erreur, est un manque
   muet. Variables du theme seulement, aucune cascade forcee. */
.lnw-tab{display:flex;flex-direction:column;gap:12px}
.lnw-wahl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
/* 29.09.2026, P0 : les COULEURS de cette regle sont relevees sur les jetons
   de statut, sa geometrie est celle que l autre fenetre a posee. Ecrites en
   dur, elles peignaient un rouge sombre sur un bleu de coque : le resolveur
   hors ligne lit 2,30:1 en clair et 1,89:1 en sombre, pour un seuil de 4,5.
   Le texte de l alerte etait illisible dans les deux themes, et la garde de
   la charte 4B le disait. Sur les jetons : 5,82:1 et 7,63:1. Le 13px allait
   au meme endroit, hors de l echelle des six tailles.
   P1, fusion du 29.09 : les deux fenetres ont ecrit la MEME regle, la meme
   geometrie, deux jeux de couleurs. Aucune declaration n est perdue ici : la
   version aux jetons dit tout ce que disait la version en dur (marge, fond,
   encre, liseré, taille), et elle passe la charte 4B que l autre echouait. */
.ln-warn{margin:8px 0;padding:8px 12px;border-left:3px solid var(--st-gefahr);border-radius:var(--r-s);background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--t-klein)}
/* Le jeton bascule deja de lui-meme : cette ligne ne fait plus que le dire. */
[data-theme=dark] .ln-warn{background:var(--st-gefahr-fl)}
@media (max-width:430px){.lnw-wahl{flex-direction:column;align-items:stretch}}

/* ============================================================   == ANKER-P0-SPRACHE == LE LANGAGE DE DESIGN DE LA MAISON, EN JETONS
   29.09.2026 — clause 228 du Wortlaut, section 4C du concept.

   CE QUE WILFRID A DIT : il n est pas satisfait du design ni du rendu ;
   tout ce qui a ete livre en phases A, B et C et tout ce qui viendra
   doit etre mobile responsive, raffine, beau, premium, sur telephone ET
   sur ordinateur.

   CE QUI MANQUAIT, MESURE AVANT D ECRIRE (sonde de cascade hors ligne,
   docs/DESIGN-PREMIUM.md section 0) :
     1. la feuille avait des jetons de MATIERE (--sp-*, --r-*, --sh-*,
        --tr, --bd, --ring, --tap) et TROIS jetons de texte, mais aucun
        jeton de ROLE : pas de fond, pas de surface, pas d encre, pas de
        lisere, pas d accent, pas de statut. Un ecran neuf n avait donc
        rien a citer et ecrivait une couleur en dur — c est ainsi que la
        feuille en a accumule 463 pour 37 variables (concept, 4B.1) ;
     2. onze tailles de police existaient, et rien ne disait laquelle est
        un titre et laquelle une etiquette ;
     3. .btn-danger n existait nulle part : une action destructrice
        n avait aucun bouton norme, chaque ecran s en fabriquait un ;
     4. .card et .field n existaient pas davantage ;
     5. un chiffre dans une CELLULE de tableau n avait pas de classe pour
        s aligner a droite en chiffres tabulaires (.inp.num ne vaut que
        pour un champ de saisie) ;
     6. les zones sures du telephone etaient ecrites a la main, une par
        une, dans une dizaine de regles ;
     7. trois classes ecrites par des ecrans de la phase C n etaient
        declarees nulle part (.ln-warn, .lnw-tab, .lnw-wahl) : le banc
        design.klassen-existieren etait ROUGE sur la tete de branche.

   CE QUE CE BLOC NE FAIT PAS. Il ne renomme aucune variable et n en
   retire aucune : --card et --green restent, et les jetons de role qui
   portent la meme valeur sont declares EGAUX a eux, ce qu un banc
   verifie dans les deux themes. Il ne repose aucune propriete que les
   rondes responsive posent plus haut (rembourrage de .sec-b, largeurs de
   champs, hauteurs au pouce, rayons du telephone), et ses propres media
   queries sont en FIN de bloc : le telephone garde le dernier mot.
   La PALETTE CLAIRE ne bouge pas d un ton : chaque jeton clair cite la
   palette C. Le sombre ajoute deux valeurs, et deux seulement, parce que
   la maison n avait aucun bleu d information lisible sur du charbon ;
   elles sont nommees et prouvees au banc.
   Aucun !important n est ajoute ; le plafond de 105 ne monte pas.

   Garde : src/__tests__/p0.design-premium.test.js
   (Rappel propre a ce fichier : aucun backtick dans un commentaire.)
   =================================================================== */
:root{
 /* -- LA MATIERE QUI MANQUAIT. Le reste (--sp-1..7, --r-s/m/l, --sh-1..3,
       --bd, --ring, --tap, --tr, --tr-slow) est deja pose plus haut. -- */
 --r-voll:999px;          /* la pilule : pastille, compteur, bascule */
 --r-knopf:13px;          /* le rayon d un bouton, mesure sur .btn-ghost */
 /* Le mouvement tient dans une bande de 120 a 200 ms. 120 pour un etat
    qu on provoque (survol, appui), 170 pour ce qu on deplace, 200 pour ce
    qui entre. --tr-slow (220 ms) reste tel quel pour les surfaces qui le
    citent depuis le 05.09 : on ne redessine pas une cadence epinglee. */
 --tr-fix:120ms cubic-bezier(.2,.7,.3,1);
 --tr-ein:200ms cubic-bezier(.2,.7,.3,1);
 /* Les zones sures du telephone, nommees une fois pour toutes. */
 --sicher-oben:env(safe-area-inset-top,0px);
 --sicher-unten:env(safe-area-inset-bottom,0px);
 --sicher-links:env(safe-area-inset-left,0px);
 --sicher-rechts:env(safe-area-inset-right,0px);
 /* -- SIX TAILLES, DEUX GRAISSES, TROIS INTERLIGNES. Les six citent
       l echelle existante : celui qui agrandit la police depuis son pied
       de barre laterale les fait grandir toutes, sans qu aucune regle ait
       a le savoir. La troisieme graisse (900) n est PAS une graisse de
       texte : elle appartient au chiffre et a la pastille, et elle est
       nommee ici pour qu on cesse de l employer ailleurs. -- */
 --t-display:var(--fs-3xl);
 --t-titel:var(--fs-2xl);
 --t-kopf:var(--fs-lg);
 --t-text:var(--fs-md);
 --t-klein:var(--fs-sm);
 --t-mikro:var(--fs-xxs);
 --fw-text:600;--fw-stark:800;--fw-zahl:900;
 --lh-eng:1.25;--lh-text:1.5;--lh-lesen:1.6;
 /* -- LA MESURE DE L ORDINATEUR. Une colonne de texte plus large que 76
       signes se relit mal : l oeil perd le debut de la ligne suivante. -- */
 --lese:76ch;
 --gitter-spalten:12;
 --gitter-lueck:var(--sp-4);
 --spalte-min:240px;
 /* -- LES ROLES DE COULEUR, THEME CLAIR. Chacun cite la palette C : la
       palette claire ne bouge pas. --grund est la valeur PLATE sous le
       degrade de .app-bg ; c est elle qu on mesure un contraste contre.
       En clair, la hauteur se porte par l OMBRE et non par la couleur :
       --flaeche et --flaeche-hoch valent donc le meme blanc, et c est
       --sh-2 contre --sh-3 qui les separe. En sombre, l inverse. -- */
 --grund:${C.paper};
 --flaeche:${C.card};
 --flaeche-hoch:${C.card};
 --flaeche-tief:${C.lineSoft};
 --tinte:${C.ink};
 --linie:${C.line};
 --linie-weich:${C.lineSoft};
 --linie-stark:#E2D9C8;
 --akzent:${C.prim};
 --akzent-weich:${C.primPale};
 --akzent-tinte:#221A08;
 /* L OR DE LA MARQUE N EST PAS L OR DU TEXTE, et c est la mesure qui le
    dit : --akzent sur --akzent-weich rend 2,73:1, exactement le chiffre
    que le sweep du 29.09 a releve a l ecran (ecart 2). --akzent peint
    donc des liseres, des filets et des fonds, jamais du texte sur une
    surface pale ; --akzent-tx est l or qui porte du TEXTE, et il vaut en
    clair la meme valeur que le --tx-gold que la feuille emploie deja.
    Il l ECRIT au lieu de le citer, et c est voulu : la garde de la charte
    4B veut qu un jeton de texte ne peigne que du texte, donc qu aucune
    declaration autre qu un color: ne cite --tx-gold. L egalite des deux
    valeurs est prouvee au banc plutot que portee par un renvoi. */
 --akzent-tx:#6F5926;
 --fokus:${C.prim};
 /* Les cinq statuts, chacun avec sa surface. Un statut se lit dans sa
    pastille (charte 4B.6) : ces dix jetons sont ce qu une pastille peint,
    jamais ce qu un bouton peint. */
 --st-ok:${C.green};--st-ok-fl:${C.greenSoft};
 --st-warn:${C.amber};--st-warn-fl:${C.amberSoft};
 --st-gefahr:${C.red};--st-gefahr-fl:${C.redSoft};
 --st-info:${C.blue};--st-info-fl:#E7EEF6;
 --st-neutral:${C.slate};--st-neutral-fl:${C.lineSoft};
 /* L ENCRE QUI SE POSE SUR UN STATUT PLEIN. Une pastille de statut peint
    son encre sur sa SURFACE (--st-x-fl) ; un compteur, lui, peint le
    statut en APLAT et pose son texte dessus. Les deux sens ne prennent
    pas la meme encre, et en sombre ils s inversent : le rouge sombre
    est CLAIR, donc l encre qui s y pose doit etre foncee. Sans ce jeton,
    le compteur ecrivait un blanc litteral et devenait illisible des que
    le theme changeait. Prouve a 6,88:1 en clair, 7,83:1 en sombre. */
 --st-voll-tx:${C.card};
}
[data-theme=dark]{
 /* Les six surfaces sombres sont celles que la feuille emploie deja —
    aucune n est inventee ici. --st-info et --st-info-fl sont les DEUX
    seules valeurs neuves du bloc : la maison n avait aucun bleu
    d information lisible sur du charbon (le bleu clair #E7EEF6 de la
    pastille restait une tache creme au milieu d un ecran sombre). */
 --grund:#141922;
 --flaeche:#1B222D;
 --flaeche-hoch:#232C39;
 --flaeche-tief:#161C26;
 --tinte:#E4EAF2;
 --linie:#28323F;
 --linie-weich:#242E3B;
 --linie-stark:#3A4656;
 --akzent:${C.primSoft};
 --akzent-weich:#26221A;
 --akzent-tinte:#221A08;
 /* En sombre, l or de la marque EST lisible sur sa surface sombre
    (8,54:1) : les deux jetons se rejoignent, et c est mesure. */
 --akzent-tx:${C.primSoft};
 --fokus:${C.primSoft};
 --st-ok:#8FD19E;--st-ok-fl:#16261A;
 --st-warn:#D9A05B;--st-warn-fl:#2E2213;
 --st-gefahr:#E39A96;--st-gefahr-fl:#2A1614;
 --st-info:#9CC0EA;--st-info-fl:#16212E;
 --st-neutral:#9AA4B2;--st-neutral-fl:#232D3A;
 --st-voll-tx:var(--grund);
}
/* Le papier est blanc dans les deux themes : imprimer depuis le sombre
   poserait sinon de l encre claire sur du blanc. Meme doctrine que le
   retour deja pose pour --tx-body et --tx-muted. */
@media print{
 :root,[data-theme=dark]{
  /* Les deux encres de texte que la maison rendait deja au papier sont
     REPOSEES ici : ce bloc vient apres l autre, et la garde de la charte
     4B lit le DERNIER retour d impression. Un retour qui ne porterait que
     les jetons neufs laisserait les anciens au theme de l ecran. */
  --tx-body:${C.body};--tx-muted:${C.slate};
  --grund:${C.paper};--flaeche:${C.card};--flaeche-hoch:${C.card};
  --flaeche-tief:${C.lineSoft};--tinte:${C.ink};
  --linie:${C.line};--linie-weich:${C.lineSoft};--linie-stark:#E2D9C8;
  --akzent:${C.prim};--akzent-weich:${C.primPale};--akzent-tx:#6F5926;--fokus:${C.prim};
  --st-ok:${C.green};--st-ok-fl:${C.greenSoft};
  --st-warn:${C.amber};--st-warn-fl:${C.amberSoft};
  --st-gefahr:${C.red};--st-gefahr-fl:${C.redSoft};
  --st-info:${C.blue};--st-info-fl:#E7EEF6;
  --st-neutral:${C.slate};--st-neutral-fl:${C.lineSoft};
  --st-voll-tx:${C.card};
 }
}

/* -- 1 · LE BOUTON DANGEREUX. Il n existait pas. Une action qui detruit
      se lit dans son bouton AVANT le clic : liseret et encre de statut,
      jamais un aplat rouge qui crie. Le desactive garde son texte lisible
      et DIT pourquoi par son title (audit-knopf-ohne-grund) : le CSS ne
      peut pas poser ce title, l ecran le doit. -- */
.btn-danger{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-2);
 background:var(--st-gefahr-fl);color:var(--st-gefahr);
 border:1px solid var(--linie);border-radius:var(--r-knopf);
 padding:10px 15px;font-size:var(--t-text);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);box-shadow:var(--sh-1);
 transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr),background var(--tr),color var(--tr)}
.btn-danger:hover:not(:disabled){border-color:var(--st-gefahr);box-shadow:var(--sh-2);transform:translateY(-1px)}
.btn-danger:active:not(:disabled){transform:translateY(0) scale(.985)}
.btn-danger:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.btn-danger:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* -- 2 · LES PASTILLES DE STATUT lisent desormais leurs deux jetons, donc
      le theme sombre les suit sans qu une regle sombre soit ecrite pour
      chacune. Le filtre general du sombre est neutralise sur ces cinq-la
      seulement : il servait a rattraper des tons clairs, et un ton juste
      n a pas besoin d etre rattrape. -- */
.wchip.green{background:var(--st-ok-fl);color:var(--st-ok)}
.wchip.amber{background:var(--st-warn-fl);color:var(--st-warn)}
.wchip.red{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.wchip.blue{background:var(--st-info-fl);color:var(--st-info)}
.wchip.slate{background:var(--st-neutral-fl);color:var(--st-neutral)}
[data-theme=dark] .wchip.green,[data-theme=dark] .wchip.amber,
[data-theme=dark] .wchip.red,[data-theme=dark] .wchip.blue,
[data-theme=dark] .wchip.slate{filter:none}

/* -- 3 · LA CARTE. Une surface, un lisere, un rayon, une ombre. Ce qui se
      pose SUR elle porte le rayon d en dessous (--r-s). -- */
.card{background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie);
 border-radius:var(--r-m);padding:var(--sp-4);box-shadow:var(--sh-2);
 transition:box-shadow var(--tr-slow),border-color var(--tr-slow)}
.card.hoch{background:var(--flaeche-hoch);box-shadow:var(--sh-3)}
.card-kopf{display:flex;align-items:baseline;gap:var(--sp-3);
 margin:0 0 var(--sp-3);font-size:var(--t-kopf);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);color:var(--tinte)}
.card-kopf .n{margin-left:auto;font-size:var(--t-klein);font-weight:var(--fw-text);
 color:var(--tx-muted);font-variant-numeric:tabular-nums}

/* -- 4 · LE CHIFFRE DANS UNE CELLULE. .inp.num existait pour un champ de
      SAISIE ; une cellule de lecture n avait rien, et des colonnes de
      montants se lisaient a gauche, en chasse variable. -- */
.tbl td.num,.tbl th.num,.tbl td.zahl,.tbl th.zahl{text-align:right;font-variant-numeric:tabular-nums}
/* L en-tete colle deja dans .tbl-wrap ; il cite maintenant la surface au
   lieu d un blanc litteral, pour qu aucun theme neuf ne le laisse blanc. */
.tbl-wrap thead th{background:var(--flaeche)}
[data-theme=dark] .tbl-wrap thead th{background:var(--flaeche-tief)}

/* -- 5 · LE CHAMP NORME : libelle, controle, aide, erreur en ligne. La
      hauteur de 44 px vaut DANS .field a toute largeur, pas seulement au
      telephone : c est un formulaire, on y vise. -- */
.field{display:flex;flex-direction:column;gap:var(--sp-1);margin-bottom:var(--sp-3);min-width:0}
.field>.lbl{margin:0}
.field .inp,.field input.inp,.field select.inp{min-height:var(--tap)}
.field textarea.inp{min-height:calc(var(--tap) * 2)}
.field-hilfe{font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-text)}
.field-fehler{display:flex;align-items:flex-start;gap:var(--sp-2);
 font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--st-gefahr);line-height:var(--lh-text)}
.field.fehler .inp{border-color:var(--st-gefahr)}
.field.fehler .inp:focus{box-shadow:0 0 0 3px var(--st-gefahr-fl)}
/* Un champ requis le DIT, il ne le laisse pas deviner a l erreur. */
.field>.lbl .pflicht{color:var(--st-gefahr);margin-left:2px}

/* -- 6 · LE PIED D ACTIONS D UNE MODALE COLLE. Le corps defile, les
      actions restent visibles : sur un long formulaire, le bouton qui
      valide etait a 900 px du regard. -- */
.modal>.m-actions{position:sticky;bottom:0;z-index:2}

/* -- 7 · L ETAT VIDE PORTE UN GESTE. Un ecran vide qui ne propose rien
      laisse le lecteur devant un mur ; et il DIT pourquoi il est vide. -- */
.empty-tat{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-2);
 margin-top:var(--sp-3);min-height:var(--tap)}
.empty-grund{display:block;margin-top:var(--sp-2);font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-text)}

/* -- 8 · L ALERTE DU POSTFACH, RELEVEE SUR LES JETONS. La regle posee plus
      haut le 29.09 peignait un rouge sombre sur un bleu de coque : le
      resolveur hors ligne lit 2,30:1 en theme clair et 1,89:1 en sombre,
      pour un seuil de 4,5. Ce n est pas un gout, c est une mesure : le
      texte de l alerte etait illisible dans les deux themes. La regle
      d origine n est pas retiree — elle appartient a l autre fenetre —,
      ses COULEURS sont relevees ici sur les jetons de statut, ce qui est
      exactement ce que P0 est venu faire. 5,82:1 en clair, 7,63:1 en
      sombre, prouves au banc sur les valeurs LUES.
      NOTE : la correction est faite A LA SOURCE, dans la regle posee plus
      haut, et non par une regle qui la recouvrirait ici. Recouvrir aurait
      rendu l ecran juste et laisse la garde de la charte 4B rouge, parce
      qu elle lit la feuille REGLE PAR REGLE et non la cascade : une regle
      illisible recouverte reste une regle illisible. Ne reste ici que la
      ligne de lecture, que la regle d origine n avait pas. -- */
.ln-warn{line-height:var(--lh-text)}
/* La selection de la LNW ne deborde jamais de sa colonne au telephone. */
.lnw-wahl{min-width:0}

/* -- 8 bis · LES TROIS CLASSES DE L IMPORT-VORSCHAU QUE L ECRAN ECRIT SANS
      QU ELLES EXISTENT. Mesure du banc de chaine : .iv-dup, .iv-offen et
      .iv-ok sont citees par ImportVorschau.jsx et declarees nulle part.
      Une classe inconnue ne casse rien — c est le defaut : elle n obtient
      rien, sans erreur et sans trace.
        · .iv-dup : une ligne en double est un CONSTAT, pas une alerte ;
          elle prend le ton neutre (4,99:1 en clair, 5,52:1 en sombre) et
          la MEME geometrie que .iv-zeile.offen, sinon la liste sautait
          d une ligne a l autre selon qu elle etait decidee ou non ;
        · .iv-zeile.entschieden, pour la meme raison : une ligne decidee
          gardait le rembourrage nu et se decalait de 10 px sous le doigt
          au moment meme ou on venait de la decider ;
        · .iv-offen : le compte des cellules encore ouvertes, colle a sa
          phrase, en chiffres tabulaires pour qu il ne danse pas ;
        · .iv-ok : la porte de l ecran. Au pouce au telephone, et elle DIT
          pourquoi elle refuse — le title est deja pose par l ecran. -- */
.iv-zeile.iv-dup,.iv-zeile.entschieden{border-radius:var(--r-s);padding:var(--sp-2) 10px}
.iv-zeile.iv-dup{background:var(--st-neutral-fl);color:var(--st-neutral)}
.iv-zeile.entschieden{background:var(--flaeche-tief)}
.iv-offen{margin-left:var(--sp-2);font-variant-numeric:tabular-nums;white-space:nowrap}
.iv-ok{min-height:var(--tap)}

/* -- 8 ter · LE FOCUS QUE CINQ REGLES RETIRAIENT SANS RIEN REMETTRE.
      Releve sur la feuille entiere : treize regles posent outline:none.
      Huit remettent un anneau (box-shadow ou border-color) ; CINQ ne
      remettaient rien, et sur celles-la un clavier ne voyait plus du tout
      ou il etait. Ce n est pas un gout : c est le seul repere de qui ne
      tient pas de souris. Deux autres controles, .chip-pick et le bouton
      de .seg, n avaient aucune regle de focus du tout, alors que
      l Import-Vorschau se PARCOURT par ses .chip-pick.
      Sept selecteurs, un seul anneau, celui de --fokus. Ils reprennent la
      specificite de la regle qui retirait l anneau et viennent apres :
      c est la cascade qui tranche, pas la chance. -- */
.bname-in:focus-visible,.hinweis-in:focus-visible,.k2-name:focus-visible,
.fsearch-bar input:focus-visible,.tbl tr[tabindex]:focus-visible,
.chip-pick:focus-visible,.seg button:focus-visible{
 outline:2px solid var(--fokus);outline-offset:2px}

/* -- 8 quater · DEUX SURFACES DE BASE QUI ECRIVAIENT UN BLANC LITTERAL.
      Elles ont bien leur bascule sombre, donc rien n etait casse a
      l ecran ; mais un blanc ecrit en dur est un blanc qu un theme neuf
      n atteindra pas, et c est precisement le defaut que le sweep du
      29.09 a mesure ailleurs. Meme valeur, citee. -- */
.empty,.modal{background:var(--flaeche)}

/* -- 9 · L EN-TETE D ECRAN ET LES ACTIONS. L en-tete colle en haut, les
      actions descendent en bas au telephone (media query en fin de bloc)
      et restent a droite de l en-tete sur ordinateur. -- */
.schirm-kopf{position:sticky;top:0;z-index:20;display:flex;align-items:flex-start;
 gap:var(--sp-3);padding:var(--sp-3) 0;background:var(--grund);
 border-bottom:1px solid var(--linie-weich)}
.schirm-kopf h1,.schirm-kopf h2{margin:0;font-size:var(--t-titel);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);color:var(--tinte);min-width:0;overflow-wrap:break-word}
.schirm-sub{margin:2px 0 0;font-size:var(--t-klein);color:var(--tx-muted);
 line-height:var(--lh-text);max-width:var(--lese)}
.schirm-akt{margin-left:auto;display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
.schirm-lese{max-width:var(--lese)}

/* -- 10 · LA GRILLE DE DOUZE, ET LA GRILLE DE CARTES. Sur ordinateur on
      pose des colonnes ; au telephone tout retombe sur une seule (media
      query en fin de bloc). -- */
.raster{display:grid;grid-template-columns:repeat(var(--gitter-spalten),minmax(0,1fr));gap:var(--gitter-lueck)}
.raster>.sp-3{grid-column:span 3}.raster>.sp-4{grid-column:span 4}
.raster>.sp-6{grid-column:span 6}.raster>.sp-8{grid-column:span 8}
.raster>.sp-12{grid-column:span 12}
.karten{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--spalte-min),1fr));gap:var(--gitter-lueck)}

/* -- 11 · LA BARRE MOBILE : quatre entrees plus Mehr. P0 pose la piece,
      la coque (P3) la remplit. Cibles au pouce, zone sure comprise, et
      elle n apparait qu au telephone (media query en fin de bloc). -- */
.mobbar{display:none}
.mobbar button{flex:1 1 0;min-width:0;min-height:var(--tap);
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
 background:none;border:none;color:var(--tx-muted);
 font-size:var(--t-mikro);font-weight:var(--fw-stark);line-height:var(--lh-eng);
 padding:6px 2px;transition:color var(--tr-fix)}
.mobbar button.on{color:var(--akzent)}
.mobbar button .mobbar-n{min-width:16px;padding:0 4px;border-radius:var(--r-voll);
 background:var(--st-gefahr);color:var(--st-voll-tx);font-size:var(--t-mikro);font-weight:var(--fw-zahl)}
/* 30.09.2026 · Wortlaut 270 ③ — LE LIBELLE ENTIER, PLUS DE POINTS DE
   SUSPENSION. La revue premium du 30.09 lisait « Entscheid… » et
   « Zahlen-C… » : a 375 px un bouton laisse 71 px au texte, et 40 des 63
   libelles allemands du menu en demandent plus. La regle n°60 interdit de
   les raccourcir. Le libelle passe donc sur deux lignes, coupe a la cesure
   de la langue de l app (hyphens lit le lang de la page, que i18n.js pose a
   chaque changement de langue) ; un navigateur sans dictionnaire pour
   cette langue coupe le mot sans trait plutot que d en cacher la fin, et
   c est « break-word » qui porte ce secours, jamais « anywhere » : la garde
   du 13.09 (v10.ein-wort-bricht-nicht-in-der-mitte) reserve « anywhere » aux
   seules regles qui portent un jeton insecable, parce qu il ramene la largeur
   MINIMALE de la boite a un caractere - le defaut « GESPERR / T FUR / BUEP »
   que Wilfrid a fait corriger partout. Ici les deux valeurs rendent la meme
   coupure, parce que .mobbar button porte deja flex:1 1 0 et min-width:0 :
   la largeur du bouton ne vient pas de son contenu, et le mot trop long est
   coupe dans les deux cas. « break-word » est donc le meme rendu sans la
   largeur minimale d un caractere. Les
   deux lignes sont TOUJOURS reservees : la barre garde sa hauteur quand la
   vue ouverte change, et les pictogrammes restent sur une meme ligne. Les
   deux lignes restent un plafond, et voici ce que ce plafond coute,
   MESURE au navigateur le 01.10 a 375 px sur les 68 libelles du menu, dans
   les six langues (408 mesures) : allemand 33 libelles sur une ligne, 34 sur
   deux, UN seul qui en demanderait trois ou plus (« Notation &
   Stellungnahme », quatre lignes) ; francais 29/39 et AUCUN ; anglais 39/29
   et aucun ; turc 38/30 et aucun ; polonais 32/33 et deux (« Skrzynka
   pocztowa pojazdu », « Dokumenty i zaswiadczenia ») ; roumain 34/32 et deux
   (« Privire de ansamblu pe saptamani », « Procese-verbale de predare »).
   Ces cinq-la perdent leur fin, en fin de seconde ligne, jamais au milieu de
   leur premier mot ; rien dans la barre ne rend alors le nom entier, et c est
   le reste que la clause 270 ③ accepte. La barre mesure 58 px une fois la
   police chargee (61,8 px avant), et .mobbar-platz lui en reserve 64. */
.mobbar button span{max-width:100%;overflow:hidden;white-space:normal;text-align:center;
 -webkit-hyphens:auto;hyphens:auto;
 display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;
 min-height:calc(2em * var(--lh-eng))}
/* 01.10.2026 . clause 307, partie ② . UN LIBELLE SE COUPE A SON TRAIT D UNION
   ET NULLE PART AILLEURS.
   Ce qui etait ecrit ici, overflow-wrap:break-word, a ete mesure sur CINQ
   libelles a plusieurs mots, langue par langue, et le commentaire ci-dessus
   le dit : « jamais au milieu de leur premier mot ». Il avait raison pour
   ces cinq la. Un libelle d UN SEUL mot plus large que son bouton n etait pas
   du lot, et break-word le casse : la capture de Wilfrid rend
   « Entscheidu / ngen », mesure a 375 px en deux rectangles de 85,8 et 7,3 px.
   Sans cette declaration, la coupure n a plus lieu qu aux points licites, et
   le trait d union en est un : « Baustellen- / Postfach » reste un libelle
   ENTIER, ce que la clause 270 ③ exige.
   LA CESURE N EST PAS UN REMEDE, mesuree aussi : hyphens:auto est garde
   pour les navigateurs qui portent un dictionnaire allemand, mais il n opere
   PAS dans celui de la maison, pas plus que word-break:keep-all. La place
   vient donc du nombre d entrees (partie ①, anzahl suit la largeur), pas de
   la typographie : la partie ③ qui voulait un cran plus petit a ete retiree
   parce que le plus petit cran de la charte est 11 px et qu il en faudrait
   9,4. */
/* -- ET LE FILET SOUS 380 PX, parce que l allemand ne tient pas partout.
   Mesure des six langues sur les 68 libelles du menu, plus long morceau
   indivisible : allemand 117,8 px (« Leistungsnachweise »), francais 90,3,
   polonais 82,5, anglais 81,7, turc 81,3, roumain 68,6. L allemand decide
   donc seul. Avec trois cases, la place utile vaut largeur/3 moins 4 px de
   rembourrage : 139,3 px a 430, 121 a 375, et seulement 102,7 a 320. Le
   calcul donne 366 px comme largeur ou le pire libelle passe, et le filet est
   donc pose JUSTE EN DESSOUS, a 370. Il a d abord ete ecrit a 380 : c etait
   une faute, puisque 380 couvre 375, c est a dire exactement la largeur de la
   capture de Wilfrid, celle que la partie ② doit reparer. Le banc l a vu
   avant la livraison. Une marge de securite qui avale le cas a corriger
   n est pas une marge, c est une annulation.
   A 370 px la place utile vaut 119,3 px pour un pire libelle de 117,8 : la
   marge est mince, et le temps du chargement de la police elle peut manquer
   (le commentaire du dessus mesure 58 px contre 61,8 avant chargement, six
   pour cent). Ce risque la est TRANSITOIRE et dure le temps d un rendu ; le
   filet, lui, couvre le cas permanent.
   SOUS CE SEUIL, MIEUX VAUT UN MOT COUPE QU UN MOT TRONQUE : la regle porte
   overflow:hidden, donc sans ce filet quatre libelles allemands seraient
   rognes SANS AUCUN SIGNE, ce que la clause 270 ③ refuse plus durement
   encore qu une coupure. -- */
@media(max-width:370px){
 .mobbar button span{overflow-wrap:break-word}
}

/* -- 11 bis · LE PIED D ACTIONS D UN ECRAN. Sur ordinateur, une rangee
      alignee a droite au bout du formulaire ; au telephone, une colonne
      collee en bas sur la zone sure (media query en fin de bloc). -- */
.aktionen-unten{display:flex;justify-content:flex-end;align-items:center;
 gap:var(--sp-3);margin-top:var(--sp-4);padding-top:var(--sp-3);
 border-top:1px solid var(--linie-weich);flex-wrap:wrap}

/* -- 12 · LE MOUVEMENT S ARRETE QUAND ON LE DEMANDE. La garde globale de
      la feuille couvre deja les animations ; les jetons de cadence de ce
      bloc doivent tomber a zero eux aussi, sinon une regle qui cite
      --tr-ein continuerait de bouger. -- */
@media(prefers-reduced-motion:reduce){
 :root{--tr-fix:0ms;--tr-ein:0ms}
}

/* ---- LE TELEPHONE GARDE LE DERNIER MOT : les media queries de ce bloc
        sont ici, apres toutes ses regles de bureau. ---- */
@media(max-width:1020px){
 .raster>.sp-3,.raster>.sp-4{grid-column:span 6}
}
@media(max-width:430px){
 /* Une colonne, partout. */
 .raster{grid-template-columns:minmax(0,1fr)}
 .raster>.sp-3,.raster>.sp-4,.raster>.sp-6,.raster>.sp-8,.raster>.sp-12{grid-column:span 1}
 .karten{grid-template-columns:minmax(0,1fr)}
 /* L en-tete d ecran : titre en haut, actions en dessous, pleine largeur. */
 .schirm-kopf{flex-direction:column;align-items:stretch;gap:var(--sp-2);
  padding:var(--sp-2) 0;padding-left:var(--sicher-links);padding-right:var(--sicher-rechts)}
 .schirm-akt{margin-left:0}
 /* 30.09.2026 — EN COLONNE, LA BASE D UN ENFANT DEVIENT SA HAUTEUR. Le titre
    d un ecran porte souvent une base de LARGEUR (.ze-kopf-t 280 px,
    .ef-kopf-t 260 px) : l en-tete mis en colonne, elle devenait une
    hauteur, 280 px pour 45 px de titre, et un trou de 268 px sous
    « Zeiterfassung » (mesure a 375 px). La colonne rend a chaque enfant sa
    hauteur propre, pour tous les ecrans du patron. Le :not() donne a la
    regle le poids qu il faut contre les blocs de module, ecrits apres. */
 .schirm-kopf>:not(.schirm-akt){flex-basis:auto}
 .schirm-akt>button{flex:1 1 auto;min-height:var(--tap);justify-content:center}
 /* La carte respire moins, mais elle respire. */
 .card{padding:var(--sp-3);border-radius:var(--r-s)}
 /* Le bouton dangereux prend la largeur, comme les autres du pied. */
 .btn-danger{min-height:var(--tap);width:100%}
 /* La porte de l Import-Vorschau aussi : c est le geste de l ecran. */
 .iv-ok{width:100%;justify-content:center}
 /* Le champ norme : la selection ne deborde jamais. */
 /* La barre mobile apparait, collee en bas, zone sure comprise. */
 .mobbar{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;
  background:var(--flaeche);border-top:1px solid var(--linie);
  box-shadow:var(--sh-3);
  padding-left:var(--sicher-links);padding-right:var(--sicher-rechts);
  padding-bottom:var(--sicher-unten)}
 /* Les actions d un ecran descendent en bas, au pouce, sur la zone sure. */
 .aktionen-unten{position:sticky;bottom:0;z-index:15;display:flex;flex-direction:column;
  gap:var(--sp-2);margin-top:var(--sp-4);
  padding:var(--sp-3) 0 calc(var(--sp-3) + var(--sicher-unten));
  background:var(--grund);border-top:1px solid var(--linie-weich)}
 .aktionen-unten>button{width:100%;min-height:var(--tap);justify-content:center}
}
/* ---- fin ANKER-P0-SPRACHE ---- */
/* ============================================================
   D1 · 29.09.2026 — L'ENTSCHEIDUNGSFELD (.ef-*), la file unique (F5).
   Bloc NOMME : un seul agent ecrit les jetons de ce fichier (P0) ; celui-ci
   n'ecrit que dans son bloc, sur les variables et la palette qui existent.
   docs/DESIGN-PREMIUM.md n'est pas encore pose dans cette base — quand il le
   sera, ces regles se rebranchent sur ses jetons sans changer de selecteurs.

   CLAUSE 228 / SECTION 4C, ce que ce bloc tient.
    · Telephone (<= 430 px) : UNE colonne, en-tete COLLANT avec ses filtres,
      actions de carte EN BAS et pleine largeur, cibles de 44 px, aucun
      defilement horizontal (chaque texte long casse), marges sures par
      env(safe-area-inset-*).
    · Bureau : largeur de lecture bornee a 1080 px, grille de faits sur deux
      puis trois colonnes, densite choisie, survol et focus VISIBLES.
    · Les deux themes sont complets (charte 4B point 10).
    · Aucune couleur hors de C.*, aucune cascade forcee de plus (point 7 : le
      mot lui-meme n'est pas ecrit ici, parce que le plafond de la maison se
      compte par un grep sur ce fichier et qu'un commentaire y compterait
      comme une declaration), un statut se lit dans sa PASTILLE et jamais
      dans la couleur d'un bouton (point 6).
   AUCUN ACCENT GRAVE DANS CE FICHIER : styles.js est un GABARIT.
   ============================================================ */
.ef{display:flex;flex-direction:column;gap:14px;max-width:1080px;margin:0 auto;
 color:${C.ink};padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
/* L'en-tete COLLE : sur un telephone, les filtres et le compte restent sous
   le pouce pendant qu'on descend la file. */
.ef-kopf{position:sticky;top:0;z-index:5;display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;
 background:${C.paper};border-bottom:1px solid ${C.line};padding:12px 0 10px}
.ef-kopf-t{min-width:0;flex:1 1 260px}
.ef-h3{margin:0;font-size:var(--fs-2xl);letter-spacing:-.01em;color:${C.ink}}
.ef-sub{margin:2px 0 0;font-size:var(--fs-sm);color:${C.slate};overflow-wrap:break-word}
.ef-filter{display:flex;gap:6px;flex-wrap:wrap}
.ef-f{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;
 border:1px solid ${C.line};border-radius:999px;background:${C.card};color:${C.body};
 font-family:inherit;font-size:var(--fs-sm);font-weight:600;transition:border-color .15s,background .15s}
.ef-f:hover{border-color:${C.prim}}
.ef-f:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.ef-f-an{border-color:${C.prim};background:${C.primPale};color:${C.ink}}
.ef-f-z{font-family:${FONT_MONO};font-size:var(--fs-xs);color:${C.slate}}
.ef-f-an .ef-f-z{color:${C.primDeep}}

.ef-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
/* La carte d'un fait. Le liseré de gauche porte la gravité ; la PASTILLE, a
   cote du titre, porte le mot. Jamais l'inverse. */
.ef-e{background:${C.card};border:1px solid ${C.line};border-left:4px solid ${C.line};
 border-radius:var(--r2);padding:14px 16px;display:flex;flex-direction:column;gap:10px;
 box-shadow:var(--sh);transition:box-shadow .15s,border-color .15s}
.ef-e:hover{box-shadow:var(--sh2)}
.ef-e-rot{border-left-color:${C.red}}
.ef-e-orange{border-left-color:${C.amber}}
.ef-e-info{border-left-color:${C.slate2}}
.ef-e-stumm{background:${C.lineSoft}}
.ef-e-kopf{display:flex;align-items:flex-start;gap:9px;flex-wrap:wrap}
.ef-ic{font-size:var(--fs-xl);line-height:1.2}
.ef-e-t{flex:1 1 220px;min-width:0;font-size:var(--fs-lg);font-weight:700;
 color:${C.ink};overflow-wrap:break-word}
.ef-chip{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;
 font-size:var(--fs-xs);font-weight:700;white-space:nowrap}
.ef-rot{background:${C.redSoft};color:${C.red}}
.ef-orange{background:${C.amberSoft};color:${C.amber}}
.ef-grau{background:${C.lineSoft};color:${C.slate}}
/* Le COMPTE a sa propre pastille : il ne rentre pas dans la phrase, sinon la
   phrase cesse d'etre une cle de dictionnaire (S74, 05.09). Chiffres tabulaires
   pour que deux cartes empilees alignent leurs nombres. */
.ef-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:26px;min-height:24px;
 padding:0 7px;border-radius:999px;background:${C.shell};color:${C.primPale};
 font-family:${FONT_MONO};font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums}
/* Les NOMS, tels quels : un chantier ne se traduit pas. */
.ef-objekte{display:flex;gap:6px;flex-wrap:wrap}
.ef-obj{display:inline-flex;align-items:center;min-height:24px;padding:0 9px;border-radius:8px;
 background:${C.lineSoft};color:${C.body};font-size:var(--fs-xs);font-weight:600;
 max-width:100%;overflow-wrap:break-word}
.ef-grund{margin:0;font-size:var(--fs-md);color:${C.body};overflow-wrap:break-word}
/* 01.10.2026 - S2 (Wortlaut 274) : LES OBJETS TOUCHES, NOMMES UN PAR UN.
   Une pastille par chantier ne suffit pas quand le fait touche des vacations
   datees : le jour doit se lire A COTE du chantier et de la fonction. Une ligne
   par vacation, qui se replie sous 430 px pour qu aucun texte ne sorte de
   l ecran. Les couleurs viennent des jetons, aucune n est ecrite en dur. */
.ef-betroffen{display:flex;flex-direction:column;gap:4px;background:${C.lineSoft};
 border-radius:10px;padding:8px 10px}
.ef-betroffen-t{display:flex;align-items:center;gap:8px;color:${C.slate};
 font-size:var(--fs-xs);font-weight:700;letter-spacing:.02em}
.ef-betroffen-z{display:flex;align-items:center;gap:8px;flex-wrap:wrap;
 font-size:var(--fs-sm);min-width:0}

/* La grille des sept faits. Une colonne sur telephone, deux sur tablette,
   trois au bureau : la densite est CHOISIE, pas subie. */
.ef-gitter{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 18px;margin:0}
.ef-paar{display:flex;flex-direction:column;gap:2px;min-width:0}
.ef-paar dt{color:${C.slate};font-size:var(--fs-xs);font-weight:700;letter-spacing:.02em}
.ef-paar dd{margin:0;font-size:var(--fs-md);overflow-wrap:break-word}
.ef-w{color:${C.ink}}
.ef-offen{color:${C.amber};font-style:italic}
.ef-mono{font-family:${FONT_MONO};font-size:var(--fs-sm)}
.ef-schicht{font-weight:700;color:${C.primDeep}}

.ef-hinweis{background:${C.lineSoft};border-radius:10px;padding:9px 12px;
 color:${C.body};font-size:var(--fs-sm)}
.ef-warn{border-left:3px solid ${C.amber};color:${C.amber}}
.ef-fehler{border-left:3px solid ${C.red};background:${C.redSoft};color:${C.red};
 padding:9px 12px;border-radius:10px;font-size:var(--fs-md);font-weight:700}
.ef-leer{background:${C.card};border:1px dashed ${C.line};border-radius:var(--r2);
 padding:22px 16px;text-align:center;color:${C.slate};font-size:var(--fs-md)}

.ef-akt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ef-btn{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid ${C.line};
 background:${C.paper};color:${C.ink};font-family:inherit;font-size:var(--fs-sm);font-weight:600;
 transition:border-color .15s,background .15s}
.ef-btn:hover:not(:disabled){border-color:${C.prim};background:${C.card}}
.ef-btn:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.ef-btn:disabled{opacity:.45;cursor:not-allowed}
/* L'encre de l'or est SOMBRE, jamais blanche (4,66:1 contre 3,24:1). */
.ef-btn-stark{background:${C.primPale};border-color:${C.prim};color:${C.ink}}

/* Le panneau de decision — jamais une frage(...) : plusieurs champs, du
   texte libre, une consequence. Charte 4B point 5. */
.ef-box{display:flex;flex-direction:column;gap:8px;background:${C.paper};
 border:1px solid ${C.line};border-radius:12px;padding:12px}
.ef-box-l{font-size:var(--fs-sm);font-weight:700;color:${C.ink}}
.ef-box-f{width:100%;min-height:44px;box-sizing:border-box;padding:10px 12px;border-radius:10px;
 border:1px solid ${C.line};background:${C.card};color:${C.ink};font-family:inherit;font-size:var(--fs-md)}
.ef-box-f:focus-visible{outline:2px solid ${C.prim};outline-offset:1px}
.ef-box-akt{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}

.ef-fuss{display:flex;gap:8px;align-items:center;flex-wrap:wrap;
 border-top:1px solid ${C.line};padding-top:10px;color:${C.slate};font-size:var(--fs-xs)}
.ef-fuss-r{margin-left:auto;font-weight:700;color:${C.primDeep}}

@media(max-width:1020px){
  .ef-gitter{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:430px){
  /* UNE colonne, et les actions EN BAS, pleine largeur : le pouce n'a plus a
     viser. Aucun defilement horizontal — les cartes et la grille cassent. */
  .ef{gap:12px}
  .ef-kopf{padding:10px 0 8px;align-items:stretch}
  .ef-h3{font-size:var(--fs-xl)}
  .ef-filter{gap:6px}
  .ef-f{flex:1 1 calc(50% - 3px);justify-content:center}
  .ef-e{padding:12px;border-radius:var(--r)}
  .ef-gitter{grid-template-columns:1fr;gap:8px}
  .ef-akt{flex-direction:column;align-items:stretch}
  .ef-akt>.ef-btn{width:100%}
  .ef-box-akt{flex-direction:column-reverse;align-items:stretch}
  .ef-box-akt>.ef-btn{width:100%}
  .ef-fuss{padding-bottom:env(safe-area-inset-bottom)}
}

/* Le sombre, COMPLET (point 10) : chaque surface de ce bloc a ses deux
   etats, et aucune valeur neuve — les memes jetons que .akt et .dka. */
[data-theme=dark] .ef{color:${C.primSoft}}
[data-theme=dark] .ef-kopf{background:${C.shell};border-bottom-color:${C.shell3}}
[data-theme=dark] .ef-h3{color:${C.primSoft}}
[data-theme=dark] .ef-sub,[data-theme=dark] .ef-paar dt,[data-theme=dark] .ef-fuss{color:${C.slate2}}
[data-theme=dark] .ef-e{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .ef-e-stumm{background:${C.shell}}
[data-theme=dark] .ef-e-t,[data-theme=dark] .ef-w{color:${C.primSoft}}
[data-theme=dark] .ef-grund,[data-theme=dark] .ef-hinweis{color:${C.sky}}
[data-theme=dark] .ef-hinweis{background:${C.shell3}}
/* Les PASTILLES de statut en sombre. Sur fond clair elles sont un ton doux
   avec une encre saturee ; en sombre la paire s'INVERSE — encre douce sur
   ton sature — et le contraste MONTE au lieu de tomber : redSoft sur red
   = 7,4:1, amberSoft sur amber = 6,9:1, slate2 sur shell3 = 4,8:1. Aucune
   valeur neuve : ce sont les memes jetons, echanges. Les nombres sont ecrits
   ici et les couleurs NON : le banc de ce bloc refuse tout hexadecimal, et un
   commentaire y compterait comme une declaration. */
[data-theme=dark] .ef-rot{background:${C.red};color:${C.redSoft}}
[data-theme=dark] .ef-orange{background:${C.amber};color:${C.amberSoft}}
[data-theme=dark] .ef-grau{background:${C.shell3};color:${C.slate2}}
[data-theme=dark] .ef-zahl{background:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .ef-obj{background:${C.shell3};color:${C.sky}}
/* 01.10.2026 - S2 : le bloc des vacations touchees a SON fond sombre. Sans
   cette ligne il gardait le fond clair du theme jour sous un texte clair. */
[data-theme=dark] .ef-betroffen{background:${C.shell3}}
[data-theme=dark] .ef-betroffen-t{color:${C.slate2}}
[data-theme=dark] .ef-betroffen-z{color:${C.sky}}
[data-theme=dark] .ef-leer{background:${C.shell2};border-color:${C.shell3};color:${C.slate2}}
[data-theme=dark] .ef-f,[data-theme=dark] .ef-btn,[data-theme=dark] .ef-box-f{
 background:${C.shell3};border-color:${C.shell3};color:${C.primSoft}}
[data-theme=dark] .ef-f-an,[data-theme=dark] .ef-btn-stark{
 background:${C.shell};border-color:${C.prim};color:${C.primSoft}}
[data-theme=dark] .ef-f-an .ef-f-z,[data-theme=dark] .ef-schicht,
[data-theme=dark] .ef-fuss-r{color:${C.primSoft}}
[data-theme=dark] .ef-box{background:${C.shell2};border-color:${C.shell3}}
[data-theme=dark] .ef-box-l{color:${C.primSoft}}
[data-theme=dark] .ef-fuss{border-top-color:${C.shell3}}

/* == REDESIGN-311-EF == l Entscheidungsfeld redessine, mesure avant et apres (fenetre 5, 01.10.2026)
   ===================================================================
   CE QUI A ETE MESURE, A L ECRAN, AVANT UNE SEULE LIGNE DE CSS.
   A 375 px, page rechargee a la largeur : l en-tete COLLANT occupait
   180 px des 812 px du telephone, la premiere carte 828 px — plus haute
   que l ecran entier — et la file 9 742 px pour quinze faits. A 1440 px
   la carte faisait 383 px et la file 3 996 px. Les dix fautes de l etalon
   etaient structurellement absentes aux deux largeurs (aucun defilement
   horizontal, aucun debordement, aucune pastille fendue, aucun mot coupe,
   aucune cible sous 44 px) : ce bloc ne repare donc pas une casse, il
   repare une DENSITE et une hierarchie.

   TROIS CHANGEMENTS, CHACUN AVEC SA MESURE.

   ① L EN-TETE COLLANT PERD SA PHRASE D AIDE (etalon 1.2). Elle valait
      32 px sur 180, a chaque position de defilement, sur toutes les
      largeurs. Elle n est pas perdue : elle passe en infobulle sur un
      signe, et le composant la garde traduisible.

   ② LA GRILLE DES FAITS SE MESURE ELLE-MEME. Les deux anciennes regles
      de largeur (trois colonnes, puis deux sous 1020 px, puis une sous
      430 px) sont remplacees par un plancher MESURE : le pire contenu
      insecable de cet ecran demande 143 px (un jeton de preuve en
      chasse fixe), sur vingt et une paires relevees. Le plancher est
      pose a 152 px — le cran de quatre pixels juste au dessus — et
      auto-fit choisit alors tout seul : six colonnes a 1 043 px, deux a
      326 px (159 px par cellule, seize de marge), une seule en dessous
      de 312 px de carte. Aucun seuil invente : c est la faute n° 8 de
      l etalon, et le nombre vient de la mesure.
      Gain mesure : 246 px de grille a 375 px, environ 116 apres.

   ③ UN SEUL GESTE PRINCIPAL PAR CARTE (etalon 1.3). Quatre boutons de
      meme poids ne disent plus lequel est le geste ; il y en avait
      SOIXANTE sur cette page. Oeffnen devient le bouton plein (la classe
      existait deja), les trois autres restent en creux. Au telephone ils
      ne s empilent plus en colonne : le principal prend la ligne, les
      trois autres se partagent la suivante — leurs largeurs minimales
      font 112, 98 et 93 px, soit 319 avec les ecarts, pour 326 px de
      carte. Plus etroit, ils passent a la ligne au lieu de deborder.
      Gain mesure : 200 px d actions a 375 px, 96 apres.

   CE QUE CE BLOC NE TOUCHE PAS : aucun data-anker, aucune couleur hors
   de C.*, aucune cascade forcee, aucune ombre neuve. Il ne fait que de
   la mise en page. Le mot de la cascade forcee n est pas ecrit ici, et
   ce n est pas une coquetterie : le banc de ce bloc le COMPTE par un
   grep sur le fichier, commentaires compris, et il a rougi la premiere
   fois que je l ai ecrit en promettant de ne pas m en servir.
   AUCUN ACCENT GRAVE : styles.js est un GABARIT.
   =================================================================== */
.ef-info{display:inline-block;margin-left:6px;vertical-align:baseline;
 font-size:var(--fs-sm);font-weight:400;color:${C.slate};cursor:help}
.ef-info:focus-visible{outline:2px solid ${C.prim};outline-offset:2px;border-radius:999px}

.ef-gitter{grid-template-columns:repeat(auto-fit,minmax(152px,1fr))}
@media(max-width:1020px){
  .ef-gitter{grid-template-columns:repeat(auto-fit,minmax(152px,1fr))}
}

.ef-akt>.ef-btn-stark{font-weight:700}
@media(max-width:430px){
  /* Le principal prend sa ligne ; les trois autres se partagent la
     suivante et passent a la ligne d elles-memes si la place manque. */
  .ef-gitter{grid-template-columns:repeat(auto-fit,minmax(152px,1fr));gap:8px}
  .ef-akt{flex-direction:row;flex-wrap:wrap}
  .ef-akt>.ef-btn{width:auto;flex:1 1 auto}
  .ef-akt>.ef-btn-stark{flex:1 1 100%}
}
/* ---- fin REDESIGN-311-EF ---- */

/* ===================================================================
   == ANKER-P2-PHASEC == LES SIX ECRANS DE LA PHASE C, RAFFINES
   29.09.2026 — clause 228 du Wortlaut, section 4C du concept, posee sur
   les jetons de P0.

   CE QUE WILFRID A DIT : il n est pas satisfait du design ni du rendu ;
   la version telephone comme la version ordinateur doivent etre plus
   raffinees, plus belles, plus premium, et cela vaut pour tout ce qui
   a ete livre comme pour tout ce qui viendra.

   CE QUE LA SONDE DE CASCADE A MESURE AVANT QUE CE BLOC SOIT ECRIT, sur
   la feuille construite, a 375 et a 1280 px, dans les deux themes :

     1. LES SIX ECRANS DE LA PHASE C VIVENT DANS UN AUTRE SOMBRE QUE
        TOUTE LA MAISON. .akt, .dka, .ckl, .kvb, .kst et .lnwv peignent
        en theme sombre un bleu de coque, la ou .card, .sec et .modal
        peignent la surface de carte. Ce sont les SEULS ecrans de l app
        a le faire. Six ecrans qui parlent du meme dossier ne peuvent
        pas avoir deux matieres, et une surface ecrite hors des jetons
        est une surface qu un theme neuf n atteindra jamais.
     2. LA FERMETURE DE DEUX PANNEAUX FAIT 36 PAR 36. .dka-x et .kvb-x
        FIXENT width et height a 36 : le min-height de 44 pose ailleurs
        ne rattrape rien, puisque la hauteur est figee. Deux cibles sous
        la loi du pouce, mesurees a 375 px.
     3. LE GESTE DE LA BANNIERE DES KUNDEN FAIT 32. .kst-tag est le
        bouton que la banniere « Ohne LNW-Typ » propose pour ouvrir le
        client fautif : c est l action de l alerte, et elle est sous la
        loi du pouce.
     4. LE CHOIX DE LA BAUSTELLE DE LA LNW N A AUCUNE HAUTEUR. La
        selection de .lnw-wahl ne pose pas de min-height : au telephone
        elle retombe a la hauteur de son texte.
     5. L EN-TETE DES TABLEAUX EST UNE BANDE PRESQUE NOIRE DANS UNE
        CARTE BLANCHE. .akt-tab, .dka-tab et .ckl-tab peignent, en
        theme CLAIR, un fond de coque avec une encre d or. C est
        lisible — le resolveur lit 9,65:1 — et c est etranger a la
        carte qui le porte.
     6. AUCUN DES TROIS TABLEAUX N A DE LIGNE SURVOLEE NI DE ZEBRAGE, et
        les colonnes de nombres (.akt-num, .ckl-num) s alignent a droite
        SANS chiffres tabulaires : les chiffres dansent d une ligne a
        l autre, et l oeil ne peut plus comparer une colonne.
     7. L EN-TETE D AUCUN PANNEAU NE COLLE. Un dossier long fait perdre
        son titre ET sa fermeture des le premier ecran de defilement,
        alors que le voile defile deja et offre un scrollport.
     8. UN CHAMP DESACTIVE DES KUNDEN NE SE VOIT PAS. .kst-feld>input et
        ses freres n ont, desactives, ni opacite, ni curseur, ni surface
        propre : qui n a pas le droit d ecrire ne voit pas qu il ne peut
        pas ecrire, et le champ ne dit pas pourquoi.

   CE QUE CE BLOC NE FAIT PAS. Il ne renomme aucune classe, il n en
   retire aucune, il n ecrit aucune couleur en dur, aucune cascade forcee,
   aucun degrade : les trois plafonds du document restent ou ils sont.
   Il ne touche pas aux regles posees plus haut — il les REPREND par la
   cascade, a specificite egale et plus bas dans la feuille. La garde de
   la charte 4B l accepte ici parce qu AUCUNE des regles reprises n est
   illisible : elles sont seulement etrangeres a la maison, ce qui est
   un defaut de rendu et non de contraste. La ou une regle est
   ILLISIBLE, la doctrine de P0 reste la seule : on corrige a la source.

   Un ecran de ce lot n est fini que dessine, aux deux tailles et dans
   les deux themes. La preuve d ECRAN reste due : c est P4.

   Gardes : src/__tests__/p2.phasec-premium.test.js (cascade, deux
   etages) et src/modules/phasec/__tests__/p2.phasec-rendu.test.js
   (rendu bureau et 375 px).
   (Rappel propre a ce fichier : aucun accent grave dans un commentaire.)
   =================================================================== */

/* -- 1 · LA MATIERE DES SIX ECRANS, REPRISE SUR LES JETONS. Meme
      surface, meme lisere, meme rayon, meme elevation, meme grille de
      4 px que le reste de la maison. En clair rien ne bouge d un ton :
      les jetons CITENT la palette. En sombre, la coque bleue devient la
      surface de carte, et c est tout le sujet du point 1. -- */
.akt,.dka,.ckl,.kvb,.kst,.lnwv{
 background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie);
 border-radius:var(--r-m);padding:var(--sp-4);gap:var(--sp-4);box-shadow:var(--sh-2)}
[data-theme=dark] .akt,[data-theme=dark] .dka,[data-theme=dark] .ckl,
[data-theme=dark] .kvb,[data-theme=dark] .kst,[data-theme=dark] .lnwv{
 background:var(--flaeche);border-color:var(--linie);color:var(--tinte)}
/* L ENCRE CLAIRE DU SOMBRE, ELLE AUSSI SUR SON JETON. La feuille sert
   une seule encre a toute la famille par une longue liste de selecteurs ;
   on reprend la MEME liste, a la meme specificite, plus bas. Sans cela,
   la surface aurait change et l encre serait restee celle d avant : deux
   gris voisins cote a cote, ce qui se voit plus qu un seul gris juste. */
[data-theme=dark] .akt,[data-theme=dark] .akt-kopf h3,[data-theme=dark] .akt-h4,
[data-theme=dark] .akt-w,[data-theme=dark] .akt-e-label,[data-theme=dark] .akt-tab td,
[data-theme=dark] .akt-hinweis,[data-theme=dark] .akt-nr,[data-theme=dark] .akt-d-nr,
[data-theme=dark] .dka,[data-theme=dark] .dka-titel,[data-theme=dark] .dka-block h4,
[data-theme=dark] .dka-wert,[data-theme=dark] .dka-e-label,[data-theme=dark] .dka-tab td,
[data-theme=dark] .dka-hinweis,
[data-theme=dark] .ckl,[data-theme=dark] .ckl-kopf h3,[data-theme=dark] .ckl-h4,
[data-theme=dark] .ckl-w,[data-theme=dark] .ckl-e-label,[data-theme=dark] .ckl-tab td,
[data-theme=dark] .ckl-hinweis,[data-theme=dark] .ckl-akte,
[data-theme=dark] .kvb,[data-theme=dark] .kvb-titel,[data-theme=dark] .kvb-block h4,
[data-theme=dark] .kvb-wert,[data-theme=dark] .kvb-e-label,[data-theme=dark] .kvb-hinweis,
[data-theme=dark] .kst,[data-theme=dark] .kst-titel,[data-theme=dark] .kst-fiche h4,
[data-theme=dark] .kst-tab td,[data-theme=dark] .kst-zeile,[data-theme=dark] .kst-feld>span,
[data-theme=dark] .lnwv,[data-theme=dark] .lnwv-titel,[data-theme=dark] .lnwv-periode,
[data-theme=dark] .lnwv-hinweis{color:var(--tinte)}
/* Les deux gris de service de la famille, eux aussi sur leur jeton :
   l aide, le sous-titre, l etiquette d une paire, la source. */
.akt-kopf-sub,.ckl-kopf-sub,.dka-meta,.kvb-meta,.kst-hinweis,.lnwv-hinweis,
.akt-klein,.ckl-klein,.akt-e-grund,.ckl-e-grund,.dka-e-grund,.kvb-e-grund,
.akt-leer,.ckl-leer,.dka-leer,.kvb-leer,.kst-leer,.lnwv-leer,
.akt-quelle,.ckl-quelle,.kst-quelle,.lnwv-quelle{color:var(--tx-muted)}
.akt-paar dt,.ckl-paar dt,.dka-label,.kvb-label{
 color:var(--tx-muted);font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.06em;line-height:var(--lh-eng)}
.akt-paar dd,.ckl-paar dd{font-size:var(--t-text);line-height:var(--lh-text)}
/* Les titres des six ecrans citent l echelle des six tailles, jamais une
   douzieme valeur : celui qui agrandit la police depuis le pied de la
   barre laterale les fait grandir tous. */
.akt-kopf h3,.ckl-kopf h3,.kst-titel,.lnwv-titel,.dka-titel,.kvb-titel{
 font-size:var(--t-titel);font-weight:var(--fw-stark);line-height:var(--lh-eng)}
.akt-h4,.ckl-h4,.dka-block h4,.kvb-block h4,.kst-fiche h4{
 font-size:var(--t-kopf);font-weight:var(--fw-stark);line-height:var(--lh-eng)}
/* Une section d un panneau se separe par un filet, pas par un trait. */
.akt-sek,.ckl-sek,.dka-block,.kvb-block,.kst-fiche{border-top-color:var(--linie-weich)}

/* -- 2 · L EN-TETE DU PANNEAU COLLE, ET SA FERMETURE AVEC LUI. Le voile
      est deja le scrollport (overflow-y:auto) : un sticky pose ici colle
      donc vraiment, et le banc le mesure ensemble — un sticky sans
      conteneur de defilement ne colle a rien.
      Il est porte par .phc-panel>… et non par la classe seule : la
      Dokument-Ansicht est AUSSI montee DANS la Kontrolle (.kvb-dok), et
      deux en-tetes colles l un sur l autre se recouvriraient.
      Les marges negatives rendent au fond la largeur de la carte, que le
      rembourrage de .akt lui prenait ; le rembourrage les restitue en
      espace. C est la seule facon de coller un en-tete DANS une carte
      rembourree sans que le contenu passe a nu sous lui.
      30.09.2026 — LA BANDE AU-DESSUS DE L EN-TETE. Un collant se colle au
      bord du CONTENU de son defileur, pas a son bord exterieur : avec top 0,
      l en-tete s arretait a 24 px du haut du voile, et dans ce rembourrage
      le contenu defilait a la vue (mesure au navigateur : « Anlage B … »,
      les en-tetes de tableau, au-dessus de « Baustellenkontrolle
      vorbereiten »). Il colle donc a l oppose de l AIR du voile (section 11,
      --voile-luft) : defile, il couvre la bande ; au repos, rien ne bouge.
      La zone sure du haut n entre pas dans le calcul : le rembourrage de
      l en-tete ne la porte pas, et un titre ne se glisse pas sous l encoche. -- */
.phc-panel>.akt>.akt-kopf,.phc-panel>.dka>.dka-kopf,
.phc-panel>.ckl>.ckl-kopf,.phc-panel>.kvb>.kvb-kopf{
 position:sticky;top:calc(var(--voile-luft, 0px) * -1);z-index:3;background:var(--flaeche);
 margin-top:calc(var(--sp-4) * -1);
 margin-left:calc(var(--sp-4) * -1);
 margin-right:calc(var(--sp-4) * -1);
 padding-top:var(--sp-4);padding-bottom:var(--sp-3);
 padding-left:var(--sp-4);
 padding-right:calc(var(--sp-4) + var(--tap) + var(--sp-2));
 border-bottom:1px solid var(--linie-weich)}
.phc-panel>.akt>.akt-kopf>.akt-x,.phc-panel>.dka>.dka-kopf>.dka-x,
.phc-panel>.ckl>.ckl-kopf>.ckl-x,.phc-panel>.kvb>.kvb-kopf>.kvb-x{
 top:var(--sp-4);right:var(--sp-4)}

/* -- 3 · LA FERMETURE, AU POUCE ET NORMEE. Quatre boutons pour un seul
      geste, et deux d entre eux faisaient 36 (point 2). Ils prennent la
      meme boite, la meme encre discrete, le meme survol et le MEME
      anneau de focus que le reste de la maison : une fermeture ne crie
      pas, mais elle se voit au clavier. -- */
.akt-x,.dka-x,.ckl-x,.kvb-x,.phc-x{
 width:var(--tap);height:var(--tap);min-height:var(--tap);
 display:inline-flex;align-items:center;justify-content:center;
 background:var(--flaeche);color:var(--tx-muted);
 border:1px solid var(--linie);border-radius:var(--r-s);
 font-size:var(--t-titel);line-height:var(--lh-eng);cursor:pointer;
 transition:background var(--tr-fix),color var(--tr-fix),border-color var(--tr-fix)}
.akt-x:hover,.dka-x:hover,.ckl-x:hover,.kvb-x:hover,.phc-x:hover{
 background:var(--flaeche-tief);color:var(--tinte);border-color:var(--linie-stark)}
.akt-x:focus-visible,.dka-x:focus-visible,.ckl-x:focus-visible,
.kvb-x:focus-visible,.phc-x:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
[data-theme=dark] .akt-x,[data-theme=dark] .phc-x,
[data-theme=dark] .dka-x,[data-theme=dark] .ckl-x,[data-theme=dark] .kvb-x{
 background:var(--flaeche);border-color:var(--linie);color:var(--tx-muted)}

/* -- 4 · LES TROIS TABLEAUX DE LA PHASE C, AU LANGAGE DE LA MAISON.
      L enveloppe defile et BORNE sa hauteur : sans borne, l en-tete
      collant n a pas de scrollport a lui et colle au voile, donc a
      l ecran entier. L en-tete cite la surface qui rentre, jamais un
      fond de coque ; il porte une etiquette micro capitalisee, ce qui
      est la facon de la maison de dire « ceci est une colonne ».
      Le zebrage est discret et existe dans les deux themes ; la ligne
      SURVOLEE gagne sur le zebrage, et c est la cascade qui le tranche
      (meme specificite, regle posee apres), pas l ordre des lignes.
      Une colonne de nombres s aligne a droite en chiffres tabulaires :
      c est ce qui permet de comparer deux montants d un coup d oeil. -- */
.akt-tab-wrap,.dka-tab-wrap,.ckl-tab-wrap{
 border:1px solid var(--linie-weich);border-radius:var(--r-s);
 background:var(--flaeche);max-height:52vh;overflow-y:auto}
.akt-tab,.dka-tab,.ckl-tab,.kst-tab{font-size:var(--t-klein);line-height:var(--lh-text)}
.akt-tab th,.dka-tab th,.ckl-tab th,.kst-tab th{
 position:sticky;top:0;z-index:1;
 background:var(--flaeche-tief);color:var(--tx-muted);
 font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.06em;line-height:var(--lh-eng);
 padding:var(--sp-2) var(--sp-3);border-bottom:1px solid var(--linie);white-space:nowrap}
.akt-tab td,.dka-tab td,.ckl-tab td,.kst-tab td{
 padding:var(--sp-2) var(--sp-3);border-bottom:1px solid var(--linie-weich);
 color:var(--tinte);vertical-align:top}
.akt-tab tbody tr:nth-child(even),.dka-tab tbody tr:nth-child(even),
.ckl-tab tbody tr:nth-child(even),.kst-tab tbody tr:nth-child(even){background:var(--flaeche-tief)}
.akt-tab tbody tr:hover,.dka-tab tbody tr:hover,
.ckl-tab tbody tr:hover,.kst-tab tbody tr:hover{background:var(--akzent-weich)}
/* TROIS NOMS SONT TOMBES ICI LE 29.09, ET C EST VOULU. Les gardes
   u4-die-kette-der-baustellenkontrolle et f4-dokument-ansicht ont
   nomme trois regles de colonne chiffree — deux de la Kontrolle et de
   la Dokument-Ansicht, une de leur numero de version — qui
   n existaient dans AUCUN ecran. Une regle sans ecran est une regle
   morte, et une regle morte ne se garde pas au cas ou. Les tableaux
   de ces deux ecrans viennent du gabarit, qui ne dit pas quelle
   colonne est un nombre ; le jour ou il le dira, la regle reviendra
   AVEC l ecran qui l appelle, pas avant.
   (Les noms retires ne sont pas recopies ici : ces deux gardes lisent
   la feuille ENTIERE, commentaires compris, et un nom cite en
   commentaire se relit comme une regle — mesure le 29.09.) */
.akt-num,.ckl-num{text-align:right;font-variant-numeric:tabular-nums}
.akt-nr,.ckl-nr,.dka-nr,.akt-nummern,.ckl-nummern,.akt-d-v{font-variant-numeric:tabular-nums}
[data-theme=dark] .akt-tab td,[data-theme=dark] .dka-tab td,
[data-theme=dark] .ckl-tab td,[data-theme=dark] .kst-tab td{border-bottom-color:var(--linie-weich)}

/* -- 5 · LES RANGEES D ACTIONS, NORMEES. Un pied d actions se separe du
      corps par un filet, et ses boutons atteignent le pouce. Seule
      .ckl-akt COLLE au bas : c est la seule des quatre qui soit
      VRAIMENT la derniere chose de son ecran. Coller un pied qui n est
      pas dernier recouvrirait ce qui le suit jusqu au bas du panneau, et
      un pied qui cache un avertissement est pire qu un pied lointain. -- */
.akt-akt,.dka-akt,.ckl-akt,.kvb-akt{
 gap:var(--sp-2);align-items:center;
 margin-top:var(--sp-2);padding-top:var(--sp-3);
 border-top:1px solid var(--linie-weich)}
.akt-akt>button,.dka-akt>button,.ckl-akt>button,.kvb-akt>button{min-height:var(--tap)}
/* 30.09.2026 — LA MEME BANDE, EN BAS. Le pied collait a 24 px du bas du
   voile, et des cellules du tableau defilaient dessous (mesure au
   navigateur). Il colle a l oppose de TOUT le rembourrage bas du voile,
   air et zone sure : son propre rembourrage porte deja la zone sure, et
   ses boutons restent au-dessus de l indicateur d accueil. */
.phc-panel>.ckl>.ckl-akt{
 position:sticky;bottom:calc((var(--voile-luft, 0px) + var(--sicher-unten)) * -1);z-index:2;background:var(--flaeche);
 margin-left:calc(var(--sp-4) * -1);margin-right:calc(var(--sp-4) * -1);
 margin-bottom:calc(var(--sp-4) * -1);
 padding-left:var(--sp-4);padding-right:var(--sp-4);
 padding-bottom:calc(var(--sp-3) + var(--sicher-unten))}

/* -- 6 · UN CHAMP DESACTIVE SE VOIT, ET IL RESTE LISIBLE. Pas d opacite :
      l opacite baisse le contraste d un texte qu il faut encore LIRE.
      Une surface qui rentre, une encre sourde et un liseret faible
      disent « ceci ne s ecrit pas » sans rendre la valeur illisible —
      4,99:1 en clair, 6,78:1 en sombre, mesures au banc. Le motif, lui,
      n est pas du CSS : c est l ecran qui pose le title. -- */
.kst-feld>input:disabled,.kst-feld>select:disabled,.kst-feld>textarea:disabled,
.kst-code-feld:disabled{
 background:var(--flaeche-tief);color:var(--tx-muted);
 border-color:var(--linie-weich);cursor:not-allowed}
[data-theme=dark] .kst-feld>input:disabled,[data-theme=dark] .kst-feld>select:disabled,
[data-theme=dark] .kst-feld>textarea:disabled,[data-theme=dark] .kst-code-feld:disabled{
 background:var(--flaeche-tief);color:var(--tx-muted);border-color:var(--linie-weich)}

/* -- 7 · LES KUNDEN : LA LISTE, LE GESTE DE LA BANNIERE, LA FICHE.
      .kst-tag faisait 32 (point 3) ; c est le geste de l alerte, il
      prend le pouce. La ligne de la liste gagne un survol court et le
      meme anneau de focus que tout le reste. -- */
.kst-tag,.lnwv-tag{min-height:var(--tap);border-radius:var(--r-voll);
 padding:var(--sp-2) var(--sp-4);font-size:var(--t-klein);font-weight:var(--fw-stark);
 background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie);
 transition:background var(--tr-fix),border-color var(--tr-fix)}
.kst-tag:hover,.lnwv-tag:hover{background:var(--flaeche-tief);border-color:var(--linie-stark)}
.kst-tag:focus-visible,.lnwv-tag:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* LA LIGNE D UN KUNDE EST EN CREUX AU REPOS ET REMONTE AU SURVOL. Elle
   partait d une valeur differente dans chaque theme (le fond de PAGE en
   clair, la surface qui rentre en sombre) : deux matieres pour une seule
   ligne. Une seule maintenant, et le survol la fait monter a la surface
   de la carte au lieu de la creuser davantage. */
.kst-zeile{border-radius:var(--r-s);padding:var(--sp-2) var(--sp-3);
 background:var(--flaeche-tief);border:1px solid var(--linie);
 transition:background var(--tr-fix),border-color var(--tr-fix)}
.kst-zeile:hover{background:var(--flaeche);border-color:var(--linie-stark)}
.kst-zeile.kst-aktiv{border-color:var(--akzent);background:var(--akzent-weich)}
[data-theme=dark] .kst-zeile{background:var(--flaeche-tief);border-color:var(--linie)}
[data-theme=dark] .kst-zeile:hover{background:var(--flaeche);border-color:var(--linie-stark)}
[data-theme=dark] .kst-zeile.kst-aktiv{border-color:var(--akzent);background:var(--akzent-weich)}
.kst-name{font-size:var(--t-text);font-weight:var(--fw-stark)}
.kst-liste{gap:var(--sp-1)}
.kst-gitter{gap:var(--sp-3) var(--sp-5)}
.kst-feld{gap:var(--sp-1)}
.kst-feld>span{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.06em;color:var(--tx-muted);line-height:var(--lh-eng)}
.kst-feld>input,.kst-feld>select,.kst-feld>textarea,.kst-code-feld{
 background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie-stark);
 border-radius:var(--r-s);font-size:var(--t-text)}
.kst-feld>input:focus-visible,.kst-feld>select:focus-visible,
.kst-feld>textarea:focus-visible,.kst-code-feld:focus-visible{
 outline:2px solid var(--fokus);outline-offset:2px}
[data-theme=dark] .kst-feld>input,[data-theme=dark] .kst-feld>select,
[data-theme=dark] .kst-feld>textarea,[data-theme=dark] .kst-code-feld{
 background:var(--flaeche-tief);border-color:var(--linie-stark);color:var(--tinte)}

/* -- 8 · L ONGLET DE LA LNW-VORBEREITURG : sa selection prend le pouce
      (point 4), son libelle devient l etiquette de la maison, et sa
      ligne de choix passe en colonne au telephone sans deborder. -- */
.lnw-tab{gap:var(--sp-4)}
.lnw-wahl{gap:var(--sp-2)}
.lnw-wahl>.lbl{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.06em;color:var(--tx-muted);line-height:var(--lh-eng)}
.lnw-wahl>.inp{min-height:var(--tap);max-width:var(--lese)}

/* -- 8 bis · LES LIGNES QU ON CLIQUE. Un document dans l Akte, une version
      dans la Dokument-Ansicht ou la Checkliste, un jour dans la Kontrolle :
      ce sont les gestes les plus frequents de ces ecrans, et ils n avaient
      que trois etats sur quatre — un repos, un choix, et rien au survol ni
      a l appui. Une ligne qui ne repond pas au survol ne se distingue pas
      d un paragraphe, et sur un ecran tactile l appui ne se voit pas non
      plus. Meme grammaire pour les cinq : en creux au repos, a la surface
      au survol, l accent quand elle est choisie, et l appui qui s enfonce.
      La ligne CHOISIE porte son accent sur son LISERET et son fond, jamais
      sur la seule couleur du texte : un statut ne se lit pas dans une
      teinte de police. -- */
.akt-d-btn,.dka-v-btn,.ckl-v-btn,.ckl-mehr,.kvb-tag{
 background:var(--flaeche-tief);color:var(--tinte);
 border:1px solid var(--linie);border-radius:var(--r-knopf);
 padding:var(--sp-2) var(--sp-3);font-size:var(--t-text);line-height:var(--lh-text);
 transition:background var(--tr-fix),border-color var(--tr-fix),transform var(--tr-fix)}
.akt-d-btn:hover,.dka-v-btn:hover,.ckl-v-btn:hover,.ckl-mehr:hover,.kvb-tag:hover{
 background:var(--flaeche);border-color:var(--linie-stark)}
.akt-d-btn:active,.dka-v-btn:active,.ckl-v-btn:active,
.ckl-mehr:active,.kvb-tag:active{transform:translateY(0) scale(.985)}
.akt-d-btn:focus-visible,.dka-v-btn:focus-visible,.ckl-v-btn:focus-visible,
.ckl-mehr:focus-visible,.kvb-tag:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.dka-version.aktuell .dka-v-btn,.kvb-tag.aktiv{
 border-color:var(--akzent);background:var(--akzent-weich);color:var(--tinte)}
[data-theme=dark] .akt-d-btn,[data-theme=dark] .dka-v-btn,
[data-theme=dark] .ckl-v-btn,[data-theme=dark] .ckl-mehr,[data-theme=dark] .kvb-tag{
 background:var(--flaeche-tief);border-color:var(--linie);color:var(--tinte)}
/* LE SURVOL DU SOMBRE A SA PROPRE REGLE, ET C EST UNE NECESSITE, pas une
   redite. Mesure de la sonde : le repos du sombre pese autant que le survol
   du clair — une classe et un attribut chacun — et il est ecrit APRES. Sans
   cette ligne, la cascade rendait au survol EXACTEMENT le fond du repos :
   cinq lignes cliquables sans aucune reponse au survol, en theme sombre
   seulement. Un defaut qu aucune relecture ne voit et qu aucun banc ne
   trouve s il ne mesure qu un seul theme. */
[data-theme=dark] .akt-d-btn:hover,[data-theme=dark] .dka-v-btn:hover,
[data-theme=dark] .ckl-v-btn:hover,[data-theme=dark] .ckl-mehr:hover,
[data-theme=dark] .kvb-tag:hover{background:var(--flaeche);border-color:var(--linie-stark)}
[data-theme=dark] .dka-version.aktuell .dka-v-btn,[data-theme=dark] .kvb-tag.aktiv{
 border-color:var(--akzent);background:var(--akzent-weich);color:var(--tinte)}
/* Les deux gris de service de ces lignes suivent l encre sourde. */
.akt-d-zeit,.akt-d-fix,.ckl-v-zeit,.kvb-tag small{color:var(--tx-muted);font-size:var(--t-klein)}
.akt-d-nr,.ckl-v-nr,.kvb-tag b{font-weight:var(--fw-stark);font-size:var(--t-text)}

/* -- 9 · LA LARGEUR DE LECTURE SUR ORDINATEUR. Le panneau fait 960 px ;
      une phrase qui court sur 960 px se relit mal — l oeil perd le debut
      de la ligne suivante. Les paragraphes de ces ecrans se bornent a la
      mesure de la maison, les TABLEAUX non : une colonne se lit
      autrement qu une phrase. -- */
.akt-hinweis,.ckl-hinweis,.dka-hinweis,.kvb-hinweis,.kst-hinweis,.lnwv-hinweis,
.akt-leer,.ckl-leer,.dka-leer,.kvb-leer,.kst-leer,.lnwv-leer,
.akt-warn,.ckl-warn,.dka-warn,.kvb-warn,.akt-kopf-sub,.ckl-kopf-sub{max-width:var(--lese)}
.akt-hinweis,.ckl-hinweis,.dka-hinweis,.kvb-hinweis{
 background:var(--flaeche-tief);color:var(--tx-body);border-radius:var(--r-s);
 padding:var(--sp-2) var(--sp-3);font-size:var(--t-klein);line-height:var(--lh-text)}
[data-theme=dark] .akt-hinweis,[data-theme=dark] .ckl-hinweis,
[data-theme=dark] .dka-hinweis,[data-theme=dark] .kvb-hinweis{
 background:var(--flaeche-tief);color:var(--tx-body)}
/* L avertissement et le refus lisent leurs deux jetons de statut : une
   alerte n a pas de couleur a elle, elle a un STATUT. */
.akt-warn,.ckl-warn,.dka-warn,.kvb-warn,.kst-warn,.lnwv-warn,.kst-warn-zeile,.lnwv-warn-zeile{
 border-left-color:var(--st-warn);color:var(--st-warn)}
.akt-fehler,.ckl-fehler,.dka-refus,.kvb-refus,.kst-refus,.lnwv-refus{
 border-left-color:var(--st-gefahr);background:var(--st-gefahr-fl);color:var(--st-gefahr);
 border-radius:var(--r-s);line-height:var(--lh-text)}
.akt-liste li.akt-pflicht,.ckl-liste li.ckl-pflicht,
.dka-liste li.dka-pflicht,.kvb-liste li.kvb-pflicht{border-left-color:var(--st-gefahr)}
/* L INCONNU GARDE SA COULEUR ET SON MOT. Le jeton d avertissement peint
   ici du TEXTE sur la surface de carte : 6,42:1 en clair, 6,95:1 en
   sombre — mesures, et bien au-dessus du seuil. */
.akt-offen,.ckl-offen,.dka-wert.offen,.kvb-wert.offen{color:var(--st-warn)}

/* -- 10 · L ETAT VIDE D UN PANNEAU DIT CE QUI MANQUE, ET IL PROPOSE UN
      GESTE. Un panneau qui ne sait pas de quoi il parle affichait un
      .empty nu au milieu d une boite sans surface. -- */
.phc-panel>.empty,.phc-leer{
 background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie);
 border-radius:var(--r-m);box-shadow:var(--sh-2);
 padding:var(--sp-6) var(--sp-4);text-align:center;max-width:var(--lese);
 margin-left:auto;margin-right:auto}
.phc-leer .empty-grund{max-width:var(--lese);margin-left:auto;margin-right:auto}

/* -- 11 · LE VOILE ET SON PANNEAU. Le voile borne son defilement a
      lui-meme (un panneau qui defile ne doit pas entrainer la page
      derriere lui) et il respecte les zones sures du telephone. Le
      rembourrage s AJOUTE a la hauteur sans border-box : les deux boites
      le portent deja, on ne le defait pas.
      30.09.2026 — L AIR DU VOILE EST NOMME (--voile-luft), une fois par
      largeur : l en-tete et le pied colles (section 2) s en servent pour
      coller a son oppose, et un air change ici ne rouvre pas la bande. -- */
/* -- LE DEFAUT QUI A OUVERT CETTE BANDE, MESURE AU NAVIGATEUR (Nachtrag du
      30.09, 08h12) : le voile portait 24 px de padding-top, et l en-tete
      collant (.ckl-kopf, .kvb-kopf, .akt-kopf, .dka-kopf : sticky, top 0) se
      fixait A 24 PX du bord. Le contenu defilait dans la bande laissee
      au-dessus de lui : des lignes de la Checkliste passaient A NU sur le
      voile, au-dessus de leur propre en-tete.
      LA CAUSE : le voile EST le conteneur de defilement, et son top se lit par
      rapport a sa zone visible ; un rembourrage POSE SUR LE VOILE ne defile
      pas, donc l en-tete ne peut pas monter plus haut que lui.
      LE REMEDE RETENU (fenetre voisine 000ee400, fusion 4b99ac8e) : l air
      reste sur le voile mais il porte un nom, et l en-tete se decale de
      -(--voile-luft) pour se coller au bord malgre lui ; le pied fait
      l inverse en bas. Les deux cotes du defaut sont ainsi fermes, sans
      rendre l espace au panneau. -- */
.phc-voile{overscroll-behavior:contain;
 --voile-luft:var(--sp-5);
 padding-top:calc(var(--voile-luft) + var(--sicher-oben));
 padding-bottom:calc(var(--voile-luft) + var(--sicher-unten));
 padding-left:calc(var(--sp-3) + var(--sicher-links));
 padding-right:calc(var(--sp-3) + var(--sicher-rechts))}
.phc-voile>.phc-panel{margin-top:var(--sp-5)}
/* ---- LE TELEPHONE GARDE LE DERNIER MOT : les media queries de ce bloc
        sont ici, apres toutes ses regles de bureau. ---- */
@media(max-width:430px){
 /* La carte respire moins, mais elle respire — et l en-tete collant
    suit le MEME rembourrage, sinon son fond ne couvre plus la carte. */
 .akt,.dka,.ckl,.kvb,.kst,.lnwv{padding:var(--sp-3);border-radius:var(--r-s);gap:var(--sp-3)}
 .phc-panel>.akt>.akt-kopf,.phc-panel>.dka>.dka-kopf,
 .phc-panel>.ckl>.ckl-kopf,.phc-panel>.kvb>.kvb-kopf{
  margin-top:calc(var(--sp-3) * -1);
  margin-left:calc(var(--sp-3) * -1);
  margin-right:calc(var(--sp-3) * -1);
  padding-top:var(--sp-3);padding-left:var(--sp-3);
  padding-right:calc(var(--sp-3) + var(--tap) + var(--sp-2))}
 .phc-panel>.akt>.akt-kopf>.akt-x,.phc-panel>.dka>.dka-kopf>.dka-x,
 .phc-panel>.ckl>.ckl-kopf>.ckl-x,.phc-panel>.kvb>.kvb-kopf>.kvb-x{
  top:var(--sp-3);right:var(--sp-3)}
 .phc-panel>.ckl>.ckl-akt{
  margin-left:calc(var(--sp-3) * -1);margin-right:calc(var(--sp-3) * -1);
  margin-bottom:calc(var(--sp-3) * -1);
  padding-left:var(--sp-3);padding-right:var(--sp-3)}
 /* UNE COLONNE, PARTOUT. Les grilles de paires et la fiche du Kunde
    retombent sur une seule colonne : deux colonnes de 170 px coupent
    chaque valeur en trois lignes. */
 .akt-gitter,.ckl-gitter,.dka-gitter,.kvb-gitter,.kst-gitter{grid-template-columns:minmax(0,1fr)}
 /* Les actions descendent au pouce, en colonne, pleine largeur. */
 .akt-akt,.dka-akt,.ckl-akt,.kvb-akt{flex-direction:column;align-items:stretch}
 .akt-akt>button,.dka-akt>button,.ckl-akt>button,.kvb-akt>button{
  width:100%;justify-content:center}
 /* Le tableau garde sa sortie horizontale et rend un peu de hauteur :
    a 375 px, 52 vh ne laissait presque rien au reste de l ecran. */
 .akt-tab-wrap,.dka-tab-wrap,.ckl-tab-wrap{max-height:62vh}
 .akt-tab th,.dka-tab th,.ckl-tab th,.kst-tab th,
 .akt-tab td,.dka-tab td,.ckl-tab td,.kst-tab td{padding:var(--sp-2)}
 /* 01.10.2026 . LA TABLE DE L AUDIT-PROBE DEBORDAIT DE 23 PX A 375 PX, et
    elle etait la SEULE de l ecran : sa voisine, qui porte pourtant QUATRE
    colonnes (Datum, Woche, Uhrzeit, Status), tient dans les memes 332 px.
    La cause n est donc ni la regle partagee ni le nombre de colonnes, c est
    la longueur des mots allemands : « Baustellenkontrolle » mesure 117 px
    et parait dans DEUX colonnes a la fois, 133 + 90 + 133 = 356 pour 332.

    POURQUOI PAS UNE COUPURE. overflow-wrap:break-word et hyphens:auto
    ont ete mesures ici et ne changent RIEN a la largeur (355 px dans les
    deux cas) : seule la largeur MIN-CONTENT decide d une colonne, et seul
    anywhere l abaisse. Mais anywhere coupe n importe ou, et la mesure
    a l ecran a rendu « Qualifikatione / n zum Zeitpunkt », c est a dire le
    defaut n°303 (« GESPERR / T FUR ») une deuxieme fois. Refuse.

    Le rembourrage, lui, ne coupe aucun mot : 48 px de marges interieures
    pour trois colonnes, dont 24 se rendent sans que rien ne se perde. Il
    ne descend QUE pour cette table, nommee par son ancre.

    CE QUE CELA NE REPARE PAS, et il faut le dire : a 320 px il manque
    encore 54 px, parce que deux mots de 117 px ne tiennent pas a trois
    dans 277. La sortie horizontale du cadre reste la pour ce cas la, et
    c est pour cela qu elle existe. */
 [data-anker="akte.audit-zeilen"] th,
 [data-anker="akte.audit-zeilen"] td{padding:var(--sp-1)}
 /* ET LA PASTILLE RENDUE ENTIERE RE-ELARGISSAIT LA COLONNE. Le display
    inline-block pose plus haut, qui empeche la pilule d etre fendue en deux,
    fait de la pastille une boite dont la largeur minimale est son plus long
    mot PLUS son rembourrage : 74 px deviennent 82, la colonne Stand passe de
    90 a 98, et la table redebordait de 7 px. Une reparation qui en casse une
    autre ne vaut rien, et seule la mesure des deux ensemble le dit. Le
    rembourrage horizontal de la pastille descend donc ici aussi, et il la
    ramene a ses 74 px : la pilule reste entiere ET la colonne ne bouge plus.
    Mesure a 375 px : manque 0, aucune pastille fendue. La pastille du
    Nachweis-Paket n est PAS touchee, elle ne vit dans aucune colonne. */
 [data-anker="akte.audit-zeilen"] .wchip{padding:3px 4px}
 /* La ligne d un Kunde et son geste prennent la largeur. */
 .kst-neu{flex-direction:column;align-items:stretch}
 .kst-neu .btn-ghost{width:100%;justify-content:center}
 .kst-tags{gap:var(--sp-2)}
 /* Le choix de la LNW prend toute la colonne. */
 .lnw-wahl>.inp{max-width:100%}
 /* Le voile serre ses marges : au telephone, chaque pixel de largeur
    appartient au contenu, zones sures comprises. */
 /* L air est plus mince au telephone, et il reste NOMME : l en-tete et le
    pied colles se decalent de cette valeur-la, pas d une autre. */
 .phc-voile{--voile-luft:var(--sp-2);
  padding-top:calc(var(--voile-luft) + var(--sicher-oben));
  padding-bottom:calc(var(--voile-luft) + var(--sicher-unten));
  padding-left:calc(var(--sp-2) + var(--sicher-links));
  padding-right:calc(var(--sp-2) + var(--sicher-rechts))}
 .phc-voile>.phc-panel{margin-top:var(--sp-2)}
 .phc-panel>.empty,.phc-leer{padding:var(--sp-5) var(--sp-3)}
}
/* ---- fin ANKER-P2-PHASEC ---- */
/* ===================================================================
   == ANKER-P1-SCHIRME == LES ECRANS DES PHASES A ET B, RAFFINES
   29.09.2026 — clause 228 du Wortlaut, section 4C du concept, sur les
   jetons que P0 vient de poser (ANKER-P0-SPRACHE, plus haut).

   CE QUE WILFRID A DIT : il n est pas satisfait du design ni du rendu ;
   tout ce qui a ete livre en phases A, B et C doit etre mobile
   responsive, raffine, beau, premium, sur telephone ET sur ordinateur.

   CINQ ECRANS SONT DE CE LOT : la cellule du Wochenplan et ses badges de
   Zusatz (.k2-zusatz), le Schicht-Detail (.sd-*), l Import-Vorschau
   (.iv-*), la section Kombinationen des Stammdaten, Material et ses Box
   (.k2-mat). Ce qui suit ne dit QUE ce que la mesure a trouve.

   CE QUI A ETE MESURE AVANT D ECRIRE, resolveur de cascade hors ligne
   (src/__tests__/_kaskade.js), aux deux largeurs et dans les deux themes :
     1. .k2-strip n a AUCUN flex-wrap au-dessus de 430 px. La bande du
        Zusatz porte jusqu a six pastilles plus le lien du panneau : sur
        une seule ligne qui ne se replie pas, elles se compriment ou
        sortent de la carte. Le repli n existait qu au telephone ;
     2. .k2-zusatz n est declaree NULLE PART. C est un modificateur ecrit
        par l ecran qui n obtient rien — sans erreur et sans trace, le
        defaut exact que design.klassen-existieren a ete ecrit pour dire ;
     3. .sd-fehler rend EXACTEMENT la meme chose dans les deux themes :
        fond creme F7E9E7, encre rouge A2332F. Les deux ecrits en dur, donc le
        theme sombre ne les atteint jamais : l erreur d une Schicht est un
        bloc creme au milieu d un ecran charbon. Le texte y reste lisible
        (5,82:1), ce n est pas un defaut de contraste — c est une regle que
        le theme ne traverse pas, et c est la section 0 de DESIGN-PREMIUM ;
     4. .sd-kopf et .iv-kopf ne collent a rien, a aucune largeur. Sur un
        telephone, le titre du panneau et sa croix de fermeture partent
        avec le defilement des le premier bloc ;
     5. .iv-fuss non plus. C est la PORTE de l ecran : le bouton qui
        confirme l import vit apres la liste des cellules inconnues, donc
        hors du regard des qu il y en a plus de trois ;
     6. .iv-warnung est un .hint : fond de filet gris, encre secondaire.
        Elle porte pourtant role=alert et elle dit ce qui BLOQUE la porte.
        Un avertissement qui a l air d une aide ne se lit pas comme un
        avertissement ;
     7. .iv-tbl a font-variant-numeric mais AUCUN text-align : cinq
        colonnes de comptes se lisent a gauche. (La mise a droite demande
        une classe sur la cellule ; l ecran est a nous, il la porte.) ;
     8. .mat-mg — la Box du Material, le code des Kombinationen — est
        aligne a droite sur 74 px SANS chiffres tabulaires : les chiffres
        dansent d une ligne a l autre ;
     9. .k2-mat td .fns n a ni display ni taille : la legende « 130 m ·
        4 Box » se colle a la droite du champ de Menge, sur sa ligne, a la
        taille du texte courant. Une legende de la taille de sa valeur
        n est plus une legende ;
    10. .edp-del n a, au-dessus de 820 px, ni cible, ni rayon, ni survol.
        C est le bouton qui SUPPRIME une ligne de Material ou une
        Kombination, et rien ne repond sous le pointeur avant le clic.

   CE QUE CE BLOC NE FAIT PAS. Il ne touche aucun jeton (P0 seul les
   ecrit), il n en renomme aucun, il ne pose aucun !important (le plafond
   de 105 ne monte pas), aucune couleur en dur, aucun degrade. Il ne
   modifie pas src/legacy/App.jsx : les structures JSX a changer sont
   NOMMEES a l integrateur dans le rapport, et ce qui en depend est dit
   ouvertement plutot que suppose.
   Il ne REECRIT pas non plus les regles d origine des ecrans (elles
   appartiennent aux fenetres des phases A et B) : il les recouvre depuis
   ce bloc, a specificite egale et plus bas dans la feuille. Aucune garde
   de la maison ne reste rouge de ce fait — la seule qui lise la feuille
   regle par regle est celle du couple fond opaque / encre sous 4,5:1, et
   aucune des regles recouvertes ici n en fait partie.

   background:inherit, ET POURQUOI. Un en-tete collant doit porter la
   couleur du panneau sous lequel le contenu passe. Le panneau .sd vaut
   le blanc FFFFFF en clair et le bleu de coque 13233A en sombre, et ce
   sombre-la n est AUCUN des
   jetons de surface : l ecrire ici serait une couleur en dur de plus, et
   citer --flaeche poserait un bandeau d une autre couleur que sa carte.
   inherit prend la valeur du parent, quelle qu elle soit et dans les deux
   themes, sans ajouter un seul ton a la maison.

   Garde : src/__tests__/p1.schirme-premium.test.js
   (Rappel propre a ce fichier : aucun backtick dans un commentaire.)
   =================================================================== */

/* -- 1 · LA BANDE DE ZUSATZ DE LA CELLULE DU WOCHENPLAN. Elle se replie a
      TOUTE largeur (mesure 1), et .k2-zusatz existe enfin (mesure 2). Le
      concept la veut courte et scannable : c est la bande qui resume, le
      panneau qui dit tout. -- */
.k2-strip.k2-zusatz{flex-wrap:wrap;row-gap:var(--sp-1);column-gap:var(--sp-2);
 padding:var(--sp-2) var(--sp-4);align-items:center}
.k2-zusatz .k2-ic{line-height:1;align-self:center}
/* La phrase de l etat vide prend sa ligne : serree entre l icone et le
   lien, elle se coupait mot par mot dans une colonne de carte. Elle DIT
   pourquoi la bande est vide — c est l etat vide de P0, pas un tiret. */
.k2-zusatz>.fns{flex:1 1 220px;min-width:0;font-size:var(--t-klein);
 line-height:var(--lh-text);color:var(--tx-muted)}
/* Les pastilles gardent leur ton (4B.6 : un statut se lit dans sa
   pastille) ; elles ne recoivent ici qu un interligne et une hauteur
   commune, pour que six badges de hauteurs differentes ne fassent pas
   danser la bande. */
.k2-zusatz .wchip{line-height:var(--lh-eng);display:inline-flex;align-items:center}
/* Le lien du panneau est la SEULE porte vers le Schicht-Detail : sur
   ordinateur il devient un controle qui repond, au telephone il prend la
   cible du pouce (la ronde responsive la lui donne deja a 430 px). */
.k2-zusatz .linkbtn{display:inline-flex;align-items:center;justify-content:center;
 padding:4px var(--sp-2);border-radius:var(--r-s);
 transition:background var(--tr-fix),color var(--tr-fix)}
.k2-zusatz .linkbtn:hover{background:var(--akzent-weich)}
.k2-zusatz .linkbtn:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* Le lien est pousse a droite par la feuille, et non plus par un style en
   ligne. Aujourd hui le style={{marginLeft:"auto"}} d App.jsx l emporte
   encore et cette declaration dit la MEME chose que lui : elle ne change
   donc rien a l ecran. Elle est ecrite maintenant pour que le retrait de ce
   style en ligne — nomme a l integrateur — soit une suppression d une ligne
   et pas un deplacement du bouton. Le telephone la reprend plus bas. */
.k2-zusatz .linkbtn{margin-left:auto}

/* -- 2 · LE PANNEAU : SCHICHT-DETAIL ET IMPORT-VORSCHAU. Meme squelette,
      donc meme raffinement — c est deja la doctrine des regles d origine,
      qui les nomment ensemble. -- */
/* 2.1 · L en-tete colle (mesure 4). Il deborde le rembourrage du panneau
   pour que rien ne passe dans la marge, et il reprend le rayon du haut.
   30.09.2026 — ET RIEN NE PASSE AU-DESSUS DE LUI. Un collant se colle au
   bord du CONTENU de son defileur : au telephone le defileur est .modal-b,
   dont le rembourrage haut (16 px) laissait une bande ou le Schicht-Detail
   defilait a la vue au-dessus de son propre titre (mesure a 375 px : les
   puces et les lignes du Nachweis). Il colle a l oppose de cet air, et
   seulement la ou .modal-b defile (--modal-b-klebt, bloc 560 px) : au
   bureau le defileur n a pas d air, et un decalage y couperait le titre. */
.sd-kopf,.iv-kopf{position:sticky;top:calc(var(--modal-b-klebt, 0px) * -1);z-index:3;background:inherit;
 margin:calc(var(--sp-4) * -1) calc(var(--sp-4) * -1) 0;
 padding:var(--sp-4) var(--sp-4) var(--sp-2);
 border-radius:var(--r-m) var(--r-m) 0 0;
 border-bottom:1px solid var(--linie-weich)}
.sd-kopf h3,.iv-kopf h3{font-size:var(--t-kopf);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);color:var(--tinte)}
.sd-kopf-sub,.iv-kopf-sub{line-height:var(--lh-text);max-width:var(--lese)}
/* 2.2 · La croix de fermeture : rayon de bouton, survol qui repond,
   anneau de focus a sa propre specificite plutot qu emprunte. */
.sd-x{border-radius:var(--r-knopf);
 transition:background var(--tr-fix),border-color var(--tr-fix)}
.sd-x:hover{background:var(--flaeche-tief);border-color:var(--linie-stark)}
.sd-x:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* 2.3 · L ERREUR DU PANNEAU, ENFIN DANS LES DEUX THEMES (mesure 3). Meme
   forme que l alerte du Postfach : un filet a gauche, les jetons de
   statut, la taille de l aide. 5,82:1 en clair, 7,63:1 en sombre.
   L Import-Vorschau partage cette forme, et c est voulu : les deux
   panneaux vivent dans la meme modale, souvent l un apres l autre. Une
   lecture qui echoue et une porte qui refuse doivent se reconnaitre du
   premier coup d oeil, sans qu on ait a lire pour savoir qu il s agit
   d un ennui. Les deux contrastes mesures valent donc pour les deux. */
.sd-fehler,.iv-fehler{background:var(--st-gefahr-fl);color:var(--st-gefahr);
 border-left:3px solid var(--st-gefahr);border-radius:var(--r-s);
 padding:var(--sp-2) var(--sp-3);font-size:var(--t-klein);
 font-weight:var(--fw-stark);line-height:var(--lh-text)}
.iv-fehler{margin:var(--sp-3) 0}
/* 2.5 · LES DEUX PORTES DE LA PHASE C, depuis le Schicht-Detail. Mesure
   du resolveur : .sd-mehr n a AUCUN survol — un bouton qui ne repond pas
   sous le pointeur ne dit pas qu il est cliquable — et son etat desactive
   garde cursor:pointer, c est a dire qu il dit « clique-moi » en meme
   temps qu il refuse. Le MOTIF, lui, est deja au title que l ecran pose
   (audit-knopf-ohne-grund) : ce bloc ne touche qu a ce qui se voit.
   L anneau de focus est repris sur --fokus : la regle generale de la
   maison ecrit l or CLAIR en dur, et en theme sombre cet or-la se pose
   sur une coque sombre. Le jeton, lui, bascule. */
.sd-mehr{border-radius:var(--r-knopf);
 transition:transform var(--tr-fix),box-shadow var(--tr-fix),border-color var(--tr-fix)}
.sd-mehr:hover:not(:disabled){border-color:var(--linie-stark);box-shadow:var(--sh-2);transform:translateY(-1px)}
.sd-mehr:active:not(:disabled){transform:translateY(0) scale(.985)}
.sd-mehr:disabled{cursor:not-allowed;transform:none;box-shadow:none}
.sd-mehr:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* 2.4 · Le rythme des sections : les titres citent l echelle, les filets
   citent le liseret doux, l espacement vient de la grille de 4. */
.sd-sek,.iv-sek{gap:var(--sp-2);padding-top:var(--sp-3);border-top-color:var(--linie-weich)}
.sd-sek-h,.iv-sek-h{font-size:var(--t-mikro);font-weight:var(--fw-zahl);
 letter-spacing:.06em;color:var(--tx-muted);line-height:var(--lh-eng)}
.sd-zeile,.iv-zeile{gap:var(--sp-2);padding:var(--sp-2) 0;border-bottom-color:var(--linie-weich)}
.sd-wert,.iv-roh{font-size:var(--t-text);line-height:var(--lh-text)}
.sd-eigentum-f{font-weight:var(--fw-stark);color:var(--tx-body)}
/* Une aide se lit sur une largeur de lecture, pas sur 1 200 px. */
.sd .hint,.iv .hint{max-width:var(--lese)}
.sd-leer,.iv-leer{padding:var(--sp-4);font-size:var(--t-klein);line-height:var(--lh-text)}

/* -- 3 · LA PORTE DE L IMPORT-VORSCHAU (mesures 5, 6 et 7). -- */
/* 3.1 · Le pied colle en bas a TOUTE largeur : c est le geste de l ecran,
   et il vivait apres une liste qui peut compter des dizaines de lignes. */
.iv-fuss{position:sticky;bottom:0;z-index:3;background:inherit;
 gap:var(--sp-3);padding:var(--sp-3) 0;
 border-top:1px solid var(--linie-weich);margin-top:var(--sp-1)}
.iv-ok:disabled{cursor:not-allowed}
/* 3.2 · L avertissement se lit comme un avertissement. Il garde sa
   geometrie de .hint et prend les jetons du statut : 5,64:1 en clair,
   6,74:1 en sombre, mesures sur les valeurs lues.
   ET IL EST ECRIT .hint.iv-warnung, PAS .iv-warnung. Premier jet mesure :
   sur .iv-warnung seul, le theme SOMBRE rendait encore le gris du filet
   (fond 161C26, encre 9AA6B4), parce que [data-theme=dark] .hint pese (0,2,0) et
   la classe seule (0,1,0). Le correctif etait juste en clair et ne
   traversait pas le theme — c est exactement le defaut que ce bloc vient
   corriger ailleurs, et il se serait pose ici sans le resolveur. Deux
   classes sur le meme element pesent (0,2,0) a leur tour, et ce bloc vient
   plus bas dans la feuille : la cascade tranche, pas la chance. */
.hint.iv-warnung{background:var(--st-warn-fl);color:var(--st-warn);
 border-left:3px solid var(--st-warn);border-radius:var(--r-s);
 font-weight:var(--fw-stark);line-height:var(--lh-text)}
/* 3.3 · La ligne d apercu porte un filet de couleur a gauche : ce qui
   attend une decision se voit sans lire, et ce qui est decide se voit
   comme decide — pas comme un succes. Le fond pale ne changeait presque
   rien sur un ecran de chantier en plein jour. La pastille de la ligne
   reste ce qui NOMME l etat (4B.6) ; ce filet ne fait que le repeter. */
.iv-zeile.offen{border-left:3px solid var(--st-warn)}
.iv-zeile.entschieden{border-left:3px solid var(--st-neutral)}
.iv-zeile.iv-dup{border-left:3px solid var(--st-neutral)}
/* 3.4 · La ligne de total se lit comme un total. --tinte sur
   --flaeche-tief : 12,82:1 en clair, 14,13:1 en sombre. */
.iv-summe td{font-weight:var(--fw-zahl);border-top:2px solid var(--linie-stark);
 background:var(--flaeche-tief);color:var(--tinte)}
/* 3.5 · Une colonne de comptes s aligne a droite, en chiffres tabulaires
   (mesure 7). La regle de P0 (.tbl td.num) porte la mise en forme ; ces
   deux lignes ne font que la rendre insensible a l ordre de la feuille
   pour les deux tableaux de ce lot. */
.iv-tbl td.num,.iv-tbl th.num{text-align:right;font-variant-numeric:tabular-nums}
/* 3.6 · LE CHARGEMENT DIT LA FORME DE CE QUI ARRIVE. Le squelette de P0
   (.skel-karte, .skel-z, et le balayage qui s arrete deja sous
   prefers-reduced-motion) porte la carte, les barres et les deux themes ;
   ces deux declarations ne font que lui donner sa place dans la colonne,
   a l endroit exact ou le tableau des comptes apparaitra. Aucun jeton
   neuf, aucune couleur : un ecran qui attend ne doit pas changer de
   maison pendant qu il attend. */
.iv-laedt{margin:var(--sp-3) 0;gap:var(--sp-2)}
.iv-laedt .hint{margin-bottom:var(--sp-1)}

/* -- 4 · MATERIAL ET SES BOX, KOMBINATIONEN — les tableaux de saisie
      (mesures 8, 9 et 10). -- */
/* 4.1 · Un chiffre se lit en chiffres tabulaires. .mat-mg porte la Box et
   la Menge du Material et le code d une Kombination : trois colonnes de
   chiffres alignees a droite qui dansaient en chasse variable. */
.mat-mg{font-variant-numeric:tabular-nums}
/* 4.2 · La legende de la position — « 130 m · 4 Box » — prend sa ligne,
   sa taille et son encre. Collee a la droite du champ, a la taille du
   texte courant, elle se lisait comme une seconde valeur. */
.k2-mat td .fns{display:block;margin-top:2px;font-size:var(--t-klein);
 line-height:var(--lh-text);font-variant-numeric:tabular-nums}
.k2-mat td.c .wchip{margin-top:var(--sp-1)}
/* Une colonne de chiffres partage son bord droit, en-tete compris. Les
   champs de Menge et de Box sont deja alignes a droite par .mat-mg ; leur
   EN-TETE, lui, reste a gauche (.k2-team th), donc le titre et les
   chiffres ne tombent pas sur le meme bord. La table de Material n est pas
   une .tbl : la regle normee de P0 ne l atteint pas, celle-ci la reprend
   au meme mot pour la meme famille. Elle attend la classe num sur les
   deux en-tetes et les deux cellules, NOMMEE a l integrateur au rapport :
   d ici la, elle ne s applique a rien et ne change donc rien. */
.k2-mat td.num,.k2-mat th.num{text-align:right;font-variant-numeric:tabular-nums}
/* 4.3 · Le bouton qui supprime repond avant le clic, a toute largeur, et
   il porte l anneau de focus a sa propre specificite. Le motif du refus
   reste au title que l ecran pose deja (audit-knopf-ohne-grund) : le CSS
   ne peut pas le poser.
   ET SON ENCRE VIENT DU JETON, ce qui n etait pas prevu au premier jet.
   .edp-del ecrit son rouge en dur, A2332F, et n a aucune regle sombre :
   (les couleurs sont nommees ici SANS leur croisillon : un commentaire ne
   doit pas se lire comme une regle pour un compteur mecanique, et la
   garde de la phase C compte les croisillons sans retirer les
   commentaires.)
   le resolveur lit 2,49:1 de cette encre sur le fond de survol en theme
   sombre, et 2,45:1 au repos sur la surface d une carte sombre. La croix
   qui SUPPRIME une ligne etait donc deja presque invisible en sombre, et
   le survol que ce bloc ajoutait l aurait rendue illisible pour de bon.
   C est le banc de P1 qui l a dit, pas l oeil. Sur le jeton : 5,82:1 en
   clair et 7,63:1 en sombre, au repos comme au survol. */
.tbl .edp-del,.k2-mat .edp-del{display:inline-flex;align-items:center;justify-content:center;
 min-width:32px;min-height:32px;border-radius:var(--r-s);color:var(--st-gefahr);
 transition:background var(--tr-fix),color var(--tr-fix)}
.tbl .edp-del:hover,.k2-mat .edp-del:hover{background:var(--st-gefahr-fl)}
.tbl .edp-del:focus-visible,.k2-mat .edp-del:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* 4.4 · La case a cocher d une table de saisie — « Aktiv » des
   Kombinationen — etait la case du navigateur, a 13 px. Elle prend la
   taille d une cible et l or de la maison. */
.tbl td.c input[type=checkbox]{width:20px;height:20px;accent-color:var(--akzent);cursor:pointer}
.tbl td.c input[type=checkbox]:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* -- 5 · LES SEPT CLASSES QUE CES DEUX PANNEAUX ECRIVENT ET QUE LA
      FEUILLE NE DECLARAIT NULLE PART (mesure 11, trouvee par le banc de
      RENDU du 29.09 — p1.schirme-rendu.test.js).

   COMMENT ELLES SONT SORTIES DE L OMBRE. Le banc de cascade lit la
   FEUILLE : il ne peut pas savoir qu une classe est ecrite quelque part.
   Le banc de rendu resout les deux composants, ramasse toute classe
   qu ils emettent aux deux largeurs et la confronte a la feuille. Sept
   sont revenues sans declaration : .sd-kontakt, .sd-eigentum,
   .sd-einweisung, .sd-bemerkung, .sd-geltung, .sd-quelle et
   .iv-ignorieren — le meme defaut que .k2-zusatz (mesure 2), sept fois.
   Une classe ecrite et non declaree ne rougit nulle part : l ecran
   s affiche, rien ne casse, et le nom ment sur ce qu il fait.

   CE QUE CHACUNE FAIT MAINTENANT, ET POURQUOI. Aucune n est une regle de
   remplissage posee pour faire taire un banc : chacune repond a une chose
   que la structure de l ecran produit vraiment. -- */
/* 5.1 · UNE CASE VIDE NE PREND PLUS SA PLACE. La ligne de contact rend
   quatre valeurs — nom, telephone, lieu, heure — et l ecran ecrit un
   <span> MEME quand la valeur manque (le lieu, l heure). Dans une ligne en
   flex avec une gouttiere, un span vide se paie quand meme : un contact
   qui n a qu un nom et un numero porte deux trous de la largeur d une
   gouttiere, et l oeil y cherche une colonne qui n existe pas. Rien n est
   cache ici : un span vide ne porte aucune information. */
.sd-kontakt .sd-wert:empty{display:none}
/* 5.2 · LA PROVENANCE ET LA PORTEE SONT DES MARQUES, PAS DES VALEURS.
   « Importiert » et « Nur diese Schicht » disent d ou vient la ligne et
   jusqu ou elle porte ; elles ne se lisent qu apres le fait lui-meme.
   Elles gardent la forme de pastille de la maison (aucun ton neuf, aucune
   couleur ici) et cessent seulement de se couper en deux au milieu d un
   mot et de s etirer comme une valeur. */
.sd-quelle,.sd-geltung{flex:0 0 auto;white-space:nowrap}
/* 5.3 · L HEURE ET LA PERSONNE SONT DES NOTES SUR LE STATUT. La ligne
   d Einweisung porte sa pastille — c est elle qui NOMME l etat (4B.6) —
   puis l heure et le nom de qui l a pose. Rendus a la taille et a l encre
   du texte courant, ces deux-la pesaient autant que le statut. */
.sd-einweisung .sd-wert{font-size:var(--t-klein);color:var(--tx-muted)}
/* 5.4 · LES TROIS CHOIX D UNE PROPRIETE GARDENT LEUR TAILLE. La ligne
   d Eigentum porte un libelle, une pastille et trois boutons de choix.
   Sans cette ligne, les trois boutons heritent de la souplesse de la
   ligne et changent de largeur selon la longueur du nom de la societe. */
.sd-eigentum .chip-pick{flex:0 0 auto}
/* 5.5 · L AUTEUR ET L HEURE D UNE REMARQUE TIENNENT SUR UNE LIGNE.
   « EL · 10:00 » se coupait apres le point mediant des que la ligne
   manquait de place. */
.sd-bemerkung .sd-mini{flex:0 0 auto;white-space:nowrap}
/* 5.6 · « IGNORIEREN » EST UNE DECISION, PAS UNE DESTINATION. Les sept
   boutons d une cellule inconnue sont rendus d affilee, et le septieme
   n envoie la cellule nulle part : il la jette. Colle aux six autres, il
   se lit comme une septieme destination. Il prend le bout de la ligne, et
   l espace qui l en separe dit ce que la couleur n a pas a dire.
   (Au telephone la marge retombe a zero : voir la media query en fin de
   bloc, ou les sept boutons passent en colonne.) */
.iv-ignorieren{margin-inline-start:auto}

/* ---- LE TELEPHONE GARDE LE DERNIER MOT : les media queries de ce bloc
        sont ici, apres toutes ses regles de bureau. ----
   30.09.2026 · P5 — CETTE OUVERTURE AVAIT DISPARU A LA FUSION. L union de
   deux etats a garde le CONTENU de la ronde et son accolade fermante, et
   perdu son @media : les regles de telephone de P1 s appliquaient donc a
   TOUTE largeur, et l accolade en trop cassait la feuille au premier
   parseur. node --check ne voit rien — c est le troisieme piege du
   gabarit, apres l accent grave et le texte pose hors commentaire. ---- */
@media(max-width:430px){
 /* La bande du Zusatz passe en colonne : les pastilles d abord, le lien
    du panneau en dessous et pleine largeur, au pouce.
    LE margin-left:0 N AGIT PAS ENCORE, ET C EST DIT. Le lien porte un
    style={{marginLeft:"auto"}} EN LIGNE dans App.jsx, et un style en
    ligne l emporte sur toute regle de feuille qui ne crie pas (et ce bloc
    ne crie jamais : zero !important). Cette declaration attend donc le
    retrait du style en ligne, qui est NOMME a l integrateur au rapport.
    Rien n est casse en attendant : avec le repli et la pleine largeur, la
    marge automatique ne trouve plus d espace libre et ne deplace rien. */
 .k2-strip.k2-zusatz{padding:var(--sp-2) var(--sp-3)}
 .k2-zusatz .linkbtn{margin-left:0;width:100%;min-height:var(--tap)}
 /* Le panneau est a fond perdu a cette largeur (la ronde d origine lui
    retire ses bords) : les zones sures deviennent donc son rembourrage,
    sans quoi le texte passe sous l encoche et sous la barre du bas.
    LE BAS N EST PAS LE MEME POUR LES DEUX. Le Schicht-Detail n a pas de
    pied collant : c est le PANNEAU qui doit porter la zone sure du bas.
    L Import-Vorschau en a un, et c est LUI qui se pose au bas du regard :
    la porter aux deux endroits doublerait l ecart sous le dernier bouton. */
 .sd-telefon,.iv-telefon{
  padding-left:calc(var(--sp-3) + var(--sicher-links));
  padding-right:calc(var(--sp-3) + var(--sicher-rechts))}
 .sd-telefon{padding-bottom:calc(var(--sp-3) + var(--sicher-unten))}
 /* L en-tete deborde le rembourrage ENTIER, zone sure comprise : sinon il
    reste en retrait de la largeur de l encoche et son filet ne va pas
    jusqu au bord. */
 .sd-kopf,.iv-kopf{
  margin-top:calc(var(--sp-3) * -1);
  margin-left:calc((var(--sp-3) + var(--sicher-links)) * -1);
  margin-right:calc((var(--sp-3) + var(--sicher-rechts)) * -1);
  padding:var(--sp-3) calc(var(--sp-3) + var(--sicher-rechts)) var(--sp-2) calc(var(--sp-3) + var(--sicher-links));
  border-radius:0}
 /* La porte descend au pouce, en colonne, sur la zone sure : c est la
    forme de .aktionen-unten que P0 a normee, appliquee au pied qui
    existait deja ici. */
 .iv-fuss{flex-direction:column;align-items:stretch;gap:var(--sp-2);
  padding:var(--sp-3) 0 calc(var(--sp-3) + var(--sicher-unten))}
 .iv-fuss>.btn-prim,.iv-fuss>.btn-ghost{width:100%;min-height:var(--tap);justify-content:center}
 /* L avertissement passe au-dessus des deux boutons, et il garde sa place
    dans la colonne. Meme poids que plus haut, pour la meme raison. */
 .hint.iv-warnung{flex:1 1 auto;order:-1}
 /* Les cibles de suppression des deux tableaux prennent le pouce. */
 .tbl .edp-del,.k2-mat .edp-del{min-width:var(--tap);min-height:var(--tap)}
 .tbl td.c input[type=checkbox]{width:24px;height:24px}
 /* LES DEUX MARQUES NE DEVIENNENT PAS DES BANDEAUX. A cette largeur la
    ligne du panneau passe en colonne et etire chacun de ses enfants sur
    toute la largeur (align-items:stretch, pose par la ronde d origine).
    Une pastille de provenance etiree sur 375 px se lit comme un titre :
    elle reprend la taille de son texte et se range a gauche. */
 .sd-telefon .sd-quelle,.sd-telefon .sd-geltung{align-self:flex-start;width:auto}
 /* « Ignorieren » perd sa marge automatique : les sept boutons sont deja
    en colonne ici, et une marge automatique dans une grille d une seule
    colonne ne separe plus rien — elle decalerait le bouton sans rien
    dire. La separation du bureau n a plus d objet quand chaque bouton a
    deja sa ligne. */
 .iv-telefon .iv-ignorieren{margin-inline-start:0}
}
/* ---- fin ANKER-P1-SCHIRME ---- */
/* ===================================================================
   == ANKER-P3-COQUE == LA COQUE : BARRE LATERALE, PIED, GROUPES,
   BARRE MOBILE, EN-TETES D ECRAN, COMPTEURS, RECHERCHE, CLOCHES.
   29.09.2026 — clause 228 du Wortlaut, sections 4A et 4C du concept.
   Ecrit sur les jetons de P0 ; aucun jeton de :root n est renomme.

   CE QUI A ETE MESURE AVANT D ECRIRE (sonde de cascade hors ligne sur la
   feuille construite, contexte 1280 px et 375 px, clair et sombre) :

   1. LES GROUPES DU MENU NE SE REPLIAIENT PLUS, ET LE CLIC ETAIT MUET.
      La coque a tout ce qu il faut : .side-grp-h est un bouton qui appelle
      setOpenGrp, la classe gopen bascule, le chevron .grp-caret est rendu.
      La feuille annulait les trois : cursor:default, chevron a display:none
      (avec !important sur telephone), et surtout

        .side-grp:not(.mvs-grp) .side-grp-items{max-height:none;overflow:visible}

      qui vaut dans les DEUX etats. La sonde lit max-height:none sur un
      groupe ferme comme sur un groupe ouvert. Le Master voyait donc ses
      62 entrees en une seule colonne, et le clic sur un titre de groupe
      changeait l etat de React sans rien changer a l ecran — un geste muet,
      ce que la maison refuse depuis le 11.08. La regle 4A.2 demande l
      inverse : « Un profil qui voit 62 entrees en voit d abord 15 ».
      Les deux regles a !important sont corrigees a leur source (plafond a
      la baisse, jamais a la hausse) ; celles sans !important sont
      surchargees ici par specificite, et l etat FERME est ecrit ici.

   2. LA BARRE MOBILE N EXISTAIT NULLE PART. P0 a pose .mobbar (« P0 pose
      la piece, la coque P3 la remplit ») ; aucun fichier de src/ ne la
      rendait. Sur telephone, chaque ecran demandait deux gestes : ouvrir
      le tiroir, puis choisir. Elle est remplie ici et rendue par
      modules/schale/components/Mobbar.jsx.

   3. LE TITRE D UN GROUPE ETAIT DE L OR A 62 % D OPACITE, EN 9 px.
      .side-grp:not(.mvs-grp) .side-grp-h posait color:#B0893C avec
      opacity:.62 et font-size:var(--fs-3xs). L or de la marque n est pas
      l or du texte (DESIGN-PREMIUM section 4), 9 px est sous la plus
      petite des six tailles, et l opacite ecrase le contraste de ce que la
      maison avait deja mesure (S-146 : « #68788C donnait 3,9:1 sur le
      navy »). Le titre passe sur un jeton de coque, sans opacite.

   4. LES COMPTEURS N AVAIENT NI JETON NI THEME SOMBRE. .side-nav .badge
      peignait #A2332F et du blanc, en dur : le meme rouge sombre en theme
      sombre, ou le fond de la barre est deja sombre. .grp-alert portait un
      degrade decoratif. Les deux passent sur les jetons de statut, qui
      s inversent d eux-memes.

   CE QUE CE BLOC NE FAIT PAS. Il ne touche pas a src/legacy/App.jsx : les
   structures a changer sont nommees a l integrateur dans le rapport. Il ne
   repose aucune propriete que les rondes responsive posent plus haut, et
   ses media queries sont en FIN de bloc : le telephone garde le dernier
   mot. Aucun !important n y est ajoute, aucun degrade decoratif n y est
   pose. Garde : src/__tests__/p3.coque.test.js.
   (Rappel propre a ce fichier : aucun accent grave dans un commentaire.)
   =================================================================== */
:root{
 /* -- LES JETONS DE LA COQUE. La barre laterale est un navy dans les DEUX
       themes : ses encres ne peuvent donc pas citer --tinte, qui vaut une
       encre SOMBRE en theme clair et deviendrait invisible sur le navy.
       Elles sont declarees ici, et le banc mesure chacune contre les trois
       arrets du degrade de .side. -- */
 /* Ces deux-ci CITENT la palette au lieu d ecrire une valeur neuve, et ce
    n est pas un detail de style : le compteur de couleurs en dur du banc de
    P0 lit le GABARIT, pas la feuille construite. Deux valeurs ecrites ici
    auraient fait monter son plafond de 1 765 a 1 767, pour deux jetons
    pourtant legitimes. Le plafond ne monte jamais : on prend ce que la
    maison a deja, et le banc mesure que cela tient sur le navy. */
 --coque-tinte:${C.card};       /* l encre d une entree de menu */
 --coque-tinte-2:${C.slate2};   /* l encre secondaire, au repos */
 --coque-titel:${C.primSoft};   /* le titre d un groupe : l or clair */
 /* L ANNEAU DE FOCUS DE LA BARRE N EST PAS CELUI DE LA PAGE, et c est une
    mesure. --fokus vaut l or de la MARQUE en theme clair (#B0893C) parce
    qu il est fait pour se poser sur une surface claire ; sur le navy de la
    barre il tombe sous 3:1. La regle nommee de la maison l avait deja
    compris et ecrit l or clair en dur pour les deux themes ; ce jeton ne
    fait que lui donner un nom. Le banc mesure les deux contre les trois
    arrets du degrade. */
 --coque-fokus:${C.primSoft};
 --coque-linie:rgba(255,255,255,.10);
 --coque-flaeche:rgba(255,255,255,.055);
 --coque-flaeche-2:rgba(255,255,255,.10);
 /* La place que la barre mobile prend sous le contenu. Elle ne sert qu au
    telephone, et c est la regle de .content qui la consomme. */
 --mobbar-h:calc(var(--tap) + var(--sp-2));
 --mobbar-raum:calc(var(--mobbar-h) + var(--sp-2));
}

/* -- 1 · LE REPLI DES GROUPES : LA REGLE DE CE LOT EST RETIREE, ET VOICI
      POURQUOI (P5, 30.09.2026, integration finale).

      Elle etait ecrite ainsi :
        .side-grp:not(.gopen):not(.mvs-grp) .side-grp-items{max-height:0;…}
      et elle supposait le rendu de CE lot, ou offen vient d un repli
      MEMORISE et ou plusieurs groupes peuvent etre ouverts a la fois. Ce
      rendu n a pas ete retenu : l integration des menus 4A (D5) garde
      openGrp, qui ne donne gopen qu A UN SEUL groupe, et pose le repli
      voulu sur une classe a lui, .zu.

      Les deux ensemble donnaient un accordeon SUR ORDINATEUR — un seul
      groupe visible a la fois, la ou la maison les montre tous depuis
      toujours (la regle de bureau .side-grp:not(.mvs-grp) … max-height:none
      est anterieure aux deux lots). Personne ne l avait demande, et le menu
      est sacre (n 60) : une refonte de son comportement revient a Wilfrid,
      pas a une cascade.

      CE QUI GARDE SON SENS EST GARDE : un groupe que la personne a FERME est
      bien replie, a 375 comme a 1280, et c est la regle 2 du bloc
      ANKER-D5-MENUE (.side-grp.zu .side-grp-items) qui le dit. Le banc de
      ce lot mesure desormais cette classe-la. -- */
/* Le selecteur porte « button » a dessein : la ronde du 12.09 a pose, dans
   son bloc 1020 px, un .side-nav .side-grp:not(.mvs-grp) button.side-grp-h
   de meme specificite. Sans le mot « button », cette regle-ci perdait sous
   1020 px et le titre y gardait son or ecrit en dur. A specificite egale,
   c est l ordre qui tranche, et ce bloc est le dernier de la feuille. */
.side-nav .side-grp:not(.mvs-grp) button.side-grp-h{cursor:pointer;color:var(--coque-titel);opacity:1;
 font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:1.4px;
 min-height:var(--tap);border-radius:var(--r-s);transition:color var(--tr-fix),background var(--tr-fix)}
.side-nav .side-grp:not(.mvs-grp) button.side-grp-h:hover{background:var(--coque-flaeche);color:var(--coque-tinte)}
/* L anneau existe deja (regle nommee plus haut) ; ce qui change ici est son
   DECALAGE. Un anneau pose a +2px autour d un bouton pleine largeur est
   rogne par le bord du tiroir, qui defile en overflow-y:auto. Pose a
   l interieur, il se voit en entier.
   SA COULEUR RESTE CELLE DE LA BARRE, PAS CELLE DE LA PAGE. Ecrire
   var(--fokus) ici aurait peint l or de la marque, #B0893C en theme clair,
   sur le navy : moins de 3:1. C est le piege exact que ce bloc corrige plus
   haut sur le titre de groupe, et je l avais rouvert sur son anneau. */
.side-nav .side-grp:not(.mvs-grp) button.side-grp-h:focus-visible{outline:2px solid var(--coque-fokus);outline-offset:-2px}
/* Le chevron revient, et il DIT l etat : ferme il pointe vers la droite,
   ouvert vers le bas. La rotation de .side-grp.gopen .grp-caret existe
   deja plus haut ; ici on rend seulement le chevron visible et on lui
   donne la taille de son role. */
.side-grp:not(.mvs-grp) .side-grp-h .grp-caret{display:inline-block;margin-left:auto;
 font-size:var(--t-kopf);color:var(--coque-tinte-2)}
.side-grp:not(.mvs-grp) .side-grp-h:hover .grp-caret{color:var(--coque-titel)}

/* -- 2 · LES ENTREES DE LA BARRE LATERALE.
      CE QUI N EST PAS UN MANQUE, ET QUE JE NE REECRIS DONC PAS : l anneau
      de focus. La feuille porte une regle universelle :focus-visible, plus
      une regle nommee pour .side-nav button, .side-grp-h, .side-close,
      .side-out, .burger, .mbt et .mbt-lang. Mesure : l anneau ressort a
      2px solid #B0893C en clair et #D4BC85 en sombre, c est a dire
      exactement les deux valeurs de --fokus. Il n y a rien a ajouter, et
      le banc verifie cette egalite plutot que de reposer une regle.
      CE QUI EST UN MANQUE : la HAUTEUR d une entree de menu. Elle valait
      le rembourrage de son texte, sans plancher ; sur la surface la plus
      empruntee de l app, au doigt, c est le plancher qui compte. -- */
.side-nav button:not(.side-grp-h){min-height:var(--tap)}

/* -- 3 · LES COMPTEURS : UN CHIFFRE, DANS UNE PILULE, SUR LES JETONS DE
      STATUT. Ils s inversent donc avec le theme sans qu une regle sombre
      soit ecrite pour chacun. Chiffres tabulaires : un compteur qui passe
      de 9 a 10 ne doit pas faire bouger l entree sous le doigt. -- */
.side-nav .badge,.side-grp-h .grp-alert,.mobbar-n,.schirm-n{
 font-variant-numeric:tabular-nums;font-weight:var(--fw-zahl);line-height:1}
.side-nav .badge{background:var(--st-gefahr);color:var(--st-voll-tx);
 min-width:18px;height:18px;border-radius:var(--r-voll);font-size:var(--t-mikro);
 display:inline-flex;align-items:center;justify-content:center;padding:0 5px;box-shadow:none}
.side-grp-h .grp-alert{background:var(--st-gefahr);color:var(--st-voll-tx);
 border-radius:var(--r-voll);font-size:var(--t-mikro);padding:1px 6px;box-shadow:none;
 font-style:normal;margin-right:var(--sp-1)}

/* -- 4 · LE PIED DE LA BARRE. Il garde ses trois lignes (n 205, ordre du
      12.09) et son gabarit. Ce qui change : le temoin de taille a la place
      de son texte. Le sweep du 29.09 a compte 726 debordements de
      « 100 % » dans .fs-wert — la largeur minimale passe de 6ch a 7ch, et
      la valeur ne se coupe plus. La HAUTEUR reelle du texte ne se mesure
      pas sans navigateur : elle reste due au sweep de P4. -- */
.side-foot .fs-wert{min-width:7ch;font-size:var(--t-mikro);color:var(--coque-titel)}

/* -- 5 · LA BARRE DU HAUT : le titre d ecran, la recherche, les cloches.
      Les anneaux de focus y sont deja (voir 2). Ce qui manquait :
      · la GRAISSE du titre d ecran. Il etait a 900, qui n est pas une
        graisse de texte : elle appartient au chiffre et a la pastille
        (DESIGN-PREMIUM section 2). Sa TAILLE n est pas touchee — trois
        rondes responsive la reglent deja par largeur, et la reposer ici
        aurait impose la taille du bureau au telephone ;
      · la reponse de la barre de recherche quand le clavier y entre. Son
        entree porte l anneau universel, mais la BARRE qui l entoure ne
        disait rien : on ne voyait pas que la frappe allait la-dedans. -- */
.mainbar-t{font-weight:var(--fw-stark);line-height:var(--lh-eng)}
.fsearch-bar:focus-within{border-color:var(--akzent)}

/* -- 6 · L EN-TETE D ECRAN. P0 pose .schirm-kopf, .schirm-sub, .schirm-akt
      et .schirm-lese ; la coque ajoute le bloc du titre et le compteur qui
      s y pose. Un compteur INCONNU ne se peint pas en zero : il s ecrit,
      en toutes lettres, la ou le chiffre aurait ete. -- */
.schirm-titel{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px}
.schirm-kopf h2 .schirm-n{margin-left:var(--sp-2);vertical-align:middle;
 background:var(--st-gefahr);color:var(--st-voll-tx);border-radius:var(--r-voll);
 font-size:var(--t-mikro);padding:2px 7px;font-style:normal;display:inline-flex;
 align-items:center;justify-content:center;min-width:20px}
.schirm-kopf h2 .schirm-n-unbekannt{background:var(--st-neutral-fl);color:var(--st-neutral);
 font-weight:var(--fw-text);letter-spacing:.2px}

/* -- 7 · LA BARRE MOBILE, REMPLIE. P0 a pose .mobbar, ses boutons, l etat
      actif et la pilule du compteur ; la coque ajoute ce qui lui manquait
      pour etre une barre et non quatre boutons : le pictogramme, l anneau
      de focus, l appui, le trait de l entree courante, et « Mehr ».
      Elle ne se montre qu au telephone — la regle qui la fait apparaitre
      est celle de P0, en fin de son bloc ; ici on n ecrit que sa matiere. -- */
.mobbar button{position:relative;border-radius:var(--r-s)}
/* Meme raison qu au titre de groupe : la barre fait la hauteur d un pouce,
   un anneau pose a +2px sort par le haut et par le bas. Il rentre. */
.mobbar button:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
.mobbar button:active{transform:scale(.97)}
.mobbar button.on:before{content:"";position:absolute;top:0;left:22%;right:22%;height:2px;
 border-radius:var(--r-voll);background:var(--akzent)}
.mobbar .mobbar-ic{font-size:var(--t-kopf);line-height:1;display:block}
.mobbar .mobbar-ic svg{width:20px;height:20px}
.mobbar .mobbar-n{position:absolute;top:2px;left:52%;font-style:normal;
 display:inline-flex;align-items:center;justify-content:center;height:16px;line-height:1}
/* « Mehr » n est pas une cinquieme destination : c est la porte du menu
   complet. Un filet la separe des quatre, pour qu on ne la vise pas en
   croyant viser un ecran. Elle ne prend jamais l etat actif : aucun ecran
   ne s appelle Mehr, et une entree qui s allumerait sans que rien ne
   s ouvre serait le faux vert du pictogramme, en plus petit. */
.mobbar .mobbar-mehr{flex:0 0 auto;min-width:22%;
 border-left:1px solid var(--linie-weich);border-radius:0 var(--r-s) var(--r-s) 0}

/* -- 8 · LE MOUVEMENT DE LA COQUE S ARRETE QUAND ON LE DEMANDE. Le repli
      d un groupe est la seule animation que ce bloc provoque, et elle est
      posee plus haut (transition:max-height .32s sur .side-grp-items) : une
      cadence ecrite en dur qu aucun jeton ne gouverne. On l arrete ici,
      sinon un menu continuerait de se derouler sous les yeux de qui a
      demande que rien ne bouge. -- */
@media(prefers-reduced-motion:reduce){
 .side-grp-items,.grp-caret{transition:none}
}

/* ---- LE TELEPHONE GARDE LE DERNIER MOT : les media queries de ce bloc
        sont ici, apres toutes ses regles de bureau. (Meme perte de fusion
        que la ronde ci-dessus, meme reparation.) ---- */
@media(max-width:430px){
 /* Le titre de groupe devient une vraie cible : c est lui qui ouvre et
    ferme, et il se vise au pouce comme le reste. */
 .side-nav .side-grp:not(.mvs-grp) button.side-grp-h{min-height:var(--tap);
  padding-top:var(--sp-2);padding-bottom:var(--sp-2);border-radius:var(--r-s)}
 /* Et le chevron se voit de loin, puisque c est lui qui dit l etat. */
 .side-grp:not(.mvs-grp) .side-grp-h .grp-caret{font-size:var(--t-titel)}
 /* La barre mobile : sa hauteur est nommee, pour que le contenu sache
    de combien il doit se pousser. */
 /* La hauteur de la BARRE, pas celle de ses boutons : P0 leur a deja donne
    --tap, et son banc mesure ce 44 px en pixels. Le recouvrir par un calc()
    rendrait sa cible illisible a la sonde — un garde qu on aveugle est un
    garde qu on desarme. La barre, elle, respire autour d eux. */
 .mobbar{min-height:var(--mobbar-h)}
 /* Le pied du tiroir garde ses cibles ; on ne repose que le temoin. */
 .side-foot .fs-wert{min-width:7ch}
}

/* ====================================================================
   P3 · 29.09.2026, SECOND TOUR — LA LOUPE GLOBALE, ET LE NOM D UN GROUPE.
   Toujours le bloc ANKER-P3-COQUE : aucun jeton de P0 n est renomme, et
   rien ici n ecrit une couleur — tout cite la palette par son role.

   CE QUE LA SONDE DE CASCADE A MESURE AVANT QUE CES REGLES SOIENT ECRITES
   (feuille construite, contextes 375 et 1280 px, themes clair et sombre) :

   1. LA LIGNE CHOISIE AU CLAVIER NE SE VOYAIT NULLE PART. La loupe est un
      role=combobox : les fleches haut/bas deplacent aktiv, Entree ouvre
      le resultat choisi, et aria-activedescendant le nomme. Mesure sur la
      ligne : AUCUNE propriete ne changeait entre aktiv et les autres — ni
      fond, ni liseré, ni encre. Un lecteur d ecran savait donc ou il etait,
      et l oeil ne le savait pas : on appuyait sur Entree pour ouvrir une
      ligne qu on ne pouvait pas designer. C est le geste muet que la maison
      refuse depuis le 11.08, pris par l autre bout — non pas un clic sans
      effet, mais un effet sans rien qui l annonce.
      .suche-zeile-aktiv peint le fond d accent DOUX et pose le liseré
      d accent. Mesures : encre --tinte sur --akzent-weich = 12,72 en
      clair et 13,08 en sombre ; le liseré --akzent sur --flaeche = 3,24
      en clair et 8,63 en sombre, au-dessus des 3 exiges d un contour.
      NOTE, et c est la raison d un choix qui surprendrait : --akzent-tinte
      n est PAS l encre de --akzent-weich. C est celle de l accent PLEIN,
      ou elle vaut 5,32 en clair et 9,29 en sombre. Posee sur --akzent-weich
      elle rend 1,09 en sombre — elle ne s inverse pas avec le theme. La
      ligne active porte donc --tinte, mesure dans les deux themes.

   2. UN RESULTAT DE RECHERCHE S ECRIVAIT EN 11 px. La ligne emprunte
      .team-pill — une pastille d etiquette : font-size:11px,
      padding:3px 4px, border-radius:999px. Or elle porte DEUX lignes,
      un titre et un sous-titre. Onze pixels n est meme pas une taille de la
      maison : l echelle de P0 va de --t-mikro (10) a --t-display, et 11
      n y figure pas. Et un rayon de 999 px sur une boite de deux lignes
      rogne ses propres coins. La ligne prend donc --t-text pour le titre,
      --t-klein pour le sous-titre, --r-m pour le rayon, et la cible du
      pouce sur toute la largeur.

   3. TROIS BORDS GAUCHES DANS LA MEME MODALE. Mesure a 375 px : le champ et
      l indice sont a 12 px du bord (.modal>.inp,.modal>.hint, bloc
      @media(max-width:560px)), la liste des resultats a 22 px — son
      retrait etait ecrit EN LIGNE dans le JSX, donc insensible a la
      fenetre. A 1280 px les trois valent 22. La liste suit desormais la
      meme regle que ses voisins, et le retrait quitte le JSX.

   4. L EN-TETE DE LA LOUPE S EN ALLAIT AVEC LE DEFILEMENT. .modal defile
      (overflow-y:auto) et .modal-h est en position:relative : des que
      la liste depasse, le titre ET la croix de fermeture sortent par le
      haut. Clause 228 demande l en-tete collant ; il colle ici pour la
      loupe SEULE (.suche-modal), parce que .modal sert toute la maison
      et qu on ne change pas vingt ecrans par une regle ecrite pour un.
      position:sticky, pas fixed : un ancetre a un transform ou un
      filter recadrerait le fixed (defauts n°301 et n°438).

   5. LE NOM D UN GROUPE N AVAIT PAS DE CLASSE. Il etait un <span> nu, donc
      impossible a viser sans viser tous les <span> de la barre. Il en a
      une, et elle ne fait qu une chose : lui permettre de RETRECIR
      (min-width:0) pour que le chevron reste a sa place. Il ne prend ni
      nowrap ni ellipse : un nom de groupe coupe sans title est
      precisement ce que la charte interdit ; il passe donc a la ligne.
   ==================================================================== */

/* ---- 1 et 2 · la ligne de resultat, et celle qu on a choisie ---- */
.suche-zeile{width:100%;box-sizing:border-box;min-height:var(--tap);
 border-radius:var(--r-m);padding:var(--sp-2) var(--sp-3);gap:var(--sp-3);
 font-size:var(--t-text);font-weight:var(--fw-text)}
.suche-zeile>span{min-width:0}
.suche-zeile b{font-size:var(--t-text);font-weight:var(--fw-stark);
 color:var(--tinte);line-height:var(--lh-eng)}
.suche-zeile .fns{font-size:var(--t-klein);color:var(--tx-body)}
.suche-zeile .suche-pfeil{color:var(--tx-body);flex:0 0 auto}
.suche-zeile-aktiv{background:var(--akzent-weich);border-color:var(--akzent)}
.suche-zeile-aktiv b,.suche-zeile-aktiv .suche-pfeil{color:var(--tinte)}
.suche-zeile-aktiv .fns{color:var(--tx-body)}
/* LA MESURE A CORRIGE CETTE REGLE AVANT QU ELLE N ENTRE.
   Ecrite d abord sur la seule classe, elle etait VERTE en clair et MUETTE
   en sombre : la sonde lisait la meme couleur de fond sur la ligne choisie
   et sur ses voisines. La cause est une regle de theme deja posee,
   [data-theme=dark] .team-pill (0,2,0), plus specifique que .suche-zeile-aktiv
   (0,1,0) — le defaut que ce bloc venait corriger se rouvrait donc tout
   seul des qu on eteignait la lumiere. Voici sa jumelle, a specificite
   egale et plus bas dans la feuille. Les jetons, eux, s inversent : on ne
   reecrit pas une couleur, on redit le role. */
[data-theme=dark] .suche-zeile-aktiv{background:var(--akzent-weich);border-color:var(--akzent)}
/* L icone du resultat : une taille de l echelle, pas une valeur au jugé. */
.suche-zeile .suche-ic{font-size:var(--t-titel);line-height:1;flex:0 0 auto}

/* ---- 2 bis · LE CHAMP DE LA LOUPE N ETAIT PAS UNE CIBLE DECLAREE ----
   La regle universelle des 44 px du bloc telephone nomme
   button,[role=button],.btn,.chip … — pas un input. Mesure sur .inp a
   375 px : aucun min-height. Sa hauteur REELLE vient de son rembourrage et
   de sa taille de texte, donc d un calcul qu aucune garde ne tient : le
   jour ou l un des deux bouge, la cible retrecit sans que rien ne le dise.
   Le champ de la loupe la declare, et pour lui seul — .inp sert toute la
   maison. */
.suche-feld{min-height:var(--tap)}

/* ---- 3 · la liste suit le retrait de ses voisins ---- */
.modal>.suche-treffer{margin-left:22px;margin-right:22px;
 margin-top:var(--sp-2);margin-bottom:var(--sp-5)}

/* ---- 4 · l en-tete de la loupe reste sous la main ---- */
.suche-modal>.modal-h{position:sticky;top:0;z-index:3}

/* ---- 5 · le nom d un groupe peut retrecir, il ne se coupe pas ---- */
.side-grp-name{min-width:0;overflow-wrap:break-word}

@media(max-width:560px){
 /* Le meme retrait que .modal>.inp et .modal>.hint au meme endroit. */
 .modal>.suche-treffer{margin-left:12px;margin-right:12px}
}
@media(max-width:430px){
 /* Le pouce d abord : la ligne respire, et le sous-titre garde sa taille —
    on ne retrecit pas un texte parce que l ecran retrecit. */
 .suche-zeile{padding:var(--sp-3);gap:var(--sp-2)}
}
/* ---- fin ANKER-P3-COQUE ---- */

/* ---- F1-CHECKLISTE-ANR · 29.09.2026 · Wortlaut 246 et 247 : une Checkliste
        par A-Nummer, la section de l Auftrag, et ce que le plan apporte mis
        en avant. Jetons de P0 seulement : aucune couleur en dur, le mode
        sombre suit les jetons. ---- */
/* Le choix de l A-Nummer, au-dessus de la Checkliste : une carte comme les
   autres panneaux, et la place du bouton de fermeture reservee a droite. */
.phc-anr{position:relative;display:grid;gap:var(--sp-3);
 background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie);
 border-radius:var(--r-m);box-shadow:var(--sh-2);margin-bottom:var(--sp-3);
 padding:var(--sp-4);padding-right:calc(var(--sp-4) + var(--tap))}
.phc-anr-t{font-size:var(--fs-sm);max-width:var(--lese)}
.phc-anr-l{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.phc-anr-l>.chip-pick{min-height:var(--tap);padding-left:var(--sp-3);padding-right:var(--sp-3)}
/* Le bandeau de la section qui s applique : pastille et firme sur une ligne. */
.ckl-auftrag{flex-wrap:wrap;gap:var(--sp-2)}
/* Le SOLL et le personnel planifies, en gras ; une section qui tombe se lit
   « entfaellt », attenue — ce n est pas un manque, ce n est pas un fait. */
.ckl-fett{font-weight:700}
.ckl-entf{color:var(--st-neutral);font-style:italic}
@media(max-width:430px){
 .phc-anr{padding:var(--sp-3);padding-right:calc(var(--sp-3) + var(--tap))}
 .phc-anr-l>.chip-pick{width:100%;justify-content:flex-start}
}
/* ---- fin F1-CHECKLISTE-ANR ---- */

/* ---- F1-BAUSTELLE-EIGENTUM · 30.09.2026 · Wortlaut 254 : le Baustellenkasten
        dit a qui est la Massnahme, pour tous ses jours. L etat se lit dans sa
        pastille ; les trois choix et le champ de la firme font 44 px de haut,
        et la firme passe sous son libelle sur un telephone. ---- */
.bei{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.bei-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.bei-titel{font-weight:800;color:var(--tx-body)}
.bei-wahl{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.bei-wahl>.chip-pick{min-height:var(--tap);padding-left:var(--sp-3);padding-right:var(--sp-3)}
.bei-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.bei-label{flex:0 0 auto;font-weight:800;min-width:11ch;color:var(--tx-body)}
.bei-wert{min-width:0;overflow-wrap:break-word}
.bei-zeile .gf{flex:1 1 180px;min-width:0}
.bei-zeile .inp{min-height:var(--tap)}
/* 01.10.2026 · registre flex-zeilen (Wortlaut 308) — LE SCHICHT-DETAIL REÇOIT
   SES PLANCHERS. .sd-wert et les champs de .sd-neu portaient un min-width:0
   écrit, qui retire le plancher naturel : à côté d'un bouton, au téléphone,
   la phrase pouvait descendre à la largeur d'une lettre. Le mot long se coupe
   toujours (overflow-wrap), mais la colonne ne s'écrase plus. */
.sd-zeile .sd-wert{min-width:6ch}
.sd-neu .inp{min-width:12ch}
/* 01.10.2026 · Wortlaut 293 — la ligne d'un jour du Kasten. Mesuré au
   navigateur : chaque champ est enveloppé dans un .gf en display:block, qui
   prenait TOUTE la largeur (672 px pour un champ de 110 px) ; heure, Kunde,
   A-Nr. et numéros s'empilaient un par ligne. L'enveloppe suit désormais son
   champ ; le Kunde prend la place qui reste ; sous 600 px une colonne. */
/* (01.10 soir, Wortlaut 311) Chaque champ vit dans une case .k2-feld qui porte
   son étiquette : l'enveloppe .gf suit la case. */
.k2-feld{display:inline-flex;flex-direction:column;gap:3px;min-width:0;flex:0 1 150px}
.k2-feld::before{content:attr(data-l);font-size:var(--fs-xxs);font-weight:var(--fw-zahl);letter-spacing:.06em;
  text-transform:uppercase;color:var(--tx-muted);padding-left:2px;line-height:1.2}
.k2-feld>.gf,.k2-feld>.gf>.k2-in,.k2-feld .k2-in{width:100%;min-width:0}
.k2-feld-gross{flex:1 1 220px}
.k2-dayh{align-items:flex-end}
.k2-dayh>.k2-dn,.k2-dayh>.wchip,.k2-dayh>.linkbtn{align-self:center}
.k2-rech{align-items:flex-end;gap:var(--sp-2)}
.k2-rech>.k2-rech-t{display:none}
.k2-rech>.k2-feld{flex:1 1 150px;max-width:230px}
.k2-logi{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin:var(--sp-2) 0}
.k2-logi>.k2-feld{flex:1 1 260px}
.k2-strip.k2-zusatz{background:var(--flaeche-tief);border:1px solid var(--linie-weich);border-radius:12px;margin:var(--sp-2) 0;padding:var(--sp-2) var(--sp-3)}
.k2-zusatz .linkbtn{margin-left:auto;border:1px solid var(--linie-weich);border-radius:999px;padding:0 14px;min-height:36px;background:var(--flaeche-hoch);font-weight:var(--fw-stark)}
@media (max-width:600px){
  .k2-dayh>.k2-feld{flex:1 1 calc(50% - 8px)}
  /* l'heure et l'A-Nr. partagent une ligne ; le Kunde, plus long, passe dessous. */
  .k2-dayh>.k2-feld-gross{flex-basis:100%;order:5}
  .k2-dayh>.linkbtn,.k2-dayh>button{order:6}
  /* Les bandeaux du corps : l'icône reste À CÔTÉ de son champ (elle tombait
     seule sur sa ligne, l'orphelin que l'étalon nomme). */
  .k2-strip:not(.k2-zusatz):not(.st-banner){display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:10px;row-gap:var(--sp-2)}
  .k2-strip:not(.k2-zusatz):not(.st-banner)>.k2-rechnr{max-width:none}
  /* Les sept jours tiennent sur une ligne, 44 px chacun. */
  .k2-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;padding-left:var(--sp-2);padding-right:var(--sp-2)}
  .k2-days>.daychip{width:auto;min-width:0;min-height:var(--tap);padding:0}
  .k2-rech>.k2-feld{flex:1 1 calc(50% - 8px);max-width:none}
  .k2-rech>.k2-feld:first-of-type{flex-basis:100%}
  .k2-logi>.k2-feld{flex-basis:100%}
  .k2-feld .k2-in{min-height:var(--tap)}
  .k2-zusatz .linkbtn{margin-left:0;flex:1 1 100%;min-height:var(--tap)}
}
/* L'en-tête du Kasten garde le nom lisible : il passe à la ligne plutôt que
   d'écraser le nom du chantier, et le choix Eigentum prend sa propre ligne
   quand la place manque (mesuré à 800 px : le nom tombait à « Baustellen-Nan »). */
.k2-head{flex-wrap:wrap;row-gap:var(--sp-2)}
.k2-head>.k2-name-edit{flex:1 1 260px;min-width:0}
.k2-eigentum{display:flex;flex:0 1 auto;min-width:0;order:2}
@media (max-width:1100px){.k2-eigentum{flex:1 1 100%;order:10;padding-left:14px}}
/* 01.10.2026 · Wortlaut 293 : le choix Eigentum, compact, dans l'en-tête du Kasten. */
.bei-kompakt{flex-direction:row;flex-wrap:wrap;align-items:center;gap:var(--sp-2);flex:0 1 auto}
.bei-kompakt .bei-titel{font-size:var(--fs-xs);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.bei-seg{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:var(--bd-soft);border:1px solid ${C.line}}
.bei-seg-b{min-height:36px;padding:0 14px;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer;transition:background .15s,color .15s,box-shadow .15s}
.bei-seg-b:hover{background:var(--flaeche-hoch)}
.bei-seg-b.on{background:${C.primSoft};color:${C.ink};box-shadow:var(--sh-1)}
.bei-seg-b:focus-visible{outline:2px solid ${C.prim};outline-offset:2px}
.bei-firma .bei-firma-f{min-height:36px;width:16ch}
.bei-folge-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:430px){.bei-seg{width:100%}.bei-seg-b{flex:1 1 0;min-height:var(--tap)}.bei-firma,.bei-firma .bei-firma-f{width:100%}}
/* 01.10.2026 · KastenAuftrag : Kunde, Vorlage et numéros du donneur d'ordre, au Kasten. */
.kauf{min-width:0;flex:1 1 auto}
.kauf>summary{cursor:pointer;list-style:none;min-height:var(--tap)}
.kauf>summary::-webkit-details-marker{display:none}
.kauf-pfeil{margin-left:auto;color:var(--tx-muted);transition:transform .15s}
.kauf:not([open]) .kauf-pfeil{transform:rotate(-90deg)}
.kauf-b{margin-top:var(--sp-2)}
.kauf-eingebettet .kauf-b{margin-top:0}
/* La grille : deux colonnes au bureau, l'étiquette au-dessus de la valeur. */
.kauf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-3) var(--sp-4)}
.kauf-feld{display:flex;flex-direction:column;gap:6px;min-width:0;padding:10px 12px;border-radius:12px;background:var(--flaeche-hoch);border:1px solid var(--bd-soft);transition:border-color .15s,box-shadow .15s}
.kauf-feld:focus-within{border-color:${C.prim};box-shadow:var(--ring)}
.kauf-feld.breit{grid-column:1 / -1}
.kauf-lbl{display:flex;align-items:center;gap:6px;font-size:var(--fs-xs);font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--tx-muted)}
.kauf-wert{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.kauf-wert .gf,.kauf-wert>.inp{flex:1 1 100%;min-width:0}
.kauf-wert .inp{min-height:var(--tap);width:100%}
.kauf-plan{font-weight:700;color:var(--tx-body);overflow-wrap:break-word}
.kauf-leer{color:var(--tx-muted);font-size:var(--fs-sm)}
.kauf-mini{font-size:var(--fs-xs);color:var(--tx-muted)}
.kauf-kunde-f{flex:1 1 100%}
/* L'explication derrière une ⓘ : infobulle au survol et au focus. */
.kauf-info{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:999px;font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted);cursor:help;text-transform:none;letter-spacing:0}
.kauf-info:hover,.kauf-info:focus-visible{color:var(--tx-body);background:${C.primPale};outline:none}
.kauf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:600px){.kauf-grid{grid-template-columns:minmax(0,1fr)}.kauf-feld.breit{grid-column:auto}.kauf-wert .bei-seg{width:100%}.kauf-wert .bei-seg-b{flex:1 1 auto;min-width:0;min-height:var(--tap);padding:0 8px}}
.bei-fehler{background:${C.redSoft};color:${C.red};border-radius:10px;padding:10px 12px;font-size:var(--fs-sm);font-weight:700;overflow-wrap:break-word}
@media(max-width:430px){
 .bei-wahl>.chip-pick{width:100%;justify-content:flex-start}
 .bei-zeile .gf{flex-basis:100%}
}
/* ---- fin F1-BAUSTELLE-EIGENTUM ---- */

/* ---- F1-PDF-ANSICHT · 30.09.2026 · Wortlaut 258 : les pages du vrai PDF,
        peintes dans le panneau avant le telechargement. Une page prend la
        largeur du panneau, jamais plus ; les deux gestes font 44 px, et
        passent l un sous l autre sur un telephone. ---- */
.dka-pdf{display:flex;flex-direction:column;gap:var(--sp-2)}
.dka-pdf-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.dka-pdf-kopf>h4{flex:1 1 200px;margin:0}
.dka-pdf-kopf>button{min-height:44px}
.dka-pdf-seiten{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-2);background:${C.lineSoft};border-radius:10px}
.dka-pdf-seite{display:block;width:100%;max-width:100%;height:auto;background:${C.card};border:1px solid ${C.line};border-radius:4px}
@media(max-width:430px){
 .dka-pdf-kopf>button{width:100%}
 .dka-pdf-seiten{padding:0}
}
/* ---- fin F1-PDF-ANSICHT ---- */

/* ---- F1-UNTERSCHRIFT · 30.09.2026 · Wortlaut 260 : on signe dans l app, et
        toujours aussi sur le papier. Au-dessus de la ligne, le trait d une
        personne, son nom et l heure ; un pad par zone, ses gestes a 44 px.
        Le trait est fonce sur fond transparent : en mode sombre il s inverse,
        sinon il disparaitrait dans le fond. ---- */
.dka-sign-bild{display:block;max-width:100%;height:auto;max-height:64px;object-fit:contain}
[data-theme=dark] .dka-sign-bild{filter:invert(1)}
.dka-sign-wer{display:block;color:${C.body};overflow-wrap:break-word}
.dka-zone{flex-wrap:wrap;gap:var(--sp-2)}
.dka-zone>button{min-height:44px}
.dka-pad{flex:1 1 100%;display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.dka-pad-name{display:flex;flex-direction:column;gap:var(--sp-1)}
.dka-pad-name .inp{min-height:var(--tap)}
.dka-pad-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.dka-pad-akt>button{min-height:44px}
@media(max-width:430px){
 .dka-zone>button,.dka-pad-akt>button{width:100%}
}
/* ---- fin F1-UNTERSCHRIFT ---- */

/* ---- L4-VERTRAUENSDOSSIER · 01.10.2026 · concept LN digital, palier 2 : le
        responsable de collecte est choisi a part des lecteurs (section 3.4).
        Le bloc est un encadre SOUS la liste des destinataires, separe par un
        filet : les cases du dessus disent QUI RECOIT, ce choix dit QUI REPOND,
        et les coller ferait lire les deux comme une seule liste.
        Aucune couleur en dur, aucun !important ; une colonne sous 430 px, et
        le champ de choix tient la cible de 44 px (charte 4B).
        LE REMBOURRAGE S AJOUTE A LA HAUTEUR si la boite ne le dit pas :
        box-border est declare, parce qu un rembourrage ajoute a la hauteur a
        deja coute un defaut (voir la memoire de la maison). ---- */
.dka-sammel{box-sizing:border-box;display:flex;flex-direction:column;gap:var(--sp-2);
 margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px solid ${C.line}}
.dka-sammel>h5{margin:0;font-size:var(--fs-md);color:${C.ink}}
.dka-sammel select.inp{min-height:var(--tap);width:100%;max-width:420px}
@media(max-width:430px){
 .dka-sammel select.inp{max-width:none}
}
/* ---- fin L4-VERTRAUENSDOSSIER ---- */

/* ---- L2-LNW-BEARBEITEN · 30.09.2026 · Wortlaut 263 : le Leistungsnachweis
        vorbereitet se corrige a la main avant l envoi. Une grille de champs
        qui passe a une colonne sous 430 px, un tiroir par feuille, et des
        cibles de 44 px. Une colonne que le bureau du donneur d ordre remplit
        n est pas un champ grise : elle porte son motif a la place (S38).
        Aucune couleur en dur : tout vient des jetons du theme. ---- */
.lnwb{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-3);
 border:1px solid ${C.line};border-radius:12px;background:${C.paper};min-width:0}
.lnwb-kopf{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
.lnwb-kopf h4{margin:0;font-size:var(--fs-md);color:${C.ink}}
.lnwb-hinweis{margin:0;color:${C.slate};font-size:var(--fs-xs);overflow-wrap:break-word}
.lnwb-leer{margin:0;color:${C.slate2};font-size:var(--fs-xs)}
.lnwb-warn{margin:0;color:${C.amber};font-size:var(--fs-sm);overflow-wrap:break-word}
.lnwb-refus{padding:var(--sp-2);border-radius:8px;background:${C.redSoft};
 color:${C.red};font-size:var(--fs-sm);overflow-wrap:break-word}
.lnwb-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.lnwb-gruppe h5{margin:0;font-size:var(--fs-sm);color:${C.ink}}
.lnwb-felder{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
 gap:var(--sp-2);min-width:0}
.lnwb-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.lnwb-label{display:flex;align-items:center;gap:var(--sp-1);flex-wrap:wrap;
 color:${C.slate};font-size:var(--fs-xs);overflow-wrap:break-word}
.lnwb-eingabe{display:flex;align-items:center;gap:var(--sp-1);min-width:0}
.lnwb-eingabe .inp{flex:1 1 auto;min-width:0;min-height:var(--tap)}
.lnwb-zurueck{min-height:var(--tap);min-width:var(--tap);padding:0 var(--sp-2)}
.lnwb-gesperrt{gap:var(--sp-1)}
.lnwb-grund{color:${C.slate2};font-size:var(--fs-xs);overflow-wrap:break-word}
.lnwb-tab{border:1px solid ${C.line};border-radius:10px;background:${C.card};min-width:0}
.lnwb-tab>summary{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 min-height:var(--tap);padding:var(--sp-2);cursor:pointer;color:${C.ink};
 font-size:var(--fs-sm);font-weight:600}
.lnwb-zeile{display:flex;flex-direction:column;gap:var(--sp-2);
 padding:var(--sp-2);border-top:1px solid ${C.line};min-width:0}
.lnwb-zeile-leer{background:${C.lineSoft}}
.lnwb-z-kopf{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 color:${C.slate};font-size:var(--fs-xs)}
.lnwb-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.lnwb-akt>button{min-height:44px}
.lnwb-zu{gap:var(--sp-2)}
@media(max-width:430px){
 .lnwb-felder{grid-template-columns:1fr}
 .lnwb-akt>button{width:100%}
}
/* ---- L3-LN-POSTFACH · 30.09.2026 · Wortlaut 266 : le
        Leistungsnachweis-Postfach. Trois lectures, des filtres partages, une
        ligne par dossier et un apercu a cote sur ordinateur. Sous 900 px
        l apercu passe SOUS la liste ; sous 390 px tout tient en une colonne
        (clause 228). Cibles de 44 px, focus visible, aucune couleur en dur :
        tout vient des jetons du theme, en clair comme en sombre. ---- */
.lnp{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-3);
 border:1px solid ${C.line};border-radius:12px;background:${C.paper};min-width:0}
.lnp-klein{padding:var(--sp-2);border:0;background:transparent}
.lnp-sichten,.lnp-achsen{min-width:0}
.lnp-sichten button,.lnp-achsen button{min-height:var(--tap)}
.lnp-hinweis{margin:0;color:${C.slate};font-size:var(--fs-xs);overflow-wrap:break-word}
.lnp-warn{margin:0;padding:var(--sp-2);border-radius:8px;background:${C.amberSoft};
 color:${C.amber};font-size:var(--fs-xs);overflow-wrap:break-word}
.lnp-refus{padding:var(--sp-2);border-radius:8px;background:${C.redSoft};
 color:${C.red};font-size:var(--fs-sm);overflow-wrap:break-word}
.lnp-zahlen{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2);min-width:0}
.lnp-zahl{display:inline-flex;align-items:baseline;gap:var(--sp-1);
 color:${C.slate};font-size:var(--fs-xs)}
.lnp-zahl b{font-size:var(--fs-md);color:${C.ink};font-variant-numeric:tabular-nums}
.lnp-filter{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
 gap:var(--sp-2);min-width:0}
.lnp-filter .inp{min-height:var(--tap);min-width:0}
/* 01.10.2026 . la file des non attribues (decision 21-57 n29). Une case a
   cocher dans une barre de filtres faite de champs : elle prend la meme
   hauteur de touche que ses voisins, sinon elle flotte au milieu d une
   cellule de la grille et sa cible au doigt tombe sous le minimum. */
.lnp-nur{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);cursor:pointer}
.lnp-nur input{width:18px;height:18px;flex:none}
.lnp-liste{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.lnp-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 border:1px solid ${C.line};border-radius:10px;background:${C.card};padding:var(--sp-2)}
.lnp-g-kopf{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.lnp-g-kopf h5{margin:0;font-size:var(--fs-sm);color:${C.ink}}
.lnp-zeile{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;
 padding:var(--sp-2);border:1px solid ${C.line};border-radius:10px;background:${C.card}}
.lnp-zeile-an{border-color:${C.prim}}
.lnp-kopf{display:flex;align-items:baseline;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.lnp-titel{font-weight:700;color:${C.ink};text-align:left;min-height:var(--tap);
 overflow-wrap:break-word}
.lnp-nr{color:${C.slate2};font-size:var(--fs-xs);font-variant-numeric:tabular-nums}
.lnp-meta,.lnp-lage{display:flex;flex-wrap:wrap;gap:var(--sp-1);min-width:0}
.lnp-naechste{display:flex;flex-wrap:wrap;gap:var(--sp-2);color:${C.slate};
 font-size:var(--fs-xs);overflow-wrap:break-word}
.lnp-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.lnp-akt>button{min-height:44px}
.lnp-form{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-2);border-top:1px solid ${C.line}}
.lnp-felder{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
 gap:var(--sp-2);min-width:0}
.lnp-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.lnp-feld .inp{min-height:var(--tap);min-width:0}
.lnp-breit{grid-column:1/-1}
.lnp-label{color:${C.slate};font-size:var(--fs-xs);overflow-wrap:break-word}
.lnp-erwartungen{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.lnp-erwartung{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);
 min-width:0;padding:var(--sp-1) var(--sp-2);border:1px solid ${C.line};
 border-radius:8px;background:${C.card};font-size:var(--fs-xs)}
.lnp-vorschau{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-2);border:1px solid ${C.line};border-radius:10px;background:${C.card}}
.lnp-v-kopf{display:flex;align-items:center;justify-content:space-between;
 gap:var(--sp-2);flex-wrap:wrap;min-width:0;color:${C.ink};font-size:var(--fs-sm)}
.lnp-v-kopf>button{min-height:var(--tap)}
.lnp-v-pdf{width:100%;height:60vh;min-height:320px;border:1px solid ${C.line};
 border-radius:8px;background:${C.paper}}
/* L3b · 01.10.2026 : la tache de la file unique sur la ligne (section 8), la
   reference d une piece a cheval (decision 30), les propositions motivees et
   les points a verifier (section 9), la passerelle classique (section 12). */
.lnp-aufgabe,.lnp-uebergang,.lnp-pruefen{display:flex;flex-wrap:wrap;align-items:center;
 gap:var(--sp-1) var(--sp-2);min-width:0;color:${C.slate};font-size:var(--fs-xs);
 overflow-wrap:break-word}
.lnp-aufgabe>button{min-height:var(--tap)}
.lnp-uebergang,.lnp-pruefen{padding:var(--sp-2);border:1px solid ${C.line};
 border-radius:8px;background:${C.card}}
.lnp-referenz{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;
 padding:var(--sp-1) var(--sp-2);border:1px dashed ${C.line};border-radius:8px;
 color:${C.slate};font-size:var(--fs-xs);overflow-wrap:break-word}
.lnp-vorschlaege{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.lnp-vorschlag{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);
 min-width:0;font-size:var(--fs-xs);overflow-wrap:break-word}
.lnp-vorschlag>button{min-height:var(--tap)}
@media(min-width:900px){
 /* L APERCU A COTE, SUR ORDINATEUR (concept, section 3). */
 .lnp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);
  grid-auto-rows:min-content;align-items:start;column-gap:var(--sp-3)}
 .lnp>*{grid-column:1}
 .lnp-vorschau{grid-column:2;grid-row:1/-1;position:sticky;top:var(--sp-2)}
}
@media(max-width:390px){
 .lnp-filter,.lnp-felder{grid-template-columns:1fr}
 .lnp-akt>button{width:100%}
 .lnp-v-pdf{height:50vh;min-height:240px}
}

/* La cellule que le vordruck laisse blanche par regle : elle n est pas un
   manque, donc elle ne porte ni le mot ni la couleur du manque. */
.dka-frei{background:${C.lineSoft}}
.dka-zeile-leer td{background:${C.lineSoft}}
/* ---- fin L2-LNW-BEARBEITEN ---- */

/* ---- F1-DOKUMENT-AUSGANG · 29.09.2026 · Wortlaut 248 : la piece sort,
        telechargee, imprimee, par WhatsApp ou par l app. La liste des
        personnes du plan porte une case par personne qui a acces a l app ;
        la case fait 44 px de haut, comme toute cible de la maison. ---- */
.dka-empf li{justify-content:space-between}
.dka-empf-zeile{display:inline-flex;align-items:center;gap:var(--sp-2);
 min-height:var(--tap);cursor:pointer}
.dka-empf-zeile>input{width:20px;height:20px;accent-color:var(--fokus);margin:0}
@media(max-width:430px){
 .dka-empf li{justify-content:flex-start}
}
/* ---- fin F1-DOKUMENT-AUSGANG ---- */

/* ===================================================================
   == ANKER-Z5-BUEROKALENDER == LE MOIS DU BUREAU, UNE CASE PAR JOUR
   29.09.2026 — clause 227 du Wortlaut (update 17 bis), section 4C.

   CE QUE CE BLOC HABILLE. La seconde option de saisie des heures de
   bureau : le calendrier du mois d un salarie, prerempli par son contrat
   et par les feries de la maison, ou un clic pose une ABSENCE.
   (src/modules/lohn/components/BueroKalender.jsx)

   CE QU IL NE FAIT PAS, ET C EST LA REGLE. Il ne peint AUCUN statut sur
   une case. Une case est un bouton ; un bouton ne dit jamais un etat
   (charte 4B.6, « faux vert du pictogramme »). Ce qu une case a de
   colore, c est son FOCUS et son clic — des etats d interaction, pas des
   faits. Le fait vit dans la pastille .wchip que la case contient, et
   cette pastille lit les jetons de statut poses par P0.

   POURQUOI UNE CASE DESACTIVEE NE PALIT PAS. La norme des boutons fait
   tomber un controle desactive a opacity .45. Une case de week-end ou une
   journee deja saisie a la main est desactivee — mais elle PORTE un fait
   qu on doit lire : des heures, un nom d etat, une source. La faire palir
   rendrait la moitie du mois illisible et baisserait au passage tous ses
   contrastes sous le seuil. Le refus est donc porte par le title (S38) et
   par le curseur, jamais par l encre.

   Jetons seulement, aucune couleur en dur, aucune cascade forcee, aucun
   degrade neuf. Media query en FIN de bloc : le telephone garde le
   dernier mot, et sous 430 px la grille de sept devient UNE colonne ou
   chaque case porte son propre jour de semaine.

   (29.09.2026 · Z4 — « aucune cascade forcee » DIT LA MEME CHOSE SANS
   L ECRIRE, et c est voulu. Le plafond de la maison se compte par un grep
   sur ce fichier : la garde du bloc D1 releve le mot depuis son marqueur
   jusqu a la FIN du fichier, donc a travers tout ce qui a ete pose apres
   lui. Le mot en toutes lettres dans une phrase qui affirme son absence
   se comptait comme une cascade de plus — un faux rouge, et le genre qui
   pousse a elargir la garde au lieu de la servir. La garde du D1 est
   elle-meme ecrite de cette facon, pour cette raison exactement.)

   Garde : src/modules/lohn/__tests__/z5-buero-kalender.test.jsx
   =================================================================== */
.bk{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.bk-kopf{position:sticky;top:0;z-index:12;display:flex;align-items:flex-start;
 gap:var(--sp-3);padding:var(--sp-2) 0;background:var(--grund);
 border-bottom:1px solid var(--linie-weich)}
.bk-kopf-t{display:flex;flex-direction:column;gap:2px;min-width:0}
.bk-kopf-t b{font-size:var(--t-kopf);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);color:var(--tinte)}
.bk-kopf-s{font-size:var(--t-klein);color:var(--tx-muted);
 line-height:var(--lh-text);max-width:var(--lese)}
.bk-kopf-a{margin-left:auto;display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
.bk-ma{min-height:var(--tap);max-width:260px}

/* L outil : ce qu un clic va poser. Une barre basse, pas une carte — elle
   commande la grille, elle ne rivalise pas avec elle. */
.bk-werkzeug{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);
 padding:var(--sp-2) var(--sp-3);background:var(--flaeche-tief);
 border:1px solid var(--linie-weich);border-radius:var(--r-m)}
.bk-wz-t{font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.06em;
 text-transform:uppercase;color:var(--tx-muted)}
.bk-werkzeug .chip-pick{min-height:var(--tap);padding-left:12px}

/* Ce que l ecran ne sait pas encore, dit franchement — et lisible : ton de
   statut sur sa propre surface, jamais une encre de statut sur une coque. */
.bk-warn{display:flex;gap:var(--sp-2);margin:0;padding:var(--sp-2) var(--sp-3);
 border-left:3px solid var(--st-warn);border-radius:var(--r-s);
 background:var(--st-warn-fl);color:var(--st-warn);
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-text)}

.bk-wtage{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));
 gap:var(--sp-1);padding:0 2px}
.bk-wtag{font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.06em;
 text-transform:uppercase;color:var(--tx-muted);text-align:center}

/* La grille PORTE le clavier : un bouton desactive ne recoit pas le focus,
   et une case de week-end l est toujours. Son anneau se voit donc. */
.bk-gitter{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));
 gap:var(--sp-1);min-width:0}
.bk-gitter:focus-visible{outline:2px solid var(--fokus);outline-offset:2px;
 border-radius:var(--r-s)}
.bk-luecke{min-height:0}

.bk-tag{display:flex;flex-direction:column;align-items:flex-start;gap:4px;
 min-height:84px;min-width:0;padding:var(--sp-2);text-align:left;
 background:var(--flaeche);color:var(--tinte);
 border:1px solid var(--linie);border-radius:var(--r-s);
 font-family:inherit;font-size:var(--t-klein);font-weight:var(--fw-text);
 line-height:var(--lh-eng);cursor:pointer;
 transition:border-color var(--tr-fix),box-shadow var(--tr-fix),transform var(--tr-fix)}
.bk-tag:hover:not(:disabled){border-color:var(--akzent);box-shadow:var(--sh-2);
 transform:translateY(-1px)}
.bk-tag:active:not(:disabled){transform:translateY(0) scale(.985)}
.bk-tag:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.bk-tag:disabled{cursor:not-allowed;transform:none;box-shadow:none}
/* Le repere du clavier suit le doigt, pas le fait. */
.bk-fokus{border-color:var(--fokus);box-shadow:0 0 0 2px var(--akzent-weich)}
/* Un jour sans travail rentre : surface basse, jamais une couleur d alerte. */
.bk-frei{background:var(--flaeche-tief);color:var(--tx-muted)}
/* Une case dont le contrat ne dit pas les heures porte un lisere — et elle
   l ECRIT aussi dans .bk-tag-std : le lisere ne parle jamais tout seul. */
.bk-ohne-soll{border-color:var(--st-warn)}
/* Ce qui vient d un clic de cette session se distingue de ce qui vient du
   magasin : un filet d accent, la marque de la maison, pas un statut. */
.bk-geklickt{border-left:3px solid var(--akzent)}
.bk-tag-kopf{display:flex;align-items:baseline;gap:6px;width:100%}
.bk-tag-wt{display:none;font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.06em;color:var(--tx-muted)}
.bk-tag-n{font-size:var(--t-text);font-weight:var(--fw-zahl);
 font-variant-numeric:tabular-nums;color:var(--tinte)}
.bk-tag .wchip{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bk-tag-frei{font-size:var(--t-mikro);color:var(--tx-muted)}
.bk-tag-std{font-variant-numeric:tabular-nums;font-weight:var(--fw-stark);color:var(--tx-body)}
.bk-tag-q{font-size:var(--t-mikro);color:var(--tx-muted);max-width:100%;
 overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.bk-legende{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center}
.bk-lg{display:inline-flex;min-width:0}
.bk-summe{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-4);padding:var(--sp-3);
 background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-m)}
.bk-sz{font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-text)}
.bk-sz b{font-size:var(--t-kopf);font-weight:var(--fw-zahl);
 font-variant-numeric:tabular-nums;color:var(--tinte);margin-right:4px}
.bk-hinweis{font-size:var(--t-klein);color:var(--tx-muted);
 line-height:var(--lh-text);max-width:var(--lese)}

/* ---- LE TELEPHONE GARDE LE DERNIER MOT ---- */
@media(max-width:430px){
 .bk-kopf{flex-direction:column;align-items:stretch;gap:var(--sp-2);
  padding-left:var(--sicher-links);padding-right:var(--sicher-rechts)}
 .bk-kopf-a{margin-left:0}
 .bk-ma{max-width:none;width:100%}
 .bk-werkzeug{padding:var(--sp-2)}
 .bk-werkzeug .chip-pick{flex:1 1 auto;justify-content:center}
 /* UNE COLONNE. La semaine ne se lit plus en grille : chaque case porte
    donc son propre jour de semaine, et les cases vides disparaissent. */
 .bk-wtage{display:none}
 .bk-luecke{display:none}
 .bk-gitter{grid-template-columns:minmax(0,1fr)}
 .bk-tag{flex-direction:row;align-items:center;flex-wrap:wrap;
  min-height:var(--tap);gap:var(--sp-2)}
 .bk-tag-kopf{width:auto}
 .bk-tag-wt{display:inline}
 .bk-tag-std{margin-left:auto}
 .bk-tag-q{flex:1 1 100%}
 .bk-summe{flex-direction:column;gap:var(--sp-2)}
}
/* ---- fin ANKER-Z5-BUEROKALENDER ---- */
/* ============================================================
   == ANKER-Z2-ZEITERFASSUNG == L ECRAN DE LA SAISIE DES HEURES (.ze-*)
   29.09.2026 — Z2 de la phase C bis, clause 226 ; clause 228 et section 4C
   pour le rendu.

   CE BLOC NE POSE AUCUN JETON. Un seul agent ecrit les jetons de ce fichier
   (P0, bloc ANKER-P0-SPRACHE) ; celui-ci ne fait que les CITER. Chaque
   couleur vient donc d un role, et le theme sombre suit sans qu une seule
   regle sombre soit ecrite ici : c est la regle 10.3 de docs/DESIGN-PREMIUM.md,
   et c est ce qui distingue une regle corrigee d une regle recouverte.

   CE QU IL TIENT, POINT PAR POINT (clause 228).
    · Telephone (<= 430 px) : UNE colonne — le tableau se replie en CARTES,
      une personne par carte, chaque cellule portant son intitule par
      data-label ; en-tete et filtres COLLANTS ; actions de bas d ecran au
      pouce ; cibles de 44 px (--tap) ; zones sures citees ; aucun
      defilement horizontal de la page (c est l enveloppe .tbl-wrap qui
      defile au bureau, et plus rien a replier au telephone).
    · Ordinateur : largeur de lecture pour le texte suivi (--lese), densite
      choisie (--sp-3 dans une carte, --sp-4 entre deux), survol court,
      focus TOUJOURS visible — aucun outline:none n est pose ici.
    · Les deux themes sont complets parce que les roles le sont.
    · Un statut se lit dans sa PASTILLE (.wchip, deja normee par P0) ; aucune
      regle de ce bloc ne peint un bouton selon un etat (charte 4B point 6).
   AUCUN ACCENT GRAVE DANS CE FICHIER : styles.js est un GABARIT.
   ============================================================ */
.ze{display:flex;flex-direction:column;gap:var(--sp-4);color:var(--tinte);
 padding-left:var(--sicher-links);padding-right:var(--sicher-rechts)}
.ze-kopf{gap:var(--sp-3)}
.ze-kopf-t{min-width:0;flex:1 1 280px}
.ze-akt{gap:var(--sp-2)}

/* LES FILTRES COLLENT SOUS L EN-TETE. Sur un telephone, on descend une longue
   liste et on doit pouvoir la resserrer sans remonter la page. */
.ze-filter{position:sticky;top:0;z-index:4;display:flex;align-items:flex-end;
 gap:var(--sp-2);flex-wrap:wrap;background:var(--grund);
 border-bottom:1px solid var(--linie);padding:var(--sp-2) 0}
.ze-f{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);
 padding:0 var(--sp-3);border:1px solid var(--linie-stark);border-radius:var(--r-voll);
 background:var(--flaeche);color:var(--tinte);font-family:inherit;
 font-size:var(--t-klein);font-weight:var(--fw-text);line-height:var(--lh-eng);
 cursor:pointer;transition:border-color var(--tr-fix),background var(--tr-fix),
 box-shadow var(--tr-fix),transform var(--tr-fix)}
.ze-f:hover:not(:disabled){border-color:var(--akzent);box-shadow:var(--sh-2);transform:translateY(-1px)}
.ze-f:active:not(:disabled){transform:translateY(0) scale(.985)}
.ze-f:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.ze-f:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed}
.ze-f-an{border-color:var(--akzent);background:var(--akzent-weich);color:var(--tinte)}
/* Le COMPTE a sa propre pilule : il ne rentre pas dans la phrase, sinon la
   phrase cesse d etre une cle de dictionnaire (S74, 05.09). */
.ze-f-z{display:inline-flex;align-items:center;justify-content:center;min-width:22px;
 padding:0 6px;border-radius:var(--r-voll);background:var(--flaeche-tief);
 color:var(--tx-muted);font-size:var(--t-mikro);font-weight:var(--fw-zahl);
 font-variant-numeric:tabular-nums}
.ze-f-an .ze-f-z{background:var(--flaeche);color:var(--akzent-tx)}
.ze-f-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;flex:0 1 200px}
.ze-f-feld .inp{min-height:var(--tap)}

.ze-meldung{margin:0;padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 background:var(--st-info-fl);color:var(--st-info);font-size:var(--t-klein);
 line-height:var(--lh-text);max-width:var(--lese)}
.ze-warnung{margin:0;padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--t-klein);
 line-height:var(--lh-text);max-width:var(--lese)}

.ze-gitter{display:flex;flex-direction:column;gap:var(--sp-4)}
.ze-gruppe{display:flex;flex-direction:column;gap:var(--sp-3)}
.ze-gruppe-kopf{gap:var(--sp-3);flex-wrap:wrap}
.ze-gruppe-name{min-width:0;font-size:var(--t-kopf);font-weight:var(--fw-stark);
 overflow-wrap:break-word}
.ze-kasten{display:flex;flex-direction:column;gap:var(--sp-2);
 border-top:1px solid var(--linie-weich);padding-top:var(--sp-3)}
.ze-kasten-kopf{display:flex;align-items:center;gap:var(--sp-3);flex-wrap:wrap}
.ze-kasten-tag{font-size:var(--t-text);font-weight:var(--fw-stark);
 font-variant-numeric:tabular-nums;white-space:nowrap}
.ze-kasten-akt{margin-left:auto;display:flex;gap:var(--sp-2);flex-wrap:wrap}

/* LA DENSITE EST CHOISIE, PAS SUBIE. Au bureau, chaque colonne a sa part :
   c est ce qui fait qu un oeil retrouve la meme donnee d une ligne a l autre
   sans la chercher. Les parts sont en POUR CENT et non en pixels — une
   largeur fixe fabriquerait le defilement horizontal que la charte interdit.
   Sous 430 px, la media query de fin de bloc les remet toutes a auto. */
.ze-tbl-wrap{min-width:0}
.ze-tbl{width:100%;table-layout:auto}
.ze-tbl th,.ze-tbl td{vertical-align:top}
.ze-zeile{transition:background var(--tr-fix)}
.ze-zeile-offen{background:var(--flaeche-tief)}
.ze-person{text-align:left;min-width:0;width:16%}
.ze-plan{min-width:0;width:12%}
.ze-ist{min-width:0;width:22%}
.ze-abw{min-width:0;width:10%}
.ze-praesenz{min-width:0;width:18%}
.ze-durch{min-width:0;width:16%}
.ze-name{display:block;min-width:0;font-weight:var(--fw-stark);overflow-wrap:break-word}
.ze-chip{margin-top:var(--sp-1)}
.ze-funktion{display:block;font-size:var(--t-mikro);color:var(--tx-muted);
 text-transform:uppercase;letter-spacing:.04em}
.ze-kanal{display:block;margin-top:var(--sp-1);font-size:var(--t-mikro);
 color:var(--tx-muted);text-transform:uppercase;letter-spacing:.04em}
/* « nicht gemessen » n est pas un tiret muet : il se lit, et il se distingue
   d un zero (charte 4B point 9). */
.ze-unbekannt{display:inline-block;font-size:var(--t-klein);color:var(--tx-muted);
 font-style:italic}
.ze-zeit{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;min-width:0;
 border-radius:var(--r-s);padding:2px}
.ze-zeit:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* La case que le clavier VISE se voit — sinon les fleches deplacent un regard
   que personne ne suit. Un lisere, jamais une couleur d etat. */
.ze-zelle-an .ze-zeit{box-shadow:0 0 0 2px var(--fokus)}
.ze-inp{min-height:var(--tap);min-width:0;flex:0 1 auto}
.ze-mini{min-height:var(--tap);padding:0 var(--sp-3);font-size:var(--t-klein);
 white-space:nowrap}
.ze-n{display:inline-flex;align-items:center;justify-content:center;min-width:20px;
 min-height:20px;margin-left:var(--sp-2);padding:0 5px;border-radius:var(--r-voll);
 background:var(--st-gefahr);color:var(--st-voll-tx);font-size:var(--t-mikro);
 font-weight:var(--fw-zahl);font-variant-numeric:tabular-nums}
.ze-mehr{display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-2)}
.ze-detail{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 width:100%;padding:var(--sp-2);border:1px solid var(--linie);border-radius:var(--r-s);
 background:var(--flaeche-tief);font-size:var(--t-klein);line-height:var(--lh-text)}
.ze-detail-feld{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.04em;color:var(--tx-muted)}

.ze-historie{position:sticky;bottom:var(--sp-4);display:flex;flex-direction:column;
 gap:var(--sp-2);max-height:60vh;overflow-y:auto}
.ze-h4{margin:var(--sp-3) 0 0;font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.04em;color:var(--tx-muted)}
.ze-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;
 gap:var(--sp-2);font-size:var(--t-klein);line-height:var(--lh-text);
 max-width:var(--lese)}
.ze-liste li{min-width:0;overflow-wrap:break-word}
.ze-unten{gap:var(--sp-2)}

/* -- LE TELEPHONE GARDE LE DERNIER MOT : les media queries en FIN de bloc. -- */
@media(max-width:430px){
 .ze{gap:var(--sp-3)}
 .ze-filter{padding:var(--sp-2) 0;gap:var(--sp-2)}
 .ze-f,.ze-f-feld{flex:1 1 100%}
 .ze-kasten-akt{margin-left:0;width:100%}
 .ze-kasten-akt>button{flex:1 1 100%;min-height:var(--tap);justify-content:center}
 /* UNE COLONNE : le tableau devient une pile de cartes, une personne par
    carte. L en-tete disparait — chaque cellule porte son intitule par
    data-label — et plus rien ne depasse en largeur. */
 .ze-tbl,.ze-tbl tbody,.ze-tbl tr,.ze-tbl th,.ze-tbl td{display:block;width:auto}
 .ze-tbl thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .ze-tbl tr{border:1px solid var(--linie);border-radius:var(--r-m);
  background:var(--flaeche);box-shadow:var(--sh-2);padding:var(--sp-3);
  margin-bottom:var(--sp-3)}
 .ze-tbl td,.ze-tbl th{border:0;padding:var(--sp-2) 0;text-align:left}
 .ze-tbl td[data-label]::before{content:attr(data-label);display:block;
  font-size:var(--t-mikro);font-weight:var(--fw-stark);text-transform:uppercase;
  letter-spacing:.04em;color:var(--tx-muted);margin-bottom:var(--sp-1)}
 .ze-tbl td.num{text-align:left}
 .ze-zeit{width:100%}
 .ze-inp{flex:1 1 100%;width:100%}
 .ze-mini{width:100%;justify-content:center}
 .ze-mehr{width:100%}
 .ze-historie{position:static;max-height:none}
 .ze-unten{padding-bottom:calc(var(--sp-3) + var(--sicher-unten))}
}
/* ---- fin ANKER-Z2-ZEITERFASSUNG ---- */
/* == ANKER-D2-AUFGABE == l ecran Aufgabe-Panel (section 5, n 10 ; F6) ======
   Clause 228 : mobile responsive ET raffine sur ordinateur, dans le langage
   de docs/DESIGN-PREMIUM.md. Ce bloc ne cite QUE les jetons de role de P0 :
   aucune couleur litterale, donc le theme sombre suit sans qu une seule
   regle sombre soit ecrite ici (« un jeton corrige ne corrige que ce qui le
   cite »). Aucune cascade forcee (le mot ne s ecrit meme pas ici : les bancs
   voisins comptent le texte BRUT de la feuille, commentaires compris, et une
   phrase qui dit « il n y en a aucun » se compte comme un de plus — le piege
   que P0 avait deja paye), aucun degrade, aucune ombre au-dela de --sh-3.
   Les media queries sont EN FIN DE BLOC : le telephone garde le dernier mot.
   ---------------------------------------------------------------- */
.aufg{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.aufg-kopf{align-items:flex-end}
.aufg-kopf-akt{align-items:flex-end}
.aufg-suche{display:flex;flex-direction:column;gap:var(--sp-1);min-width:220px}
.aufg-suche .lbl{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.aufg-suche .inp{min-height:var(--tap);border-radius:var(--r-s)}

/* -- LES SIX FILTRES. Une rangee de choix discrets : le chip de la maison,
      sa cible au pouce, et son compteur en chiffres tabulaires. -- */
.aufg-filter{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center}
.aufg-filter .chip-pick{min-height:var(--tap);padding-left:var(--sp-3)}
.aufg-f-z{min-width:22px;padding:0 6px;border-radius:var(--r-voll);
 background:var(--flaeche-tief);color:var(--tx-muted);
 font-variant-numeric:tabular-nums;font-size:var(--t-mikro);
 font-weight:var(--fw-zahl);text-align:center}
.aufg-filter .chip-pick.on .aufg-f-z{background:var(--flaeche);color:var(--tinte)}
/* -- Les deux filtres qui se TAPENT : meme rangee, meme cible au pouce. -- */
.aufg-tf{display:flex;align-items:center;gap:var(--sp-2);min-width:0}
.aufg-tf .lbl{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted);
 white-space:nowrap}
.aufg-tf .inp{min-height:var(--tap);width:150px;border-radius:var(--r-s)}

.aufg-fehler{border:1px solid var(--st-gefahr);background:var(--st-gefahr-fl);
 color:var(--st-gefahr);border-radius:var(--r-s);padding:var(--sp-3);
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-text)}

/* -- LA GRILLE : la liste et le panneau, cote a cote sur ordinateur. -- */
.aufg-raster{display:grid;grid-template-columns:minmax(260px,360px) minmax(0,1fr);
 gap:var(--sp-4);align-items:start;min-width:0}
.aufg-liste-sp{min-width:0}
.aufg-detail-sp{min-width:0}

/* -- LA LIGNE : dense, et lisible d un coup. Le survol est court et ne
      remplace aucune information ; le focus porte l anneau de la maison. -- */
.aufg-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;
 gap:var(--sp-2)}
.aufg-z{display:flex;flex-direction:column;gap:var(--sp-1);width:100%;
 min-height:var(--tap);padding:var(--sp-3);text-align:left;cursor:pointer;
 background:var(--flaeche);border:1px solid var(--linie);
 border-left:3px solid var(--linie);border-radius:var(--r-m);
 color:var(--tinte);font-family:inherit;font-size:var(--t-text);
 box-shadow:var(--sh-1);transition:border-color var(--tr-fix),
 box-shadow var(--tr-fix),transform var(--tr-fix)}
.aufg-z:hover{border-color:var(--linie-stark);box-shadow:var(--sh-2);
 transform:translateY(-1px)}
.aufg-z:active{transform:translateY(0) scale(.985)}
.aufg-z:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.aufg-z.an{border-left-color:var(--akzent);background:var(--flaeche-hoch);
 box-shadow:var(--sh-2)}
.aufg-z.spaet{border-left-color:var(--st-gefahr)}
.aufg-z-kopf{display:flex;align-items:flex-start;justify-content:space-between;
 gap:var(--sp-2);min-width:0}
.aufg-z-titel{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;
 white-space:nowrap;font-weight:var(--fw-stark);line-height:var(--lh-eng)}
.aufg-z-meta{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);
 font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-text)}
.aufg-z-frist{font-variant-numeric:tabular-nums}
.aufg-z-frist.spaet{color:var(--st-gefahr);font-weight:var(--fw-stark)}
.aufg-z-prio.p-rot{color:var(--st-gefahr);font-weight:var(--fw-stark)}
.aufg-z-prio.p-orange{color:var(--st-warn);font-weight:var(--fw-stark)}
.aufg-z-prio.p-grau{color:var(--tx-muted)}
.aufg-z-bau{font-size:var(--t-klein);color:var(--akzent-tx);
 overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* -- LE PANNEAU DE DETAIL : la tache entiere, en pleine largeur. -- */
.aufg-detail{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.aufg-d-kopf{display:flex;align-items:flex-start;justify-content:space-between;
 gap:var(--sp-3);min-width:0}
.aufg-d-titel{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.aufg-d-titel h3{margin:0;font-size:var(--t-titel);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);color:var(--tinte)}
.aufg-d-zu{flex:none;min-height:var(--tap)}
.aufg-d-fakten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
 gap:var(--sp-2) var(--sp-4);margin:0}
.aufg-d-fakten>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.aufg-d-fakten dt{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.aufg-d-fakten dd{margin:0;font-size:var(--t-text);color:var(--tinte);
 line-height:var(--lh-text);overflow-wrap:break-word}
.aufg-d-fakten dd.spaet{color:var(--st-gefahr);font-weight:var(--fw-stark)}
.aufg-d-text{margin:0;font-size:var(--t-text);line-height:var(--lh-lesen);
 color:var(--tx-body);white-space:pre-wrap;overflow-wrap:break-word}
.aufg-d-etikett{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.aufg-d-quelle,.aufg-d-anlagen,.aufg-d-abh,.aufg-d-grund,.aufg-d-verlauf{
 display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-1) var(--sp-2);
 padding:var(--sp-3);border:1px solid var(--linie-weich);
 border-radius:var(--r-s);background:var(--flaeche-tief);
 font-size:var(--t-klein);color:var(--tx-body);line-height:var(--lh-text)}
.aufg-d-quelle .btn-ghost{min-height:var(--tap)}
.aufg-d-ref{font-size:var(--t-mikro);color:var(--tx-muted);overflow-wrap:break-word}
.aufg-d-anlagen ul{list-style:disc;margin:0;padding-left:var(--sp-4)}
.aufg-warn{border-color:var(--st-warn);background:var(--st-warn-fl);
 color:var(--st-warn)}
.aufg-d-verlauf{flex-direction:column;align-items:stretch}
.aufg-d-verlauf ol{list-style:none;margin:0;padding:0;display:flex;
 flex-direction:column;gap:var(--sp-1)}
.aufg-d-verlauf li{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);
 padding-top:var(--sp-1);border-top:1px solid var(--linie-weich)}
.aufg-v-zeit{min-width:96px;font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.aufg-v-wer{color:var(--tx-muted)}

/* -- LES SIX COMMANDES, et le champ de celle qui demande quelque chose. -- */
.aufg-d-befehle{flex-wrap:wrap}
.aufg-d-befehle button{min-height:var(--tap)}
.aufg-d-form{margin-top:var(--sp-2)}
.aufg-d-form-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-2)}
.aufg-d-form-akt button{min-height:var(--tap)}

.aufg-leer{text-align:left}
.aufg-leer-detail{min-height:160px;display:flex;flex-direction:column;
 justify-content:center}

/* -- ENTRE 430 ET 1020 px : le detail passe sous la liste, les deux
      respirent encore. -- */
@media (max-width:1020px){
 .aufg-raster{grid-template-columns:minmax(0,1fr)}
 .aufg-d-fakten{grid-template-columns:repeat(2,minmax(0,1fr))}
}

/* -- SOUS 430 px : UNE COLONNE, l en-tete colle, les actions au pouce.
      Quand une tache est ouverte, la liste s efface : deux panneaux ecrases
      dans 375 px ne se lisent ni l un ni l autre. -- */
@media (max-width:430px){
 .aufg{gap:var(--sp-2)}
 .aufg-suche{min-width:0;width:100%}
 .aufg-kopf-akt{width:100%}
 .aufg-filter{overflow-x:auto;flex-wrap:nowrap;
  padding-bottom:var(--sp-1);scrollbar-width:thin}
 .aufg-filter .chip-pick,.aufg-tf{flex:none}
 .aufg-tf .inp{width:120px}
 .aufg-raster{grid-template-columns:minmax(0,1fr);gap:var(--sp-3)}
 .aufg-offen .aufg-liste-sp{display:none}
 .aufg-d-fakten{grid-template-columns:minmax(0,1fr)}
 .aufg-d-kopf{flex-direction:column;align-items:stretch}
 .aufg-d-zu{width:100%}
 .aufg-d-befehle{flex-direction:column;align-items:stretch;
  position:sticky;bottom:0;background:var(--grund);
  padding-bottom:calc(var(--sp-3) + var(--sicher-unten))}
 .aufg-d-befehle button,.aufg-d-form-akt button{width:100%}
 .aufg-v-zeit{min-width:0}
}
/* ---- fin ANKER-D2-AUFGABE ---- */

/* == ANKER-D3-BERICHTLESER == le lecteur unique d un Bericht (update 6) ====
   Clause 228 : mobile responsive ET raffine sur ordinateur, dans le langage
   de docs/DESIGN-PREMIUM.md. Ce bloc ne cite QUE les jetons de role de P0 :
   aucune couleur litterale, donc le theme sombre suit sans qu une seule
   regle sombre soit ecrite ici. Aucune cascade forcee, aucun degrade, aucune
   ombre au-dela de --sh-3 (les bancs voisins comptent le texte BRUT de la
   feuille, commentaires compris : une phrase qui nommerait la chose se
   compterait comme une de plus, le piege que P0 a deja paye).

   DEUX MESURES, ET UNE SEULE RAISON. Le panneau a une largeur REGLABLE que
   l appareil retient (--blr-breite, posee par l ecran) ; la colonne de texte,
   elle, reste bornee a --lese, la mesure de lecture de la maison. Elargir le
   panneau montre plus de pieces et plus d histoire, jamais des lignes de
   texte plus longues : une ligne de 140 signes se relit mal, et le reglage
   ne doit pas pouvoir fabriquer ce defaut.

   Les media queries sont EN FIN DE BLOC : le telephone garde le dernier mot.
   ---------------------------------------------------------------- */
.blr{position:relative;display:flex;flex-direction:column;gap:var(--sp-3);
 width:100%;max-width:var(--blr-breite,820px);min-width:0}
.blr-kopf{align-items:flex-start;gap:var(--sp-3)}
.blr-kopf-t{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;flex:1}
.blr-titel{margin:0;font-size:var(--t-titel);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);color:var(--tinte);overflow-wrap:break-word}
.blr-kopf-c{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.blr-kopf-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center}
.blr-zu{min-height:var(--tap)}

/* -- LES FAITS : d ou parle ce rapport. Deux colonnes sur ordinateur, une
      au telephone ; une valeur absente s ecrit, elle ne se tait pas. -- */
.blr-fakten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
 gap:var(--sp-2) var(--sp-4);margin:0}
.blr-fakten>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.blr-fakten dt{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.blr-fakten dd{margin:0;font-size:var(--t-text);color:var(--tinte);
 line-height:var(--lh-text);overflow-wrap:break-word}

/* -- LE TEXTE ENTIER. Une colonne a la mesure de lecture, des paragraphes
      qui respirent, et les retours a la ligne de l auteur conserves. -- */
.blr-text{display:flex;flex-direction:column;gap:var(--sp-3);
 max-width:var(--lese);min-width:0}
.blr-p{margin:0;font-size:var(--t-text);line-height:var(--lh-lesen);
 color:var(--tx-body);white-space:pre-wrap;overflow-wrap:break-word}

.blr-etikett{margin:0 0 var(--sp-2);font-size:var(--t-mikro);
 font-weight:var(--fw-stark);letter-spacing:.04em;text-transform:uppercase;
 color:var(--tx-muted)}
.blr-leer{margin:0;color:var(--tx-muted)}
.blr-hinweis{margin:0;color:var(--tx-muted);line-height:var(--lh-text)}

/* -- LES CHIFFRES : une grille, et le nombre aligne a droite en chiffres
      tabulaires (un montant qui danse d une ligne a l autre ne se compare
      pas a l oeil). -- */
.blr-kz,.blr-anl,.blr-aufg,.blr-hist{padding:var(--sp-3);
 border:1px solid var(--linie-weich);border-radius:var(--r-s);
 background:var(--flaeche-tief);min-width:0}
.blr-kz-l{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
 gap:var(--sp-1) var(--sp-4);margin:0}
.blr-kz-l>div{display:flex;align-items:baseline;justify-content:space-between;
 gap:var(--sp-3);min-width:0;padding-top:var(--sp-1);
 border-top:1px solid var(--linie-weich)}
.blr-kz-l dt{font-size:var(--t-klein);color:var(--tx-muted);
 overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.blr-kz-l dd{margin:0;font-size:var(--t-text);font-weight:var(--fw-stark);
 font-variant-numeric:tabular-nums;color:var(--tinte)}

/* -- LES PIECES. Une ligne par piece, chargee a la demande. -- */
.blr-anl-l,.blr-aufg-l,.blr-entwurf{list-style:none;margin:0;padding:0;
 display:flex;flex-direction:column;gap:var(--sp-2)}
.blr-anl-l>li,.blr-entwurf>li{display:flex;flex-wrap:wrap;align-items:center;
 gap:var(--sp-2);min-height:var(--tap);min-width:0;
 font-size:var(--t-klein);color:var(--tx-body)}
.blr-aufg-l>li{font-size:var(--t-klein);color:var(--tx-body);
 padding-top:var(--sp-1);border-top:1px solid var(--linie-weich);
 overflow-wrap:break-word}
.blr-anl-g{font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.blr-anl-l .btn-ghost,.blr-entwurf .btn-ghost{min-height:var(--tap)}

/* -- LE COMPLEMENT DEPOSE APRES COUP, et son brouillon. Une piece refusee
      garde SA ligne et SA phrase : un bandeau unique dirait « une erreur »
      sans dire laquelle. -- */
.blr-neu{margin-top:var(--sp-3)}
/* Wortlaut 270 ② (30.09) : le champ natif du navigateur laisse la place au
   bouton de la maison. Le champ reste pour recevoir les fichiers, hors de la
   vue ; le bouton garde sa largeur au bureau et prend la ligne au pouce. */
.blr-datei-in{display:none}
.blr-neu .blr-datei-knopf{min-height:var(--tap);align-self:flex-start}
.blr-entwurf{margin-top:var(--sp-2)}
.blr-entwurf-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;
 white-space:nowrap}
.blr-nein{color:var(--st-gefahr)}
.blr-grund{font-weight:var(--fw-stark);color:var(--st-gefahr)}
.blr-neu-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-2)}
.blr-neu-akt button{min-height:var(--tap)}

/* -- LA TACHE LIEE. -- */
.blr-aufg-akt{display:flex;flex-wrap:wrap;align-items:flex-end;
 gap:var(--sp-2);margin-top:var(--sp-2)}
.blr-aufg-akt button{min-height:var(--tap)}
.blr-aufg-wahl{display:flex;flex-direction:column;gap:var(--sp-1);
 min-width:200px;font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.blr-aufg-wahl .inp{min-height:var(--tap);border-radius:var(--r-s)}

/* -- LES DEUX HISTOIRES. L heure en chiffres tabulaires, la personne
      ensuite, et le passage d etat a la fin. Ce que le magasin n a jamais
      tenu se dit en toutes lettres, sur une ligne d avertissement. -- */
.blr-hist-l{list-style:none;margin:0;padding:0;display:flex;
 flex-direction:column;gap:var(--sp-1)}
.blr-hist-l>li{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);
 padding-top:var(--sp-1);border-top:1px solid var(--linie-weich);
 font-size:var(--t-klein);color:var(--tx-body)}
.blr-hist-z{min-width:118px;font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.blr-hist-w{color:var(--tinte)}
.blr-hist-s{color:var(--tx-muted)}
.blr-luecke{margin:0 0 var(--sp-2);padding:var(--sp-2);
 border:1px solid var(--st-warn);background:var(--st-warn-fl);
 border-radius:var(--r-s);font-size:var(--t-klein);font-weight:var(--fw-stark);
 color:var(--st-warn);line-height:var(--lh-text)}
.blr-akkusativ{margin:0;color:var(--tx-muted)}
.blr-fehler{border:1px solid var(--st-gefahr);background:var(--st-gefahr-fl);
 color:var(--st-gefahr);border-radius:var(--r-s);padding:var(--sp-3);
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-text)}
.blr-befehle{flex-wrap:wrap;align-items:center}
.blr-befehle button{min-height:var(--tap)}

/* -- LA POIGNEE DE LARGEUR. Discrete au repos, nette au survol, et VISIBLE
      au clavier : une poignee qui n a pas d anneau de focus n existe que
      pour la souris. -- */
.blr-griff{position:absolute;top:var(--sp-4);right:calc(var(--sp-2) * -1);
 width:10px;height:72px;border-radius:var(--r-voll);cursor:ew-resize;
 background:var(--linie);transition:background var(--tr-fix)}
.blr-griff:hover{background:var(--linie-stark)}
.blr-griff:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* -- ENTRE 430 ET 900 px : les grilles a deux colonnes passent a une. -- */
@media (max-width:900px){
 .blr-fakten{grid-template-columns:minmax(0,1fr)}
 .blr-kz-l{grid-template-columns:minmax(0,1fr)}
}

/* -- SOUS 430 px : UNE COLONNE, la largeur utile et rien de plus. Le reglage
      de largeur n a plus de sens au pouce : la poignee disparait, et le
      panneau prend l ecran. Les commandes descendent au pouce, dans la zone
      sure. Aucun defilement horizontal, aucun zoom a chercher. -- */
@media (max-width:430px){
 .blr{gap:var(--sp-2);max-width:100%}
 .blr-kopf{flex-direction:column;align-items:stretch}
 .blr-kopf-akt{width:100%}
 .blr-zu{width:100%}
 .blr-text{max-width:100%}
 .blr-fakten{grid-template-columns:minmax(0,1fr)}
 .blr-aufg-wahl{min-width:0;width:100%}
 .blr-aufg-akt button{width:100%}
 .blr-neu-akt button{width:100%}
 .blr-neu .blr-datei-knopf{align-self:stretch}
 .blr-hist-z{min-width:0}
 .blr-griff{display:none}
 .blr-befehle{flex-direction:column;align-items:stretch;
  position:sticky;bottom:0;background:var(--grund);
  padding-bottom:calc(var(--sp-3) + var(--sicher-unten))}
 .blr-befehle button{width:100%}
}
/* ---- fin ANKER-D3-BERICHTLESER ---- */

/* == REDESIGN-311-BLR == le lecteur de rapport, le bouton qui criait sans servir (fenetre 5, 01.10.2026)
   ===================================================================
   CE QUI A ETE MESURE, A L ECRAN. A 1 440 px, dans le panneau des
   pieces jointes, le bouton Senden faisait 648 px pour un libelle qui
   en demande 48 — treize fois et demie —, et il etait DESACTIVE tant
   qu aucun fichier n est choisi. Le plus gros controle du panneau
   etait celui qu on ne peut pas presser. Ses voisins immediats, dans
   le meme panneau, tenaient leur largeur naturelle : Dateien waehlen
   150 px, Als Aufgabe uebernehmen 151, Verknuepfen 71. L ecart se
   voyait d autant mieux qu ils etaient cote a cote.

   LA MEME CAUSE QUE DANS LE KOMPASS, ET C EST LA TROISIEME FOIS :
   .btn-prim porte width:100%, parce qu elle a ete dessinee pour le
   bouton unique d un formulaire. Partout ou elle sert de bouton PARMI
   d autres, elle ecrase ses voisins. On ne touche pas a la classe de
   la maison — quinze ecrans s en servent a bon droit, et la changer a
   la racine demanderait de relire ces quinze ecrans un par un, ce qui
   est une decision et pas un geste d atelier. On la borne ici, comme
   dans la file.

   AU TELEPHONE, RIEN NE CHANGE, et c est mesure : a 375 px tous les
   boutons de cet ecran font deja toute la largeur, 44 px de haut, et
   c est la regle du pouce. Les deux cliches du telephone sont donc
   identiques, exprès.

   LE RESTE DE CET ECRAN A ETE MESURE ET N A RIEN DONNE : aux deux
   largeurs, aucun defilement horizontal, aucun debordement, aucun mot
   coupe, aucune pastille fendue, aucune cible sous 44 px. On ne
   redessine pas ce qui n a pas de faute.

   CE QUE J AI CASSE EN REPARANT, et qui est repare. Rendu a sa
   largeur naturelle, le bouton s est retrouve CENTRE et sans
   rembourrage horizontal : mesure, margin 0 356 px de chaque cote et
   padding 9 px 0. Les deux defauts vivaient deja la, invisibles tant
   que width:100% les ecrasait. Un remede qui decouvre une faute doit
   la fermer aussi, sinon il deplace le probleme au lieu de le resoudre.
   La maison a deja son idiome pour cela (kfs-weiter, kf-beleg-send) :
   largeur libre, rembourrage rendu, et le bouton range a GAUCHE, sous
   le selecteur de fichier auquel il repond.
   AUCUN ACCENT GRAVE : styles.js est un GABARIT.
   =================================================================== */
.blr .btn-prim{width:auto;padding:10px 18px;margin-left:0;margin-right:auto}
@media(max-width:430px){
 /* Le pouce garde sa pleine largeur. */
 .blr .btn-prim{width:100%;padding:10px 18px}
}
/* ---- fin REDESIGN-311-BLR ---- */
/* ============================================================
   == ANKER-D4-SICHTEN == D4 · 29.09.2026 — LA FILE UNIQUE, VUE DE TROIS
   ENDROITS (.d4-*). Radar de la Koordination, Morgen-Digest de la
   Geschaeftsfuehrung, filtre par Abteilung de l Ueberwachung.

   CE BLOC N ECRIT QUE CHEZ LUI. Les jetons de P0 (== ANKER-P0-SPRACHE ==)
   ne sont ni redefinis ni recopies : chaque regle ci-dessous les CITE, ce
   qui donne le theme sombre sans une seule seconde declaration. Aucune
   couleur en dur, aucune cascade forcee de plus, le plafond de la maison
   ne monte pas d une unite.

   CLAUSE 228 / SECTION 4C, ce que ce bloc tient.
    · Telephone (<= 430 px) : UNE colonne pour la grille des sept, le
      bouton d ouverture pleine largeur SOUS la carte, cibles de 44 px
      (var(--tap)), aucun texte qui pousse la page de cote (chaque chaine
      longue casse), marges sures par les jetons --sicher-*.
    · Bureau : la grille passe a deux puis trois colonnes, la densite se
      resserre, survol et focus restent VISIBLES.
    · Un statut se lit dans sa PASTILLE : le bouton reste neutre.
   AUCUN ACCENT GRAVE DANS CE FICHIER : styles.js est un GABARIT.
   ============================================================ */
.d4-zahl{display:inline-flex;align-items:center;justify-content:center;
 min-width:22px;height:22px;margin-left:var(--sp-2);padding:0 6px;
 border-radius:var(--r-voll);background:var(--akzent-weich);color:var(--akzent-tx);
 font-size:var(--t-mikro);font-weight:var(--fw-zahl);font-variant-numeric:tabular-nums}
.d4-objekte{display:flex;flex-wrap:wrap;gap:var(--sp-2);overflow-wrap:break-word}
.d4-grund{margin:var(--sp-2) 0 0;font-size:var(--t-klein);line-height:var(--lh-text);
 color:var(--tx-body);max-width:var(--lese);overflow-wrap:break-word}

/* LES SEPT CHOSES QUE LE CONCEPT EXIGE, EN GRILLE. Une colonne au
   telephone : deux etiquettes cote a cote sur 360 px se coupent au
   milieu d un mot. */
.d4-gitter{display:grid;grid-template-columns:1fr;gap:var(--sp-2) var(--sp-4);
 margin:var(--sp-3) 0 0;padding:0}
.d4-paar{display:flex;gap:var(--sp-2);align-items:baseline;min-width:0}
.d4-paar dt{flex:0 0 auto;min-width:7.5em;margin:0;
 font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.04em;
 color:var(--tx-muted)}
.d4-paar dd{margin:0;min-width:0;font-size:var(--t-klein);line-height:var(--lh-text);
 color:var(--tinte);overflow-wrap:break-word}
.d4-w{font-weight:var(--fw-text)}
/* CE QUI MANQUE S ECRIT. Une case vide se lirait comme une case sans objet. */
.d4-offen{font-style:italic;color:var(--tx-muted)}
.d4-mono{font-variant-numeric:tabular-nums;font-feature-settings:"tnum";
 letter-spacing:.01em;overflow-wrap:anywhere}
.d4-schicht{display:inline-block;padding:1px 8px;border-radius:var(--r-voll);
 background:var(--st-info-fl);color:var(--st-info);font-size:var(--t-mikro);
 font-weight:var(--fw-text)}

/* UN INCONNU N EST PAS UNE ALARME — mais il ne disparait pas non plus. */
.d4-stumm{opacity:.82}
.d4-stummzeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);
 margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px dashed var(--linie)}
.d4-stumm-t{font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.04em;
 color:var(--tx-muted)}
.d4-stumm-chip{max-width:100%;overflow-wrap:break-word}
.d4-warn{line-height:var(--lh-text);overflow-wrap:break-word}
.d4-leer-warn{border-left:3px solid var(--st-warn)}

/* LE DIGEST. La premiere ligne est celle que la FILE place en tete
   (depart proche, impact, retard) — plus le plus grand nombre. */
.d4-zuerst{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2);
 font-size:var(--t-klein);line-height:var(--lh-text);overflow-wrap:break-word}
.d4-ausser{margin-top:var(--sp-3);padding-top:var(--sp-3);
 border-top:1px solid var(--linie-weich)}
.d4-ausser-t{display:block;margin-bottom:var(--sp-2);font-size:var(--t-mikro);
 text-transform:uppercase;letter-spacing:.04em;color:var(--tx-muted)}

/* L UEBERWACHUNG : LE TABLEAU PAR ABTEILUNG DEVIENT UN FILTRE DE LA FILE. */
.d4-filter{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-1);
 min-height:var(--tap);min-width:var(--tap);padding:0 10px;border-radius:var(--r-voll);
 border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);
 font-size:var(--t-klein);font-weight:var(--fw-text);font-variant-numeric:tabular-nums;
 cursor:pointer;transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
.d4-filter:hover:not(:disabled){border-color:var(--akzent);box-shadow:var(--sh-1)}
.d4-filter:disabled{opacity:.5;cursor:not-allowed}
.d4-filter:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.d4-filter-an{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}
.d4-abt{margin-top:var(--sp-3);padding-top:var(--sp-3);border-top:1px solid var(--linie-weich)}
.d4-abt-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2);
 margin-bottom:var(--sp-2);font-size:var(--t-klein);color:var(--tx-muted)}
.d4-kopf-akt{display:flex;align-items:center;gap:var(--sp-2);margin-left:auto}

@media(min-width:721px){
 .d4-gitter{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(min-width:1100px){
 .d4-gitter{grid-template-columns:repeat(3,minmax(0,1fr))}
}
/* LE TELEPHONE GARDE LE DERNIER MOT (meme doctrine que P0). */
@media(max-width:430px){
 .d4-gitter{grid-template-columns:1fr;gap:var(--sp-2)}
 .d4-paar{flex-direction:column;gap:2px}
 .d4-paar dt{min-width:0}
 /* L action passe SOUS la carte et prend toute la largeur : un bouton de
    5,5em coince a droite d un titre long n est pas une cible de 44 px. */
 .esk-liste .kf-item-h{flex-wrap:wrap}
 .esk-liste .kf-item-h .btn-ghost.sm{flex:1 1 100%;min-height:var(--tap);margin-top:var(--sp-2)}
 .d4-filter{width:100%}
 .d4-stummzeile{padding-bottom:var(--sicher-unten)}
}
/* ---- fin ANKER-D4-SICHTEN ---- */
/* ============================================================
   == ANKER-D5-MENUE == D5 · 30.09.2026 — LE MENU DE LA SECTION 4A (.side-grp-pin, .side-ordnung,
   les pastilles muettes, la barre mobile remplie).

   Bloc NOMME : un seul agent ecrit les jetons de ce fichier (P0) ; celui-ci
   n ecrit que dans son bloc, sur les variables qui existent deja. Aucune
   couleur en dur, aucune cascade forcee, aucune regle sombre ecrite a la
   main : les jetons de P0 portent les deux themes.

   CE QUE CE BLOC AJOUTE, ET RIEN DE PLUS.
    1. Le cadenas de repli d un groupe (.side-grp-pin) : un second geste a
       cote du chevron. Le chevron ouvre et referme comme hier ; le cadenas
       est le repli VOULU, celui qui survit au rechargement.
    2. Le groupe replie (.side-grp.zu) : il se referme AUSSI sur ordinateur,
       ou les groupes sont ouverts par defaut depuis toujours.
    3. La pastille MUETTE (.badge-stumm, .grp-alert-stumm, .mobbar-n-stumm) :
       elle porte le tiret de « nicht gemessen ». Elle ne peut pas ressembler
       a un compte — meme forme, mais la teinte neutre, et jamais le rouge
       qui veut dire « quelque chose attend ».
    4. L interrupteur de l ordre par usage (.side-ordnung), au pied du menu
       qu il range.
   ============================================================ */
/* -- 1 · LE CADENAS DE REPLI. Cible au pouce sur telephone, discrete sur
      ordinateur ou elle ne parait qu au survol et au focus du groupe : un
      menu de quinze groupes avec quinze petits triangles serait un tableau
      de bord, pas un menu. -- */
.side-grp{position:relative}
.side-grp-pin{position:absolute;top:2px;right:2px;
 min-width:var(--tap);min-height:var(--tap);
 display:flex;align-items:center;justify-content:center;
 background:none;border:none;cursor:pointer;font-family:inherit;
 font-size:var(--t-klein);line-height:1;color:var(--tx-muted);
 border-radius:var(--r-s);opacity:0;transition:opacity var(--tr-fix),color var(--tr-fix)}
/* 30.09.2026 — LE CADENAS ETAIT RETOMBE DANS LE FLUX. .side-nav button (et,
   en tiroir, .side-nav button:not(.side-grp-h)) pose position:relative a
   TOUT bouton du menu, et l emportait sur la classe seule : le cadenas
   prenait une ligne de 44 px sous chaque titre de groupe (mesure a 768 px,
   et vu a 1280 et 375 : un vide sous GESCHAEFTSFUEHRUNG, KOORDINATION,
   STATISTIK, PLANUNG). Le meme poids que la regle qui l ecrasait, ecrit
   apres elle : il revient en haut a droite de son groupe. */
.side-nav button.side-grp-pin{position:absolute}
.side-grp:hover .side-grp-pin,.side-grp-pin:focus-visible,
.side-grp-pin[aria-pressed=true]{opacity:1}
.side-grp-pin:hover{color:var(--akzent)}
.side-grp-pin:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* -- 2 · LE GROUPE REPLIE. La regle de bureau de la coque ouvre tous les
      groupes (max-height:none) ; celle-ci la reprend pour les seuls groupes
      que la personne a fermes sur SON appareil. Meme poids de selecteur plus
      une classe : aucune cascade forcee n est necessaire. -- */
.side-grp.zu .side-grp-items,
.side-grp:not(.mvs-grp).zu .side-grp-items{max-height:0;overflow:hidden}
.side-grp.zu .side-grp-h{opacity:.55}
/* -- 3 · LA PASTILLE MUETTE : le tiret de « nicht gemessen ». Elle emprunte
      la forme de la pastille de compte et rien d autre — ni sa teinte, ni son
      poids : un inconnu ne se montre pas comme un fait. -- */
.side-nav .badge.badge-stumm,.grp-alert.grp-alert-stumm,.mobbar button .mobbar-n-stumm{
 background:var(--st-neutral-fl);color:var(--tx-muted);
 font-weight:var(--fw-text);box-shadow:none;letter-spacing:0}
/* -- 4 · L INTERRUPTEUR DE L ORDRE, au pied du menu. -- */
.side-ordnung{padding:var(--sp-2) var(--sp-3) var(--sp-3);
 display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
.side-ordnung-b{display:flex;align-items:center;gap:var(--sp-2);
 min-height:var(--tap);width:100%;
 background:none;border:none;cursor:pointer;font-family:inherit;text-align:left;
 font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.6px;
 color:var(--tx-muted);border-radius:var(--r-s);padding:0 var(--sp-2);
 transition:color var(--tr-fix),background var(--tr-fix)}
.side-ordnung-b:hover{color:var(--akzent)}
.side-ordnung-b:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.side-ordnung-b[aria-pressed=true]{color:var(--akzent)}
.side-ordnung-h{font-style:normal;font-size:var(--t-mikro);color:var(--tx-muted);
 padding-left:var(--sp-2)}
/* -- 5 · LA BARRE MOBILE EST REMPLIE, PAS REFAITE. .mobbar vient de P0 :
      elle est display:none sur ordinateur et collee en bas sous 430 px,
      zone sure comprise. Ce qui s ajoute ici, c est la place qu elle prend
      au contenu (sinon la derniere ligne d un ecran dort sous la barre) et
      le focus visible de ses boutons. -- */
.mobbar button:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
.mobbar button .mobbar-n{font-variant-numeric:tabular-nums}
/* -- 6 - LA PLACE QUE LA BARRE PREND AU CONTENU. Elle est prise par un
      ELEMENT, pas par une regle sur .content : au-dessous de 1020 px, la
      feuille pose deja la marge basse du contenu avec une cascade forcee, et
      la charte 4B interdit d en ecrire une nouvelle pour la battre. Un bloc vide
      sous le contenu coute une ligne de JSX et ne dispute rien a personne.
      Il est aria-hidden : il n existe que pour la mise en page. -- */
.mobbar-platz{display:none}
@media(max-width:430px){
 /* La hauteur de la barre plus la zone sure : le contenu s arrete au-dessus. */
 .mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))}
 /* Sur telephone le cadenas est toujours visible : il n y a pas de survol. */
 .side-grp-pin{opacity:1}
 .side-ordnung{padding-bottom:calc(var(--sp-3) + var(--sicher-unten))}
}
/* ---- fin ANKER-D5-MENUE ---- */
/* ============================================================
   == ANKER-D5-MAPPE == D5 - 30.09.2026 : LA SAKRA-MAPPE (.sm-*), l accueil
   du jour du Mitarbeiter (section 5, ecran 16 ; Wortlaut 228 pour le rendu).

   Bloc NOMME : un seul agent ecrit les jetons de ce fichier (P0) ; celui-ci
   n ecrit que dans son bloc, sur les variables qui existent. Aucune couleur
   en dur, aucune cascade forcee, aucun degrade, aucune regle sombre ecrite a
   la main : les jetons de P0 portent les deux themes.

   UNE COLONNE, TOUJOURS. Cet ecran vit dans une poche, sur un chantier, et il
   se lit d une main. Il n a pas de version deux colonnes : sur un ordinateur
   il se contente de se borner a la mesure de lecture, et rien ne s etale.
   ============================================================ */
/* 311 . LE CONTENEUR DE CET ECRAN S APPELAIT .sm, ET .sm EST DEJA LE
   MODIFICATEUR  petit bouton  de la ligne 76. Meme nom, meme specificite,
   et ce bloc vient plus tard : il GAGNAIT. Mesure du 01.10 au navigateur,
   sur trois ecrans, 85 petits boutons : tous rendus avec padding-left et
   padding-right a ZERO la ou la ligne 76 ecrit 9px 13px, tous en
   flex-direction:column, tous bornes a max-width:666,2px. C est ce que
   Wilfrid voyait comme un mot colle au bord de son bouton. Le conteneur
   porte donc le prefixe de sa propre famille, .sm-mappe, et plus le nom nu
   d un modificateur partage. Aucune surcharge n a ete posee : une surcharge
   aurait laisse la collision en place pour la prochaine classe .sm. */
.sm-mappe{display:flex;flex-direction:column;gap:var(--sp-3);
 max-width:var(--lese);margin:0 auto;
 padding-left:var(--sicher-links);padding-right:var(--sicher-rechts)}
.sm-kopf{display:flex;align-items:baseline;gap:var(--sp-2);flex-wrap:wrap;
 padding:var(--sp-2) 0}
.sm-titel{margin:0;font-size:var(--t-titel);font-weight:var(--fw-zahl);
 line-height:var(--lh-eng);color:var(--tinte)}
.sm-datum{font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--akzent-tx);
 font-variant-numeric:tabular-nums}
.sm-name{margin-left:auto;font-size:var(--t-klein);color:var(--tx-muted)}

/* -- LA JOURNEE LIBRE : un etat mesure, et il se lit comme tel. -- */
.sm-frei{display:flex;align-items:center;gap:var(--sp-2);
 padding:var(--sp-4);border:1px dashed var(--linie);border-radius:var(--r-m);
 color:var(--tx-muted);font-size:var(--t-text)}
.sm-frei-ic{font-size:var(--t-kopf)}

/* -- UNE SCHICHT : une carte, et ses neuf sections l une sous l autre. -- */
.sm-schicht{display:flex;flex-direction:column;gap:var(--sp-3)}
.sm-s-kopf{display:flex;align-items:baseline;gap:var(--sp-2);flex-wrap:wrap;
 padding-bottom:var(--sp-2);border-bottom:1px solid var(--linie-weich)}
.sm-s-titel{font-size:var(--t-kopf);font-weight:var(--fw-zahl);color:var(--tinte);
 line-height:var(--lh-eng);overflow-wrap:break-word;min-width:0}
.sm-s-zeit{margin-left:auto;font-size:var(--t-text);font-weight:var(--fw-stark);
 color:var(--akzent-tx);font-variant-numeric:tabular-nums}

/* -- LES FAITS : deux colonnes au bureau, une au telephone. -- */
.sm-fakten{display:grid;grid-template-columns:auto minmax(0,1fr);
 gap:2px var(--sp-3);margin:0}
.sm-fakten dt{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.4px;color:var(--tx-muted);text-transform:uppercase}
.sm-fakten dd{margin:0;font-size:var(--t-text);color:var(--tinte);
 overflow-wrap:break-word;min-width:0}

/* -- UNE SECTION. -- */
.sm-abs{display:flex;flex-direction:column;gap:var(--sp-2)}
.sm-abs-h{display:flex;align-items:center;gap:var(--sp-2);margin:0;
 font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.6px;
 text-transform:uppercase;color:var(--tx-muted)}
.sm-abs-b{font-size:var(--t-text);color:var(--tinte);line-height:var(--lh-text)}
.sm-chip{min-width:18px;padding:0 6px;border-radius:var(--r-voll);
 background:var(--akzent-weich);color:var(--akzent-tx);
 font-size:var(--t-mikro);font-weight:var(--fw-zahl);
 font-variant-numeric:tabular-nums;text-align:center}

.sm-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}
.sm-liste>li{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;min-width:0;
 overflow-wrap:break-word}
.sm-sub{font-size:var(--t-klein);color:var(--tx-muted)}
.sm-leer{font-style:normal;color:var(--tx-muted)}
.sm-warn{color:var(--st-gefahr)}
.sm-kritisch{color:var(--st-gefahr);font-weight:var(--fw-stark)}

/* -- LE TELEPHONE : un numero se compose au pouce, pas a la loupe. -- */
.sm-tel{min-height:var(--tap);display:inline-flex;align-items:center;
 padding:0 var(--sp-2);border-radius:var(--r-s);
 color:var(--akzent-tx);font-weight:var(--fw-stark);text-decoration:none}
.sm-tel:hover{background:var(--akzent-weich)}
.sm-tel:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* -- LA PROPRIETE DE LA MESURE : quatre lignes, et ce qui n est pas de la
      maison se voit. -- */
.sm-eig{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.sm-eig>li{display:flex;align-items:baseline;gap:var(--sp-2);
 padding:4px var(--sp-2);border-radius:var(--r-s)}
.sm-eig-f{font-size:var(--t-klein);color:var(--tx-muted);min-width:7em}
.sm-eig-w{font-weight:var(--fw-stark);color:var(--tinte)}
.sm-fremd{background:var(--st-warn-fl)}
.sm-fremd .sm-eig-w{color:var(--st-warn)}

/* -- L EINWEISUNG. -- */
.sm-ein{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
.sm-pille{padding:2px 10px;border-radius:var(--r-voll);
 background:var(--st-neutral-fl);color:var(--tx-muted);
 font-size:var(--t-klein);font-weight:var(--fw-stark)}
.sm-ein-offen .sm-pille{background:var(--st-warn-fl);color:var(--st-warn)}

/* -- CE QUI N A PAS ETE MESURE. Meme forme partout : on ne deguise jamais un
      inconnu en fait, et on ne le cache pas non plus. -- */
.sm-stumm{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 padding:var(--sp-2);border:1px dashed var(--linie);border-radius:var(--r-s);
 background:var(--flaeche-tief)}
.sm-stumm-t{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.6px;text-transform:uppercase;color:var(--tx-muted)}
.sm-stumm-w{font-style:normal;font-size:var(--t-klein);color:var(--tx-muted)}
.sm-stumm-zeile{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 padding-top:var(--sp-2);border-top:1px solid var(--linie-weich);
 font-size:var(--t-mikro);color:var(--tx-muted)}
.sm-stumm-punkt{padding:1px 8px;border-radius:var(--r-voll);
 background:var(--st-neutral-fl)}

/* -- LES ACTIONS D UNE SECTION : au bureau une rangee a droite, au telephone
      une colonne collee en bas de la section, sur la zone sure. La piece
      vient de P0 (.aktionen-unten) ; ce bloc ne fait que la borner. -- */
.sm-akt{margin-top:var(--sp-2);padding-top:var(--sp-2)}

/* LE TELEPHONE GARDE LE DERNIER MOT (meme doctrine que P0). */
@media(max-width:430px){
 .sm-mappe{gap:var(--sp-2)}
 .sm-fakten{grid-template-columns:minmax(0,1fr);gap:0}
 .sm-fakten dd{margin-bottom:var(--sp-2)}
 .sm-s-zeit{margin-left:0}
 .sm-eig>li{flex-direction:column;gap:0}
 .sm-eig-f{min-width:0}
 .sm-akt>button{width:100%;min-height:var(--tap);justify-content:center}
}
/* -- 01.10.2026 . S4 : L EN TETE DE LA VACATION (concept concret v1, SS5).
      « En haut, elle lit : deux points restent ouverts avant la vacation. »
      Elle est en TETE de la carte, au dessus des faits : c est la premiere
      chose que la Sakra lit, et c est elle qui decide si elle appelle
      quelqu un avant de monter sur la voie. Aucune couleur en dur : les
      jetons de role de P0 portent le sombre sans une regle de plus. -- */
.sm-kopfpunkte{display:flex;flex-direction:column;gap:var(--sp-2);
 padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 border-left:3px solid var(--st-warn);background:var(--st-warn-fl)}
.sm-kopfpunkte .sm-abs-h{color:var(--st-warn)}
.sm-kopfpunkte .sm-liste>li{align-items:baseline}

/* ============================================================   == ANKER-S4-KOMPASS == LE KOMPASS EN TETE D UN ECRAN D ACCUEIL
   01.10.2026 — concept « entreprise vivante » v1, SS9.

   CE QU IL HABILLE : components/Kompass.jsx, la section que chaque
   profil lit en tete de l ecran qu il ouvre deja. Quatre champs par
   tache — responsable, echeance, action directe, condition de
   cloture — et DEUX lignes qui NOMMENT un manque au lieu de laisser
   un vide, parce qu un vide se lit comme « rien a faire ».

   CE QU IL NE FAIT PAS. Il ne pose aucun jeton : ceux de P0
   suffisent. Aucune couleur en dur, aucun !important, aucune ombre
   au dela de --sh-2. Ses media queries sont en FIN de bloc : le
   telephone garde le dernier mot.
   (Rappel propre a ce fichier : aucun backtick dans un commentaire.)
   ============================================================ */
.kp{display:flex;flex-direction:column;gap:var(--sp-2);
 padding:var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);
 background:var(--flaeche);box-shadow:var(--sh-1)}
.kp-h{display:flex;align-items:center;gap:var(--sp-2);margin:0;
 font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.6px;
 text-transform:uppercase;color:var(--tx-muted)}

/* -- LES MANQUES, COMPTES EN HAUT. Le SS9 veut que l absence SE VOIE ; cette
      rangee l affiche sans faire defiler toute la liste. -- */
.kp-luecken{display:flex;align-items:center;gap:var(--sp-3);flex-wrap:wrap;
 font-size:var(--t-klein);color:var(--tx-muted)}

.kp-liste{list-style:none;margin:0;padding:0;
 display:flex;flex-direction:column;gap:var(--sp-2)}
.kp-a{display:flex;flex-direction:column;gap:6px;min-width:0;
 padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 border-left:3px solid var(--linie);background:var(--flaeche-tief)}
.kp-rot{border-left-color:var(--st-gefahr)}
.kp-orange{border-left-color:var(--st-warn)}
.kp-info{border-left-color:var(--linie)}
.kp-a-kopf{display:flex;align-items:baseline;gap:var(--sp-2);flex-wrap:wrap;min-width:0}
.kp-ic{font-size:var(--t-text)}
.kp-a-text{font-size:var(--t-text);font-weight:var(--fw-stark);color:var(--tinte);
 overflow-wrap:break-word;min-width:0}
.kp-a-namen{font-size:var(--t-klein);color:var(--tx-muted);
 overflow-wrap:break-word;min-width:0}

/* -- LES QUATRE CHAMPS DU SS9 : deux colonnes au bureau, une au telephone. -- */
.kp-a-felder{display:grid;grid-template-columns:auto minmax(0,1fr);
 gap:2px var(--sp-3);margin:0}
.kp-a-felder dt{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.4px;color:var(--tx-muted);text-transform:uppercase}
.kp-a-felder dd{margin:0;font-size:var(--t-klein);color:var(--tinte);
 overflow-wrap:break-word;min-width:0}

/* -- UN MANQUE SE NOMME. Il n est ni vide ni gris muet : il porte un trait,
      pour qu on ne le confonde pas avec une valeur. -- */
.kp-fehlt{display:inline-block;padding:1px 8px;border-radius:var(--r-voll);
 border:1px dashed var(--linie);color:var(--tx-muted);
 font-size:var(--t-mikro);font-style:normal}

.kp-vertagt{margin:0;font-size:var(--t-klein);color:var(--tx-muted)}
.kp-abgelehnt{margin:0;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;
 font-size:var(--t-klein);color:var(--st-warn)}
.kp-vertagt-box>summary{display:flex;align-items:center;gap:var(--sp-2);
 min-height:var(--tap);cursor:pointer;
 font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.6px;
 text-transform:uppercase;color:var(--tx-muted)}
.kp-vertagt-box>summary:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.kp-vertagt-box>.kp-liste{margin-top:var(--sp-2)}
.kp-akt{margin-top:var(--sp-2);padding-top:var(--sp-2)}

/* LE TELEPHONE GARDE LE DERNIER MOT (meme doctrine que P0). */
@media(max-width:430px){
 .kp{padding:var(--sp-2)}
 .kp-a-felder{grid-template-columns:minmax(0,1fr);gap:0}
 .kp-a-felder dd{margin-bottom:var(--sp-2)}
 .kp-akt>button{width:100%;min-height:var(--tap);justify-content:center}
}
/* ---- fin ANKER-S4-KOMPASS ---- */

/* == REDESIGN-311-KP == le Kompass redessine, mesure avant et apres (fenetre 5, 01.10.2026)
   ===================================================================
   CE QUI A ETE MESURE, A L ECRAN, AVANT UNE SEULE LIGNE DE CSS. Trois
   choses, et aucune n etait une opinion.

   ① LE BOUTON DE 1 090 PIXELS POUR UN MOT DE 81. A 1 440 px, le bouton
      Oeffnen de chaque tache occupait TOUTE la largeur de sa carte,
      treize fois et demie la place que son libelle demande, dix-huit
      fois de suite sur la page. La cause n est pas dans ce bloc : la
      classe .btn-prim de la maison porte width:100%, parce qu elle a ete
      dessinee pour le bouton unique d un formulaire. Dans une FILE, le
      meme bouton revient a chaque ligne et la page devient un mur. On ne
      touche donc pas a la classe de la maison — quinze ecrans s en
      servent a bon droit : on la borne ICI, dans la file.
      Au telephone elle garde sa pleine largeur : c est la regle du pouce,
      et elle est juste quand il n y a qu une carte sous les yeux.

   ② DIX-HUIT BARRES COLLANTES DANS UNE SEULE LISTE. Mesure au telephone :
      la rangee d actions de CHAQUE carte etait position:sticky, bottom:0,
      z-index:15, avec un fond opaque. La piece commune .aktionen-unten a
      ete ecrite pour le PIED D UN ECRAN, ou il n y en a qu un ; le
      Kompass l emprunte a l interieur d une carte REPETEE. Dix-huit pieds
      d ecran empiles dans une liste qui defile, chacun peignant sa bande
      par dessus la carte suivante. La rangee redevient ordinaire dans ce
      composant, et seulement dans lui.

   ③ LES REGLES MUETTES, LISIBLES AU LIEU D ETRE EN TAS. Vingt-deux
      phrases se suivaient dans une rangee qui passe a la ligne : deux ou
      trois par ligne, sans separation, impossible a parcourir. Elles ne
      sont pas raccourcies et aucune ne disparait — un inconnu ne se
      cache pas. Elles passent en colonnes, et la largeur d une colonne
      est MESUREE : 412 px est la largeur a partir de laquelle aucune des
      trente et une phrases relevees ne depasse deux lignes, trouvee par
      un balayage au pixel de 160 a 760. Au bureau cela fait deux
      colonnes ; au telephone une seule, et la hauteur n y gagne rien —
      c est dit, plutot que promis.
      LE PLANCHER EST BORNE PAR min(100%, …), et ce n est pas une
      precaution : pose nu, il DEBORDAIT. Mesure au telephone, une colonne
      de 412 px dans une boite de 311 — auto-fit ne descend jamais sous le
      plancher qu on lui donne, il sort du cadre. La faute n° 4 de
      l etalon, fabriquee par le remede d une autre.
      Chaque phrase recoit aussi display:inline-block, ICI et pas sur la
      classe partagee : une pilule en display:inline se fend en deux
      moities d ovale quand elle passe a la ligne (faute n° 1 de
      l etalon), et poser le remede sur la classe commune ajouterait deux
      pixels de hauteur a dix-sept pilules qui n ont rien demande.

   CE QUE CE BLOC NE TOUCHE PAS : aucun data-anker, aucune couleur, aucune
   cascade forcee, aucune ombre, aucun degrade. Il borne trois pieces
   communes a l interieur d un seul composant.
   AUCUN ACCENT GRAVE : styles.js est un GABARIT.
   =================================================================== */
.kp .aktionen-unten{position:static;z-index:auto;background:none;
 padding-bottom:0}
.kp-akt>.btn-prim{width:auto}
.kp .sm-stumm:has(.sm-stumm-punkt){display:grid;align-items:start;
 grid-template-columns:repeat(auto-fit,minmax(min(100%,412px),1fr));gap:var(--sp-2) var(--sp-3)}
.kp .sm-stumm:has(.sm-stumm-punkt)>.sm-stumm-t{grid-column:1/-1}
.kp .sm-stumm-punkt{display:inline-block}

@media(max-width:430px){
 /* Le pouce garde sa pleine largeur : une carte a la fois sous les yeux. */
 .kp-akt>.btn-prim{width:100%}
}
/* ---- fin REDESIGN-311-KP ---- */

/* ---- fin ANKER-D5-MAPPE ---- */

/* ============================================================   == ANKER-S1-NACHWEIS == LE PANNEAU DOCUMENTAIRE DE LA SCHICHT
   29.09.2026 — clause 231 du Wortlaut, clause 228 pour le rendu.

   CE QU IL HABILLE : NachweisPanel.jsx, la moitie documentaire du
   Schicht-Detail. Kunde et Vorlage, numeros du donneur d ordre,
   commande de materiel, equipe du jour, meldung de la Sakra, et
   l apercu « So steht es auf dem Nachweis ».

   CE QU IL NE FAIT PAS. Il ne pose AUCUN jeton : ceux de P0
   (== ANKER-P0-SPRACHE ==) suffisent, et un deuxieme jeu aurait
   diverge au premier theme. Il n ecrit aucune couleur en dur, aucun
   !important (le plafond de 105 ne monte pas), aucun degrade,
   aucune ombre au dela de --sh-3. Il ne repose rien que les rondes
   responsive posent plus haut, et ses media queries sont en FIN de
   bloc : le telephone garde le dernier mot.

   LE SOMBRE N A PAS UNE SEULE REGLE ICI, et c est voulu : chaque
   declaration cite un jeton de role, et les jetons de role sont
   deja basculees par P0. Une regle sombre ecrite a la main serait
   exactement la dette que DESIGN-PREMIUM section 0 decrit — « un
   jeton corrige ne corrige que ce qui le cite ».
   (Rappel propre a ce fichier : aucun backtick dans un commentaire.)
   =================================================================== */
.nw{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}

/* -- LA SECTION REPLIABLE. C est un <details> natif : il se replie sans
      un octet de JavaScript, il s ouvre au clavier, et le lecteur d ecran
      l annonce. Le marqueur par defaut est retire et remplace par un
      chevron qui tourne, pour que la cible reste une seule zone de 44 px
      au lieu d un triangle de 10. -- */
.nw-sek{padding:0;overflow:hidden}
.nw-sek-kopf{display:flex;align-items:center;gap:var(--sp-2);cursor:pointer;
 min-height:var(--tap);padding:var(--sp-2) var(--sp-3);margin:0;
 list-style:none;user-select:none;border-bottom:1px solid transparent;
 transition:background var(--tr-fix),border-color var(--tr-fix)}
.nw-sek-kopf::-webkit-details-marker{display:none}
/* Le chevron prend currentColor et NON un jeton de texte : la charte 4B veut
   qu un jeton de texte ne peigne que du texte, et ce triangle est peint par
   des bordures. currentColor suit l encre de la tete, donc il suit aussi le
   theme, sans qu une regle sombre ait a exister. */
.nw-sek-kopf::before{content:"";flex:0 0 auto;width:0;height:0;
 border-left:5px solid currentColor;border-top:4px solid transparent;
 border-bottom:4px solid transparent;transition:transform var(--tr-fix)}
.nw-sek[open]>.nw-sek-kopf::before{transform:rotate(90deg)}
.nw-sek[open]>.nw-sek-kopf{border-bottom-color:var(--linie-weich)}
.nw-sek-kopf:hover{background:var(--flaeche-tief)}
.nw-sek-kopf:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
.nw-sek-t{font-size:var(--t-kopf);font-weight:var(--fw-stark);color:var(--tinte);
 line-height:var(--lh-eng);min-width:0;overflow-wrap:break-word}
.nw-sek-b{padding:var(--sp-3);display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}

/* -- L EXPLICATION DE CHAQUE CHAMP. Deux lignes sous le controle : a quoi
      il sert, et OU il atterrit sur le document. La seconde porte l accent
      de TEXTE (--akzent-tx), jamais l or de la marque (--akzent), qui ne
      rend que 2,73 sur une surface pale : DESIGN-PREMIUM section 4. -- */
.nw-erkl{display:flex;flex-direction:column;gap:2px;margin-top:var(--sp-1)}
.nw-erkl-wozu{color:var(--tx-muted)}
.nw-erkl-landet{color:var(--akzent-tx);font-weight:var(--fw-text)}

/* -- LA VALEUR LUE, et ce qui reste a renseigner. Un champ non rempli
      s ecrit, il ne se devine pas a un tiret : charte 4B point 4. -- */
.nw-wert{display:block;font-size:var(--t-text);color:var(--tinte);
 line-height:var(--lh-text);min-width:0;overflow-wrap:break-word}
.nw-offen{color:var(--st-warn);font-weight:var(--fw-text)}
.nw-mini{display:block;font-size:var(--t-mikro);color:var(--tx-muted);
 line-height:var(--lh-text);margin-top:2px;overflow-wrap:break-word}
.nw-folge{font-size:var(--t-klein);color:var(--tx-body);line-height:var(--lh-text)}
.nw-fehler{margin-bottom:var(--sp-2)}

/* -- LES RANGEES DE CHOIX. Chaque .chip-pick garde la cible du pouce, au
      telephone comme au bureau : c est un formulaire, on y vise. -- */
.nw-wahl{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.nw-wahl>.chip-pick{min-height:var(--tap);padding-left:var(--sp-3);padding-right:var(--sp-3)}

/* -- LES TABLEAUX. Toujours dans leur .tbl-wrap : c est l enveloppe qui
      defile et qui rend l en tete collant. Un tableau sans elle est hors
      de portee au telephone, et le sweep l a mesure. -- */
.nw-mat-wrap{max-width:100%}
.nw-mat td,.nw-team-tbl td,.nw-vor td{vertical-align:top}
.nw-art,.nw-name{display:block;font-weight:var(--fw-stark);color:var(--tinte);
 line-height:var(--lh-eng);overflow-wrap:break-word}
.nw-weg{min-width:var(--tap);min-height:var(--tap);padding:0}
.nw-buchstabe{width:4ch;text-align:center;text-transform:uppercase;
 font-variant-numeric:tabular-nums}
.nw-vorschlag{margin-left:var(--sp-1)}

/* -- LE BLOC DE SAISIE D UNE LIGNE DE MATERIEL. Au bureau il se range en
      colonnes auto ajustees ; au telephone la media query de fin le remet
      en une seule. -- */
.nw-neu{display:grid;grid-template-columns:repeat(auto-fit,minmax(var(--spalte-min),1fr));
 gap:0 var(--sp-3);padding-top:var(--sp-2);border-top:1px solid var(--linie-weich);min-width:0}
.nw-neu-akt{grid-column:1/-1}
.nw-meld-z{margin-bottom:var(--sp-2)}

/* -- L APERCU. Le Kopf en une ligne de paires, la ligne de la Sakra dans
      son tableau, et la remarque qui a le droit de revenir a la ligne :
      c est la seule cellule du document qui porte une phrase. -- */
.nw-kopf-vor{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-4);
 font-size:var(--t-klein);color:var(--tx-body);line-height:var(--lh-text);
 padding:var(--sp-2) var(--sp-3);background:var(--flaeche-tief);
 border-radius:var(--r-s);min-width:0}
.nw-kopf-vor b{color:var(--tinte);font-weight:var(--fw-stark)}
/* La remarque revient a la ligne entre les MOTS (break-word) et non n importe
   ou (anywhere) : « 8 x Sh2 (6 bestellt, 2 zusätzlich) » se lit, et le banc
   v10.ein-wort-bricht-nicht-in-der-mitte reserve « anywhere » aux douze regles
   qui portent un jeton insecable. */
.nw-vor .nw-bem{white-space:normal;max-width:34ch;overflow-wrap:break-word;
 line-height:var(--lh-text)}
.nw-offen-liste{margin:0;padding:0;list-style:none;display:flex;
 flex-direction:column;gap:var(--sp-1);min-width:0}
.nw-offen-liste>li{display:flex;align-items:flex-start;gap:var(--sp-2);
 font-size:var(--t-klein);line-height:var(--lh-text);overflow-wrap:break-word}
.nw-hinweis{margin:var(--sp-1) 0 0}

/* -- LA PLACE DU PANNEAU DANS LE SCHICHT-DETAIL. -- */
.sd-nachweis{gap:var(--sp-3)}

/* -- LE TELEPHONE, EN FIN DE BLOC (DESIGN-PREMIUM section 6) : une
      colonne, les cibles au pouce, et aucun defilement en travers de la
      page — les deux tableaux defilent dans LEUR enveloppe, pas la page. -- */
@media(max-width:430px){
 .nw-neu{grid-template-columns:minmax(0,1fr)}
 .nw-sek-b{padding:var(--sp-2)}
 .nw-kopf-vor{flex-direction:column;gap:var(--sp-1)}
 .nw-vor .nw-bem{max-width:none}
 .nw-wahl>.chip-pick{flex:1 1 auto;justify-content:center}
 .nw-mat-wrap,.nw-sek .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
}
/* ---- fin ANKER-S1-NACHWEIS ---- */
/* ============================================================
   == ANKER-W2-PLANKONFLIKTE == LA QUESTION QUE LA FUSION NE TRANCHE PAS,
   ET LA PASTILLE DE QUI PLANTE EN MEME TEMPS.
   29.09.2026 — clause 241 (2) du Wortlaut, mission W2.

   DEUX PIECES, ET AUCUNE COULEUR EN DUR. Tout vient des jetons de P0
   (--flaeche, --tinte, --linie, --tx-muted, --st-*, --sp-*, --r-*, --t-*,
   --tap, --lese). Le theme sombre suit sans qu une seule regle sombre soit
   ecrite ici : c est le role du jeton, et c est la charte 4B.

   LE RENDU EST UNE EXIGENCE (clause 228). Sur ordinateur, les deux cotes
   d un conflit sont COTE A COTE, parce que c est une comparaison et qu une
   comparaison se lit d un regard. Sous 430 px ils passent l un sous
   l autre, en une colonne, cibles de 44 px, sans defilement horizontal :
   un mot trop long se coupe (overflow-wrap) au lieu de pousser la boite.

   UNE PASTILLE DE STATUT SE LIT DANS SA PASTILLE : .wchip porte deja ses
   dix jetons, ce bloc ne repeint aucun statut et ne colore aucun bouton.
   Aucun !important n est ajoute ; le plafond de 105 ne monte pas.
   (Rappel propre a ce fichier : aucun accent grave dans un commentaire.)
   =================================================================== */
.pk-wrap{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.pk-kopf{flex-wrap:wrap;gap:var(--sp-2)}
.pk-titel{min-width:0;overflow-wrap:break-word}
.pk-erklaerung{margin:0;max-width:var(--lese);
 font-size:var(--t-klein);line-height:var(--lh-lesen);color:var(--tx-muted)}
.pk-leer{margin:0}
.pk-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-3)}
.pk-fall{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-s);
 background:var(--flaeche-tief)}
.pk-ort{display:flex;align-items:baseline;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.pk-feld{font-size:var(--t-kopf);font-weight:var(--fw-stark);
 line-height:var(--lh-eng);color:var(--tinte);overflow-wrap:break-word}
.pk-wo{font-size:var(--t-klein);color:var(--tx-muted);
 line-height:var(--lh-text);overflow-wrap:break-word;min-width:0}
/* Les deux cotes : une comparaison, donc une grille de deux colonnes egales
   qui ne descend jamais sous la largeur lisible d une valeur. */
.pk-seiten{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
 gap:var(--sp-3);min-width:0}
.pk-seite{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-s);
 background:var(--flaeche)}
.pk-quelle{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted);
 line-height:var(--lh-eng);overflow-wrap:break-word}
.pk-wert{font-size:var(--t-text);font-weight:var(--fw-text);color:var(--tinte);
 line-height:var(--lh-text);overflow-wrap:break-word;word-break:break-word}
.pk-knopf{margin-top:auto;min-height:var(--tap);justify-content:center}
.pk-gespeichert{margin:0;font-size:var(--t-klein);color:var(--tx-muted);
 line-height:var(--lh-text);overflow-wrap:break-word}
.pk-fehler{margin:0}
.pk-fuss{margin-top:0}
/* -- LA PASTILLE DE PRESENCE. Discrete a cote du nom du Kasten : elle
      informe, elle ne reclame rien. Le point vit a l interieur de la
      pastille et prend sa couleur, donc le theme sombre le suit. -- */
.pp-wrap{display:inline-flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1);
 min-width:0;vertical-align:middle}
.pp-chip{display:inline-flex;align-items:center;gap:var(--sp-1);max-width:14ch}
.pp-punkt{flex:0 0 auto;width:7px;height:7px;border-radius:var(--r-voll);
 background:currentColor}
.pp-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:430px){
 /* Une colonne, et le pied d actions prend toute la largeur au pouce. */
 .pk-seiten{grid-template-columns:1fr}
 .pk-fall{padding:var(--sp-2)}
 .pk-fuss .pk-knopf{width:100%}
 .pp-chip{max-width:10ch}
}

/* ============================================================
   == ANKER-E3-LNDOSSIER == E3 · 30.09.2026 — LE LN-DOSSIER (.lnd-*),
   l ecran n 13 de la section 5 : une FILE a gauche, un DOSSIER a droite,
   la lecture du PDF dedans, et la table etapes vers statuts au pied.
   Update 11 du concept, clause 237 (un Nachweis par Baustelle).

   CE BLOC N ECRIT QUE CHEZ LUI. Les jetons de P0 (== ANKER-P0-SPRACHE ==)
   ne sont ni redefinis ni recopies : chaque regle ci-dessous les CITE.
   Aucune couleur en dur, aucune cascade FORCEE de plus (le mot lui-meme
   n est pas ecrit ici : un garde qui compte les occurrences compterait ce
   commentaire), le plafond de la maison ne monte pas d une unite.
   AUCUN ACCENT GRAVE : styles.js est un GABARIT.

   CLAUSE 228 / SECTION 4C, ce que ce bloc tient.
    · Telephone (<= 430 px) : UNE colonne — la file passe AU-DESSUS du
      dossier, la barre de decision COLLE en bas (c est elle qu on cherche
      apres avoir lu huit pages), cibles de 44 px (var(--tap)), aucun
      defilement en travers de la page (les pages du PDF defilent dans
      LEUR enveloppe), marges sures par --sicher-unten.
    · Bureau : deux colonnes, la file collante a gauche, le dossier qui
      defile ; survol et focus restent VISIBLES.
    · Un statut se lit dans sa PASTILLE (.lnd-chip) : le bouton de la file
      reste NEUTRE, quel que soit l etat de son dossier.
   ============================================================ */
.lnd{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.lnd-kopf-t{min-width:0}
.lnd-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2)}

/* LA BALANCE DE LA FILE. Chaque marque montre ce qu elle retiendrait
   SEULE ; un etat inconnu se compte a part, jamais range dans un voisin. */
.lnd-filter{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;
 gap:var(--sp-2);padding:var(--sp-2) 0;background:var(--grund);
 border-bottom:1px solid var(--linie-weich)}
.lnd-f{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-1);
 min-height:var(--tap);min-width:var(--tap);padding:0 10px;border-radius:var(--r-voll);
 border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);
 font-size:var(--t-klein);font-weight:var(--fw-text);font-variant-numeric:tabular-nums;
 cursor:pointer;transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
.lnd-f:hover:not(:disabled){border-color:var(--akzent);box-shadow:var(--sh-1)}
.lnd-f:disabled{opacity:.5;cursor:not-allowed}
.lnd-f:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.lnd-f-an{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}
.lnd-f-z{display:inline-flex;align-items:center;justify-content:center;min-width:20px;
 padding:0 5px;border-radius:var(--r-voll);background:var(--st-neutral-fl);
 color:var(--tx-muted);font-size:var(--t-mikro);font-weight:var(--fw-zahl)}

/* LA PASTILLE DU STATUT — et elle seule porte la couleur (charte 4B.6). */
.lnd-chip{display:inline-block;padding:1px 8px;border-radius:var(--r-voll);
 font-size:var(--t-mikro);font-weight:var(--fw-text);overflow-wrap:break-word}
.lnd-chip-gruen{background:var(--st-ok-fl);color:var(--st-ok)}
.lnd-chip-orange{background:var(--st-warn-fl);color:var(--st-warn)}
.lnd-chip-rot{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.lnd-chip-blau{background:var(--st-info-fl);color:var(--st-info)}
.lnd-chip-grau{background:var(--st-neutral-fl);color:var(--tx-muted)}

/* LES DEUX ESPACES. Au telephone ils s empilent ; au bureau la file tient
   sa colonne et le dossier defile a cote d elle. */
.lnd-raum{display:grid;grid-template-columns:1fr;gap:var(--sp-3);min-width:0}
.lnd-file{min-width:0}
.lnd-file-liste{display:flex;flex-direction:column;gap:var(--sp-2);
 margin:0;padding:0;list-style:none}
.lnd-karte{display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-1);
 width:100%;min-height:var(--tap);padding:var(--sp-3);text-align:left;
 border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);
 color:var(--tinte);cursor:pointer;
 transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
.lnd-karte:hover{border-color:var(--akzent);box-shadow:var(--sh-1)}
.lnd-karte:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.lnd-karte-an{border-color:var(--akzent);background:var(--akzent-weich)}
.lnd-karte-t{font-weight:var(--fw-stark);line-height:var(--lh-eng);overflow-wrap:break-word}
.lnd-karte-z{font-size:var(--t-klein);color:var(--tx-muted);
 font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.lnd-karte-f{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.lnd-karte-n{font-size:var(--t-mikro);color:var(--tx-muted);
 font-variant-numeric:tabular-nums}

/* LE DOSSIER. Onze cases, dans l ordre ou l on decide. */
.lnd-dossier{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.lnd-d-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2)}
.lnd-d-kopf h3{margin:0;min-width:0;overflow-wrap:break-word}
.lnd-satz{margin:0;max-width:var(--lese);font-size:var(--t-klein);
 line-height:var(--lh-text);color:var(--tx-body);overflow-wrap:break-word}
.lnd-gitter{display:grid;grid-template-columns:1fr;gap:var(--sp-2) var(--sp-4);margin:0;padding:0}
.lnd-paar{display:flex;gap:var(--sp-2);align-items:baseline;min-width:0}
.lnd-paar dt{flex:0 0 auto;min-width:8.5em;margin:0;font-size:var(--t-mikro);
 text-transform:uppercase;letter-spacing:.04em;color:var(--tx-muted)}
.lnd-paar dd{margin:0;min-width:0;font-size:var(--t-klein);line-height:var(--lh-text);
 color:var(--tinte);overflow-wrap:break-word}
/* CE QUI MANQUE S ECRIT. Une case vide se lirait comme une case sans objet. */
.lnd-offen{font-style:italic;color:var(--tx-muted)}
.lnd-mono{font-variant-numeric:tabular-nums;font-feature-settings:"tnum";
 letter-spacing:.01em;overflow-wrap:anywhere}
.lnd-warn{margin:0;padding:var(--sp-2) var(--sp-3);border-left:3px solid var(--st-warn);
 background:var(--st-warn-fl);color:var(--tinte);border-radius:var(--r-s);
 font-size:var(--t-klein);line-height:var(--lh-text);overflow-wrap:break-word}
.lnd-ok{margin:0;font-size:var(--t-klein);color:var(--tx-muted)}
.lnd-grund{font-size:var(--t-mikro);color:var(--tx-muted);overflow-wrap:break-word}

/* LA CHECKLIST, LES TAGES, LES FASSUNGEN — trois listes sobres. */
.lnd-check h4,.lnd-tage h4,.lnd-versionen h4{margin:0 0 var(--sp-2);
 font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.04em;
 color:var(--tx-muted)}
.lnd-check ul,.lnd-tage ul,.lnd-versionen ol{display:flex;flex-direction:column;
 gap:var(--sp-2);margin:0;padding:0 0 0 var(--sp-4)}
.lnd-check ul{padding-left:0;list-style:none}
.lnd-check li{font-size:var(--t-klein);line-height:var(--lh-text);overflow-wrap:break-word}
.lnd-check-sperrt{color:var(--tinte)}
.lnd-check-hinweis{color:var(--tx-body)}
.lnd-tage ul{list-style:none;padding-left:0}
.lnd-tage li{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);
 padding:var(--sp-2) 0;border-bottom:1px solid var(--linie-weich);min-width:0}
.lnd-tag-d{font-weight:var(--fw-text)}
.lnd-tag-k{font-size:var(--t-mikro);color:var(--tx-muted)}
.lnd-versionen li{font-size:var(--t-mikro);color:var(--tx-muted);overflow-wrap:break-word}

/* LE LECTEUR DE PDF. Le defilement vit DANS son enveloppe : une page de
   2000 px de large ne pousse pas la page entiere de cote. */
.lnd-leser{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.lnd-leser-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.lnd-seiten{display:flex;flex-direction:column;gap:var(--sp-3);
 max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch;
 padding:var(--sp-2);border:1px solid var(--linie);border-radius:var(--r-m);
 background:var(--flaeche)}
.lnd-seiten-paar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
 gap:var(--sp-2)}
.lnd-seite{display:block;width:100%;height:auto;border-radius:var(--r-s);
 box-shadow:var(--sh-1)}

/* LA DECISION. Elle reste ACCESSIBLE pendant la lecture. */
.lnd-entscheidung{display:flex;flex-wrap:wrap;gap:var(--sp-3);align-items:flex-end;
 padding:var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);
 background:var(--flaeche)}
.lnd-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;flex:0 1 14em}
.lnd-feld-weit{flex:1 1 20em}
.lnd-entscheidung-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-left:auto}

/* LA TABLE ETAPES VERS STATUTS, au pied — repliee par defaut. */
.lnd-tabelle{border-top:1px solid var(--linie-weich);padding-top:var(--sp-3)}
.lnd-tabelle summary{min-height:var(--tap);display:flex;align-items:center;
 cursor:pointer;font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tinte)}
.lnd-tabelle summary:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.lnd-tabelle .tbl{width:100%}

@media(min-width:900px){
 .lnd-raum{grid-template-columns:minmax(18rem,22rem) minmax(0,1fr)}
 .lnd-file{position:sticky;top:calc(var(--tap) + var(--sp-3));align-self:start;
  max-height:calc(100vh - 8rem);overflow:auto}
 .lnd-gitter{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(min-width:1280px){
 .lnd-gitter{grid-template-columns:repeat(3,minmax(0,1fr))}
}
/* LE TELEPHONE GARDE LE DERNIER MOT (meme doctrine que P0). */
@media(max-width:430px){
 .lnd-raum{grid-template-columns:1fr}
 .lnd-gitter{grid-template-columns:1fr;gap:var(--sp-2)}
 .lnd-paar{flex-direction:column;gap:2px}
 .lnd-paar dt{min-width:0}
 .lnd-f{flex:1 1 100%}
 .lnd-seiten{max-height:60vh}
 .lnd-seiten-paar{grid-template-columns:1fr}
 .lnd-feld,.lnd-feld-weit{flex:1 1 100%}
 /* CE QU ON CHERCHE APRES HUIT PAGES : le bouton de decision. Il colle
    en bas, pleine largeur, au-dessus de la barre du systeme. */
 .lnd-entscheidung{position:sticky;bottom:0;z-index:3;
  padding-bottom:calc(var(--sp-3) + var(--sicher-unten));
  box-shadow:0 -1px 0 var(--linie)}
 .lnd-entscheidung-akt{margin-left:0;width:100%}
 .lnd-entscheidung-akt>button{flex:1 1 100%;min-height:var(--tap)}
 .lnd-tabelle .tbl{display:block;overflow-x:auto;-webkit-overflow-scrolling:touch}
}
/* ---- fin ANKER-E3-LNDOSSIER ---- */
/* ============================================================   == ANKER-F1-MATERIALLAGE == MATERIAL-LAGE MIT VERBRAUCH (.mlv-*)
   30.09.2026 — update 12 du concept, Wortlaut 219 ; clause 228 pour
   le rendu, clause 220 pour les Box de l ATWS.

   CE QU IL HABILLE : MaterialLageVerbrauch.jsx — le plan d une
   Schicht contre le geste physique. A gauche ce qui a ete demande
   et reserve, a droite ce qui est sorti, arrive, utilise, rendu ou
   perdu, et au milieu la seule colonne qui compte : le VERBRAUCH
   CONFIRME. Quand il manque, la cellule ecrit son motif ; elle ne
   reste jamais blanche, parce qu une case blanche se lit « oublie ».

   CE QU IL NE FAIT PAS. Il ne pose AUCUN jeton : ceux de P0
   (== ANKER-P0-SPRACHE ==) suffisent. Aucune couleur en dur, aucune
   regle forcee (le plafond de 105 ne monte pas), aucune regle sombre
   ecrite a la main — chaque declaration cite un jeton de role, et
   les jetons de role sont deja basculees par P0. Le mot de la cascade
   forcee ne s ecrit pas ici, meme en commentaire : il a deja fait
   rougir le banc de D1 le 29.09.

   LE TABLEAU EST UN TABLEAU AU BUREAU ET UNE PILE DE FICHES AU
   TELEPHONE, et c est la seule facon honnete : sept nombres sur
   430 px ne tiennent pas en ligne, et un defilement en travers
   cacherait justement la colonne du verbrauch. La bascule est en FIN
   de bloc (DESIGN-PREMIUM section 6) : le telephone garde le dernier
   mot. Les en-tetes de la pile restent collants, les actions
   descendent en bas, et chaque cible garde ses 44 px.
   (Rappel propre a ce fichier : aucun accent grave dans un commentaire.)
   =================================================================== */
.mlv{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}

/* -- LA TETE DE L ECRAN : la Schicht, et ce que le bilan dit d elle en
      un coup d oeil. Elle COLLE, parce qu on lit la liste en descendant
      et qu une colonne sans son titre ne veut plus rien dire. -- */
.mlv-kopf{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;
 align-items:baseline;gap:var(--sp-1) var(--sp-3);padding:var(--sp-2) var(--sp-3);
 background:var(--flaeche);border-bottom:1px solid var(--linie-weich);min-width:0}
.mlv-kopf-t{font-size:var(--t-kopf);font-weight:var(--fw-stark);color:var(--tinte);
 line-height:var(--lh-eng);min-width:0;overflow-wrap:break-word}
.mlv-kopf-d{font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-text)}
.mlv-kopf-marke{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.04em;color:var(--st-warn);
 padding:2px var(--sp-2);border-radius:var(--r-voll);background:var(--st-warn-fl)}

/* -- LE TABLEAU DU BUREAU. Dans son .tbl-wrap, comme tous les tableaux de
      la maison : c est l enveloppe qui defile et qui tient l en tete. -- */
.mlv-tbl{width:100%}
.mlv-tbl td,.mlv-tbl th{vertical-align:top}
.mlv-zahl{text-align:right;font-variant-numeric:tabular-nums;
 font-weight:var(--fw-zahl);color:var(--tinte);white-space:nowrap}
.mlv-art{display:block;font-weight:var(--fw-stark);color:var(--tinte);
 line-height:var(--lh-eng);overflow-wrap:break-word}
.mlv-mini{display:block;font-size:var(--t-mikro);color:var(--tx-muted);
 line-height:var(--lh-text);margin-top:2px;overflow-wrap:break-word}

/* -- LA COLONNE DU VERBRAUCH CONFIRME. C est la raison d etre de l ecran :
      elle est marquee, et son absence l est autant que sa presence. -- */
.mlv-ist{font-variant-numeric:tabular-nums;font-weight:var(--fw-stark);
 color:var(--akzent-tx);white-space:nowrap}
.mlv-ist-offen{font-weight:var(--fw-text);color:var(--st-warn);white-space:normal;
 overflow-wrap:break-word}

/* -- LES SEPT ETATS, EN PASTILLES. Le statut vit DANS sa pastille et non
      dans la couleur d un bouton voisin (le faux vert du pictogramme) : la
      pastille porte le mot ET la teinte, donc elle se lit sans couleur. -- */
.mlv-zst{display:inline-flex;align-items:center;gap:var(--sp-1);
 font-size:var(--t-mikro);font-weight:var(--fw-stark);line-height:var(--lh-eng);
 padding:2px var(--sp-2);border-radius:var(--r-voll);white-space:nowrap;
 background:var(--st-neutral-fl);color:var(--st-neutral)}
.mlv-zst-benutzt{background:var(--st-ok-fl);color:var(--st-ok)}
.mlv-zst-ausgegeben,.mlv-zst-angekommen{background:var(--st-info-fl);color:var(--st-info)}
.mlv-zst-verloren{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.mlv-zst-zurueck,.mlv-zst-reserviert{background:var(--st-neutral-fl);color:var(--st-neutral)}

/* -- LA PROVENANCE. Un <details> natif : il se replie sans un octet de
      JavaScript, il s ouvre au clavier, et sa tete est une cible entiere
      de 44 px au lieu d un triangle de 10. -- */
.mlv-herkunft{margin-top:var(--sp-1)}
.mlv-herkunft-kopf{display:flex;align-items:center;gap:var(--sp-2);cursor:pointer;
 min-height:var(--tap);list-style:none;user-select:none;
 font-size:var(--t-mikro);color:var(--tx-muted);line-height:var(--lh-text)}
.mlv-herkunft-kopf::-webkit-details-marker{display:none}
.mlv-herkunft-kopf::before{content:"";flex:0 0 auto;width:0;height:0;
 border-left:5px solid currentColor;border-top:4px solid transparent;
 border-bottom:4px solid transparent;transition:transform var(--tr-fix)}
.mlv-herkunft[open]>.mlv-herkunft-kopf::before{transform:rotate(90deg)}
.mlv-herkunft-kopf:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
.mlv-herkunft-liste{margin:0;padding:0 0 0 var(--sp-3);list-style:none;
 display:flex;flex-direction:column;gap:2px;min-width:0}
.mlv-herkunft-liste>li{font-size:var(--t-mikro);color:var(--tx-body);
 line-height:var(--lh-text);overflow-wrap:break-word}

/* -- LA SAISIE D UN VERBRAUCH. Trois champs et un bouton, en colonnes
      auto ajustees au bureau, en une colonne au telephone. -- */
.mlv-neu{display:grid;grid-template-columns:repeat(auto-fit,minmax(var(--spalte-min),1fr));
 gap:var(--sp-2) var(--sp-3);padding-top:var(--sp-2);
 border-top:1px solid var(--linie-weich);min-width:0}
.mlv-neu-akt{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:var(--sp-2);
 justify-content:flex-end}
.mlv-neu-akt>button{min-height:var(--tap)}
.mlv-fehler{margin-bottom:var(--sp-2)}
.mlv-weg{min-width:var(--tap);min-height:var(--tap);padding:0}
.mlv-leer{padding:var(--sp-4) var(--sp-3);text-align:center}

/* -- LA PILE DU TELEPHONE. Elle existe au bureau aussi (masquee), pour que
      le meme JSX serve les deux : deux arbres divergeraient au premier
      correctif. -- */
.mlv-pile{display:none;flex-direction:column;gap:var(--sp-2);min-width:0}
.mlv-fiche{display:flex;flex-direction:column;gap:var(--sp-1);
 padding:var(--sp-3);min-width:0}
.mlv-fiche-kopf{display:flex;flex-wrap:wrap;align-items:baseline;
 gap:var(--sp-1) var(--sp-2);min-width:0}
.mlv-paare{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));
 gap:var(--sp-1) var(--sp-3);min-width:0}
.mlv-paar{display:flex;justify-content:space-between;gap:var(--sp-2);
 font-size:var(--t-klein);line-height:var(--lh-text);min-width:0}
.mlv-paar>dt{color:var(--tx-muted);overflow-wrap:break-word}
.mlv-paar>dd{margin:0;font-variant-numeric:tabular-nums;
 font-weight:var(--fw-zahl);color:var(--tinte);white-space:nowrap}

/* -- LE TELEPHONE, EN FIN DE BLOC : une colonne, les cibles au pouce, et
      aucun defilement en travers de la page. Le tableau cede la place a la
      pile — il ne defile pas dans un couloir de 430 px, il disparait. -- */
@media(max-width:430px){
 .mlv-tbl-wrap{display:none}
 .mlv-pile{display:flex}
 .mlv-kopf{padding:var(--sp-2)}
 .mlv-neu{grid-template-columns:minmax(0,1fr)}
 .mlv-neu-akt{justify-content:stretch}
 .mlv-neu-akt>button{flex:1 1 auto;justify-content:center}
 .mlv-paare{grid-template-columns:minmax(0,1fr)}
}
/* ---- fin ANKER-F1-MATERIALLAGE ---- */

/* ===================================================================
   == ANKER-E4-ABRECHNUNG == LA DOUBLE VALEUR DU LOHN-MANAGER (.ze-abr-*)
   30.09.2026 — update 16 du concept, clauses 222 et 223 du Wortlaut,
   clause 228 (rendu premium), posee sur les jetons de P0.

   CE QUE CE BLOC HABILLE. La septieme colonne de la Zeiterfassung : ce
   que le systeme propose, ce que le Lohn-Manager decompte, l ecart entre
   les deux en minutes et en euros, le motif du terrain, et les trois
   regards de la Geschaftsfuhrung, du Teamleiter et de l Administrator.

   LA REGLE DE MISE EN PAGE, ET ELLE N EST PAS DECORATIVE. Les deux
   valeurs sont COTE A COTE et de meme taille : c est la phrase de Wilfrid
   (« il doitavoir ce que le systeme propose ET ce que lui il abrechnen »)
   traduite en pixels. Mettre la proposition en petit, ou la cacher apres
   un decompte, rendrait invisible l ecart dont il demande l explication.
   Sous 430 px elles s empilent, la proposition d abord, dans le meme
   ordre de lecture.

   AUCUNE COULEUR EN DUR, aucun !important neuf : les etats passent par
   les pastilles de la maison (.wchip green / amber / slate), et le
   « pas mesure » par .ze-unbekannt, qui existe deja et qui s italise.

   LES LARGEURS. Le bloc Z2 repartissait six colonnes en pour cent ; la
   septieme les deborderait. Elles sont donc REPOSEES ici, toutes les
   sept, plutot que retouchees une par une chez Z2 : une repartition qui
   vit a deux endroits diverge au premier ajout. Le total fait 100.
   =================================================================== */
.ze-person{width:14%}
.ze-plan{width:10%}
.ze-ist{width:18%}
.ze-abw{width:8%}
.ze-abr{min-width:0;width:22%}
.ze-praesenz{width:14%}
.ze-durch{width:14%}

.ze-abr-box{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
/* LES DEUX VALEURS, A EGALITE. Meme flex des deux cotes (1 1 0) : aucune
   ne prend le pas sur l autre parce qu elle contient un mot de plus. */
.ze-abr-paar{display:flex;gap:var(--sp-3);min-width:0;flex-wrap:wrap}
.ze-abr-vor,.ze-abr-end{display:flex;flex-direction:column;gap:2px;
 flex:1 1 0;min-width:0}
.ze-abr-vor b,.ze-abr-end b{font-size:var(--t-basis);font-weight:var(--fw-zahl);
 font-variant-numeric:tabular-nums;overflow-wrap:break-word}
/* L intitule d une valeur : discret, en capitales CSS et jamais dans le
   texte — une chaine ecrite en majuscules ne se traduit pas deux fois. */
.ze-abr-l{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.04em;color:var(--tx-muted)}
/* La provenance d une valeur, et la phrase qui dit que le systeme ne
   savait rien : la meme voix basse, jamais un avertissement rouge. */
.ze-abr-q{font-size:var(--t-mikro);color:var(--tx-muted);overflow-wrap:break-word}

.ze-abr-diff{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 min-width:0;font-variant-numeric:tabular-nums}

.ze-abr-grund{display:flex;flex-direction:column;gap:2px;min-width:0;
 padding:var(--sp-2);border:1px solid var(--linie);border-radius:var(--r-s);
 background:var(--flaeche-tief);font-size:var(--t-klein);
 line-height:var(--lh-text)}
.ze-abr-text{overflow-wrap:break-word;max-width:var(--lese)}
.ze-abr-beleg{font-size:var(--t-mikro);color:var(--tx-muted);
 overflow-wrap:break-word}
/* 01.10.2026 · decision 40 : la marque du Nachtrag, pastille puis motif,
   qui passent a la ligne plutot que de pousser la case. */
.ze-abr-nachtrag{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1);
 min-width:0;overflow-wrap:break-word}

/* LES TROIS REGARDS SUR UNE LIGNE. Ils ne bloquent rien : ce sont des
   pastilles d etat, pas des boutons — et le bouton, lui, est a cote et
   porte son propre mot. */
.ze-abr-blick{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 min-width:0}

.ze-abr-form{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-2);border:1px solid var(--linie);border-radius:var(--r-s);
 background:var(--flaeche-tief)}
/* Le champ patient occupe toute la largeur du formulaire, son refus
   compris : un motif coupe en deux mots ne se lit pas. */
.ze-abr-form .gf{display:flex;flex-direction:column;gap:2px;min-width:0}
.ze-abr-form .gf>input,.ze-abr-form .gf>textarea{width:100%;min-width:0;
 min-height:var(--tap)}
.ze-abr-form .gf>textarea{min-height:calc(var(--tap) * 2);resize:vertical}
.ze-abr-tat{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}

/* CE QUE LA CLOTURE MONTRE SANS L EMPECHER (I1, 30.09.2026).
   Une BANDE, pas une boite d alerte : le concept dit que le regard ne
   bloque pas la paie, et une bordure rouge pleine largeur ferait lire
   « tu ne peux pas clore ». Le compte porte sa pastille ambre, la phrase
   qui libere est a la voix basse de .ze-abr-q, et la liste nomme chaque
   ecart. Aucune couleur en dur : les jetons de P0 seuls. */
.ze-ungesehen{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);
 min-width:0;padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie);
 border-radius:var(--r-s);background:var(--flaeche-tief);
 font-size:var(--t-klein);line-height:var(--lh-text)}
.ze-ungesehen-liste{flex:1 1 100%;margin:var(--sp-1) 0 0;padding:0;
 list-style:none;display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.ze-ungesehen-liste li{display:flex;flex-wrap:wrap;align-items:baseline;
 gap:var(--sp-2);min-width:0;overflow-wrap:break-word}
.ze-ungesehen-liste b{font-weight:var(--fw-stark);color:var(--tinte)}

/* -- LE TELEPHONE GARDE LE DERNIER MOT : la media query en FIN de bloc. -- */
@media(max-width:430px){
 /* UNE COLONNE. Les sept largeurs retombent a auto comme chez Z2, et les
    deux valeurs s empilent : la proposition d abord, le decompte dessous,
    dans l ordre ou l oeil doit les comparer. */
 .ze-person,.ze-plan,.ze-ist,.ze-abw,.ze-abr,.ze-praesenz,.ze-durch{width:auto}
 .ze-abr-paar{flex-direction:column;gap:var(--sp-2)}
 .ze-abr-vor,.ze-abr-end{flex:1 1 100%}
 /* CIBLES AU POUCE : chaque bouton de la case prend la ligne entiere. */
 .ze-abr-tat>button{flex:1 1 100%;min-height:var(--tap);justify-content:center}
 .ze-abr-blick{gap:var(--sp-1)}
 /* La bande de cloture passe en colonne : chaque ecart sur sa ligne,
    sans defilement horizontal. */
 .ze-ungesehen{flex-direction:column;align-items:flex-start}
 .ze-ungesehen-liste li{flex-direction:column;gap:2px}
}
/* ---- fin ANKER-E4-ABRECHNUNG ---- */
/* ============================================================
   == ANKER-E1-WIRTSCHAFT == L ECRAN WIRTSCHAFT (30.09.2026)
   Update 9 du concept de professionnalisation du 28.09, Wortlaut 219,
   clause 228 (rendu premium et responsive) et charte 4B.

   CE QUE CE BLOC NE FAIT PAS. Il n ecrit pas une seule couleur en dur :
   les quatre etats de montant, les trois niveaux d Erloes et les trois
   verdicts citent les jetons de statut de P0 (--st-ok, --st-warn,
   --st-gefahr, --st-info, --st-neutral et leurs aplats), qui portent
   deja leurs deux themes. Il n ajoute aucun !important : le plafond de
   105 ne monte pas. Il ne repose aucune propriete des rondes responsive.

   LA REGLE DE LECTURE DE CET ECRAN. Ce qui est MESURE se lit en chiffres
   tabulaires, sombre et aligne a droite ; ce qui est OUVERT (inconnu, non
   affecte, facture en attente) se lit en encre attenuee et en italique.
   L oeil doit distinguer les deux AVANT de lire le mot : c est la moitie
   visuelle de la regle du moteur, et c est pour cela que la classe
   .wis-offen existe.

   Garde : src/modules/statistik/__tests__/e1-der-schirm-wirtschaft.test.jsx
   (Rappel propre a ce fichier : aucun accent grave dans un commentaire.)
   =========================================================== */
.wis{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}

/* -- L EN-TETE COLLANT. Le choix du chantier, la completude et le verdict
      restent sous les yeux pendant qu on descend dans les preuves : c est
      la seule facon de ne pas lire un chiffre en ayant oublie combien du
      tableau est ferme. -- */
.wis-kopf{position:sticky;top:0;z-index:3;display:flex;flex-direction:column;
 gap:var(--sp-2);padding:var(--sp-3);border-radius:var(--r-m);
 background:var(--flaeche-hoch);border:1px solid var(--linie);box-shadow:var(--sh-2)}
.wis-kopf-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-3)}
.wis-titel{margin:0;font-size:var(--t-titel);font-weight:var(--fw-stark);color:var(--tinte)}
.wis-wahl{display:flex;align-items:center;gap:var(--sp-2);flex:1 1 240px;min-width:0}
.wis-wahl-w{font-size:var(--t-klein);color:var(--tx-muted);white-space:nowrap}
.wis-wahl .inp{flex:1 1 auto;min-width:0;min-height:var(--tap)}

/* -- LA COMPLETUDE, AVANT TOUT MOT DE DEFICIT. Trois tons, trois jetons.
      Une lacune BLOQUANTE porte son signe : elle est la raison pour
      laquelle le verdict d a cote dit vermutet et non bestaetigt. -- */
.wis-voll{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2);
 padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 border-left:3px solid var(--st-neutral);background:var(--st-neutral-fl)}
.wis-voll-zahl{font-size:var(--t-kopf);font-weight:var(--fw-zahl);
 font-variant-numeric:tabular-nums}
.wis-voll-wort{font-size:var(--t-klein);font-weight:var(--fw-text)}
.wis-voll-vollstaendig{border-left-color:var(--st-ok);background:var(--st-ok-fl);color:var(--st-ok)}
.wis-voll-teilweise{border-left-color:var(--st-warn);background:var(--st-warn-fl);color:var(--st-warn)}
.wis-voll-unzureichend{border-left-color:var(--st-gefahr);background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.wis-luecken{flex:1 1 100%;margin:var(--sp-1) 0 0;padding:0;list-style:none;
 display:flex;flex-direction:column;gap:2px;font-size:var(--t-klein)}
.wis-luecken li{color:var(--tx-body)}
.wis-luecken .wis-sperrt{font-weight:var(--fw-stark)}

/* -- LE VERDICT. Quatre mots, quatre tons, et jamais un score nu. -- */
.wis-urteil{padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 font-size:var(--t-text);line-height:var(--lh-text);
 border:1px solid var(--linie);background:var(--flaeche)}
.wis-urteil b{margin-right:var(--sp-2)}
.wis-rot{border-color:var(--st-gefahr);background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.wis-orange{border-color:var(--st-warn);background:var(--st-warn-fl);color:var(--st-warn)}
.wis-gruen{border-color:var(--st-ok);background:var(--st-ok-fl);color:var(--st-ok)}
.wis-grau{border-color:var(--st-neutral);background:var(--st-neutral-fl);color:var(--st-neutral)}
.wis-rot-t{color:var(--st-gefahr)}
.wis-gruen-t{color:var(--st-ok)}

.wis-h3{margin:0 0 var(--sp-2);font-size:var(--t-kopf);font-weight:var(--fw-stark);color:var(--tinte)}
.wis-hinweis{margin:0 0 var(--sp-2);font-size:var(--t-klein);color:var(--tx-muted);
 max-width:var(--lese);line-height:var(--lh-lesen)}
.wis-leer{padding:var(--sp-3);border-radius:var(--r-s);border:1px dashed var(--linie-stark);
 color:var(--tx-muted);font-size:var(--t-klein);text-align:center}

/* -- LES TROIS NIVEAUX D ERLOES. Trois cartes de meme poids : aucune n est
      le vrai chiffre, et c est justement ce que l ecran doit dire. -- */
.wis-stufen{display:grid;gap:var(--sp-3);
 grid-template-columns:repeat(auto-fit,minmax(var(--spalte-min),1fr))}
.wis-stufe{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-3);border-radius:var(--r-m);background:var(--flaeche);
 border:1px solid var(--linie);box-shadow:var(--sh-1);
 transition:box-shadow var(--tr-fix),transform var(--tr-fix)}
.wis-stufe:hover{box-shadow:var(--sh-2);transform:translateY(-1px)}
.wis-stufe-eins{border-top:3px solid var(--akzent)}
.wis-stufe-zwei{border-top:3px solid var(--st-ok)}
.wis-stufe-drei{border-top:3px solid var(--st-info)}
.wis-stufe-kopf{display:flex;flex-direction:column;gap:2px;min-width:0}
.wis-stufe-titel{font-size:var(--t-klein);color:var(--tx-muted);font-weight:var(--fw-text)}
.wis-stufe-zahl{font-size:var(--t-titel);font-weight:var(--fw-zahl);color:var(--tinte);
 font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wis-schaetzung{font-size:var(--t-klein);color:var(--st-info)}
.wis-vorbehalt{font-size:var(--t-klein);color:var(--st-warn);
 padding:var(--sp-1) var(--sp-2);border-radius:var(--r-s);background:var(--st-warn-fl)}

/* -- LA DESCENTE PAR IDENTIFIANTS. Le triangle ouvre les actes source. Un
      acte SANS identifiant se montre attenue : il ne se clique pas, et on
      ne fabrique pas un lien mort pour faire joli. -- */
.wis-mehr{align-self:flex-start;min-height:var(--tap);padding:0 var(--sp-2);
 border:1px solid var(--linie);border-radius:var(--r-knopf);background:transparent;
 color:var(--tx-body);font-size:var(--t-klein);cursor:pointer;
 transition:border-color var(--tr-fix),background var(--tr-fix)}
.wis-mehr:hover{border-color:var(--akzent);background:var(--akzent-weich)}
.wis-belege{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;
 gap:var(--sp-1);font-size:var(--t-klein)}
.wis-belege li{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2);
 padding:var(--sp-1) 0;border-top:1px solid var(--linie-weich);min-width:0}
.wis-beleg-art{text-transform:uppercase;letter-spacing:.04em;font-size:var(--t-mikro);
 color:var(--tx-muted)}
.wis-beleg-id{font-family:var(--jf-mono);color:var(--tinte);
 overflow-wrap:anywhere}
.wis-beleg-label{flex:1 1 120px;color:var(--tx-body);min-width:0;overflow-wrap:break-word}
.wis-ohne-id{opacity:.72;font-style:italic}
.wis-formel{color:var(--tx-muted);font-style:italic;overflow-wrap:anywhere}

/* -- LE MONTANT QUI SAIT CE QU IL EST. Mesure : chiffres tabulaires,
      encre pleine. Ouvert : encre attenuee et italique, pour que l oeil
      distingue AVANT de lire le mot. -- */
.wis-betrag{font-variant-numeric:tabular-nums;color:var(--tinte);white-space:nowrap}
.wis-offen{color:var(--tx-muted);font-style:italic;white-space:normal}

.wis-gegen{display:grid;gap:var(--sp-1) var(--sp-3);margin-top:var(--sp-3);
 grid-template-columns:auto 1fr auto 1fr auto 1fr;align-items:baseline;
 font-size:var(--t-text)}
.wis-gegen span{color:var(--tx-muted);font-size:var(--t-klein)}
.wis-gegen b{font-variant-numeric:tabular-nums;color:var(--tinte)}

/* -- QUI PESE. Chaque ligne porte la NATURE de sa cause : une hypothese ne
      se lit pas comme une certitude, et un contributeur deja couvert par un
      levier plus grand reste visible, attenue, avec son motif. -- */
.wis-rang{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:var(--sp-2)}
.wis-rang-z{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;
 padding:var(--sp-2);border-radius:var(--r-s);background:var(--flaeche);
 border:1px solid var(--linie)}
.wis-stumm{opacity:.68}
.wis-rang-t{flex:1 1 200px;min-width:0;color:var(--tinte);overflow-wrap:break-word}
.wis-rang-b{font-variant-numeric:tabular-nums;font-weight:var(--fw-stark);color:var(--tinte)}
.wis-rang-h{flex:1 1 100%;font-size:var(--t-klein);color:var(--tx-muted)}
.wis-art{padding:2px var(--sp-2);border-radius:var(--r-voll);font-size:var(--t-mikro);
 font-weight:var(--fw-stark);text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.wis-art-bestaetigt{background:var(--st-ok-fl);color:var(--st-ok)}
.wis-art-hypothese{background:var(--st-info-fl);color:var(--st-info)}
.wis-art-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);
 grid-column:1 / -1}
.wis-ungedeckt{margin-top:var(--sp-2);padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--t-klein)}

.wis-nenner{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-bottom:var(--sp-3)}
.wis-chip{min-height:var(--tap)}
.wis-vergleich{display:grid;gap:var(--sp-2);
 grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
.wis-vergleich>div{display:flex;flex-direction:column;gap:2px;padding:var(--sp-2);
 border-radius:var(--r-s);background:var(--flaeche-tief)}
.wis-vergleich span{font-size:var(--t-klein);color:var(--tx-muted)}
.wis-vergleich b{font-size:var(--t-kopf);font-variant-numeric:tabular-nums;color:var(--tinte)}
.wis-vergleich .wis-formel{grid-column:1 / -1;margin:0;font-size:var(--t-klein)}

/* -- LE TABLEAU DES SERIES. Sur telephone il defile DANS son cadre, jamais
      la page : un defilement horizontal de page casse la lecture de tout
      l ecran (clause 228). -- */
.wis-tabelle-halt{overflow-x:auto;-webkit-overflow-scrolling:touch;
 border:1px solid var(--linie);border-radius:var(--r-s)}
.wis-tabelle{width:100%;border-collapse:collapse;font-size:var(--t-klein)}
.wis-tabelle th,.wis-tabelle td{padding:var(--sp-2);text-align:left;
 border-bottom:1px solid var(--linie-weich);white-space:nowrap}
.wis-tabelle th{position:sticky;top:0;background:var(--flaeche-hoch);color:var(--tx-muted);
 font-weight:var(--fw-text)}
.wis-tabelle .num{text-align:right;font-variant-numeric:tabular-nums}
.wis-tabelle tbody tr:hover{background:var(--flaeche-tief)}

/* -- LE SIMULATEUR. Trois groupes nommes, et la phrase du contrat au-dessus :
      rien n est comptabilise. Les champs gardent leur texte pendant la
      frappe (clause 249) ; le calcul ne part qu au bouton. -- */
.wis-sim{display:grid;gap:var(--sp-3);
 grid-template-columns:repeat(auto-fit,minmax(var(--spalte-min),1fr))}
.wis-sim-g{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;
 padding:var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);
 background:var(--flaeche)}
.wis-sim-g legend{padding:0 var(--sp-2);font-size:var(--t-klein);
 font-weight:var(--fw-stark);color:var(--tx-muted)}
.wis-sim-g .inp{min-height:var(--tap)}
.wis-sim-out{margin-top:var(--sp-3);padding:var(--sp-3);border-radius:var(--r-m);
 background:var(--st-info-fl);border:1px solid var(--st-info);
 display:flex;flex-direction:column;gap:var(--sp-2)}
.wis-sim-out>div{display:flex;justify-content:space-between;gap:var(--sp-3)}
.wis-sim-out b{font-variant-numeric:tabular-nums}

/* -- LES BEFUNDE. Le formulaire d abord, la liste ensuite ; la barre d action
      colle en bas sur telephone, parce que le pouce y est deja. -- */
.wis-form{display:grid;gap:var(--sp-3);
 grid-template-columns:repeat(auto-fit,minmax(var(--spalte-min),1fr))}
.wis-breit{grid-column:1 / -1}
.wis-form .inp,.wis-form .datum-feld input{min-height:var(--tap);width:100%}
.wis-aktionen{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-3)}
.wis-knopf{min-height:var(--tap)}
.wis-befunde{margin:var(--sp-3) 0 0;padding:0;list-style:none;
 display:flex;flex-direction:column;gap:var(--sp-2)}
.wis-befund{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-3);border-radius:var(--r-m);background:var(--flaeche);
 border:1px solid var(--linie);border-left:3px solid var(--st-neutral)}
.wis-b-offen{border-left-color:var(--st-warn)}
.wis-b-in_arbeit{border-left-color:var(--st-info)}
.wis-b-abgeschlossen{border-left-color:var(--st-ok)}
.wis-b-zurueckgenommen{border-left-color:var(--st-neutral);opacity:.7}
.wis-befund-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.wis-befund-kopf b{flex:1 1 200px;min-width:0;color:var(--tinte);overflow-wrap:break-word}
.wis-befund-st{font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.04em;
 color:var(--tx-muted)}
.wis-befund-zeile{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);
 font-size:var(--t-klein);color:var(--tx-body)}
.wis-wirkung{padding:var(--sp-2);border-radius:var(--r-s);background:var(--st-ok-fl);
 color:var(--st-ok);font-size:var(--t-klein)}
.wis-befund-akt{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.wis-nachher{max-width:180px;min-height:var(--tap)}

/* -- LE TELEPHONE A LE DERNIER MOT (clause 228) : une colonne, une gouttiere
      de 16 px, la barre d action en bas dans la zone sure, et aucune cible
      sous 44 px. -- */
@media(max-width:430px){
 .wis{gap:var(--sp-2);padding-left:var(--sp-3);padding-right:var(--sp-3)}
 .wis-kopf{padding:var(--sp-2);border-radius:var(--r-s)}
 .wis-kopf-zeile{gap:var(--sp-2)}
 .wis-titel{font-size:var(--t-kopf)}
 .wis-wahl{flex:1 1 100%}
 .wis-stufen,.wis-sim,.wis-form,.wis-vergleich{grid-template-columns:1fr}
 .wis-gegen{grid-template-columns:auto 1fr}
 .wis-aktionen{position:sticky;bottom:0;z-index:2;flex-direction:column;
  padding:var(--sp-2) 0 calc(var(--sp-2) + var(--sicher-unten));
  background:var(--grund);border-top:1px solid var(--linie)}
 .wis-aktionen>button,.wis-befund-akt>button{width:100%}
 .wis-nachher{max-width:none;width:100%}
 .wis-tabelle th,.wis-tabelle td{padding:var(--sp-1) var(--sp-2)}
}
@media(prefers-reduced-motion:reduce){
 .wis-stufe,.wis-mehr{transition:none}
 .wis-stufe:hover{transform:none}
}
/* ---- fin ANKER-E1-WIRTSCHAFT ---- */

/* == REDESIGN-311-WIS == le verdict de la Wirtschaft prend sa ligne (fenetre 5, 01.10.2026)
   ===================================================================
   CET ECRAN A ETE MESURE AVANT D ETRE TOUCHE, et il a bien tenu. Les
   dix fautes de l etalon, aux deux largeurs, sur cent quatre-vingt-trois
   elements : aucun defilement horizontal de la page, aucune pastille
   fendue, aucun mot coupe, aucune cible sous 44 px, aucun texte a la
   verticale, aucun double defilement. Le seul debordement releve est
   celui du tableau des mois, 361 px pour 303 — et il a sa sortie
   horizontale, overflow-x:auto, qui est le patron que la maison a
   decide pour les tableaux. Ce n est donc pas une faute, et on ne
   redessine pas ce qui n en a pas.

   UNE SEULE CHOSE, MESUREE AU TELEPHONE. La boite du verdict fait
   144 px, SEPT lignes, et son mot de tete — « Defizit vermutet » — est
   noye EN LIGNE dans le paragraphe qui le nuance. Le lecteur recoit
   sept lignes de prose avant de savoir ce qu on lui dit. Le mot prend
   donc sa ligne, et le paragraphe reste dessous, entier.

   CE QU ON NE FAIT PAS, ET POURQUOI. La phrase « 936,00 EUR Kosten
   sind nur pauschal umgelegt, nicht direkt zugeordnet » est rendue
   DEUX fois — compte verifie dans le texte de la page : une fois comme
   manque, une fois dans la phrase du verdict. C est bavard, et ce
   n est pas a moi de le couper : cette seconde occurrence fait partie
   de la garde que la clause 249 a posee, « la completude avant le mot
   deficit ». Retirer un mot d une garde est une decision, pas une
   retouche. La mesure est portee a Wilfrid, la phrase reste.

   AUCUN ACCENT GRAVE : styles.js est un GABARIT.
   =================================================================== */
.wis-urteil b{display:block;margin-right:0;margin-bottom:var(--sp-1)}
/* ---- fin REDESIGN-311-WIS ---- */

/* ============================================================
   == ANKER-E2-KONDITIONEN == LE PRIX DE L HEURE, AVEC SA DATE
   30.09.2026 — phase E, mission E2, update 10 du concept, Wortlaut 219 ;
   clause 228 (rendu premium) et charte 4B, posees sur les jetons de P0.

   CE QUE CET ECRAN MONTRE, et pourquoi il a besoin de ses propres regles :
   une serie de versions datees d un meme nombre. Trois choses doivent se
   lire d un coup d oeil, et aucune classe de la maison ne les portait
   ensemble : le montant (chiffres tabulaires, aligne a droite), la plage
   de validite (une date, puis bis, puis une date ou bis heute), et l etat
   de la version (sa pastille, jamais la couleur d un bouton).

   CE QUE CE BLOC NE FAIT PAS. Il ne declare aucune couleur en dur : tout
   cite les jetons de role de P0 (--flaeche, --tinte, --linie, --linie-weich,
   --akzent, --st-warn, --tx-muted) et les pastilles restent .wchip, deja
   posees et deja prouvees dans les deux themes. Aucun !important n est
   ajoute ; le plafond de 105 ne monte pas. Aucune regle posee plus haut
   n est reecrite : .card, .inp, .btn-prim, .btn-ghost, .btn-danger et
   .wchip gardent ce qu elles ont.

   LE TELEPHONE A LE DERNIER MOT. Sous 430 px : une seule colonne, l en tete
   colle, les actions passent en bas et prennent toute la largeur, chaque
   cible garde ses 44 px, et la ligne d une version se replie au lieu de
   pousser une barre de defilement horizontale.

   Garde : src/modules/lohn/__tests__/e2-konditionen-schirm-charte.test.js
   (Rappel propre a ce fichier : aucun accent grave dans un commentaire.)
   =================================================================== */
.kge{display:flex;flex-direction:column;gap:var(--sp-4)}
.kge-kopf{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;
 align-items:flex-end;justify-content:space-between;gap:var(--sp-3);
 padding:var(--sp-3) 0;background:var(--grund);
 border-bottom:1px solid var(--linie-weich)}
.kge-kopf-text{min-width:0}
.kge-kopf h3{margin:0;font-size:var(--t-kopf);font-weight:var(--fw-stark);color:var(--tinte)}
.kge-unter{margin:2px 0 0;font-size:var(--t-klein);color:var(--tx-muted);max-width:var(--lese)}
.kge-stichtag{display:flex;flex-direction:column;gap:4px;min-width:200px}
.kge-stichtag>span{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.3px;color:var(--tx-muted)}
.kge-leer,.kge-warn{margin:0;padding:var(--sp-3);border-radius:var(--r-m);
 font-size:var(--t-klein);border:1px solid var(--linie-weich);
 background:var(--flaeche-tief);color:var(--tx-muted)}
.kge-warn{border-color:var(--st-warn);color:var(--tinte)}
.kge-neu{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-4)}
.kge-gitter{display:grid;gap:var(--sp-3);
 grid-template-columns:repeat(auto-fit,minmax(var(--spalte-min),1fr))}
.kge-feld{display:flex;flex-direction:column;gap:4px;min-width:0}
.kge-feld>span{font-size:var(--t-mikro);font-weight:var(--fw-stark);
 text-transform:uppercase;letter-spacing:.3px;color:var(--tx-muted)}
.kge-feld-breit{grid-column:1/-1}
.kge-probe{margin:0;padding:var(--sp-3);border-radius:var(--r-m);
 border:1px solid var(--linie-weich);background:var(--flaeche-tief);
 font-size:var(--t-text);color:var(--tinte)}
.kge-quelle{color:var(--tx-muted);font-size:var(--t-klein)}
.kge-aktionen{display:flex;flex-wrap:wrap;gap:var(--sp-2);justify-content:flex-end}
.kge-aktionen>button{min-height:var(--tap)}
.kge-serien{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-3)}
.kge-serie{padding:0;overflow:hidden}
.kge-serie-kopf{display:flex;align-items:center;justify-content:space-between;
 gap:var(--sp-3);width:100%;min-height:var(--tap);padding:var(--sp-3) var(--sp-4);
 background:transparent;border:none;color:var(--tinte);font-family:inherit;
 font-size:var(--t-text);font-weight:var(--fw-text);text-align:left;cursor:pointer;
 transition:background var(--tr-fix)}
.kge-serie-kopf:hover{background:var(--flaeche-tief)}
.kge-serie-titel{min-width:0;overflow-wrap:break-word}
.kge-serie-zahl{flex:none;min-width:26px;padding:2px 8px;border-radius:var(--r-voll);
 background:var(--akzent-weich);color:var(--akzent-tx);
 font-weight:var(--fw-zahl);font-variant-numeric:tabular-nums;text-align:center}
.kge-verlauf{list-style:none;margin:0;padding:0 var(--sp-4) var(--sp-3);
 display:flex;flex-direction:column;gap:var(--sp-2)}
.kge-version{display:grid;align-items:center;gap:var(--sp-2);
 grid-template-columns:auto auto 1fr auto auto;
 padding:var(--sp-2) 0;border-top:1px solid var(--linie-weich)}
.kge-betrag{font-variant-numeric:tabular-nums;font-weight:var(--fw-zahl);color:var(--tinte)}
.kge-spanne{font-size:var(--t-klein);color:var(--tinte);white-space:nowrap}
.kge-notiz{min-width:0;font-size:var(--t-klein);color:var(--tx-muted);overflow-wrap:break-word}
.kge-zurueck{min-height:var(--tap)}
.kge-ruecknahme{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-4);
 border-color:var(--st-gefahr)}
@media(max-width:430px){
 .kge-kopf{align-items:stretch;flex-direction:column}
 .kge-stichtag{min-width:0}
 .kge-gitter{grid-template-columns:1fr}
 .kge-version{grid-template-columns:1fr;gap:4px}
 .kge-spanne{white-space:normal}
 .kge-aktionen{justify-content:stretch}
 .kge-aktionen>button,.kge-zurueck{width:100%}
}
/* ---- fin ANKER-E2-KONDITIONEN ---- */
/* ===================================================================
   == ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG == L ECRAN QUI MONTRE LE CALCUL
   30.09.2026 . F2, update 13 du concept (Wortlaut 219), clause 224 pour
   les parametres, clause 228 pour le rendu.

   CE QUE CET ECRAN DOIT FAIRE LIRE, ET QUI COMMANDE SA FORME :
     1. UN FAIT, SA FORMULE ET SA SOURCE, dans cet ordre. Le chiffre est
        en chiffres tabulaires, la formule juste dessous en petit, la
        qualite de source en micro. Trois rangs de taille, jamais plus.
     2. UN INCONNU RESTE UN INCONNU. « prüfen », « Regel fehlt »,
        « unbekannt » se posent a la place du chiffre, sur la meme ligne
        et avec la meme place : rien ne bouge quand la valeur arrive.
     3. L ETAT SE LIT DANS SA PASTILLE (charte 4B.6). Le bouton qui pose
        la decision reste le bouton de la maison ; il ne prend pas la
        couleur du verdict.
     4. AU TELEPHONE, UNE COLONNE. Les faits passent l un sous l autre,
        les six champs de l offre aussi, les gestes prennent la largeur
        et font 44 px. Aucun defilement horizontal.

   Aucune couleur en dur, aucun !important, aucun degrade : jetons de P0
   seulement, et le theme sombre suit ses jetons sans une regle de plus.
   (Rappel propre a ce fichier : aucun accent grave dans un commentaire.)
   =================================================================== */
.uke{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
/* L en-tete colle : un dossier long garde son titre et sa phrase. */
.uke-kopf{position:sticky;top:0;z-index:2;display:flex;flex-direction:column;gap:var(--sp-1);
 background:var(--flaeche-tief);border:1px solid var(--linie);border-radius:var(--r-m);
 padding:var(--sp-3);padding-top:calc(var(--sp-3) + var(--sicher-oben))}
.uke-titel{margin:0;font-size:var(--t-titel);font-weight:var(--fw-stark);line-height:var(--lh-eng);
 color:var(--tinte)}

/* -- LES PARAMETRES DE LA CLAUSE 224. Chaque chiffre porte sa marque ;
      un seul geste les ouvre, et il fait 44 px. -- */
.uke-param{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.uke-param-auf{min-height:var(--tap);padding-left:var(--sp-3);padding-right:var(--sp-3);
 align-self:flex-start}
.uke-param-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}
.uke-param-liste>li{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;
 background:var(--flaeche);border:1px solid var(--linie-weich);border-radius:var(--r-s);
 padding:var(--sp-2) var(--sp-3)}
.uke-param-name{font-weight:var(--fw-stark);color:var(--tx-body);min-width:14ch}
.uke-param-wert{font-variant-numeric:tabular-nums;font-weight:var(--fw-zahl);color:var(--tinte)}
/* -- DECISION 37 : le geste de confirmation, et le motif de son refus. En
      colonne, donc une base de 100% ferait une hauteur et non une largeur :
      les enfants gardent leur hauteur naturelle (revue du 30.09). -- */
.uke-param-bestaetigen{display:flex;flex-direction:column;align-items:flex-start;
 gap:var(--sp-2);min-width:0}
.uke-param-bestaetigen>button{min-height:var(--tap)}

/* -- LA LISTE DES CAS. Une carte par salarie et par mission. -- */
.uke-liste{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.uke-fall{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.uke-fall-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.uke-fall-wer{font-size:var(--t-kopf);font-weight:var(--fw-stark);color:var(--tinte);min-width:0;
 overflow-wrap:break-word}
.uke-fall-wo{font-size:var(--t-klein);color:var(--tx-muted);min-width:0;overflow-wrap:break-word}

/* -- LES SIX FAITS. Deux colonnes sur ordinateur, une au telephone. Le
      libelle au-dessus de sa valeur : une etiquette a gauche coupe la
      formule en deux sur un ecran etroit. -- */
.uke-fakten{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
 gap:var(--sp-3);margin:0;min-width:0}
.uke-fakten>div{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;
 background:var(--flaeche-tief);border-radius:var(--r-s);padding:var(--sp-3)}
.uke-fakten dt{font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.3px;
 font-weight:var(--fw-stark);color:var(--tx-muted)}
.uke-fakten dd{margin:0;display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;
 color:var(--tinte);overflow-wrap:break-word}
.uke-fakten dd .num{font-variant-numeric:tabular-nums;font-weight:var(--fw-zahl);
 font-size:var(--t-kopf)}
/* La formule se lit, elle ne se survole pas : elle est SOUS le chiffre. */
.uke-formel{font-size:var(--t-klein);color:var(--tx-body);font-family:var(--jf-mono);
 overflow-wrap:anywhere}
.uke-quelle{font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.3px;
 font-weight:var(--fw-stark);color:var(--akzent-tx)}
.uke-messen{min-height:var(--tap);align-self:flex-start}
/* Dans une carte de fait, l aide n a pas besoin de son propre fond : elle
   en a deja un. On lui retire le sien plutot que d empiler deux surfaces. */
.uke-fakten dd .hint,.uke-suche .hint,.uke-fest .hint{background:transparent;padding:0;margin-top:0}

/* -- LA RECHERCHE EXTERNE : destination et dates, jamais un domicile. -- */
.uke-suche{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;
 background:var(--flaeche-tief);border-radius:var(--r-s);padding:var(--sp-3)}
.uke-suche>.btn-ghost{min-height:var(--tap)}
.uke-wert{min-width:0;overflow-wrap:break-word;color:var(--tinte)}

/* -- L OFFRE : six champs patients (clause 249). -- */
.uke-angebot{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
 gap:var(--sp-3);min-width:0}
.uke-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.uke-feld>span{font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.3px;
 font-weight:var(--fw-stark);color:var(--tx-muted)}
.uke-feld .inp{min-height:var(--tap)}
.uke-feld .gf{min-width:0}

/* -- CE QUI EST DEJA DECIDE, et son chemin de retour. -- */
.uke-fest{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 background:var(--flaeche-tief);border-radius:var(--r-s);padding:var(--sp-3)}

/* -- LES GESTES, EN BAS, AU POUCE. -- */
.uke-akt{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;
 padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
.uke-wahl{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.uke-wahl>.chip-pick{min-height:var(--tap);padding-left:var(--sp-3);padding-right:var(--sp-3)}
.uke-akt>.btn-prim{width:auto;min-height:var(--tap);padding-left:var(--sp-5);padding-right:var(--sp-5)}
.uke-akt>.btn-danger,.uke-zuordnen{min-height:var(--tap)}
.uke-feld>select.inp{min-height:var(--tap)}
.uke-fehler{background:var(--st-gefahr-fl);color:var(--st-gefahr);border-radius:var(--r-s);
 padding:var(--sp-3);font-size:var(--t-klein);font-weight:var(--fw-stark);overflow-wrap:break-word}

@media(max-width:430px){
 .uke-kopf{padding:var(--sp-2);padding-top:calc(var(--sp-2) + var(--sicher-oben))}
 .uke-fakten,.uke-angebot{grid-template-columns:1fr}
 .uke-param-auf{width:100%;justify-content:center}
 .uke-param-name{min-width:100%}
 .uke-suche>.btn-ghost{width:100%;justify-content:center}
 .uke-wahl{width:100%}
 .uke-wahl>.chip-pick{width:100%;justify-content:flex-start}
 .uke-akt>.btn-prim,.uke-akt>.btn-danger,.uke-zuordnen{width:100%}
}
/* ---- fin ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG ---- */
/* ============================================================
   == ANKER-269-TANKGELD-ODER-UNTERKUNFT == LE CONTROLE AVANT L UEBERWEISUNG
   30.09.2026 . Wortlaut 269, le message de la Chefin sur le Tankgeld.
   Un encadre sur la carte de Freigabe : le Tank de la semaine, la route
   tous les jours contre une Unterkunft plus un aller et un retour, le
   prix de bascule, le repos. Il signale, il ne refuse rien : la couleur
   dit l urgence, le bouton reste celui de la maison.
   Jetons seulement, aucune couleur en dur, aucun !important.
   =================================================================== */
.kf-uk-pruef{display:flex;flex-direction:column;gap:var(--sp-1);margin:var(--sp-2) 0;
 padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);border:1px solid var(--st-warn);
 background:var(--st-warn-fl);color:var(--tinte);min-width:0}
.kf-uk-pruef.hoch{border-color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.kf-uk-pruef-t{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);font-size:var(--t-klein)}
.kf-uk-pruef-l{margin:0;padding-left:var(--sp-4);font-size:var(--t-klein);color:var(--tx-body);
 overflow-wrap:break-word}
.kf-uk-wahl{display:flex;flex-direction:column;gap:var(--sp-1);margin:var(--sp-2) 0;padding:var(--sp-2);
 border:1px solid var(--linie-weich);border-radius:var(--r-s);min-width:0}
.kf-uk-wahl>.chk{min-height:var(--tap);font-size:var(--t-klein)}
/* La liste « Unterkunft-Bedarf prüfen » (concept du 30.09, paragraphe 3) :
   filtres par orientation, candidat saisi a la main, motif, fiche de
   recherche, etapes jusqu a la reservation. */
.uke-filter{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.uke-filter>.chip-pick{min-height:var(--tap)}
.uke-neu{border:1px solid var(--linie-weich);border-radius:var(--r-s);padding:var(--sp-2);min-width:0}
.uke-neu>summary{cursor:pointer;min-height:var(--tap);list-style:none}
/* 01.10.2026 — LE DEPLIANT DE LA FICHE DE RECHERCHE, A LA TAILLE DU POUCE.
   Mesure au navigateur a 390 px : 19 px de haut, contre 44 pour son frere
   .uke-neu>summary juste au-dessus. Aucune sonde ne l avait vu : la loi du
   pouce ne mesure que button, a[href], input, select, textarea et
   [role=button] — un summary est une cible que le doigt touche et que
   personne ne compte. Meme forme que le frere : la hauteur, pas l allure. */
.uke-fiche-auf{cursor:pointer;min-height:var(--tap);display:inline-flex;align-items:center}
/* DECISION 50 (01.10.2026) — LA RAISON DU REPERE SOUS LE REPERE. Mesuree en
   production : les raisons ne vivaient que dans le title, et un title n existe
   pas pour un doigt. Le bloc empile le repere et sa raison dans la cellule du
   Wochenplan ; la raison se replie au lieu de pousser la colonne, parce qu une
   cellule de plan est etroite et qu une ligne qui elargit le tableau se paie
   sur les sept jours. */
.wp-uk-sig{display:inline-flex;flex-direction:column;align-items:flex-start;gap:2px;margin-left:3px;min-width:0;max-width:100%}
.wp-uk-grund{font-size:var(--t-klein);color:var(--tx-muted);line-height:1.25;overflow-wrap:break-word;white-space:normal;max-width:100%}
.uke-motiv{margin:0;padding-left:var(--sp-4);font-size:var(--t-klein);color:var(--tx-body);
 overflow-wrap:break-word}
.uke-beduerfnisse{display:flex;flex-wrap:wrap;gap:var(--sp-2);font-size:var(--t-klein)}
.uke-beduerfnisse>.chk{min-height:var(--tap);display:flex;align-items:center;gap:var(--sp-1)}
.uke-chk{min-width:var(--tap);min-height:var(--tap);margin:0}
.uke-fiche{white-space:pre-wrap;overflow-wrap:break-word;font-family:var(--jf-mono);
 font-size:var(--t-mikro);background:var(--flaeche-tief);border-radius:var(--r-s);
 padding:var(--sp-2);margin:var(--sp-1) 0}
.uke-schritte{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1);min-width:0}
/* Wortlaut 271 : les logements connus, le retour de fin de sejour, le bilan
   prevu contre reel. */
.uke-bilanz{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--sp-2) var(--sp-3);
 border:1px solid var(--linie-weich);border-radius:var(--r-s);background:var(--flaeche-tief)}
.uke-bekannt{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-2);
 border:1px solid var(--st-ok);border-radius:var(--r-s);background:var(--st-ok-fl);min-width:0}
.uke-bekannt-z{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;
 overflow-wrap:break-word}
.uke-bekannt-z>.btn-ghost{min-height:var(--tap)}
.uke-rueckblick{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
/* Wortlaut 273 : au-dessus de la limite de Wirtschaftlichkeit du dossier. */
.uke-ueber{color:var(--st-gefahr);font-weight:var(--fw-stark)}
/* ---- fin ANKER-269-TANKGELD-ODER-UNTERKUNFT ---- */
/* ============================================================
   == ANKER-W3-NAMENSWAHL == LE CHAMP QUI PROPOSE (clause 241 ③, rendu 228)

   CE QU IL REMPLACE : la datalist native k2-manames et ses deux soeurs
   (k2-kunden, k2-matnames). Une datalist n est pas stylable, ne s ouvre
   pas au doigt, et ne filtre que par prefixe de la chaine entiere.

   CE BLOC N ECRIT AUCUNE COULEUR. Tout vient des jetons de role de P0 :
   il suit donc le theme sombre et l impression sans qu une seule regle
   sombre soit ecrite ici. Aucun !important : le plafond de 105 ne monte
   pas d un cran.

   LA LISTE EST POSEE EN JS, PAS EN CSS, et pour une raison mesuree :
   .k2-teamwrap porte overflow-x:auto (l.558) et coupe donc les deux axes.
   Le composant choisit entre absolute et fixed selon ce que ses ancetres
   font vraiment (namenKern.js, lageArt) — le piege n301 / n438 dit
   qu un transform sur un ancetre recadre un fixed. Les deux poses sont
   stylees ci-dessous, et seules les coordonnees viennent du JS.

   Garde : les bancs w3-* de src/modules/einsatzsteuerung/__tests__.
   =================================================================== */
.nwahl{position:relative;display:block}
.nwahl-feld{position:relative;display:block}
.nwahl-in{width:100%;box-sizing:border-box}
.nwahl-in:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* Un champ dont la saisie a ete refusee le DIT — liseré et anneau de
   statut, jamais un simple silence. Le motif, lui, est ecrit en clair
   dans .nwahl-refus ET dans le title du champ (clause 228, principe 5). */
.nwahl.abgelehnt .nwahl-in{border-color:var(--st-gefahr)}
.nwahl.abgelehnt .nwahl-in:focus{box-shadow:0 0 0 3px var(--st-gefahr-fl)}
.nwahl-refus{display:block;margin-top:var(--sp-1);font-size:var(--t-klein);
 line-height:var(--lh-text);font-weight:var(--fw-stark);color:var(--st-gefahr);
 overflow-wrap:break-word}

/* LA LISTE NE SE PEINT QU UNE FOIS MESUREE, et sa pose d attente est
   exactement celle de son ancre : left:0, width:100%. Une liste peinte
   d avance a sa largeur naturelle, sur un champ pres du bord droit d un
   telephone, EST un defilement horizontal de la page — le seul point de
   la charte 4B que le sweep du 29.09 a trouve tenu partout (0 sur 741).
   Le debordement vient de la MISE EN PAGE, pas de la peinture : c est
   donc la largeur qui est bornee, et pas seulement la visibilite. */
.nwahl-liste{position:absolute;top:100%;left:0;width:100%;max-width:100%;visibility:hidden;
 z-index:60;margin:var(--sp-1) 0 0;padding:var(--sp-1);
 list-style:none;background:var(--flaeche-hoch);
 /* Le lisere s ecrit en TROIS proprietes et non en raccourci : le resolveur
    de cascade hors ligne mesure des proprietes, et un raccourci lui cache
    la couleur qu il doit prouver dans les deux themes. */
 border-width:1px;border-style:solid;border-color:var(--linie-stark);
 border-radius:var(--r-m);box-shadow:var(--sh-3);overflow-y:auto;overflow-x:hidden;
 overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.nwahl-liste.gemessen{visibility:visible;max-width:none}
.nwahl-liste.nach-oben{top:auto;bottom:100%;margin:0 0 var(--sp-1)}
.nwahl-liste.fest{top:auto;bottom:auto;margin:var(--sp-1) 0}

.nwahl-zeile{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);
 box-sizing:border-box;padding:var(--sp-1) var(--sp-2);border-radius:var(--r-s);cursor:pointer;
 color:var(--tinte);font-size:var(--t-text);line-height:var(--lh-eng);font-weight:var(--fw-text);
 transition:background var(--tr-fix),box-shadow var(--tr-fix)}
.nwahl-zeile+.nwahl-zeile{margin-top:2px}
/* Le survol et la fleche disent LA MEME chose : la ligne qu Entree prendra.
   Deux marques differentes pour un seul fait rendraient deux verites. */
.nwahl-zeile.markiert{background:var(--akzent-weich);box-shadow:inset 0 0 0 1px var(--akzent)}
.nwahl-nam{flex:1 1 auto;min-width:0;font-weight:var(--fw-stark);
 overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Le discriminant d un homonyme (la commune, ou un rang neutre). Il n est
   PAS le nom : il se lit en petit, en or de TEXTE — jamais en --akzent,
   qui ne rend que 2,73 sur ce fond (DESIGN-PREMIUM section 4). */
.nwahl-zus{flex:0 0 auto;font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.4px;
 font-weight:var(--fw-stark);color:var(--akzent-tx);background:var(--akzent-weich);
 padding:2px var(--sp-1);border-radius:var(--r-voll);white-space:nowrap}
.nwahl-chips{flex:0 0 auto;display:flex;align-items:center;gap:4px}
.nwahl-leer{padding:var(--sp-2);font-size:var(--t-klein);color:var(--tx-muted)}

/* LE TELEPHONE GARDE LE DERNIER MOT — la media query est en fin de bloc.
   Sous 430 px la liste prend la largeur (le composant la calcule), la
   ligne monte a la cible du pouce, et le nom passe a la ligne au lieu de
   se couper : sur un telephone, un nom tronque ne se survole pas. */
@media (max-width:430px){
 .nwahl-in{min-height:var(--tap)}
 .nwahl-liste{padding:var(--sp-2);border-radius:var(--r-l)}
 .nwahl-zeile{padding:var(--sp-2);gap:var(--sp-1);flex-wrap:wrap}
 .nwahl-zeile+.nwahl-zeile{margin-top:var(--sp-1)}
 .nwahl-nam{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word;flex:1 1 100%}
 .nwahl-refus{font-size:var(--t-klein)}
}
/* ---- fin ANKER-W3-NAMENSWAHL ---- */
/* ============================================================
   == ANKER-W4-ASSISTENT == LE PANNEAU DE LA PLANUNGSASSISTENZ
   29.09.2026 — clauses 228 (rendu premium) et 241 ④ (l'assistant
   explique, et propose selon le style).

   BLOC NOMME. Il n'ecrit AUCUN jeton : P0 les tient, ce bloc les cite.
   Aucune couleur en dur, aucune declaration marquee importante, aucun
   degrade neuf, aucune ombre au-dela de --sh-3 — les quatre plafonds de
   la charte 4B restent ou ils sont. (Le mot du troisieme plafond ne
   s'ecrit meme pas ici : le banc de W4 balaie le bloc entier, commentaires
   compris, et un plafond qu'on nomme dans sa propre preuve n'est plus une
   preuve.)

   CE QU IL TIENT, SECTION 4C.
    · Telephone (<= 430 px) : UNE colonne, en-tete COLLANT (il cite
      .schirm-kopf, qui passe deja en colonne), pied d'actions EN BAS et
      pleine largeur par .aktionen-unten, cibles de 44 px (--tap) sur
      chaque geste, aucun defilement horizontal (les noms et les motifs
      cassent), zones sures par --sicher-*.
    · Ordinateur : largeur de lecture bornee par --lese sur les phrases,
      colonnes alignees pour que deux candidats se comparent LIGNE A
      LIGNE (c'est tout l'objet d'une explication), survol court,
      focus visible partout.

   LA LIGNE D EXPLICATION EST UNE GRILLE, PAS UNE SUITE DE BOITES. Quatre
   colonnes fixes — signe, critere, valeur, points — pour qu'un oeil
   descende la colonne des points sans la chercher. Sous 620 px elle se
   replie sur deux lignes : la valeur et les points restent COTE A COTE,
   parce que c'est leur couple qui se lit.

   UN TERME QUI NE PESE PAS garde sa ligne, en --tx-muted : le retirer
   rendrait le total inexplicable (U2.1 F5).
   =================================================================== */
.w4a{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.w4a-kopf{background:var(--flaeche);gap:var(--sp-3)}
.w4a-kopf-t{min-width:0;flex:1 1 auto}
.w4a-kopf h3{margin:0;font-size:var(--t-kopf);font-weight:var(--fw-stark);line-height:var(--lh-eng)}
.w4a-sub{margin-top:2px;font-size:var(--t-klein);color:var(--tx-muted);
 line-height:var(--lh-text);overflow-wrap:break-word}
/* La ligne du style porte depuis la clause 250 (6) le NOM du planificateur :
   un nom composé ne sort donc plus de la colonne au téléphone. */
.w4a-stil{margin-top:var(--sp-1);font-size:var(--t-mikro);font-weight:var(--fw-stark);
 letter-spacing:.2px;text-transform:uppercase;color:var(--akzent-tx);
 overflow-wrap:break-word;min-width:0}
.w4a-x{margin-left:auto;min-width:var(--tap);min-height:var(--tap);
 display:inline-flex;align-items:center;justify-content:center;
 background:none;border:1px solid var(--linie);border-radius:var(--r-knopf);
 color:var(--tx-muted);font-size:var(--t-kopf);cursor:pointer;
 transition:border-color var(--tr-fix),color var(--tr-fix)}
.w4a-x:hover{border-color:var(--linie-stark);color:var(--tinte)}
.w4a-x:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* Les deux emplacements que le panneau ouvre a son appelant : la bande de
   faits du jour, et le reglage du bareme. Ils portent la densite de la
   maison et rien d autre — leur contenu est celui de l appelant. */
.w4a-fakten{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center;min-width:0;
 padding-bottom:var(--sp-2);border-bottom:1px solid var(--linie-weich)}
.w4a-barem{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding-bottom:var(--sp-3);border-bottom:1px solid var(--linie-weich)}
.w4a-filter{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center;min-width:0}
.w4a-filter .chip-pick{min-height:var(--tap)}
.w4a-seg{margin-bottom:0}

.w4a-liste{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}

/* ---- LES CARTES DE PROPOSITION ---- */
.w4a-karte{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
.w4a-karte:hover{border-color:var(--linie-stark);box-shadow:var(--sh-2)}
.w4a-warnung{border-left:3px solid var(--st-warn)}
.w4a-karte-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.w4a-karte-t{font-size:var(--t-text);font-weight:var(--fw-stark);line-height:var(--lh-eng);
 overflow-wrap:break-word}
.w4a-karte-namen{font-size:var(--t-text);font-weight:var(--fw-text);color:var(--tinte);
 line-height:var(--lh-text);overflow-wrap:break-word}
.w4a-karte-e{margin:0;max-width:var(--lese);font-size:var(--t-klein);color:var(--tx-muted);
 line-height:var(--lh-lesen);overflow-wrap:break-word}
.w4a-karte-basis{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2);
 font-size:var(--t-klein);min-width:0}
.w4a-karte-basis .k{font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.3px;
 color:var(--tx-muted)}
.w4a-karte-basis .v{font-weight:var(--fw-zahl);font-variant-numeric:tabular-nums;color:var(--tinte)}
.w4a-karte-basis .r{color:var(--tx-muted);font-variant-numeric:tabular-nums}
.w4a-karte-refus{margin-top:0}
.w4a-karte-akt{margin-top:var(--sp-2);padding-top:var(--sp-2);justify-content:flex-start}
.w4a-karte-akt .btn-prim{width:auto;padding:10px 18px;font-size:var(--t-text);min-height:var(--tap)}
.w4a-karte-akt .btn-ghost{min-height:var(--tap)}

/* ---- LES CANDIDATS ---- */
.w4a-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);
 padding:var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-s);
 background:var(--flaeche-tief);min-width:0}
.w4a-gruppe-t{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);
 font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--tx-muted)}
.w4a-hinweis{font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-text)}
.w4a-kandidat{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-2) 0;border-bottom:1px solid var(--linie-weich)}
.w4a-kandidat:last-child{border-bottom:none}
.w4a-kandidat-gesperrt{flex-direction:row;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2)}
.w4a-kandidat-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.w4a-kandidat-n{font-size:var(--t-text);font-weight:var(--fw-stark);overflow-wrap:break-word}
.w4a-kandidat-m{font-size:var(--t-klein);color:var(--st-gefahr);line-height:var(--lh-text);
 overflow-wrap:break-word}
.w4a-warum{margin-left:auto;min-height:var(--tap)}
.w4a-einplanen{width:auto;padding:9px 16px;font-size:var(--t-klein);min-height:var(--tap)}

/* ---- L EXPLICATION : QUATRE COLONNES, ALIGNEES ---- */
.w4a-gruende{display:flex;flex-direction:column;gap:2px;
 padding:var(--sp-2) var(--sp-3);border-left:2px solid var(--akzent);
 background:var(--flaeche-tief);border-radius:var(--r-s);min-width:0}
.w4a-gruende-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-2);
 font-size:var(--t-klein);margin-bottom:var(--sp-1)}
.w4a-gruende-kopf .num{margin-left:auto;font-weight:var(--fw-zahl);
 font-variant-numeric:tabular-nums}
.w4a-grund{display:grid;grid-template-columns:auto minmax(0,1fr) auto 4.5em;
 align-items:baseline;gap:var(--sp-2);font-size:var(--t-klein);
 line-height:var(--lh-text);min-width:0;padding:2px 0}
.w4a-grund .wchip{justify-self:start}
.w4a-grund-t{min-width:0;overflow-wrap:break-word}
.w4a-grund-w{color:var(--tx-muted);text-align:right;font-variant-numeric:tabular-nums;
 overflow-wrap:break-word}
.w4a-grund-p{text-align:right;font-weight:var(--fw-zahl);font-variant-numeric:tabular-nums}
.w4a-grund-m{grid-column:2 / -1;font-style:normal;font-size:var(--t-mikro);
 color:var(--tx-muted);overflow-wrap:break-word}
.w4a-inert{color:var(--tx-muted)}

/* ---- LA SECTION « WARUM » ---- */
.w4a-warum-kopf{margin:0;max-width:var(--lese);font-size:var(--t-klein);
 color:var(--tx-muted);line-height:var(--lh-lesen)}
.w4a-warum-z{display:grid;grid-template-columns:minmax(0,1fr) 5em auto;
 align-items:baseline;gap:var(--sp-2);font-size:var(--t-klein);padding:var(--sp-1) 0;
 border-bottom:1px solid var(--linie-weich);min-width:0}
.w4a-warum-z:last-child{border-bottom:none}
.w4a-warum-t{min-width:0;overflow-wrap:break-word}
.w4a-warum-a{text-align:right;font-weight:var(--fw-zahl);font-variant-numeric:tabular-nums}
.w4a-warum-g{text-align:right;color:var(--tx-muted);font-variant-numeric:tabular-nums;
 overflow-wrap:break-word}

/* Le chiffre de ce panneau s aligne en chiffres tabulaires meme hors
   tableau : .tbl td.num ne vaut que dans une cellule. */
.w4a .num{font-variant-numeric:tabular-nums}

/* ---- LE TELEPHONE GARDE LE DERNIER MOT ---- */
@media(max-width:620px){
 /* La ligne d explication se replie : le critere sur sa ligne, la valeur
    et les points ENSEMBLE sur la suivante — c est leur couple qui se lit. */
 .w4a-grund{grid-template-columns:auto minmax(0,1fr) auto}
 .w4a-grund-w{grid-column:2}
 .w4a-grund-p{grid-column:3}
}
@media(max-width:430px){
 .w4a{gap:var(--sp-2);padding-left:var(--sicher-links);padding-right:var(--sicher-rechts)}
 /* Le panneau MESURE lui-meme la fenetre (fensterBreite) et se marque.
    La marque n est pas decorative : au telephone le panneau prend toute la
    largeur et perd ses bords lateraux, comme .sd-telefon le fait deja pour
    le Schicht-Detail. Une classe citee par un ecran et declaree nulle part
    n obtient rien, sans erreur et sans trace (DESIGN-PREMIUM section 9) —
    celle-ci a une regle.
    (Rappel propre a ce fichier : aucun accent grave dans un commentaire,
    il refermerait le literal.) */
 .w4a-telefon{width:100%;max-width:100%;border-radius:0;
  border-left:none;border-right:none;padding:var(--sp-3);box-shadow:none}
 /* UNE colonne, partout, et rien ne depasse en largeur. */
 .w4a-karte-kopf,.w4a-kandidat-kopf{flex-direction:column;align-items:flex-start}
 .w4a-kandidat-gesperrt{flex-direction:column;align-items:flex-start}
 .w4a-warum{margin-left:0;width:100%;justify-content:center}
 .w4a-einplanen{width:100%;justify-content:center}
 .w4a-karte-akt{flex-direction:column;align-items:stretch}
 .w4a-karte-akt .btn-prim,.w4a-karte-akt .btn-ghost{width:100%;justify-content:center}
 .w4a-filter .chip-pick{flex:1 1 auto;justify-content:center}
 /* La section « Warum » perd sa troisieme colonne : la part suffit au
    pouce, le poids par unite reste lisible dessous. */
 .w4a-warum-z{grid-template-columns:minmax(0,1fr) auto}
 .w4a-warum-g{grid-column:1 / -1;text-align:left}
}
/* ---- fin ANKER-W4-ASSISTENT ---- */


/* ===================================================================
   == ANKER-W7-FUNKTIONSLISTE == LA LISTE DE TOUS LES MITARBEITER,
   CLASSES PAR FONCTION (Wortlaut 259, rendu 228)

   CE QU ELLE MONTRE : une ligne par personne, les fonctions confirmees
   en pastilles, les propositions du systeme avec LEUR SOURCE ET LEUR
   PREUVE, et un bouton par proposition. Le compte du manque est en
   tete, colle (schirm-kopf), pour qu il ne defile pas hors de vue.

   CE BLOC N ECRIT AUCUNE COULEUR. Tout vient des jetons de role de P0 :
   il suit donc le theme sombre et l impression sans qu une seule regle
   sombre soit ecrite ici. Aucun !important : le plafond de 105 ne monte
   pas d un cran.

   LE TELEPHONE : sous 430 px la ligne passe en UNE colonne, la preuve
   se met sous la pastille au lieu de pousser le bouton hors de l ecran,
   et le bouton prend toute la largeur a la cible du pouce. Rien ne
   deborde en largeur — ni la liste, ni un nom long, ni une preuve qui
   cite un intitule de Schein.

   Gardes : les bancs w7-* de src/lib/__tests__ et de
   src/modules/verwaltung/__tests__.
   =================================================================== */
.fnl{display:block;min-width:0}
.fnl-kopf{gap:var(--sp-3);flex-wrap:wrap}
.fnl-kopf-text{flex:1 1 320px;min-width:0}
/* La raison d etre de l ecran. Elle se LIT : largeur de lecture bornee,
   interligne de lecture, encre sourde — ce n est pas un titre. */
.fnl-wozu{margin:var(--sp-1) 0 0;max-width:var(--lese);
 font-size:var(--t-klein);line-height:var(--lh-lesen);color:var(--tx-muted)}
.fnl-zahlen{flex:0 0 auto;display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
/* Ce qu on n a PAS lu se dit, et se lit comme une reserve, pas comme une
   faute : surface d information, jamais de danger. */
.fnl-unbekannt{margin:var(--sp-2) 0 0;padding:var(--sp-2);border-radius:var(--r-m);
 background:var(--st-info-fl);color:var(--st-info);
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-text)}

.fnl-filter{display:flex;align-items:flex-end;gap:var(--sp-3);flex-wrap:wrap;
 margin:var(--sp-3) 0}
.fnl-feld{flex:1 1 220px;min-width:0;margin-bottom:0}
.fnl-breit{flex:1 1 100%}
.fnl-schalter{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);
 font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--tx-body);cursor:pointer}
.fnl-schalter input{width:18px;height:18px}

.fnl-refus{margin:0 0 var(--sp-3);padding:var(--sp-2) var(--sp-3);border-radius:var(--r-m);
 background:var(--st-gefahr-fl);color:var(--st-gefahr);
 font-size:var(--t-klein);font-weight:var(--fw-stark);line-height:var(--lh-text);
 overflow-wrap:break-word}

.fnl-liste{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.fnl-zeile{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
/* Celui qui n est pas classe porte un filet ambre A GAUCHE. Le statut se
   lit dans sa pastille (charte 4B point 6) ; ce filet ne fait que rendre
   la ligne reperable dans une liste de quatre-vingt-six. */
.fnl-zeile.fnl-offen{border-left-width:3px;border-left-color:var(--st-warn)}
.fnl-kopfzeile{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;min-width:0}
.fnl-name{flex:1 1 200px;min-width:0;font-size:var(--t-kopf);font-weight:var(--fw-stark);
 color:var(--tinte);overflow-wrap:break-word}
.fnl-chips{display:flex;align-items:center;gap:var(--sp-1);flex-wrap:wrap;min-width:0}
.fnl-quelle{margin:0;font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.4px;
 font-weight:var(--fw-stark);color:var(--tx-muted)}

.fnl-vorschlaege{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
.fnl-titel{margin:0;font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.4px;
 font-weight:var(--fw-stark);color:var(--tx-muted)}
/* UNE PROPOSITION, SA PREUVE, SON BOUTON. La preuve prend la place qui
   reste et se replie ; le bouton ne se comprime jamais sous sa cible. */
.fnl-vorschlag{display:flex;align-items:flex-start;gap:var(--sp-2);flex-wrap:wrap;min-width:0}
.fnl-beleg{flex:1 1 240px;min-width:0;display:flex;flex-direction:column;gap:2px;
 font-size:var(--t-klein);line-height:var(--lh-text);color:var(--tx-body);
 overflow-wrap:break-word}
.fnl-beleg-text{color:var(--tx-muted)}
.fnl-beleg-mehr{font-size:var(--t-mikro);color:var(--tx-muted)}
.fnl-uebernehmen{flex:0 0 auto;min-height:var(--tap)}
.fnl-nichts{margin:0;font-size:var(--t-klein);line-height:var(--lh-text);color:var(--tx-muted);
 overflow-wrap:break-word}
.fnl-leer{margin:0;padding:var(--sp-3);font-size:var(--t-klein);color:var(--tx-muted)}

/* LE CHEMIN DE RETOUR. Il ne s ouvre que si on le demande, et son bouton
   reste mort tant que le motif est vide (le title dit pourquoi). */
.fnl-rueckweg-auf{align-self:flex-start;min-height:var(--tap);padding:0;
 background:none;border:none;cursor:pointer;
 font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--st-gefahr);
 text-decoration:underline;text-underline-offset:3px}
.fnl-rueckweg{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}

.fnl-aus{margin-top:var(--sp-4);padding:var(--sp-3);border-radius:var(--r-m);
 background:var(--flaeche-tief);color:var(--tinte)}
.fnl-aus>summary{min-height:var(--tap);display:flex;align-items:center;cursor:pointer;
 font-size:var(--t-klein);font-weight:var(--fw-stark)}
.fnl-zeile-aus{flex-direction:row;align-items:center;flex-wrap:wrap;gap:var(--sp-2);
 padding:var(--sp-2) 0;border-top:1px solid var(--linie-weich)}

/* LA MARQUE DE LA CELLULE DU PLAN (Wortlaut 372 et 259). Celui qui ne
   tient pas la fonction de la ligne descend en bas de la liste et porte
   ce mot — il n en est JAMAIS retire, et il reste cliquable. La marque
   est donc SOURDE : encre eteinte, jamais un rouge de danger, parce que
   ce n est pas une faute mais un renseignement. Elle vit dans le bloc W7
   et non dans celui de W3 : c est W7 qui l a posee. */
.nwahl-zeile.nwahl-fremd .nwahl-nam{color:var(--tx-muted);font-weight:var(--fw-text)}
.nwahl-marke{flex:0 0 auto;font-size:var(--t-mikro);text-transform:uppercase;letter-spacing:.4px;
 font-weight:var(--fw-stark);color:var(--tx-muted);background:var(--flaeche-tief);
 padding:2px var(--sp-1);border-radius:var(--r-voll);white-space:nowrap}
/* Celui que PERSONNE n a encore classe se distingue de celui qui tient
   d autres fonctions : le premier attend la FunktionsListe, le second la
   planification. Deux gestes differents, donc deux surfaces. */
.nwahl-marke[data-grund="nicht_eingeordnet"]{background:var(--st-warn-fl);color:var(--st-warn)}

/* LE TELEPHONE GARDE LE DERNIER MOT — la media query est en fin de bloc. */
@media (max-width:430px){
 .nwahl-marke{white-space:normal;overflow-wrap:break-word;flex:1 1 100%}
 .fnl-filter{flex-direction:column;align-items:stretch;gap:var(--sp-2)}
 .fnl-feld{flex:1 1 100%}
 .fnl-kopfzeile{flex-direction:column;align-items:flex-start;gap:var(--sp-1)}
 .fnl-name{flex:1 1 100%;font-size:var(--t-text)}
 .fnl-vorschlag{flex-direction:column;align-items:stretch;gap:var(--sp-1)}
 .fnl-beleg{flex:1 1 100%}
 .fnl-uebernehmen{width:100%;justify-content:center}
 .fnl-rueckweg-auf{align-self:stretch;text-align:left}
 .fnl-zeile-aus{flex-direction:column;align-items:flex-start}
}
/* ---- fin ANKER-W7-FUNKTIONSLISTE ---- */
/* ---- ANKER-L5-KUNDENMODUS ----
   01.10.2026 . L5, concept LN digital par. 3.5 : le telephone du Sakra dans la
   main du Bauueberwacher. Le voile est pose sous body (portail) et couvre TOUT,
   la cloche, le menu et les toasts compris (z-index au-dessus de la barre hors
   ligne a 9800) : le client ne voit que le document et sa zone. Fond opaque :
   un voile translucide laisserait lire les autres dossiers dessous. */
.kmo-voile{position:fixed;inset:0;z-index:10000;background:var(--flaeche);overflow-y:auto;
 overscroll-behavior:contain;-webkit-overflow-scrolling:touch;
 padding:calc(var(--sp-3) + env(safe-area-inset-top)) var(--sp-3) calc(var(--sp-3) + env(safe-area-inset-bottom))}
.kmo-rahmen{box-sizing:border-box;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.kmo-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.kmo-kopf>strong{font-size:var(--fs-lg)}
.kmo-geraet{color:${C.slate};font-size:var(--fs-sm);flex:1 1 auto;min-width:0;overflow-wrap:break-word}
.kmo-sakra{margin-left:auto;min-height:var(--tap)}
.kmo-netz{margin:0;padding:var(--sp-2);border-radius:10px;background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--fs-sm)}
.kmo-block{box-sizing:border-box;display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 border:1px solid ${C.line};border-radius:12px;background:var(--flaeche-tief);padding:var(--sp-3)}
.kmo-block>h3{margin:0;font-size:var(--fs-lg)}
.kmo-daten{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:var(--sp-1) var(--sp-3);margin:0}
.kmo-daten dt{color:${C.slate};font-size:var(--fs-sm)}
.kmo-daten dd{margin:0;min-width:0;overflow-wrap:break-word}
.kmo-seiten{display:flex;flex-direction:column;gap:var(--sp-2);align-items:stretch;min-width:0}
.kmo-seite{display:block;width:100%;height:auto;border:1px solid ${C.line};border-radius:6px;background:${C.card}}
.kmo-gross{overflow-x:auto}
.kmo-gross .kmo-seite{width:200%;max-width:none}
.kmo-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.kmo-feld .inp{min-height:var(--tap)}
.kmo-hinweis{margin:0;color:${C.slate};font-size:var(--fs-sm)}
.kmo-akt{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.kmo-akt>button{min-height:var(--tap)}
.kmo-fehler{margin:0;padding:var(--sp-2);border-radius:10px;background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.kmo-quittung{margin:0;overflow-wrap:break-word}
@media (max-width:430px){
 .kmo-voile{padding-left:var(--sp-2);padding-right:var(--sp-2)}
 .kmo-sakra{margin-left:0;width:100%}
 .kmo-akt>button{flex:1 1 100%}
 .kmo-daten{grid-template-columns:minmax(0,1fr)}
}
/* ---- fin ANKER-L5-KUNDENMODUS ---- */

/* ============================================================
   WOCHENPLAN AU TELEPHONE, 01.10.2026. Ordre de Wilfrid : « c est vraiment
   pas beau ce qui est la ... tu rend chaque ecran responsive ». Quatre
   mesures a 375 px sur le sol de demonstration, chacune avec son avant et
   son apres. Le balisage vit dans src/legacy/App.jsx, qui ne se touche pas :
   tout se regle ici, et c est bien ici que sont les causes.
   ============================================================ */

/* 1 · L AVERTISSEMENT QUI CASSAIT LA CARTE, et la lecon tient en une phrase :
   une regle ecrite POUR le telephone est ce qui defigurait le telephone.
   Plus haut dans cette feuille, .wm-warn::after donne a lire l attribut
   title parce qu une infobulle ne s ouvre pas au doigt. L intention est
   juste et elle reste entiere. Mais le texte revele fait 223 px, .wm-warn
   portait flex:0 0 auto, et la carte du telephone fait 104 px : le motif ne
   tenait pas, overflow:hidden le rendait invisible, et les 65 debordements
   de l ecran venaient tous de la.
   Il prend desormais sa propre ligne, la rangee etant deja en flex-wrap, et
   la croix reste en haut a droite par la propriete order. La coupure est
   break-word et non anywhere : la boite ne tire pas sa largeur de son
   contenu ici, donc anywhere n ajouterait rien et couperait dans les mots.
   MESURE : .wm-top rendait 104 px de cadre pour 224 px de contenu, puis
   104 pour 104. La carte passe de 378 a 412 px, prix d un motif lisible. */
@media screen and (max-width:620px){
 .wm-top>.wm-del{order:1}
 .wm-warn{order:2;flex:1 1 100%;min-width:0;white-space:normal;overflow-wrap:break-word;line-height:1.3}
}

/* 2 · SEPT COLONNES SUR UN ECRAN DE 375 PX. La grille posait sept colonnes
   de 152 px dans un cadre a defilement. Dans 152 px moins le rembourrage il
   reste 104 px, et rien n y tenait : le nom d un collegue etait rendu dans
   46 px et coupe sans point de suspension, l heure et le numero d ordre
   sortaient de .wm-meta, le pied de carte debordait de 14 px.
   J ai balaye la largeur de colonne au lieu d en inventer une : 152 px
   donnent 55 defauts, 170 px en donnent 30, 210 px en donnent 16, 270 px
   zero. Mais meme a 270 px, sept colonnes cote a cote restent un dessin de
   bureau pose sur un telephone.
   La reponse du telephone est un jour par rangee, sur toute la largeur. Le
   defilement devient vertical, ce qui est le geste naturel de l appareil.
   MESURE : 55 defauts puis zero ; la carte passe de 134 a 337 px, et plus
   rien n est tronque. */
@media screen and (max-width:620px){
 .wm-grid{grid-template-columns:minmax(0,1fr);min-width:0;gap:10px}
 .wm-scroll{overflow:visible}
}

/* 3 · LA BARRE D OUTILS EMPILEE. Les sept commandes de .plan-toolbar
   prenaient chacune la largeur entiere, donc chacune sa propre ligne : six
   barres identiques avant le moindre contenu. Le conteneur etait deja en
   flex-wrap ; il ne manquait que de rendre aux commandes leur largeur
   propre, pour qu elles se rangent a deux ou trois par rangee. Le geste
   premier, « + Baustelle », garde la ligne entiere parce qu il est le seul
   a la meriter.
   MESURE : la barre passe de 408 a 356 px. */
@media screen and (max-width:620px){
 .plan-toolbar>.btn,.plan-toolbar>.btn-dark,.plan-toolbar>.btn-ghost,
 .plan-toolbar>.btn-prim,.plan-toolbar>.conf-pill,.plan-toolbar>.addweek{
  width:auto;flex:0 1 auto;min-width:0}
 /* 311 . le bouton qui ouvre une Baustelle garde son mot. Il prend deja sa
    rangee entiere (flex:1 1 100%), donc ce plancher ne mord presque jamais ;
    il mordra le jour ou la rangee se remplira. Mesure du 01.10 a 375 px :
    98,3 px pour le bouton entier, rembourrage compris, soit 10,2 ch. */
 .plan-toolbar>.btn-dark{flex:1 1 100%;min-width:min(100%,11ch)}
}

/* 4 · LE PLAN ARRIVAIT APRES DEUX ECRANS DE TABLEAU DE BORD, et c est le
   defaut que ma sonde ne mesurait pas. Huit bandeaux d analyse
   (Planungsqualitaet, Entfernungs-Matrix, Bareme, Optimierbar,
   Unterkunft-Faelle, Plan / Ist, Simulation, et le bandeau des montants)
   plus la carte « Frage an Josan » tiennent en rangee sur un bureau et
   deviennent une colonne sans fin sur un telephone. Il fallait faire
   defiler 1775 px, soit 219 pour cent de la hauteur de l appareil, avant de
   voir un seul jour.
   Sur le telephone le plan passe devant et l analyse derriere. Rien n est
   cache ni retire : l ordre seul change, et il change par la feuille, le
   conteneur n ayant pas de classe (on le vise par :has, deja employe plus
   haut dans ce fichier).
   La regle est bornee a screen : le plan imprime garde son ordre.
   MESURE : 1775 px avant le plan, puis 539 px, soit 66 pour cent. */
@media screen and (max-width:620px){
 .content>div:has(>.wm){display:flex;flex-direction:column}
 .content>div:has(>.wm)>.plan-toolbar{order:1}
 .content>div:has(>.wm)>.fsearch{order:2}
 .content>div:has(>.wm)>.wm{order:3}
 .content>div:has(>.wm)>*{order:4}
}
/* ---- fin WOCHENPLAN AU TELEPHONE ---- */

/* ============================================================
   WOCHENPLAN, LA CARTE ELLE MEME, AUX DEUX LARGEURS, 01.10.2026.
   Ce bloc ne vit dans aucune requete de media : les quatre defauts qui
   suivent se mesurent AUSSI sur un bureau de 1440 px, dans la feuille
   livree, sans aucun essai pose.
   ============================================================ */

/* 5 · LE NOM DU CHANTIER S ECRIVAIT A LA VERTICALE, SUR LE BUREAU. Mesure a
   1440 px : .wm-name recevait 34 px de boite pour le mot « Kaiserslautern »
   qui en demande 93, et le nom tombait sur quatre lignes, une syllabe par
   ligne. Six cartes sur seize.
   LA CAUSE. Dans .wm-top, qui ne s enroulait pas, la pastille de statut et
   la croix portent flex:0 0 auto : elles ne cedent rien. Le nom, lui, porte
   flex:1 1 0 avec min-width:0, donc il est le SEUL a ceder, jusqu a 34 px.
   Le texte le plus important de la carte etait le seul sacrifie.
   LE REMEDE. min-width:min-content : la boite du nom ne descend jamais sous
   son plus long mot. C est la pastille qui passe a la ligne, ce que la
   rangee permet desormais.
   CE N EST PAS LE DEFAUT DU 01.10 A 17 H 02, et il faut le dire : celui-la
   vivait dans .drow .grow du Baustellen-Postfach et il est corrige. Celui-ci
   est son jumeau, jamais mesure, sur un autre ecran.
   MESURE : nom de 34 px puis 138 px ; six textes verticaux puis zero. */
.wm-name{min-width:min-content}
.wm-top{flex-wrap:wrap;row-gap:4px}

/* 6 · LE NOM DU CLIENT REDUIT A DEUX PIXELS. Dans .wm-meta, qui ne
   s enroulait pas non plus, l heure prend 70 px et le numero d ordre 45 px
   sans jamais ceder. Dans 138 px il restait DEUX pixels au client : pas meme
   la place des points de suspension, donc rien du tout. Le lecteur ne voyait
   pas « InfraGo » et rien ne lui disait qu un nom manquait.
   Une troncature avec ses points de suspension est une reponse honnete a un
   texte trop long. Une boite de deux pixels n en est pas une : elle efface
   sans le dire. La rangee s enroule, le client garde sa ligne.
   MESURE : .wm-kunde de 2 px puis 39 px, « InfraGo » lisible en entier ;
   onze debordements puis zero. La carte ne grandit pas. */
.wm-meta{flex-wrap:wrap;row-gap:2px}

/* 7 · TROIS CARTES SUR SEIZE ETAIENT ROGNEES PAR LE BAS, et ce defaut la
   existait avant que je touche a quoi que ce soit : .wm-card imposait
   height:186px, hauteur fixe, a un contenu de hauteur variable. Ce qui
   depassait n etait pas montre, et aucun signe ne disait qu il manquait
   quelque chose.
   La hauteur devient un PLANCHER et non un plafond. Les cartes d une meme
   colonne n ont plus toutes la meme taille : c est le prix, et il est juste,
   parce qu une carte qui ment sur son contenu ne vaut pas une colonne bien
   alignee.
   MESURE : trois cartes rognees puis zero ; hauteurs de 186 a 286 px. */
.wm-card{height:auto;min-height:186px}

/* 8 · CE QUE CE BLOC M A APPRIS, et c est la raison de ces lignes. J avais
   une variante qui rendait ZERO a mes cinq criteres et qui rendait l ecran
   ILLISIBLE : en enroulant la rangee sans poser min-content, tous les noms
   passaient a la verticale. Aucune de mes mesures ne le voyait, parce qu un
   mot coupe proprement en fin de ligne ne deborde de rien.
   C est le CLICHE qui l a montre. Un sixieme critere est donc ne : une boite
   de texte plus etroite que son plus long mot, mesure dans sa propre police.
   Une mesure qui rend zero ne prouve pas qu un ecran est beau. Elle prouve
   qu elle n a pas regarde ce qui n allait pas. */
/* ---- fin WOCHENPLAN, LA CARTE ---- */

/* ============================================================
   LE PLANCHER DU DOIGT, 01.10.2026. Balayage des 67 entrees du menu a
   375 px : 827 commandes rendues sous 40 px de haut, sur neuf ecrans.
   Cette feuille pose deja ce plancher a 294 endroits, un par un, classe par
   classe. Ce qui manquait n etait pas une regle de plus mais LA regle : les
   neuf ecrans fautifs n ont rien de commun sinon d avoir ete oublies.
   ============================================================ */

/* 9 · LES CHAMPS, LES LISTES ET LES ZONES DE TEXTE. Ils tombaient a 20, 30,
   33 ou 35 px selon l ecran. Le plancher de la maison est --tap, 44 px, et
   il vaut pour tous, pas pour ceux qu on a pense a nommer.
   Les cases a cocher et les boutons radio sont exclus et traites plus bas :
   un champ de saisie a 44 px reste un champ de saisie, une case a cocher de
   44 px est une tache.
   MESURE, avant puis apres : Material 32 commandes trop petites puis zero,
   Wochenbilanz 14 puis zero, Kosten et Erloese 4 puis zero, Stammdaten 16
   puis zero. Le prix en hauteur de page est nul ou negligeable :
   Material ne bouge pas, Wochenbilanz gagne 77 px, Kosten et Erloese 44 px.
   Aucun debordement ni texte vertical nouveau sur aucun des neuf ecrans, ni
   sur les cinq ecrans sains verifies pour la regression. */
@media screen and (max-width:620px){
 .content input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),
 .content select,.content textarea{min-height:var(--tap)}
}

/* 10 · LES CASES A COCHER, ET LA LIMITE QUE JE NE FRANCHIS PAS. 755 cases et
   boutons radio etaient rendus entre 13 et 22 px : la taille par defaut du
   navigateur, jamais revue. Ils passent a 24 px, ce qui est le minimum des
   regles d accessibilite pour une cible.
   CE N EST PAS 44 PX, ET IL FAUT LE DIRE. La bonne maniere d atteindre
   44 px est une zone de clic portee par l etiquette autour de la case, et
   cette feuille la pose deja (voir label:has(> input[type=checkbox])). Mais
   ces 755 cases ne sont pas dans une etiquette : leur parent est un div.
   Les mettre dans une etiquette est un changement de BALISAGE, et le
   balisage vit dans src/legacy/App.jsx, qui ne se touche pas. Je rends donc
   ce que la feuille peut rendre, et je nomme ce qui manque plutot que de
   laisser croire que la cible est a 44 px.
   MESURE : Stammdaten 707 cases de 13 px puis 24 px, Kosten-Zuordnung 41 de
   16 px puis 24 px, Lohn-Monat 5 de 22 px puis 24 px. Hauteur de page
   inchangee sur les trois. */
@media screen and (max-width:620px){
 input[type=checkbox],input[type=radio]{min-width:24px;min-height:24px}
 /* Une case qui porte DEJA son plancher de pouce le garde : cette regle
    generale vient apres elle dans la feuille et la ramenait a 24 px. */
 /* Wortlaut 307 : tout ce qui est modifie tient au telephone, la loi du pouce comprise. */
 input.uke-chk{min-width:var(--tap);min-height:var(--tap)}
}
/* ---- fin LE PLANCHER DU DOIGT ---- */

/* ============================================================
   UNTERKUNFT, LA SUCHFICHE RENDUE DANS LA LARGEUR DE SON PROPRE TITRE.
   01.10.2026, aux deux largeurs.
   ============================================================ */

/* 11 · UN BLOC DE TEXTE ECRASE A 76 PX, soit la largeur du mot
   « Suchfiche ». La fiche de recherche d un logement tient dans un
   depliant, et ce depliant est un element de rangee dans .uke-suche. Un
   depliant ne demande a la rangee que la largeur de son RESUME, parce que
   c est tout ce qu il montre quand il est ferme. Ouvert, il garde cette
   largeur, et les cinq lignes de la fiche (destination, dates, personnes,
   budget, besoins) s empilent dans une colonne de 76 px.
   Sur le telephone cela donnait « Kaiserslautern » ecrit a la verticale.
   Sur le BUREAU de 1440 px le defaut est le meme, et il ne se voyait a
   aucun de mes criteres : le texte est preformate, donc il ne s enroulait
   pas, il sortait simplement de sa boite sans que rien ne le signale.
   Le depliant prend desormais sa propre rangee entiere, et le texte
   preformate s enroule au lieu de filer tout droit.
   MESURE : .uke-fiche de 76 px a 306 px a 375 px, et de 76 px a 1084 px a
   1440 px ; deux textes verticaux puis zero, aucun debordement nouveau. */
.uke-suche>details{flex:1 1 100%;min-width:0}
.uke-fiche{white-space:pre-wrap;overflow-wrap:break-word;min-width:0}
/* ---- fin UNTERKUNFT, LA SUCHFICHE ---- */

/* ============================================================
   LA BANDE « REIHENFOLGE DER VORSCHLAEGE » DU WOCHENPLAN, MESUREE A LA
   DEMANDE DE LA FENETRE INTEGRATRICE (clause 306), 01.10.2026.
   ============================================================ */

/* 12 · LA LISTE DEROULANTE PLUS LARGE QUE SON PROPRE BANDEAU. A 375 px, le
   bandeau rend 355 px, moins 24 px de rembourrage : il reste 329 px. Ses
   quatre autres enfants font exactement 329. Le selecteur, lui, en fait 352,
   parce qu il porte min-width:auto et que sa plus longue option (« Zuerst,
   wer sich gemeldet hat ») lui donne ce minimum. Le bandeau debordait donc
   de onze pixels.
   Un selecteur dans un bandeau ne doit jamais etre plus large que lui : il
   peut ceder, et ce qu il montre est tronque par le navigateur, pas perdu.
   MESURE a 375 px : selecteur de 352 a 329 px, bandeau de 364 a 353 px de
   contenu, un debordement sur l ecran puis zero. Hauteur de la bande
   inchangee, 238 px.
   A 1440 px, rien a corriger et rien de change : bande de 1142 sur 75 px,
   selecteur de 330, bouton « Feinjustierung » de 86, la phrase tient sur une
   seule ligne de 1112 px. Les deux ancres, barem.feinjustierung et
   barem.satz, sont rendues aux deux largeurs. */
.geld-banner>.k2-in{min-width:0;max-width:100%}
/* ---- fin LA BANDE REIHENFOLGE ---- */





/* == REDESIGN-311 · SCHICHT-DETAIL (fenêtre 6, 01.10.2026) ==
   Wortlaut 311 : « tout ce qui a ete programmer depui lundi est tellement
   moche en design ... tout ca doit etre redesigner d urgence ». L'étalon est
   l'en-tête allégé du Kasten (« c top ») : une décision par ligne, des cartes
   calmes, une colonne et 44 px au téléphone. La charte du panneau (banc p1 :
   fond opaque, en-tête collant qui hérite et déborde, échelle du titre, zones
   sûres, rayon des portes) n'est PAS réécrite ici : ce bloc ne touche qu'à la
   grille, aux cartes, aux états vides et aux saisies. Aucune ancre ne bouge. */
.modal-weit:has(.sd){max-width:min(1180px,96vw);width:min(1180px,96vw)}
.sd{gap:var(--sp-4)}
.sd-kopf{align-items:center}
/* Les deux portes montent dans l'en-tête, à droite du titre. */
.sd-phasec{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);margin-left:auto}
.sd-phasec .sd-mehr{min-height:40px;font-size:var(--t-klein);font-weight:var(--fw-stark)}
.sd-phasec .sd-hinweis{flex:1 1 100%}
/* Les sections deviennent des cartes, rangées en deux colonnes au bureau. */
/* Deux colonnes qui s'équilibrent d'elles-mêmes (multicolonne) : une carte
   courte ne laisse plus de trou sous elle pendant que sa voisine continue
   (remarque de regard de la fenêtre 1 sur « Eigentum »). Le Nachweis, large,
   traverse les deux colonnes. */
.sd-raster{display:block;columns:2;column-gap:var(--sp-3)}
.sd-raster>.sd-sek{break-inside:avoid;margin:0 0 var(--sp-3);border:1px solid var(--linie-weich);border-radius:16px;
  padding:var(--sp-3) var(--sp-4) var(--sp-4);background:var(--flaeche-hoch);box-shadow:var(--sh-1);gap:var(--sp-2)}
.sd-raster>.sd-nachweis{column-span:all;margin-bottom:0}
.sd-raster .sd-sek-h{display:flex;align-items:center;gap:var(--sp-2);font-size:var(--t-klein);font-weight:var(--fw-zahl);
  letter-spacing:.06em;color:var(--tx-body);padding-bottom:var(--sp-2);border-bottom:1px solid var(--linie-weich)}
.sd-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 7px;border-radius:999px;
  background:${C.primPale};color:var(--tx-body);font-size:var(--fs-xs);letter-spacing:0}
/* L'état vide : une ligne discrète, plus une boîte en pointillés de trois lignes. */
.sd-raster .sd-leer{border:none;background:transparent;padding:var(--sp-1) 0;text-align:left;color:var(--tx-muted);font-size:var(--t-klein)}
.sd-raster .hint{background:transparent;padding:0;font-size:var(--t-klein);color:var(--tx-muted)}
/* La saisie : une ligne compacte, le bouton à droite ; désactivé, il reste net. */
.sd-raster .sd-neu{padding-top:var(--sp-2);border-top:1px dashed var(--linie-weich);margin-top:var(--sp-1)}
.sd-raster .sd-neu .inp{min-height:var(--tap)}
.sd-raster .sd-neu .btn-prim{min-height:var(--tap);padding:0 18px;border-radius:var(--r-knopf)}
.sd-raster .sd-neu .btn-prim:disabled{background:var(--flaeche-tief);color:var(--tx-muted);border:1px solid var(--linie-weich);box-shadow:none;opacity:1}
@media (max-width:1100px){.sd-raster{columns:1}}
@media (max-width:600px){
  .modal-weit:has(.sd){width:100%;max-width:100%}
  .sd-kopf-t{flex:1 1 0;order:1}
  .sd-kopf .sd-x{order:2}
  /* Remarque de regard de la fenêtre 1 : les deux portes tiennent côte à
     côte (mesuré : 161 + 100 + 8 px dans 299) ; une règle plus ancienne les
     empilait en colonne. */
  .sd-kopf .sd-phasec{order:3;flex:1 1 100%;flex-direction:row;flex-wrap:nowrap;margin-left:0}
  .sd-phasec .sd-mehr{flex:1 1 max-content;min-width:0;min-height:var(--tap);padding:0 var(--sp-3);white-space:nowrap}
  .sd-raster>.sd-sek{border-radius:14px;padding:var(--sp-3)}
  .sd-raster .sd-neu{flex-direction:column;align-items:stretch}
  .sd-raster .sd-neu .btn-prim{width:100%}
}

/* == REDESIGN-311 · NACHWEIS-PANEL (fenêtre 6, 01.10.2026) ==
   Dans la carte du Nachweis, les sous-sections ne sont plus des cartes dans
   une carte : de simples bandes séparées par un filet, leur titre et leur
   compte sur une ligne. Les explications vivent derrière une ⓘ. Au téléphone,
   les champs du bloc Auftrag perdent leur boîte : le rembourrage ne
   s'additionne plus et la valeur garde toute la largeur. */
.sd-nachweis .nw{gap:0}
.sd-nachweis .nw-sek{border:none;border-top:1px solid var(--linie-weich);border-radius:0;box-shadow:none;background:transparent;padding:0;margin:0}
.sd-nachweis .nw-sek:first-of-type{border-top:none}
.sd-nachweis .nw-sek-kopf{min-height:var(--tap);padding:var(--sp-2) 0;display:flex;align-items:center;gap:var(--sp-2);
  font-size:var(--t-text);font-weight:var(--fw-stark);color:var(--tx-body);background:transparent;border:none}
.sd-nachweis .nw-sek-kopf .n{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;
  padding:0 8px;border-radius:999px;background:${C.primPale};color:var(--tx-body);font-size:var(--fs-xs);font-weight:var(--fw-zahl)}
.sd-nachweis .nw-sek-b{padding:0 0 var(--sp-4)}
.sd-nachweis .tbl th{font-size:var(--fs-xxs);letter-spacing:.06em}
.sd-nachweis .tbl td{vertical-align:middle}
.sd-nachweis .nw-erkl{margin-left:4px;vertical-align:middle}
@media (max-width:600px){
  .kauf-grid{gap:var(--sp-3)}
  .kauf-feld{padding:0;border:none;background:transparent;box-shadow:none}
  .kauf-feld:focus-within{box-shadow:none}
  .sd-nachweis .nw-sek-b{padding-bottom:var(--sp-3)}
}
/* == REDESIGN-311 · ZEITERFASSUNG, OU SE FAIT CE QUE LA PORTE NE FAIT PAS (fenetre 6, 01.10.2026) ==
   Constat 3 : une porte sans cloture ni export ecrit OU cela se fait, sur
   une ligne sous les boutons, lisible au telephone ou un title ne se lit pas. */
.ze-kopf{flex-wrap:wrap}
.ze-wo{flex:1 0 100%;margin:0;display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);
 font-size:var(--fs-xs);color:var(--tx-body);line-height:1.4}
.ze-wo span{overflow-wrap:break-word;min-width:0}
.ze-wo span::before{content:"→ "}
/* ---- fin REDESIGN-311 · ZEITERFASSUNG OU ---- */
/* == REDESIGN-311 · NACHWEIS, TROIS TABLEAUX EN CARTES AU TELEPHONE (fenetre 6, 01.10.2026) ==
   Mesure de Wilfrid sur son telephone (Schicht-Detail, Kunde InfraGO) : Team des
   Tages debordait, mots coupes, colonne Buchstabe hors champ. La regle generale
   (.tbl-wrap table min-width:max-content sous 760 px) donne un defilement
   horizontal dans une modale de 375 px. Sous 760 px, Team des Tages, Material
   der Baustelle et So steht es auf dem Nachweis deviennent des cartes : une par
   ligne, l intitule porte par data-label, plus rien ne depasse en largeur. */
@media(max-width:760px){
 .nw-sek .tbl-wrap.nw-karten{overflow:visible;max-height:none}
 .nw-karten .nw-weg-zelle:empty{display:none}
 .nw-karten table.tbl{min-width:0;width:100%}
 .nw-karten .tbl,.nw-karten .tbl tbody,.nw-karten .tbl tr,.nw-karten .tbl td{display:block;width:auto}
 .nw-karten .tbl thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .nw-karten .tbl tr{border:1px solid var(--linie);border-radius:var(--r-m);
  background:var(--flaeche);padding:var(--sp-2) var(--sp-3);margin-bottom:var(--sp-2)}
 .nw-karten .tbl td,.nw-karten .tbl tr:hover td{border:0;padding:var(--sp-1) 0;text-align:left;background:transparent}
 .nw-karten .tbl td[data-label]{display:flex;align-items:center;justify-content:space-between;
  flex-wrap:wrap;gap:var(--sp-1) var(--sp-3)}
 .nw-karten .tbl td[data-label]::before{content:attr(data-label);flex:0 0 auto;
  font-size:var(--t-mikro);font-weight:var(--fw-stark);text-transform:uppercase;
  letter-spacing:.04em;color:var(--tx-muted)}
 .nw-karten .tbl td[data-label]>*{min-width:0;overflow-wrap:break-word}
 .nw-karten .tbl td[data-label]>.nw-mini{flex:1 0 100%;text-align:left}
 .nw-karten .tbl td:first-child{padding-bottom:var(--sp-2);margin-bottom:var(--sp-1);
  border-bottom:1px solid var(--linie-weich)}
 .nw-karten .tbl td.nw-bem{display:block;max-width:none;white-space:normal}
 .nw-karten .tbl td.nw-bem::before{display:block;margin-bottom:var(--sp-1)}
 .nw-karten .nw-weg-zelle{display:flex;justify-content:flex-end}
 .nw-karten .nw-buchstabe{width:6ch;min-width:6ch;text-align:center}
 /* la carte n a pas de rayures : celles du tableau (lignes paires) marquaient
    une carte sur deux d un fond gris sans raison */
 .nw-karten .tbl tbody tr:nth-child(n) td{background:transparent}
 .nw-karten .tbl td[data-label]>.chip-pick{flex:0 0 auto;width:auto;min-width:12ch;justify-content:center}
 .nw-karten .tbl td[data-label]>.nw-vorschlag{flex:0 0 auto}
 /* une colonne vide du formulaire reste vide sur le papier ; la carte le dit
    par un tiret discret au lieu d un intitule sans valeur */
 .nw-karten .tbl td.num[data-label]:empty::after{content:"–";color:var(--tx-muted)}
}
/* ---- fin REDESIGN-311 · NACHWEIS CARTES ---- */

/* == QM2-NK == l ecran du registre des ecarts (fenetre 5, 01.10.2026)
   ===================================================================
   CE QU IL HABILLE : modules/audit/components/NkRegister.jsx, l ecran
   par lequel un homme ECRIT dans le registre des ecarts. Mesure le
   01.10 : le module portait onze operations — les six etapes de la
   reforme R13, plus la reouverture — et son depot n etait appele que
   trois fois dans toute l application, les trois fois pour LIRE. Les
   dix ecritures n avaient aucun appelant.

   CE QU IL TIENT, et chaque point vient de l etalon du redessin.
    . UN SEUL GESTE PRINCIPAL par panneau : la saisie en tete, puis au
      plus un geste plein par dossier. Les autres sont en creux. Une
      file ou tous les boutons crient ne dit plus lequel est le geste —
      mesure trois fois aujourd hui, jusqu a 1 090 px pour un mot de 81.
    . LE BOUTON NE S ETIRE PAS. Ce bloc n emploie pas .btn-prim, dont la
      regle de base porte une largeur de cent pour cent parce qu elle fut
      dessinee pour le bouton unique d un formulaire, et qui ecrase ses
      voisins partout ou elle sert de bouton PARMI d autres : soixante et
      un fichiers l emploient.
    . UN STATUT VIT DANS SA PASTILLE, jamais dans la couleur d un bouton :
      le lisere de gauche porte la gravite, la pastille porte le mot.
    . UN MANQUE SE NOMME. Les etapes qui manquent portent un trait
      pointille : on ne les confond pas avec une valeur.
    . AUCUN NOMBRE DANS UNE PHRASE : les comptes des filtres vivent dans
      leur pastille, a cote du mot.
    . LE TELEPHONE : une colonne, cibles de 44 px, actions en pleine
      largeur, et aucun defilement horizontal.
    . LES DEUX THEMES sont complets (charte 4B point 10).

   Aucune couleur hors des jetons, aucune cascade forcee, aucun degrade,
   aucune ombre au dela de --sh-2.
   AUCUN ACCENT GRAVE : styles.js est un GABARIT.
   =================================================================== */
.nk{display:flex;flex-direction:column;gap:var(--sp-3);max-width:1080px;margin:0 auto;
 color:var(--tinte);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
.nk-kopf{display:flex;align-items:flex-end;gap:var(--sp-3);flex-wrap:wrap;
 padding-bottom:var(--sp-2);border-bottom:1px solid var(--linie)}
.nk-h3{margin:0;flex:1 1 240px;font-size:var(--t-titel);color:var(--tinte)}
.nk-info{display:inline-block;margin-left:var(--sp-2);vertical-align:baseline;
 font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tx-muted);cursor:help}
.nk-info:focus-visible{outline:2px solid var(--fokus);outline-offset:2px;border-radius:var(--r-voll)}
.nk-filter{display:flex;gap:var(--sp-2);flex-wrap:wrap}
.nk-f{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);
 padding:0 var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-voll);
 background:var(--flaeche);color:var(--tinte);font-family:inherit;
 font-size:var(--t-klein);font-weight:var(--fw-text)}
.nk-f:hover{border-color:var(--akzent)}
.nk-f:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.nk-f-an{border-color:var(--akzent);background:var(--akzent-weich)}
.nk-f-z{font-size:var(--t-mikro);color:var(--tx-muted)}
.nk-f-stumm{font-style:italic}
.nk-kopf-akt{display:flex;gap:var(--sp-2);flex-wrap:wrap}

/* -- UN REFUS PORTE SON MOTIF, et il se lit en tete : un refus qu il faut
      chercher est un refus qu on ne lit pas. -- */
.nk-refus{display:flex;flex-direction:column;gap:2px;padding:var(--sp-2) var(--sp-3);
 border-left:3px solid var(--st-gefahr);border-radius:var(--r-s);
 background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--t-klein)}
.nk-refus-g{color:var(--tx-muted);font-size:var(--t-mikro)}

/* -- CE QUI N A PAS ETE LU. Jamais un vide : un vide se lit « rien a faire ». -- */
.nk-stumm{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;
 padding:var(--sp-3);border:1px dashed var(--linie);border-radius:var(--r-s);
 background:var(--flaeche-tief)}
.nk-stumm-t{font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.6px;
 text-transform:uppercase;color:var(--tx-muted)}
.nk-stumm-w{font-style:normal;font-size:var(--t-klein);color:var(--tx-muted)}
.nk-leer{margin:0;padding:var(--sp-4);border:1px dashed var(--linie);border-radius:var(--r-s);
 background:var(--flaeche);color:var(--tx-muted);font-size:var(--t-klein)}

.nk-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-3)}
.nk-d{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;
 padding:var(--sp-3);border:1px solid var(--linie);border-left:4px solid var(--linie);
 border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.nk-rot{border-left-color:var(--st-gefahr)}
.nk-orange{border-left-color:var(--st-warn)}
.nk-grau{border-left-color:var(--st-neutral)}
.nk-d-kopf{display:flex;align-items:baseline;gap:var(--sp-2);flex-wrap:wrap;min-width:0}
.nk-d-t{flex:1 1 min(100%,18ch);min-width:0;font-size:var(--t-kopf);
 font-weight:var(--fw-stark);overflow-wrap:break-word}
.nk-pille{display:inline-block;padding:1px var(--sp-2);border-radius:var(--r-voll);
 background:var(--st-neutral-fl);color:var(--tx-muted);
 font-size:var(--t-mikro);font-weight:var(--fw-stark)}
.nk-rot>.nk-d-kopf>.nk-pille{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.nk-orange>.nk-d-kopf>.nk-pille{background:var(--st-warn-fl);color:var(--st-warn)}
.nk-d-meta{display:flex;gap:var(--sp-3);flex-wrap:wrap;
 font-size:var(--t-klein);color:var(--tx-muted);overflow-wrap:break-word;min-width:0}
.nk-d-grund{margin:0;font-size:var(--t-text);color:var(--tinte);
 max-width:var(--lese);overflow-wrap:break-word}

/* -- LES FAITS DU DOSSIER. Le meme plancher mesure que la file de decision :
      six colonnes au bureau, deux au telephone, une en dessous. -- */
.nk-gitter{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,152px),1fr));
 gap:var(--sp-2) var(--sp-3);margin:0}
.nk-paar{display:flex;flex-direction:column;gap:2px;min-width:0}
.nk-paar dt{font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.4px;
 text-transform:uppercase;color:var(--tx-muted)}
.nk-paar dd{margin:0;font-size:var(--t-klein);overflow-wrap:break-word;min-width:0}
.nk-w{color:var(--tinte)}
.nk-offen{color:var(--st-warn);font-style:italic}

/* -- CE QUI MANQUE SE NOMME, et le trait pointille le distingue d une valeur. -- */
.nk-fehlt{display:flex;gap:var(--sp-2);flex-wrap:wrap}
.nk-fehlt-p{display:inline-block;padding:1px var(--sp-2);border-radius:var(--r-voll);
 border:1px dashed var(--linie);color:var(--tx-muted);font-size:var(--t-mikro)}

.nk-m-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}
.nk-m{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;min-width:0;
 padding:var(--sp-2);border-radius:var(--r-s);background:var(--flaeche-tief);
 font-size:var(--t-klein)}
.nk-m-art{font-weight:var(--fw-stark);color:var(--tx-muted);font-size:var(--t-mikro);
 letter-spacing:.4px;text-transform:uppercase}
.nk-m-t{flex:1 1 min(100%,18ch);min-width:0;overflow-wrap:break-word}
.nk-m-v,.nk-m-f{color:var(--tx-muted)}
.nk-m-s{display:inline-block;padding:1px var(--sp-2);border-radius:var(--r-voll);
 background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--t-mikro)}
.nk-m-ok{background:var(--st-ok-fl);color:var(--st-ok)}

.nk-d-akt{display:flex;gap:var(--sp-2);flex-wrap:wrap;align-items:center;
 margin-top:var(--sp-2);padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
.nk-btn{min-height:var(--tap);padding:0 var(--sp-3);border-radius:var(--r-s);
 border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);
 font-family:inherit;font-size:var(--t-klein);font-weight:var(--fw-text)}
.nk-btn:hover:not(:disabled){border-color:var(--akzent)}
.nk-btn:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.nk-btn:disabled{opacity:.45;cursor:not-allowed}
.nk-btn-stark{border-color:var(--akzent);background:var(--akzent-weich);font-weight:var(--fw-stark)}

/* -- TOUTE DECISION A PLUSIEURS CHAMPS PASSE DANS UN PANNEAU (charte 4B.5). -- */
.nk-panel{display:flex;flex-direction:column;gap:var(--sp-2);margin-top:var(--sp-2);
 padding:var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-s);
 background:var(--flaeche-tief)}
.nk-panel-t{font-size:var(--t-klein);font-weight:var(--fw-stark)}
.nk-panel-hinweis{margin:0;font-size:var(--t-klein);color:var(--tx-muted);max-width:var(--lese)}
.nk-panel-akt{display:flex;gap:var(--sp-2);flex-wrap:wrap;justify-content:flex-end}
.nk-feld{display:flex;flex-direction:column;gap:2px;min-width:0}
.nk-feld-l{font-size:var(--t-mikro);font-weight:var(--fw-stark);letter-spacing:.4px;
 text-transform:uppercase;color:var(--tx-muted)}
.nk-inp{width:100%;box-sizing:border-box;min-height:var(--tap);
 padding:var(--sp-2) var(--sp-3);border:var(--bd-soft);border-radius:var(--r-s);
 background:var(--flaeche-hoch);color:var(--tinte);font-family:inherit;font-size:var(--t-klein)}
.nk-inp:focus-visible{outline:none;box-shadow:var(--ring)}

@media(max-width:430px){
 /* UNE colonne, et les gestes au pouce, pleine largeur. */
 .nk-kopf{align-items:stretch}
 .nk-f{flex:1 1 calc(50% - var(--sp-2));justify-content:center}
 .nk-kopf-akt>.nk-btn{width:100%}
 .nk-d-akt{flex-direction:column;align-items:stretch}
 .nk-d-akt>.nk-btn{width:100%}
 .nk-panel-akt{flex-direction:column-reverse;align-items:stretch}
 .nk-panel-akt>.nk-btn{width:100%}
 .nk-m{align-items:flex-start;flex-direction:column}
 .nk-m>.nk-btn{width:100%}
}

/* LE SOMBRE, COMPLET (charte 4B point 10) : chaque surface de ce bloc a ses
   deux etats, et aucune valeur neuve — les memes jetons, echanges. */
[data-theme=dark] .nk-d{background:var(--flaeche);border-color:var(--linie)}
[data-theme=dark] .nk-pille{background:var(--st-neutral-fl);color:var(--st-neutral)}
[data-theme=dark] .nk-m{background:var(--flaeche-tief)}
[data-theme=dark] .nk-panel{background:var(--flaeche-tief);border-color:var(--linie)}
[data-theme=dark] .nk-inp{background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .nk-f{background:var(--flaeche);color:var(--tinte)}
[data-theme=dark] .nk-f-an{background:var(--akzent-weich)}
[data-theme=dark] .nk-btn{background:var(--flaeche);color:var(--tinte)}
[data-theme=dark] .nk-btn-stark{background:var(--akzent-weich)}
[data-theme=dark] .nk-leer,[data-theme=dark] .nk-stumm{background:var(--flaeche-tief)}
/* ---- fin QM2-NK ---- */

/* == REDESIGN-311 · KONDITIONEN (groupe B, 01.10.2026) ==
   Wortlaut 311. Mesure avant (docs/AUTOPILOT/REDESIGN-311/konditionen/) :
   le bouton Speichern faisait 1 118 px pour un mot, le jour du Stichtag se
   lisait « Do., 01.10.20... » (la date rognee par son champ), Gueltig-ab
   restait seul et etroit sur sa rangee, et trois boites se suivaient pour
   lire un taux. Ici : deux colonnes au bureau, une au telephone, l aide du
   titre derriere une info-bulle, les lectures du taux en une carte de
   lignes, et le geste borne a sa taille. Le bloc ANKER-E2-KONDITIONEN
   (et son banc) n est pas reecrit : ce bloc le complete. */
.kge-kopf h3{display:flex;align-items:center;gap:var(--sp-1)}
.kge-kopf h3 .kge-unter{margin:0;max-width:none;flex:none}
.kge-kopf .kauf-info:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.kge-stichtag{min-width:min(100%,240px)}
.kge-stichtag .datum-feld.inp,.kge-feld .datum-feld.inp{width:100%}
.kge-gitter{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-3) var(--sp-4)}
.kge-gitter .kge-feld-breit{grid-column:auto}
.kge-neu .inp{min-height:var(--tap)}
.kge-proben{display:flex;flex-direction:column;border:1px solid var(--linie-weich);
 border-radius:var(--r-s);background:var(--flaeche-tief);overflow:hidden}
.kge-proben .kge-probe{border:none;border-radius:0;background:transparent;padding:var(--sp-2) var(--sp-3)}
.kge-proben .kge-probe+.kge-probe{border-top:1px solid var(--linie-weich)}
.kge-aktionen .btn-prim{width:auto;min-width:180px;padding:0 var(--sp-5)}
@media (max-width:600px){
 .kge-gitter{grid-template-columns:minmax(0,1fr)}
 .kge-aktionen .btn-prim{width:100%}
}
/* ---- fin REDESIGN-311 · KONDITIONEN ---- */

/* == REDESIGN-311 · SAKRA-MAPPE (groupe B, 01.10.2026) ==
   Wortlaut 311. Mesure avant (docs/AUTOPILOT/REDESIGN-311/sakra/) : a
   1440 px la Mappe tenait dans une colonne de 575 px au milieu de l ecran,
   ses neuf sections empilees sans separation dans une seule carte, cinq
   boites en pointilles de suite pour dire « nicht gemessen », une boite
   dans la boite pour l en-tete de la vacation (§5, le Kompass du
   Mitarbeiter), deux boutons de 38 px et le bouton du chat a 541 px. Ici :
   au bureau la Mappe prend la largeur d un ecran de travail et ses
   sections deviennent des cartes calmes en deux colonnes ; au telephone
   une colonne, comme avant. Les sections muettes restent a leur place et
   disent leur mot, mais sans fond. Aucune ancre ne bouge. */
.sm-raster{display:block}
.sm-raster>.sm-abs,.sm-raster>.sm-stumm{break-inside:avoid;margin:0 0 var(--sp-3)}
.sm-raster>.sm-abs{padding:var(--sp-3);border-radius:var(--r-s);background:var(--flaeche-tief)}
.sm-raster>.sm-stumm{padding:var(--sp-2) var(--sp-3);background:transparent;border:1px dashed var(--linie)}
.sm-raster>:last-child{margin-bottom:0}
.sm-kopfpunkte .sm-stumm{flex-direction:column;align-items:flex-start;gap:2px;padding:0;border:none;background:transparent}
.sm-kopfpunkte .sm-stumm-punkt{padding:0;border-radius:0;background:transparent;color:var(--tx-body);font-size:var(--t-klein)}
.sm-kopfpunkte .sm-stumm-t{color:var(--st-warn)}
.sm-stumm-zeile .sm-stumm-punkt{display:inline-block;white-space:nowrap}
.sm-akt>button{min-height:var(--tap);justify-content:center}
.sm-akt>.btn-prim{width:auto;padding:0 var(--sp-5)}
.sm-s-zeit{padding:2px 10px;border-radius:var(--r-voll);background:var(--akzent-weich)}
@media (min-width:1000px){
 .sm-mappe{max-width:min(1080px,100%)}
 .sm-raster{columns:2;column-gap:var(--sp-3)}
 .sm-fakten{grid-template-columns:auto minmax(0,1fr) auto minmax(0,1fr);gap:var(--sp-2) var(--sp-4)}
}
@media (max-width:430px){
 .sm-akt>.btn-prim{width:100%}
}
/* ---- fin REDESIGN-311 · SAKRA-MAPPE ---- */

/* == REDESIGN-311 · NACHTRAG DER ZEITERFASSUNG (groupe B, 01.10.2026) ==
   Wortlaut 311, la case Abrechnung et son Nachtrag SEULEMENT (le reste de
   la Zeiterfassung est a la fenetre 6). Mesure avant
   (docs/AUTOPILOT/REDESIGN-311/nachtrag/) : des champs sans etiquette dont
   le placeholder servait de nom, la phrase du Nachtrag glissee entre deux
   champs, un formulaire teinte dans une ligne teintee (aucune separation),
   et au telephone une carte de 485 px dans un cadre de 355. Ici : une
   carte claire sur la ligne, chaque champ son etiquette au-dessus, la
   phrase du Nachtrag en tete et dans sa couleur de statut, le geste
   principal et Schliessen cote a cote, borne a la largeur du cadre. */
.ze-abr-form{gap:var(--sp-3);padding:var(--sp-3);border:1px solid var(--linie-weich);
 border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.ze-abr-form-nachtrag{border-left:3px solid var(--st-warn)}
.ze-abr-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.ze-abr-feld>select.inp,.ze-abr-feld .gf>input,.ze-abr-feld .gf>textarea{width:100%;min-height:var(--tap);box-sizing:border-box}
.ze-abr-feld .gf>textarea{min-height:calc(var(--tap) * 2)}
/* Au telephone la table de la Zeiterfassung prend la largeur max-content de
   ses cases (mesure : 485 px avant, 580 px apres la premiere version, dans
   un cadre de 329). Les champs, la phrase du Nachtrag et le choix de la
   categorie ne pesent donc plus sur cette largeur (largeur nulle, plancher
   a 100 %) : ils remplissent la case sans l elargir. */
.ze-abr-form .ze-abr-form-kopf,.ze-abr-feld>select.inp,.ze-abr-feld .gf>input,.ze-abr-feld .gf>textarea{width:0;min-width:100%}
.ze-abr-form-kopf{margin:0;padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);
 background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--t-klein);line-height:var(--lh-text)}
/* Les deux boutons passent a la ligne plutot que d imposer leur somme
   (146 + 85 + 8 px mesures) comme largeur minimale a la colonne : la
   premiere version le faisait, et Praesenz et Durchfuehrung se rognaient. */
.ze-abr-form-tat{flex-wrap:wrap;padding-top:var(--sp-1)}
.ze-abr-form-tat>.btn-prim{flex:1 1 auto;width:auto;justify-content:center}
.ze-abr-form-tat>.btn-ghost{flex:1 1 auto;justify-content:center}
/* ---- fin REDESIGN-311 · NACHTRAG DER ZEITERFASSUNG ---- */

/* == REDESIGN-311 · VERBRAUCHSART (groupe B, 01.10.2026) ==
   Wortlaut 311. Mesure avant (docs/AUTOPILOT/REDESIGN-311/verbrauchsart/) :
   a 1440 px, 36 pastilles « zaehlt als dauerhaft » sur 36 fendues en deux
   moities d ovale (faute 1 de l etalon), le choix rogne en « Nicht
   angegebe », 36 cibles de 34 px, et l indice de la categorie ecrit sur
   quatre lignes dans une colonne de 140 px. Ici : une petite pile, le choix
   a sa largeur naturelle et a 44 px, la pastille sur sa ligne en
   inline-block (ciblee, jamais sur la classe partagee), l indice derriere
   une info-bulle. */
.mvb{display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-1);margin-top:var(--sp-1);min-width:0}
.mvb>select.inp{width:auto;max-width:100%;min-height:var(--tap);padding-right:32px}
.mvb-zeile{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1)}
.mvb .wchip{display:inline-block;white-space:nowrap}
.mvb .mlv-mini{display:block;max-width:24ch}
.mvb-info:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* ---- fin REDESIGN-311 · VERBRAUCHSART ---- */

/* == REDESIGN-311 · MACHBARKEIT (groupe B, 01.10.2026) ==
   Wortlaut 311. Mesure avant (docs/AUTOPILOT/REDESIGN-311/machbarkeit/) :
   un paragraphe d aide permanent de deux lignes en tete, seize aides
   visibles, des etiquettes de deux lignes qui decalaient la grille
   (alignement par le bas), deux boutons pleins navy, quatorze cibles sous
   44 px a 1440 px (champs de 43, boutons de 36 et 39, depliants de 16), et
   au telephone deux tableaux qui defilaient de cote. Ici : l aide derriere
   une info-bulle, le formulaire en deux colonnes etiquette au-dessus, un
   seul geste plein a la fois, les blocs du resultat en cartes, le tableau
   du resultat en cartes au telephone. */
.mbk .sec-h{align-items:center}
.mbk .sec-h .sec-t{flex:0 1 auto;padding-right:var(--sp-1)}
.mbk-info{margin-left:var(--sp-1)}
.mbk-info:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.mbk .fgrid.mbk-anfrage{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:var(--sp-3) var(--sp-4);
 padding:var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.mbk .fgrid label{min-width:0}
.mbk .fgrid .inp,.mbk .fgrid .datum-feld.inp{width:100%;min-height:var(--tap)}
.mbk-funktion .kf-lt-akt{display:grid;grid-template-columns:minmax(0,1fr) 88px;gap:var(--sp-2);margin:0}
.mbk .fakt.mbk-plus{grid-column:auto;justify-content:flex-start;align-self:end;margin:0}
.mbk .fakt.mbk-plus>button{display:inline-flex;align-items:center;justify-content:center;margin:0;padding:0 var(--sp-4);white-space:nowrap}
.mbk .fakt .btn-ghost.sm{min-height:var(--tap)}
.mbk .fakt.mbk-tat{justify-content:flex-end;padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
.mbk .mbk-pruefen,.mbk .mbk-speichern{width:auto;min-height:var(--tap);padding:0 var(--sp-5);justify-content:center}
.mbk .fns{font-size:var(--t-klein);color:var(--tx-muted);line-height:var(--lh-text)}
.mbk-grenzen{margin:var(--sp-2) 0 0;padding:0 0 0 var(--sp-4);display:flex;flex-direction:column;gap:2px}
.mbk-karte{padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche)}
.mbk .fgrid.mbk-variante{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:var(--sp-3) var(--sp-4)}
.mbk .mbk-tabelle td{vertical-align:top}
/* Le cadre de la maison (.table-scroll) borne la hauteur a 62 vh, 70 vh au
   telephone : mesure a 375 px, le resultat (899 px) defilait dans un cadre de
   568 px a l interieur de la page qui defile (faute 6 de l etalon). Ici le
   cadre ne borne plus la hauteur. */
.mbk .table-scroll{max-height:none}
.mbk summary{min-height:var(--tap);display:flex;align-items:center;cursor:pointer}
.mbk .kf-chip{display:inline-block;white-space:nowrap}
@media (max-width:600px){
 .mbk .fgrid.mbk-anfrage,.mbk .fgrid.mbk-variante{grid-template-columns:minmax(0,1fr);padding:var(--sp-3)}
 .mbk .fakt.mbk-plus{align-self:stretch}
 .mbk .mbk-pruefen,.mbk .mbk-speichern{width:100%}
 .mbk-tabelle,.mbk-tabelle tbody,.mbk-tabelle tr,.mbk-tabelle td{display:block;width:100%}
 .mbk .table-scroll{overflow:visible}
 .mbk .tbl{min-width:0;width:100%}
 .mbk .tbl th,.mbk .tbl td{white-space:normal}
 .mbk-tabelle thead{display:none}
 .mbk-tabelle tr{padding:var(--sp-3) 0;border-bottom:1px solid var(--linie-weich)}
 .mbk-tabelle td{padding:var(--sp-1) 0;border:none}
 .mbk-tabelle td::before{content:attr(data-label);display:block;font-size:var(--t-mikro);font-weight:var(--fw-stark);
  text-transform:uppercase;letter-spacing:.04em;color:var(--tx-muted)}
}
/* ---- fin REDESIGN-311 · MACHBARKEIT ---- */

/* ---- S10 · 01.10.2026 — JOSAN-ASSISTENT (Wortlaut 324 et 325, concept
   version 4, sections 2 et 4). La reponse confortable : une phrase de tete,
   des blocs de faits, les reserves a part, les sources en petit. Aucune
   couleur neuve : les jetons de la charte seulement, donc le sombre suit. ---- */
.ja{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.ja-gross{max-width:860px;margin:0 auto;width:100%;gap:var(--sp-4)}
.ja-buehne{display:flex;align-items:center;gap:var(--sp-3);min-width:0}
.ja-buehne-t{min-width:0}
.ja-titel{margin:0;font-size:var(--fs-3xl);line-height:1.2;font-weight:900;color:var(--tinte);overflow-wrap:break-word}
.ja-beruf{margin:var(--sp-1) 0 0;font-size:var(--fs-lg);line-height:1.5;color:var(--tx-muted)}
.ja-marke{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:var(--akzent-weich);color:var(--akzent-tx);border:1px solid var(--akzent);font-weight:900;font-size:var(--fs-md)}
.ja-marke-gross{width:52px;height:52px;font-size:var(--fs-3xl)}
.ja-reiter{display:flex;gap:var(--sp-2);border-bottom:var(--bd);overflow-x:auto}
.ja-reit{flex:0 0 auto;min-height:var(--tap);padding:0 var(--sp-3);border:none;background:transparent;color:var(--tx-muted);font:inherit;font-size:var(--fs-lg);font-weight:800;border-bottom:3px solid transparent;cursor:pointer}
.ja-reit-an{color:var(--tinte);border-bottom-color:var(--akzent)}
.ja-reit:focus-visible,.ja-btn:focus-visible,.ja-chip:focus-visible,.ja-ic:focus-visible,.ja-mehr:focus-visible,.ja-zeile-t:focus-visible{outline:none;box-shadow:var(--ring)}
.ja-faden{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.ja-wechsel{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.ja-start-t{margin:0;font-size:var(--fs-xl);line-height:1.5;color:var(--tinte);max-width:62ch}
.ja-frage{align-self:flex-end;display:flex;align-items:center;gap:var(--sp-2);max-width:88%;background:var(--akzent-weich);color:var(--tinte);border-radius:var(--r-m) var(--r-m) var(--sp-1) var(--r-m);padding:var(--sp-2) var(--sp-2) var(--sp-2) var(--sp-4);min-width:0}
.ja-frage-t{font-size:var(--fs-lg);line-height:1.5;font-weight:700;overflow-wrap:break-word;min-width:0}
.ja-antwort{display:flex;flex-direction:column;gap:var(--sp-3);background:var(--flaeche);border:var(--bd);border-radius:var(--r-m);padding:var(--sp-4);box-shadow:var(--sh-1);min-width:0}
.ja:not(.ja-gross) .ja-antwort{box-shadow:none;background:var(--flaeche-tief)}
.ja-antwort-kopf{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--tap)}
.ja-wer{font-weight:900;color:var(--tinte);font-size:var(--fs-md)}
.ja-zeit{color:var(--tx-muted);font-size:var(--fs-sm);font-variant-numeric:tabular-nums;margin-right:auto}
.ja-kopf{margin:0;font-size:var(--fs-2xl);line-height:1.4;font-weight:800;color:var(--tinte);max-width:62ch;overflow-wrap:break-word}
.ja-art-refus .ja-kopf,.ja-art-praezisierung .ja-kopf{font-size:var(--fs-xl)}
.ja-bloecke{display:flex;flex-direction:column;gap:var(--sp-4)}
.ja-block{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.ja-block-t{margin:0;display:flex;align-items:center;gap:var(--sp-2);font-size:var(--fs-sm);font-weight:900;letter-spacing:.5px;text-transform:uppercase;color:var(--tx-muted)}
.ja-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 var(--sp-2);border-radius:11px;background:var(--st-neutral-fl);color:var(--tinte);font-size:var(--fs-sm);font-variant-numeric:tabular-nums;letter-spacing:0}
.ja-karten{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:var(--sp-2)}
.ja-karte{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--sp-3);border:var(--bd-soft);border-radius:var(--r-s);background:var(--flaeche-hoch);min-width:0}
.ja-karte-kopf{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2);min-width:0}
.ja-name{font-size:var(--fs-lg);line-height:1.4;color:var(--tinte);overflow-wrap:break-word;min-width:0}
.ja-pille{flex:0 0 auto;padding:2px var(--sp-2);border-radius:var(--r-s);background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:800;white-space:nowrap}
.ja-karte-z{font-size:var(--fs-md);line-height:1.5;color:var(--tx-muted);font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.ja-namen{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.ja-nam{padding:var(--sp-1) var(--sp-3);border:var(--bd-soft);border-radius:var(--r-l);background:var(--flaeche-hoch);color:var(--tinte);font-size:var(--fs-lg);line-height:1.5}
.ja-satz{margin:0;font-size:var(--fs-lg);line-height:1.5;color:var(--tinte);max-width:70ch;overflow-wrap:break-word}
.ja-quelle{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.ja-hinweise{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--sp-3);border-radius:var(--r-s);background:var(--st-warn-fl);border-left:3px solid var(--st-warn)}
.ja-hinweise-t{margin:0;font-size:var(--fs-sm);font-weight:900;letter-spacing:.5px;text-transform:uppercase;color:var(--tinte)}
.ja-hinweis{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tinte);max-width:70ch}
.ja-rueck{display:flex;flex-direction:column;gap:var(--sp-2);padding-top:var(--sp-3);border-top:var(--bd-soft)}
.ja-rueck-t{margin:0;font-size:var(--fs-xl);line-height:1.4;font-weight:800;color:var(--tinte)}
.ja-chips,.ja-gesten{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.ja-chip{min-height:var(--tap);padding:0 var(--sp-4);border:1px solid var(--akzent);border-radius:var(--r-l);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-lg);font-weight:700;cursor:pointer;text-align:left}
.ja-chip:hover{background:var(--akzent-weich)}
.ja-btn{min-height:var(--tap);padding:0 var(--sp-4);border:var(--bd);border-radius:var(--r-s);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-lg);font-weight:800;cursor:pointer}
.ja-btn:disabled{opacity:.5;cursor:default}
.ja-btn-stark{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
.ja-ic{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:var(--tap);height:var(--tap);border:none;border-radius:50%;background:transparent;color:var(--tx-muted);font-size:var(--fs-xl);cursor:pointer}
.ja-ic:hover{background:var(--flaeche-tief)}
.ja-ic-an{color:var(--akzent-tx);background:var(--akzent-weich)}
.ja-ic-gross{border:var(--bd);background:var(--flaeche)}
.ja-mehr{align-self:flex-start;min-height:var(--tap);padding:0;border:none;background:transparent;color:var(--akzent-tx);font:inherit;font-size:var(--fs-md);font-weight:800;cursor:pointer}
.ja-eingabe{display:flex;align-items:center;gap:var(--sp-2);min-width:0}
.ja-gross .ja-eingabe{position:sticky;bottom:0;background:var(--flaeche);padding:var(--sp-2) 0}
.ja-inp{flex:1 1 0;min-width:0;min-height:var(--tap)}
.ja-fuss{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.ja-ergebnis{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tinte)}
.ja-liste{display:flex;flex-direction:column;gap:var(--sp-1)}
.ja-zeile{display:flex;align-items:center;gap:var(--sp-2);border-bottom:var(--bd-soft);min-width:0}
.ja-zeile-t{flex:1 1 0;min-width:0;min-height:var(--tap);display:flex;flex-direction:column;justify-content:center;gap:2px;padding:var(--sp-2) 0;border:none;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-lg);line-height:1.4;font-weight:700;text-align:left;cursor:pointer;overflow-wrap:break-word}
.ja-zeile-s{font-size:var(--fs-sm);font-weight:400;color:var(--tx-muted);line-height:1.5}
.ja-stumm{margin:0;padding:var(--sp-4);border-radius:var(--r-s);background:var(--flaeche-tief);color:var(--tx-muted);font-size:var(--fs-lg);line-height:1.5}
.ja-zustimmung{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-4);border-radius:var(--r-s);background:var(--st-info-fl);border-left:3px solid var(--st-info)}
.ja-zustimmung p{margin:0;font-size:var(--fs-lg);line-height:1.5;color:var(--tinte);max-width:70ch}
@media(max-width:430px){
 /* Au telephone le corps monte d un cran, les cartes prennent la largeur,
    et les gestes se posent au pouce, pleine largeur. */
 .ja-kopf{font-size:var(--fs-xl)}
 .ja-titel{font-size:var(--fs-2xl)}
 .ja-name,.ja-satz,.ja-nam,.ja-frage-t{font-size:var(--fs-xl)}
 .ja-karte-z,.ja-hinweis{font-size:var(--fs-lg)}
 .ja-karten{grid-template-columns:minmax(0,1fr)}
 .ja-antwort{padding:var(--sp-3)}
 .ja-gesten>.ja-btn{flex:1 1 100%}
 .ja-frage{max-width:100%}
}
.ja-start{display:flex;flex-direction:column;gap:var(--sp-2)}
.ja-beispiele{padding-bottom:var(--sp-1)}
/* L6 : la bande de la Mappe hors ligne et sa ligne de Schicht (classes posees par le composant, definies ici). */
.sm-unterwegs{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.uw-schicht{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
/* ---- fin S10 JOSAN-ASSISTENT ---- */

/* == REDESIGN-311 · DATENCENTER (reprise de la fenetre 3, 01.10.2026) ==
   Mesure avant (docs/AUTOPILOT/REDESIGN-311/datencenter/MESURES.md) : au
   telephone le premier document a 1 159 px du haut de l ecran (quatre
   tuiles empilees, une aide de cinq lignes, trois barres) ; au bureau le
   choix du Stand tronque (« In Bearbei ») et onze pastilles de categorie
   fendues en deux. Ici : l aide derriere une info, les quatre etats sur une
   rangee au bureau et en deux par deux au pouce, la barre de tri sur une
   ligne, le Stand lisible, la pastille d un seul tenant. Aucune classe
   renommee, aucune ancre touchee. */
.dz-erkl{margin:0}
.dz-erkl>summary{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--tap);padding:0 var(--sp-2);
  margin-left:calc(-1 * var(--sp-2));border-radius:var(--r-s);cursor:pointer;list-style:none;
  font-size:var(--fs-sm);font-weight:var(--fw-stark);color:var(--tx-muted)}
.dz-erkl>summary::-webkit-details-marker{display:none}
.dz-erkl>summary:hover,.dz-erkl[open]>summary{color:var(--tx-body)}
.dz-erkl>summary:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.dz-erkl>.hint{margin:var(--sp-1) 0 0}
.kpis.dz-kpis{grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-3);margin-top:var(--sp-2)}
.dz-kpis .kpi{padding:var(--sp-3) var(--sp-3) var(--sp-3) calc(var(--sp-3) + 4px)}
.dz-kpis .kl{margin-top:var(--sp-1)}
.dz-leiste>label.fns{display:inline-flex;align-items:center;gap:var(--sp-2);margin:0;white-space:nowrap}
.dz-leiste>label.fns>select.inp{width:auto;min-width:14ch}
/* le cadre du tableau ne defile plus en hauteur DANS la page (sixieme
   faute) : mesure avant, 558 px de cadre pour 1 599 px de tableau a 1440. */
.dz-tabelle>.table-scroll{max-height:none}
.dz-tabelle .tbl td>.wchip{display:inline-flex;align-items:center;gap:4px;max-width:100%}
.dz-tabelle .tbl select.inp.sm{width:auto;min-width:17ch}
@media(max-width:620px){
  /* le nom du fichier sous son etiquette, sur toute la largeur de la carte :
     a cote d elle il ne recevait que 175 px pour un mot de 220 (debordement
     de 22 px mesure avant), et le couper au milieu serait la troisieme faute. */
  .dz-tabelle .tbl-karten .tbl td.b,.dz-tabelle .tbl-karten .tbl td:first-child{flex-direction:column;align-items:flex-start;gap:2px}
  .dz-tabelle .tbl-karten .tbl td.b:before,.dz-tabelle .tbl-karten .tbl td:first-child:before{flex:none;max-width:none}
  /* de meme la pastille de categorie : a 320 px, « LEISTUNGSNACHWEISE »
     depassait de 9 px les 141 px laisses par l etiquette (sonde a 320). */
  .kpis.dz-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2)}
  .dz-kpis .kpi{padding:var(--sp-2) var(--sp-2) var(--sp-2) calc(var(--sp-2) + 6px)}
  .dz-kpis .kv{font-size:var(--fs-xl)}
  /* balaye au pixel de 280 a 375 : sous 313 px de cadre (un telephone de
     320), le libelle insecable et le plancher de 14ch debordaient de 15 px. */
  .dz-leiste>label.fns{flex:1 1 100%;justify-content:space-between;flex-wrap:wrap;white-space:normal}
  .dz-leiste>label.fns>select.inp{flex:1 1 12ch;min-width:0;min-height:var(--tap)}
  .dz-tabelle .tbl select.inp.sm{width:100%;min-width:0;min-height:var(--tap)}
}
/* 311 . LES DEUX DATES DE LA PORTE DU NACHWEIS-PAKET. Mesure du 01.10 au
   balayage au pixel : le calque de la date deborde de 14 et 18 px a toutes
   les largeurs de 761 a 1400, et de 5 px de 280 a 375. Un debordement
   CONSTANT : ce n est pas la mise en page qui serre, c est la rangee qui ne
   laisse pas la place.
   LE CHIFFRE, ET D OU IL VIENT. Le calque affiche  Datum waehlen  quand le
   champ est vide, et non une date : mesure dans la porte, 89 px de texte
   pour 75 et 71 px rendus. L invitation la plus large des six langues est le
   FRANCAIS,  Choisir une date , mesure a 101,6 px la ou l allemand fait
   88,8 px, soit un rapport de 1,144 ; dans la porte, le francais demande
   donc 102 px. Plus les 52 px de retraits du calque (12 a gauche, 40 a
   droite pour l icone), cela fait 154 px, et 160 est le cran de huit
   au-dessus. */
[data-anker="datencenter.nachweis-paket-tor"] .datum-feld{min-width:160px}
/* ---- fin REDESIGN-311 · DATENCENTER ---- */

/* == REDESIGN-311 · KUNDEN (reprise de la fenetre 3, 01.10.2026) ==
   Mesure avant : au telephone la liste commence a 560 px du haut de
   l ecran, sous deux aides permanentes (138 px) et un second titre
   « Kunden » qui repetait celui de la section. Au bureau, chaque client
   etait une barre de 1 076 px, son statut colle au bord droit. Ici : un
   seul titre (le second reste au lecteur d ecran), l aide derriere une
   info, la liste en grille de fiches au bureau, en une colonne au pouce. */
.kst-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.kst-kopf{padding-right:0}
.kst-erkl{margin:0}
.kst-erkl>summary{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--tap);padding:0 var(--sp-2);
  margin-left:calc(-1 * var(--sp-2));border-radius:var(--r-s);cursor:pointer;list-style:none;
  font-size:var(--fs-sm);font-weight:var(--fw-stark);color:var(--tx-muted)}
.kst-erkl>summary::-webkit-details-marker{display:none}
.kst-erkl>summary:hover,.kst-erkl[open]>summary{color:var(--tx-body)}
.kst-erkl>summary:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.kst-erkl>.kst-hinweis{margin-top:var(--sp-1)}
.kst-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:var(--sp-2)}
.kst-liste>.kst-leer{grid-column:1 / -1}
.kst-zeile{flex-direction:column;align-items:flex-start;justify-content:center;gap:var(--sp-1);
  padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);text-align:left}
.kst-zeile>.wchip{max-width:100%}
/* le bandeau du manque lit sa surface dans le jeton de statut : ecrite en
   dur, elle restait creme en sombre (vu sur kunden_1440_dunkel, avant). */
.kst-warn{background:var(--st-warn-fl);border-radius:var(--r-s)}
@media(max-width:620px){
  .kst-liste{grid-template-columns:minmax(0,1fr)}
}
/* ---- fin REDESIGN-311 · KUNDEN ---- */

/* == REDESIGN-311 · PFLICHTEN-DECKUNG (reprise de la fenetre 3, 01.10.2026) ==
   Mesure avant : la liste vivait dans un cadre a hauteur bornee qui
   defilait dans la page (la cinquieme obligation coupee a mi-carte), et le
   geste « Nachweis hinzufuegen » flottait au milieu de sa carte. Ici : la
   liste a sa hauteur (classe ganz, dans le composant), le geste a droite de
   son obligation au bureau et sous elle, pleine largeur, au pouce ; les
   lignes d echeance et d autorite en petit, droites, sans italique. */
.pfl-deckung .kf-item{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-3);row-gap:2px;align-items:start}
.pfl-deckung .kf-item>*{grid-column:1}
.pfl-deckung .kf-item>.kf-lt-akt{grid-column:2;grid-row:1 / span 6;align-self:center;margin:0;justify-content:flex-end}
.pfl-deckung .kf-item-g{font-style:normal;font-size:var(--fs-sm);color:var(--tx-muted)}
.pfl-deckung .kf-item-g+.kf-item-g{font-size:var(--fs-xs)}
@media(max-width:620px){
  .pfl-deckung .kf-item{grid-template-columns:minmax(0,1fr)}
  .pfl-deckung .kf-item>.kf-lt-akt{grid-column:1;grid-row:auto;margin-top:var(--sp-2)}
  .pfl-deckung .kf-item>.kf-lt-akt>.btn-ghost{flex:1 1 100%;justify-content:center;min-height:var(--tap)}
}
/* ---- fin REDESIGN-311 · PFLICHTEN-DECKUNG ---- */

/* == REDESIGN-311 · STAMMDATEN-KOMBINATIONEN (reprise de la fenetre 3, 01.10.2026) ==
   L ecran vit dans src/legacy/App.jsx, que cette reprise ne touche pas : le
   redessin passe par la feuille seule, borne par l ancre du tableau.
   Mesure avant : au telephone cinq cibles sous 44 px (champs de 33 px,
   choix de 35, case a cocher de 24) ; le tableau defile de cote dans son
   cadre, voulu depuis le 30.09, mais la ligne perdait alors son code. Ici :
   des cibles au pouce, et la colonne du code qui reste visible quand le
   tableau defile. La case a cocher passe de 24 a 28 px et pas plus : une
   case de 44 px est une faute de dessin, la cible de 44 demande une
   etiquette autour d elle.
   01.10, fenetre 3 : cette etiquette EXISTE depuis le socle, l hote l a posee
   apres la mesure ci-dessus : une balise label portant aria-label Aktiv,
   dans la cellule. Il ne manquait donc pas une ligne d hote mais une regle, et la
   voici : la CASE garde ses 22 px, c est l ETIQUETTE qui porte la cible du
   pouce. Les deux ne sont pas la meme boite, et c est tout l interet. */
[data-anker="stammdaten.kombinationen"] td{vertical-align:middle}
[data-anker="stammdaten.kombinationen"] .tbl td.c input[type=checkbox]{width:22px;height:22px}
[data-anker="stammdaten.kombinationen"] .tbl td.c>label{display:inline-flex;align-items:center;justify-content:center;
  min-width:var(--tap);min-height:var(--tap);cursor:pointer}
@media(max-width:760px){
  [data-anker="stammdaten.kombinationen"] .inp.cell{min-height:var(--tap)}
  [data-anker="stammdaten.kombinationen"] td.c{min-width:var(--tap)}
  [data-anker="stammdaten.kombinationen"] .tbl td.c input[type=checkbox]{width:28px;height:28px;margin:0}
  [data-anker="stammdaten.kombinationen"] .edp-del{min-width:var(--tap);min-height:var(--tap)}
  [data-anker="stammdaten.kombinationen"] th:first-child,[data-anker="stammdaten.kombinationen"] td:first-child{position:sticky;left:0;z-index:1;background:var(--flaeche)}
}
/* ---- fin REDESIGN-311 · STAMMDATEN-KOMBINATIONEN ---- */

`;
