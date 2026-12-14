// ============================================================
//  03.11.2026 · MODULE LEISTUNGSNACHWEISE — Bereiche, Kopf, finition premium,
//  et les boutons de la visionneuse. Eigene Feuille, wie lnZentrale.js :
//  styles.js bleibt zeilengenau (21440). Nur Jetons der Maison (var(--…),
//  color-mix) — keine Farbe in dur (Digue Wortlaut 444) ; le thème sombre
//  suit seul, par les jetons.
// ============================================================
export const LN_MODUL_CSS = `
/* 03.11.2026 · DateiVorschau : boutons icône + texte (plus de taille nulle) ; sous 640 px, deuxième ligne */
.dv-knopf{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dv-knopf .dv-txt{white-space:nowrap}
@media(max-width:640px){.datei-vorschau-h{flex-wrap:wrap;row-gap:8px}.datei-vorschau-h>b{order:1;flex:1 1 calc(100% - 60px)}.datei-vorschau-h>.m-x{order:2}.datei-vorschau-h>.grow{display:none}.datei-vorschau-h>.dv-knopf{order:3;flex:1 1 auto;min-width:max-content;justify-content:center;min-height:44px}}
/* 03.11.2026 · LN — die fünf Bereiche (LnBereiche.jsx) über dem Reiterband ;
   das Band zeigt nur die Reiter des gewählten Bereichs. Farben : ln-card. */
.ln-bereiche{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px;margin:4px 0 10px}
.ln-bereich{font:inherit;color:inherit;text-align:left;cursor:pointer;gap:4px;transition:box-shadow .15s,border-color .15s}
.ln-bereich:hover{box-shadow:var(--sh-2)}
.ln-bereich:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.ln-bereich.an{box-shadow:var(--sh-2);background:var(--akzent-weich)}
.ln-bereich-kopf{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ln-bereich-kopf .ln-bereich-zahl{margin-left:auto}
.ln-bereich-unter{margin:0}
.ln-bereich-reiter{font-size:var(--fs-xxs);color:var(--tx-muted);letter-spacing:.02em}
.plan-toolbar[data-ln-gruppe="eingang"] .ln-reiter>button[data-gruppe]:not([data-gruppe="eingang"]),
.plan-toolbar[data-ln-gruppe="zuordnung"] .ln-reiter>button[data-gruppe]:not([data-gruppe="zuordnung"]),
.plan-toolbar[data-ln-gruppe="vorbereitung"] .ln-reiter>button[data-gruppe]:not([data-gruppe="vorbereitung"]),
.plan-toolbar[data-ln-gruppe="abrechnung"] .ln-reiter>button[data-gruppe]:not([data-gruppe="abrechnung"]),
.plan-toolbar[data-ln-gruppe="archiv"] .ln-reiter>button[data-gruppe]:not([data-gruppe="archiv"]){display:none}
/* LN-ORDRE W2 (12.11.2026, sous AN de ln:ordre_reiter) : quatre groupes ; l'attribut data-ln-ordre n'est posé que sous AN */
.plan-toolbar[data-ln-ordre="zutun"] .ln-reiter>button[data-ordre]:not([data-ordre="zutun"]),
.plan-toolbar[data-ln-ordre="baustellen"] .ln-reiter>button[data-ordre]:not([data-ordre="baustellen"]),
.plan-toolbar[data-ln-ordre="abrechnung"] .ln-reiter>button[data-ordre]:not([data-ordre="abrechnung"]),
.plan-toolbar[data-ln-ordre="mehr"] .ln-reiter>button[data-ordre]:not([data-ordre="mehr"]){display:none}
@media(max-width:560px){.ln-bereiche{grid-template-columns:1fr 1fr}.ln-bereich-unter{display:none}}
/* ============================================================
   03.11.2026 · MODULE LEISTUNGSNACHWEISE — LA FINITION PREMIUM.
   Inhaber : « très très beau, très premium, raffiné, fin … attention aux
   couleurs et à la police … réorganise tous les menus sans rien oublier ».
   1. L'ORDRE. Le module s'ouvrait sur deux bannières rouges et « Womit
      anfangen » ; la navigation tombait au milieu. Les blocs sont rangés par
      order (aucun déplacé dans le code, aucun retiré) : le Kopf, les
      chiffres, les cinq Bereiche, les onglets, puis « heute zuerst »
      (alertes compactes, Womit anfangen repliable, retours, demandes MA),
      puis le contenu de l'onglet.
   2. LA POLICE. Inter, la police de la maison : titres demi-gras serrés,
      surtitres or en petites capitales espacées, chiffres tabulaires.
   3. LES COULEURS. Ivoire, or, nuit — la palette de la maison et rien
      d'autre ; le rouge ne dit plus que l'alerte, en filet fin.
   ============================================================ */
.ln-mgmt[data-anker="ln"]{gap:14px}
.ln-mgmt[data-anker="ln"] .kv,.ln-kopf-ring b{font-variant-numeric:tabular-nums}
.ln-mgmt[data-anker="ln"]>.ln-kopf{order:-5}
.ln-mgmt[data-anker="ln"]>.kpis{order:-4}
.ln-mgmt[data-anker="ln"]>.ln-bereiche,.ln-mgmt[data-anker="ln"]>.msuche{order:-3}
.ln-mgmt[data-anker="ln"]>.plan-toolbar{order:-2}
/* — le Kopf, comme la « Lage » : ivoire chaud, filet or, un seul geste — */
.ln-kopf{position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px 28px;padding:24px 28px;border-radius:22px;border:1px solid color-mix(in srgb,var(--akzent) 18%,transparent);background:color-mix(in srgb,var(--akzent) 8%,var(--flaeche));box-shadow:0 1px 0 color-mix(in srgb,var(--flaeche) 80%,transparent) inset,0 18px 40px -24px color-mix(in srgb,var(--tinte) 28%,transparent);overflow:hidden}
.ln-kopf::after{content:"";position:absolute;left:28px;right:28px;bottom:0;height:2px;background:var(--akzent);opacity:.55}
.ln-kopf-text{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1 1 320px}
.ln-kopf-ueber{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--tx-gold)}
.ln-kopf-titel{margin:0;font-size:var(--fs-4xl);line-height:1.1;font-weight:700;letter-spacing:-.022em;color:var(--tinte)}
.ln-kopf-satz{margin:2px 0 0;font-size:var(--fs-md);color:var(--tx-body);letter-spacing:-.003em}
.ln-kopf-rechts{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.ln-kopf-ring{--anteil:0%;width:86px;height:86px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;align-content:center;background:var(--flaeche);border:3px solid var(--akzent);box-shadow:0 0 0 6px color-mix(in srgb,var(--akzent) 12%,transparent)}
.ln-kopf-ring b{font-size:var(--fs-2xl);font-weight:700;letter-spacing:-.02em;color:var(--tinte);line-height:1}
.ln-kopf-ring b small{font-size:var(--fs-xs);font-weight:600;margin-left:1px;color:var(--tx-muted)}
.ln-kopf-ring span{font-size:var(--fs-3xs);letter-spacing:.1em;text-transform:uppercase;color:var(--tx-muted);margin-top:3px}
.ln-kopf-aktionen{display:flex;flex-direction:column;gap:8px;align-items:stretch}
.ln-kopf-aktionen .btn-dark,.ln-kopf-aktionen .btn-ghost{border-radius:999px;padding:10px 18px;font-weight:600;letter-spacing:-.005em}
/* — les chiffres : fines, aérées, chiffres tabulaires — */
.ln-mgmt[data-anker="ln"]>.kpis{gap:12px}
.ln-mgmt[data-anker="ln"] .kpi{border-radius:16px;border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 8px 22px -16px color-mix(in srgb,var(--tinte) 25%,transparent);padding:16px 18px}
.ln-mgmt[data-anker="ln"] .kpi .kv{font-weight:700;letter-spacing:-.03em}
.ln-mgmt[data-anker="ln"] .kpi .kl{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.14em;color:var(--tx-muted)}
/* — les cinq Bereiche : la navigation principale — */
.ln-mgmt[data-anker="ln"] .ln-bereiche{gap:10px;margin:2px 0 0}
.ln-mgmt[data-anker="ln"] .ln-bereich{border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);border-left:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);border-radius:16px;padding:14px 16px;background:var(--flaeche);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent);position:relative;overflow:hidden}
.ln-mgmt[data-anker="ln"] .ln-bereich::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:transparent;transition:background .2s}
.ln-mgmt[data-anker="ln"] .ln-bereich:hover{border-color:color-mix(in srgb,var(--akzent) 35%,transparent);box-shadow:0 10px 26px -18px color-mix(in srgb,var(--tinte) 35%,transparent)}
.ln-mgmt[data-anker="ln"] .ln-bereich.an{background:color-mix(in srgb,var(--akzent) 5%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 12px 30px -20px color-mix(in srgb,var(--akzent-tx) 45%,transparent)}
.ln-mgmt[data-anker="ln"] .ln-bereich.an::before{background:var(--akzent)}
.ln-mgmt[data-anker="ln"] .ln-bereich .ln-card-tag{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.12em;color:var(--tx-gold)}
.ln-mgmt[data-anker="ln"] .ln-bereich .ln-card-t{font-size:var(--fs-md);font-weight:650;letter-spacing:-.012em;color:var(--tinte)}
.ln-mgmt[data-anker="ln"] .ln-bereich-unter{font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.ln-mgmt[data-anker="ln"] .ln-bereich-reiter{font-size:var(--fs-3xs);letter-spacing:.01em;color:var(--tx-gold);opacity:.85}
.ln-mgmt[data-anker="ln"] .ln-bereich{padding-right:16px}
.ln-mgmt[data-anker="ln"] .ln-bereich-kopf{flex-wrap:nowrap;align-items:baseline}
.ln-mgmt[data-anker="ln"] .ln-bereich-zahl{position:absolute;top:12px;right:12px;margin:0;min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;color:var(--flaeche);background:var(--akzent);box-shadow:0 2px 6px -2px color-mix(in srgb,var(--akzent-tx) 50%,transparent)}
.ln-mgmt[data-anker="ln"] .ln-bereich-kopf .ln-card-t{padding-right:24px}
/* — les onglets du Bereich : soulignement or, pas de pilule lourde — */
.ln-mgmt[data-anker="ln"]>.plan-toolbar{margin:0;padding:0 2px;border-bottom:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);gap:8px 14px;align-items:flex-end}
.ln-mgmt[data-anker="ln"] .seg2.ln-reiter{background:transparent;padding:0;gap:4px;border-radius:0}
.ln-mgmt[data-anker="ln"] .seg2.ln-reiter>button{background:transparent;border-radius:0;padding:10px 14px 12px;font-weight:600;font-size:var(--fs-sm);letter-spacing:-.005em;color:var(--tx-muted);box-shadow:none;border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .15s,border-color .15s}
.ln-mgmt[data-anker="ln"] .seg2.ln-reiter>button:hover{color:var(--tinte)}
.ln-mgmt[data-anker="ln"] .seg2.ln-reiter>button.on{background:transparent;color:var(--tinte);border-bottom-color:var(--akzent);box-shadow:none}
.ln-mgmt[data-anker="ln"]>.plan-toolbar>.btn-dark{display:none}
.ln-mgmt[data-anker="ln"]>.plan-toolbar>.conf-pill{margin-left:auto}
.ln-mgmt[data-anker="ln"]>.plan-toolbar>.conf-pill{margin-bottom:6px}
/* — « heute zuerst » : alertes en filet fin, plus de bannière criarde — */
.ln-mgmt[data-anker="ln"]>.warn-gross{background:color-mix(in srgb,var(--st-gefahr) 5%,var(--flaeche));border:1px solid color-mix(in srgb,var(--st-gefahr) 16%,transparent);border-left:3px solid var(--st-gefahr);border-radius:12px;padding:10px 14px;box-shadow:none;font-size:var(--fs-sm);font-weight:500;color:var(--tinte);text-align:left;animation:none}
.ln-mgmt[data-anker="ln"]>.warn-gross .linkbtn{font-weight:600;display:inline;margin-left:6px;padding:0}
.ln-mgmt[data-anker="ln"]>.warn-gross{display:block;margin:0}
.ln-mgmt[data-anker="ln"]>.warn-gross .hint{display:block}
.ln-mgmt[data-anker="ln"]>.warn-gross .hint{background:transparent;padding:2px 0 0;font-size:var(--fs-xs)}
.ln-mgmt[data-anker="ln"] .ln-zuerst>summary{cursor:pointer;list-style:none;flex-wrap:nowrap}
.ln-mgmt[data-anker="ln"] .ln-zuerst>summary::-webkit-details-marker{display:none}
.ln-mgmt[data-anker="ln"] .ln-zuerst>summary::after{content:"▾";margin-left:auto;padding:0 16px;color:var(--tx-gold);transition:transform .2s}
.ln-mgmt[data-anker="ln"] .ln-zuerst[open]>summary::after{transform:rotate(180deg)}
.ln-mgmt[data-anker="ln"] .ln-zuerst-zahl{margin-left:6px}
/* — les sections : en-tête ivoire, titre fin en petites capitales — */
.ln-mgmt[data-anker="ln"] .sec{border-radius:18px;border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 14px 34px -26px color-mix(in srgb,var(--tinte) 30%,transparent);margin-bottom:0}
.ln-mgmt[data-anker="ln"] .sec-t{font-size:var(--fs-xs);font-weight:700;letter-spacing:.12em;color:var(--tinte)}
.ln-mgmt[data-anker="ln"] .sec-sub{font-size:var(--fs-sm);line-height:1.55;color:var(--tx-muted);max-width:110ch}
/* — les cartes de travail — */
.ln-mgmt[data-anker="ln"] .ln-card{border-radius:14px;border-color:color-mix(in srgb,var(--tinte) 8%,transparent);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent)}
.ln-mgmt[data-anker="ln"] .ln-card-t{font-weight:650;letter-spacing:-.01em}
.ln-mgmt[data-anker="ln"] .ln-panel{border-radius:12px}
.ln-mgmt[data-anker="ln"] .btn-mini{border-radius:999px;font-weight:600;letter-spacing:-.003em}
@media(max-width:640px){
  .ln-kopf{padding:18px;border-radius:18px}
  .ln-kopf-rechts{width:100%;justify-content:space-between}
  .ln-kopf-ring{width:72px;height:72px;flex:0 0 auto}
  .ln-kopf-aktionen{flex:1 1 180px}
  .ln-mgmt[data-anker="ln"] .seg2.ln-reiter>button{padding:9px 10px 11px;font-size:var(--fs-sm)}
  .ln-mgmt[data-anker="ln"]>.plan-toolbar>.btn-dark{margin-left:0}
}
/* M13 (04.12) FORMAT LN — refonte de présentation du module LN (cahier M3 DESIGN-PROJEKTE-LN-1204 ; ordre de la propriétaire :
   « harmonieux, premium, raffiné »). Présentation seulement : aucun calcul, aucune donnée, aucun droit, aucun texte métier.
   Jetons seuls (--t-*, --fw-*, --sp-*, --r-*, --bd*, --st-*) ; ni fixed, ni sticky, ni z-index, ni filter, ni transform.
   Préfixe .shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] : passe devant styles.js, refonte/ln.js et refonte/szene.js sans !important.
   Échelle : titre de section --t-kopf/--fw-stark ; titre de carte et de ligne --t-text/--fw-text ; méta --t-klein, --tx-muted, 400.
   Les onglets ModulBereiche portent aussi « ln-card » (« ln-card mod-bereich », barre de M9) : toutes les règles
   .ln-card d'ici les excluent (:not(.mod-bereich)). Dans une carte : deux graisses, 400 et --fw-text. Cible tactile 44 px gardée, mais dessinée sobre (bord transparent, fond rogné). */
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec>.sec-h>.sec-t{font-size:var(--t-kopf);font-weight:var(--fw-stark);letter-spacing:-.005em;text-transform:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec>.sec-sub,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec>.sec-b>.sec-sub{font-size:var(--t-klein);line-height:1.5;color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .plan-toolbar[data-ln-zone]>.seg2.seg2.ln-reiter{display:flex;justify-content:flex-start;gap:var(--sp-5);width:100%}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .plan-toolbar[data-ln-zone]>.seg2.seg2.ln-reiter>button{flex:0 0 auto;justify-content:flex-start;font-size:var(--t-text);font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-gruppe{gap:var(--sp-2);margin:0 0 var(--sp-4)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-gruppe>.ln-struktur-gruppe-t{margin:var(--sp-1) 0 0;font-size:var(--t-text);font-weight:var(--fw-stark);color:var(--tinte)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-gruppe-t>.fns{font-weight:400;color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile{border:var(--bd-soft);border-radius:var(--r-s);background:var(--flaeche)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile>summary{gap:var(--sp-1) var(--sp-2);padding:var(--sp-2) var(--sp-3);font-size:var(--t-text);font-weight:400;list-style:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile>summary::before{content:"›";flex:0 0 1ch;color:var(--tx-muted);font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile[open]>summary::before{content:"⌄"}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile>summary>b{font-size:var(--t-text);font-weight:var(--fw-text);color:var(--tinte)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile>summary>.fns{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--t-klein);color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile>summary>.ln-struktur-mehr-ic{display:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich){padding:var(--sp-4);gap:var(--sp-2);border-radius:var(--r-m);font-weight:400}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-card-h{gap:var(--sp-2);row-gap:var(--sp-1)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-card-tag{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--t-klein);font-weight:400;letter-spacing:0;color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-card-t{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--t-text);font-weight:var(--fw-text);letter-spacing:-.005em;color:var(--tinte)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card.ln-bereich.an:not(.mod-bereich) .ln-card-t{color:var(--nacht-elfenbein)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-card-g{font-style:normal;font-size:var(--t-klein);color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-card-z{gap:var(--sp-2);font-size:var(--t-klein);line-height:1.5}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-sakra,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-ap>b{display:inline-flex;align-items:center;gap:var(--sp-1);font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-ap{gap:var(--sp-1) var(--sp-2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-contact-zu>summary{margin-block:calc((1.5em - var(--tap,44px)) / 2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .wchip{display:inline-flex;align-items:center;gap:var(--sp-1);padding:2px var(--sp-2);border-radius:var(--r-voll);font-size:var(--t-klein);font-weight:var(--fw-text);letter-spacing:0;text-transform:none;box-shadow:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-card-tage>.wchip.amber{background:var(--st-neutral-fl);color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-panel{background:transparent;border:var(--bd-soft);border-radius:var(--r-s);padding:var(--sp-3);gap:var(--sp-2);margin-top:var(--sp-1)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-panel-t{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tinte)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-panel .fns{font-size:var(--t-klein);line-height:1.5;color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .rowbtns{gap:var(--sp-2);align-items:center}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .btn-mini{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--tap,44px);padding:0 var(--sp-3);border:8px solid transparent;border-inline-width:0;background-clip:padding-box;border-radius:var(--r-s);font-size:var(--t-klein);font-weight:var(--fw-text);letter-spacing:0}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .btn-mini:not(.green):not(.btn-dark){background-color:var(--flaeche);color:var(--tinte);box-shadow:inset 0 0 0 1px var(--linie)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .linkbtn{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--t-klein);font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-box>.ln-card:not(.mod-bereich):has(+.ln-struktur-tage){border-bottom-left-radius:0;border-bottom-right-radius:0;border-bottom-style:dashed}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-box>.ln-struktur-tage{margin:0;padding:var(--sp-1) var(--sp-4) var(--sp-2);gap:0 var(--sp-2);border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);border-top:0;border-radius:0 0 var(--r-m) var(--r-m);background:var(--flaeche)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-tage>.fns{font-size:var(--t-klein);color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-tage>button.wchip{min-height:var(--tap,44px);padding:0 var(--sp-3);border:8px solid transparent;border-inline-width:0;background-clip:padding-box;background-color:var(--st-neutral-fl);border-radius:var(--r-l);color:var(--tinte);font-size:var(--t-klein);font-weight:var(--fw-text);letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-tage>button.wchip.on{background-color:var(--akzent-weich);color:var(--akzent-tx)}
:is(.ln-mgmt,.lnp) .ln-ikon{flex:0 0 auto;width:1.1em;height:1.1em;vertical-align:-.18em;margin-inline-end:.3em;color:currentColor}
:is(.ln-mgmt,.lnp) .wchip>.ln-ikon{margin-inline-end:0}   /* la puce espace déjà ses enfants */   /* M13 tour 2 : base hors portée LN (LnPostfach dans Dateien › Baustellen-Postfach) — la couleur du texte, un petit écart après l'icône */
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-ikon{flex:0 0 auto;width:1.1em;height:1.1em;vertical-align:-.18em;margin:0;color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .btn-mini>.ln-ikon,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .linkbtn>.ln-ikon{color:currentColor}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .rowbtns>.linkbtn{min-height:var(--tap,44px);padding:0 var(--sp-2);border:0;border-radius:var(--r-s);background:none;color:var(--akzent-tx)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .conf-pill{font-size:var(--t-klein);font-weight:var(--fw-text);letter-spacing:0;text-transform:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec-act>.btn-dark{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--t-klein);font-weight:var(--fw-text);border-radius:var(--r-s)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile+.ln-struktur-zeile{margin-top:var(--sp-1)}
.ln-mgmt[data-anker="ln"] .wchip.ln-quelle{background:var(--akzent-weich);color:var(--akzent-tx)}   /* M13 (04.12) : la puce « Quelle » quitte son style en ligne (crème en sombre aussi) ; jetons, qui basculent seuls */
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec-act>.conf-pill{white-space:nowrap}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-mehr>summary,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-done>summary{gap:var(--sp-2);padding:0 var(--sp-3);font-size:var(--t-text);font-weight:var(--fw-text);color:var(--tinte)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .rowbtns>.btn-mini,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .rowbtns>.btn-dark,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .rowbtns>.btn-ghost{border-radius:var(--r-s);font-size:var(--t-klein);font-weight:var(--fw-text);letter-spacing:0}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .sec-t{text-transform:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .drow{min-height:0;padding:var(--sp-2) 0;gap:var(--sp-3);align-items:center}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .drow+.drow{border-top:var(--bd-soft)}.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .drow .b{font-weight:var(--fw-text)}   /* M13 (V-C2-6, M10 C) : deux graisses par ligne — le nom de Baustelle n'est plus à 800 */
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card{padding:var(--sp-4);gap:var(--sp-2);border-radius:var(--r-m);font-weight:400}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-h{gap:var(--sp-2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-t{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--t-text);font-weight:var(--fw-text);color:var(--tinte)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-g{font-style:normal;font-size:var(--t-klein);color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-vs{gap:var(--sp-3);padding:var(--sp-2) var(--sp-3);border-radius:var(--r-s);font-size:var(--t-klein)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-num{font-family:inherit;font-weight:var(--fw-text);font-variant-numeric:tabular-nums}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-vs>b{font-weight:var(--fw-text);font-variant-numeric:tabular-nums}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-man{border-radius:var(--r-s);font-size:var(--t-klein);font-weight:400}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-actions{gap:var(--sp-2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-actions>.btn-mini,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .rowbtns>.btn-mini.green{min-height:var(--tap,44px);padding:0 var(--sp-3);border:8px solid transparent;border-inline-width:0;background-clip:padding-box;border-radius:var(--r-s);font-size:var(--t-klein);font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card .rg-actions>.linkbtn{font-size:var(--t-klein);font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec table th{font-size:var(--t-klein);font-weight:var(--fw-text);letter-spacing:0;color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec table td{font-variant-numeric:tabular-nums}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .rg-card+.rg-card{margin-top:var(--sp-2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) b,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) strong{font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-contact-zu{max-width:100%}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) .ln-contact-zu>a{max-width:100%;white-space:normal;overflow-wrap:break-word}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-card:not(.mod-bereich) *{font-style:normal}
.ln-mgmt[data-anker="ln"] .ln-card-z.ln-card-tage{display:flex;flex-wrap:wrap;gap:6px}
/* M13 (04.12, relecture M3 13:20Z) : Fehlend — une seule liste des jours par carte (règle 9) : le pied « Tage ohne LN » (ses jours
   ouvrent leur carte) ; la ligne des puces jour de l'en-tête s'efface quand ce pied suit. Akzeptieren : bouton standard (le blanc plein
   était le seul de la page) ; l'encart Vorschlag : filet discret, fond adouci. La phrase d'aide passe à la ligne au lieu de l'ellipse. */
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-box>.ln-card:not(.mod-bereich):has(+.ln-struktur-tage) .ln-card-tage{display:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-panel.ln-struktur-vorschlag{border:1px solid var(--linie);background:color-mix(in srgb,var(--tinte) 4%,transparent)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-struktur-vorschlag .btn-mini.green{background-color:var(--flaeche);color:var(--tinte);box-shadow:inset 0 0 0 1px var(--linie)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .sec-sub.ln-struktur-sub>.ln-struktur-sub-kurz{white-space:normal;overflow:visible;text-overflow:clip}
/* M13 (04.12, FORMAT LN tour 2 — relecture M3 14:12Z, ordre propriétaire « tout en premium »). Présentation seule, jetons seuls.
   · Puces : 13 px dans les deux largeurs — --t-klein vaut 13 au téléphone (ui-schrift TELEFON_FS) mais 12 au bureau (FS_SKALA) ;
     au-delà de 640 px (le seuil TELEFON_MEDIA de la maison) elles prennent --fs-md (13 au bureau). Le cran du lecteur s'applique.
   · Compteurs des sous-onglets : neutres, comme ceux de la bande (aucun de ces nombres ne dit un retard : « à confirmer »,
     « sans Zuordnung »).
   · Postfach : plus de carte dans la carte (le cadre de .lnp s'efface dans la section) ; une carte = une rangée de puces
     essentielles, « Details » replié, une action visible et les autres derrière « … ». */
@media (min-width:641px){.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .wchip,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-tage>button.wchip{font-size:var(--fs-md)}}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .seg2 .seg-badge{background:var(--st-neutral-fl);color:var(--tinte);font-weight:var(--fw-text)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp:not(.lnp-klein){padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-kern{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-details>summary{list-style:none;display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--tap,44px);margin-block:calc((1.5em - var(--tap,44px)) / 2);cursor:pointer;font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-details>summary::-webkit-details-marker{display:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-details>summary::before{content:"›";display:inline-block;width:1ch;color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-details[open]>summary::before{content:"⌄"}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-details[open]{display:flex;flex-direction:column;gap:var(--sp-2);padding-top:var(--sp-1)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-akt{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-akt>:is(.btn-ghost,.lnp-weitere:not([open])){flex:0 0 auto;width:auto;max-width:100%}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-akt>.lnp-weitere>summary{list-style:none;display:inline-flex;align-items:center;justify-content:center;min-width:var(--tap,44px);min-height:var(--tap,44px);cursor:pointer;font-weight:var(--fw-text);letter-spacing:.1em}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-akt>.lnp-weitere>summary::-webkit-details-marker{display:none}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-akt>.lnp-weitere[open]{flex:1 1 100%}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-akt>.lnp-weitere>.lnp-weitere-k{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-2)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile :is(.lnp-akt,.lnp-weitere-k,.lnp-aufgabe)>.btn-ghost,.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .lnp-zeile>.lnp-akt>.lnp-weitere>summary.btn-ghost{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:var(--tap,44px);padding:0 var(--sp-3);border:8px solid transparent;border-inline-width:0;background-clip:padding-box;border-radius:var(--r-s);background-color:var(--flaeche);color:var(--tinte);box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--t-klein);font-weight:var(--fw-text);letter-spacing:0}
/* M13 (04.12) tour 2 : « … » de la carte du Postfach, base hors module LN aussi (Dateien › Baustellen-Postfach monte LnPostfach). */
.lnp .lnp-zeile .lnp-akt>.lnp-weitere>summary{list-style:none;cursor:pointer}
.lnp .lnp-zeile .lnp-akt>.lnp-weitere>summary::-webkit-details-marker{display:none}
.lnp .lnp-zeile .lnp-akt>.lnp-weitere[open]{flex:1 1 100%}
.lnp .lnp-zeile .lnp-weitere-k{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-2)}
/* M13 HOTFIX (04.12, « où est le zuordnung des LN ? ») : les gestes de Zuordnung de Fehlend ne sont plus repliés — une ligne
   « Zuordnen: » sous anfordern / hochladen, « Manuell zuordnen » en action principale (btn-dark). Présentation seule. */
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-weiter>.ln-struktur-zuordnen{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);margin-top:var(--sp-1)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-weiter>.ln-struktur-zuordnen>.rowbtns{display:contents}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zuordnen>.ln-struktur-zu-t{font-size:var(--t-klein);font-weight:var(--fw-text);color:var(--tx-muted)}
.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-struktur-zuordnen .btn-mini.btn-dark{background-color:var(--tinte);color:var(--flaeche);box-shadow:none}
/* M9 (03.12) LN-STRUKTUR D — sous AN de ln:struktur_1203 seulement : ces classes et attributs (ln-struktur-*, ln-contact-zu,
   data-ln-zone) ne sont rendus que par LnStrukturKopf / LnStrukturSicht. Jetons seuls ; ni fixed, ni sticky, ni z-index, ni
   transform ; cibles ≥ 44 px ; 390 px sans débordement. */
.ln-mgmt[data-anker="ln"] .ln-struktur-gruppe{display:flex;flex-direction:column;gap:6px;margin:0 0 12px}
.ln-mgmt[data-anker="ln"] .ln-struktur-gruppe-t{margin:4px 0 0;font-size:var(--fs-md);font-weight:650;letter-spacing:-.01em;overflow-wrap:break-word}
.ln-mgmt[data-anker="ln"] .ln-struktur-zeile{border:1px solid color-mix(in srgb,var(--tinte) 10%,transparent);border-radius:12px;background:var(--flaeche);min-width:0}
.ln-mgmt[data-anker="ln"] .ln-struktur-zeile>summary{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;min-height:var(--tap,44px);padding:8px 12px;cursor:pointer;overflow-wrap:break-word}.ln-mgmt[data-anker="ln"] .ln-struktur-zeile>summary>*{min-width:0}
.ln-mgmt[data-anker="ln"] .ln-struktur-zeile>summary:focus-visible,.ln-mgmt[data-anker="ln"] .ln-struktur-mehr>summary:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.ln-mgmt[data-anker="ln"] .ln-struktur-zeile[open]>summary{border-bottom:1px solid color-mix(in srgb,var(--tinte) 8%,transparent)}
.ln-mgmt[data-anker="ln"] .ln-struktur-zeile>.ln-card{margin:8px}
.ln-mgmt[data-anker="ln"] .ln-struktur-mehr-ic{margin-left:auto;color:var(--tx-muted)}
.ln-mgmt[data-anker="ln"] .ln-struktur-mehr{margin:8px 0;border:1px solid color-mix(in srgb,var(--tinte) 10%,transparent);border-radius:12px;background:var(--flaeche)}
.ln-mgmt[data-anker="ln"] .ln-struktur-mehr>summary{display:flex;align-items:center;min-height:var(--tap,44px);padding:0 12px;cursor:pointer}
.ln-mgmt[data-anker="ln"] .ln-struktur-box{margin:0 0 12px;min-width:0}
.ln-mgmt[data-anker="ln"] .ln-struktur-tage{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 0}
.ln-mgmt[data-anker="ln"] .ln-struktur-tage>.wchip{min-height:var(--tap,44px);padding:0 14px;cursor:pointer;font:inherit}
.ln-mgmt[data-anker="ln"] .ln-struktur-tage>.wchip.on{background:var(--akzent-weich)}
.ln-mgmt[data-anker="ln"] .ln-struktur-tage>.ln-card{flex:1 1 100%;min-width:0}
.ln-mgmt[data-anker="ln"] .ln-contact-zu{display:inline-block;margin-left:6px}
.ln-mgmt[data-anker="ln"] .ln-contact-zu>summary{display:inline-flex;align-items:center;min-height:var(--tap,44px);cursor:pointer}
.ln-mgmt[data-anker="ln"] .ln-contact-zu[open]>a{display:inline-flex;align-items:center;min-height:var(--tap,44px);margin-right:10px}
/* C-3 (03.12) : l'en-tête et la barre de CHAQUE module (ModulKopf + ModulBereiche, leur feuille d'origine) ; ici seulement
   leur rang dans la colonne de l'écran LN (qui range ses blocs par order) : en-tête, barre, recherche, seconde ligne, contenu */
.ln-mgmt[data-anker="ln"]>.mod-kopf{order:-6}
.ln-mgmt[data-anker="ln"]>.mod-bereiche{order:-5}
.shell .content .ln-mgmt[data-anker="ln"]>.mod-kopf+.mod-bereiche{--sz-luecke:14px}   /* la colonne LN espace de 14 px (et non 12) : la barre se colle à l'en-tête, sans filet */
.ln-mgmt[data-anker="ln"] .plan-toolbar[data-ln-zone]>.ln-struktur-hinweis{align-self:center;margin-left:auto;color:var(--tx-muted)}
.ln-mgmt[data-anker="ln"] .sec-act>[data-anker="ln.kopf-anmahnen"]{min-height:var(--tap,44px)}
.ln-mgmt[data-anker="ln"] .plan-toolbar[data-ln-zone] .ln-reiter>button{min-height:var(--tap,44px)}
/* M9 (03.12) LN-STRUKTUR C-2 — sous AN seulement (classes rendues par LnSec / BoxKarte sous ln:struktur_1203) : l'aide sur une
   ligne + « ⓘ » ; dans « Fehlend », l'encart Vorschlag en une ligne, « Zuordnen … » et « ⓘ » repliés. */
.ln-mgmt[data-anker="ln"] .ln-struktur-sub{display:flex;align-items:center;gap:4px;min-width:0}
.ln-mgmt[data-anker="ln"] .ln-struktur-sub-kurz{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln-mgmt[data-anker="ln"] .ln-struktur-info{flex:0 0 auto;min-width:var(--tap,44px);min-height:var(--tap,44px);border:0;background:none;cursor:pointer;font:inherit;color:var(--tx-muted)}
.ln-mgmt[data-anker="ln"] .ln-struktur-info[aria-expanded="true"]{color:var(--akzent)}
.ln-mgmt[data-anker="ln"] .ln-struktur-vorschlag-z{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.ln-mgmt[data-anker="ln"] .ln-struktur-vorschlag-z>.btn-mini{min-height:var(--tap,44px)}
.ln-mgmt[data-anker="ln"] .ln-struktur-zuordnen>summary{display:inline-flex;align-items:center;min-height:var(--tap,44px);cursor:pointer;list-style:none}
.ln-mgmt[data-anker="ln"] .ln-struktur-zuordnen>summary::-webkit-details-marker{display:none}
.ln-mgmt[data-anker="ln"] .ln-struktur-weiter{align-items:center}
.ln-mgmt[data-anker="ln"] .ln-struktur-weiter>details[open]{flex:1 1 100%}
.ln-mgmt[data-anker="ln"] .ln-struktur-weiter>details>.rowbtns,.ln-mgmt[data-anker="ln"] .ln-struktur-weiter>details>.fns{margin-top:6px}
.ln-mgmt[data-anker="ln"] .ln-struktur-info-zu>summary{display:inline-flex;align-items:center;justify-content:center;min-width:var(--tap,44px);min-height:var(--tap,44px);cursor:pointer;list-style:none;color:var(--tx-muted)}
.ln-mgmt[data-anker="ln"] .ln-struktur-info-zu>summary::-webkit-details-marker{display:none}
.ln-mgmt[data-anker="ln"] .ln-struktur-weiter>.btn-mini,.ln-mgmt[data-anker="ln"] .ln-struktur-weiter>.linkbtn{min-height:var(--tap,44px)}
`;
