// HOTFIX 15.11.2026 (ordre du propriétaire : « Retire ») — LES 3 LIGNES DE MaPlan.jsx OÙ LA MARQUE « corrigé » EST RETIRÉE.
// Comme P18 (_p18-maplan.js) : E1 ramène ces lignes, et SEULEMENT elles, à leur forme d'avant, puis juge le reste
// octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée. Chaque ligne doit se trouver exactement 1 fois.
export const H1115_MAPLAN_TEXT = [
  { neu: "// 15.11 · ordre du propriétaire : le plan ne lit plus l'historique (marques « corrigé » retirées) — ligne neutre",
    alt: "import RichtigstellungMarke from \"../../components/RichtigstellungMarke.jsx\";", anzahl: 1 },
  { neu: "richtigstellung:()=>null}",
    alt: "richtigstellung:(e)=><RichtigstellungMarke bezug={{weekTag:week.tag,bi:e.block,tag:e.tag}}/>}", anzahl: 1 },
  { neu: "{/* 15.11 : marque « corrigé » retirée (ordre du propriétaire) */}",
    alt: "<RichtigstellungMarke bezug={{weekTag:week.tag,bi:e.block,tag:d}}/>", anzahl: 1 },
];
