// ============================================================
//  HOTFIX 14.12.2026 ① (hotfix:anzeige_1214) — le bandeau du haut dans la charte de l'app.
//  Actif seulement avec la classe .off-premium, que OfflineLeiste ne pose que la clé allumée ;
//  AUS : aucune règle ne touche rien. Bleu nuit, filet doré, texte crème, boutons compacts.
//  Pas de px sauf les filets 1px ; tailles de l'échelle --fs-*. Écrit en tout dernier pour l'emporter.
// ============================================================
export const OFF_PREMIUM_CSS = `
.off-leiste.off-premium{background:linear-gradient(135deg,#101722 0%,#1B2740 60%,#233350 100%);
  color:var(--nacht-elfenbein,#F6F0E0);border-bottom:1px solid rgba(201,165,92,.55);
  padding:calc(.6rem + env(safe-area-inset-top)) 1rem .6rem;gap:.35rem .8rem;
  font-size:var(--fs-sm);line-height:1.45;box-shadow:0 .35rem 1.1rem rgba(16,23,34,.32)}
.off-leiste.off-premium b{color:var(--nacht-gold,#C9A55C);font-weight:800}
.off-leiste.off-premium .off-punkt{width:.5rem;height:.5rem;background:var(--nacht-gold,#C9A55C)}
.off-leiste.off-premium>span{min-width:0}
.off-leiste.off-premium .off-alt{color:var(--nacht-dunst,#B9C2D0);opacity:1}
.off-leiste.off-premium .off-wartend,.off-leiste.off-premium .off-fremd{margin-left:0}
.off-leiste.off-premium .off-halt{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .6rem;margin-left:0;flex:1 1 100%}
.off-leiste.off-premium .off-halt>span:first-child{flex:1 1 12rem;min-width:0;color:var(--nacht-creme,#EFE6CE)}
.off-leiste.off-premium .off-btn{margin-left:0;padding:.3rem .85rem;border-radius:99rem;border:1px solid rgba(201,165,92,.75);
  background:rgba(201,165,92,.12);color:var(--nacht-creme,#EFE6CE);font-weight:700;font-size:var(--fs-xs);line-height:1.25;
  white-space:nowrap;min-height:2.25rem}
.off-leiste.off-premium .off-btn:hover:not(:disabled){background:rgba(201,165,92,.24)}
.off-leiste.off-premium .off-btn.off-verwerfen{border-color:rgba(239,230,206,.35);background:transparent;color:var(--nacht-dunst,#B9C2D0)}
@media (max-width:37.5em){.off-leiste.off-premium{font-size:var(--fs-xs);padding:calc(.5rem + env(safe-area-inset-top)) .8rem .5rem}}
@media print{.off-leiste.off-premium{display:none}}
html[data-off] .maapp .mx-top{top:var(--off-h)}
@media (max-width:63.9375em){html[data-off] .maapp .mx-team.mx-team-sakra,html[data-off] .maapp .mx-team.mx-team-gruppe{top:var(--off-h);height:auto;padding-top:0}}
html[data-off] .maapp .ma-c2-hote.ma-c2-fix{top:var(--off-h)}
html[data-off] .maapp .ma-c2-hote .mx-sheet{max-height:min(90%,calc(100% - var(--off-h)))}
html[data-off] :is(.maapp .modal-bg,body:has(.maapp)>.modal-bg){top:var(--off-h)}
html[data-off] :is(.maapp .modal-bg,body:has(.maapp)>.modal-bg)>.modal{max-height:min(92svh,calc(100svh - var(--off-h) - 1rem))}
`;

//  Posée dans <head> une fois, au premier rendu du bandeau la clé allumée (modèle smart/zieleStil.js) :
//  la grande feuille styles.js reste intouchée (garde-fous de lignes et d'ordre). AUS : rien n'est posé.
export const OFF_PREMIUM_STIL_ID = "off-premium-1214";
export function offPremiumStilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  try {
    if (!doc || !doc.head || doc.getElementById(OFF_PREMIUM_STIL_ID)) return false;
    const s = doc.createElement("style"); s.id = OFF_PREMIUM_STIL_ID; s.textContent = OFF_PREMIUM_CSS; doc.head.appendChild(s); return true;
  } catch { return false; }
}
