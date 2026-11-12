# Interrupteur `read_from["lohn.ma_uuid_eindeutig"] = "ein"` (L28, M2.chef-serveur-2)

12.11.2026. Migration `20261111429530_l28_lohn_ma_uuid_eindeutig.sql` (greffe de `lohn_ma_uuid`, marque `/* 20261111429530 L28 */`).
Constat : audit Lohn 1111 L28 (`docs/AUDIT-1111/lohn.md:60`), ancien GESAMT-K4 G43.
Banc : `src/__tests__/zero-l28-1111/l28-lohn-ma-uuid-pglite.test.js` (5 tests). Banc d'origine (ROUGE sur la prod) :
`origin/m2/audit-lohn-1111` `src/modules/lohn/__tests__/audit-1111/l28-lohn-ma-uuid-aktiv.rouge.test.js`.
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien (bloc AUS du banc = la prod).

## AUS (aujourd'hui, mot pour mot)
`lohn_ma_uuid(ref)` prend la première fiche dont `source_key = ref`, ou `id = ref`, ou `lower(name) = lower(ref)`.
Elle trie sur source_key, id, puis `deleted_at` seulement. Elle ne regarde ni `aktiv` ni l'ambiguïté :
- un parti (`aktiv = false`) et un actif du même nom : le premier venu gagne, souvent le parti (fiche plus ancienne) ;
- deux actifs du même nom : le premier venu gagne, l'autre « hérite » de la ligne de paie.

## EIN
1. **Identité exacte** (`source_key`, puis `id`) : elle gagne toujours, que la fiche soit active ou non. La paie d'un parti se ferme encore sous son maId.
2. Sinon, **le nom**, par étages : d'abord les fiches actives non supprimées, puis les inactives non supprimées, puis les supprimées. On prend le premier étage non vide :
   - une seule fiche dans cet étage → elle ;
   - plusieurs → **NULL**. Aucun choix au hasard.

NULL plutôt qu'une erreur : toutes les colonnes `mitarbeiter_id` remplies par le pont sont nullables. La ligne s'écrit quand même (`mitarbeiter_ref` garde la clé). Une erreur ferait échouer l'entrée du miroir, notée dans `kv_spiegel_fehler`, et la ligne serait perdue.

## Appelants et effet sous EIN (tous SECURITY DEFINER)
| Appelant (dernière définition) | Ce qui change sous EIN |
|---|---|
| `kvs_lohnabschluss` (20261027011100) — miroir `state:lohnabschluss`, **clé = maId OU NOM** (`src/legacy/App.jsx:16451` toggleAb : `maByName(sd,name)?.id \|\| name`) | `lohn_abrechnungsstand.mitarbeiter_id` : l'actif plutôt que le parti ; NULL si deux actifs homonymes. |
| `kvs_lohnsaetze` (20261031560100, greffes 20261103160300…), `lohnsatz_schreiben` (20261021225500), `lohnsaetze_uebernehmen` (20261010150000) | La clé est le maId : aucun changement (identité exacte). Un ref qui serait un nom suit la règle 2. |
| `buero_tag_nicht_doppelt` (trigger `trg_12_kein_doppelter_tag`, 20260912170000) | Ne l'appelle que si `mitarbeiter_id` est NULL. Pour un nom ambigu → NULL → « un homme inconnu ne se juge pas » : la garde « pas deux fois le même jour » ne joue pas pour cette ligne. Aujourd'hui, elle juge **la mauvaise personne**. |
| `reprise_lohn_buero_aus_kv` (20261008100000) | Reprise unique déjà jouée. Si on la rejoue sous EIN, même règle. |
| `src/` | Aucun appel (`src/data/repositories/stammdatenTabellen.js:79` : un commentaire). |

