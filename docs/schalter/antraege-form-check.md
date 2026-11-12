# Interrupteur `read_from["antraege.form_check"] = "ein"` (M2, zéro E8, audit-komm 11.11)

12.11.2026. Migration `20261111429850_e8_antraege_form_check.sql`.
Banc : `src/__tests__/zero-e8-1111/e8-antraege-form-pglite.test.js`.
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien (banc ①, ④ « retour AUS »).
Faute : `docs/AUDIT-1111/komm.md:184` « E8 : state:antraege sans CHECK » — reportée exprès par E8
(`docs/BUSINESS-AUDIT-20261104-E8/README.md`, « Bornée à moitié » : liste candidate connue, « à mesurer d'abord »).

## Ce que l'interrupteur change
Un déclencheur `trg_17_app_state_antraege_form` (BEFORE INSERT/UPDATE, ligne, `WHEN key in ('state:antraege',
'demo:state:antraege')`) refuse **23514** (`CONSTRAINT antraege_form_<regel>`) une écriture qui apporte une entrée
**neuve ou changée** hors forme :

| Règle | Exige | Jugée quand |
|---|---|---|
| `liste` | la valeur est un tableau JSON | la valeur change |
| `eintrag_objekt` | chaque entrée est un objet | entrée neuve |
| `id_pflicht` | `id` texte non vide ou nombre | entrée neuve |
| `id_eindeutig` | une `id` n'apparaît qu'une fois | l'`id` apparaît plus de fois qu'avant |
| `name_pflicht` | `name` texte non vide | neuve, ou `name` changé |
| `typ_bekannt` | `typ` ∈ urlaub, krank, gespraech, sonstige, sonst, tausch, vorschuss | neuve, ou `typ` changé |
| `status_bekannt` | `status` ∈ eingereicht, in_pruefung, pruefung, beantragt, kollege, rueckfrage, genehmigt, abgelehnt, storniert, abgezogen, umgesetzt, entfallen, zurueckgezogen | neuve, ou `status` changé |
| `von_datum` | urlaub/krank : `von` = jour AAAA-MM-JJ valide (`istTagesDatum`) | neuve, ou typ/von changé |
| `bis_datum` | urlaub/krank : `bis` absent/vide ou jour valide | neuve, ou typ/bis changé |
| `bis_vor_von` | urlaub/krank : `bis` ≥ `von` (`abwesenheitDatumFehler`) | neuve, ou typ/von/bis changé |

Message : `Ungültiger Antrag in state:antraege — Regel <regel>: <motif> (Antrag <id>). Nichts wurde gespeichert.`

**Équivalent de NOT VALID** : une entrée identique à l'ancienne valeur passe toujours ; une entrée ancienne hors
forme se décide, s'archive (`deletedAt`), se retire — seule la règle dont un champ a changé la juge. Un CHECK de
table ne le pourrait pas (il juge toute la valeur texte à chaque UPDATE, sans voir l'ancienne, et sans interrupteur) ;
un CHECK sur le miroir `antraege_kv_eintraege` ne refuserait rien (le miroir range le refus dans `kv_spiegel_fehler`).

**Passent toujours** : `service_role`, écritures sans claims (migrations, tâches), écritures marquées
`josan.intern = 'on'`, valeur illisible (les autres gardes en jugent). La garde ne juge que la **forme** ; les droits
restent à `trg_15_*`, `trg_17_c15_e21_entscheiden` (e21), `app_state_vorschuss_garde` (429100) et
`app_state_tausch_entscheiden_garde` (429840, clé `state:sonstige_antraege`, non touchée).

## Qui perd quoi
Aucun droit ne change (droits de prod `supabase/baseline/rollenrechte-produktion.json` : chaque profil garde ses
gestes). Ce qui disparaît : écrire par REST (ou par un client périmé) une entrée **neuve** hors forme. Les écrivains
du client écrivent tous dans la forme (banc ③, AUS = EIN) :
- dépôt du MA (`legacy/App.jsx#submit`, `AntragModal`, `ma-einreichen/MaC2Antrag.jsx`) : urlaub, krank (+AU),
  gespraech, sonstige, vorschuss, tausch (anciens dépôts, `antraege/logic.js#altTauschVorschuss`) ;
- saisie téléphonique (`App.jsx` telErfassen), Zeiterfassung (`zeitbefund/repository.js` l.584),
  Krank aus Durchführung (`abwesenheit/ausDurchfuehrung.js`) ;
- décision (`abwesenheit/repository.js#entscheiden`), retrait du MA (`#zurueckziehen`, `storniert`),
  archivage Verwaltung (`verwaltung/repository.js#antraegeArchivieren`, `deletedAt`),
  retrait nommé (`app_state_setzen_mit_entfernen`) et corbeille (`papierkorb_wiederherstellen`).

Côté client, rien à corriger : les gardes d'écran (`abwesenheitDatumFehler`, champs requis) refusent déjà avant.
Seul nouvel effet visible : une restauration depuis la corbeille d'une entrée **déjà hors forme** est refusée (23514).

## Mesurer d'abord (lecture seule, staging puis prod)
Chaque entrée est jugée comme neuve ; `id_eindeutig` compte les id en double. Attendu avant d'allumer :
connaître les chiffres (ils ne bloquent rien : l'ancien inchangé passe), et 0 entrée neuve refusée après allumage.

```sql
begin transaction read only;
with s as (
  select key, value::jsonb v   -- une valeur qui n'est pas du JSON fait échouer la requête : à signaler telle quelle
    from public.app_state where key in ('state:antraege', 'demo:state:antraege')
), e as (
  select s.key, x e, o ord, case when jsonb_typeof(x) = 'object' then x ->> 'id' end id
    from s, jsonb_array_elements(case when jsonb_typeof(s.v) = 'array' then s.v else '[]'::jsonb end) with ordinality t(x, o)
), tag as (
  select e.*, (case when (e ->> 'von') is null or btrim(e ->> 'von') !~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then false
                    when substr(btrim(e ->> 'von'), 1, 4)::int < 100 then false
                    else substr(btrim(e ->> 'von'), 9, 2)::int <= extract(day from (make_date(substr(btrim(e ->> 'von'), 1, 4)::int, substr(btrim(e ->> 'von'), 6, 2)::int, 1) + interval '1 month - 1 day'))::int end) von_ok,
              (case when (e ->> 'bis') is null or btrim(e ->> 'bis') !~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then false
                    when substr(btrim(e ->> 'bis'), 1, 4)::int < 100 then false
                    else substr(btrim(e ->> 'bis'), 9, 2)::int <= extract(day from (make_date(substr(btrim(e ->> 'bis'), 1, 4)::int, substr(btrim(e ->> 'bis'), 6, 2)::int, 1) + interval '1 month - 1 day'))::int end) bis_ok
    from e where jsonb_typeof(e) = 'object'
), v as (
  select key, 'liste' regel, '' id, 0::bigint ord from s where v is null or jsonb_typeof(v) <> 'array'
  union all select key, 'eintrag_objekt', '#' || ord, ord from e where jsonb_typeof(e) <> 'object'
  union all select key, 'id_pflicht', '#' || ord, ord from tag
   where jsonb_typeof(e -> 'id') is null or jsonb_typeof(e -> 'id') not in ('string', 'number') or btrim(e ->> 'id') = ''
  union all select key, 'id_eindeutig', id, min(ord) from e where coalesce(id, '') <> '' group by key, id having count(*) > 1
  union all select key, 'name_pflicht', id, ord from tag where jsonb_typeof(e -> 'name') is distinct from 'string' or btrim(e ->> 'name') = ''
  union all select key, 'typ_bekannt', id, ord from tag
   where coalesce(e ->> 'typ', '') not in ('urlaub', 'krank', 'gespraech', 'sonstige', 'sonst', 'tausch', 'vorschuss')
  union all select key, 'status_bekannt', id, ord from tag
   where coalesce(e ->> 'status', '') not in ('eingereicht', 'in_pruefung', 'pruefung', 'beantragt', 'kollege', 'rueckfrage',
         'genehmigt', 'abgelehnt', 'storniert', 'abgezogen', 'umgesetzt', 'entfallen', 'zurueckgezogen')
  union all select key, 'von_datum', id, ord from tag where e ->> 'typ' in ('urlaub', 'krank') and not von_ok
  union all select key, 'bis_datum', id, ord from tag
   where e ->> 'typ' in ('urlaub', 'krank') and coalesce(btrim(e ->> 'bis'), '') <> '' and not bis_ok
  union all select key, 'bis_vor_von', id, ord from tag
   where e ->> 'typ' in ('urlaub', 'krank') and von_ok and bis_ok and btrim(e ->> 'bis') < btrim(e ->> 'von')
)
select key, regel, count(*) anzahl, (array_agg(coalesce(id, '#' || ord) order by ord))[1:5] beispiel_ids
  from v group by key, regel order by key, regel;
rollback;
```

Pour voir les valeurs hors liste : remplacer la dernière requête par
`select e ->> 'typ', e ->> 'status', count(*) from tag group by 1, 2 order by 3 desc;`.
Une valeur légitime mesurée hors liste (écrivain inconnu de ce lot) : **élargir la liste** par une migration
neuve avant d'allumer, jamais allumer contre elle.

## Allumer
```sql
update public.app_config set value = value || '{"antraege.form_check": "ein"}'::jsonb where key = 'read_from';
select public.antraege_form_check_an();   -- attendu : true
```
Ordre : migration staging → mesure staging → interrupteur staging → observation → migration/mesure/interrupteur prod.

## Observer
Erreurs 23514 dont le message commence par `Ungültiger Antrag in state:antraege` (journal PostgREST / toasts
« Speichern fehlgeschlagen ») : attendu 0 pour les gestes du client. Une seule suffit à repasser AUS et à mesurer.

## Retour
```sql
update public.app_config set value = value - 'antraege.form_check' where key = 'read_from';
select public.antraege_form_check_an();   -- attendu : false
```
Immédiat, sans deploy. Complet (rollback) : voir l'en-tête de la migration.

## Limites connues
- La garde ne compare pas `von`/`bis` aux autres absences (chevauchement : porte `abwesenheitTor`, client).
- Restaurer depuis la corbeille une entrée déjà hors forme est refusé (comme une ligne NOT VALID réinsérée).
- `hygiene-base/c-eventlog` ⑤ : `app_state` gagne un déclencheur nommé (`trg_17_app_state_antraege_form`).
