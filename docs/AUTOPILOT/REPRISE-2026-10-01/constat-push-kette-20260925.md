# Constat : la chaîne push du 25.09, et ce que les deux mondes en portent vraiment

Écrit le 01.10.2026 au titre du livrable ⑤ de la mission B2. C'est un CONSTAT avec sa
recommandation, pas une pose : rien n'a été appliqué à aucun monde pour l'écrire, et rien ne
doit l'être sans la décision de le propriétaire. Toutes les lignes ci-dessous sont des lectures
(SELECT) faites le 01.10 entre 09:45 et 10:05 UTC.

## Pourquoi ce dossier existe

La garde des migrations disait depuis le 25.09 que `20260925090000_push_kette_zustellung.sql`
était à 2 objets sur 19 dans les deux mondes. Personne ne l'a lu pendant six jours, parce que
cette ligne était la quatrième d'un rouge quotidien dont les trente-six autres étaient de la
dette de registre. C'est tout le sujet de la mission B2, et c'est corrigé par ailleurs ; ici,
on regarde ce que la ligne disait.

Précision utile avant d'aller plus loin : le « 2 sur 19 » était même optimiste. Les deux objets
présents étaient `notification_update_schutz` et `notification_upsert`, deux fonctions qui
existaient AVANT et que la migration ne fait que remplacer. De la chaîne push proprement dite,
rien n'était posé nulle part.

## Ce que chacune des deux migrations pose

`20260925090000_push_kette_zustellung.sql` (760 lignes) pose dix fonctions nouvelles
(`push_endpoint_erlaubt`, `push_geraet_eintragen`, `push_geraet_austragen`, `push_dispatch_tor`,
`push_faellige_beanspruchen`, `push_ergebnis_melden`, `push_uhr_melden`, `push_uhr_ticken`,
`push_kette_bereit`, `push_probe_anfordern`), la table `push_uhr` et sa RLS, une politique sur
`push_subscriptions`, deux index sur `notifications` et deux colonnes
(`push_subscriptions.zuletzt_bestaetigt_am`, `notifications.push_ergebnis`). Elle remplace en
outre `notification_upsert` et `notification_update_schutz`. Elle n'installe aucune extension
et ne planifie aucun appel : appliquée seule, elle ne pousse rien, `push_uhr.aktiv` valant faux.

`20260925090100_push_kette_die_uhr.sql` (38 lignes) ne pose ni fonction, ni table, ni RLS, ni
policy, ni index, ni colonne : elle installe `pg_cron` et `pg_net`, retire à `anon` et à
`authenticated` l'usage du schéma `net` que `pg_net` leur ouvre, puis planifie deux tâches, dont
`push-uhr` toutes les minutes sur `select public.push_uhr_ticken()`. Son effet ne se lit donc
pas dans le catalogue des objets, ce qui est la raison pour laquelle la garde la classe
UNBEKANNT, et c'est la mesure juste. Son en-tête dit lui-même qu'elle SUPPOSE la précédente.

## L'état mesuré, et il a changé pendant la mesure

Le 01.10 vers 09:45 UTC, aucune des deux n'était posée nulle part : zéro fonction `push_*`, pas
de `push_uhr`, ni `pg_cron` ni `pg_net`, dans les deux mondes.

Entre 09:50 et 10:01 UTC, une autre fenêtre les a posées, et elle les a posées CROISÉES. État au
moment où ces lignes s'écrivent (10:05 UTC) :

En production, `20260925090000` est posée en entier (ses dix fonctions répondent, `push_uhr`
existe, et les quatre portes d'écriture que la migration referme ont bien perdu leur droit
`EXECUTE` pour `authenticated`). `20260925090100` n'y est PAS : aucune extension `pg_cron` ni
`pg_net`, donc aucune horloge. La production porte la chaîne, sans ce qui la fait battre, ce qui
est exactement l'état que la migration elle-même décrit comme sûr et inerte.

