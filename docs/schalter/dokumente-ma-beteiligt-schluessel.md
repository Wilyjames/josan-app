# Interrupteur · Les têtes d'un Mitarbeiter jugées par des clés pré-calculées · `read_from["dokumente:ma_beteiligt_schluessel"]`

> M2.fautes-serveur, 12.11.2026, branche `m2/koepfe-schluessel-1112` (base `m2/ketten-500-1112` @b068147008 = prod + le 35 + le filtre 431340).
> Migrations `20261113432390_m2_dokumente_kopf_beteiligt_spalte.sql` et `20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql` (numéros à confirmer par A.mig).
> **Ce document ne bascule rien.** Seul A bascule : staging d'abord, puis prod.
> **Condition de pose (ordre M2)** : seulement si, 30 min après la bascule du filtre 431340, `pg_stat_statements` montre encore `dokumente_ma_koepfe_lesen` au-dessus de 150 ms en moyenne. Pose en heure creuse.

## 1. Pourquoi
Pour une session MA restreinte (`e16_01` EIN), `dokumente_ma_koepfe_lesen` juge **toutes** les têtes (elle liste toutes les chaînes du MA). Pour chaque tête, `dokumente_ma_beteiligt` parcourt `umlauf`, `unterschriften` et `sammelverantwortlicher`, et normalise chaque nom avec `app_state_ma_namensschluessel` (un `regexp_replace`). Mesure PGlite (banc `ma-koepfe-lesen-profil`) : 141 ms, dont 76 ms dans ce jugement. Le coût suit le nombre d'éléments par tête.

