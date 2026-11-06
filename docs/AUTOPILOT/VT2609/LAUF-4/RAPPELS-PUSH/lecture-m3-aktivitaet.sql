-- RAPPELS-PUSH · m3 · last_sign_in_at VIEILLIT-IL SOUS REFRESH TOKEN ? · LECTURE SEULE · comptes seulement.
-- Si « bloque_par_last_sign_in » > 0 : des comptes actifs (session renouvelée depuis 30 j) auraient été
-- tenus pour dormants par 150350 seul ; 150351 les compte (max de last_sign_in_at et auth.sessions).
begin read only;
with a as (
  select p.role,
         nullif(to_jsonb(u) ->> 'last_sign_in_at', '')::timestamptz as anmeldung,
         (select max(greatest(nullif(to_jsonb(s) ->> 'refreshed_at', '')::timestamptz, nullif(to_jsonb(s) ->> 'updated_at', '')::timestamptz))
            from auth.sessions s where s.user_id = p.id) as sitzung
    from public.profiles p join auth.users u on u.id = p.id
   where coalesce(p.aktiv, true) and lower(coalesce(p.email,'')) not like '%@josan-test.invalid'
)
select role,
       count(*) filter (where anmeldung >= now() - interval '30 days') as aktiv_nach_anmeldung,
       count(*) filter (where greatest(anmeldung, sitzung) >= now() - interval '30 days') as aktiv_nach_sitzung,
       count(*) filter (where (anmeldung is null or anmeldung < now() - interval '30 days')
                          and sitzung >= now() - interval '30 days') as bloque_par_last_sign_in
  from a group by 1 order by 1;
rollback;
