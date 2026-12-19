// 19.12.2026 · I157 C2-HOMONYME-MA (clé fix:ma_nur_id_1219, AUS : rien) — LES TROIS ENDROITS DE MaPlan.jsx où le Mitarbeiter
// ne se voit plus attribuer une case sans maId (l'import, la semaine `eins`, « nächste Schicht » `upcoming`). Posés sur des
// lignes existantes (aucune ligne ajoutée). Comme ULTRA1214 / P18 / J1 : E1 ramène ces endroits, et SEULEMENT eux, à leur
// forme d'avant, puis juge le reste octet pour octet contre la fixture — maplan-e1.json n'est PAS régénérée. Chacun 1 fois.
export const I157_MAPLAN_TEXT = [
  { neu: " import { maNurIdAn, nurMitId } from \"../../lib/maNurId1219.js\";   /* I157 (19.12) */",
    alt: "", anzahl: 1 },
  { neu: "const eins=useMemo(()=>all.filter(e=>maNurIdAn()?gleicherName(e.name,name)&&nurMitId(e.maId,me&&me.id):maeClientAn()?istMeineSchicht(e,me,name):gleicherName(e.name,name)),[all,name,me]);   /* I157 (fix:ma_nur_id_1219, AUS = rien) : AN, une case sans maId n est jamais la mienne */",
    alt: "const eins=useMemo(()=>all.filter(e=>maeClientAn()?istMeineSchicht(e,me,name):gleicherName(e.name,name)),[all,name,me]);", anzahl: 1 },
  { neu: "const upcoming=useMemo(()=>nextShifts(data,name).filter(s=>(!maNurIdAn()||nurMitId(s.maId,me&&me.id))&&!(abs&&isAbsent(abs,name,dayDate(s.monday,s.tag)))),[data,name,abs,me]);   /* I157 : AN, idem pour « nächste Schicht » */",
    alt: "const upcoming=useMemo(()=>nextShifts(data,name).filter(s=>!(abs&&isAbsent(abs,name,dayDate(s.monday,s.tag)))),[data,name,abs]);", anzahl: 1 },
];
