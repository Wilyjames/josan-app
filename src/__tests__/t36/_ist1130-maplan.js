// 30.11.2026 · Istzeit Lohn → Mitarbeiter (m3/istzeit-lohn-ma) — LES ENDROITS DE MaPlan.jsx où la carte « Ist » dit
// « vom Lohn korrigiert » (Deine Meldung: hh:mm–hh:mm) et ferme la saisie d'une case geprüft (maRecht.maZeitFehler).
// Affichage seul (src/modules/zeitbefund/maLohnSicht.js). Comme P18 / J1 / H1115 / ICS1122 : E1 ramène ces endroits,
// et SEULEMENT eux, à leur forme d'avant, puis juge le reste octet pour octet contre la fixture de la base —
// maplan-e1.json n'est PAS régénérée. Chacun doit se trouver exactement 1 fois.
export const IST1130_MAPLAN_TEXT = [
  { neu: " import { maIstLage, VOM_LOHN_KORRIGIERT, MA_IST_GEPRUEFT_LESEN } from \"../zeitbefund/maLohnSicht.js\";   // 30.11 : Istzeit Lohn → MA (affichage seul)",
    alt: "", anzahl: 1 },
  { neu: "const lage=maIstLage(rec,{name});/* 30.11 : « vom Lohn korrigiert » + case geprüft en lecture seule (maZeitFehler), affichage seul ; posé sur la ligne de abwIst (790 lignes, banc j1) */",
    alt: "", anzahl: 1 },
  { neu: "{lage&&lage.korrektur&&<span className=\"wchip amber\" data-anker=\"ma-ist-lohn-korrigiert\">{tt(VOM_LOHN_KORRIGIERT)} · {tt(lage.korrektur.text)}</span>}",
    alt: "", anzahl: 1 },
  { neu: "{lage&&lage.geprueft?<span className=\"fns\" data-anker=\"ma-ist-geprueft\">{tt(MA_IST_GEPRUEFT_LESEN)}</span>:<button className=\"linkbtn\"",
    alt: "<button className=\"linkbtn\"", anzahl: 1 },
  { neu: "{istOpen[e.id]?tt(\"schließen\"):tt(\"Zeiten erfassen\")}</button>}",
    alt: "{istOpen[e.id]?tt(\"schließen\"):tt(\"Zeiten erfassen\")}</button>", anzahl: 1 },
  { neu: "{istOpen[e.id]&&!(lage&&lage.geprueft)&&(()=>{",
    alt: "{istOpen[e.id]&&(()=>{", anzahl: 1 },
];
