-- =============================================================================
-- 20261113433610 · A16 (train 42) — WOCHENPLAN : seul `schreiben.plan` écrit le plan côté serveur
-- (RPC + policies), exception « ses colonnes » LN / Material (K05.22). SOUS AUS.
-- Réécriture de 20261031110400_k4_k05_plan_schreiben (branche fix/cockpit-k4-k05-plan-schreiben,
-- jamais posée) sur les corps EN VIGUEUR.
-- =============================================================================
-- CONSTAT : `plan.write` est porté en production par administrator, geschaeftsfuehrung, einsatzleiter,
--   teamleiter, kraftstoff, fuhrpark, materialwirtschaft, ln_manager (rollenrechte-produktion.json) ;
--   `schreiben.plan` seulement par administrator, geschaeftsfuehrung, einsatzleiter. L'écran ne laisse
--   écrire le plan qu'à `schreiben.plan` (planRechtFehler : sauf la colonne LN / Material de chacun).
--   Le serveur, lui :
--    · plan_woche_schreiben (enveloppe T14 431130 → _monat_vorher (Papierkorb) → noyau) ne regarde que
--      plan.write ; la garde 20261104120000 (aud_b) borne les rôles plan.write SANS plan.anlegen à leurs
--      familles de colonnes, mais teamleiter (plan.write + plan.anlegen) réécrit toute la semaine ;
--    · les policies d'écriture de plan_wochen, plan_bloecke, schichten, schicht_zeilen, zuweisungen,
--      baustellen_hinweise ne demandent que plan.write / plan.anlegen (écriture REST directe).
-- CE QUE CE FICHIER POSE (rejouable ; aucun droit de role_permissions touché ; aucune donnée) :
--  ① fonctions NEUVES (revoke public, anon ; search_path public, pg_temp) :
--     plan_nur_schreiben_plan_an()  — l'interrupteur (lu dans app_config) ;
--     plan_schreiben_plan_ok(bool)  — la condition des policies : AUS → true ; AN → schreiben.plan,
--                                      ou (argument true) schreiben.ln / schreiben.material ;
--     plan_leer_normal(jsonb), plan_spalten_ohne(jsonb,bool,bool), plan_woche_nur_eigene_spalten(text,jsonb,jsonb)
--                                    — reprises mot pour mot de la source : « la semaine ne change que
--                                      dans MES colonnes » (LN : rn, jour 3/5 ; Material : m ; stand 16 libre).
--  ② GREFFE de l'enveloppe plan_woche_schreiben (431130, avec T21 431170 / 432520) : avant l'interrupteur
--     T14, si AN et l'appelant a plan.write SANS schreiben.plan et que la semaine ne change pas que dans
--     ses colonnes → 42501 « Keine Berechtigung, den Wochenplan zu schreiben » (texte de la source).
--     Motif unique « if not public.plan_monat_zu_server_ein() or v_claims = '' » (> 1 → exception ;
--     fonction ou motif absents (431130 non posée) → NOTICE, rien) ; marque « 433610 A16 ».
--     Si 431130 est rejouée APRÈS ce fichier, elle recrée l'enveloppe sans la greffe : rejouer 433610.
--  ③ policies d'écriture des six tables, recréées : la branche plan.write / plan.anlegen reçoit
--     « and (select public.plan_schreiben_plan_ok(...)) ». AUS → condition vraie = l'accès d'aujourd'hui.
--     AN → schreiben.plan ; UPDATE de plan_bloecke / schichten / schicht_zeilen accepte aussi
--     schreiben.ln / schreiben.material (la garde de colonnes trg_00_spalten_check, 20261104030000, borne
--     déjà quelles colonnes). La branche « ma propre zuweisung » du Mitarbeiter reste mot pour mot.
--     ÉCART À LA SOURCE (voulu) : la source fermait l'UPDATE REST sans exception de colonnes.
--  NON ICI : app_state plan:week:* (copie KV), tables de confirmation, wochenplan_versand (comme la source).
-- INTERRUPTEUR : app_config.read_from["planung:nur_schreiben_plan"] = "an". Clé absente (aujourd'hui) =
--   comportement d'aujourd'hui. Allumage : staging d'abord ; le Papierkorb du plan (papierkorb_wiederherstellen,
--   même porte) est alors aussi réservé à schreiben.plan.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'planung:nur_schreiben_plan' where key = 'read_from';
--   complet : rejouer 20261112431130 puis 20261112431170 et 20261113432890 (enveloppe sans la greffe) ;
--   les policies d'avant : 20260912140000, 20260717000005, 20260912230000 (voir 110400) ;
--   drop function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb), public.plan_spalten_ohne(jsonb, boolean, boolean),
--     public.plan_leer_normal(jsonb), public.plan_schreiben_plan_ok(boolean), public.plan_nur_schreiben_plan_an();
--   (les policies doivent être recréées AVANT le drop de plan_schreiben_plan_ok).
-- Banc : src/__tests__/t42-sql/a16-plan-nur-schreiben-plan-pglite.test.js.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.plan_nur_schreiben_plan_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'planung:nur_schreiben_plan' = 'an'
                     from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.plan_nur_schreiben_plan_an() from public, anon;