Au staging, c'est l'inverse, et c'est le problème. `20260925090000` n'est TOUJOURS pas posée
(zéro fonction `push_*`, pas de `push_uhr`, et `notification_upsert` y porte encore `EXECUTE`
pour `authenticated`). Mais `20260925090100` l'est : `pg_cron` et `pg_net` sont installées, et
la tâche `push-uhr` est planifiée, active, toutes les minutes.

## Le défaut vivant, au staging, à l'heure où ceci s'écrit

La tâche `push-uhr` du staging tire toutes les minutes sur une fonction qui n'existe pas. Lu
dans `cron.job_run_details` : quatre tours, quatre échecs, le premier à 10:01:00 UTC, et le
message est sans ambiguïté, `ERROR: function public.push_uhr_ticken() does not exist`. Rien de
grave ne se passe (la tâche échoue proprement, elle n'écrit rien), mais le staging accumule une
ligne d'échec par minute, soit mille quatre cent quarante par jour, dans un historique que la
seconde tâche ne balaie qu'au bout de trois jours.

Deux choses méritent d'être dites sans être confondues. D'abord, le fait : une horloge tourne à
vide au staging. Ensuite, ce que je ne tranche pas : savoir si cette pose croisée est une erreur
d'ordre ou une étape voulue d'une fenêtre qui travaillait au même moment. Je ne l'ai pas
demandé, et je ne le devine pas.

## Ce que l'application attend déjà de cette chaîne

`src/modules/notifications/repository.js` appelle quatre de ces fonctions par RPC. Trois gestes
(`pushGeraetAbgleichen`, `deletePushSubscription`, `pushProbeAnfordern`) lèvent une erreur si la
fonction manque, ce qui veut dire qu'au staging l'activation de la cloche sur un téléphone
échoue aujourd'hui avec un message technique. Le quatrième, `istPushKetteBereit`, est écrit pour
survivre à une porte absente et rendre « pas prête », donc la carte « Benachrichtigungen » ne dit
jamais « aktiv » sur un doute, ce qui est le bon comportement et il n'y a rien à y changer.

## Recommandation

La chaîne push n'a pas été abandonnée : elle est écrite, elle est éprouvée par deux bancs du
dépôt (`src/__tests__/push-kette-uhr-pglite.test.js` et `push-kette-notify-tor.test.js`), elle
est appelée par l'écran, et elle vient d'être posée en production. Elle doit donc être posée, et
l'ordre compte.

Ce que je recommande, et que je ne fais pas : poser `20260925090000` sur le STAGING, où elle
manque, et la poser avant toute autre chose, parce que c'est elle qui crée la fonction que
l'horloge du staging appelle en vain depuis 10:01. Tant qu'elle n'est pas posée, la tâche
`push-uhr` du staging devrait être désactivée plutôt que laissée à échouer en boucle.

Pour `20260925090100` en production, c'est une décision de droit et pas une décision technique,
et elle revient à le propriétaire : cette migration installe deux extensions (`pg_cron` et `pg_net`) et
ouvre à la base le droit d'émettre des requêtes HTTP sortantes. Ce n'est pas un geste
d'instrument. Elle coûte par ailleurs mille quatre cent quarante petites transactions par jour,
ce que son propre en tête chiffre honnêtement.

Enfin, poser l'une sans l'autre reste sûr dans ce sens là seulement : la chaîne sans l'horloge ne
pousse rien, l'horloge sans la chaîne tourne à vide. L'inverse de ce qui a été fait ce matin.

## Ce qui reste ouvert, et pour qui

La pose sur le staging, la pose de l'horloge en production, et le sort de la tâche `push-uhr` qui
échoue en boucle au staging : trois décisions, toutes à le propriétaire, aucune prise ici.

Un quatrième point, hors chaîne push mais trouvé en la mesurant : au staging,
`notification_upsert`, `benachrichtige_profil`, `benachrichtige_mitarbeiter` et
`benachrichtige_rolle` portent encore `EXECUTE` pour `authenticated`, contre la migration du
17.07. C'est précisément ce que le point ① de `20260925090000` referme, et c'est donc une raison
de plus de la poser là bas. En production, cette porte est refermée depuis ce matin.
