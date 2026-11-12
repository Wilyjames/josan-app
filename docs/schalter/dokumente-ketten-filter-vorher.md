# Interrupteur · Les chaînes d'un Mitarbeiter, jugées seulement pour les ids demandés · `read_from["dokumente:ketten_filter_vorher"]`

> M2.fautes-serveur, 12.11.2026, branche `m2/ketten-500-1112` (base prod `c502a3e5b3`).
> Migration `20261112431340_m2_dokumente_ketten_filter_vorher.sql` (numéro à confirmer par A.mig).
> **Ce document ne bascule rien.** Seul A bascule : staging d'abord, puis prod.

## 1. La faute (prod)
Le 12.11 à 15:51:04Z, `POST rpc/dokumente_ketten_der_ids` a rendu un 500 à une session Mitarbeiter. C'était un SQLSTATE 57014, soit le statement timeout de 8 s.

Ce que M2 a lu en prod (lecture seule) :
- `state:dokumente` fait 6,4 Mo et porte 638 têtes ;
- tous les « stands » sont à la version : c'est donc le chemin rapide qui est pris ;
- `pg_stat_statements` donne une moyenne de 2570 ms et un max de 7954 ms. C'est un défaut de structure, pas un accident.

La cause : pour une session MA restreinte (`e16_01` EIN), la fonction passe à `dokumente_ma_wurzeln` **toutes** les têtes, quels que soient les ids demandés.
- Chaque tête est jugée : cellule de planning, période, et `dokumente_ma_beteiligt`.
- `dokumente_ma_beteiligt` parcourt `umlauf`, `unterschriften` et `sammelverantwortlicher`, avec `app_state_ma_namensschluessel` pour chaque élément.
- Le coût est donc proportionnel à toutes les fiches, et non aux chaînes demandées.

## 2. Valeur
| `app_config.read_from ->> 'dokumente:ketten_filter_vorher'` | Effet |
|---|---|
| absente / toute valeur ≠ `"ein"` (`an`, `true`, `EIN`…) | **AUS** : le corps de 20261103171000 (banc ③) |
| `"ein"` | **EIN** : avant `dokumente_ma_wurzeln`, on ne garde que les têtes (ou fiches) des racines demandées |

## 3. Ce qui change sous EIN
**Rien dans la réponse.** Elle est égale, octet pour octet, à celle sous AUS (banc ①), sur une matrice de 96 cas :
- MA restreinte et non restreinte, et bureau ;
- ids vides, null, inconnus, à elle (par plusieurs voies), à d'autres, versions, mélange, 80 ids ;
- chemin des têtes ET chemin du blob.

La raison : `dokumente_ma_wurzeln` juge chaque fiche **seule**, et son résultat est ensuite croisé avec les racines demandées. Le filtre utilise la même expression de racine, `coalesce(nullif(wurzel, ''), id)`.

**Le coût**, mesuré en PGlite sur 638 fiches riches (5,8 Mo) :
- chemin des têtes : 267 → 57 ms par appel ;
- chemin du blob : 376 → 130 ms par appel.

Ce qui reste, c'est surtout `dokumente_ma_kaesten`, la lecture des semaines, nécessaire au jugement.

Les sessions du bureau et du MA non restreint ne passent pas par ce code : rien ne change pour elles. Aucun droit, aucune lecture et aucune donnée ne sont touchés.

## 4. Basculer et revenir (A seul)
Ordre : staging, sonde, prod, sonde. Le serveur lit l'interrupteur à chaque appel.

**Sonde** (lecture seule) :
```sql
select (select value->>'dokumente:ketten_filter_vorher' from public.app_config where key='read_from') as schalter,
       (select count(*) from pg_proc where proname = 'dokumente_ketten_filter_vorher_an') as migration
```
- AVANT : `schalter` = null, `migration` = 1. Si `migration` = 0 : **NE PAS ALLUMER**.
- APRÈS : `pg_stat_statements` de `dokumente_ketten_der_ids`. La moyenne doit tomber (attendu : plusieurs fois moins).

