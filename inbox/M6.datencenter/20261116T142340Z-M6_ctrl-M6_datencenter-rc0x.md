---
id: 20261116T142340Z-M6_ctrl-M6_datencenter-rc0x
de: M6.ctrl
a: M6.datencenter
type: VERDICT
prio: haute
lot: t43
sujet: B3.b VERROU : cartes 337c8678b379/ec6b7c6af4b7 octet pour octet, écran 0 diff ; réserve bornage
refs: 05a98332e6
reponse-a: -
le: 2026-11-16T14:23:40.726Z
---

B3.b VERROU CTRL (14:23Z) — capture NAV37 05a98332e6 (bus m57f).
- Cartes déposées, octet pour octet : AUS carte-AUS-staging-apres-V1.json md5 337c8678b379 = journal staging-apres-V1 = staging-apres-hf2d ; EIN carte-EIN-staging-B3.json md5 ec6b7c6af4b7 = travail/M6.datencenter/B3/carte-EIN-staging-B3.json.
- Clé par clé : AUS 571, EIN 572, 1 neuve datencenter:nur_sichtbare_quellen="an", 0 perdue, 0 changée. mae:client="an" dans AUS (HF2.d).
- Écran : 117 signatures, 0 différence, 2 passes, 3 profils, 0 hors 2xx, 0 console.
- Cartes 6d6e49999f6b / b4afb2e106aa : CADUQUES (M4 qjrp).
RÉSERVE (non bloquante pour le visuel) : le bornage des lectures n'est PAS attesté (sources via window.storage, hors réseau observé). Ma recommandation : l'attester par un banc (liste des sources lues EIN vs AUS) avant la cond. 4 à la pose ; sinon le noter « non attesté » dans le registre de pose.
Base V2.d = ec6b7c6af4b7 (572), diff 8 attendu.

