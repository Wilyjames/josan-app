# Allumage de `komm:antraege_ansicht` = « eigene » (Anträge : chacun ses demandes)

M2.reste-partiel, 12.11.2026. Décision du propriétaire (A …bo4s). Fiche du comportement : `docs/schalter/komm-antraege-ansicht.md`.
**Seul A allume.** D'abord le staging, puis la prod, et seulement quand le train 35 (migration `20261112431180`) est en prod.
Toutes les requêtes ci-dessous sont en LECTURE SEULE (`begin read only … rollback`), sauf les deux lignes « Allumer » et « Retour ».

## 0. Ce que l'allumage change

| | Avant (clé absente) | Après (« eigene ») |
|---|---|---|
| Écran Team › Anträge, 8 profils sans « antr » (unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, material, lnb, projektmanager) | toutes les demandes | leurs demandes seulement |
| Serveur `state:antraege`, 7 rôles (unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, materialwirtschaft, projektmanager) | toutes les demandes, entières | les leurs entières ; celles des autres en liste courte (id, name, maId, typ, art, von, bis, status, deletedAt) |
| ln_manager (lnb) au serveur | liste entière | liste entière (Zeiterfassung, `schreiben.zeitbefund`) |
| Les 7 rôles avec « antr » | — | inchangés |

Aucune donnée n'est effacée ou réécrite. Aucun droit de `role_permissions` ne change.

## 1. Préconditions (LECTURE SEULE)

```sql
begin read only;
-- 1a. La migration 431180 est posée : le corps de la fonction lit la clé. Attendu : true.
select position('komm:antraege_ansicht' in pg_get_functiondef('public.app_state_spec_recht(text)'::regprocedure)) > 0
       as mig_431180_posee;
-- 1b. La valeur actuelle. Attendu : null (clé absente) ou 'an'.
select value ->> 'komm:antraege_ansicht' as wert from public.app_config where key = 'read_from';
-- 1c. Les rôles que le serveur réduira. Attendu exactement, et dans cet ordre :
--     fahrgemeinschaft, fuhrpark, kraftstoff, materialwirtschaft, projektmanager, statistiker, unterkunft
select rp.rolle::text as rolle_reduite
  from public.role_permissions rp
 where rp.permission = 'antraege.daten_lesen'
   and not exists (select 1 from public.role_permissions x
                    where x.rolle = rp.rolle
                      and x.permission in ('ansicht.antr', 'schreiben.antraege', 'schreiben.zeitbefund'))
 order by 1;
rollback;
```

Si 1a vaut false : **ne pas allumer**. L'écran filtrerait, mais le serveur continuerait d'envoyer les motifs des autres.
Si 1c ne donne pas exactement ces 7 rôles : les droits de prod ont changé, il faut s'arrêter et demander à M2.

## 2. Comptage avant (LECTURE SEULE)

```sql
begin read only;
-- 2a. Comptes actifs des 8 profils de l'écran, et combien ont une fiche (sinon, seul le nom compte).
select drole, count(*) as konten,
       count(*) filter (where coalesce(mitarbeiter_id, '') <> '' or mitarbeiter_uuid is not null) as mit_akte
  from public.profiles
 where coalesce(aktiv, true)
   and drole in ('unterkunft','fahrgemeinschaft','statistiker','kraftstoff','fuhrpark','material','lnb','projektmanager')
 group by drole order by drole;
-- 2b. Les demandes : combien en tout, combien sans maId (le nom seul compte), combien portent ce que la
--     liste courte enlève pour les autres (motif, detail, AU).
select count(*) as alle,
       count(*) filter (where coalesce(a ->> 'maId', '') = '') as ohne_maid,
       count(*) filter (where a ?| array['detail', 'grund', 'fileId']) as mit_inhalt
  from public.app_state s, jsonb_array_elements(s.value::jsonb) a
 where s.key = 'state:antraege' and jsonb_typeof(s.value::jsonb) = 'array';
rollback;
```

