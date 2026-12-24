// ============================================================
//  03.11.2026 · MA-PREMIUM — DIE MITARBEITER-APP AM TELEFON, WARM UND RUHIG.
//
//  Inhaber (französisch) : « que l application soit addictive, très belle,
//  agréable, qu on ait envie d y rester … au niveau des collaborateurs qui
//  vont au chantier ». Gemessen : Fotos 390×844 und 430×932, hell und dunkel,
//  jeder Reiter des Mitarbeiters (`?dev=ma&mid=arvid-brachfeld`).
//
//  ABGRENZUNG (Koordination 03.11.) : die Startseite « Heute », der Plan
//  « Deine Woche », die Erinnerungen und die Schichtkarten gehören einem
//  anderen Fenster (maWoche.js, ma-start.js). Diese Datei fasst sie NICHT an :
//  jede Regel hängt an S = .macontent mit einem Reiter, der weder « heute »
//  noch « plan » ist (Attribut data-ma-tab, zeilenneutral in App.jsx gesetzt),
//  oder an der Reiterleiste selbst.
//
//  Was hier geschieht, und nur das : Form, Abstand, Tippfläche (mindestens
//  44 px), Lesbarkeit, Dunkelmodus aus Jetons. Kein Recht, kein Reiter, kein
//  Knopf verschwindet ; nichts wird ausgeblendet.
//  Nur Jetons (var(--…), color-mix) — keine festen Farben, keine Verläufe.
// ============================================================

const S = ".macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan])";
const D = "[data-theme=dark] " + S;

