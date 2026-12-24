-- Z0 · 24.12.2026 — AVANT la pose de 20261224006100 : combien de faits le serveur fermerait-il, par règle ? LECTURE SEULE, aucun nom, aucun identifiant.
--   sicher     : le serveur le sait lui-même (même calcul que la migration)
--   hoechstens : fermés au plus, une fois qu'un titulaire aura mesuré la règle après la pose (aujourd'hui on sait QUAND la règle a été mesurée, pas PAR QUI)
--   koerper_ok : false → n3_traeger_ohne_recht() n'est pas le corps connu ; la migration ne fermerait alors rien pour cette règle, me le dire
begin transaction read only;
with offen as (
  select z.* from public.zwilling_fakten z where z.offen and z.quelle = 'kompass' and z.regel in ('traeger_ohne_recht', 'abwesenheit_offen', 'rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab')
), wahr as materialized (
  select lower('kompass:traeger_ohne_recht:tor:' || z.profil_id || ':' || z.funktion_id || ':' || z.art || ':' || r.recht) as id
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
    join public.profiles p on p.id = z.profil_id and coalesce(p.aktiv, true)
   cross join lateral (select public.n3_traeger_recht(z.funktion_id) as recht) r
   where z.archiviert_am is null and z.gueltig_ab <= (now() at time zone 'Europe/Berlin')::date and (z.gueltig_bis is null or z.gueltig_bis >= (now() at time zone 'Europe/Berlin')::date) and r.recht is not null
     and exists (select 1 from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and jsonb_typeof(s.value) = 'object' and s.value ->> 'funktion_id' = z.funktion_id)
     and not exists (select 1 from public.role_permissions rp where rp.permission = r.recht and rp.rolle::text = any (public.rollen_von(p.id)))
     and not (z.art = 'vertretung' and public.josan_vertretung_gedeckt(z.profil_id, z.funktion_id, r.recht, (now() at time zone 'Europe/Berlin')::date))
), abw as materialized (
  select exists (select 1 from public.app_state a cross join lateral jsonb_array_elements(a.value::jsonb) e where a.key = 'state:antraege' and jsonb_typeof(e) = 'object' and e ->> 'typ' in ('urlaub', 'krank')
                    and coalesce(e ->> 'deletedAt', '') = '' and btrim(coalesce(e ->> 'status', '')) in ('eingereicht', 'in_pruefung', 'beantragt', 'pruefung', 'rueckfrage', 'kollege')) as gibt_es
)
select o.regel, count(*)::int as offen,
       count(*) filter (where (o.regel = 'traeger_ohne_recht' and o.id like 'kompass:traeger\_ohne\_recht:tor:%' and not exists (select 1 from wahr w where w.id = o.id))
                           or (o.regel = 'abwesenheit_offen' and not (select gibt_es from abw)))::int as sicher,
       count(*) filter (where o.regel in ('rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab')
                          and exists (select 1 from public.zwilling_melde_puls p where p.quelle = 'kompass' and p.herkunft = o.regel and p.zuletzt >= o.letzte_am + interval '45 minutes')
                          and not exists (select 1 from public.zwilling_zeuge w where w.profil_id = any (o.melder) and w.zuletzt >= now() - interval '45 minutes'))::int as hoechstens,
       (select md5(replace(p.prosrc, E'\r', '')) = '0a001b21fa5720715c99a7b6ae67075b' from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.n3_traeger_ohne_recht()')) as koerper_ok
  from offen o group by o.regel order by o.regel;
commit;
