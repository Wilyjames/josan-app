-- =============================================================================
-- 20261129901800 · HOTFIX 29.11.2026 — B6 : UNE SEMAINE ENVOYÉE SOUS LE NOM DE SA CASE N'EST PLUS VIDÉE
-- =============================================================================
-- CONSTAT (lecture seule, prod, 29.11 ~20:40Z) : chaque Schicht affectée à un compte MA actif est rendue par
--   app_state_eigen_lesen pour toutes les semaines de plan:index (0 écart sur 82 comptes actifs). Une LACUNE
--   reste sur le chemin : app_state_b6_woche_sichtbar (20261113433655) juge l'envoi par le NOM DE LA FICHE seul
--   (app_state_ma_akte().ma_name), alors que la projection (app_state_ma_plan_sicht) reconnaît la case par sa
--   maId OU par le nom. Quand la fiche ne porte plus la graphie sous laquelle la semaine a été envoyée
--   (renommage après l'envoi ; fiche absente de app:stammdaten → ma_name null), la clé state:wa
--   « <tag>_<nom de la case> » existe mais n'est pas lue : la semaine à venir ENVOYÉE est rendue vide.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; signature inchangée) :
--   public.app_state_b6_woche_sichtbar(text, text) : le corps de 433655 à l'identique, plus UN cas « vrai » :
--   une clé state:wa vraie « <tag>_<n> » où n est le nom normalisé d'une case de CETTE semaine qui porte SA
--   maId (app_state_ma_akte().ma_id ou app_state_eigene_ids()). Marqueur « 901800 HF ».
-- CE QUI NE CHANGE PAS : une semaine jamais envoyée reste vide (aucune clé → faux) ; la variante b (semaine
--   entièrement passée) ; le juge par case du client ; app_state_ma_projektion (non touchée) ; la Plansperre ;
--   les droits (fermée à anon/authenticated, comme avant). Interrupteur : celui de 433655
--   (read_from["ma:schichten_nur_versendet"]) — AUS, la fonction rend vrai comme avant.
-- ROLLBACK : rejouer le corps de 20261113433655 (create or replace … app_state_b6_woche_sichtbar).
-- BANC : src/__tests__/hf-ma-sicht-1129/b6-woche-gesendet-per-zellname-pglite.test.js (③ rouge avant ce fichier).
-- =============================================================================

create or replace function public.app_state_b6_woche_sichtbar(p_key text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_pf  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_tag text;
  v_m   text[];
  v_mo  date;
  v_wa  jsonb;
  v_ids text[];   -- 901800 HF
  v_w   jsonb;    -- 901800 HF
begin
  if not coalesce((select c.value ->> 'ma:schichten_nur_versendet' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return true;   -- AUS : aujourd'hui
  end if;
  v_tag := regexp_replace(p_key, '^(demo:)?plan:week:', '');
  if v_tag <> '' and v_tag <> p_key then
    begin
      select a.value::jsonb into v_wa from public.app_state a where a.key = v_pf || 'state:wa';
    exception when others then v_wa := null;
    end;
    if p_name is not null and jsonb_typeof(v_wa) = 'object' and exists (
         select 1 from jsonb_each(v_wa) x(k, v)
          where left(x.k, length(v_tag) + 1) = v_tag || '_'
            and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = p_name
            and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
      return true;
    end if;
    -- 901800 HF : envoyée sous le nom d'une case qui porte SA maId (fiche renommée après l'envoi, fiche sans nom)
    if jsonb_typeof(v_wa) = 'object' then
      select array_remove(array[a.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[])
        into v_ids from public.app_state_ma_akte() a;
      if cardinality(v_ids) > 0 then
        begin
          select s.value::jsonb into v_w from public.app_state s where s.key = p_key;
        exception when others then v_w := null;
        end;
        if jsonb_typeof(v_w) = 'object' and exists (
             select 1
               from public.app_state_ma_woche_zellen(v_w) z
               join jsonb_each(v_wa) x(k, v)
                 on left(x.k, length(v_tag) + 1) = v_tag || '_'
                and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = public.app_state_ma_namensschluessel(z.name)
              where z.maid = any (v_ids)
                and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
          return true;
        end if;
      end if;
    end if;
  end if;
  -- variante b : une semaine entièrement passée reste visible (lecture seule à l'écran)
  v_m := regexp_match(v_tag, '^([0-9]{1,2})\.([0-9]{1,2})-([0-9]{1,2})\.([0-9]{1,2})\.([0-9]{2})$');
  if v_m is null then return false; end if;
  begin
    v_mo := make_date(case when v_m[2]::int > v_m[4]::int then 1999 + v_m[5]::int else 2000 + v_m[5]::int end,
                      v_m[2]::int, v_m[1]::int);
  exception when others then return false;
  end;
  return v_mo + 6 < (now() at time zone 'Europe/Berlin')::date;
end;
$$;
revoke all on function public.app_state_b6_woche_sichtbar(text, text) from public, anon, authenticated;
