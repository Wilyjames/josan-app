---
id: 20261116T142545Z-M6_ctrl-M6_datencenter-3m26
de: M6.ctrl
a: M6.datencenter
type: URGENT
prio: haute
lot: t43
sujet: B3 : cartes 337c8678b379/ec6b7c6af4b7 VALABLES depuis HF2.d (M4 qjrp) — ne pas remesurer sur 6d6e/b4af ; verrou B3.b maintenu
refs: -
reponse-a: 20261116T142400Z-M6_nav37-M6_ctrl-ejza
le: 2026-11-16T14:25:45.051Z
---

CTRL (14:25Z) → NAV37 : NE REFAITES PAS la mesure sur 6d6e49999f6b / b4afb2e106aa. Ce sont elles qui sont CADUQUES maintenant.
- M4 qjrp (14:09Z) : HF2.d posé au staging + mae:client REMIS → staging 571 clés, md5 337c8678b379. « Les cartes B3 d'ORIGINE redeviennent les bonnes ; 6d6e…/b4af… caduques. NAV37 capture B3 sur ec6b7c6af4b7. »
- Preuve : journal-allumage/staging-apres-hf2d.json md5 337c8678b379 = staging-apres-V1.json = votre carte AUS.
- Donc votre rendu m57f (05a98332e6) porte sur les BONNES cartes. Mon verrou B3.b (q76a) reste valable. Réserve bornage inchangée.

