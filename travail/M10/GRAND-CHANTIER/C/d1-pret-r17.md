# D1 « Abruf proposé à la Freigabe d'un LN » — tête finale prête pour K1 (M40-R17, 06.12)

Mission M3 (05.12 16:51Z, puis 17:34Z, 17:45Z, 19:34Z, 23:07Z, 23:21Z, 06.12 00:31Z) : mettre D1 sur la tête finale de C, faire la preuve 137,
les bancs, la build D70, pousser. Relecture : **K1**.

**Branche `m10/c-d1-abruf-1204` @ a436ae41f5** (poussée, avance rapide sur dbed22bbb7, merges seulement, aucun rebase).

## Preuve 137
**A — la tête contient** (merge-base --is-ancestor, vérifié) :
- la tête finale de C : `p8/c-sur-train27-1205` **c760c9b893** (GO RC) ;
- train27 **9deda9507b** et train25b **9d27783c78** (posés) ; l'int6 **f7dcc0fc8d** ; train25 9a974c34a3.

Ce que D1 change face à c760c9b893 : ses fichiers seulement, plus deux registres.
- `src/lib/lv/lnAbrufTabelle.js` ;
- ses 3 bancs : `src/lib/lv/__tests__/ln-abruf-vorschlag-1204.test.js`, `…-aus.test.jsx`, `src/__tests__/offenbach-circuit-1204/ln-abruf-vorschlag-1204-pglite.test.js` ;
- sa fiche `docs/schalter/projekte-ln-abruf-vorschlag-1204.md` ;
- une ligne dans `ETAT-CIBLE.md` ;
- `LIENS-LAUF-4.json` / `LIENS-PLAN.json` régénérés par générateur (TZ Berlin).

**B — recouvrement SQL** : **D1 n'a aucune migration**. La clé est client seule, aucune edge, aucun manifeste. Donc rien dans l'intervalle 201990–202100 (banc int7-kette ① adapté par P8).
- Les 3 migrations de C (202010 `ln_mail_verlauf_eintragen`, 202020 `ln_mail_buero_signiert`, 202030 `ln_nummer_ziehen` + `ln_nummer_zuordnen`) ont été comparées à :
  - les **7 d'int7** (202100…202140 `netz_plan_*`, 202210 `netz_signal_regler_waechter_tage`, 202220 `_mat_rg_positionen`, `netz_material_lage_an`, `netz_signal_regler_material_lage`) ;
  - les **17 de l'int6** (200300…201990, 101300) ;
  - **100930, 100940, 101100, 102200, 112300** ;
  - train25 et train25b n'apportent aucune migration.
- Résultat : **aucune fonction commune, aucune référence croisée, aucune table ni déclencheur touché par C**.
- md5 des fichiers de C (inchangés depuis le premier relevé) : 202010 `9dbce60e…`, 202020 `fbfae98d…`, 202030 `1fbad9e8…`.

**C — corps de base** : D1 ne redéfinit aucune fonction. Pour la tête, voici les deux fonctions que C redéfinit (corps de base tirés de la source 20261204000100, dernière définition) :
| fonction | base (000100) | C (202030) | inverse de C |
|---|---|---|---|
| `ln_nummer_ziehen(text,integer)` | `0bb105761915b2b5fa240ddb29b1a7d6` | `7d09db4773e579483720b52f5b8ab4d4` | `0bb10576…` = base |
| `ln_nummer_zuordnen(text,integer,integer,text)` | `5e49a5b0fc5006f43187a59bf2d55f86` | `40215276a26bb3333615c676a4b5bccb` | `5e49a5b0…` = base |
(L'inverse garde sa garde D43 C-4 en tête ; les corps rendus sont toujours la base à l'octet.)

## Fusions (toutes par merge)
- C c692460e37, prod 4673c252db, C 07257f7ae9 (C-4) ;
- C sur train25 78df0b5901, puis b018cd7460 (int6), puis b715f41bc6 (R-1 de RC), puis **c760c9b893** (train27).
- Conflits : registres seulement. Règle de M3 : hors D1 = texte de C.
  - ETAT-CIBLE.json = celui de C (323 entrées, 0 doublon (quelle, cle)) ;
  - ETAT-CIBLE.md = celui de C + la ligne D1, une fois ;
  - NACH de vertretung = celle de C ;
  - LIENS régénérés.
