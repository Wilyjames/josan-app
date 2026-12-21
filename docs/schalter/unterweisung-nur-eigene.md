# Interrupteur `unterweisung:nur_eigene` — « Meine Unterweisungen » ne montre que les lignes du dossier (A3-lib-03)

13.11.2026 · audit métier 3e tour, faute A3-lib-03 (docs/AUDIT3-1113/M1.a3-lib.md). Client seul : `src/lib/unterweisungSchalter.js` (la clé), `src/lib/eigene-unterweisungen.js`
(`UW_NUR_EIGENE_SCHALTER`, `nurEigeneAn`), `src/lib/unterweisung-zeilen.js` (`tabellenZeilenErgaenzen`, option `nurEigene`). Aucune migration.

**Position par défaut : AUS.** La correction retire des lignes d'un écran (voir « qui perd quoi »).

## Ce qu'il change
| | AUS (aujourd'hui, la prod) | AN |
|---|---|---|
| requête `public.schulungen` | `select id,source_key,thema,datum,ablauf_am,notiz`, 100 lignes, sans filtre | même requête + `mitarbeiter_id,deleted_at`, `eq(mitarbeiter_id, <dossier>)`, `is(deleted_at, null)` |
| lignes ajoutées au magasin | toutes celles que la base rend (sauf déjà connues) | seules les lignes vivantes qui nomment le dossier |
| magasin `state:verwaltung` | inchangé | inchangé |

## Qui perd quoi (sous AN)
- master, chefin, teamleiter, verwaltung, qm, statistiker qui ont un dossier de Mitarbeiter : sous Profil → « Meine Unterweisungen & Schulungen »,
  ils ne voient plus les Schulungen des AUTRES ni les Schulungen effacées venues de la table. Ils les voient toujours dans la vue Schulungen de la Verwaltung (droit `schulungen.select` intact).
- Mitarbeiter simple : rien ne change pour les lignes du magasin. Une ligne de la TABLE seule qui porte un `mitarbeiter_id` différent de l'identifiant du dossier lu (`me.id`) n'est plus ajoutée.
  Si l'identifiant du dossier n'est pas un uuid, la requête est refusée par la base et l'écran montre le magasin seul (déjà la source principale depuis le LOT 523).
- Aucun droit serveur n'est retiré : les politiques `schulungen_select` et `schulungen_eigene_select` ne bougent pas.

## Allumer
Ordre : code en prod → staging → preuve (bancs `src/__tests__/audit3-1113/M1.a3-lib/g1-unterweisung-*.test.js`) → prod.
```sql
update public.app_config set value = value || '{"unterweisung:nur_eigene": "an"}'::jsonb where key = 'read_from';
```
La valeur lue par le code est `an` (`schalterAn`, `git grep UW_NUR_EIGENE_SCHALTER`).

## Retour
```sql
update public.app_config set value = value - 'unterweisung:nur_eigene' where key = 'read_from';
```
Rien n'est écrit sous AN : le retour rend l'écran d'avant.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
