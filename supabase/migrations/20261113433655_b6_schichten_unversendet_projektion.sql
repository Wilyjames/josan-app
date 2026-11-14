-- =============================================================================
-- 20261113433655 · B6 (A.mig, 14.11.2026, train 42) — SCHICHTEN NON ENVOYÉES : LA PROJECTION MA NE LES REND PLUS
-- (aujourd'hui seulement l'écran les vide). SOUS AUS.
-- =============================================================================
-- CONSTAT : l'ordre du 06.11 (« un Mitarbeiter ne voit SA planification QUE lorsque l'Einsatzleiter clique
--   Plan senden. Aucune exception. ») vit au client (einsatzsteuerung/planSenden.js zellUrteil : semaine sans
--   state:wa[<tag>_<nom>] → « unsichtbar », sauf semaine entièrement passée, variante b). Au serveur, la projection
--   MA de plan:week:<tag> (app_state_eigen_spec « plan_woche » → app_state_ma_plan_sicht) rend ses cases que la
--   semaine lui ait été envoyée ou non : un client API (la session MA, sans l'écran) lit state:wa et les semaines
--   brutes projetées, donc des Schichten pas encore envoyées.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucun déclencheur) :
--   ⓐ public.app_state_b6_woche_sichtbar(text, text) — fonction NEUVE, exécutable par PERSONNE. AUS → vrai.
--     AN → vrai si state:wa (même préfixe demo:) porte une clé « <tag>_<nom> » dont le nom normalisé
--     (app_state_ma_namensschluessel) est le sien et la valeur vraie (ni null, ni false, ni "", ni 0) ;
--     ou si la semaine est entièrement passée (dimanche < aujourd'hui, Europe/Berlin — variante b).
--     Étiquette illisible et non envoyée → faux (comme zellUrteil).
--   ⓑ public.app_state_b6_woche_leer(jsonb) — fonction NEUVE, IMMUTABLE, exécutable par PERSONNE : chaque bloc
--     remplacé par le bloc vide qu'app_state_ma_plan_sicht rend déjà pour un bloc sans lui (même forme ; la
--     navigation dans la semaine reste possible, ses cases sont vides).
--   ⓒ GREFFE de app_state_ma_projektion(text, text, jsonb) : la branche « plan_woche » passe par ⓐ ; faux → ⓑ.
--     Ancre unique ; fonction absente → NOTICE ; marqueur « 433655 B6 ».
--   state:wa elle-même (projecteur « wkarte ») ne porte que des marques d'envoi « <tag>_<nom> » → vrai : sa part
--   (ses clés) ne montre aucune Schicht, elle reste telle quelle. B7 (433650, state:wa_ohne) n'est pas touché.
-- RESTE AU CLIENT (inchangé, déjà fait à l'écran) : le juge PAR CASE d'une semaine envoyée (copie envoyée,
--   index 17 ; case ajoutée ou changée après l'envoi → « unsichtbar » / « kopie »). Le serveur ne juge que la
--   semaine entière : c'est le cas mesuré (session MA qui lit une semaine jamais envoyée).
-- INTERRUPTEUR : app_config.read_from["ma:schichten_nur_versendet"] = "an". Clé absente (aujourd'hui) : la
--   branche rend app_state_ma_plan_sicht comme avant, octet pour octet.
-- ALLUMAGE (train 43) : staging d'abord (cohérent avec l'écran depuis le 06.11).
-- ROLLBACK : immédiat : update public.app_config set value = value - 'ma:schichten_nur_versendet' where key = 'read_from';
--   complet : rejouer le corps sauvé avant (pg_get_functiondef de app_state_ma_projektion), puis
--   drop function public.app_state_b6_woche_sichtbar(text, text), public.app_state_b6_woche_leer(jsonb).
-- BANC : src/__tests__/t42-sql/b6-schichten-unversendet-pglite.test.js.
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
begin
  if not coalesce((select c.value ->> 'ma:schichten_nur_versendet' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return true;   -- AUS : aujourd'hui
  end if;
  v_tag := regexp_replace(p_key, '^(demo:)?plan:week:', '');
  if p_name is not null and v_tag <> '' and v_tag <> p_key then
    begin
      select a.value::jsonb into v_wa from public.app_state a where a.key = v_pf || 'state:wa';
    exception when others then v_wa := null;
    end;
    if jsonb_typeof(v_wa) = 'object' and exists (
         select 1 from jsonb_each(v_wa) x(k, v)
          where left(x.k, length(v_tag) + 1) = v_tag || '_'
            and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = p_name
            and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
      return true;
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

create or replace function public.app_state_b6_woche_leer(p_w jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when jsonb_typeof(p_w) is distinct from 'object' or jsonb_typeof(p_w -> 'blocks') is distinct from 'array' then p_w
    else p_w || jsonb_build_object('blocks', coalesce((
      select jsonb_agg(jsonb_build_object('a', '', 'rn', '', 't', '["","","","","","",""]'::jsonb,
                                          'd', '[]'::jsonb, 'p', '[]'::jsonb, 'm', '[]'::jsonb) order by x.n)
        from jsonb_array_elements(p_w -> 'blocks') with ordinality x(b, n)), '[]'::jsonb))
  end
$$;
revoke all on function public.app_state_b6_woche_leer(jsonb) from public, anon, authenticated;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_projektion(text,text,jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$    when 'plan_woche'  then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)$a$;
  v_neu text := $n$    when 'plan_woche'  then case when public.app_state_b6_woche_sichtbar(p_key, v_akte.ma_name)   -- 433655 B6 (14.11.2026) : semaine non envoyée → vide sous read_from["ma:schichten_nur_versendet"] = "an"
                                 then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
                                 else public.app_state_b6_woche_leer(p_wert) end$n$;
  v_n int;
begin
  if v_def is null then raise notice '433655 : app_state_ma_projektion absente — rien'; return; end if;
  if position('433655 B6' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '433655 : motif d''ancrage trouvé % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;
