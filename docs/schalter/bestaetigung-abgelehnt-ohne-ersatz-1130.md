# Interrupteur `read_from["bestaetigung:abgelehnt_ohne_ersatz_1130"]` — L1 vague 2 (30.11.2026, C02-BEST)

Migration : `supabase/migrations/20261130101000_l1_abgelehnt_ohne_ersatz.sql` (job pg_cron `l1-abgelehnt-ohne-ersatz`, chaque heure à :17).
Rollback : `supabase/rollback/20261130101000_l1_abgelehnt_ohne_ersatz_inverse.sql`.
Banc : `src/__tests__/l1-plan-1130/v2-abgelehnt-ohne-ersatz-pglite.test.js`.

## Ce que c'est
Un refus (state:conf2 « abgelehnt ») dont la case porte toujours le même homme — personne n'est à sa place — n'avait
aucune suite après la cloche du refus. Sous AN, le serveur tient :
- l'issue **« Abgelehnt, noch ohne Ersatz »** chez `dispo:einsatzleiter` (wichtig), tant que la case est sans remplaçant ;
- la veille (et le jour même avant le début), l'**escalade** « Ohne Ersatz am … » chez `dispo:teamleiter` (kritisch).
Les deux tombent seules dès qu'un autre nom occupe la case, que le refus est corrigé, ou que la Schicht est annulée ou commencée.
Pose de 07:00 à 20:59 (Berlin) ; inerte si `waechter_uhr.aktiv` = false.

## AUS (défaut)
Le tick rend `{ lauf: "aus" }` : ni pose, ni retrait.

## Basculer
`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"bestaetigung:abgelehnt_ohne_ersatz_1130":"an"}'::jsonb where key = 'read_from';`
retour : `value - 'bestaetigung:abgelehnt_ohne_ersatz_1130'`.
