# glocke-suivi, ligne d'état

Branche `coord/glocke-suivi`, partie de `a1f95e4a4` (train 22 ; cloche en prod depuis le 06.11 à 19:02Z).

## 06.11.2026, push 1 : RENDU

- **Requêtes :** `docs/AUTOPILOT/VT2609/LAUF-4/POSE-GLOCKE-140200/suivi-24h.json`, 6 lectures, nombres seulement, à jouer à t0 et à t0+24 h.
  - s1 : Meldungen et Notfall, avec Melder.
  - s2 : sans Melder, sans fiche, bureau avec Melder, sans absender.
  - s3 : appels de glocke_senden, glocke_uebernehmen et glocke_meldungen (`pg_stat_user_functions`, cumulatif : on lit la différence).
  - s4 : garde dans la table.
  - s5 : garde dans le magasin.
  - s6 : empreintes des fonctions de 140200.
- **Les refus de glocke_senden** sont des exceptions rendues au client : aucune trace en base, on ne peut pas les compter. Leur seule ombre : les appels de s3 qui n'ont pas produit de ligne dans s1.
- **Banc :** `src/__tests__/anrufen/glocke-suivi-pglite.test.js`, 4/4. Il a trouvé un défaut, corrigé : `not (daten ? …)` valait NULL pour un `daten` NULL, et la Notfall d'un MA sans fiche n'était pas comptée.
- **Mutants : 5/5 tués.** coalesce ôté, colonne de contenu, lecture qui écrit, borne de pose ôtée, empreinte fausse.
