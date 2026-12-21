// M3.css 18.11.2026 (ui:ze_team_desktop, ordre du propriétaire « optimiser le CSS pour le desktop ») — LES 2 ENDROITS
// DE MaPlan.jsx : l'import du lecteur de la clé et l'attribut (vide sous AUS) sur la carte « Zeiterfassung — mein Team ».
// Comme P18 / J1 / H1115 / NOMS-1 : E1 ramène ces endroits, et SEULEMENT eux, à leur forme d'avant, puis juge le reste
// octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée. Chacun doit se trouver exactement 1 fois.
export const ZED1118_MAPLAN_TEXT = [
  { neu: " import { zeTeamDesktopAttribute } from \"../zeitbefund/zeTeamDesktop.js\";   // M3.css 18.11 : ui:ze_team_desktop (AUS : rien)",
    alt: "", anzahl: 1 },
  { neu: "<div className=\"uk-karte no-print\" data-anker=\"ma-sakra-zeit\" {...zeTeamDesktopAttribute()}>",
    alt: "<div className=\"uk-karte no-print\" data-anker=\"ma-sakra-zeit\">", anzahl: 1 },
];
