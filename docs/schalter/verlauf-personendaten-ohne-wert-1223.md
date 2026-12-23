# Interrupteur `verlauf:personendaten_ohne_wert_1223` — le Verlauf garde la trace d'une donnée personnelle, plus sa valeur

23.12.2026, A3-PERSONAL. Serveur (migration `20261223520300`) et app (`src/lib/verlaufPersonWert.js`). Clé neuve, AUS par défaut.

## Constat
Une fiche changée garde au journal l'anniversaire, l'adresse, le téléphone et l'e-mail d'avant et d'après. Une valeur effacée de la fiche restait donc lisible par six profils.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur) : comme aujourd'hui.
- EIN (`"an"`), pour tous les profils : la ligne dit « Telefon geändert », avec qui, quand et quelle personne, sans la valeur. Pareil pour « Geburtstag », « Adresse » et « E-Mail ».
- Les nouvelles lignes sont écrites sans la valeur : on ne peut plus la retrouver. Les anciennes sont cachées à la lecture, rien n'est effacé.
- Nom, Eintritt et Urlaubstage restent comme aujourd'hui. L'e-mail d'un compte de l'app aussi.
- Pas couvert : les vieilles archives du journal d'avant la table.

Bancs : `src/__tests__/antraege-motiv-1117/verlauf-personendaten-1223-pglite.test.js`, `src/lib/__tests__/a3-verlauf-person-ohne-wert-1223.test.js`.

## Allumer
Poser la migration d'abord, de préférence après `20261223624000`.
```sql
update public.app_config set value = value || '{"verlauf:personendaten_ohne_wert_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée : les anciennes valeurs se relisent. Celles écrites pendant que la clé était allumée n'existent pas. Ou jouer `supabase/rollback/20261223520300_verlauf_personendaten_ohne_wert_1223_inverse.sql`.
