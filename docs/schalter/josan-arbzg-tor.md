# Interrupteur `josan.arbzg_tor` — l'écran du plan demande à la porte ArbZG de T37

État 12.11.2026 (v2) · M2.josan-f5 · PLAN-SMART-1112 §5 JA4. Aucune migration, rien dans src/lib.
**Défaut : AUS** (clé absente). Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

v2 : la porte `arbzgTor` (v1) est retirée, A.chef-lib l'a refusée comme doublon de T37. JA4 n'a plus de juge
à lui : l'écran appelle `arbzgSchreibPruefung` (`src/lib/arbzgSchreiben.js`, T37) et rend le texte de `arbzgSchreibTor`
mot pour mot. Base : prod + `a/t37-1112` + `a/t37b-1112`.

## Clés (les DEUX doivent être allumées)

- `app_config.read_from["josan.arbzg_tor"] = "ein"` (cette étape), lu par `josanSchalterAn`.
- `app_config.read_from["planung:arbzg_streng"] = "an"` (T37), lu par `schalterAn`.

Une seule allumée → l'écran se tait. Il ne dit jamais un refus que l'écriture ne ferait pas, et T37 seul garde
sa porte à l'écriture comme aujourd'hui.

- **AUS** : `arbzgZelle` rend `{ erlaubt: true }` sans rien juger ; `setP` / `zellePruefen` (App.jsx, PlanEdit) comme avant.
- **EIN** : avant de poser un nom (`gemeldet` / `abgerechnet`), la semaine est projetée et jugée par
  `arbzgSchreibPruefung({ alt, neu })` (T37). Si T37 refuse, rien n'est posé, et le toast ou l'essai à blanc donne le texte
  « ArbZG: Speichern verweigert — Name (Tag n: tag_plafond, …) ».
  Retirer un nom, changer fonction / note / auto : jamais refusé.
- **Exception** : celle de T37 seule. Qui a le droit `sonder.arbzg_ausnahme` (standard : `chefin`) n'est pas arrêté
  par l'écran. Son geste va à la porte de T37, qui prend l'exception vormerkt (motif, base légale), ou refuse, puis trace.

## Ce qui change pour qui

- Einsatzleitung, Projektmanager, Teamleiter, Verwaltung, master (sans le droit) : la Schicht illégale est refusée
  À LA CELLULE, avant l'écriture, et non plus au dépôt.
- Geschäftsführung : rien ne change, la porte de T37 décide.
- Le Planungsassistent (« Übernehmen ») passe par `setP` : même essai.

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select value ->> 'josan.arbzg_tor' as josan, value ->> 'planung:arbzg_streng' as t37 from public.app_config where key = 'read_from';
rollback;
```

## Allumer / éteindre

```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.arbzg_tor":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne)
update public.app_config set value = value - 'josan.arbzg_tor' where key = 'read_from';
```

## Banc et pièces

- `src/modules/assistent/arbzgZelle.js` (nouveau, hors src/lib).
- Patch App.jsx (remplacements seuls, l.111, 9664, 9712 ; nombre de lignes inchangé) :
  `docs/patches/josan-ja4/A.chef-uniques-App.patch`.
- Banc `src/modules/assistent/__tests__/arbzg-zelle.test.js` : rouge AVANT 10 (sans le module, la Schicht est posée),
  vert APRÈS 14/14. Il vérifie que le texte de l'écran est ÉGAL à celui de `arbzgSchreibTor`.
- Voisins (38 fichiers sans navigateur, lecteurs d'App.jsx, de FrageHost, de setP et d'arbzgSchreiben) : 299/299
  avant et après le patch.