- **`src/modules/projekte/repository.js` = celui de C** : ligne Nachtrag de la prod B3, arbitrage M3 19:35Z. Non touchée par D1.
- Hérité, signalé : ETAT-CIBLE.md porte deux lignes `komm:antraege_ansicht` (l.27 et l.30), comme la prod. Pas touché.

## Contrôles sur a436ae41f5
- `kontrollen.mjs --pruefen` (TZ Berlin) : sortie **0** ;
- `db-manifest vergleich` : **0 écart** (3178 acceptés) ;
- **build D70** (les 4 `VITE_SUPABASE_*` à des valeurs factices) : sortie 0, **140 assets** (MAX_ASSETS 140), **0 référence de projet réelle** ; rien de dist/ commité.

## Bancs (`--maxWorkers=1`, flock, UTC puis Europe/Berlin)
Périmètre D1 et voisins : `src/lib/lv`, `src/modules/projekte` (dont lnVersand), `src/modules/ln`, offenbach-circuit, lauf4, ETAT-CIBLE / manifeste / NACH, les bancs des inverses (netz-p4, netz-p6, inverse-gardes-c4), int7-kette ; 929 fichiers listés (3416 fichiers de banc vus par vitest), 10221 tests.
- **UTC** : 9905 verts, 27 rouges, 289 sautés ; **Berlin** : 10186 verts, 29 rouges, 6 sautés.
- Rouges, classés :
  - **9 rouges VOULUS de C** (projekte et lnVersand : D1, D2b, D6a/b, D-C3-5/6/8 ×2/10), en UTC comme à Berlin. Ce sont les mêmes que la référence de P8 : D5 est vert, corrigé par la prod.
  - **Hérité, dépendant de l'horloge** : `tagesbericht/hotfix-zwilling-name-aus-1205` (18, UTC et Berlin).
    - Rouge aussi sur C c760c9b893, sur la prod train27 9deda9507b, sur train25b et sur train25 9a974c34a3.
    - **Prouvé dépendant de la date** : le même fichier, rejoué avec l'horloge simulée à 2026-12-05T20:00Z, fait 18/18 ; à 2026-12-06T01:00Z, 0/18. Un composant lit la date du jour malgré `HEUTE`.
    - **Signalé à M3** (banc de la prod, né rouge à minuit). D1 ne touche aucun fichier de tagesbericht.
  - **Attendus en UTC** : les 4 `lauf4/banc-*` exigent `TZ=Europe/Berlin`.
  - **Environnement et charge**, rejoués seuls avec un BANK_TMP propre, en UTC puis à Berlin : **3 fichiers, 118/118 chacun** :
    - `ln/hotfix-1113-register-v5-rendu-browser` (UTC : la build partagée /tmp/rech-v5-dist disparue entre deux passages) ;
    - `netz-eskalation-deckel` ⑤ et `zwilling-rejeu-reglage` R2 (mesures de temps, Berlin).
- **Aucun rouge causé par D1.**

## Clés à allumer après la pose
- `projekte:ln_abruf_vorschlag_1204` (client seule, livrée **AUS**). Elle se place après les clés de C, dans la liste ordonnée de P8 (15 clés, toutes AUS). GO M3 et accord de la propriétaire :
  `update public.app_config set value = value || '{"projekte:ln_abruf_vorschlag_1204":"an"}'::jsonb where key = 'read_from';`
  Retour : `update public.app_config set value = value - 'projekte:ln_abruf_vorschlag_1204' where key = 'read_from';`

## Ordre de pose
1. C c760c9b893 (migrations 202010 → 202020 → 202030 + edge ln-mail ; inverses dans l'ordre inverse), comme le prévoit le rapport de P8 ;
2. D1 : **front seul** (aucune migration). D1 contient C, donc poser D1 pose aussi le front de C.
