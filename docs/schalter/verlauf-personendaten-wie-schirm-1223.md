# Interrupteur `verlauf:personendaten_wie_schirm_1223` — le Verlauf ne donne plus les données d'une personne à qui n'a pas son écran

23.12.2026, A3-PERSONAL. Serveur seulement, migration `20261223520300`. Clé neuve, AUS par défaut.

## Constat
Une fiche changée garde au journal l'anniversaire, l'adresse, le téléphone et l'e-mail d'avant et d'après. Einsatzleiter et Verwaltung n'ont pas l'écran Verlauf, mais le serveur leur répondait avec ces valeurs.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur) : comme aujourd'hui.
- EIN (`"an"`) : sans le droit `ansicht.verlauf`, ces quatre valeurs arrivent « — », et la correction d'une telle ligne aussi. La ligne reste : quoi, qui, quand, quelle personne.
- Qui a l'écran (Administrator, Geschäftsführung, Teamleiter, QM) : rien ne change. Rien n'est effacé.

Banc : `src/__tests__/antraege-motiv-1117/verlauf-personendaten-1223-pglite.test.js`.

## Allumer
```sql
update public.app_config set value = value || '{"verlauf:personendaten_wie_schirm_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée. Ou jouer `supabase/rollback/20261223520300_verlauf_personendaten_wie_schirm_1223_inverse.sql`.
