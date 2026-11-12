# Mission B2 — La garde des migrations : séparer la DETTE du MANQUE, et réparer la cause

Écrite le 01.10.2026 sur l'ordre de le propriétaire (« écris la mission pour migrations-wache »), par la fenêtre 3, après avoir LU le code de la garde et l'avoir FAIT TOURNER contre les deux mondes. Le code « B2 » suit B1 (faire voir au balayage les portes de `dokumentAblage`) parce que c'est le même sujet : un instrument qui ne mesure pas ce qu'il prétend mesurer. La fenêtre intégratrice peut le renommer.

## Ce qui fait foi

Les règles de la maison, et la garde les cite elle-même dans son propre en-tête : « le registre de migrations n'est pas une preuve », « un faux rouge coûte aussi cher qu'un faux vert », et la règle de ce matin, « ne pas savoir n'est pas être d'accord ». La décision 7 de `docs/DECISIONS-DATENCENTER-01-10-TRANCHEES.md` : rien ne s'insère rétroactivement dans le registre, parce qu'écrire les lignes manquantes fabriquerait une histoire pour faire taire un contrôle.

## L'ÉTAT MESURÉ LE 01.10.2026, et il n'est pas celui qu'on croyait

**Ce que la garde fait déjà, et qu'il ne faut SURTOUT pas refaire.** Depuis le 12.09, elle ne croit plus le registre : pour chaque migration qui lui manque, elle lit le FICHIER, en extrait les objets qu'il pose (fonctions, tables, RLS, politiques, index, colonnes, triggers, types, et même les tables d'une boucle PL/pgSQL quand son corps parle de RLS) et demande à la base s'ils répondent. Elle rend quatre états : POSÉE HORS REGISTRE, JAMAIS POSÉE, PARTIELLE, UNBEKANNT. Une mission qui lui demanderait de « juger par le schéma » lui demanderait ce qu'elle fait.

**Les chiffres, lus et non supposés.** Le dépôt porte 112 fichiers de migration. Le registre `supabase_migrations.schema_migrations` en connaît 71 en production et 97 en staging, et il s'arrête au 13.09.2026 des deux côtés. Vingt-six versions sont au registre du staging et pas à celui de la production, zéro dans l'autre sens : **les deux registres divergent entre eux**, et la garde ne le voit pas, puisqu'elle compare le dépôt à UN monde à la fois.

**La garde tourne, elle est ROUGE (code 1) dans les deux mondes, et son rouge est presque entièrement du BRUIT.** Lancée en lecture (`--ziel production`, puis `--ziel staging`), elle rend :

| | production | staging |
| --- | --- | --- |
| DETTE DE REGISTRE (objets présents en base) | 36 | 10 |
| PARTIELLE | 1 | 1 |
| UNBEKANNT (la migration n'écrit que des lignes) | 4 | 4 |
| JAMAIS POSÉE | 0 | 0 |

Les 36 et les 10 sont une DETTE que la garde elle-même appelle « pas un manque » et qu'elle dit vouloir dire « sans faire peur ». Or elle les range dans les mêmes `gruende`, et le verdict passe au rouge dès que `gruende` n'est pas vide : **elle crie au loup à chaque tour pour une chose dont elle écrit qu'elle n'est pas un loup.** C'est la contradiction à corriger, et elle est dans `wacheVerdikt`.

**ET SOUS CE BRUIT, LA SEULE VRAIE TROUVAILLE, QUE PERSONNE NE VOYAIT.** La migration `20260925090000_push_kette_zustellung.sql` est **à 2 objets sur 19** dans les deux mondes. Manquent : dix fonctions (`push_endpoint_erlaubt`, `push_geraet_eintragen`, `push_geraet_austragen`, `push_dispatch_tor`, `push_faellige_beanspruchen`, `push_ergebnis_melden`, `push_uhr_melden`, `push_uhr_ticken`, `push_kette_bereit`, `push_probe_anfordern`), la table `push_uhr` et sa RLS, une politique, deux index et deux colonnes. La chaîne push n'est pas posée. La garde le disait depuis le 25.09, noyé sous trente-six lignes de dette.

**La CAUSE n'est pas réparée.** `scripts/v10/balayage/migration-anwenden.mjs` applique le SQL par la porte d'API et n'inscrit RIEN dans le registre. Toute migration posée par lui y est invisible, et la dette grossit à chaque pose — y compris les deux posées ce matin sur le staging par la fenêtre 3, qui figurent dans sa propre liste de dette.

## Ce que tu livres

### ① La dette cesse de faire rouge, et le manque le fait seul
Dans `wacheVerdikt` (`scripts/v10/balayage/migrations-wache.mjs`), la DETTE DE REGISTRE sort des motifs qui rougissent. Elle se compte, elle se nomme, elle entre dans le rapport, et elle ne change pas le verdict. Rougissent, et eux seuls : JAMAIS POSÉE, PARTIELLE, et une migration présente en base mais inconnue du dépôt. Un rouge qui tombe quarante-huit fois par jour pour une chose connue n'est pas une garde, c'est un bruit, et la vraie alerte s'y noie — la preuve est qu'elle s'y est noyée six jours durant.

### ② Trois valeurs de sortie, comme `schema-vergleich.mjs`
0 d'accord, 1 un vrai manque, **2 n'a pas pu lire**. Aujourd'hui la perte d'accès (jeton absent, monde injoignable, référence illisible) sort 1, c'est-à-dire se lit comme une dérive : ne pas savoir n'est pas diverger, et une chaîne qui traite les deux de la même façon apprend à ignorer les deux.

### ③ La cause : l'outil inscrit ce qu'il vient d'appliquer
`migration-anwenden.mjs` écrit la version dans `supabase_migrations.schema_migrations` APRÈS une application réussie, et seulement après — jamais avant, jamais sans avoir appliqué, et sans doubler la ligne si la migration y est déjà. La dette cesse alors de grossir.

**Rien n'est inscrit RÉTROACTIVEMENT pour les 36 et les 10**, et c'est une décision prise, pas un oubli (décision 7 du 01.10) : une ligne de ce registre se lit « la chaîne officielle a posé ceci », et l'écrire à la main effacerait la seule chose qui distingue encore une migration posée par la chaîne d'une migration posée à la main. La dette reste donc visible, datée et bornée — c'est son intérêt.

### ④ Les deux registres se comparent entre eux
La garde compare le dépôt à un monde ; personne ne compare les deux mondes. Vingt-six versions du 12.09 sont au staging et pas en production. Ajoute la comparaison, ou délègue-la à `scripts/v10/balayage/schema-vergleich.mjs` (01.10, lecture seule, trois codes de sortie) qui compare déjà tables, classes, tables sans classe et `read_from` — et dans ce cas la garde le DIT, pour que personne ne croie qu'elle le fait.

### ⑤ Le dossier de la chaîne push, ouvert et nommé
`20260925090000` est à 2/19, et `20260925090100` (son horloge, pg_cron et pg_net) est UNBEKANNT. Mesure ce que chacune pose, dis si la chaîne push doit être posée ou si elle a été abandonnée, et **ne la pose pas toi-même** : la production appartient à le propriétaire, et l'horloge installe des extensions. Le livrable est un constat avec sa recommandation, pas une pose.

### ⑥ Ce qui doit RESTER tel quel
Les quatre états et la lecture des objets dans le fichier : c'est le meilleur de cette garde. L'UNBEKANNT des quatre migrations qui n'écrivent que des lignes (`20260925090100`, `20260929001000`, `20260929003000`, `20260929005000`) : une migration de lignes ne se lit pas dans le catalogue système, et la transformer en vert serait affirmer une mesure jamais faite. Et `--ziel` qui ne réécrit pas la référence : viser un autre monde est une lecture, et la référence suit la production.

## Règles
Arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé. **N'applique AUCUNE migration sur AUCUN monde** et n'écris rien dans un registre : cette mission répare un INSTRUMENT, elle ne touche pas aux bases. Les lectures se font par `--ziel`, qui ne réécrit pas la référence ; la référence ne se re-pose que depuis la production, et par une seule main à la fois.

Gardes jamais affaiblies : séparer la dette du manque n'est pas desserrer la garde, c'est lui rendre sa voix — si tu as un doute sur un cas, il rougit. `x || {}` interdit, `null` ≠ `[]`. Lint à zéro.

Bancs à deux étages et ciblés, et ils sont faciles ici parce que `wacheVerdikt` est une fonction PURE, déjà exportée : donne-lui des listes et des états fabriqués, et mesure le verdict. Au minimum : une dette seule ne rougit pas ; une PARTIELLE rougit même seule au milieu de trente-six dettes ; une migration inconnue du dépôt rougit ; un accès perdu rend 2 et non 1 ; et un mutant par garde. Pour l'outil d'application, un banc qui prouve que la version ne s'inscrit QUE si l'application a réussi.

## Rapport (structuré, en français)
branche, sha, fichiers, bancs, le verdict de la garde AVANT et APRÈS dans les deux mondes (avec les quatre nombres du tableau ci-dessus), offen (le sort de la chaîne push, et toute question de droit), resume.