export const MA_PREMIUM_CSS = `
/* ① DIE REITERLEISTE — ruhig, deutlich, der aktive Reiter trägt eine Pille. */
.maapp>.tabbar{background:color-mix(in srgb,var(--flaeche-hoch) 94%,transparent);border-top:1px solid var(--linie-weich);box-shadow:0 -10px 30px color-mix(in srgb,var(--tinte) 7%,transparent);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
.maapp>.tabbar button{min-height:60px;padding:7px 0 7px;gap:3px;color:var(--tx-muted);font-weight:700;letter-spacing:.01em;transition:color .18s ease}
.maapp>.tabbar button svg{box-sizing:content-box;width:20px;height:20px;padding:4px 14px;border-radius:999px;transition:background-color .2s ease,color .2s ease}
.maapp>.tabbar button.on{color:var(--akzent-tx);font-weight:800}
.maapp>.tabbar button.on svg{background:var(--akzent-weich);color:var(--akzent-tx);filter:none}
.maapp>.tabbar button.on:after{content:none}
.maapp>.tabbar button:focus-visible{outline:2px solid var(--akzent);outline-offset:-3px;border-radius:14px}
.maapp>.tabbar .tab-badge{top:3px;right:calc(50% - 26px);min-width:18px;height:18px;border-radius:9px;background:var(--st-gefahr);color:var(--flaeche-hoch);border:2px solid var(--flaeche-hoch);font-size:var(--fs-3xs)}
[data-theme=dark] .maapp>.tabbar{background:color-mix(in srgb,var(--flaeche) 94%,transparent);border-top-color:var(--linie);box-shadow:0 -10px 30px color-mix(in srgb,var(--grund) 60%,transparent)}
[data-theme=dark] .maapp>.tabbar button{color:var(--tx-muted)}
[data-theme=dark] .maapp>.tabbar button.on{color:var(--akzent-tx)}
[data-theme=dark] .maapp>.tabbar .tab-badge{border-color:var(--flaeche)}

/* ② DIE FLÄCHE — Abschnitte als ruhige Karten, gleiche Sprache auf jedem Reiter. */
${S}{padding-left:max(14px,env(safe-area-inset-left));padding-right:max(14px,env(safe-area-inset-right));padding-bottom:calc(120px + env(safe-area-inset-bottom))}
${S} .sec{background:var(--flaeche-hoch);border:1px solid var(--linie-weich);border-radius:22px;box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 10px 28px color-mix(in srgb,var(--tinte) 6%,transparent);overflow:hidden;margin-bottom:16px}
${S} .sec-h{padding:14px 16px 10px;gap:10px;border-bottom:1px solid var(--linie-weich)}
${S} .sec-n{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:34px;height:34px;border-radius:12px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-md)}
${S} .sec-t{color:var(--tx-muted);letter-spacing:.08em}
${S} .sec-sub{color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.55}
${S} .hint{border-radius:12px;line-height:1.5}
${S} .drow .mono,${S} .drow .b{font-variant-numeric:tabular-nums}
${S} .drow{min-height:44px}
${D} .sec{background:var(--flaeche);border-color:var(--linie);box-shadow:0 1px 2px color-mix(in srgb,var(--grund) 50%,transparent)}
${D} .sec-h{border-bottom-color:var(--linie)}

/* ③ DIE UMSCHALTER (.seg2) und die Material-Zahlen (.ma-mat-stats) ordnet
   maWoche.js (anderes Fenster, Koordination 03.11.) : hier keine Regel dafür. */

/* ④ ZEITERFASSUNG (Stunden) — die Zahl steht ruhig, mit Ziffern gleicher Breite. */
${S} .geld-hero{border-radius:24px;padding:24px 20px 22px}
${S} .geld-hero .gh-v{font-size:var(--fs-4xl);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
${S} .geld-hero .gh-m{line-height:1.5}
${D} .geld-hero{background:var(--flaeche-hoch);border:1px solid var(--linie);box-shadow:none}
${D} .geld-hero .gh-l,${D} .geld-hero .gh-m{color:var(--tx-muted)}
${D} .geld-hero .gh-v{color:var(--akzent-tx)}

/* ⑤ ANTRÄGE — neun Kacheln aus einem Guss : dieselbe warme Fläche für die
   Formulare wie für die eigenen Bereiche (Kraftstoff, LN, Tausch …), große
   Tippfläche ; die letzte Kachel einer ungeraden Reihe nimmt die ganze Breite. */
${S} .antr-btns{gap:12px}
${S} .antr-btns>button{justify-content:center}
${S} .antr-btns+.empty{margin-top:var(--sp-4)}
${S} .antr-btns button{min-height:104px;padding:16px 10px;gap:8px;border-radius:20px;background:color-mix(in srgb,var(--akzent-weich) 55%,var(--flaeche-hoch));border:1px solid color-mix(in srgb,var(--akzent) 30%,var(--linie-weich));box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent);transition:background-color .15s ease,border-color .15s ease,box-shadow .15s ease}
${S} .antr-btns button span{font-size:var(--fs-sm);font-weight:800;color:var(--tinte);line-height:1.25}
${S} .antr-btns button small{font-size:var(--fs-xxs);font-weight:700;color:var(--akzent-tx)}
${S} .antr-btns button:active{background:var(--akzent-weich);border-color:var(--akzent)}
${S} .antr-btns button:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
${S} .antr-btns.four button:last-child:nth-child(odd){grid-column:1/-1;min-height:84px}
${S} .antr-list{border-radius:20px;border:1px solid var(--linie-weich);background:var(--flaeche-hoch);margin-top:16px}
${S} .antr-item{min-height:56px;border-bottom-color:var(--linie-weich)}
${S} .antr-item:last-child{border-bottom:0}
${S} .antrag-ic.sm{border-radius:10px}
${D} .antr-btns button{background:var(--akzent-weich);border-color:color-mix(in srgb,var(--akzent) 28%,var(--linie))}
${D} .antr-btns button span{color:var(--tinte)}
${D} .antr-list{background:var(--flaeche);border-color:var(--linie)}
${D} .antr-item{border-bottom-color:var(--linie)}
/* Q10 (13.12) · MONITEUR DU BUREAU (2560 x 1080, Wortlaut 489) : « Anträge » etait une colonne de 1180 px
   centree, deux grands vides de part et d autre. Des 1800 px : toute la largeur, les neuf tuiles en 3 x 3 a
   gauche, la liste des demandes a droite. Sous 1800 px : rien ne change. */
@media (min-width:1800px){
.maapp .macontent:has(>[data-anker="ma-antr"]){max-width:none}
${S} [data-anker="ma-antr"]:has(>.antr-list){display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);column-gap:var(--sp-6);align-items:start}
${S} [data-anker="ma-antr"]>.antr-btns.four{grid-template-columns:repeat(3,minmax(0,1fr))}
${S} [data-anker="ma-antr"]>.antr-btns.four button:last-child:nth-child(odd){grid-column:auto;min-height:104px}
${S} [data-anker="ma-antr"]>.antr-list{margin-top:0}
}

/* ⑥ CHAT — Abteilungen als klare Zeilen mit Symbolfeld und Pfeil,
   Baustellen-Chats als Karten, Blasen weicher, Eingabe groß. */
${S} .chat-abt{border-radius:22px}
/* 07.11.2026 · T2-a : « Einreichen » (v13-4) en tête de l'écran Team, le fil en plein écran (v13-5). */
${S} .chat-einreichen{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
${S} .chat-team-kopf{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
${S} .chat-team-titel{font-size:var(--fs-lg);margin-right:auto}
${S} .chat-team-kopf>.btn-prim,${S} .chat-team-kopf>.btn-ghost{min-height:44px;border-radius:999px}
${S} .chat-anh-menu{display:inline-flex;gap:4px;flex-wrap:wrap}
/* MA v22 · mtTFoto — « 📷 Foto oder Dokument » de la carte Übergabe : le vrai input est transparent sur tout le bouton
   (clavier + sélecteur natif), cible 44 px, état « bereit » en vert, aperçu et retrait. Jetons seulement. */
.ma-mat-foto{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ma-mat-foto-btn{position:relative;display:inline-flex;align-items:center;gap:10px;flex:1 1 220px;min-width:0;max-width:100%;min-height:44px;padding:8px 12px;border:1px dashed var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte);cursor:pointer;box-sizing:border-box}
.ma-mat-foto-btn.ok{border-style:solid;border-color:var(--st-ok);background:var(--st-ok-fl)}
.ma-mat-foto-btn:focus-within{outline:2px solid var(--akzent);outline-offset:2px}
.ma-mat-foto-input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:var(--fs-md)}
.ma-mat-foto-ic{flex:0 0 auto;font-size:var(--fs-xl)}
.ma-mat-foto-btn.ok .ma-mat-foto-ic{color:var(--st-ok)}
.ma-mat-foto-tx{display:flex;flex-direction:column;min-width:0}
/* MJ-F1 (C.rel-dt q3f3) : la grille 1fr = minmax(auto,1fr) et la carte garde min-width:auto — un nom long élargissait la piste (387 à 320). */
.ma-mat-grid>*{min-width:0}
.ma-mat-foto-tx b{font-size:var(--fs-md);overflow-wrap:break-word}
.ma-mat-foto-tx small{font-size:var(--fs-xs);color:var(--tx-muted)}
.ma-mat-foto-vorschau{width:44px;height:44px;object-fit:cover;border-radius:8px;border:1px solid var(--linie)}
.ma-mat-foto-weg{min-width:44px;min-height:44px;border-radius:999px}
/* ⑪ MA v22 · t-1 — les puces de la carte « Noch bei mir » (zurück bis / Abholung angefragt).
   Classe + jetons, variante sombre comprise (clair 6.4 / 6.0, sombre > 7 sur le fond de carte). */
.ma-mat-meta .ma-mat-puce{background:transparent}
.ma-mat-meta .ma-mat-puce.frist{color:var(--st-warn)}
.ma-mat-meta .ma-mat-puce.abh{color:var(--st-info)}

/* 07.11.2026 · T2-a étape 3 : bouton flottant « Neue Nachricht » (vert, 56 px, en bas à droite, au-dessus de la barre),
   icônes de couleur par destinataire, et la mise en forme v31 des formulaires (cartes, focus vert, montant en grand,
   envoi fixe en bas) — jetons seulement. */
${S} .chat-fab{position:fixed;right:16px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:45;width:56px;height:56px;border-radius:50%;border:0;background:var(--st-ok);color:var(--flaeche);font-size:var(--fs-xl);box-shadow:0 6px 18px color-mix(in srgb,var(--tinte) 22%,transparent)}
${S} .chat-fab:active{transform:scale(.96)}
/* MJ-R1/R2 (C.rel-dt oj0b) : z 45 — sous .modal-bg (z 50, styles.js:878), au-dessus du J (z 35) ; au téléphone (≤ 620 px, où le J .maapp est à droite 12 px, bas = barre + 12 px, 48 px — styles.js:21064) le FAB se pose JUSTE AU-DESSUS du J, sur le même axe, 12 px d'écart. */
@media (max-width:620px){${S} .chat-fab{right:calc(var(--sp-3) - 4px);bottom:calc(var(--mobbar-raum) + var(--sp-3) + 48px + var(--sp-3) + env(safe-area-inset-bottom))}}
${S} .chat-neu{margin-top:8px}
${S} .cak-ic.ton-disposition{background:color-mix(in srgb,var(--st-info) 16%,transparent)}
${S} .cak-ic.ton-verwaltung{background:color-mix(in srgb,var(--akzent) 16%,transparent)}
${S} .cak-ic.ton-lohn{background:color-mix(in srgb,var(--st-warn) 18%,transparent)}
${S} .cak-ic.ton-ln{background:color-mix(in srgb,var(--st-ok) 16%,transparent)}
${S} .cak-ic.ton-kraftstoff{background:color-mix(in srgb,var(--st-gefahr) 14%,transparent)}
${S} .cak-ic.ton-material{background:color-mix(in srgb,var(--gold) 18%,transparent)}
.maapp .modal .lbl{display:block;margin-top:10px;padding:8px 12px 0;background:var(--flaeche-hoch);border:1px solid var(--linie-weich);border-bottom:0;border-radius:14px 14px 0 0;font-size:var(--fs-xs);color:var(--tx-muted)}
.maapp .modal .lbl:has(+.inp,+textarea,+select){margin-bottom:0}
.maapp .modal .lbl+.inp,.maapp .modal .lbl+textarea,.maapp .modal .lbl+select{margin-top:0;border-top:0;border-radius:0 0 14px 14px;background:var(--flaeche-hoch);border-color:var(--linie-weich)}
.maapp .modal .inp:focus,.maapp .modal textarea:focus,.maapp .modal select:focus{outline:2px solid var(--st-ok);outline-offset:1px}
.maapp .modal input[type=number].inp{font-size:var(--fs-3xl);font-weight:800}
.maapp .modal .m-actions{position:sticky;bottom:0;background:var(--flaeche);padding-top:10px}
/* v31 responsive (contrôle 8 tailles, 07.11) : les cartes neuves suivent la colonne des champs (styles.js:1304 / 5553) ; un libellé sans champ collé dessous (Art, Dokument, AU) n'est pas une carte ouverte. */
.maapp .modal>:is(.antrag-ziel,.antrag-art,.antrag-tage,.antrag-betrag){margin-left:22px;margin-right:22px}
@media(max-width:560px){.maapp .modal>:is(.antrag-ziel,.antrag-art,.antrag-tage,.antrag-betrag){margin-left:12px;margin-right:12px}}
.maapp .modal .lbl:not(:has(+.inp,+textarea,+select)),.maapp .modal .lbl:has(+.jw+.antrag-art){background:none;border:0;padding:0 2px;border-radius:0}
.maapp .modal .antrag-an{display:block;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted)}
.maapp .modal .antrag-ziel{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;margin-bottom:2px;padding:10px 12px;border-radius:14px;background:var(--flaeche-hoch);border:1px solid var(--linie-weich);font-size:var(--fs-xs);color:var(--tx-muted)}
.maapp .modal .antrag-ziel b{color:var(--tinte)}
.maapp .modal .jw:has(+.antrag-art){display:none}
.maapp .modal .antrag-art{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:8px;margin-top:6px}
.maapp .modal .antrag-art-b{min-height:48px;padding:10px;border-radius:14px;border:1px solid var(--linie-weich);background:var(--flaeche-hoch);color:var(--tinte);font-weight:700;text-align:center}
.maapp .modal .antrag-art-b.an{border:2px solid var(--st-ok);background:color-mix(in srgb,var(--st-ok) 12%,transparent)}
.maapp .modal .antrag-spanne>div{display:flex;flex-direction:column}
.maapp .modal .antrag-wt{padding:2px 12px 6px;font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted)}.maapp .modal .datum-feld:not(.leer)+.antrag-wt{display:none}
.maapp .modal .antrag-tage{margin-top:6px;font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
.maapp .modal .antrag-datei{flex-wrap:wrap;min-height:64px;border-style:dashed}
.maapp .modal .antrag-datei-sub{flex-basis:100%;text-align:center;font-size:var(--fs-xs);color:var(--tx-muted)}
.maapp .modal .antrag-betrag{position:relative}
.maapp .modal .antrag-betrag .inp{padding-right:44px}
.maapp .modal .antrag-eur{position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:var(--fs-xl);font-weight:800;color:var(--tx-muted)}
${S} .chat-einreichen-gruppe{margin-top:8px}
${S} .chat-vollbild{position:fixed;inset:0;z-index:60;margin:0;border-radius:0;background:var(--flaeche);overflow:auto;padding:max(8px,env(safe-area-inset-top)) 12px max(8px,env(safe-area-inset-bottom))}
${S} .chat-abt-karte{min-height:60px;padding:10px 14px;gap:12px;border-radius:16px;background:var(--flaeche-hoch);border:1px solid var(--linie-weich);transition:border-color .15s ease,background-color .15s ease}
${S} .chat-abt-karte:after{content:"›";margin-left:auto;padding-left:8px;color:var(--tx-muted);font-size:var(--fs-xl);line-height:1}
${S} .chat-abt-karte:active{background:var(--akzent-weich);border-color:var(--akzent)}
${S} .cak-ic{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:40px;height:40px;border-radius:12px;background:var(--akzent-weich);font-size:var(--fs-xl)}
${S} .chat-schicht-karte{border-radius:20px;padding:14px 16px;background:var(--flaeche-hoch);border:1px solid var(--linie-weich);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 8px 22px color-mix(in srgb,var(--tinte) 5%,transparent)}
${S} .chat-schicht-karte:active{border-color:var(--akzent)}
${S} .csk-bst{font-size:var(--fs-md)}
${S} .bub{border-radius:18px 18px 18px 6px;padding:10px 14px;line-height:1.45}
${S} .bub.me{border-radius:18px 18px 6px 18px}
${S} .chat-input .inp,${S} textarea.inp{font-size:var(--fs-lg);border-radius:16px;min-height:48px}
${S} .sendbtn{min-height:48px;border-radius:14px}
${S} .ma-an-item{border-radius:18px;padding:14px 16px;background:var(--flaeche-hoch);border-color:var(--linie-weich);border-left-color:var(--akzent)}
${D} .chat-abt-karte,${D} .chat-schicht-karte{background:var(--flaeche);border-color:var(--linie);color:var(--tx-body);box-shadow:none}
${D} .cak-ic{background:var(--flaeche-hoch)}
${D} .ma-an-item{background:var(--flaeche);border-color:var(--linie);border-left-color:var(--akzent)}

/* ⑦ MATERIAL — der leere Zustand aus Jetons, auch im Dunkeln. */
${S} .ma-mat-hero{border-radius:24px}
${S} .ma-mat-scan{min-height:56px;border-radius:16px}
${S} .ma-mat-stats strong{font-variant-numeric:tabular-nums}
${S} .ma-mat-empty{border-radius:18px;background:var(--st-ok-fl);border:1px solid color-mix(in srgb,var(--st-ok) 24%,transparent);color:var(--st-ok)}
${S} .ma-mat-empty>span{background:var(--st-ok);color:var(--flaeche-hoch)}
${S} .ma-mat-empty b{color:var(--st-ok)}
${S} .ma-mat-empty small{color:var(--tx-muted)}

/* ⑧ PROFIL UND FORMULARE — große Felder (16 px, kein Zoom am iPhone),
   ruhige Zeilen, das Foto mit weichem Ring. */
${S} .prof-photo .av{border-radius:24px;box-shadow:0 0 0 3px var(--flaeche-hoch),0 0 0 5px color-mix(in srgb,var(--akzent) 45%,transparent)}
${S} .prof-row{min-height:48px;border-bottom:1px solid var(--linie-weich)}
${S} .inp{min-height:48px;border-radius:14px}
${S} .btn-prim{min-height:50px;border-radius:16px}
${S} .btn-ghost{min-height:46px;border-radius:14px}
${S} .linkbtn{min-height:44px}
${S} .lbl{line-height:1.4}
${D} .prof-photo .av{box-shadow:0 0 0 3px var(--flaeche),0 0 0 5px color-mix(in srgb,var(--akzent) 45%,transparent)}
${D} .prof-row{border-bottom-color:var(--linie)}

/* ⑨ LEERE ZUSTÄNDE — kein gestrichelter Kasten mehr, sondern eine ruhige
   Fläche mit einem kurzen goldenen Strich (die Sprache der Reiter). */
${S} .empty{background:var(--flaeche-tief);border:1px dashed var(--linie);border-radius:18px;padding:26px 20px;color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.55}
${S} .empty:before{content:"";display:block;width:28px;height:3px;margin:0 auto 12px;border-radius:2px;background:var(--akzent)}
${D} .empty{background:var(--flaeche-tief);border-color:var(--linie)}

/* ⑩ SANFTE BESTÄTIGUNG — eine gelungene Meldung trägt einen grünen Rand,
   Warnung und Fehler behalten ihre Farbe. Nur am Telefon des Mitarbeiters. */
.app-bg:has(.maapp>.tabbar)>.toasts .toast:not(.warn):not(.err){border-left:4px solid var(--st-ok)}

`;
