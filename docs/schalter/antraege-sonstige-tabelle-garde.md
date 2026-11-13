# Interrupteur `antraege.sonstige_tabelle_garde`

- **Clé** : `app_config.read_from["antraege.sonstige_tabelle_garde"]`
- **AUS** (défaut, absente ou toute autre valeur que `ein`) : la prod, octet pour octet — le déclencheur sort à sa première instruction et rend la ligne inchangée.
- **EIN** (`'ein'`) : garde de décision Vorschuss et de mois de paie clos sur la table `public.sonstige_antraege`.
- **Migration** : `supabase/migrations/20261111429941_sonstige_antraege_tabelle_garde.sql` (M2 · zéro Lohn serveur, FAUTE a-2).
- **Bancs** : `src/__tests__/m2-zero-lohn-srv/a3-sonstige-antraege-tabelle-ein-pglite.test.js` (EIN, témoins, rejeu, retour AUS) ; `src/__tests__/m2-zero-lohn-srv/a-abzuege-und-rejeu-mois-clos-pglite.test.js` (constat AUS, tests « FAUTE a-2 »).

## Pourquoi

La RLS `sonstige_antraege_insert` / `_update` ne demande que `antraege.sonstige.write` (Admin, Einsatzleiter, Lohn, Verwaltung). Rien n'empêche un Einsatzleiter ou la Verwaltung de **créer ou décider un Vorschuss** (`genehmigt` / `abgelehnt` / `abgezogen`), ni personne de **changer une retenue (`abzug_monat` / `abzug_betrag`) d'un mois de paie clos**. Faute **latente** : l'app ne lit pas la table tant que `read_from.antraege = 'kv'` (la paie lit `state:sonstige_antraege`, gardée par `trg_17_app_state_vorschuss` et `20261111429940`).

**À poser (EIN) AVANT toute bascule de `read_from.antraege` vers la table.**

## Mécanisme

Déclencheur neuf `trg_17_sonstige_antraege_garde` (BEFORE INSERT OR UPDATE OR DELETE, ligne) → `public.sonstige_antraege_tabelle_garde()` (SECURITY DEFINER, `search_path = public, pg_temp`, non exécutable en REST). Interrupteur lu par `public.sonstige_antraege_tabelle_garde_an()`. Pas de greffe : les deux déclencheurs existants de la table (`trg_90_updated_at` → `setze_updated_at()`, `trg_99_audit` → `audit_zeile()`) appellent des fonctions communes à des dizaines de tables. Aucun déclencheur sur `public.app_state` : le compte du banc c-eventlog ne bouge pas.

Règles sous EIN, pour toute session à claims sauf `service_role` :

1. Passer un Vorschuss en statut décidé (`genehmigt`, `abgelehnt`, `abgezogen`) — ou le créer déjà décidé, ou changer en `vorschuss` le typ d'une ligne décidée — exige `antraege.vorschuss_entscheiden` → `42501` « Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden) ».
2. Créer, changer ou effacer `abzug_monat` / `abzug_betrag` quand l'ancien **ou** le nouveau mois est clos (`lohnmonat_geschlossen(mois, '')`, même source que la garde Kraftstoff) → `42501` « Monat … ist abgeschlossen — zuerst den Monat wieder öffnen ». Une ligne retenue sur mois clos ne change pas non plus de `typ`, de `mitarbeiter_id`, ni d'état corbeille (`deleted_at` posé / ôté).
3. `DELETE` d'une ligne retenue sur mois clos → même refus. Les suppressions en cascade (fiche `mitarbeiter` supprimée) ne sont pas jugées.

Non jugé : les autres colonnes (grund, bearbeitung_notiz, betreff…), les autres types d'Antrag sans retenue, la décision d'un porteur du droit sur mois ouvert, l'Antrag `beantragt` du Mitarbeiter.

## Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)

| Profil | `antraege.sonstige.write` | `antraege.vorschuss_entscheiden` | Perd sous EIN (table seulement) |
|---|---|---|---|
| Einsatzleiter | oui | non | décider / créer décidé un Vorschuss ; toute retenue sur mois clos |
| Verwaltung | oui | non | idem |
| Lohn | oui | oui | toute retenue sur mois clos |
| Administrator | oui | oui | toute retenue sur mois clos |
| Geschäftsführung | non (RLS) | oui | rien en REST (la RLS refuse déjà) ; sur un chemin DEFINER : retenue sur mois clos |
| Teamleiter, Mitarbeiter, autres | non | non | rien (la RLS refuse déjà ; l'Antrag `beantragt` du Mitarbeiter passe) |

Aucun geste de l'app n'est perdu aujourd'hui : l'app n'écrit pas la table.

## Écrivains légitimes de la table

- `uebernahme_sonstige_antraege()` (reprise KV → table, 20260912210000) : SECURITY DEFINER, exécutable par `service_role` seulement → non jugée.
- Aucun miroir `kvs_*` n'écrit cette table (`kvs_sonstige_antraege` écrit `antraege_kv_eintraege`) ; aucune RPC ; aucun écrivain client.
- Profil supprimé (FK `on delete set null`) : UPDATE sans retenue ni statut → passe. Fiche `mitarbeiter` supprimée : cascade, non jugée.

## Allumer

```sql
update public.app_config set value = value || '{"antraege.sonstige_tabelle_garde": "ein"}'::jsonb where key = 'read_from';
```

Avant : jouer la requête de lecture seule ci-dessous ; une ligne qu'elle rend n'empêche pas d'allumer (la garde ne juge que les écritures), mais elle est à examiner avec Lohn.

## Observer

- Refus `42501` sur `sonstige_antraege` dans les journaux PostgREST (« Monat … ist abgeschlossen » ou « einen Vorschuss entscheiden nur … »).
- Aucune écriture de la table attendue tant que `read_from.antraege = 'kv'` : un refus signale un écrivain hors app.

## Retour arrière

```sql
update public.app_config set value = value - 'antraege.sonstige_tabelle_garde' where key = 'read_from';
```

Effet immédiat (lecture à chaque ligne). Aucune donnée n'est touchée par l'interrupteur.

## Rollback complet

```sql
drop trigger if exists trg_17_sonstige_antraege_garde on public.sonstige_antraege;
drop function if exists public.sonstige_antraege_tabelle_garde();
drop function if exists public.sonstige_antraege_tabelle_garde_an();
```

## Requête — LECTURE SEULE

Lignes Vorschuss décidées dont le dernier auteur (`bearbeitet_von`) n'a pas le droit de décider, et lignes retenues sur un mois clos :

```sql
select 'vorschuss_entschieden_ohne_recht' as befund, a.id, a.status::text as status, a.abzug_monat, p.role::text as rolle
  from public.sonstige_antraege a
  join public.profiles p on p.id = a.bearbeitet_von
 where a.typ = 'vorschuss' and a.status in ('genehmigt', 'abgelehnt', 'abgezogen')
   and not exists (select 1 from public.role_permissions rp
                    where rp.rolle::text = p.role::text and rp.permission = 'antraege.vorschuss_entscheiden')
union all
select 'abzug_monat_geschlossen', a.id, a.status::text, a.abzug_monat, null
  from public.sonstige_antraege a
 where public.lohnmonat_geschlossen(left(btrim(coalesce(a.abzug_monat, '')), 7), '')
 order by 1, 2;
```
