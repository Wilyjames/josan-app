-- =============================================================================
-- 20261224011000 · A1 (24.12.2026, compte 4) : L'EINSATZLEITUNG ÉCRIT SES PROPRES LEÇONS (state:lehren), RIEN D'AUTRE.
-- ÉCRITE SEULEMENT : COORD relit et pose. La clé read_from['erfahrung:lehren_eigene_1224'] reste absente (AUS) à la pose.
--
-- AUJOURD'HUI : écrire une leçon demande schreiben.erfahrung (master, chefin, teamleiter). L'Einsatzleitung lit les leçons et n'en écrit pas.
-- ① LE DROIT ÉTROIT schreiben.lehren_eigen (master, chefin, einsatzleiter ; unentziehbar master, chefin), au catalogue et dans role_permissions,
--    semé une fois. Le miroir est SCHREIB_BEREICHE.lehren_eigen (roles.js). Aucun droit retiré ; schreiben.erfahrung ne bouge pas.
-- ② LA MATRICE : state:lehren gagne ce domaine (la RLS laisse passer la ligne)…
-- ③ …ET LA GARDE trg_18l_lehren_eigene juge le contenu : qui a schreiben.lehren_eigen SANS schreiben.erfahrung n'écrit que
--      · des leçons NEUVES à son nom de compte (autorKonto = auth.uid()), sans événement ;
--      · sur SES leçons, un événement de plus à la fin (geschlossen / wiedergeoeffnet, avec motif) : c'est ainsi qu'une leçon se défait ;
--    jamais : la leçon d'un autre, un texte changé, une leçon retirée. AUS : tout lui est refusé, comme avant.
-- NE CHANGE PAS : les trois profils d'hier, le service, une valeur illisible (jugée ailleurs), les données. Aucun DELETE, aucun DROP de table. Rejouable.
-- ROLLBACK : supabase/rollback/20261224011000_lehren_eigene_1224_inverse.sql
-- BANC : src/__tests__/a1-start-1224/lehren-eigene-pglite.test.js · FICHE : docs/schalter/lehren-eigene-1224.md
-- =============================================================================
do $do$
declare v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'schreiben.lehren_eigen');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.lehren_eigen', 'schreiben', 'Koordination', 'Eigene Lehren festhalten',
       'Hält eigene Lehren fest und schließt oder öffnet sie wieder, mit Grund. Die Lehren anderer liest das Profil nur.',
       array['master', 'chefin', 'einsatzleiter']::text[], array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('administrator', 'schreiben.lehren_eigen'), ('geschaeftsfuehrung', 'schreiben.lehren_eigen'), ('einsatzleiter', 'schreiben.lehren_eigen')
    on conflict do nothing;
  end if;
  insert into public.app_state_bereich_standard (bereich, drole)
  select 'lehren_eigen', d from unnest(array['master', 'chefin', 'einsatzleiter']) d on conflict do nothing;
end
$do$;

create or replace function public.lehren_eigene_an()
returns boolean language sql stable security definer set search_path = '' as $f$
  select coalesce((select c.value ->> 'erfahrung:lehren_eigene_1224' from public.app_config c where c.key = 'read_from'), '') = 'an'
$f$;
revoke all on function public.lehren_eigene_an() from public, anon, authenticated;