Noter les chiffres. Aucune décision n'en dépend : ils servent à comparer après l'allumage.

## 3. Allumer (A seulement, staging d'abord)

```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"komm:antraege_ansicht": "eigene"}'::jsonb
 where key = 'read_from';
```

Sur l'écran, le changement prend effet dans les 5 minutes (cache de configuration), sans déploiement. Au serveur, il est immédiat.

## 4. Preuve après (LECTURE SEULE)

```sql
begin read only;
-- 4a. La valeur. Attendu : 'eigene'.
select value ->> 'komm:antraege_ansicht' as wert from public.app_config where key = 'read_from';
-- 4b. Les 15 rôles de bureau. Attendu : reduit = true pour les 7 rôles de 1c, false pour les 8 autres
--     (administrator, einsatzleiter, geschaeftsfuehrung, ln_manager, lohn, qualitaetsmanagement, teamleiter, verwaltung).
--     Même règle que la migration, recalculée à partir des droits.
select r.rolle::text as rolle,
       (coalesce((select c.value ->> 'komm:antraege_ansicht' from public.app_config c where c.key = 'read_from'), '') = 'eigene'
        and not exists (select 1 from public.role_permissions x where x.rolle = r.rolle
                         and x.permission in ('ansicht.antr', 'schreiben.antraege', 'schreiben.zeitbefund'))) as reduit
  from (select distinct rolle from public.role_permissions where permission = 'antraege.daten_lesen') r
 order by 1;
-- 4c. Les données n'ont pas bougé : mêmes chiffres qu'en 2b.
select count(*) as alle,
       count(*) filter (where coalesce(a ->> 'maId', '') = '') as ohne_maid,
       count(*) filter (where a ?| array['detail', 'grund', 'fileId']) as mit_inhalt
  from public.app_state s, jsonb_array_elements(s.value::jsonb) a
 where s.key = 'state:antraege' and jsonb_typeof(s.value::jsonb) = 'array';
rollback;
```

La preuve par l'écran (bancs navigateur Team, profils `material` et `teamleiter`) se demande à M2.chef-preuves. Personne n'ouvre l'app du staging ni de la prod à la main.

## 5. Sonde d'état cible (après le train)

L'allumage est une bascule voulue. Dans le **même train**, la ligne de `docs/schalter/ETAT-CIBLE.json`
(`"quelle": "read_from", "cle": "komm:antraege_ansicht"`) passe de `"staging": null` à `"staging": "eigene"`, puis, à l'allumage
en prod, de `"prod": null` à `"prod": "eigene"`. Sinon, la sonde signale l'écart.

1. Lancer `docs/schalter/sonde-etat-cible.sql` (lecture seule) et enregistrer la colonne `ist` dans `ist.json`.
2. `node docs/schalter/sonde-etat-cible.mjs staging ist.json`, puis `prod`. Il faut lire `0 écart`.

## 6. Retour

```sql
update public.app_config set value = value - 'komm:antraege_ansicht' where key = 'read_from';
```

Effet immédiat au serveur, et dans les 5 minutes à l'écran. Rien à réparer : aucune donnée n'a été écrite.
Remettre ensuite la ligne d'ETAT-CIBLE.json à `null` dans le train suivant. Refaire 4a : il faut lire `null`.
Pour revenir seulement à la règle du 11.11 (rubrique cachée pour les 8, serveur inchangé), mettre `"an"` au lieu de retirer la clé.

## Bancs
- Serveur : `src/__tests__/antraege-eigene-1112/antraege-eigene-pglite.test.js` (15 profils, droits de prod, lecture réelle par `sGet`).
- Écran : `src/__tests__/antraege-eigene-1112/antraege-eigene-team.test.jsx`.
- Ces requêtes : `src/__tests__/antraege-eigene-1112/antraege-eigene-allumage-pglite.test.js`.
