# RAPPORT A.q-seed — 11.11 — P019-F7 (supabase/seed.sql + w4-rechte-einheit)

Branche `a/q-seed-1111`, partie de la candidate du train 30 (`2a8b95bc09`). `origin/coord/train-ecrans-5` est toujours à `ac82d59cc9` (train 30 pas encore en prod) : aucune fusion à faire.

## Fait
1. **P019-F7 corrigée** — `supabase/seed.sql:158-163` ne sème plus que `('administrator', 'rechte.write')` (465 lignes avant, 465 après). Le seed ajoutait aux migrations exactement deux lignes de `role_permissions` (1843 → 1845) : `geschaeftsfuehrung|rechte.write` et `teamleiter|rechte.write`.
2. **Banc neuf** `src/__tests__/w4/p019-f7-seed-rechte-write-nur-admin-pglite.test.js` (toutes les migrations, puis seed.sql) : ① `rechte.write` = Administrator seul après le seed, et `hat_recht('rechte.write')` faux pour GF et Teamleiter ; ② le seed n'ajoute AUCUNE ligne de `role_permissions` aux migrations.
3. **Banc `r32-feldprojektion-stammdaten-pglite` aligné sur la prod** (il était vert seulement grâce aux deux lignes fautives du seed) : `schreibrechte` tenu par `master` seul ; GF et Teamleiter refusés 42501 ; « Ganz-Ersetzen » : GF refusée, rien d'écrit, l'Administrator remplace. 279 tests avant, 279 après, aucun retiré, aucune borne montée.
4. **PATCH 02 d'A.q-dette** (bus `20261111T040739Z-A_q-dette-A_q-seed-2xrw`, ack fait) posé tel quel : `scripts/w4/rechte-saat.mjs` ligne 19, NACH_W4 + `material.miete_geld`, `antraege.vorschuss_betrag_sehen` (104 = 104 lignes). Commit séparé (`6992f0be9`), sans effet seul.

## Preuve : la correction ALIGNE le seed sur la prod, elle ne retire aucun droit réel
- seed.sql n'est pas une migration : il ne se pose jamais en prod.
- Prod = migrations seules. `supabase/migrations/20261028030100_w4_rechte_inhaber_entscheide.sql`, ④, lignes 51-55 : insère `('administrator','rechte.write')` puis `delete … where permission = 'rechte.write' and rolle <> 'administrator'` (décision Inhaber 27.10.2026, en-tête lignes 13-17 : « EXCLUSIVEMENT réservée à l'admin »).
- Mesuré dans PGlite, toutes les migrations sans seed : `rechte.write` → `["administrator"]` (témoin du banc p019-f7, vert avant comme après).
- La garde serveur `20261028030000_w4_rechte_einheit.sql:1442-1446` refuse déjà en prod (42501) tout changement de `schreibrechte` sans `rechte.write`.
- Donc aucun interrupteur AUS : rien n'est réduit pour un profil réel. Aucune migration.

## Décisions prises (PROTOCOLE §5)
- **r32-feldprojektion** est hors de ma liste de fichiers. Tranché : je le corrige dans le même wagon, parce que sans cela la correction du seed rend rouge un banc vert et qu'on ne saute aucun test ; le banc affirmait le contraire de la décision du 27.10. À relire par le chef.
- **w4-rechte-einheit** : inchangé. L'avertissement de rev-rechte (HORS-PERIMETRE §5) ne tient pas : ce banc joue le seed AVANT la W4 et tient le droit du Teamleiter de la migration `20260718990000_seed_config.sql:159-161`.
- **PATCH 02** : `scripts/w4/rechte-saat.mjs` n'a pas de propriétaire nommé et ne sert que w4-rechte-einheit ; je l'ai pris, en commit séparé que A peut retenir pour le train 32 (A.q-dette écrit « même train que le lot J »).

## Bancs (codes nus)
| banc | avant (candidate 2a8b95bc) | après |
|---|---|---|
| `w4/p019-f7-seed-rechte-write-nur-admin-pglite` | 3 rouges / 4, code 1 | 4/4, code 0 |
| `w4/w4-rechte-einheit-pglite` | 14/14, code 0 | 14/14, code 0 (aussi après PATCH 02) |
| `w4/r32-feldprojektion-stammdaten-pglite` | 279/279, code 0 | rouge 3 après le seed corrigé, puis 279/279, code 0 après alignement |
| 416 fichiers (lecteurs directs de seed.sql + `_pglite-dekor`/`_zurueck-welt` + tout `src/__tests__/w4`), `--maxWorkers=4` | — | 5536 tests, 5527 verts, 9 rouges dans 4 fichiers, code 1 |

Les 4 fichiers rouges, rejoués SEULS :
- `w4/r32-feldprojektion-stammdaten-pglite` : dû à ma correction → corrigé (ci-dessus).
- `w4/r34-kraftstoff-ein-schreiben-je-geste-pglite` (1 rouge), `w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite` (4 rouges), `bugs947/l15/josan-v2-001-app-state-rechte-serverseitig` (1 rouge, ⑥ : 121 lignes contre 122) : **déjà rouges sur la candidate nue 2a8b95bc** (mêmes comptes, code 1), sans rapport avec le seed. Les r34 attendent `app_state_eigen_schreiben` et reçoivent `app_state_eigen_schreiben_eintrag`. Non traités : pas mes fichiers ; à signaler à leurs propriétaires.

## Migrations
Aucune.

## Défauts trouvés, non corrigés
- Les 3 bancs déjà rouges sur la candidate (ci-dessus).

## POINT D'ARRÊT (relève demandée par A.chef-qualite)
- Tête : voir `git log -1` de `a/q-seed-1111` (commit de ce rapport, au-dessus de `6992f0be9`). Devant/derrière `origin/coord/train-ecrans-5` : 495/0 ; `git merge-tree --write-tree` propre (code 0, mesuré à b284c9cd0 ; à rejouer à la tête).
- **Reste à faire** :
  1. Jouer les **174 bancs** qui jouent le seed par un décor indirect (`_ma-schreiben.js`, `_r32.js`, …) et que la première liste n'avait pas : lancés, **interrompus par la relève, aucun résultat**. Liste : fermeture des imports depuis les fichiers de `src/__tests__` et `scripts` qui nomment `seed.sql` (hors `src/data`), moins les 416 déjà joués. Tout rouge : le rejouer seul, puis sur la candidate nue ; s'il vient du seed (banc qui supposait `rechte.write` chez GF/Teamleiter), l'aligner sur la prod comme r32-feldprojektion.
  2. Rejouer `git merge-tree --write-tree` à la tête, puis envoyer le **RENDU** à A.chef-qualite (bus + send_message). Pas encore envoyé.
- Fautes reçues non traitées : aucune (le seul message du bus, PATCH 02, est posé et acquitté).
- Note : le premier commit (`b284c9cd0`) porte une ligne Co-Authored-By, antérieure à la consigne ; non réécrit (aucun force-push). Les suivants n'en ont pas.
