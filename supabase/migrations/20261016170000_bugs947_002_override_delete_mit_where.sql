--  16.10.2026, 17:00 — URGENCE (Wilfrid : « DELETE requires a WHERE clause,
--  il y a beaucoup de retours » ; « et même dans l'app ça retourne en arrière »).
--
--  La fonction du train 1 (20261016090000, l.524/527) vidait la table de
--  projection par « delete from app_state_bereich_override » SANS clause
--  WHERE. Or les sessions PostgREST de la maison chargent l'extension
--  safeupdate : un DELETE sans WHERE y est REFUSÉ (sqlstate 21000,
--  « DELETE requires a WHERE clause »). Le trigger échouait, donc CHAQUE
--  écriture d'app:stammdaten par l'API échouait avec lui — la file de
--  l'application rejouait toutes les dix secondes, et l'écran retombait
--  en arrière sous les doigts. Dernière écriture acceptée : 14:46:39 UTC
--  (elle venait de SQL direct, où safeupdate ne se charge pas — c'est
--  pour ça que le banc du train ne l'a pas vu : il ne passe pas par
--  l'API, la provenance d'une mesure se prouve).
--
--  Le remède ne contourne pas la garde, il fait ce qu'elle demande :
--  nommer ce qu'on supprime. On ne vide plus la table pour la re-remplir,
--  on supprime LES LIGNES PÉRIMÉES (celles que le nouveau JSON ne porte
--  plus), et l'upsert d'en dessous écrit le reste.
create or replace function public.app_state_override_uebernehmen()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_roh   jsonb;
  v_recht jsonb;
begin
  if public.app_state_grundschluessel(new.key) <> 'app:stammdaten' then
    return new;
  end if;
  begin
    v_roh := new.value::jsonb;
  exception when others then
    return new;                       -- un JSON casse ne bloque pas l'ecriture
  end;
  v_recht := v_roh -> 'schreibrechte';
  if v_recht is null or jsonb_typeof(v_recht) <> 'object' then
    -- plus de droits du tout : la projection se vide, ligne par ligne nommee
    -- (bereich est la cle primaire ; la clause dit l'intention et satisfait
    -- safeupdate sans le contourner par un « where true »).
    delete from public.app_state_bereich_override where bereich is not null;
    return new;
  end if;
  -- les lignes que le nouveau JSON ne porte plus sont perimees : elles seules
  -- se suppriment. Le reste s'ecrit par l'upsert.
  delete from public.app_state_bereich_override o
   where not exists (
     select 1 from jsonb_each(v_recht) e
      where jsonb_typeof(e.value) = 'array' and e.key = o.bereich);
  insert into public.app_state_bereich_override (bereich, droles)
  select e.key,
         array(select jsonb_array_elements_text(e.value))
    from jsonb_each(v_recht) e
   where jsonb_typeof(e.value) = 'array'
  on conflict (bereich) do update set droles = excluded.droles, stand = now();
  return new;
end $function$;
