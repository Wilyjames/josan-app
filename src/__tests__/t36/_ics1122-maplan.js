// M8 · nuit 22.11.2026 · n°753 (« Wecker laden » annule les UID de position d'avant, clé ics:alt_uid_bereinigung_1122, AUS)
// — LES 2 ENDROITS DE MaPlan.jsx : l'import de `buildICSWecker` (src/lib/woche.js) à la place de `buildICS`, et le
// téléchargement « Wecker laden » qui l'appelle. Sous AUS, buildICSWecker rend buildICS octet pour octet (banc du lot :
// src/__tests__/m8-ics-alt-uid-1122/ics-alt-uid-1122.test.js).
// Comme P18 / J1 / H1115 / NOMS-1 / ZED1118 / NUIT1121 / N72 / N148 : E1 ramène ces endroits, et SEULEMENT eux, à leur
// forme d'avant, puis juge le reste octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée.
// Chacun doit se trouver exactement 1 fois.
export const ICS1122_MAPLAN_TEXT = [
  { neu: "import { buildICSWecker, funktionAnzeige, geplanteSchicht, isAbsent, nextShifts, sakraOf } from \"../../lib/woche.js\";",
    alt: "import { buildICS, funktionAnzeige, geplanteSchicht, isAbsent, nextShifts, sakraOf } from \"../../lib/woche.js\";", anzahl: 1 },
  { neu: "downloadText(`Josan_Schichten_${slug(name)}.ics`,buildICSWecker(name,data,hinweise),\"text/calendar\");",
    alt: "downloadText(`Josan_Schichten_${slug(name)}.ics`,buildICS(name,data,hinweise),\"text/calendar\");", anzahl: 1 },
];