grant execute on function public.plan_nur_schreiben_plan_an() to authenticated, service_role;
comment on function public.plan_nur_schreiben_plan_an() is
  'A16 433610 : true seulement si app_config.read_from["planung:nur_schreiben_plan"] = "an" (K05.22). Standard AUS.';

create or replace function public.plan_schreiben_plan_ok(p_spalten boolean default false)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select not public.plan_nur_schreiben_plan_an()
         or public.authorize('schreiben.plan')
         or (coalesce(p_spalten, false) and (public.authorize('schreiben.ln') or public.authorize('schreiben.material')))
$$;
revoke all on function public.plan_schreiben_plan_ok(boolean) from public, anon;
grant execute on function public.plan_schreiben_plan_ok(boolean) to authenticated, service_role;
comment on function public.plan_schreiben_plan_ok(boolean) is
  'A16 433610 : condition des policies du plan. AUS → true ; AN → schreiben.plan, ou (p_spalten) schreiben.ln / schreiben.material.';

-- « Leer » wie im Client (pfadeGeaendert) : "" = null = fehlend ; leere Enden weg.
create or replace function public.plan_leer_normal(p jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_teile jsonb[] := '{}';
  v_obj   jsonb := '{}'::jsonb;
  v_e     record;
  v_n     jsonb;
  v_len   int;
begin
  if p is null or jsonb_typeof(p) = 'null' then return null; end if;
  if jsonb_typeof(p) = 'string' then
    return case when p #>> '{}' = '' then null else p end;
  end if;
  if jsonb_typeof(p) = 'array' then
    for v_e in select value from jsonb_array_elements(p) with ordinality t(value, n) order by n loop
      v_teile := v_teile || public.plan_leer_normal(v_e.value);
    end loop;
    v_len := coalesce(array_length(v_teile, 1), 0);
    while v_len > 0 and v_teile[v_len] is null loop v_len := v_len - 1; end loop;
    if v_len = 0 then return null; end if;
    return (select jsonb_agg(coalesce(x, 'null'::jsonb) order by i)
              from unnest(v_teile[1:v_len]) with ordinality u(x, i));
  end if;
  if jsonb_typeof(p) = 'object' then
    for v_e in select key, value from jsonb_each(p) loop
      v_n := public.plan_leer_normal(v_e.value);
      if v_n is not null then v_obj := v_obj || jsonb_build_object(v_e.key, v_n); end if;
    end loop;
    return case when v_obj = '{}'::jsonb then null else v_obj end;
  end if;
  return p;
end $$;
revoke all on function public.plan_leer_normal(jsonb) from public, anon, authenticated;
grant execute on function public.plan_leer_normal(jsonb) to service_role;

-- Ein Kasten ohne die Spalten, die ein Spalten-Schreiber ändern darf, und ohne den Stand (Tag 16).
create or replace function public.plan_spalten_ohne(p_blk jsonb, p_ln boolean, p_mat boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public.plan_leer_normal(case
    when jsonb_typeof(p_blk) is distinct from 'object' then p_blk
    else (p_blk - 'd'
            - (case when p_ln then 'rn' else '' end)
            - (case when p_mat then 'm' else '' end))
         || jsonb_build_object('d', coalesce((
              select jsonb_agg(case
                       when jsonb_typeof(t.value) = 'array' then coalesce((
                         select jsonb_agg(case
                                  when e.n - 1 = 16 or (p_ln and e.n - 1 in (3, 5)) then 'null'::jsonb
                                  else e.value end order by e.n)
                           from jsonb_array_elements(t.value) with ordinality e(value, n)), '[]'::jsonb)
                       else t.value end order by t.n)
                from jsonb_array_elements(public.als_array(p_blk -> 'd')) with ordinality t(value, n)),
              '[]'::jsonb))
    end);
$$;
revoke all on function public.plan_spalten_ohne(jsonb, boolean, boolean) from public, anon, authenticated;
grant execute on function public.plan_spalten_ohne(jsonb, boolean, boolean) to service_role;

-- true : l'appelant (schreiben.ln / schreiben.material) ne change cette semaine que dans SES colonnes.
-- Mêmes jugements de Kasten que le noyau (pas touché / déjà ainsi / conflit : le noyau n'écrit rien).
create or replace function public.plan_woche_nur_eigene_spalten(p_tag text, p_woche jsonb, p_gelesen jsonb)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ln     boolean := public.authorize('schreiben.ln');
  v_mat    boolean := public.authorize('schreiben.material');
  v_tag    text := btrim(coalesce(p_tag, ''));
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb;
  v_gel    jsonb;
  v_hash   text[];
  v_alt    jsonb := null;
  v_i      int;
  v_h_neu  text;
  v_h_alt  text;
  v_h_gel  text;
begin
  if not (v_ln or v_mat) then return false; end if;
  if v_tag = '' or p_woche is null or jsonb_typeof(p_woche) <> 'object' then return false; end if;
  select * into v_w from public.plan_wochen where tag = v_tag for update;
  if not found or v_w.kopf is null then return false; end if;           -- une semaine neuve n'est pas une colonne
  if p_gelesen is null then return true; end if;                        -- noyau : erst_lesen, n'écrit rien
  if v_w.struktur_hash is distinct from (p_gelesen ->> 'struktur') then
    return true;                                                         -- noyau : struktur_geaendert, n'écrit rien
  end if;
  if public.plan_struktur_hash(p_woche) is distinct from v_w.struktur_hash then return false; end if;
  if public.plan_montag(p_woche ->> 'monday') is distinct from v_w.monday
     or public.plan_leer_normal(p_woche - 'blocks' - 'monday') is distinct from public.plan_leer_normal(v_w.kopf - 'monday') then
    return false;
  end if;
  v_blocks := public.als_array(p_woche -> 'blocks');
  v_gel := coalesce(p_gelesen -> 'bloecke', '[]'::jsonb);
  select coalesce(array_agg(inhalt_hash order by block_index), '{}') into v_hash
    from public.plan_bloecke where woche_id = v_w.id;
  if jsonb_array_length(v_blocks) <> coalesce(array_length(v_hash, 1), 0) then return false; end if;
  for v_i in 0..(jsonb_array_length(v_blocks) - 1) loop
    v_h_neu := public.plan_kasten_hash(v_blocks -> v_i);
    v_h_alt := v_hash[v_i + 1];
    v_h_gel := v_gel ->> v_i;
    if v_h_neu is not distinct from v_h_gel then continue; end if;   -- pas touché
    if v_h_neu is not distinct from v_h_alt then continue; end if;   -- déjà ainsi
    if v_h_alt is distinct from v_h_gel then continue; end if;       -- conflit : le noyau n'écrit rien
    if v_alt is null then
      v_alt := public.als_array(public.plan_woche_lesen(v_tag) -> 'woche' -> 'blocks');
    end if;
    if public.plan_spalten_ohne(v_blocks -> v_i, v_ln, v_mat)
       is distinct from public.plan_spalten_ohne(v_alt -> v_i, v_ln, v_mat) then
      return false;
    end if;
  end loop;
  return true;
end $$;
revoke all on function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb) to service_role;
comment on function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb) is
  'A16 433610 (K05.22) : true si l''appelant (schreiben.ln / schreiben.material) ne change que ses colonnes — l''exception de planung.js planRechtFehler, côté serveur.';

-- ② ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.plan_woche_schreiben(text,jsonb,jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$  if not public.plan_monat_zu_server_ein() or v_claims = ''$a$;
  v_neu text := $n$  -- 433610 A16 (K05.22) : sous read_from["planung:nur_schreiben_plan"] = "an", plan.write sans schreiben.plan
  -- n'écrit la semaine que si elle ne change que dans ses colonnes (schreiben.ln / schreiben.material).
  if public.plan_nur_schreiben_plan_an()
     and coalesce(current_setting('josan.aud_b_eine_spalte', true), '') <> 'on'
     and public.authorize('plan.write')
     and not public.authorize('schreiben.plan')
     and not public.plan_woche_nur_eigene_spalten(p_tag, p_woche, p_gelesen) then
    raise exception 'Keine Berechtigung, den Wochenplan zu schreiben' using errcode = '42501';
  end if;
$n$;
  v_n int;
begin
  if v_def is null then raise notice '433610 : plan_woche_schreiben absente — rien'; return; end if;
  if position('433610 A16' in v_def) > 0 then return; end if;            -- déjà greffée
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433610 : motif absent (enveloppe T14 431130 non posée ?) — rien ; rejouer 433610 après elle'; return; end if;
  if v_n <> 1 then raise exception '433610 : motif d''ancrage trouvé % fois dans plan_woche_schreiben (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu || v_alt);
end
$do$;
revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
-- Les policies d'écriture : même expression qu'aujourd'hui, ET plan_schreiben_plan_ok (vraie sous AUS).
do $a16$
declare
  t text;
begin
  foreach t in array array['plan_wochen', 'plan_bloecke', 'schichten', 'schicht_zeilen'] loop
    continue when to_regclass('public.' || t) is null;
    execute format('drop policy if exists %I on public.%I', t || '_insert', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check ((select public.authorize('plan.anlegen')) and (select public.plan_schreiben_plan_ok(false)))$p$, t || '_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_update', t);
    execute format($p$create policy %I on public.%I for update to authenticated
      using ((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(%s)))
      with check ((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(%s)))$p$,
      t || '_update', t, (t <> 'plan_wochen')::text, (t <> 'plan_wochen')::text);
    execute format('drop policy if exists %I on public.%I', t || '_delete', t);
    execute format($p$create policy %I on public.%I for delete to authenticated
      using ((select public.authorize('plan.anlegen')) and (select public.plan_schreiben_plan_ok(false)))$p$, t || '_delete', t);
  end loop;

  if to_regclass('public.zuweisungen') is not null then
    execute 'drop policy if exists zuweisungen_insert on public.zuweisungen';
    execute $p$create policy zuweisungen_insert on public.zuweisungen for insert to authenticated
      with check ((select public.authorize('plan.anlegen')) and (select public.plan_schreiben_plan_ok(false)))$p$;
    execute 'drop policy if exists zuweisungen_update on public.zuweisungen';
    execute $p$create policy zuweisungen_update on public.zuweisungen for update to authenticated
      using (((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(false)))
             or mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
      with check (((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(false)))
             or mitarbeiter_id = (select public.eigene_mitarbeiter_id()))$p$;
    execute 'drop policy if exists zuweisungen_delete on public.zuweisungen';
    execute $p$create policy zuweisungen_delete on public.zuweisungen for delete to authenticated
      using ((select public.authorize('plan.anlegen')) and (select public.plan_schreiben_plan_ok(false)))$p$;
  end if;

  if to_regclass('public.baustellen_hinweise') is not null then
    execute 'drop policy if exists baustellen_hinweise_insert on public.baustellen_hinweise';
    execute $p$create policy baustellen_hinweise_insert on public.baustellen_hinweise for insert to authenticated
      with check ((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(false)))$p$;
    execute 'drop policy if exists baustellen_hinweise_update on public.baustellen_hinweise';
    execute $p$create policy baustellen_hinweise_update on public.baustellen_hinweise for update to authenticated
      using ((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(false)))
      with check ((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(false)))$p$;
    execute 'drop policy if exists baustellen_hinweise_delete on public.baustellen_hinweise';
    execute $p$create policy baustellen_hinweise_delete on public.baustellen_hinweise for delete to authenticated
      using ((select public.authorize('plan.write')) and (select public.plan_schreiben_plan_ok(false)))$p$;
  end if;
end
$a16$;
