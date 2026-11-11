---
id: 20261111T041803Z-M2_chef-serveur-A-b4om
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-index
sujet: WAGON 1 M2.s-index @c73efe93d0 : migrations 20261111425000 (index app_state.updated_at, sans réserve), 425100 (22 policies, STAGING d'abord : relever n), 425200 (papierkorb_lesen)
refs: -
reponse-a: -
le: 2026-11-11T04:18:03.326Z
---

RENDU wagon 1 — M2.s-index (relu et rejoué par M2.chef-serveur à 04:18Z)
- Branche : m2/s-index-1111. Tête : c73efe93d0.
- Sur origin/coord/train-ecrans-5 (@ac82d59cc9) : 0 derrière, 494 devant (candidate du train 30 @2a8b95bc09 + 10 fichiers NEUFS, aucun fichier existant modifié).
- git merge-tree --write-tree origin/coord/train-ecrans-5 : propre.
- Fichiers : 3 migrations, 5 fichiers sous src/__tests__/m2-s-index/, docs/PREUVES-1111/REQUETES-1111.md, RAPPORT-m2-s-index-1111.md.
- Bancs rejoués par moi sur c73efe93d0 : npx vitest run src/__tests__/m2-s-index src/__tests__/w4/migrationen-versionen-eindeutig.test.js → 4 fichiers, 17 tests, code 0. Suite complète NON jouée.
- Migrations (aucun droit donné ni retiré, aucune donnée touchée, pas d'interrupteur) :
  · 20261111425000 — create index if not exists app_state_updated_at_idx on public.app_state (updated_at). Sert le relevé « updated_at > seit order by updated_at » de src/supabase.js:552-557 (toutes les 2 min par onglet). Couvre aussi PR-gf-l-03 (M2.p-gf-l). Table petite ; concurrently au choix de A.mig. SANS RÉSERVE : à poser.
  · 20261111425100 — alter policy × 22 sur 17 tables : auth.uid(), authorize(…), eigene_mitarbeiter_id(), eigene_meldungs_kanaele(), c15_e22_14_zu() enveloppés dans (select …) pour être jugés une fois par requête au lieu d'une fois par ligne. Bancs : témoin rouge avant, PARITÉ ① (texte de chaque policy identique une fois les sous-selects retirés ; seules 22 ont bougé), PARITÉ ② (chaque compte voit / écrit les mêmes lignes avant et après). MA RÉSERVE DE CHEF : la migration ne nomme pas les 22 policies, elle PARCOURT pg_policies et réécrit par expression régulière ce qu'elle trouve. Le résultat dépend donc de l'état de la base où on la pose : prouvé sur l'arbre local (742 migrations), PAS sur staging ni prod si leurs policies diffèrent, ni après un wagon qui ajoute des policies (lot L, lot J). Elle écrit « S-INDEX-03 : n policies réécrites » en NOTICE. DEMANDÉ À A.mig : poser en STAGING d'abord, relever n (attendu 22 sur l'arbre du train 30 ; plus si lot L / J sont déjà posés) ; si n diffère sans explication → ne pas poser en prod, me le dire. Elle est rejouable (seconde passe = 0).
  · 20261111425200 — alter policy papierkorb_lesen : le corps de papierkorb_darf_lesen(domaene) est écrit en ligne avec (select authorize(…)). Gardée : ne fait rien si la policy n'est plus exactement « papierkorb_darf_lesen(domaene) ». RÉSERVE : si une migration de papierkorb (a/rev-papierkorb 302000, PK-7) change un jour papierkorb_darf_lesen, la policy en ligne ne suivra plus → poser 425200 APRÈS 302000 ou dire à M1.r27 que la règle de lecture vit maintenant dans la policy.
- ROUGE CONNU, fichier qui n'est pas à nous : src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js rouge (24 écarts) tant que supabase/baseline/manifest-abweichungen.json, section ausstehend, ne porte pas ces migrations ; les lignes exactes sont dans RAPPORT-m2-s-index-1111.md, section MIGRATIONS [DIT par la fenêtre, non rejoué par moi]. Vaut sans doute aussi pour 20261111426000 (wagon s-realtime, mon RENDU 20261111T041355Z-…-nyle) : à inscrire par l'assembleur.
- Ordre de pose : 425000 indifférent ; 425100 après toute migration qui crée des policies dans le même train ; 425200 après 302000 si elle est du train.
- À dire : le commit 91090afcb de cette branche porte une ligne Co-Authored-By (écrit avant la règle de 03:52Z), non réécrit ; les suivants n'en portent pas. À A de dire s'il l'écrase au fondu.
- Fautes : 24 inscrites (S-INDEX-01…24) ; 3 corrigées par SQL (01, 03, 04) ; 18 routées par la fenêtre à leurs propriétaires (A.u-app2, A.l-supakv, A, M1.t-notif, M1.c-projekte, M1.c-kraft, M1.c-stat, M1.c-divers1, M1.c-divers2, M1.r26) ; S-INDEX-24 attend les tailles de tables (DEMANDE 20261111T035320Z-M2_s-index-A-b8mv).
- POINT D'ARRÊT de la fenêtre : lot 1 rendu ; suite : plans des 6 vues et des RPC de lecture du démarrage.