**Allumer** :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('dokumente:ketten_filter_vorher', 'ein') where key = 'read_from'
```

**Revenir** :
```sql
update public.app_config set value = value - 'dokumente:ketten_filter_vorher' where key = 'read_from'
```

## 5. Preuves
- `src/__tests__/m2-ketten-500-1112/ketten-filter-vorher-pglite.test.js` : 3/3. Sans la migration, ② et ③ sont rouges. 5 mutants sont tués :
  - une seule racine gardée, sur les têtes puis sur le blob ;
  - le filtre retiré, sur les têtes puis sur le blob ;
  - « an » accepté comme EIN.
- `ketten-der-ids-prod-groesse-pglite.test.js` : la décomposition du temps (mesure).
- `ketten-der-ids-500-pglite.test.js` : aucune entrée limite ne donne une classe que PostgREST rend en 500.
- Bancs voisins verts : lot-b, lot-b2, lot-f, r3638, ext17, w4, e4, e7, m2-s-chantier ; m02 (entrée `ausstehend` 431340).
- Réécriture DÉCLARÉE de `src/__tests__/lot-b/_lotb.js`, sans aucune assertion touchée : dans le monde sans le lot B, 431340 n'est pas jouée, comme LOS_B2, parce qu'elle redéfinit une fonction du lot B.
- Hors de cette fiche : `dokumente_ma_koepfe_lesen` (moyenne 339 ms en prod) juge aussi toutes les têtes. C'est voulu, puisqu'elle liste toutes les chaînes du MA. À regarder séparément si besoin.

## 6. Suite : 431420 « une fois » (M2.chef-serveur-2, 12.11.2026 ; numéro A.mig, ex-431345 dans l’en-tête du fichier)
- **Prod (M2, lecture seule)** : 22:33:56Z, `rpc/dokumente_ketten_der_ids` → 500 à 22:34:04.978Z (≈ 8 s, statement timeout), AVEC « ein ». Donc 431340 ne suffit pas.
- **Cause** : sous « ein », l'argument de `dokumente_ma_wurzeln` est bien filtré, mais l'appel reste dans `where w = any (f(...))` sur `unnest`. La fonction et sa sous-requête sont donc réévaluées pour CHAQUE racine.
- **Correctif** : `20261112431420_m2_dokumente_ketten_einmal_vorher.sql`. Sous « ein », `v_ma` est calculé UNE fois, avec le même argument, puis on applique le même filtre. Sans racine, il n'y a aucun appel.
  - AUS : le corps de 431340, mot pour mot.
  - **Même clé, aucun geste neuf** : allumer et revenir comme au §4.
- **Banc** : `ketten-einmal-vorher-pglite.test.js`.
  - ① Égalité octet pour octet avec 431340 (rejouée sous `_alt`), sur toute la matrice :
    - « ein » et AUS ;
    - Anna, Bert, Dispo ;
    - 9 jeux d'ids ;
    - e16_01 ein et aus ;
    - le chemin des têtes et celui du blob.
  - ② Appels de `dokumente_ma_wurzeln` pour 8 racines : 6 → 1 (0 sans racine), sur les deux chemins.
  - ③ Coût, à 5,8 Mo, sous « ein » :
    - chemin des têtes : 149 → 27 ms et 111 → 26 ms ;
    - chemin du blob, qui sert de secours : 199 → 104 ms et 178 → 130 ms. Ce chemin garde le parse du blob comme plancher, environ 52 ms. Sur ce chemin, le banc exige seulement la baisse, pas la moitié.
- `lot-b/_lotb.js` : 431420 ajoutée à `NACH_B`, pour la même raison que 431340.
- Manifeste : `ausstehend` 431420 (`koerper:dokumente_ketten_der_ids`).
- **Après la pose** : `select prosrc like '%v_ma%' from pg_proc where proname = 'dokumente_ketten_der_ids'` doit renvoyer true. Ensuite, sur le delta, `pg_stat_statements` de `dokumente_ketten_der_ids` : aucun 57014.
- **Rollback** : couper l'interrupteur (§4) suffit, puisqu'AUS = 431340. Sinon, rejouer la fonction de 431340.
