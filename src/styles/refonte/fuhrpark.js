// REFONTE 2026-11 — Ressort Fuhrpark (planches 40-50, canvas v32).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// PORTÉE : `.rf-fuhrpark` posée (className ajoutée, rien d'autre) sur la racine de chacun des onze écrans
// de FuhrparkBereich.jsx — la `.jt-tor` du dispatch (display:contents : simple ancêtre) pour fzzuord,
// fzprotokoll, fzfuehrerschein, fzadac ; la racine de l'écran pour fzliste, fzwartung, fzfahrten
// (`.kf-lt`), fzereignis, fzversicherung, fzkosten et le Postfach (la `.sec` elle-même). Une classe par
// écran l'accompagne (.rf-fuhrpark-liste, -zuord, -protokoll, -postfach, -fuehrerschein, -adac, -wartung,
// -ereignis, -fahrten, -versicherung, -kosten). Les cinq formulaires de saisie (`.kf-item.blau`)
// portent `.rf-fuhrpark-form` : ils restent une boîte, les autres `.kf-item` deviennent des lignes.
//
// LE LANGAGE DE LA PLANCHE : carte blanche rayon 20 au filet #E6E1D6 ; en-tête de carte (.sech) 14/18,
// titre 16 px/650 ; lignes (.drow/.ev) séparées d'un filet #EEEAE1, la ligne ouverte sur #FFFBF0 ;
// tableau à tête papier #FAF8F3, capitales 11 px .07em ; pastille 24 px en pilule ; bouton .ghost
// 36 px rayon 10 au filet #D9D3C6, .mini 28 px rayon 8, .prim or #C9A44C texte #1B2537 ; tuile .kpi
// rayon 16 (celle qui ressort : #FFFBF0 / #E9D9AE) ; onglets .seg sur papier ; champ .in 36 px rayon 9 ;
// note de règle en pointillé #D9D3C6.
// Couleurs : jetons de la maison quand ils valent la valeur exacte, sinon jetons locaux --rf-fp-*
// (bornés à .rf-fuhrpark, repris sous [data-theme=dark]). Tailles de texte : px exacts des planches ; au
// téléphone, le montant des tuiles garde son jeton (les 26 px de la planche 82 déborderaient un montant en euros).
// Hauteurs réduites (28/36 px) seulement au-dessus de 640 px : au téléphone, les cibles gardent 44 px.
// AUDIT M12 05.12 (F1/F2, décision M3 08:47Z) : la règle des cibles ≥ 44 px vaut à 390 ET à 1280 — boutons et champs
// font 44 px partout ; une pastille cliquable (.kf-chip[data-hinweis]) garde sa pilule de 24 px et répond au doigt sur
// 44 px (zone tactile ::after, 10 px au-dessus et au-dessous).
const R = ".rf-fuhrpark";

// Chaque sélecteur, préfixé par la coque et la portée, en clair ET sous [data-theme=dark] (les couches
// sombres de styles.js portent [data-theme=dark] : la variante préfixée les dépasse). Un sélecteur qui
// commence par `.sec` vise aussi la `.sec` qui EST la racine (Ereignisse, Versicherung, Kosten, Postfach).
const k = (liste) =>
  liste.split(",").map((s) => s.trim()).filter(Boolean).flatMap((s) => {
    const v = [`.shell ${R} ${s}`];
    if (/^\.sec(?![\w-])/.test(s)) v.push(`.shell ${s.replace(/^\.sec/, ".sec" + R)}`);
    return v.flatMap((x) => [x, `[data-theme=dark] ${x}`]);
  }).join(",");

