// ============================================================
//  03.11.2026 · LA FINITION PREMIUM DES MODULES — Material, Material-QR.
//  Inhaber : « restructure et optimise le module matériel et matériel QR
//  sans rien oublier … premium, beau ». Même langage que le module LN
//  (styles/lnModul.js) : un Kopf comme la « Lage », des Bereiche en cartes,
//  les onglets du Bereich choisi soulignés d'or, Inter fine, l'échelle
//  --fs-* de la maison, et UNIQUEMENT des jetons (var(--…), color-mix) :
//  aucun hex, aucun rgba, aucun dégradé, aucun !important ; aucune position
//  fixe/collante, aucun z-index, aucun transform : la navigation bleue
//  reste au-dessus de tout (banc ln-navigation-bleibt-fest, élargi ici).
//  Les onglets masqués le sont par CSS seulement : les boutons restent dans
//  le DOM, avec leurs ancres, et le Bereich choisi les montre.
// ============================================================
export const MODUL_PREMIUM_CSS = `
.mod-kopf{position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px 28px;padding:24px 28px;border-radius:22px;border:1px solid color-mix(in srgb,var(--akzent) 18%,transparent);background:color-mix(in srgb,var(--akzent) 8%,var(--flaeche));box-shadow:0 1px 0 color-mix(in srgb,var(--flaeche) 80%,transparent) inset,0 18px 40px -24px color-mix(in srgb,var(--tinte) 28%,transparent);overflow:hidden}
.mod-kopf::after{content:"";position:absolute;left:28px;right:28px;bottom:0;height:2px;background:var(--akzent);opacity:.55}
.mod-kopf-text{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1 1 320px}
.mod-kopf-ueber{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--tx-gold)}
.mod-kopf-titel{margin:0;font-size:var(--fs-4xl);line-height:1.1;font-weight:700;letter-spacing:-.022em;color:var(--tinte)}
.mod-kopf-satz{margin:2px 0 0;font-size:var(--fs-md);color:var(--tx-body)}
.mod-kopf-rechts{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.mod-kopf-ring{width:86px;height:86px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;align-content:center;background:var(--flaeche);border:3px solid var(--akzent);box-shadow:0 0 0 6px color-mix(in srgb,var(--akzent) 12%,transparent);text-align:center}
.mod-kopf-ring b{font-size:var(--fs-2xl);font-weight:700;letter-spacing:-.02em;color:var(--tinte);line-height:1;font-variant-numeric:tabular-nums}
.mod-kopf-ring span{font-size:var(--fs-3xs);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted);margin-top:3px;max-width:70px;line-height:1.15}
.mod-kopf-aktionen{display:flex;flex-direction:column;gap:8px;align-items:stretch}
.mod-kopf-aktionen>button{border-radius:999px;padding:10px 18px;font-weight:600;letter-spacing:-.005em}
.mod-bereiche{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}
.mod-bereich{position:relative;font:inherit;color:inherit;text-align:left;cursor:pointer;gap:4px;border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);border-radius:16px;padding:14px 16px;background:var(--flaeche);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent);overflow:hidden;transition:box-shadow .15s,border-color .15s}
.mod-bereich::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:transparent;transition:background .2s}
.mod-bereich:hover{border-color:color-mix(in srgb,var(--akzent) 35%,transparent);box-shadow:0 10px 26px -18px color-mix(in srgb,var(--tinte) 35%,transparent)}
.mod-bereich:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.mod-bereich.an{background:color-mix(in srgb,var(--akzent) 5%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 12px 30px -20px color-mix(in srgb,var(--akzent-tx) 45%,transparent)}
.mod-bereich.an::before{background:var(--akzent)}
.mod-bereich-kopf{display:flex;align-items:baseline;gap:8px}
.mod-bereich .ln-card-tag{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.12em;color:var(--tx-gold)}
.mod-bereich .ln-card-t{font-size:var(--fs-md);font-weight:650;letter-spacing:-.012em;color:var(--tinte);padding-right:24px}
.mod-bereich-zahl{position:absolute;top:12px;right:12px;min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;color:var(--flaeche);background:var(--akzent);box-shadow:0 2px 6px -2px color-mix(in srgb,var(--akzent-tx) 50%,transparent)}
.mod-bereich-unter{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.mod-bereich-reiter{font-size:var(--fs-3xs);letter-spacing:.01em;color:var(--tx-gold);opacity:.85}
/* — Material : l'ordre, les onglets du Bereich, la finition — */
.mat-mod{display:flex;flex-direction:column;gap:14px}
.mat-mod>.mod-kopf{order:-4}
.mat-mod>.mod-bereiche{order:-3}
.mat-mod>.plan-toolbar{order:-2;margin:0}
.mat-mod[data-mat-seg="woche"]>.plan-toolbar [data-gruppe]:not([data-gruppe="planung"]),
.mat-mod[data-mat-seg="ar"]>.plan-toolbar [data-gruppe]:not([data-gruppe="planung"]),
.mat-mod[data-mat-seg="bestand"]>.plan-toolbar [data-gruppe]:not([data-gruppe="lager"]),
.mat-mod[data-mat-seg="abgleich"]>.plan-toolbar [data-gruppe]:not([data-gruppe="lager"]),
.mat-mod[data-mat-seg="verbrauch"]>.plan-toolbar [data-gruppe]:not([data-gruppe="analyse"]),
.mat-mod[data-mat-seg="lage"]>.plan-toolbar [data-gruppe]:not([data-gruppe="analyse"]),
.mat-mod[data-mat-seg="verfolgung"]>.plan-toolbar [data-gruppe]:not([data-gruppe="verfolgung"]),
.mat-mod[data-mat-seg="verlauf"]>.plan-toolbar [data-gruppe]:not([data-gruppe="verfolgung"]),
.mat-mod[data-mat-seg="miete"]>.plan-toolbar [data-gruppe]:not([data-gruppe="miete"]){display:none}
.mat-verf[data-qr-zentrale][data-qr-gruppe="ueberblick"]>.plan-toolbar .seg2>button[data-gruppe]:not([data-gruppe="ueberblick"]),
.mat-verf[data-qr-zentrale][data-qr-gruppe="pruefen"]>.plan-toolbar .seg2>button[data-gruppe]:not([data-gruppe="pruefen"]),
.mat-verf[data-qr-zentrale][data-qr-gruppe="archiv"]>.plan-toolbar .seg2>button[data-gruppe]:not([data-gruppe="archiv"]){display:none}
.mat-mod>.plan-toolbar,.mat-verf[data-qr-zentrale]>.plan-toolbar{padding:0 2px;border-bottom:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);gap:8px 14px;align-items:flex-end}
.mat-mod .seg2.mat-reiter,.mat-verf[data-qr-zentrale]>.plan-toolbar .seg2{background:transparent;padding:0;gap:4px;border-radius:0}
.mat-mod .seg2.mat-reiter>button,.mat-verf[data-qr-zentrale]>.plan-toolbar .seg2>button{background:transparent;border-radius:0;padding:10px 14px 12px;font-weight:600;font-size:var(--fs-sm);letter-spacing:-.005em;color:var(--tx-muted);box-shadow:none;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .15s,border-color .15s}
.mat-mod .seg2.mat-reiter>button:hover,.mat-verf[data-qr-zentrale]>.plan-toolbar .seg2>button:hover{color:var(--tinte)}
.mat-mod .seg2.mat-reiter>button.on,.mat-verf[data-qr-zentrale]>.plan-toolbar .seg2>button.on{background:transparent;color:var(--tinte);border-bottom-color:var(--akzent);box-shadow:none}
.mat-mod>.plan-toolbar>.chip-pick{margin-bottom:6px}
.mat-mod>.plan-toolbar>.conf-pill{margin-left:auto;margin-bottom:6px}
.mat-verf[data-qr-zentrale]>.plan-toolbar>.btn-prim{margin-bottom:6px;border-radius:999px;padding:9px 18px;font-weight:650}
.mat-mod .sec,.mat-verf[data-qr-zentrale] .sec{border-radius:18px;border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 14px 34px -26px color-mix(in srgb,var(--tinte) 30%,transparent);margin-bottom:0}
.mat-mod .sec-t,.mat-verf[data-qr-zentrale] .sec-t{font-size:var(--fs-xs);font-weight:700;letter-spacing:.12em;color:var(--tinte)}
.mat-mod .sec-sub,.mat-verf[data-qr-zentrale] .sec-sub{font-size:var(--fs-sm);line-height:1.55;color:var(--tx-muted)}
.mat-mod .kpi,.mat-verf[data-qr-zentrale] .kpi{border-radius:16px;border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 8px 22px -16px color-mix(in srgb,var(--tinte) 25%,transparent)}
.mat-mod .kpi .kv,.mat-verf[data-qr-zentrale] .kpi .kv{font-weight:700;letter-spacing:-.03em}
.mat-mod .kpi .kl,.mat-verf[data-qr-zentrale] .kpi .kl{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.14em;color:var(--tx-muted)}
.mat-mod .tbl th,.mat-verf[data-qr-zentrale] .tbl th{font-size:var(--fs-3xs);letter-spacing:.12em;font-weight:700}
.mat-mod>.warn-gross{background:color-mix(in srgb,var(--st-gefahr) 5%,var(--flaeche));border:1px solid color-mix(in srgb,var(--st-gefahr) 16%,transparent);border-left:3px solid var(--st-gefahr);border-radius:12px;padding:10px 14px;box-shadow:none;font-size:var(--fs-sm);font-weight:500;color:var(--tinte);margin:0}
.mat-mod .btn-mini,.mat-verf[data-qr-zentrale] .btn-mini{border-radius:999px;font-weight:600}
@media(max-width:640px){
  .mod-kopf{padding:18px;border-radius:18px}
  .mod-kopf-rechts{width:100%;justify-content:space-between}
  .mod-kopf-ring{width:72px;height:72px;flex:0 0 auto}
  .mod-kopf-aktionen{flex:1 1 180px}
  .mod-bereiche{grid-template-columns:1fr 1fr}
  .mod-bereich-unter{display:none}
  .mat-mod .seg2.mat-reiter>button,.mat-verf[data-qr-zentrale]>.plan-toolbar .seg2>button{padding:9px 10px 11px}
  .mat-mod>.plan-toolbar>.conf-pill{margin-left:0}
}
/* — Les Zentralen (gemeinsam/ZentraleBand.jsx) : la bande qui réunit les modules qui vont ensemble — */
.zentrale{display:flex;flex-direction:column;gap:14px;margin:0 0 18px;padding:20px 22px 18px;border-radius:22px;border:1px solid color-mix(in srgb,var(--akzent) 18%,transparent);background:color-mix(in srgb,var(--akzent) 4%,var(--flaeche));box-shadow:0 18px 40px -32px color-mix(in srgb,var(--tinte) 45%,transparent)}
.zentrale-kopf{display:flex;align-items:center;gap:16px;min-width:0}
.zentrale-ic{width:48px;height:48px;flex:0 0 48px;border-radius:14px;display:grid;place-items:center;font-size:var(--fs-2xl);background:var(--flaeche);border:1px solid color-mix(in srgb,var(--akzent) 30%,transparent)}
.zentrale-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.zentrale-ueber{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--tx-gold)}
.zentrale-titel{margin:0;font-size:var(--fs-3xl);line-height:1.12;font-weight:700;letter-spacing:-.02em;color:var(--tinte)}
.zentrale-satz{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.zentrale-glieder{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:8px}
.zentrale-glied{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;font:inherit;color:inherit;text-align:left;cursor:pointer;padding:12px 14px;border-radius:14px;border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);background:var(--flaeche);overflow:hidden;transition:border-color .15s,box-shadow .15s}
.zentrale-glied::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:transparent;transition:background .2s}
.zentrale-glied:hover{border-color:color-mix(in srgb,var(--akzent) 35%,transparent);box-shadow:0 10px 24px -18px color-mix(in srgb,var(--tinte) 35%,transparent)}
.zentrale-glied:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zentrale-glied.an{cursor:default;background:color-mix(in srgb,var(--akzent) 7%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 45%,transparent)}
.zentrale-glied.an::before{background:var(--akzent)}
.zentrale-glied-nr{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.12em;color:var(--tx-gold)}
.zentrale-glied-t{font-size:var(--fs-sm);font-weight:650;letter-spacing:-.01em;color:var(--tinte)}
.zentrale-glied-u{font-size:var(--fs-xxs);line-height:1.4;color:var(--tx-muted)}
@media (max-width:640px){
  .zentrale{padding:16px 14px 14px;border-radius:18px}
  .zentrale-ic{width:40px;height:40px;flex-basis:40px}
  .zentrale-titel{font-size:var(--fs-2xl)}
  .zentrale-glieder{grid-template-columns:repeat(2,minmax(0,1fr))}
  .zentrale-glied-u{display:none}
}
/* — Kraftstoff-Zentrale (KraftstoffLeitstand) : Kopf, Bereiche, puis les alertes et les onglets du Bereich — */
.kf-lt[data-kf-zentrale]{display:flex;flex-direction:column;gap:14px}
.kf-lt[data-kf-zentrale]>.mod-kopf{order:-2}
.kf-lt[data-kf-zentrale]>.mod-bereiche{order:-1}
.kf-lt[data-kf-zentrale]>*{margin-top:0;margin-bottom:0}
/* 25.12.2026 (ordre du Chef : chaque écran de nouveau visible) : les quatre Bereiche cachaient au bureau les onglets des trois autres. Tous les onglets sont là, comme le 02.11. ; chaque onglet a la largeur de son nom, la rangée passe à la ligne si le bureau est étroit */
@media (min-width:1025px){.shell .content .kf-lt.kf-lt[data-kf-zentrale]>.seg2.seg2.kf-reiter{flex-wrap:wrap}.shell .content .kf-lt.kf-lt[data-kf-zentrale]>.seg2.seg2.kf-reiter>button{flex:1 1 auto;white-space:nowrap;padding-inline:.45rem}}
.kf-lt[data-kf-zentrale]>.kf-reiter{background:transparent;padding:0;gap:4px;border-radius:0;border-bottom:1px solid color-mix(in srgb,var(--tinte) 10%,transparent)}
.kf-lt[data-kf-zentrale]>.kf-reiter>button{background:transparent;border:0;border-radius:0;padding:10px 14px 12px;font-weight:600;font-size:var(--fs-sm);letter-spacing:-.005em;color:var(--tx-muted);box-shadow:none;border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .15s,border-color .15s}
.kf-lt[data-kf-zentrale]>.kf-reiter>button:hover{color:var(--tinte)}
.kf-lt[data-kf-zentrale]>.kf-reiter>button.on{background:transparent;color:var(--tinte);border-bottom-color:var(--akzent);box-shadow:none}
@media (max-width:640px){
  .kf-lt[data-kf-zentrale]>.kf-reiter>button{padding:9px 10px 11px}
}
/* — Unterkunft-Zentrale (UnterkunftBereich) : même langage que Kraftstoff — */
.uk-bereich[data-uk-zentrale]{display:flex;flex-direction:column;gap:14px}
.uk-bereich[data-uk-zentrale]>.mod-kopf{order:-2}
.uk-bereich[data-uk-zentrale]>.mod-bereiche{order:-1}
.uk-bereich[data-uk-gruppe="entscheiden"]>[data-reiter="uk"]>button[data-gruppe]:not([data-gruppe="entscheiden"]),
.uk-bereich[data-uk-gruppe="bestand"]>[data-reiter="uk"]>button[data-gruppe]:not([data-gruppe="bestand"]),
.uk-bereich[data-uk-gruppe="baustellen"]>[data-reiter="uk"]>button[data-gruppe]:not([data-gruppe="baustellen"]),
.uk-bereich[data-uk-gruppe="vertraege"]>[data-reiter="uk"]>button[data-gruppe]:not([data-gruppe="vertraege"]){display:none}
.uk-bereich[data-uk-zentrale]>[data-reiter="uk"]{background:transparent;padding:0;gap:4px;border-radius:0;margin-bottom:0;border-bottom:1px solid color-mix(in srgb,var(--tinte) 10%,transparent)}
.uk-bereich[data-uk-zentrale]>[data-reiter="uk"]>button{background:transparent;border:0;border-radius:0;padding:10px 14px 12px;font-weight:600;font-size:var(--fs-sm);letter-spacing:-.005em;color:var(--tx-muted);box-shadow:none;border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .15s,border-color .15s}
.uk-bereich[data-uk-zentrale]>[data-reiter="uk"]>button:hover{color:var(--tinte)}
.uk-bereich[data-uk-zentrale]>[data-reiter="uk"]>button.on{background:transparent;color:var(--tinte);border-bottom-color:var(--akzent);box-shadow:none}
@media (max-width:640px){
  .uk-bereich[data-uk-zentrale]>[data-reiter="uk"]>button{padding:9px 10px 11px}
}
/* — Ressort Fahrgemeinschaften (FahrgemeinschaftBereich) : Kopf, Bereiche, puis les onglets du Bereich — */
.fg-bereich[data-fg-zentrale]{display:flex;flex-direction:column;gap:14px}
.fg-bereich[data-fg-zentrale]>.mod-kopf{order:-2}
.fg-bereich[data-fg-zentrale]>.mod-bereiche{order:-1}
.fg-bereich[data-fg-zentrale]>*{margin-top:0;margin-bottom:0}
.fg-bereich[data-fg-gruppe="planen"]>[data-reiter="fg"]>button[data-gruppe]:not([data-gruppe="planen"]),
.fg-bereich[data-fg-gruppe="fahrten"]>[data-reiter="fg"]>button[data-gruppe]:not([data-gruppe="fahrten"]),
.fg-bereich[data-fg-gruppe="probleme"]>[data-reiter="fg"]>button[data-gruppe]:not([data-gruppe="probleme"]),
.fg-bereich[data-fg-gruppe="statistik"]>[data-reiter="fg"]>button[data-gruppe]:not([data-gruppe="statistik"]){display:none}
.fg-bereich[data-fg-zentrale]>[data-reiter="fg"]{background:transparent;padding:0;gap:4px;border-radius:0;border-bottom:1px solid color-mix(in srgb,var(--tinte) 10%,transparent)}
.fg-bereich[data-fg-zentrale]>[data-reiter="fg"]>button{display:inline-flex;align-items:center;gap:8px;background:transparent;border:0;border-radius:0;padding:10px 14px 12px;font-weight:600;font-size:var(--fs-sm);letter-spacing:-.005em;color:var(--tx-muted);box-shadow:none;border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .15s,border-color .15s}
.fg-bereich[data-fg-zentrale]>[data-reiter="fg"]>button>.linien-icon{flex:none;color:var(--tx-gold)}
.fg-bereich[data-fg-zentrale]>[data-reiter="fg"]>button:hover{color:var(--tinte)}
.fg-bereich[data-fg-zentrale]>[data-reiter="fg"]>button.on{background:transparent;color:var(--tinte);border-bottom-color:var(--akzent);box-shadow:none}
@media (max-width:640px){
  .fg-bereich[data-fg-zentrale]>[data-reiter="fg"]>button{padding:9px 10px 11px}
}
/* — Ressort Projekte (ProjekteBereich, étage 1) : Kopf, Bereiche ; le Bereich choisit la partie montrée — */
.kf-lt[data-pj-zentrale]{display:flex;flex-direction:column;gap:14px}
.kf-lt[data-pj-zentrale]>.mod-kopf{order:-2}
.kf-lt[data-pj-zentrale]>.mod-bereiche{order:-1}
.kf-lt[data-pj-zentrale]>*{margin-top:0;margin-bottom:0}
.kf-lt[data-pj-gruppe="projekte"] [data-pj-teil]:not([data-pj-teil="projekte"]),
.kf-lt[data-pj-gruppe="register"] [data-pj-teil]:not([data-pj-teil="register"]),
.kf-lt[data-pj-gruppe="katalog"] [data-pj-teil]:not([data-pj-teil="katalog"]){display:none}
/* — Dark mode : les cartes « Neue Anfragen / Rückgaben von Mitarbeitern » (lnp-*)
   portaient la couleur FIXE de la carte claire ; en sombre, la carte restait
   blanche et son titre (var(--tinte), clair) disparaissait. Les jetons
   donnent la même carte en clair et la bonne en sombre. — */
.lnp-gruppe,.lnp-zeile{background:var(--flaeche);border-color:color-mix(in srgb,var(--tinte) 10%,transparent)}
.lnp-zeile-an{border-color:var(--akzent)}
.lnp-g-kopf h5,.lnp-titel,.lnp-zahl b{color:var(--tinte)}
.lnp-nr,.lnp-naechste{color:var(--tx-muted)}
.lnp-v-pdf,.lnp-uebergang,.lnp-pruefen{border-color:color-mix(in srgb,var(--tinte) 10%,transparent)}
/* 03.11.2026 · PAPIERKORB (Inhaber : « css problème … on doit pouvoir scroller ») :
   les deux gestes d'une ligne forment une colonne de même largeur, sans
   retour à la ligne ; le tableau défile dans son cadre au lieu de déborder. */
.pk-titel{display:flex;align-items:center;gap:var(--sp-2)}
.pk-titel>.linien-icon{color:var(--akzent-tx)}
.pk-rahmen{overflow-x:auto;max-width:100%}
.pk-tbl td{vertical-align:middle}
.pk-akt-zelle{width:1%;white-space:nowrap}
.pk-akt{display:flex;flex-direction:column;align-items:stretch;gap:var(--sp-1);min-width:max-content}
.pk-akt>button{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-1);white-space:nowrap;width:100%}
.pk-akt>.muted{white-space:normal}@media (max-width:620px){.tbl.tbl-karten.pk-tbl td.pk-akt-zelle{display:block;white-space:normal}.pk-tbl .pk-akt{min-width:0;width:100%}.pk-tbl .pk-akt>button{min-height:44px}}   /* PK-8 (revue 11.11) : au téléphone la table du Papierkorb suit le motif tbl-karten (une carte étiquetée par ligne, plus 600 px dans 315) ; ses gestes prennent la largeur de la carte, 44 px de haut */
/* — 10.11.2026 · Mietmaterial (MaterialMiete.jsx) : Karten im Raster, Formular in Spalten, Tabelle als Karten am Telefon — */
.mat-miete{display:flex;flex-direction:column;gap:14px;min-width:0}
.mat-miete-leiste{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
/* Audit 05.12 (M11, D7, décision M3) : la bulle de l'assistant (.jd-knopf, fixe en bas à droite, ~56 px) couvrait
   « + Mietmaterial erfassen », aligné à droite. La barre garde à droite la place de la bulle — à toute hauteur de défilement. */
.mat-miete-leiste{padding-inline-end:calc(56px + var(--sp-2))}
.mat-miete-zahlen{margin-top:12px}
.mat-miete-alarm ul{margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px}
.mat-miete-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:12px}
.mat-miete-karte{display:flex;flex-direction:column;gap:8px;min-width:0}
.mat-miete-daten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:6px 14px;margin:0}
.mat-miete-daten>div{min-width:0}.mat-miete-daten>.mat-miete-notiz{grid-column:1/-1}
.mat-miete-daten dt{font-size:var(--fs-3xs);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.mat-miete-daten dd{margin:2px 0 0;font-size:var(--fs-sm);color:var(--tinte);overflow-wrap:break-word}
.mat-miete-daten dd small,.mat-miete-tabelle small{color:var(--tx-muted)}
.mat-miete-knoepfe{display:flex;flex-wrap:wrap;gap:8px}
.mat-miete-rueck{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px;padding:10px;border-radius:12px;background:color-mix(in srgb,var(--akzent) 6%,var(--flaeche))}
.mat-miete-rueck .mat-miete-knoepfe{grid-column:1/-1}
.mat-miete-felder,.mat-miete-filter{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px 14px;align-items:end}
.mat-miete-felder .inp,.mat-miete-filter .inp,.mat-miete-rueck .inp{width:100%;max-width:none;box-sizing:border-box}
.mat-miete-neben{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.mat-miete-neben-zeile{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.6fr) auto;gap:8px;align-items:center}
.mat-miete-datei{display:flex;flex-direction:column;gap:4px;margin-top:10px}
.mat-miete-datei input{max-width:100%}
.mat-miete-form .mat-miete-knoepfe{margin-top:12px}
.mat-miete-summen{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px;margin-top:14px}
.mat-miete-archivzeile{display:flex;flex-direction:column;gap:6px;margin-top:8px;align-items:flex-start}
@media (max-width:620px){
.mat-miete-neben-zeile{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}
.mat-miete-neben-zeile>input:nth-of-type(2){grid-column:1/-1;grid-row:2}
.mat-miete-leiste>.btn-dark{width:100%}
.mat-miete-leiste{padding-inline-end:calc(48px + var(--sp-2))}
.mat-miete-knoepfe>button{flex:1 1 auto}
}
`;
