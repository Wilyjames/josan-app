-- =============================================================================
-- 20261113433720 · A20 (A.mig, 14.11.2026, train 42) — file:* : UN SALARIÉ N'ÉCRIT QUE SES FICHIERS ;
-- DES CLAIMS SANS RÔLE NE PASSENT PLUS. SOUS AUS.
-- =============================================================================
-- CONSTAT (mesuré sur le monde de la matrice RLS, droits de production) :
--   ① La session Mitarbeiter dépose n'importe quel file:<id> NEUF (« file:a1 ») : la règle « datei » de trg_15
--     (app_state_ma_datei, p_neu_zeile) note l'auteur et laisse passer, même quand l'id est déjà DÉSIGNÉ par la
--     pièce d'un autre (son Antrag, sa Quali, son LN) ou noté au nom d'un autre auteur (app_state_ma_dateiautor :
--     « on conflict do nothing » garde l'autre auteur, la ligne passe quand même). La règle « eigene_datei »
--     (app_state_ma_leseliste) ne juge que la lecture.
--   ② Des claims JWT sans 'role' (ou avec un rôle inconnu : ni authenticated ni service_role) écrivent file:*
--     comme une session normale : rien ne lit la claim 'role' sur ce chemin.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucun déclencheur neuf) :
--   ⓐ public.app_state_a20_an() — l'interrupteur, lu une fois ; exécutable par PERSONNE.
--   ⓑ public.app_state_a20_rolle_fehlt() — vrai si AN, des claims sont posées et leur 'role' n'est ni
--     authenticated ni service_role (absente, vide, inconnue, anon). Sans claims (SQL interne, migrations,
--     tâches planifiées) : faux. Exécutable par PERSONNE.
--   ⓒ public.app_state_a20_datei_belegt(text, text, text) — vrai si l'id est déjà à un AUTRE : auteur noté
--     ≠ auth.uid(), ou désigné par une entrée d'un autre (state:antraege / state:qualis par maId non vide ≠ le sien,
--     state:ln par « wer » ≠ son nom). Exécutable par PERSONNE.
--   ⓓ GREFFE de app_state_schreibbar(text) : en tête, file:* et ⓑ vrai → false (RLS : INSERT 42501, UPDATE
--     sans effet). Ancre unique « v_u := public.app_state_fileindex_dispo_schreib_urteil(p_key); » (432350).
--   ⓔ GREFFE de app_state_ma_datei(text, boolean, text, text) (corps 111940 + 421980) : dans la branche du
--     dépôt neuf, AN et ⓒ vrai → 'fremde Datei' (la garde trg_15 refuse comme pour un fichier d'autrui).
--     Ancre unique « if p_neu_zeile then ».
--   Gardes : motif ≠ 1 → exception ; fonction absente → NOTICE et rien ; marqueur « 433720 A20 ».
-- INTERRUPTEUR : app_config.read_from["datei:eigene_mit_rolle"] = "an". Clé absente (aujourd'hui) : ⓑ et la
--   greffe ⓔ rendent faux, les deux corps continuent octet pour octet comme avant.
-- ALLUMAGE (train 43) : staging d'abord ; vérifier qu'aucun client (edge, script) n'écrit file:* avec des claims
--   sans 'role'.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'datei:eigene_mit_rolle' where key = 'read_from';
--   complet : rejouer les corps sauvés avant (pg_get_functiondef de app_state_schreibbar et app_state_ma_datei),
--   puis drop function public.app_state_a20_datei_belegt(text, text, text), public.app_state_a20_rolle_fehlt(),
--   public.app_state_a20_an().
-- BANC : src/__tests__/t42-sql/a20-file-a1-claims-pglite.test.js.
-- =============================================================================

create or replace function public.app_state_a20_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'datei:eigene_mit_rolle' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.app_state_a20_an() from public, anon, authenticated;

create or replace function public.app_state_a20_rolle_fehlt()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rolle  text;
begin
  if v_claims = '' or not public.app_state_a20_an() then return false; end if;
  begin
    v_rolle := v_claims::jsonb ->> 'role';
  exception when others then return true;   -- claims illisibles : pas de rôle sûr
  end;
  return coalesce(v_rolle, '') not in ('authenticated', 'service_role');
end;
$$;
revoke all on function public.app_state_a20_rolle_fehlt() from public, anon, authenticated;

create or replace function public.app_state_a20_datei_belegt(p_key text, p_id text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_fid text := substr(public.app_state_grundschluessel(p_key), length('file:') + 1);
  v_vor text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_j   jsonb;
begin
  if exists (select 1 from public.app_state_ma_dateiautor d where d.key = p_key and d.profil is distinct from auth.uid()) then
    return true;
  end if;
  begin
    select s.value::jsonb into v_j from public.app_state s where s.key = v_vor || 'state:antraege';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_fid
           and nullif(btrim(coalesce(e ->> 'maId', '')), '') is not null and btrim(e ->> 'maId') is distinct from p_id) then
      return true;
    end if;
    select s.value::jsonb into v_j from public.app_state s where s.key = v_vor || 'state:qualis';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_fid
           and nullif(btrim(coalesce(e ->> 'maId', '')), '') is not null and btrim(e ->> 'maId') is distinct from p_id) then
      return true;
    end if;
    select s.value::jsonb into v_j from public.app_state s where s.key = v_vor || 'state:ln';
    if jsonb_typeof(v_j) = 'object' and exists (select 1 from jsonb_each(v_j) e(k, v)
         where jsonb_typeof(v) = 'object' and v ->> 'fileId' = v_fid
           and nullif(btrim(coalesce(v ->> 'wer', '')), '') is not null
           and public.app_state_ma_namensschluessel(v ->> 'wer') is distinct from p_name) then
      return true;
    end if;
  exception when others then null;   -- une valeur illisible ne désigne personne
  end;
  return false;
end;
$$;
revoke all on function public.app_state_a20_datei_belegt(text, text, text) from public, anon, authenticated;

-- ⓓ greffe de app_state_schreibbar --------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_schreibbar(text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$  v_u := public.app_state_fileindex_dispo_schreib_urteil(p_key);$a$;
  v_neu text := $n$  -- 433720 A20 (14.11.2026) : file:* refusé à des claims sans rôle sous read_from["datei:eigene_mit_rolle"] = "an"
  if v_gk like 'file:%' and public.app_state_a20_rolle_fehlt() then return false; end if;
$n$;
  v_n int;
begin
  if v_def is null then raise notice '433720 : app_state_schreibbar absente — rien'; return; end if;
  if position('433720 A20' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433720 : ancre 432350 absente de app_state_schreibbar dans ce monde — rien'; return; end if;
  if v_n <> 1 then raise exception '433720 : motif d''ancrage (schreibbar) trouvé % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu || v_alt);
end
$do$;
grant execute on function public.app_state_schreibbar(text) to authenticated, service_role;

-- ⓔ greffe de app_state_ma_datei ----------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_datei(text,boolean,text,text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$  if p_neu_zeile then
$a$;
  v_neu text := $n$  if p_neu_zeile then
    -- 433720 A20 (14.11.2026) : un dépôt neuf sur un id déjà à un autre est refusé sous read_from["datei:eigene_mit_rolle"] = "an"
    if public.app_state_a20_an() and public.app_state_a20_datei_belegt(p_key, p_id, p_name) then
      return 'fremde Datei';
    end if;
$n$;
  v_n int;
begin
  if v_def is null then raise notice '433720 : app_state_ma_datei absente — rien'; return; end if;
  if position('433720 A20' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '433720 : motif d''ancrage (ma_datei) trouvé % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
