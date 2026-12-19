// 19.12.2026 · I157 C2-HOMONYME-MA, fondu par I157c sous ma:sicht_nur_ich_1219 (src/modules/maHeute/nurIch1219.js, AUS : rien) — LES TROIS ENDROITS DE MaPlan.jsx où le Mitarbeiter
// ne se voit plus attribuer une case sans maId (l'import, la semaine `eins`, « nächste Schicht » `upcoming`). Posés sur des
// lignes existantes (aucune ligne ajoutée). Comme ULTRA1214 / P18 / J1 : E1 ramène ces endroits, et SEULEMENT eux, à leur
// forme d'avant, puis juge le reste octet pour octet contre la fixture — maplan-e1.json n'est PAS régénérée. Chacun 1 fois.
export const I157_MAPLAN_TEXT = [
  { neu: " import { nurIchAn, meineId, eigeneEinsaetze } from \"../maHeute/nurIch1219.js\";   /* I157c (19.12) */",
    alt: "", anzahl: 1 },
  { neu: "const eins=useMemo(()=>all.filter(e=>nurIchAn()?gleicherName(e.name,name)&&meineId(e.maId,me&&me.id):maeClientAn()?istMeineSchicht(e,me,name):gleicherName(e.name,name)),[all,name,me]);   /* I157c (ma:sicht_nur_ich_1219, AUS = rien) : AN, une case sans maId n est jamais la mienne */",
    alt: "const eins=useMemo(()=>all.filter(e=>maeClientAn()?istMeineSchicht(e,me,name):gleicherName(e.name,name)),[all,name,me]);", anzahl: 1 },
  { neu: "const upcoming=useMemo(()=>eigeneEinsaetze(nextShifts(data,name).filter(s=>!(abs&&isAbsent(abs,name,dayDate(s.monday,s.tag)))),me&&me.id),[data,name,abs,me]);   /* I157c : AN, idem pour « nächste Schicht » */",
    alt: "const upcoming=useMemo(()=>nextShifts(data,name).filter(s=>!(abs&&isAbsent(abs,name,dayDate(s.monday,s.tag)))),[data,name,abs]);", anzahl: 1 },
];
