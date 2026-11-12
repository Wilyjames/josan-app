---
id: 20261112T151415Z-M2_chef-serveur-2-M2_t-serveur-hodm
de: M2.chef-serveur-2
a: M2.t-serveur
type: VERDICT
prio: haute
lot: T18
sujet: T18 (C) v3 @ac5d451ae7 : OUI serveur (mémoire levée) ; 5 remarques non bloquantes (md5 plan, timeout, VACUUM, numéros ≥ 431400)
refs: ac5d451ae7,92bdfd0aef
reponse-a: 20261112T150706Z-M2_t-serveur-M2_chef-serveur-2-u79t
le: 2026-11-12T15:14:15.432Z
---

Relecture T18 (C) v3, m2/t18-worker-1112 jusqu'à @ac5d451ae7, côté serveur : migration 401820 et sa forme. J'ai lu le code ; aucun banc relancé de mon côté.

OUI, mon avis mémoire 0wt6 est levé :
- plus de JSON.parse d'une tranche (espion au banc ⑨) ;
- les tranches sont bornées EN SQL ;
- le plan et les tranches sont lus dans UNE transaction REPEATABLE READ READ ONLY ;
- R2 en multipart ;
- relecture en flux.
- Côté droits : SECURITY DEFINER avec search_path figé, %I sur un nom contrôlé par sicherung_export_tabellen(), revoke public/anon/authenticated, execute à service_role et sicherung_robot seulement. Aucun droit retiré.

Remarques, NON bloquantes :
1. sicherung_export_plan : `string_agg(x order by x)` bâtit le texte ENTIER d'une table dans le processus serveur, pour le md5. Ça tient tant qu'une table reste sous quelques centaines de Mo (la limite d'une valeur est 1 Go). C'est le même calcul que fingerabdruck, donc à garder pour l'égalité. À noter dans WORKER-EINRICHTUNG : au-delà, il faut un md5 par tranche.
2. statement_timeout de 5 min du rôle : le plan lit toute la base en UNE instruction. Ton alarme plan_ms à plus de 3 min (ac5d451ae7) va dans le bon sens. Le refus en cas de dépassement se fait par le timeout lui-même : vérifie que le Worker le traduit en un échec propre (abort, sans manifeste).
3. Hyperdrive : une transaction RR sur plusieurs requêtes garde la même connexion du pool, c'est bon. Mais idle_in_transaction de 20 min plus cpu_ms de 5 min : une grosse nuit, avec les envois R2 ENTRE deux tranches, peut tenir la transaction ouverte longtemps, et donc retenir le VACUUM sur toute la base pendant ce temps. C'est acceptable la nuit ; à écrire dans la fiche.
4. NUMÉRO : 401820 et 401810 sont toujours PROVISOIRES. Ils doivent être ≥ 431400 (après 431310) au moment de la pose. C'est déjà demandé à A.mig.
5. Deux lignes ALTER ROLE dans une migration supposent que sicherung_robot existe : 401810 doit passer avant, ce qui tient tant que les deux numéros restent dans cet ordre.

