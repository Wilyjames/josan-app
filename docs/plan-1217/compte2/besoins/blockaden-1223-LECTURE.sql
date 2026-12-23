-- C2-BLOCKADEN, 23.12.2026 : « Zuordnungsvorschläge suchen » au serveur — EST-CE QUE LA RECHERCHE TROUVE ENCORE QUELQUE CHOSE ? À jouer par COORD2.
-- Lecture seule : des nombres et le module d'origine, aucun nom, aucun motif, aucun montant. Une seule requête.
-- La recherche ne regarde que les pièces du registre SANS aucun rattachement ouvert (vorschlagLauf.js). C'est la colonne « durchsuchbar ».
with r as (
  select e from public.app_state s, jsonb_array_elements(coalesce(nullif(s.value, ''), '[]')::jsonb) e where s.key = 'state:dokumentregister'
), z as (
  select e from public.app_state s, jsonb_array_elements(coalesce(nullif(s.value, ''), '[]')::jsonb) e where s.key = 'state:dokumentregister_zeiger'
)
select coalesce(r.e #>> '{herkunft,modul}', 'ohne Modul') modul, count(*)::int im_register,
       count(*) filter (where not exists (select 1 from z where z.e ->> 'wurzel' = r.e ->> 'wurzel' and coalesce(z.e ->> 'geschlossenAm', '') = ''))::int durchsuchbar,
       count(*) filter (where exists (select 1 from z where z.e ->> 'wurzel' = r.e ->> 'wurzel' and z.e ->> 'herkunft' = 'vorschlag'))::int je_vorgeschlagen
  from r where coalesce(r.e ->> 'geloescht', 'false') <> 'true' group by 1 order by 2 desc;
