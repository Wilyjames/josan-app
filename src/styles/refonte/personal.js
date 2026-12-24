// REFONTE 2026-11 · domaine PERSONAL — canvas v32 (planches 51 à 57).
// ASPECT SEULEMENT : aucune règle métier, aucun texte, aucune ancre changés.
// Chaque sélecteur est borné à la racine des écrans Personal : `.rf-personal-root`
// (posée sur le `.jt-tor` du dispatch de VerwaltungBereich.jsx — display:contents,
// donc simple ancêtre — et, pour Schulungen qui n'a pas de jt-tor, sur sa section),
// plus une classe par écran `.rf-personal-<écran>`.
// Jetons de la maison seulement (var(--…), redéfinis sous [data-theme=dark]) :
// aucune couleur écrite en dur. Mobile : @media (max-width:640px).
// À BRANCHER par la coordination dans src/styles/refonte/index.js (import + concaténation).
const R = ".rf-personal-root";
// la carte : une section sous la racine, ou la section qui EST la racine (Schulungen)
const SEC = (x = "") => `${R} .sec${x},.sec${R}${x}`;

export const REFONTE_PERSONAL_CSS = `
/* == commun : cartes, en-têtes .sech, tableaux, pastilles, lignes, notes == */
${R}{--rf-pe-kopf:#FAF8F3;--rf-pe-rand:#D9D3C6;--rf-pe-schatten:0 1px 2px rgba(28,32,39,.04),0 14px 36px -24px rgba(28,32,39,.22)}
[data-theme=dark] ${R}{--rf-pe-kopf:#1F2733;--rf-pe-rand:#3A4656;--rf-pe-schatten:0 1px 2px rgba(0,0,0,.30),0 8px 22px rgba(0,0,0,.34)}
${SEC()}{background:var(--flaeche);border:var(--bd);border-radius:var(--r-l);box-shadow:var(--rf-pe-schatten)}
${SEC(">.sec-h")}{background:var(--flaeche);border-bottom:var(--bd-soft);min-height:52px;flex-wrap:wrap;column-gap:10px}
${SEC(">.sec-h:after")}{display:none}
/* titre de Sec : taille, graisse et tracking viennent de la coque (basis.js) */
${SEC(">.sec-h>.sec-t")}{color:var(--tinte);text-transform:none;text-shadow:none;min-width:0;overflow-wrap:break-word}
${SEC(">.sec-b")}{padding:16px 18px}
${R} .sec-b>.hint:not(.orange),${R} .kf-liste>.hint:not(.orange){background:var(--grund);border:var(--bd-soft);border-radius:var(--r-s);color:var(--tx-muted);font-size:12.5px;line-height:1.5;padding:9px 12px}
${R} .kf-chip{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:var(--r-voll);font-size:12px;font-weight:600;text-transform:none;letter-spacing:0;line-height:1.2}
${R} .tbl td>.kf-chip{display:inline-flex;align-items:center}
${R} .kf-chip.grau{background:var(--st-neutral-fl);color:var(--st-neutral)}
${R} .kf-liste>.kf-item:not(.blau){background:transparent;box-shadow:none;border-style:solid;border-color:var(--linie-weich);border-width:1px 0 0 3px;border-radius:0;padding:12px 12px 12px 14px}
${R} .kf-liste>.kf-item:not(.blau):first-child{border-top-color:transparent}
${R} .kf-liste>.kf-item .kf-item-t{font-weight:650;color:var(--tinte)}
${R} .kf-item.blau{border-radius:var(--r-m);background:var(--flaeche-hoch);border-color:var(--linie);border-left-color:var(--akzent)}
${R} .empty{background:transparent;border:1px dashed var(--linie-stark);border-radius:var(--r-m);color:var(--tx-muted)}
${R} .table-scroll{max-width:100%}
${R} .tbl td.r,${R} .tbl .tnum,${R} .tbl .kos-datum{font-variant-numeric:tabular-nums}
@media (min-width:621px){
 ${R} .tbl>thead>tr>th{background:var(--rf-pe-kopf);box-shadow:none;color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;border-bottom:var(--bd);padding:10px 12px}
 .rf-personal-dok .tbl>thead>tr>th{font-size:10.5px}
 ${R} .tbl td{padding:10px 12px;border-bottom:var(--bd-soft);vertical-align:middle}
 ${R} .tbl tbody tr:hover>td{background:var(--rf-pe-kopf)}
 /* en-têtes de colonne : retour à la ligne permis, sauf les en-têtes de chiffres (.r) ; sans cela les tables
    Schulungen, Urlaub et Kosten débordaient leur carte à 1024 alors que l'original tenait */
 ${R} .tbl>thead>tr>th{white-space:normal;overflow-wrap:break-word;vertical-align:bottom}
 ${R} .tbl>thead>tr>th.r{white-space:nowrap}
}
@media (min-width:621px) and (max-width:1199px){
 ${R} .tbl>thead>tr>th,${R} .tbl td{padding-left:8px;padding-right:8px}
}
/* tuiles de montants : grille régulière (planche 55 : colonnes égales), valeur 28 px sur UNE ligne — en flex, 7 tuiles de 115 px
   coupaient « 3.791,00 / € » en deux lignes */
${R} .kf-lt-betraege{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
${R} .kf-lt-betraege>.kf-lt-b{background:var(--flaeche);border:var(--bd);border-radius:16px;padding:16px 18px;gap:6px;box-shadow:none;min-width:0;width:auto;max-width:none;margin:0;font-style:normal}
${R} .kf-lt-betraege>.kf-lt-b.frei{background:var(--flaeche);border:var(--bd)}
${R} .kf-lt-betraege>.kf-lt-b.frei :is(b,.lbl,.fns){font-style:normal}
${R} .kf-lt-betraege>.kf-lt-b .lbl{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${R} .kf-lt-betraege>.kf-lt-b>b{font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1;color:var(--tinte);font-variant-numeric:tabular-nums}
${R} .kf-lt-betraege>.kf-lt-b .fns{color:var(--tx-muted)}
${R} .vw-archiv,${R} .vw-korb{border-radius:var(--r-m)}
@media (max-width:640px){
 ${SEC()}{border-radius:16px}
 ${SEC(">.sec-b")}{padding:12px 14px}
 ${R} .kf-liste>.kf-item:not(.blau){padding:12px 8px 12px 12px}
 ${R} .kf-lt-betraege{grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
 ${R} .kf-lt-betraege>.kf-lt-b>b{font-size:19px}
 ${R} .tbl.tbl-karten.vw-tbl tbody tr{background:var(--flaeche);border-color:var(--linie);border-left-color:var(--akzent)}
 /* l icône et le titre restent sur une rangée : la coque réserve 48 px à l icône, un écart de colonne de 10 px faisait passer le titre dessous */
 ${SEC(">.sec-h")}{column-gap:0}
}
/* une liste de cartes (tableau replié) reste dans sa boîte de 62vh, comme le tableau au bureau */
@media (max-width:620px){
 ${R} .table-scroll:has(>.tbl.tbl-karten){max-height:62vh;overflow-y:auto;overscroll-behavior:auto}
}
/* la date vide (italique) tenait 2 px de trop dans son champ : on lui rend de la place avant l icône */
${R} .datum-feld .datum-anzeige{right:28px}
/* très grand écran : un paragraphe de note ne court pas sur 2000 px, la carte garde sa pleine largeur */
@media (min-width:1600px){
 ${R} :is(.hint,.sec-sub,.muted),.sec${R} :is(.hint,.sec-sub,.muted){max-width:90ch}
}
@media print{${SEC()}{box-shadow:none}}

/* == écran : 51 Dokumente & Befähigungen (matrice) == */
.rf-personal-dok .kf-lt{gap:16px}
.rf-personal-dok .vw-grid2{gap:16px}
.rf-personal-dok .tbl .ma-dok-name>span:first-child{font-weight:600;color:var(--tinte)}
.rf-personal-dok .vw-ma-zeile>td>.kf-chip{display:inline-flex;align-items:center;min-height:24px;padding:0 7px;border-radius:7px;font-size:11px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.rf-personal-dok .vw-ma-zeile>td>.fns{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;border-radius:7px;background:var(--st-neutral-fl);color:var(--st-neutral)}
.rf-personal-dok .vw-ma-zeile .ma-dok-name .kf-chip{min-height:24px;font-size:12px}
.rf-personal-dok .vw-ma-zeile.on>td,.rf-personal-dok .table-scroll .tbl .vw-ma-zeile.on td.b:first-child{background:var(--akzent-weich)}
.rf-personal-dok .kf-item .linkbtn.sm,.rf-personal-dok .kf-item .btn-ghost.sm{border-radius:8px}

/* == écran : 52 Schulungen == */
.rf-personal-schulungen>.sec-h>.kf-chip{min-height:24px;font-size:12px}
.rf-personal-schulungen .conf-pill{background:var(--flaeche);border:var(--bd);border-radius:16px;box-shadow:var(--sh-1);color:var(--tinte);font-weight:600;max-width:100%}
.rf-personal-schulungen .tbl td.b{font-weight:650;color:var(--tinte)}
.rf-personal-schulungen .tbl .kf-item-g{font-size:12px;color:var(--tx-muted)}
.rf-personal-schulungen .tbl .linkbtn{color:var(--tx-muted)}
.rf-personal-schulungen .tbl .linkbtn:hover{color:var(--akzent-tx)}

/* == écran : 53 Urlaub verwalten == */
.rf-personal-urlaub .ln-panel{background:var(--flaeche);border:var(--bd);border-left:var(--bd);border-radius:16px;padding:14px 16px;gap:10px;box-shadow:var(--sh-1)}
.rf-personal-urlaub .ln-panel-t{font-size:14px;font-weight:700;color:var(--tinte)}
.rf-personal-urlaub .ln-panel .kf-item{background:transparent;box-shadow:none;border-style:solid;border-color:var(--linie-weich);border-width:1px 0 0 3px;border-radius:0;padding:12px 10px 12px 14px}
.rf-personal-urlaub .ln-panel .kf-item:has(.kf-chip.orange){background:var(--akzent-weich)}
.rf-personal-urlaub .kf-item-z{min-width:0;overflow-wrap:break-word}
.rf-personal-urlaub .tbl td.b{font-weight:600;color:var(--tinte)}
.rf-personal-urlaub .tbl .linkbtn:not(.del){color:var(--akzent-tx)}
@media (max-width:640px){.rf-personal-urlaub .ln-panel{padding:12px}}

/* == écran : 54 Bestätigungen der Mitarbeiter == */
.rf-personal-best .sec>.sec-h.vw-abstand{border-top:var(--bd-soft)}
.rf-personal-best .tbl td.b{font-weight:600;color:var(--tinte)}
.rf-personal-best .vw-tbl td>.kf-chip{min-height:24px;font-size:11px}
@media (min-width:641px){.rf-personal-best .sec-h .rf-personal-best-ma{flex:0 1 320px;width:320px;max-width:320px;min-height:36px;border-radius:10px}}
@media (max-width:640px){.rf-personal-best .sec-h .rf-personal-best-ma{flex:1 1 100%;max-width:100%;min-width:0}}

/* == écran : 55 Personalkosten == */
.rf-personal-kosten .kf-liste>.kf-item:not(.blau){background:var(--flaeche);border:var(--bd);border-radius:16px;padding:14px 16px;box-shadow:var(--sh-1)}
.rf-personal-kosten .kf-item-h .kf-item-t{font-size:14px;font-weight:650}
.rf-personal-kosten .kos-vpf-z{border-bottom:var(--bd-soft)}
/* Q10 (13.12) : moniteur 2560 — la liste parente passe en colonnes et laissait « Verpflegung je Baustelle » dans une colonne de 360 px, le reste vide. Le bloc prend toute la ligne et range ses chantiers en colonnes (une seule sous 340 px). */
.rf-personal-kosten .kf-liste>.kf-item:has(>.kos-vpf-liste){grid-column:1/-1}
.rf-personal-kosten .kos-vpf-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));column-gap:var(--sp-6);max-height:none}
.rf-personal-kosten .kos-vpf-liste>.kos-vpf-z{grid-column:auto}
.rf-personal-kosten .tbl td.r.b{font-weight:650}
@media (min-width:621px){.rf-personal-kosten .table-scroll .tbl tfoot tr.kos-sum td{background:var(--grund);border-top:var(--bd);font-weight:700;color:var(--tinte)}}
.rf-personal-kosten .kos-tab-akt .linkbtn{border-radius:8px}

/* == écran : 56 PSA & Arbeitskleidung == */
.rf-personal-psa>.kf-lt,.rf-personal-psa .kf-lt{gap:16px}
.rf-personal-psa .okrow{border-radius:var(--r-s)}
.rf-personal-psa .tbl tr>td:is(td.rot,td.rot~*,:has(~td.rot)){background:var(--akzent-weich)}
.rf-personal-psa .tbl td.r{font-weight:650}

/* == écran : 57 Medizinische Unterlagen == */
.rf-personal-med .sec-b>.hint:not(.orange){background:transparent;border:1px dashed var(--linie-stark);border-radius:12px;padding:12px 14px;font-size:12.5px}
.rf-personal-med .kf-liste{gap:0;border:var(--bd);border-radius:14px;background:var(--flaeche)}
.rf-personal-med .kf-liste>.kf-item:not(.blau){border-left-color:transparent;padding:12px 18px}
.rf-personal-med .kf-item-t{min-width:0;overflow-wrap:break-word}
.rf-personal-med .kf-item-h .btn-ghost.sm{min-height:28px;border-radius:8px}
@media (max-width:640px){.rf-personal-med .kf-liste>.kf-item:not(.blau){padding:12px 14px}.rf-personal-med .kf-item-h .btn-ghost.sm{min-height:44px}}
/* == ANKER-css-seite-dokumente == La matrice Mitarbeiter × Dokumenttyp : la première colonne porte
   le nom, sa pastille et la phrase du verrou ; à 142 px elle montait en serpent de cinq lignes (au bureau ; au téléphone la colonne collante garde son plafond de 45vw). Les
   têtes de colonne longues (Prüfungsschein …) prennent une largeur où elles tiennent en trois lignes.
   La table défile déjà dans son cadre (.table-scroll) : rien ne déborde de la page. */
@media (min-width:621px){
 .rf-personal-dok .table-scroll .tbl .vw-ma-zeile>td.b:first-child{min-width:260px}
 .rf-personal-dok .table-scroll .tbl>thead>tr>th:not(:first-child){min-width:180px}
}
/* ---- fin ANKER-css-seite-dokumente ---- */
/* == ANKER-css-seite-kosten == La colonne Zuordnung (« 🏗 Bahnhof Bruchsal · nicht mehr vorhanden »)
   montait sur quatre lignes dans 115 px ; au bureau elle prend 200 px, la table défile dans son cadre.
   Au téléphone, la table est en fiches : rien n y change. */
@media (min-width:621px){
 .rf-personal-kosten .kos-bereich .tbl>tbody>tr>td.kos-zuord{min-width:200px}
}
/* ---- fin ANKER-css-seite-kosten ---- */
/* == ANKER-css-seite-personal-zahlen == Personal (PSA & Kleidung, Kosten, Schulungen …) : les chiffres
   (.kf-lt-betraege) en une bande à filets pleine largeur au lieu de tuiles posées à gauche. Le filet est le
   fond du cadre vu à travers un interstice de 1 px : il reste juste quand la bande passe à la ligne. */
.shell ${R} .kf-lt-betraege{display:flex;flex-wrap:wrap;gap:1px;padding:0;border:1px solid var(--linie);border-radius:16px;background:var(--linie-weich);overflow:hidden}
.shell ${R} .kf-lt-betraege>.kf-lt-b,.shell ${R} .kf-lt-betraege>.kf-lt-b.frei{flex:1 1 calc(25% - 1px);min-width:0;max-width:none;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none}
@media (max-width:640px){
 .shell ${R} .kf-lt-betraege>.kf-lt-b,.shell ${R} .kf-lt-betraege>.kf-lt-b.frei{flex-basis:calc(50% - 1px)}
}
/* ---- fin ANKER-css-seite-personal-zahlen ---- */
/* 23.12 · CSS-BUERO lot 4. Dokumente & Befähigungen : les Schichten touchées par un Nachweis se touchaient entre elles. */
.rf-personal-root .kf-item-g>.kf-chip{margin:3px 6px 3px 0}
/* 23.12 · CSS-BUERO lot 5. Kosten : « Datum der Leistung » à la hauteur de son champ. */
@media(min-width:641px){.rf-personal-root .kf-item-h>.fns:has(>.datum-feld){display:flex;align-items:center;gap:var(--sp-2)}}
/* 23.12 · CSS-BUERO lot 9. Zeiterfassung, « Stunden ohne Person » : la fenêtre est écrite dans l'en-tête collant, son titre et
   « Schließen » passaient sous la barre du haut. L'en-tête monte tant qu'elle est ouverte. */
.ze-kopf.ze-kopf:has([data-anker="ze-ohne-person-dialog"]),
.shell .main:has(>.mainbar+.nav-faden)>.content .ze-kopf.ze-kopf:has([data-anker="ze-ohne-person-dialog"]){z-index:1000}
/* 23.12 · CSS-BUERO lot 10. Urlaub, « bearbeiten » : les avis d'une case sont du petit texte sous le champ (leur cadre recouvrait le
   champ « Genommen »), « nicht erfasst » se lit en entier. */
@media(min-width:641px){
.shell .vw-tbl>tbody>tr:has(>td>.w-menge)>td{vertical-align:top}
.shell .vw-tbl td>.w-menge+.hint:not(.rot,.red,[role=alert]){display:block;margin:4px 0 0;padding:0;border:0;background:none;max-width:none;font-size:var(--t-klein);line-height:1.35}
.shell .vw-tbl td[data-lbl="Anspruch"]>.inp.w-menge{width:8.5em;max-width:none}
.shell .vw-tbl td>.w-menge~.datum-feld{margin-top:6px}}
@media(min-width:641px) and (max-width:1024px){
.shell .vw-tbl:has(td>.w-menge)>tbody>tr>td.no-print:last-child{position:sticky;right:0;z-index:1;background:var(--flaeche)}}
/* 23.12 · CSS-BUERO lot 11, tablette. En-tête d'une carte : ce qui passe à la ligne garde le retrait du titre (il collait au bord). */
@media(min-width:641px) and (max-width:1024px){
.shell .rf-personal-best .sec-h:has(>.sec-n:first-child){padding-left:18px}
.shell .rf-personal-best .sec-h>.sec-n:first-child{padding-left:0}}
@media(min-width:641px) and (max-width:1024px){.shell .rf-personal-best .sec-h>.rf-personal-best-ma{margin-bottom:10px}}
/* 23.12 · CSS-BUERO. « Stunden ohne Person » en sombre : la carte lit --bg, que personne ne pose ; elle restait blanche sous un texte clair (1,21). */
[data-anker="ze-ohne-person-dialog"]{--bg:var(--flaeche)}
/* CSS-TELEFON 24.12.2026 — Plansperre je Funktion : au téléphone, les douze Funktionen sont une rangée d'onglets qui glisse, plus sept lignes de boutons */
/* « Nachweise, die vor einer geplanten Schicht ablaufen » : une carte fait un écran de téléphone ; dès la deuxième, la section défile (au bureau, dès la cinquième) */
@media screen{.shell .content [data-anker="vorschau.verwaltung"]>.sec-b:has(.kf-item:nth-child(5)){max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}}
@media screen and (max-width:40rem){.shell .content [data-anker="vorschau.verwaltung"]>.sec-b:has(.kf-item:nth-child(2)){max-height:50vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}}
.psp-funktionen{flex-wrap:wrap;margin-top:var(--sp-2)}
@media (max-width:40rem){.psp-funktionen{flex-wrap:nowrap;overflow-x:auto;padding-block:var(--sp-1);scrollbar-width:thin}.psp-funktionen>button{flex:none}.psp-funktionen>.fp-typ-on{position:sticky;inset-inline:0;z-index:1}
/* l'écart des cartes vient de la colonne (gap) : il ne compte plus deux fois ; les boutons d'une carte de liste suivent la carte et ne se collent plus sur son texte */
.rf-personal-dok>.kf-lt>.sec:not(:last-child),.rf-personal-dok .vw-grid2>.sec{margin-bottom:0}
.shell .content .rf-personal-dok :is(.table-scroll,.kf-liste){max-height:50vh}   /* quatre longues listes sur une page : la boîte commune, un peu plus basse, et la page tient en huit écrans */
.kf-liste>.kf-item .aktionen-unten{position:static;z-index:auto;background:none}}
/* 24.12 · C4, tablette : « Öffnen » et la corbeille tombaient tantôt à gauche, tantôt à droite selon la longueur du nom ; ils ont leur ligne, au même endroit pour chaque pièce. */
@media(min-width:641px) and (max-width:1100px){.rf-personal-med .kf-item-h>.grow{flex:1 0 100%;height:0}}
`;
