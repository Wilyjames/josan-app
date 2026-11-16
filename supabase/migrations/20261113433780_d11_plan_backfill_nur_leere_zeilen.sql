-- =============================================================================
-- 20261113433780 · D11 (train 42) — BACKFILL DU PLAN : ne remplit que les lignes VIDES + mode ESSAI
-- (QCM D12 du propriétaire : « a) Seulement les lignes vides, avec essai »). SOUS AUS.
-- Réécriture de 20261031123400_qcm_d12_backfill_nur_leere (branche feat/qcm-los-d2, jamais posée) sur
-- backfill_woche_ersetzen(text, jsonb, boolean, uuid) posée par 20261031099400 (seule définition en vigueur).
-- =============================================================================
-- CONSTAT : backfill_woche_ersetzen réécrit chaque Schicht de la semaine
--   (on conflict (source_key) do update set baustelle_id, datum, von, bis, typ, status, kritisch, notiz)
--   sans regarder ce que la table porte : staging 29.10, 343 Schichten réécrites avec l'état plus ancien du KV.
--   099400 a ajouté la photo et arrêté les suppressions ; l'écrasement est resté.
-- CE QUE CE FICHIER POSE (rejouable ; aucun droit ; aucune donnée ; aucune signature changée) :
--  ① backfill_schicht_leer(uuid) NEUVE (reprise de la source) : vide = notiz, typ, von, bis nuls, status
--     « geplant », pas kritisch, ET aucune ligne ne la référence (clés étrangères lues dans pg_constraint,
--     backfill_sicherungen exclue). Une ligne absente est la plus vide.
--  ② backfill_nur_leere_an() NEUVE : l'interrupteur (lu dans app_config).
--  ③ GREFFE de backfill_woche_ersetzen (4 paramètres, signature et droits inchangés), 5 motifs uniques :
--     AN : une ligne existante non vide n'est PAS touchée (ni photo, ni upsert, ni zuweisungen) mais reste
--          COMPTÉE dans schichten / zuweisungen (l'Edge Function compare ces deux nombres à son calcul) ;
--          la réponse gagne nur_leere, neu, gefuellt, uebersprungen ; ueberschrieben = les lignes vides réécrites.
--     ESSAI (réglage local josan.backfill_probe = on, posé seulement par ④) : la décision est calculée et
--          rendue (probe: true, wuerde_entfernen…) AVANT la photo : rien n'est écrit.
--     AUS et hors essai : le corps d'avant, octet pour octet (aucune branche neuve n'est prise).
--     Motif compté (≠ 1 → exception), fonction absente → NOTICE ; marque « 433780 D11 ».
--  ④ backfill_woche_probe(text, jsonb, boolean) NEUVE : l'essai (service_role seul). Elle refuse si la
--     greffe manque (sinon l'appel écrirait).
--  Suppression (p_loeschen) : inchangée, comme la source.
-- INTERRUPTEUR : app_config.read_from["backfill:nur_leere"] = "an". Clé absente (aujourd'hui) = backfill d'aujourd'hui.
--   L'essai suit l'interrupteur (il dit ce qu'un vrai lancement ferait MAINTENANT).
--   Coût nommé par le propriétaire : AN, une semaine changée dans le KV n'est plus rattrapée sur une ligne
--   qui porte quelque chose (comptée uebersprungen).
-- ROLLBACK : immédiat : update public.app_config set value = value - 'backfill:nur_leere' where key = 'read_from';
--   complet : rejouer le bloc create or replace function public.backfill_woche_ersetzen de 20261031099400 et ses
--   revoke/grant ; drop function if exists public.backfill_woche_probe(text, jsonb, boolean),
--   public.backfill_nur_leere_an(), public.backfill_schicht_leer(uuid);
-- Banc : src/__tests__/t42-sql/d11-backfill-nur-leere-pglite.test.js.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.backfill_schicht_leer(p_id uuid)
returns boolean
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  r record;
  n bigint;
  v_leer boolean;
begin
  if p_id is null then return true; end if;
  select (s.notiz is null
          and s.typ is null
          and s.von is null and s.bis is null
          and s.status = 'geplant'::public.schicht_status
          and coalesce(s.kritisch, false) = false)
    into v_leer
    from public.schichten s
   where s.id = p_id;
  if v_leer is null then return true; end if;  -- la ligne n'existe pas
  if not v_leer then return false; end if;
  -- Et rien ne doit la référencer : les tables viennent de pg_constraint, aucune liste écrite à la main.
  for r in
    select k.relname as kind, a.attname as spalte
      from pg_constraint c
      join pg_class k on k.oid = c.conrelid
      join pg_namespace ns on ns.oid = k.relnamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      join pg_attribute ziel on ziel.attrelid = c.confrelid and ziel.attnum = c.confkey[1]
     where c.contype = 'f'
       and c.confrelid = 'public.schichten'::regclass
       and cardinality(c.conkey) = 1
       and ziel.attname = 'id'
       and ns.nspname = 'public'
       and k.relkind in ('r', 'p') and not k.relispartition
       and k.relname <> 'backfill_sicherungen'
     order by k.relname, a.attname
  loop
    execute format('select count(*) from public.%I t where t.%I = $1', r.kind, r.spalte)
      into n using p_id;
    if n > 0 then return false; end if;
  end loop;
  return true;
end;
$$;
revoke all on function public.backfill_schicht_leer(uuid) from public, anon, authenticated;
grant execute on function public.backfill_schicht_leer(uuid) to service_role;
comment on function public.backfill_schicht_leer(uuid) is
  'D11 433780 (QCM D12) : une Schicht est vide si elle ne porte rien et que rien ne la référence (pg_constraint).';

-- ② ---------------------------------------------------------------------------
create or replace function public.backfill_nur_leere_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'backfill:nur_leere' = 'an'
                     from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.backfill_nur_leere_an() from public, anon, authenticated;
grant execute on function public.backfill_nur_leere_an() to service_role;
comment on function public.backfill_nur_leere_an() is
  'D11 433780 : true seulement si app_config.read_from["backfill:nur_leere"] = "an". Standard AUS.';

-- ③ ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.backfill_woche_ersetzen(text,jsonb,boolean,uuid)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text[] := array[
    -- 1. les déclarations
$a1$  v_fk boolean := false;
begin$a1$,
    -- 2. la décision, avant le verrou et la photo
$a2$  -- Ce qui sera réécrit, ce qui manque au KV, l'ancien format : verrouillés.
  select coalesce(array_agg(s.id), '{}') into v_alt
    from (select id from public.schichten where source_key = any (v_keys) for update) s;$a2$,
    -- 3. l'essai, avant la photo
$a3$  -- La photo AVANT la première écriture.$a3$,
    -- 4. la ligne qui porte quelque chose n'est pas touchée
$a4$    v_z := coalesce(v_s->'zuweisungen', '[]'::jsonb);

    insert into public.schichten$a4$,
    -- 5. la réponse
$a5$  return jsonb_build_object('tag', p_tag, 'lauf', v_lauf, 'loeschen', p_loeschen,$a5$];
  v_neu text[] := array[
$n1$  v_fk boolean := false;
  -- 433780 D11 : read_from["backfill:nur_leere"] = "an" → seules les lignes vides ; josan.backfill_probe = on → essai.
  v_d11_nur_leere boolean := public.backfill_nur_leere_an();
  v_d11_probe boolean := coalesce(current_setting('josan.backfill_probe', true), '') = 'on';
  v_d11_da uuid;
  v_d11_neu integer := 0;
  v_d11_gefuellt integer := 0;
  v_d11_uebersprungen integer := 0;
begin$n1$,
$n2$  -- (D11) qui sera écrit est décidé et compté AVANT la première écriture.
  if v_d11_nur_leere or v_d11_probe then
    foreach v_key in array v_keys loop
      select id into v_d11_da from public.schichten where source_key = v_key;
      if v_d11_da is null then
        v_d11_neu := v_d11_neu + 1;
      elsif v_d11_nur_leere and not public.backfill_schicht_leer(v_d11_da) then
        v_d11_uebersprungen := v_d11_uebersprungen + 1;
      else
        v_d11_gefuellt := v_d11_gefuellt + 1;
      end if;
    end loop;
  end if;
  -- Ce qui sera réécrit, ce qui manque au KV, l'ancien format : verrouillés.
  select coalesce(array_agg(s.id), '{}') into v_alt
    from (select id from public.schichten where source_key = any (v_keys) for update) s
   where case when v_d11_nur_leere then public.backfill_schicht_leer(s.id) else true end;$n2$,
$n3$  -- (D11) l'essai calcule et n'écrit rien (ni photo, ni upsert, ni zuweisung).
  if v_d11_probe then
    select count(*)::integer, coalesce(sum(jsonb_array_length(coalesce(x->'zuweisungen', '[]'::jsonb))), 0)::integer
      into v_schichten, v_zuweisungen
      from jsonb_array_elements(p_schichten) x;
    return jsonb_build_object('tag', p_tag, 'lauf', v_lauf, 'probe', true,
                              'nur_leere', v_d11_nur_leere, 'loeschen', p_loeschen,
                              'schichten', v_schichten, 'zuweisungen', v_zuweisungen,
                              'neu', v_d11_neu, 'gefuellt', v_d11_gefuellt, 'uebersprungen', v_d11_uebersprungen,
                              'ueberschrieben', cardinality(v_alt),
                              'fehlend', cardinality(v_weg), 'altformat', cardinality(v_altformat),
                              'wuerde_entfernen', case when p_loeschen then cardinality(v_weg || v_altformat) else 0 end,
                              'entfernt', 0, 'gesichert', 0, 'bereinigung_fk', false);
  end if;
  -- La photo AVANT la première écriture.$n3$,
$n4$    v_z := coalesce(v_s->'zuweisungen', '[]'::jsonb);
    if v_d11_nur_leere then
      select id into v_d11_da from public.schichten where source_key = v_key;
      if v_d11_da is not null and not (v_d11_da = any (v_alt)) then
        -- (D11) cette ligne porte quelque chose : pas touchée, mais comptée (l'Edge Function compare).
        v_schichten := v_schichten + 1;
        v_zuweisungen := v_zuweisungen + jsonb_array_length(v_z);
        continue;
      end if;
    end if;

    insert into public.schichten$n4$,
$n5$  return (case when v_d11_nur_leere
                then jsonb_build_object('nur_leere', true, 'neu', v_d11_neu, 'gefuellt', v_d11_gefuellt,
                                        'uebersprungen', v_d11_uebersprungen)
                else '{}'::jsonb end)
         || jsonb_build_object('tag', p_tag, 'lauf', v_lauf, 'loeschen', p_loeschen,$n5$];
  v_i int;
  v_n int;
begin
  if v_def is null then raise notice '433780 : backfill_woche_ersetzen(text,jsonb,boolean,uuid) absente — rien'; return; end if;
  if position('433780 D11' in v_def) > 0 then return; end if;            -- déjà greffée
  for v_i in 1..array_length(v_alt, 1) loop
    v_n := (length(v_def) - length(replace(v_def, v_alt[v_i], ''))) / length(v_alt[v_i]);
    if v_n <> 1 then
      raise exception '433780 : motif % trouvé % fois dans backfill_woche_ersetzen (attendu : 1)', v_i, v_n using errcode = 'P0001';
    end if;
  end loop;
  for v_i in 1..array_length(v_alt, 1) loop
    v_def := replace(v_def, v_alt[v_i], v_neu[v_i]);
  end loop;
  execute v_def;
end
$do$;
revoke all on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid) from public, anon, authenticated;
grant execute on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid) to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.backfill_woche_probe(p_tag text, p_schichten jsonb, p_loeschen boolean default false)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_r jsonb;
begin
  if to_regprocedure('public.backfill_woche_ersetzen(text,jsonb,boolean,uuid)') is null
     or position('433780 D11' in pg_get_functiondef('public.backfill_woche_ersetzen(text,jsonb,boolean,uuid)'::regprocedure)) = 0 then
    raise exception 'backfill_woche_probe : la greffe 433780 manque dans backfill_woche_ersetzen — essai refusé' using errcode = 'P0001';
  end if;
  perform set_config('josan.backfill_probe', 'on', true);
  v_r := public.backfill_woche_ersetzen(p_tag, p_schichten, p_loeschen, null);
  perform set_config('josan.backfill_probe', '', true);
  if not coalesce((v_r ->> 'probe')::boolean, false) then
    raise exception 'backfill_woche_probe : réponse sans probe — essai annulé' using errcode = 'P0001';
  end if;
  return v_r;
end;
$$;
revoke all on function public.backfill_woche_probe(text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.backfill_woche_probe(text, jsonb, boolean) to service_role;
comment on function public.backfill_woche_probe(text, jsonb, boolean) is
  'D11 433780 (QCM D12) : l''essai du backfill d''une semaine — rend neu / gefuellt / uebersprungen / ueberschrieben / wuerde_entfernen sans rien écrire. service_role.';
