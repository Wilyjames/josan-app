-- ============================================================
--  M2.s-realtime · S-RT-01 / S-RT-02 / S-RT-03 (11.11.2026)
--  app_state : la version et l'heure sont posées par le SERVEUR.
--
--  Constat (banc src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js) :
--   · S-RT-01 : la porte REST accepte un UPDATE de `value` sans toucher
--     `version`, et un UPDATE qui fait RECULER `version`. Le compare-and-swap
--     n'existe que dans le client. Après une telle écriture, un autre poste
--     qui a lu la version n écrit « where version = n » : il passe, et écrase
--     sans le savoir (dernier qui écrit gagne).
--   · S-RT-02 : `updated_at` vient de l'horloge du navigateur (aucun
--     déclencheur). Un poste dont l'horloge retarde écrit une ligne que
--     « updated_at > seit » ne rend jamais.
--   · S-RT-03 : app_state_signal (seule table kv publiée) recopie la version :
--     valeur changée, même version → le signal dit « rien de neuf ».
--
--  Correction : UN déclencheur BEFORE, le DERNIER (trg_99z…), après toutes les
--  gardes et projections qui peuvent encore changer new.value.
--   · valeur ou clé changée et version pas plus haute → version = ancienne + 1 ;
--   · valeur inchangée et version plus basse → version = ancienne (jamais de recul) ;
--   · updated_at = now() (heure du serveur) pour toute session qui porte un JWT ;
--     sans JWT (migrations, tâches) : seulement quand la valeur ou la version change.
--  Il ne REFUSE rien : aucune écriture acceptée aujourd'hui n'est rejetée,
--  aucun droit ne change.
--
--  INTERRUPTEUR AUS : read_from["app_state:stempel"] = "server".
--  Sans cette entrée le déclencheur ne fait RIEN (une lecture de app_config
--  par ligne écrite). Fiche : docs/schalter/app-state-stempel.md.
--  Compte des déclencheurs de app_state : 72 → 73.
--  Rejouable.
-- ============================================================

create or replace function public.app_state_stempel_modus()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when (select value ->> 'app_state:stempel' from public.app_config where key = 'read_from') = 'server'
              then 'server' else 'client' end
$$;

revoke all on function public.app_state_stempel_modus() from public, anon;
grant execute on function public.app_state_stempel_modus() to authenticated, service_role;

create or replace function public.app_state_stempel()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_jwt boolean;
begin
  if public.app_state_stempel_modus() <> 'server' then
    return new;
  end if;
  v_jwt := coalesce(current_setting('request.jwt.claims', true), '') <> '';
  if tg_op = 'INSERT' then
    if v_jwt then new.updated_at := now(); end if;
    return new;
  end if;
  if new.value is distinct from old.value or new.key is distinct from old.key then
    if new.version is null or new.version <= coalesce(old.version, 0) then
      new.version := coalesce(old.version, 0) + 1;
    end if;
    new.updated_at := now();
  else
    if new.version is null or new.version < coalesce(old.version, 0) then
      new.version := coalesce(old.version, 0);
    end if;
    if v_jwt or new.version is distinct from old.version then
      new.updated_at := now();
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.app_state_stempel() from public, anon, authenticated;

drop trigger if exists trg_99z_app_state_stempel on public.app_state;
create trigger trg_99z_app_state_stempel
  before insert or update on public.app_state
  for each row execute function public.app_state_stempel();

comment on function public.app_state_stempel() is
  'S-RT-01/02 : version jamais en recul, +1 quand la valeur change sans elle ; updated_at = heure du serveur. Actif seulement si read_from["app_state:stempel"] = "server".';
