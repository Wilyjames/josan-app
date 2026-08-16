# TEST-ULTIME — OPTIMISATIONS v5.4

Ce document complète, sans remplacer, les corps des TESTS 1..100, les chaînes K0..K12 et les axes A1..A15.

## O1 — PASS intelligent, jamais aveugle

Le verdict métier reste `PASS-JOUE`.

Chaque PASS possède en plus un état de fraîcheur :

- `FRESH` : vient d'être rejoué en production sur le build courant ;
- `VALID` : preuve antérieure toujours valable, car aucune dépendance de sa preuve n'a changé ;
- `STALE` : une dépendance a changé ; le PASS n'est plus utilisable tant qu'il n'est pas rejoué ;
- `RESERVE` : injouable honnêtement, avec raison et condition de levée.

Un worker neuf ne rejoue pas un PASS `FRESH/VALID` dont l'empreinte est encore valide.
Un PASS `STALE` entre dans `RETEST-QUEUE.md`.

## O2 — Empreinte de preuve

Chaque PASS enregistre :

- unité (TEST / K-HINGE / AXE-SONDE / RETEST) ;
- commit et build chargés ;
- profils traversés ;
- écrans/URLs pivots ;
- fonctions/modules réellement traversés ;
- faits métier autoritaires utilisés ;
- empreinte des fichiers sources pertinents ;
- référence de preuve écran ;
- date de mesure.

L'empreinte sert uniquement à savoir si une preuve ancienne reste valable. Elle ne remplace jamais le jeu à l'écran initial.

## O3 — Impact Graph

`IMPACT-GRAPH.md` décrit les liens :

`fonction/fait -> écrivains -> événements -> consommateurs -> écrans -> TESTS -> KETTEN -> AXES -> invariants`

Après tout correctif, les nœuds touchés invalident automatiquement les PASS dépendants et alimentent la file minimale de re-test.

## O4 — Re-test minimal dirigé par impact

Après une correction, le set minimal est :

1. le scénario qui a cassé ;
2. la charnière précédente si elle existe ;
3. la charnière suivante si elle existe ;
4. un consommateur latéral du même fait ;
5. un smoke du module modifié ;
6. tout invariant global atteint ;
7. tout TEST/K/AXE explicitement relié dans l'Impact Graph.

Dédupliquer la file. Ne jamais relancer toute la campagne sans impact démontré.

## O5 — State Diff

Pour toute action critique qui modifie plusieurs domaines :

- capturer `BEFORE` ;
- exécuter le geste réel ;
- capturer `AFTER` ;
- lister `EXPECTED_CHANGES` ;
- lister `UNEXPECTED_CHANGES`.

Un effet latéral non attendu est un défaut même si l'écran principal paraît correct.

## O6 — Correlation ID

Chaque chaîne K utilise un identifiant stable :

`P-K<k>-YYYYMMDD-NNN`

Tous les objets créés pour cette chaîne sont reliés à ce Correlation ID dans `TEST-DATA.md`.
Quand l'application ne possède pas de champ de corrélation, le registre externe maintient le mapping des vrais IDs métier.

Le but est de prouver que le même fait traverse les modules, pas seulement que des valeurs similaires existent.

## O7 — Invariants de conservation

Six invariants transversaux :

1. `MONEY` — aucun euro perdu, créé ou doublé ;
2. `MATERIAL` — stock initial + entrées - sorties + retours = stock final ;
3. `TIME` — une heure réelle n'est ni perdue ni comptée deux fois ;
4. `IDENTITY` — un objet/personne réel garde une identité cohérente entre modules ;
5. `STATUS` — un même objet ne peut pas être actif ici et annulé ailleurs sans transition explicite ;
6. `SINGLE_SOURCE` — un fait calculé possède un moteur autoritaire ; les consommateurs lisent ce résultat au lieu de le recalculer indépendamment.

Chaque chaîne et chaque correctif indique quels invariants il touche.

## O8 — Détection des doubles moteurs de calcul

`DATA-LINEAGE.md` documente chaque fait critique :

`fait -> source autoritaire -> écrivain(s) -> consommateurs -> calculs secondaires`