export const REFONTE_FUHRPARK_CSS = `
/* == jetons locaux (valeurs exactes de la planche ; reprise sombre) == */
${R}{--rf-fp-filet:#D9D3C6;--rf-fp-feld:color-mix(in srgb,var(--rf-fp-neu) 65%,var(--rf-fp-filet));--rf-fp-papier:#FAF8F3;--rf-fp-offen:#FFFBF0;--rf-fp-offen-rand:#E9D9AE;--rf-fp-nacht:#1B2537;--rf-fp-gold-tx:#8A6A1F;--rf-fp-neu:#4B5563;--rf-fp-ombre:0 1px 2px rgba(28,32,39,.04),0 14px 36px -24px rgba(28,32,39,.22);--rf-fp-seg-ombre:0 1px 2px rgba(28,32,39,.08);--tbl-grund:var(--flaeche);--tbl-grund-zebra:var(--flaeche)}
[data-theme=dark] ${R}{--rf-fp-filet:var(--linie-stark);--rf-fp-feld:color-mix(in srgb,var(--rf-fp-neu) 55%,var(--rf-fp-filet));--rf-fp-papier:var(--flaeche-hoch);--rf-fp-offen:var(--akzent-weich);--rf-fp-offen-rand:color-mix(in srgb,var(--akzent) 38%,var(--linie));--rf-fp-nacht:#1B2537;--rf-fp-gold-tx:var(--akzent-tx);--rf-fp-neu:var(--st-neutral);--rf-fp-ombre:var(--sh-2);--rf-fp-seg-ombre:var(--sh-1)}

/* == pile des cartes (.pad : gap 16) == */
${k(".kf-lt")},.shell .kf-lt${R},[data-theme=dark] .shell .kf-lt${R}{gap:16px}

/* == carte (.card) et en-tête de carte (.sech) == */
${k(".sec")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:var(--rf-fp-ombre)}
${k(".sec>.sec-h")}{background:var(--flaeche);background-image:none;border-bottom:1px solid var(--linie-weich);border-radius:20px 20px 0 0;column-gap:10px}
${k(".sec>.sec-h:after")}{display:none}
${k(".sec-h>.sec-t")}{color:var(--tinte);text-shadow:none}
${k(".sec>.sec-b")}{padding:16px 18px}
${k(".sec-h>.kf-chip,.sec-h .sec-act>.kf-chip")}{background:var(--st-neutral-fl);color:var(--rf-fp-neu)}

/* == note de règle (pointillé) ; les notes d'alerte gardent leur couleur == */
${k(".hint:not(.rot):not(.orange):not(.gruen):not(.blau)")}{background:transparent;border:1px dashed var(--rf-fp-filet);border-radius:12px;padding:12px 14px;color:var(--tx-muted);font-size:12.5px;line-height:1.5;box-shadow:none}

/* == lignes (.drow / .ev) : les .kf-item d'une liste == */
${k(".kf-liste")}{gap:0;max-height:none;overflow:visible;padding-right:0}${k(".kf-liste:not(.ganz):not(:has(>.rf-fuhrpark-form))")}{max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}
${k(".sec>.sec-b>.kf-liste")}{margin-left:-18px;margin-right:-18px}
${k(".kf-item:not(.rf-fuhrpark-form)")}{background:transparent;box-shadow:none;border-style:solid;border-width:1px 0 0 3px;border-top-color:var(--linie-weich);border-radius:0;padding:12px 18px 12px 15px;margin:0;gap:6px}
${k(".kf-item:not(.rf-fuhrpark-form):last-child")}{border-bottom:1px solid var(--linie-weich)}
/* 23.12 · CSS-BUERO : « Verbunden » flottait seul à droite, une ligne sous « Bearbeiten » et « Löschen ». Les trois gestes sur UNE ligne ; le volet ouvert prend sa largeur entière. */
@media (min-width:621px){
 ${k(".kf-item:not(.rf-fuhrpark-form):has(>.vb-leiste)")}{display:flex;flex-flow:row wrap;align-items:flex-start}
 ${k(".kf-item:not(.rf-fuhrpark-form)>.vb-leiste,.kf-item:not(.rf-fuhrpark-form)>.vb-leiste~*,.kf-item:not(.rf-fuhrpark-form)>:has(~.vb-leiste)")}{flex:1 1 100%;min-width:0}
 ${k(".kf-item:not(.rf-fuhrpark-form):has(>.vb-leiste)>.kf-lt-akt")}{flex:0 0 auto}
 ${k(".kf-item:not(.rf-fuhrpark-form)>.vb-leiste")}{flex:1 1 0;margin:0;justify-content:flex-start}
 ${k(".kf-item:not(.rf-fuhrpark-form)>.vb-leiste:has(>:nth-child(2))")}{flex:1 1 100%;flex-direction:column;align-items:flex-start;gap:8px}
}
${k(".kf-item.orange:not(.rf-fuhrpark-form)")}{background:var(--rf-fp-offen)}
${k(".kf-item.klickbar:hover,.kf-item.klickbar:focus-visible")}{background:var(--rf-fp-papier);box-shadow:none;transform:none}
${k(".kf-item-t")}{font-weight:650;color:var(--tinte)}
${k(".kf-item-z")}{color:var(--tx-muted);font-size:12px}
${k(".kf-item-g")}{font-style:normal;color:var(--tx-muted);font-size:12px}
${k(".kf-item-g.kf-effizienz,.kf-effizienz .kf-chip")}{font-style:normal}
${k(".kf-item+.kf-lt-akt")}{padding:10px 18px 12px 18px;margin:0;border-bottom:1px solid var(--linie-weich)}
${k(".drow")}{border-top:1px solid var(--linie-weich);padding:12px 18px;color:var(--tinte)}

/* == formulaire de saisie : la carte « bearbeiten » (filet chaud, tête FFFBF0) == */
${k(".kf-item.rf-fuhrpark-form")}{background:var(--flaeche);border:1px solid var(--rf-fp-offen-rand);border-radius:16px;box-shadow:none;padding:14px 18px}
${k(".kf-item.rf-fuhrpark-form>.kf-item-h")}{background:var(--rf-fp-offen);margin:-14px -18px 4px;padding:12px 18px;border-bottom:1px solid var(--linie-weich);border-radius:15px 15px 0 0}

/* == pastilles (.chip : pilule, 12 px/600, couleurs de statut) == */
${k(".kf-chip,.wchip")}{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;line-height:1.2;text-transform:none;letter-spacing:0;box-shadow:none;font-style:normal}
${k(".kf-chip.gruen,.wchip.green")}{background:var(--st-ok-fl);color:var(--st-ok)}
${k(".kf-chip.orange,.wchip.amber")}{background:var(--st-warn-fl);color:var(--st-warn)}
${k(".kf-chip.rot,.wchip.red")}{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${k(".kf-chip.blau,.wchip.blue")}{background:var(--st-info-fl);color:var(--st-info)}
${k(".kf-chip.grau")}{background:var(--st-neutral-fl);color:var(--rf-fp-neu)}

/* == boutons : .ghost / .mini (blanc, filet D9D3C6) et .prim (or, texte nuit) == */
${k(".btn-ghost")}{background:var(--flaeche);border:1px solid var(--rf-fp-filet);color:var(--tinte);border-radius:10px;font-weight:600;box-shadow:none}
${k(".btn-ghost:hover:not(:disabled)")}{background:var(--rf-fp-papier);border-color:var(--rf-fp-filet)}${k(".fp-typ .btn-ghost.fp-typ-on,.fp-typ .btn-ghost.fp-typ-on:hover:not(:disabled)")}{background:var(--rf-fp-offen);border-color:var(--akzent);color:var(--tinte);box-shadow:inset 0 0 0 1px var(--akzent)}
${k(".btn-prim")}{background:var(--akzent);background-image:none;border:1px solid var(--akzent);color:var(--rf-fp-nacht);border-radius:10px;font-weight:650;letter-spacing:0;box-shadow:none;text-shadow:none}
${k(".btn-prim:hover:not(:disabled)")}{background:color-mix(in srgb,var(--akzent) 88%,var(--tinte));transform:none;box-shadow:none}
${k(".kf-item .btn-ghost.sm,.kf-item .btn-prim,.kf-item+.kf-lt-akt .btn-ghost,.kf-item+.kf-lt-akt .btn-prim")}{border-radius:8px;font-size:12px}
${k(".linkbtn:not(.del)")}{color:var(--rf-fp-gold-tx)}
${k(".kf-hinweis .linkbtn:not(.del)")}{color:var(--tinte)}

/* == onglets (.seg sur papier) == */
${k(".seg2")}{background:var(--rf-fp-papier);border:1px solid var(--linie);border-radius:10px;padding:3px;gap:2px;box-shadow:none}
${k(".seg2 button")}{background:transparent;border-radius:8px;color:var(--tx-muted);font-size:13px;font-weight:600;box-shadow:none}
${k(".seg2 button.on")}{background:var(--flaeche);color:var(--tinte);box-shadow:var(--rf-fp-seg-ombre)}
[data-theme=dark] .shell ${R} .seg2{background:var(--grund)}
[data-theme=dark] .shell ${R} .seg2 button.on{background:var(--flaeche-hoch)}

/* == tuiles chiffrées (.kpi) == */
${k(".kf-lt-betraege")}{gap:12px;flex-wrap:wrap}
/* une tuile ne descend pas sous la largeur de son montant (28 px) : à 1024 px, les quatre tuiles de Kfz-Kosten
   rognaient « 5.850,00 € » (scrollWidth 144 > 117) ; elles passent à la ligne deux par deux au lieu de rogner. */
${k(".kf-lt-betraege>.kf-lt-b")}{flex:1 1 180px;min-width:0}
${k(".kf-lt-betraege>.kf-lt-b")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;padding:16px 18px;gap:6px;box-shadow:none;font-style:normal}
${k(".kf-lt-betraege>.kf-lt-b .lbl")}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted);font-style:normal}
/* HOTFIX-FUHRPARK-KW (11.11.2026) : white-space:nowrap est RETIRÉ d'ici. Avec le min-width:0 posé juste
   au-dessus, la tuile descend sous la largeur de son montant, et un montant qui ne pouvait pas passer à la ligne
   SORTAIT de sa case : relevé à 412 px, « 2/12 gedeckt · 10 offen » (KW 46) passait sous « 0/0 gedeckt »
   (KW 47) — les deux textes superposés, aucun lisible. Le montant passe maintenant à la ligne DANS sa case ;
   l'interligne passe de 1 à 1,1 pour que deux lignes ne se touchent pas.
   La garde commune à tous les .kf-lt-b est dans basis.js. Banc : src/__tests__/hotfix-fuhrpark-kw-1111/. */
${k(".kf-lt-betraege>.kf-lt-b>b")}{font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1.1;color:var(--tinte);font-style:normal;font-variant-numeric:tabular-nums}
${k(".kf-lt-betraege>.kf-lt-b.frei")}{background:var(--rf-fp-offen);border-color:var(--rf-fp-offen-rand)}
${k(".kf-lt-betraege>.kf-lt-b.frei .lbl")}{color:var(--rf-fp-gold-tx)}
${k(".kf-lt-betraege>.kf-lt-b.frei>b")}{color:var(--st-warn)}

/* == champs (.in) et étiquettes == */
${k(".inp:not(.jw)")}{background:var(--flaeche);border:1px solid var(--rf-fp-feld);border-radius:9px;color:var(--tinte);box-shadow:none}
${k(".inp:not(.jw):hover:not(:disabled):not(:focus)")}{border-color:var(--rf-fp-neu)}
${k(".lbl")}{color:var(--tinte);font-weight:600}

/* == tableau (.tbl : tête papier, capitales 11 px, lignes au filet doux) == */
${k(".table-scroll")}{border-radius:0;box-shadow:none;--tbl-grund:var(--flaeche);--tbl-grund-zebra:var(--flaeche)}
${k(".tbl td.b")}{color:var(--tinte)}

@media (min-width:641px){
 ${k(".sec>.sec-h")}{min-height:52px;flex-wrap:wrap}
 ${k(".sec-h>.sec-t")}{padding-top:14px;padding-bottom:14px}
 ${k(".sec-h .btn-ghost,.sec-h .btn-prim")}{min-height:var(--tap,44px);padding:0 12px}
 ${k(".btn-ghost")}{font-size:13px}
 ${k(".btn-prim")}{min-height:var(--tap,44px);padding:0 14px;font-size:13px}
 ${k(".kf-item .btn-ghost.sm,.kf-item .btn-prim,.kf-item+.kf-lt-akt .btn-ghost,.kf-item+.kf-lt-akt .btn-prim")}{min-height:var(--tap,44px);height:auto;padding:0 12px;font-size:12px}
 ${k(".seg2 button")}{min-height:var(--tap,44px);padding:0 12px}
 ${k(".inp:not(.jw)")}{min-height:var(--tap,44px);font-size:13px}
 ${k("button.btn-ghost,button.btn-prim,select")}{min-height:var(--tap,44px)}
 ${k(".lbl")}{font-size:13px}
}
@media (min-width:621px){
 ${k(".tbl>thead>tr>th,.table-scroll .tbl thead th:first-child")}{background:var(--rf-fp-papier);box-shadow:none;color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;border-bottom:1px solid var(--linie);padding:10px 12px;border-radius:0}
 ${k(".sec>.sec-b>.table-scroll")}{margin-left:-18px;margin-right:-18px;border-radius:0}
 ${k(".sec>.sec-b>.table-scroll .tbl>thead>tr>th:first-child,.sec>.sec-b>.table-scroll .tbl>tbody>tr>td:first-child")}{padding-left:18px}
 ${k(".sec>.sec-b>.table-scroll .tbl>thead>tr>th:last-child,.sec>.sec-b>.table-scroll .tbl>tbody>tr>td:last-child")}{padding-right:18px}
 ${k(".tbl td")}{background:var(--flaeche);padding:10px 12px;border-bottom:1px solid var(--linie-weich);vertical-align:middle}
 ${k(".tbl tbody tr:hover>td")}{background:var(--rf-fp-papier)}
 ${k(".tbl tbody tr:hover")}{--tbl-grund:var(--rf-fp-papier);--tbl-grund-zebra:var(--rf-fp-papier)}
 ${k(".tbl td.r,.tbl .r")}{font-variant-numeric:tabular-nums}
}
@media (max-width:620px){
 ${k(".tbl tbody tr:nth-child(even) td")}{background:transparent}
}
@media (max-width:640px){
 ${k(".table-scroll.tbl-karten>.tbl")}{display:block;max-height:62vh;overflow-y:auto;overscroll-behavior:auto}
 ${k(".sec")}{border-radius:16px}
 ${k(".sec>.sec-h")}{border-radius:16px 16px 0 0;column-gap:0}
 ${k(".sec>.sec-b")}{padding:12px 14px}
 ${k(".sec>.sec-b>.kf-liste")}{margin-left:-14px;margin-right:-14px}
 ${k(".kf-item:not(.rf-fuhrpark-form)")}{padding:12px 12px 12px 11px}
 ${k(".kf-item+.kf-lt-akt")}{padding:8px 12px 12px 14px}
 ${k(".kf-item.rf-fuhrpark-form")}{padding:12px 14px}
 ${k(".kf-item.rf-fuhrpark-form>.kf-item-h")}{margin:-12px -14px 4px;padding:12px 14px}
 ${k(".kf-lt-betraege>.kf-lt-b")}{min-width:0;flex:1 1 140px;padding:14px 16px}
 ${k(".kf-lt-betraege>.kf-lt-b>b")}{font-size:var(--fs-2xl)}
}
/* F1/F2 (audit M12 05.12) : la case et son libellé, la pastille cliquable au doigt */
${k(".fz-prot-check")}{min-height:var(--tap,44px);align-items:center;box-sizing:border-box}
${k(".kf-chip[data-hinweis]")}{position:relative}
${k(".kf-item-h:has(>.kf-chip[data-hinweis])")}{row-gap:20px}   /* deux pastilles passées à la ligne : leurs zones de 44 px ne se chevauchent pas */
${k(".kf-chip[data-hinweis]::after")}{content:"";position:absolute;left:0;right:0;top:-10px;bottom:-10px}
@media print{.shell ${R} .sec,.shell .sec${R}{box-shadow:none}}
/* == ANKER-css-seite-fuhrpark == Les chiffres (Fahrten, Kilometer, Kraftstoff ; Gesamt, Kfz-Steuer, …) : une
   bande à filets au lieu de tuiles séparées dont la première peinte en beige, la même que Material et
   Kraftstoff. Le chiffre mis en avant (.frei) garde son étiquette en or et son chiffre en couleur ;
   seul l aplat disparaît. Au téléphone, deux par rangée. */
${k(".kf-lt-betraege")}{gap:0;border:1px solid var(--linie);border-radius:16px;background:var(--flaeche);overflow:hidden}
${k(".kf-lt-betraege>.kf-lt-b,.kf-lt-betraege>.kf-lt-b.frei")}{margin:0;border:0;border-left:1px solid var(--linie-weich);border-radius:0;background:transparent}
${k(".kf-lt-betraege>.kf-lt-b:first-child")}{border-left:0}
@media (max-width:640px){
 ${k(".kf-lt-betraege>.kf-lt-b,.kf-lt-betraege>.kf-lt-b.frei")}{flex:1 1 calc(50% - 1px);border-left:0;border-top:1px solid var(--linie-weich)}
}
/* CSS-TELEFON 23.12 : « Bedarf · Wochenrückblick » collait au bord de la carte, la case « nur offene » flottait au-dessus de son mot */
@media (max-width:760px){
 .rf-fuhrpark-bedarf .sec-h>[role=tablist]{display:flex;gap:.5rem;flex:1 1 100%}
 .rf-fuhrpark-bedarf .sec-h>[role=tablist]>button{margin:0}
 .rf-fuhrpark-bedarf .sec-h>.lbl{display:inline-flex;flex-direction:row;align-items:center;gap:.5rem;min-height:var(--tap)}
}
/* ---- fin ANKER-css-seite-fuhrpark ---- */
/* 23.12 · CSS-BUERO lot 3. Übergabe-Protokolle : un lien dans une note prend la couleur de la note (4,40) ; en sombre, les
   libellés du filtre et « Noch kein … » étaient en gris fixe (3,36) ; le titre des écarts décollé de sa liste. */
.shell .rf-fuhrpark .kf-abl.kf-hinweis .linkbtn:not(.del){color:inherit}
.shell .fz-fb-filter label,.shell .fz-akte-leer{color:var(--tx-muted)}
.fz-akte-alarme>b{margin-bottom:4px}
/* 23.12 · CSS-BUERO lot 5. Auto ↔ Mitarbeiter : la case « nur offene » à côté de son mot, le titre « KW … » au même retrait que son
   tableau ; Fahrten : « Zeitraum-Anker » à la hauteur de sa date ; Steuerung : les boutons décollés de la liste. */
@media(min-width:641px){
.shell .rf-fuhrpark .sec-h>.lbl:has(>input[type=checkbox]){flex-direction:row;align-items:center;gap:8px;margin:0 0 0 14px;min-width:0}
.shell .rf-fuhrpark .sec-h>.sec-t:first-child{padding-left:18px}
.shell .rf-fuhrpark .kf-lt-form>.lbl:has(>.datum-feld){display:flex;align-items:center;gap:var(--sp-2)}}
/* 23.12 · CSS-BUERO lot 6, tablette : le tableau va jusqu'au bord de sa carte (il s'arrêtait 36 avant) et « Zuordnen » y tient. */
@media(min-width:641px) and (max-width:820px){
.shell .rf-fuhrpark .sec>.sec-b>.table-scroll{max-width:calc(100% + 36px)}
.shell .rf-fuhrpark .sec>.sec-b>.table-scroll .tbl :is(td,th):not(:first-child):not(:last-child){padding-left:7px;padding-right:7px}}
/* 23.12 · CSS-BUERO lot 8. L'icône d'un bouton d'or prend l'encre du bouton (or sur or, invisible en sombre) ; le vide du milieu
   d'une ligne ne garde plus 18 lettres : la date du TÜV reste sur la ligne. */
.shell .rf-fuhrpark .btn-prim>.linien-icon.zeile-ic{color:inherit}
@media(min-width:641px){.shell .rf-fuhrpark .kf-item-h>.grow:empty{min-width:0}}
/* 23.12 · CSS-BUERO lot 11, tablette. En-tête d'une carte : ce qui passe à la ligne garde le retrait du titre (il collait au bord). */
@media(min-width:641px) and (max-width:1024px){
.shell .rf-fuhrpark-bedarf .sec-h:has(>.sec-n:first-child){padding-left:18px}
.shell .rf-fuhrpark-bedarf .sec-h>.sec-n:first-child{padding-left:0}}
`;
