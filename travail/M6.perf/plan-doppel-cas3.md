# Proposition de banc pour M4 — plan-doppel, cas ③ (M6.PERF, 06:25Z)
Une ligne : la même semaine envoyée deux fois avec la MÊME valeur (2ᵉ départ pendant que le 1ᵉʳ est au serveur) doit produire 1 seule écriture serveur (srv.n === 1) et aucune erreur.
Source : m4/hotfix-1115-plan-doppel-perf @a6c96a80cc, src/__tests__/hotfix-1115-plan-doppel/plan-doppel.test.js, cas ③ (double serveur CAS sur hash, 30 ms, helper zweimal()).
Constat : rouge sur 505f518d5d (2 écritures), et rouge aussi sur c46feaf0f4 (2 écritures, sans erreur). Le hotfix étant retiré (prod revenue à 505f518d5d, 06:14Z), ce cas reste ouvert. Rien à poser.
