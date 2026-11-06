# PREUVE-HYGIENE — relecture adverse LAUF 4, lot « hygiène base »

Date : 06.11.2026. Aucune connexion prod ni staging. Aucune donnée personnelle, aucun secret.

## Cible
- Branche `coord/hygiene-base`, tête relue **5b3d92f69** (= ea4108171 + 1 commit doc seul, `HYGIENE-BASE.md` +17 lignes). Base 0da52d588.
- `git diff 0da52d588 ea4108171 | git patch-id --stable` = **09ebd12c3fd0**d43e… (conforme à l'annonce).
- Fichiers : 1 doc, 3 scripts de mesure (requêtes seules), 3 bancs, 4 migrations. Aucun fichier client (App.jsx, roles.js, styles.js inchangés).
- 20260912155000 : blob 3abbfa1fb, identique à l'octet à b1213da9f. (Le numéro « 20261106155000 » de la consigne n'existe pas : c'est 20260912155000.)

## Bancs
| Contrôle | Résultat |
|---|---|
| bancs du lot sur la tête | 3 fichiers, 27/27 verts |
| mêmes bancs sans les 4 migrations (base) | 3 rouges (ordre 155000) + h6 en échec de beforeAll, 16 sautés ; p8 vert sur les deux (caractérisation, aucun code client) |
| `npm run test:db` (tête) | 825/825 |
| `liens.mjs --plan --controle` | 0 |
| `refus-motif-leer.mjs` | 0 |
| ESLint `src/__tests__/hygiene-base/` | 0 |
| `npm run build` | 0 |
| invariants | App.jsx 22520 (src/legacy/), roles.js 1901, styles.js 21440 |
| merge-tree contre 78c7a3e0d | propre (arbre 64d41e03d) ; contre 0da52d588 : propre |
| collision de numéros dans 78c7a3e0d | aucune (dernière : 20261105090200) |

## Sondes du relecteur (pglite, chaîne entière, les 3 fichiers joués deux fois)
- R1 triggers d'app_state : 52 avant, 52 après, mêmes noms, mêmes états. OK.
- R2 les 3 fonctions : `security definer`, `search_path=public, pg_temp`. OK.
- R3 **ROUGE** : `kv_auch_im_bucket` marque une clé dont l'objet de bucket a une taille différente (KV 4 o, objet 99 o → marquée).
- R4 **ROUGE** : échéance proposée d'une table sans date : posée au 01.01.2026, réécrite à date du jour + 90 à l'inventaire suivant.
- R5 deux appels de chaque fonction dans une seule transaction : OK (tables temporaires on commit drop).
- R6 grosses clés : 30 × 1,4 Mo (42 000 050 o) copiées en 85 ms, md5 à parité, second passage 0 copie (84 ms) ; marquage + inventaire 13 ms. Les fonctions ne font que SELECT sur app_state (AccessShareLock, aucun verrou de ligne).
- R7 app_state (clé, valeur, updated_at) identique après les 3 fonctions en mode réel. OK.

## Mutants SQL du relecteur (banc h6, 16 cas)
13 tués / 16 : m1 sans garde md5, m2 inventaire réécrit entscheidung, m3 sans marquage « absent », m4 la référence se marque doublon, m6 orphelins hors kv-dateien, m7 substr décalé, m8 et m9 écriture à blanc, m10 règle public, m11 grant select authenticated, m13 référence = la plus récente, m14 usage du schéma à public, m15 md5 tronqué.
Survivants :
- m5 sans `revoke … from anon, authenticated` sur speicher_befund_markieren : le décor pglite n'a pas les default privileges de Supabase, donc le cas « authenticated refusé » ne prouve pas le droit en prod (le code, lui, est juste).
- m12 sans `set search_path` : non couvert.
- m16 le marquage réécrit entscheidung d'un constat encore présent : non couvert (le banc ne vérifie la décision que sur un constat disparu).

## Constats
- MAJEUR : 20261106150320:122 (et en-tête :25). `kv_auch_im_bucket` ne compare pas la taille, alors que l'en-tête dit « même nom et même taille » et que ce motif désigne les candidates à la future purge du KV. Scénario : en mode dual, une écriture KV réussit et l'upload du bucket échoue ; l'objet du bucket est périmé, mais la clé est marquée « candidate ». Une purge décidée sur cette table perdrait la seule copie à jour. Correction : ajouter `and coalesce((o.metadata->>'size')::bigint, -1) = f.octets` (au mieux, comparer le sha256). Sans effet tant qu'aucune purge n'existe : à corriger avant toute décision de purge, pas avant la pose.
- MINEUR : 20261106150300:107/110. Pour une table sans date (regel 'keine'), `frist_vorschlag = coalesce(v_datum, v_jetzt::date) + 90` est réécrit à chaque passage mensuel : l'échéance glisse toujours de 90 jours et n'arrive jamais. Garder la première échéance (`coalesce(a.frist_vorschlag, excluded.frist_vorschlag)`) ou partir de erstmals_gesehen.
- MINEUR : trous du banc (m5, m12, m16, ci-dessus).
- MINEUR (pose) : `db push --include-all` pose TOUTES les migrations locales absentes de l'historique distant. Lancer d'abord `--dry-run` et vérifier que la liste est exactement 155000, 150300, 150310, 150320.
- INFO : cron passe de 10 à 11 tâches actives (aufbewahrung-inventar, le 3 du mois à 04:17 UTC, inventaire seulement) ; à mettre à jour dans les relevés de cron.
- Compatibilité avec le client 0da52d588, avant et après la pose : aucun objet lu ou écrit par le client n'est modifié (nouveau schéma archiv, 3 fonctions réservées à service_role). 155000 ne fait rien sur une base qui a déjà la table.
- Aucun DELETE de données ; aucun droit existant retiré (archiv est un schéma neuf : aucune migration antérieure ne le crée).

## Verdict
**ACCEPTÉ** (tête 5b3d92f69 ; contenu de code = ea4108171). Le Majeur est à corriger avant toute décision de purge du KV, pas avant la pose.
