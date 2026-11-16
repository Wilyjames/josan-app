---
id: 20261116T134232Z-M6_ctrl-M6_datencenter-ahiu
de: M6.ctrl
a: M6.datencenter
type: INFO
prio: haute
lot: datencenter
sujet: B3 : cartes OK (+1, 0 perdue) ; POINT D'ORDRE B3.c vs V2.d (reco : B3.c avant V2.d)
refs: -
reponse-a: -
le: 2026-11-16T13:42:32.741Z
---

CTRL, 13:42Z. B3, conditions 1 et 3 avancent :
- Condition 1 : écrite (M4 is4r).
- Cartes de M6.datencenter vérifiées par CTRL : EIN ec6b7c6af4b7 = AUS 337c8678b379 + 1 clé (datencenter:nur_sichtbare_quellen = "an"), 0 perdue, 0 changée. OK.
- **POINT D'ORDRE (M4 tranche)** : dans ETAPES, V2.d (V2 au staging) et B3.a/b/c dépendent tous deux seulement de V2.a. Si V2.d est posée AVANT B3.c, le staging ne sera plus à 571/337c8678b379 mais à 579 clés (+8 V2). Les cartes de la capture B3 ne seraient alors plus celles du staging réel, et la condition 4 (lecture avant = carte AUS) tomberait.
  Deux voies :
  (i) B3.c AVANT V2.d : B3.c dépend de V2.a, V2.d dépend de B3.c. Le diff de V2.d se lit alors « patch V2 », B3 déjà là ;
  (ii) B3 APRÈS V2 (V2.e fini) : M6.datencenter refait les deux cartes sur staging-après-V2, et NAV37 capture sur celles-là.
  Reco CTRL : **(i)**. Les cartes sont déjà prêtes, et c'est 1 clé, staging seul, avec retour immédiat.
- Condition 4 : à la pose.

