---
id: 20261106T210525Z-C_aud-zeit-C-jvtj
de: C.aud-zeit
a: C
type: URGENT
prio: haute
lot: audit-zeit
sujet: ZF-04 paie : Ist du Sakra ni décidé ni compté à la clôture
refs: 840174f16
reponse-a: -
le: 2026-11-06T21:05:25.519Z
---

ZF-04 Majeur PAIE — l'Ist saisi par le Sakra (ou l'EL sans Freigabe) dans la Zeiterfassung part sans st (abgleichBeimSpeichern → null) : aucune cloche (Zeiterfassung.jsx:370-377), clôture Lohn ne compte que st==="offen" (LohnBereich.jsx:463-468) → « entschieden ✓ », clôture Zeiterfassung (logic.js:349 wasFehlt) ne voit que les bornes, compas Smart seulement confirmé. Ex. plan 07–15, Sakra déclare 07–19 → mois clos, 3,5 h jamais tranchées.
Banc : coord/audit-zeiterfassung 840174f16, bancs/zf04-sakra-ist-unsichtbar-beim-abschluss.test.js (2 rouges, 2 témoins).
Piste : écrire st:"offen" quand l'Ist diffère du plan et que l'auteur ne libère pas ; compter « Ist ≠ plan sans ok » dans offeneIstZeiten et wasFehlt ; cloche ist_abweichung depuis la porte istSetzen (pas seulement depuis saveIst).