create or replace function public.app_state_lehren_eigene()
returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
declare
  v_alt jsonb;
  v_neu jsonb;
  v_n   jsonb;
  v_a   jsonb;
  v_ich text := auth.uid()::text;
  v_len int;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;
  if coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '') not in ('authenticated', 'anon') then return new; end if;   -- le service n'est pas jugé
  if public.hat_recht('schreiben.erfahrung') then return new; end if;           -- le droit entier : rien ne change
  if not public.hat_recht('schreiben.lehren_eigen') then return new; end if;    -- ni l'un ni l'autre : la matrice juge
  if not public.lehren_eigene_an() or v_ich is null then
    raise exception 'lehren_eigene_aus: Eigene Lehren sind nicht freigeschaltet' using errcode = '42501';
  end if;
  begin
    v_neu := new.value::jsonb;
    if tg_op = 'UPDATE' then v_alt := old.value::jsonb;
    else select s.value::jsonb into v_alt from public.app_state s where s.key = new.key; end if;   -- l'upsert est jugé contre la ligne existante
  exception when others then
    raise exception 'lehren_eigene_verweigert: Liste nicht lesbar' using errcode = '42501';
  end;
  v_alt := coalesce(v_alt, '[]'::jsonb);
  if jsonb_typeof(v_alt) = 'null' then v_alt := '[]'::jsonb; end if;
  if jsonb_typeof(v_neu) <> 'array' or jsonb_typeof(v_alt) <> 'array' then
    raise exception 'lehren_eigene_verweigert: Liste erwartet' using errcode = '42501';
  end if;
  -- rien ne part, rien ne se double
  if exists (select 1 from jsonb_array_elements(v_alt) a where not exists (select 1 from jsonb_array_elements(v_neu) n where n ->> 'id' = a ->> 'id'))
     or (select count(*) <> count(distinct n ->> 'id') from jsonb_array_elements(v_neu) n) then
    raise exception 'lehren_eigene_verweigert: Eine Lehre wird geschlossen, nie entfernt' using errcode = '42501';
  end if;
  for v_n in select e from jsonb_array_elements(v_neu) e loop
    v_a := null;
    select e into v_a from jsonb_array_elements(v_alt) e where e ->> 'id' = v_n ->> 'id' limit 1;
    continue when v_a is not distinct from v_n;
    if v_n ->> 'autorKonto' is distinct from v_ich then
      raise exception 'lehren_eigene_verweigert: Nur eigene Lehren' using errcode = '42501';
    end if;
    if jsonb_typeof(coalesce(v_n -> 'ereignisse', '[]'::jsonb)) <> 'array' then
      raise exception 'lehren_eigene_verweigert: Ereignisse nicht lesbar' using errcode = '42501';
    end if;
    if v_a is null then
      if jsonb_array_length(coalesce(v_n -> 'ereignisse', '[]'::jsonb)) <> 0 then
        raise exception 'lehren_eigene_verweigert: Eine neue Lehre hat noch keine Ereignisse' using errcode = '42501';
      end if;
      continue;
    end if;
    v_len := jsonb_array_length(coalesce(v_a -> 'ereignisse', '[]'::jsonb));
    if (v_a - 'ereignisse') is distinct from (v_n - 'ereignisse')
       or jsonb_array_length(coalesce(v_n -> 'ereignisse', '[]'::jsonb)) <> v_len + 1
       or (v_n -> 'ereignisse') - v_len is distinct from coalesce(v_a -> 'ereignisse', '[]'::jsonb)
       or coalesce(v_n -> 'ereignisse' -> v_len ->> 'art', '') not in ('geschlossen', 'wiedergeoeffnet')
       or btrim(coalesce(v_n -> 'ereignisse' -> v_len ->> 'grund', '')) = '' then
      raise exception 'lehren_eigene_verweigert: Eine Lehre wird mit Grund geschlossen oder wieder geöffnet, sonst nicht geändert' using errcode = '42501';
    end if;
  end loop;
  return new;
end
$f$;
revoke all on function public.app_state_lehren_eigene() from public, anon, authenticated;
comment on function public.app_state_lehren_eigene() is
  'A1 (24.12.2026) : schreiben.lehren_eigen sans schreiben.erfahrung n''écrit que ses propres leçons (neuves, ou un événement avec motif) ; clé erfahrung:lehren_eigene_1224.';

drop trigger if exists trg_18l_lehren_eigene on public.app_state;
create trigger trg_18l_lehren_eigene before insert or update on public.app_state
  for each row when (new.key in ('state:lehren', 'demo:state:lehren')) execute function public.app_state_lehren_eigene();

-- la garde est là : la matrice peut laisser passer la ligne
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values ('state:lehren', 'lehren_eigen')
on conflict (grundschluessel, bereich) do nothing;

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then perform public.dokumente_probe_wachen_angleichen(); end if;
end
$probe$;
