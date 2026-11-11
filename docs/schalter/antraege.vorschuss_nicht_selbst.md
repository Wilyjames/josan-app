# Interrupteur `read_from["antraege.vorschuss_nicht_selbst"]` — zéro S2 (M2, 11.11.2026)

Migration : `supabase/migrations/20261111429100_s2_vorschuss_nicht_selbst.sql` (greffe de `app_state_vorschuss_garde`, trg_17).
Banc : `src/__tests__/audit-komm-1111/s2-vorschuss-selbst-genehmigen-pglite.test.js` (PGlite, droits de production ; `S2_ROT=1` = sans la migration = rouge).
Faute : audit komm 1111, S2 (MAJEURE).

## Ce que c'est
Un compte qui a `antraege.vorschuss_entscheiden` (GF, Admin, Lohn) passait la garde du Vorschuss d'office. S'il est aussi lié à une fiche Mitarbeiter (`profiles.mitarbeiter_id`), il accordait **son propre** Vorschuss.

## AUS (défaut : pas de champ dans `app_config.read_from`)
Rien ne change. Le décideur sort de la garde d'office, comme aujourd'hui (banc ①, le rouge de l'audit est constaté accepté).

## EIN
Pour un compte décideur, chaque Vorschuss qui est **le sien** est jugé comme le juge un compte sans le droit. Les Vorschüsse des autres restent libres.

Est « sien » un Antrag dont `mitarbeiterId` (avec ou sans `ma:`) est un id du compte : `app_state_eigene_ids()`, `profiles.mitarbeiter_id`, `profiles.mitarbeiter_uuid`. Un Antrag sans `mitarbeiterId` est « sien » s'il porte le nom du compte (`app_state_eigener_name()`, espaces réduits).

Sur son propre Vorschuss, le décideur ne peut plus :
- l'accorder ou le refuser (→ `genehmigt` / `abgelehnt`), ni le déposer directement accordé ;
- s'il est accordé : changer le montant, le passer à `entfallen` ou `beantragt`, le mettre à la corbeille, le retirer de la liste ;
- le faire passer au nom d'une autre personne.

Ces refus donnent 42501 « Ein eigener Vorschuss wird von einer anderen Person entschieden ».

Il garde ce que peut tout Mitarbeiter : déposer, retirer avant décision (`entfallen`). Avec `schreiben.lohn_abzuege`, il garde aussi la retenue `genehmigt → abgezogen`.

Un compte décideur sans fiche ni nom sort de la garde tout de suite, comme aujourd'hui.

### Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)
| rôle (droit `antraege.vorschuss_entscheiden`) | perd |
|---|---|
| administrator (master), geschaeftsfuehrung (chefin), lohn | décider **son propre** Vorschuss, et le modifier ou l'effacer une fois accordé (si le profil est lié à une fiche ou porte le nom de l'Antrag) |
| tous les autres rôles, Mitarbeiter | rien (pas le droit, déjà jugés ainsi) |

Personne ne gagne de droit.

### SEUL DÉCIDEUR (voulu)
Si le seul profil qui a le droit est lié à la fiche du demandeur, ce Vorschuss reste « beantragt ». Une autre personne doit le décider : un autre profil GF, Admin ou Lohn, ou un profil à qui l'on donne ce droit. C'est la séparation des tâches, pas une panne.

## Avant de basculer (A, lecture seule)
Les profils décideurs liés à une fiche, c'est-à-dire ceux qui seront concernés :
```sql
select p.role, p.drole, count(*) filter (where p.mitarbeiter_id is not null or p.mitarbeiter_uuid is not null) as mit_akte, count(*)
  from public.profiles p
 where coalesce(p.aktiv, true)
   and coalesce(p.drole::text, p.role::text) in ('master', 'chefin', 'lohn')
 group by 1, 2 order by 1, 2;
```
Si un seul profil décideur reste sans fiche, les Vorschüsse des décideurs liés passent par lui.

## Basculer (staging d'abord, puis prod — A seul)
```sql
update public.app_config set value = value || '{"antraege.vorschuss_nicht_selbst":"ein"}'::jsonb where key = 'read_from';
```
Contrôle : en staging, un profil Lohn lié à une fiche ne peut plus accorder son Vorschuss (42501). Il accorde toujours celui d'un collègue.

## Revenir (immédiat, sans redéploiement)
```sql
update public.app_config set value = value - 'antraege.vorschuss_nicht_selbst' where key = 'read_from';
```

## Rollback complet de la migration
Rejouer la définition d'avant de `app_state_vorschuss_garde`, c'est-à-dire celle de 20261107152800 suivie de la greffe S-PAIE-10 de 20261111420500. Ensuite :
```sql
drop function public.vorschuss_ist_eigen(jsonb, text[], text);
drop function public.vorschuss_selbst_ids();
drop function public.vorschuss_nicht_selbst_an();
```

## Côté client (non fait dans ce wagon)
`src/modules/antraege/repository.js` `antragBearbeiten` (l.501, après le contrôle `rolleGenannt` l.550-553) doit faire le même contrôle. Il faut aussi cacher les boutons Genehmigen/Ablehnen quand le Vorschuss appartient au compte (voir le RENDU).