## Qui perd / gagne quoi (droits de prod : `supabase/baseline/rollenrechte-produktion.json`)
- **Aucun droit ne change.** `lohn_ma_uuid` reste exécutable par `service_role` seul. Les grants restent intacts.
- **Gagne** : l'actif homonyme d'un parti. Sa ligne de paie miroir lui est rattachée, et la policy `lohn_abrechnungen_select` (`mitarbeiter_id = eigene_mitarbeiter_id()`) ne la montre plus au parti.
- **Perd** : deux actifs homonymes perdent le lien automatique quand la clé est un NOM (`mitarbeiter_id` NULL). Aujourd'hui, l'un d'eux reçoit la ligne de l'autre, et donc la lit. Sous EIN, ni l'un ni l'autre ne la voit par la voie « eigene ». La Lohnbuchhaltung (`lohn.select`) la voit toujours.
- Le parti seul (sans homonyme actif) garde ses lignes par nom (étage 2).

## Comptage à faire par A (prod, LECTURE SEULE)
```sql
-- 1. noms homonymes (clé lower(name)), répartis actifs/inactifs/supprimés
select lower(m.name) as nom,
       count(*) filter (where m.deleted_at is null and m.aktiv)     as aktiv,
       count(*) filter (where m.deleted_at is null and not m.aktiv) as inaktiv,
       count(*) filter (where m.deleted_at is not null)             as geloescht
  from public.mitarbeiter m
 where nullif(btrim(m.name), '') is not null
 group by 1 having count(*) > 1
 order by 2 desc, 3 desc, 1;

-- 2. synthèse : combien de noms où EIN change le résultat
select count(*) filter (where aktiv >= 2)                as zwei_aktive_null_unter_ein,
       count(*) filter (where aktiv = 1 and inaktiv + geloescht >= 1) as aktiv_gegen_alt,
       count(*) filter (where aktiv = 0 and inaktiv >= 2) as zwei_alte_null_unter_ein
  from (select lower(m.name) nom,
               count(*) filter (where m.deleted_at is null and m.aktiv) aktiv,
               count(*) filter (where m.deleted_at is null and not m.aktiv) inaktiv,
               count(*) filter (where m.deleted_at is not null) geloescht
          from public.mitarbeiter m where nullif(btrim(m.name), '') is not null
         group by 1 having count(*) > 1) h;

-- 3. lignes de paie déjà liées PAR NOM à un homonyme (ce que le passage à EIN relierait autrement)
select s.monat, s.mitarbeiter_ref, s.mitarbeiter_id, m.aktiv
  from public.lohn_abrechnungsstand s join public.mitarbeiter m on m.id = s.mitarbeiter_id
 where lower(s.mitarbeiter_ref) = lower(m.name)
   and lower(m.name) in (select lower(name) from public.mitarbeiter group by 1 having count(*) > 1)
 order by s.monat desc;
```
Si (1) rend 0 ligne, EIN ne change rien aujourd'hui : il protège l'embauche d'un homonyme.

## Allumer
```sql
update public.app_config set value = value || '{"lohn.ma_uuid_eindeutig": "ein"}'::jsonb where key = 'read_from';
```
Ordre : migration staging → migration prod → interrupteur staging → comptages → interrupteur prod.
Les lignes déjà miroir ne sont **pas** réécrites. Seules les écritures suivantes suivent la règle. Une ligne déjà mal liée se corrige à la main ou par une réécriture de la clé KV.

## Retour
```sql
update public.app_config set value = value - 'lohn.ma_uuid_eindeutig' where key = 'read_from';
```
Immédiat, sans deploy (banc : « retour AUS = aujourd'hui »). Retrait complet : replace inverse du motif de la migration.

## Limites, et ce qui reste côté client
- La vraie cause est la clé par NOM de `state:lohnabschluss`. Le client se rabat sur le nom quand `maByName(sd,name)` ne trouve personne. Et `maByName` lui-même (`src/lib/lohn.js:1099`, `find` sur le nom) prend le premier homonyme, actif ou non. EIN rend ce cas ambigu **visible** (NULL) au lieu de le trancher. Il ne sait pas qui est qui. C'est cohérent avec AUS-07 (`docs/schalter/bestaetigung-homonyme-getrennt.md` sur `origin/m2/zero-aus-06-08-1111`) : la correction complète des homonymes passe d'abord par le client, en écrivant le maId et pas le nom. Cette migration ne touche ni `state:conf` ni `wochen_bestaetigungen`.
- La règle de nom compare `lower(name)`, comme aujourd'hui. Elle n'utilise pas `namens_schluessel` (espaces et accents), pour ne pas changer en EIN les cas simples.
