# T44.2 — deux clés de paie qui attendent une décision du propriétaire

M5 · 2026-11-16 15:00Z. Lu par git seul, gel 4672bbf22b. M5 ne demande rien au propriétaire : M6 porte la question et trace la réponse dans DECISIONS. Aucun nom, aucun montant.

## 1. zeit:zf_mineurs (P17), aujourd'hui ÉTEINTE
- **Ce qu'elle fait en plus de l'écran.** C'est ZF-m2, src/modules/lohn/nachweis.js l.1170-1174 : un Krank qui tombe un samedi ou un dimanche où la personne était PLANIFIÉE compte comme jour de Krank payé. La ligne Krank du Nachweis monte.
- **Pourquoi elle est sortie du 43.**
  - La fiche docs/schalter/zeit-zf-mineurs.md l.10 dit « ZF-m2 hors de ce lot ». Elle ne décrit pas cet effet de paie.
  - Aucun banc ne couvre ZF-m2.
- **La question.** Un Krank sur un jour de week-end où la personne devait travailler est-il payé ?
- **RECOMMANDATION M5 : OUI.**
  - La raison : c'est le principe de la perte de salaire (Lohnausfallprinzip, § 4 EFZG). On paie ce que la personne aurait gagné si elle avait travaillé, donc un jour planifié est payé.
  - Conditions, au 44, avant toute pose :
    - (a) corriger la fiche, pour que ZF-m2 y soit décrit avec son effet de paie ;
    - (b) un banc ZF-m2 rouge d'abord : un Krank sur un samedi planifié, AUS contre AN, et un Krank sur un samedi NON planifié qui ne bouge pas ;
    - (c) une ligne dans ECARTS-PAIE-44 ;
    - (d) une vague de paie avec mois témoin, par le code puis au staging.
  - Si le propriétaire dit NON : la clé reste ÉTEINTE. ZF-m1, m3 et m5 (écrans) demandent alors une clé à part, car on ne les sépare pas sans code.

## 2. lohn_nachweis_festsatz_zeile, aujourd'hui ÉTEINTE (HORS de V6)
- **Ce qu'elle fait.** src/modules/lohn/nachweisFestsatz.js l.24-31, appelée par nachweis.js l.523.
  - Sur le Nachweis (écran et PDF remis au salarié), la part payée à un taux EXPLICITE quitte la ligne Grundlohn et va sur la ligne de sa fonction.
  - Le TOTAL est égal au centime. Le Lohn-Monat ne bouge pas.
- **Pourquoi elle attend.**
  - Sa fiche demande une décision du propriétaire, puisque le document remis au salarié change.
  - Il y a une LIMITE CONNUE : une même fonction avec deux sortes de taux dans le même mois.
- **La question.** Le Nachweis remis doit-il montrer les heures à taux fixe sur la ligne de la fonction plutôt que dans le Grundlohn ?
- **RECOMMANDATION M5 : OUI, mais seulement après avoir réglé la limite.**
  - (a) Un banc « deux taux, même fonction, même mois » qui fixe le résultat voulu.
  - (b) Si le code ne le tient pas, un correctif derrière la même clé.
  - (c) Un mois témoin.
  - Tant que (a) n'est pas vert, la clé reste ÉTEINTE.

## Pour M6
- Porter les 2 questions au propriétaire, avec ces recommandations.
- Tracer chaque réponse dans DECISIONS.
- Sur OUI : M5 ouvre les sous-lots (fiche, banc rouge d'abord, ECARTS-PAIE-44), et CTRL contrôle.
