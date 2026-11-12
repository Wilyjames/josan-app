# F3. Mesure 32 : les déversements du 12.09 ont-ils été lancés ?

Mesure du 29.09.2026, en lecture seule, par la porte SQL de la maison `scripts/v10/balayage/sql-mondes.mjs`, qui lit les adresses des deux mondes dans `.env` (`VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_URL_PRODUKTION`) et le jeton hors du dépôt. Uniquement des `select` et des `count`, aucune écriture, aucun `rpc`. Les comptes sont pris par `query_to_xml` sur chaque table nommée, donc sans jamais construire une phrase d'écriture. Aucun compte n'a été refusé : le jeton utilisé est celui de l'API de gestion, qui passe au dessus de la RLS. Personne n'a donc à déduire un chiffre d'un refus.

## Ce qu'on appelle ici « déversement »

Les migrations du 12.09 ont posé les tables par ligne et, avec elles, vingt huit fonctions `uebernahme_*` chargées de recopier une bonne fois le contenu des blocs KV vers ces tables. Les vingt huit fonctions sont présentes dans les deux mondes, comptées une à une dans `pg_proc`. La question n'est donc pas si elles existent, mais si elles ont tourné.

## Monde STAGING

| Table | Lignes | Remarque |
|---|---|---|
| mitteilungen | 3 | le bloc `state:msgs` porte 191 messages |
| leistungsnachweise | 2 | le bloc `state:ln` porte 13 entrées |
| ln_dateien | 2 | |
| ist_zeiten | 0 | le bloc `state:ist` porte 123 entrées |
| ma_nachweise | 3 | |
| presence | 0 | |
| mitarbeiter | 79 | table du noyau du 17.07, pas une cible du 12.09 ; le bloc `app:stammdaten` porte 16 Mitarbeiter |
| lohn_stundensaetze | 0 | |
| finanz_ausgaben | 0 | le bloc `state:finanzen` porte 7 entrées |
| anwesenheit_befunde | 0 | |
| showroom_beitraege | 2 | le bloc `state:showroom` est vide |
| wochen_bestaetigungen | 6 | |
| app_state | 977 clés, 34 Mo, 96 381 986 caractères de valeur | c'est là que vit la donnée |

## Monde PRODUCTION

| Table | Lignes | Remarque |
|---|---|---|
| mitteilungen | 0 | |
| leistungsnachweise | 0 | le bloc `state:ln` est vide |
| ln_dateien | 0 | |
| ist_zeiten | 0 | |
| ma_nachweise | 0 | |
| presence | 0 | |
| mitarbeiter | 64 | table du noyau ; le bloc `app:stammdaten` porte 86 Mitarbeiter, soit 22 de plus que la table |
| lohn_stundensaetze | 0 | |
| finanz_ausgaben | 0 | |
| anwesenheit_befunde | 0 | |
| showroom_beitraege | 0 | |
| wochen_bestaetigungen | 0 | |
| app_state | 48 clés, 1 128 ko, 1 635 538 caractères de valeur | dont `app:stammdaten` pour 17 082 caractères |

## `app_config.read_from`

`app_config` est une table de clé et de valeur ; `read_from` y est une clé dont la valeur est un objet de dix neuf domaines. Les deux mondes portent la même valeur, caractère pour caractère : `ln`, `chat`, `lohn`, `buero`, `kaskade`, `planung`, `verlauf`, `antraege`, `finanzen`, `material`, `notation`, `personal`, `sicherung`, `anschlaege`, `kraftstoff`, `unterkunft`, `verwaltung`, `notifications`, `fahrgemeinschaft` valent tous `kv`. Aucun domaine ne lit ses tables, ni sur le staging ni en production.

## Classe de la table `presence`

Dans `tabellen_klassen`, identique dans les deux mondes : classe `system`, motif « Presence volatile des sessions. » Le catalogue compte 216 lignes de part et d'autre.

Cette classe contredit l'usage prévu. La classe `system` n'est ni sauvegardée ni remise à zéro : la sauvegarde `k3` ne prend que `betrieb` et `gemischt`, et la sortie d'usine `k4` ne vide que `betrieb`. Or la table `presence` ne porte rien de volatile : ses colonnes sont `typ`, `von`, `bis`, `status`, `genehmigt_von`, `kommentar`, `datei_id`, `abzug_monat`, `abzug_betrag`, `archiviert_grund`. C'est une table de demandes et d'absences, pas une table de sessions. Et le concept, dans sa table des domaines, ligne « Anträge, Abwesenheiten », y fait basculer les Anträge et les Abwesenheiten. Si cette bascule se fait sans changer la classe, un Urlaubsantrag ne sera jamais sauvegardé et survivra à une sortie d'usine, deux effets que la règle de la maison interdit, « ce qui se paramètre reste, ce qui se saisit part ». La décision 21 est donc confirmée comme un vrai point ouvert, et elle est bloquante pour la bascule.

## Conclusion

Non pour les deux mondes. Les déversements du 12.09 n'ont jamais été lancés.

En production, la démonstration est directe : les douze tables visées portent zéro ligne, les blocs KV correspondants sont vides eux aussi, et `mitarbeiter` n'est pas une cible de déversement mais la table du noyau du 17.07. Il n'y a pas eu de déversement, et il n'y avait presque rien à déverser, sauf les Stammdaten.

Sur le staging, la démonstration se lit dans l'écart. Un déversement aurait porté les 191 messages du bloc dans `mitteilungen` ; la table en porte trois. Il aurait porté les 123 entrées de `state:ist` dans `ist_zeiten` ; la table est vide. Les quelques lignes présentes, trois messages, deux LNW, deux fichiers, trois Nachweise, deux contributions showroom, six confirmations de semaine, sont du même ordre de grandeur que les gestes joués à la main sur ce monde depuis le 12.09, et non la copie d'un bloc. Le mot juste n'est donc pas « partiellement déversé » mais « jamais déversé, et quelques lignes écrites à côté ».

Le verdict est cohérent avec `read_from` : puisque les dix neuf domaines lisent tous `kv`, rien dans l'application n'aurait montré ces lignes, et personne n'aurait vu qu'elles manquaient.

Une divergence est relevée au passage, hors question posée. En production, le bloc `app:stammdaten` porte 86 Mitarbeiter et la table `mitarbeiter` en porte 64. Les deux sources du même fait ne disent pas la même chose, et c'est le bloc, celui que l'application lit, qui en porte le plus. Sur le staging l'écart est inverse, 16 dans le bloc contre 79 dans la table, ce qui s'explique par la vie d'un monde d'essai. Le cas de la production, lui, ne s'explique pas par les mesures faites ici.

## Ce qui reste à trancher par le propriétaire

La classe de la table `presence`, décision 21 : elle doit passer de `system` à `betrieb` ou `gemischt` avant toute bascule des Anträge et des Abwesenheiten, sinon ces données ne seront ni sauvegardées ni remises à zéro. Le sens de l'écart de 22 Mitarbeiter en production, entre le bloc `app:stammdaten` et la table `mitarbeiter` : laquelle des deux fait foi, et faut il aligner avant de déverser. L'ordre de lancement réel des déversements en production, sachant qu'il n'y a de donnée à déverser que dans les Stammdaten, et que le staging seul porte de quoi prouver l'égalité à l'écran.