Deux moteurs indépendants pour le même fait sont une alerte jusqu'à preuve qu'ils calculent des concepts différents.

## O9 — Pool P-* réutilisable

`TEST-DATA.md` contient les objets P-* contrôlés et réutilisables.

Un objet de fixture peut être réutilisé si :
- son état est connu ;
- sa remise à l'état de départ est réversible ;
- aucune vraie donnée ne dépend de lui ;
- la chaîne précédente est fermée.

Éviter de créer des centaines de doublons inutiles.

## O10 — NO-REENTRY / idempotence métier

Pour toute action à effet de bord qui peut raisonnablement être rejouée :

`commande 1 -> effet 1`
`même commande / retry -> toujours effet 1, jamais effet 2`

Contrôler en particulier :
paiement, approbation, notification, stock, confirmation, import, upload, retry offline.

## O11 — Event-to-Effect

`EVENT-EFFECT.md` trace les événements critiques :

`geste écran -> commande -> écriture -> événement/trigger -> consommateur -> écran aval`

Une fonction correcte sans déclencheur réel reste un défaut.

## O12 — CHAOS-LIGHT

Les pannes sont injectées de façon réversible côté client/instrumentation, jamais en cassant un vrai service partagé.

Sondes autorisées si sûres :
- offline ;
- latence contrôlée ;
- annulation d'une requête ;
- réponse 401/500 simulée au bord client ;
- réponse hors ordre ;
- retry après timeout ;
- upload interrompu.

Une sonde = une perturbation. Toujours restaurer l'instrumentation dans le même tick.

## O13 — Flaky detector

Si, sans changement pertinent de build/état, la même preuve alterne PASS/FAIL :

- incrémenter le compteur dans `FLAKY.md` ;
- ne pas appeler cela PASS stable ;
- à 2 divergences : `FLAKY_INVESTIGATION_REQUIRED` ;
- chercher race condition, mauvais wait, mauvais objet, réseau, service worker, temps réel ou instrumentation.

Un retry heureux n'efface jamais l'échec précédent.

## O14 — Performance par budget, pas par impression

`PERFORMANCE-BUDGETS.md` contient les budgets.

Ordre d'autorité :
1. budget explicite du Wortlaut ;
2. budget déjà documenté par le produit ;
3. à défaut, baseline mesurée et datée sur le même environnement.

Ne jamais inventer un seuil métier silencieusement.
Comparer les mêmes gestes, mêmes données et même viewport.

## O15 — Couverture du Wortlaut

`WORTLAUT-COVERAGE.md` relie :

`clause -> TEST -> KETTE -> AXE -> fonctions -> écran -> preuve -> dernier commit`

A15 ne peut fermer tant qu'une clause réellement applicable est :
- non mappée ;
- non jouée ;
- ou en réserve non documentée.

## O16 — Gate final mécanique

`audit-v5-state.ps1` est un garde supplémentaire, pas une source métier.
Il doit signaler avant DONE :
- PASS stale ;
- re-test ouvert ;
- ligne ABDECKUNG vide ;
- clause Wortlaut non traitée ;
- flaky bloquant ;
- invariant ouvert ;
- chaîne/axe/test encore ouvert.

Un script vert ne crée pas un PASS-JOUE. Il empêche seulement une clôture administrative prématurée.


## O17 — Browser continuity entre workers

Le contexte Claude et le contexte navigateur sont volontairement découplés.

- un worker Claude peut mourir/repartir à chaque tick ;
- le serveur Playwright MCP `josan-playwright` reste long-lived ;
- il utilise `--shared-browser-context` ;
- son profil persistant est `%LOCALAPPDATA%\JosanAutopilot\browser-profile` ;
- un nouveau worker réutilise les onglets/session existants avant de naviguer ;
- il ne se reconnecte pas uniquement parce que le worker est neuf ;
- aucun worker parallèle ne doit démarrer un deuxième navigateur sur le même profil.

Si le serveur Playwright lui-même redémarre, le profil persistant sert de reprise.
Si l'authentification Josan est perdue malgré cela, DPAPI est le fallback.

Une perte/recréation de l'instrument navigateur n'est jamais à elle seule un défaut métier Josan.
