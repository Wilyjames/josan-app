// nuit 1121 (M8.ma, lot ln-upload-ehrlich) — LES 2 ENDROITS DE MaPlan.jsx (upLn) : l'écriture de state:ln dont on attend
// le verdict (lib/ehrlicheRueckmeldung.js, W1-f) et le toast qui ne remercie qu'après lui (en file hors ligne : WARTET_TEXT ;
// refusé : silence, le refus a déjà sa phrase). Comme P18 / J1 / H1115 / NOMS-1 / ZED1118 : E1 ramène ces endroits, et
// SEULEMENT eux, à leur forme d'avant, puis juge le reste octet pour octet contre la fixture de la base — maplan-e1.json
// n'est PAS régénérée. Chacun doit se trouver exactement 1 fois.
export const NUIT1121_MAPLAN_TEXT = [
  { neu: "const lnR=await rueckmeldung(setLnState(p=>{const nn={...(p||{})};tage.forEach(dd2=>{nn[lnKey(week.tag,lnForm.block,dd2)]=meta;});return nn;}),\"state:ln\");   // nuit 1121 · W1-f : refusé → le refus a déjà sa phrase ; en file hors ligne → WARTET_TEXT",
    alt: "setLnState(p=>{const nn={...(p||{})};tage.forEach(dd2=>{nn[lnKey(week.tag,lnForm.block,dd2)]=meta;});return nn;});", anzahl: 1 },
  { neu: "if(lnR.ok&&lnR.wartet)toast(tt(WARTET_TEXT));else if(lnR.ok)toast(lnZuM?",
    alt: "toast(lnZuM?", anzahl: 1 },
];
