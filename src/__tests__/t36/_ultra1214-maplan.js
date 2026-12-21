// 14.12.2026 · ULTRA (mission 3, uploads → Zwilling, clé zwilling:uploads_verbunden_1214) — LES DEUX ENDROITS DE MaPlan.jsx
// où le LN déposé depuis le Plan rejoint les portes existantes (Glocke ln_eingereicht + Anforderung, via
// src/modules/zwillingZustand/uploadsVerbunden1214.js). Posés sur des lignes existantes (790 lignes, banc j1).
// Comme P18 / J1 / H1115 / ICS1122 / IST1130 : E1 ramène ces endroits, et SEULEMENT eux, à leur forme d'avant, puis juge
// le reste octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée. Chacun exactement 1 fois.
export const ULTRA1214_MAPLAN_TEXT = [
  { neu: " import { lnPlanVerbinden } from \"../zwillingZustand/uploadsVerbunden1214.js\";   // ULTRA 14.12 · zwilling:uploads_verbunden_1214 (AUS : rien)",
    alt: "", anzahl: 1 },
  { neu: "if(lnR.ok&&!lnR.wartet)lnPlanVerbinden({keys:tage.map(dd2=>lnKey(week.tag,lnForm.block,dd2)),meta,vorher:(lnState||{})[lnKey(week.tag,lnForm.block,tage[0])]||null});/* ULTRA 14.12 · zwilling:uploads_verbunden_1214 (AUS : rien) : Glocke ln_eingereicht + Anforderung, par les portes existantes ; posé sur la ligne du toast (790 lignes, banc j1) */",
    alt: "", anzahl: 1 },
];
