# Interrupteur `josan.arbzg_tor` — la porte ArbZG sur l'écriture du plan

État 12.11.2026 · M2.josan-f5 · PLAN-SMART-1112 §5 JA4. Aucune migration. **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod. **Cet interrupteur RETIRE un geste** (écrire
une Schicht illégale) : il ne s'allume qu'après comptage et accord.

## Clé

`app_config.read_from["josan.arbzg_tor"]`, lue par `readFromKarte` via `josanSchalterAn`
(`src/modules/assistent/josanSchalter.js`) et passée en `aktiv` à `arbzgTor` (`src/lib/planung/arbzgTor.js`).

- **AUS** : `arbzgTor` rend `{ erlaubt: true }` sans rien lire ; `setP` (`App.jsx`, PlanEdit) écrit comme avant.
- **EIN** (`'ein'`) : avant d'écrire un nom (`gemeldet` / `abgerechnet`) dans une cellule du plan, la semaine est
  projetée et `arbzgPruefung` juge la journée de cette personne (porte forcée active). `verweigert` (plus de dix
  heures nettes, repos de moins de onze heures, moyenne qui ne porte pas) → pas d'écriture, motif allemand dans le
  toast et sous le champ (essai à blanc `zellePruefen`). Exception possible seulement par `arbzgAusnahme` (motif
  écrit, base légale nommée, auteur) ET si l'auteur a le droit d'écrire le plan (`darfSchreiben("plan")`).
  Retirer un nom, changer fonction / note / auto : jamais refusé.

## Ce qui change pour qui

- Einsatzleitung, Geschäftsführung, Administrator (droit d'écrire le plan) : une Schicht illégale n'est plus écrite
  sans exception motivée.
- Projektmanager, Teamleiter, Verwaltung : n'écrivent pas le plan aujourd'hui (matrice `plan`) ; une exception de
  leur part est refusée. Rien d'autre ne change pour eux.
- Le Planungsassistent (« Übernehmen ») passe par `setP` : même porte.
- Limites : la Ruhe du dimanche soir vers le lundi suivant n'est pas mesurée (`arbzgPruefung` ne lit pas la semaine
  précédente) ; la moyenne (8–10 h) reste « nicht bewertet » tant que le Ausgleichszeitraum n'est pas réglé (elle
  ne refuse pas).

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select value ->> 'josan.arbzg_tor' as schalter from public.app_config where key = 'read_from';
-- semaines du plan lues par l'app (le comptage des journées illégales se fait par arbzgMap à l'écran : chips « ⚠ ArbZG »)
select count(*)::int as wochen from public.plan_wochen;
rollback;
```

## Allumer / éteindre

```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.arbzg_tor":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne)
update public.app_config set value = value - 'josan.arbzg_tor' where key = 'read_from';
```

## Banc et pièces

- Patch src/lib (FAUTE à A.chef-lib, pas de jeton SMART) : `docs/patches/josan-ja4/A.chef-lib-arbzgTor.patch`
  (nouveau `src/lib/planung/arbzgTor.js` + banc `src/lib/planung/__tests__/arbzg-tor.test.js`).
- Patch App.jsx (remplacements seuls, 3 lignes, numérotation inchangée) : `docs/patches/josan-ja4/A.chef-uniques-App.patch`.
- Banc : rouge AVANT 11 assertions (la Schicht est écrite), vert APRÈS 14/14.