## 2. Ce qui est posé
- **431380** : la fonction `dokumente_kopf_beteiligt_schluessel(jsonb)` (IMMUTABLE, `search_path` vide) et la colonne `dokumente_kopf_zeile.beteiligt text[] GENERATED ALWAYS AS (…) STORED`. Les clés sont exactement les comparaisons de `dokumente_ma_beteiligt` :
  - `i:` + `btrim(maId)` pour chaque objet de `umlauf`, de `unterschriften` et pour `sammelverantwortlicher` ;
  - `i:` + la chaîne, pour chaque élément chaîne de `umlauf[].an` (comme l'opérateur `?` d'aujourd'hui : exact, sans btrim) ;
  - `n:` + `namensschluessel(nom)` pour `von`, `name`, `sammelverantwortlicher.name`, quand non null.
  - Triées en collation `"C"` (ordre des octets) : le contenu ne dépend pas du `lc_collate` de la base.
- **431390** : l'interrupteur `dokumente_ma_beteiligt_schluessel_an()`, `dokumente_ma_wurzeln_schluessel(p_key, p_wurzeln, p_demo)` (le corps de `dokumente_ma_wurzeln` avec la recherche de clés à la place de `dokumente_ma_beteiligt`), et les corps de `dokumente_ma_koepfe_lesen` (171000) et `dokumente_ketten_der_ids` (431340) mot pour mot, avec sous EIN un appel à la nouvelle fonction sur le **chemin des têtes** seulement. Le chemin du blob ne change pas.
- **Pas d'index GIN** (écart voulu au plan) : la lecture juge de toute façon toutes les têtes (cellules et périodes se jugent par tête) ; un index ne servirait pas et coûterait à chaque écriture.

## 3. Valeur
| `app_config.read_from ->> 'dokumente:ma_beteiligt_schluessel'` | Effet |
|---|---|
| absente / toute valeur ≠ `"ein"` (`an`, `true`, `EIN`…) | **AUS** : le corps d'aujourd'hui |
| `"ein"` | **EIN** : la décision « participe » se lit dans `beteiligt` |

## 4. Ce qui change sous EIN
**Rien dans la réponse** : octet pour octet égale à AUS (banc ③) pour `dokumente_ma_koepfe_lesen`, `dokumente_ma_koepfe_seit(null)` et `dokumente_ketten_der_ids` (4 listes d'ids), pour Anna, Bert et le bureau, `e16_01` EIN et AUS, filtre 431340 EIN et AUS, chemin des têtes et chemin du blob.
**Le coût** (PGlite, 638 têtes riches) : `koepfe_lesen` MA restreinte 100 → 29 ms (médiane de 7).

NB : `dokumente_ma_beteiligt` rend NULL (logique à 3 valeurs) dans des cas où les clés rendent faux. Elle n'est lue que dans le WHERE de `dokumente_ma_wurzeln`, où NULL vaut faux : la décision est la même (banc ①, `coalesce(…, false)`).

## 5. Le verrou de la pose (431380)
`ALTER TABLE … ADD COLUMN … GENERATED … STORED` réécrit `dokumente_kopf_zeile` sous verrou **ACCESS EXCLUSIVE** : pendant ce temps, toute lecture ou écriture de têtes attend.
- Mesure PGlite : **~170 ms pour 638 têtes (~0,7 Mo de têtes ; le blob fait 5,8 Mo)**, ~1,4 s pour 5 638 lignes (~6 Mo de têtes).
- Remplissage par la réécriture elle-même : aucun UPDATE, aucun déclencheur (`trg_dokumente_kopf_zeile_zug` / `_weg`) ; `seit`, `ord_seit`, `kopf_t` ne bougent pas (banc ④) : aucun delta de têtes n'est émis.
- À poser en heure creuse, avec un `lock_timeout` court côté A si on veut éviter d'attendre derrière une longue transaction.

## 6. Basculer et revenir (A seul)
Ordre : pose (heure creuse), sonde, staging EIN, sonde, prod EIN, sonde.

**Sonde de cohérence** (lecture seule, doit rendre 0) :
```sql
select count(*) from public.dokumente_kopf_zeile where beteiligt is distinct from public.dokumente_kopf_beteiligt_schluessel(kopf);
```
**Sonde de l'interrupteur** :
```sql
select (select value->>'dokumente:ma_beteiligt_schluessel' from public.app_config where key='read_from') as schalter,
       (select count(*) from pg_proc where proname = 'dokumente_ma_wurzeln_schluessel') as migration
```
AVANT : `schalter` = null, `migration` = 1. Si `migration` = 0 : **NE PAS ALLUMER**. APRÈS : `pg_stat_statements` de `dokumente_ma_koepfe_lesen` doit baisser.

**Allumer** :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('dokumente:ma_beteiligt_schluessel', 'ein') where key = 'read_from'
```
**Revenir** (la colonne reste, elle n'est plus lue) :
```sql
update public.app_config set value = value - 'dokumente:ma_beteiligt_schluessel' where key = 'read_from'
```
Retirer la colonne est une **décision à part**, jamais dans la procédure de retour.

## 7. Droits
Aucun droit neuf, aucun droit retiré, aucune donnée réécrite. `dokumente_kopf_beteiligt_schluessel` et `dokumente_ma_wurzeln_schluessel` : revoke public, anon, authenticated. `dokumente_ma_beteiligt_schluessel_an` : revoke public, anon ; grant authenticated, service_role.

## 8. Preuves
`src/__tests__/m2-koepfe-mesure-1112/ma-beteiligt-schluessel-pglite.test.js` : 6/6. Sans les migrations : ①②④⑤⑥ rouges (③ vert : EIN = AUS sans rien poser).
- ① clés = règle : 238 cas limites (14 têtes × 17 personnes) et 638 têtes × 24 personnes, 0 écart.
- ② IMMUTABLE : `provolatile = 'i'`, `search_path` vide, aucune table ni réglage lu ; même résultat sous un `search_path` piégé (des `lower`/`btrim`/`regexp_replace` d'attaque avant `pg_catalog`, et le piège attrape bien un appel non qualifié de la session) et sous d'autres `TimeZone`, `DateStyle`, `lc_messages`, `extra_float_digits`. `lc_collate` ne se change pas en session : couvert par la collation `"C"` et un test d'ordre des octets.
- ③ égalité EIN = AUS (ci-dessus), avec deux têtes atteintes seulement par le nom (f-71) et seulement par un maId à blancs (f-72).
- ④ tenue par `dokumente_kopf_zeile_setzen` (ajout, changement, retour) ; ALTER sans toucher `seit`/`ord_seit`/`kopf_t` ; durée mesurée.
- ⑤ coût EIN < AUS / 1,5. ⑥ AUS pour absent, `an`, `true`, `EIN` ; anon n'exécute aucune des trois fonctions.
- Mutants tués : `an[]` retiré (①③④), btrim retiré sur les signatures (①③), clé de nom non lue (③), interrupteur qui accepte « an » (⑥), btrim changé sur `sammelverantwortlicher` (①). Non tuable en PGlite (locale C) : retrait du `collate "C"`, déclaré.
- Réécriture DÉCLARÉE de `src/__tests__/lot-b/_lotb.js` (NACH_B), sans assertion touchée : sans le lot B, 431380/431390 ne sont pas jouées, comme 431340.

## 6. Train 37 (13.11.2026, M3.team37) — rejeu sur la prod ee18deeb2c
- Branche `m3/koepfe-p1-37-1113`, neuve depuis `ee18deeb2c`. 431380 : corps inchangé.
- **431390 → v2, numéro 20261113432400 ; 431380 → 20261113432390, corps inchangé** (A.mig, bus …2qmx). Raison : 431420 (posée au 36) réécrit `dokumente_ketten_der_ids` ; un fichier 431390 serait joué AVANT elle et son chemin EIN serait perdu. La v2 reprend ①②③ de 431390 mot pour mot ; ④ repart du corps de 431420 mot pour mot (AUS, 431340 et 431345 inchangés), avec sous EIN un appel unique à `dokumente_ma_wurzeln_schluessel` (aucun appel sans racine demandée, même règle que 431345).
- Banc : 7/7 (⑦ neuf : anon → 42501 sur les 3 fonctions) ; sans les deux migrations : 1/7 (③ vert, comme avant).
- Retour : inchangé (l'interrupteur). La pose reste CONDITIONNELLE (§ en tête).
