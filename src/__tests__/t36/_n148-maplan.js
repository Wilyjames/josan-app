// M8.ma · nuit 21.11.2026 · lot n°148 (rôle Sakra et « LN fehlt » jugés au maId, clé ma:sakra_maid_1121, AUS) — LES 6
// ENDROITS DE MaPlan.jsx : l'import de `sakraBinIch` / `istIchZelle` (src/lib/sakraMaId.js), les 4 lecteurs du Sakra
// (sakraHeute, « Du bist Sakra », gestes du jour, darfLn) et l'équipe du Sakra (Anwesenheit). Sous AUS, chacun rend
// exactement `gleicherName(…)` d'avant (banc du lot : src/__tests__/m8-nuit-1121/sakra-maid.test.js).
// Comme P18 / J1 / H1115 / NOMS-1 / ZED1118 / NUIT1121 / N72 : E1 ramène ces endroits, et SEULEMENT eux, à leur forme
// d'avant, puis juge le reste octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée.
// Chacun doit se trouver exactement 1 fois.
export const N148_MAPLAN_TEXT = [
  { neu: " import { sakraBinIch, istIchZelle } from \"../../lib/sakraMaId.js\";   // n°148 (clé AUS)",
    alt: "", anzahl: 1 },
  { neu: "if(!sak||!sakraBinIch(sak,{eins:all,block:e.block,tag:e.tag},name,me&&me.id))continue;",
    alt: "if(!sak||!gleicherName(sak.name,name))continue;", anzahl: 1 },
  { neu: "{sak&&(sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)",
    alt: "{sak&&(gleicherName(sak.name,name)", anzahl: 1 },
  { neu: "{isToday&&sak&&sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)&&!abwT",
    alt: "{isToday&&sak&&gleicherName(sak.name,name)&&!abwT", anzahl: 1 },   // alignement (M3 q9r8) : la garde extérieure est sakraBinIch (une personne renommée garde ses gestes)
  { neu: "x.tag===d&&!istIchZelle(x,name,me&&me.id));",
    alt: "x.tag===d&&!gleicherName(x.name,name));", anzahl: 1 },
  { neu: "const darfLn=!sak||sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id);",
    alt: "const darfLn=!sak||gleicherName(sak.name,name);", anzahl: 1 },
];
