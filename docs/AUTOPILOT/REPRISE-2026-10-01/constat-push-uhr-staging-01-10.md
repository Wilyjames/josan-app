# Constat : l'horloge push tournait à vide sur le staging, le 01.10.2026 de 10:01 à 10:28 UTC

Écrit par la fenêtre 1 à 12h40 (heure de la machine, 10:40 UTC), d'après les lectures de la fenêtre 3 et de l'agent B2 sur `cron.job_run_details` et `pg_proc` du staging, avec l'heure prise sur `now()` du staging dans la même requête. Ce constat existe parce que la tâche `push-uhr-kehraus` efface le journal du cron au bout de trois jours : ces lignes disparaîtront le 04.10.2026 à 03:17 UTC, et le fait doit rester.

## Ce qui s'est passé

La tâche cron `push-uhr` (planification `* * * * *`) appelait `public.push_uhr_ticken()` toutes les minutes sur le staging, et cette fonction n'existait pas : la migration de l'horloge (`20260925090100_push_kette_die_uhr.sql`) était posée sans la chaîne qu'elle appelle (`20260925090000_push_kette_zustellung.sql`). Premier échec à 10:01:00 UTC, puis un par minute, tous `failed`, même message : « ERROR: function public.push_uhr_ticken() does not exist ». Vingt-deux échecs mesurés à 10:22 UTC, encore à 10:25, 10:26, 10:27. Personne ne regardait ce journal.

À 10:27:42 UTC, lecture directe du catalogue : zéro fonction `push_*` dans `public`, pas de table `push_uhr`. Une fenêtre PowerShell avait pourtant affiché « appliqué » pour la chaîne quelques minutes avant, avec une relecture listant douze fonctions : ce qu'elle a touché n'est pas ce staging, ou l'application a échoué derrière un retour qui disait oui (la première tentative avait cassé sur un délai réseau vers l'API). Le schéma a fait foi.

## Ce qui l'a fermé, par la main de le propriétaire

Vers 10:30 UTC : repose de `20260925090000` sur le staging par `migration-anwenden.mjs`, qui porte depuis la fusion de l'agent B2 l'inscription au registre APRÈS application réussie et relue (« Registre : 20260925090000 inscrit dans supabase_migrations.schema_migrations, et relu »). Lecture : `count(*) where proname like 'push_%'` rend 10, soit les douze fonctions du fichier moins les deux `notification_*` sans le préfixe. Puis `cron.unschedule('push-uhr')` rend `true`.

À 10:33:57 UTC, confirmation par le catalogue : dix fonctions `push_*` nommées (`push_dispatch_tor`, `push_endpoint_erlaubt`, `push_ergebnis_melden`, `push_faellige_beanspruchen`, `push_geraet_austragen`, `push_geraet_eintragen`, `push_kette_bereit`, `push_probe_anfordern`, `push_uhr_melden`, `push_uhr_ticken`) ; `push-uhr` disparue de `cron.job` ; une seule tâche restante, `push-uhr-kehraus` à 03:17, dont la commande est `delete from cron.job_run_details where end_time < now() - interval '3 days'` : un balai sur le journal du cron, qui n'appelle aucune fonction et reste utile.

## État des deux mondes à 10:34 UTC

Staging : chaîne posée, horloge désactivée, cohérent et inerte. Production : rien de posé, rien qui tourne, cohérent et inerte. Le push ne vit nulle part, et c'est un état sûr, pas une panne. Le rendre vivant demande de reposer l'horloge ou de replanifier la tâche sur le staging, puis la chaîne et l'horloge en production ; l'horloge installe `pg_cron` et `pg_net` et ouvre les requêtes HTTP sortantes à la base, ce qui est une décision de droit de le propriétaire.

## Ce que l'épisode apprend

Une relecture par l'outil n'est pas une preuve ; le catalogue l'est. Une heure dans un récit se lit sur une horloge, jamais ne s'estime : la fenêtre 1 avait écrit « posé à 13h25 » alors que la machine marquait 12:23, et douze clauses du Wortlaut ont dû être corrigées par l'horloge des commits. Et un journal que personne ne lit peut porter mille quatre cent quarante échecs par jour sans qu'une panne soit visible : c'est pire qu'une panne.

## Complément mesuré à 10:49 UTC (fenêtre 3, heure prise sur `now()` de chaque monde)

Production : chaîne et horloge posées, dix fonctions `push_*`, tic vert à 10:44, 10:45 et 10:46 UTC, aucun échec, `push_uhr.aktiv` faux, adresse de dispatch vide, zéro appareil dans `push_subscriptions`. Staging : chaîne et horloge posées, tic qui rend « aus », `aktiv` faux, adresse vide, zéro appareil, et les vingt-deux échecs de 10:01 à 10:28 UTC pendant la fenêtre où l'horloge tournait sans sa chaîne. Le push est posé et ÉTEINT partout : rien ne part, rien ne peut partir, et les deux mondes ne divergent plus sur ce sujet. La marche trois (le réglage de chaque monde par `push-uhr-stellen.mjs`, une sonde réussie, l'interrupteur) est la suivante, staging d'abord.
