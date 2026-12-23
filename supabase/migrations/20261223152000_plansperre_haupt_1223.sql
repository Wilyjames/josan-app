-- =============================================================================
-- 20261223152000 · C2-SPERRE (23.12.2026) — l'interrupteur général « Plansperre: aus / ein » au serveur.
-- ORDRE DU CHEF (23.12., 14:00) : « sans la Sperre il ne doit y avoir aucun blocage ».
-- CLÉ : app_config.read_from['plansperre.haupt_1223'] = 'aus' → aucun papier ne ferme plus personne. Absente ou toute autre
--   valeur : EIN, l'état d'aujourd'hui. Cette migration ne pose PAS la clé : après elle, rien ne change.
-- ICI :
--   ① plansperre_haupt_ein()            la question, une seule (miroir de plansperreHaupt1223.js)
--   ② dokument_typ_gedeckt(uuid, uuid)  éteint → « couvert ». Ses deux seuls lecteurs, ma_voraussetzung_offen (planbar) et
--                                       ma_gesperrte_funktionen (fonctions fermées, plan_sperre_serveur), suivent ensemble
--   ③ waechter_ablauf_stempel_1223()    lit aussi la clé et ① : une clé posée à la main est vue au tick suivant (5 minutes)
--   ④ plansperre_haupt_setzen(boolean)  le bouton de l'écran : droit sonder.dokumentregel, journal, recalcul sans cloche
-- NON TOUCHÉ : planbar_medizinisch. Il répond à une question, il ne ferme rien ; le client applique l'interrupteur à sa réponse, et
--   l'écran a besoin de la vraie réponse pour dire combien de personnes seraient bloquées.
-- Aucune donnée du métier changée, aucun calcul de paie. REJOUABLE.
-- INVERSE : supabase/rollback/20261223152000_plansperre_haupt_1223_inverse.sql
-- CONTRÔLE (après la pose : ein = true, geflickt = true, stempel = true) :
--   select public.plansperre_haupt_ein() as ein,
--          (select prosrc like '%plansperre_haupt_ein%' from pg_proc where oid = 'public.dokument_typ_gedeckt(uuid,uuid)'::regprocedure) as geflickt,
--          (select prosrc like '%plansperre.haupt_1223%' from pg_proc where oid = to_regprocedure('public.waechter_ablauf_stempel_1223()')) as stempel;
-- BANC : src/__tests__/c2-sperre-1223/haupt-serveur-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.plansperre_haupt_ein()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'plansperre.haupt_1223' from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'aus';
$$;
revoke all on function public.plansperre_haupt_ein() from public, anon;
grant execute on function public.plansperre_haupt_ein() to authenticated, service_role;
comment on function public.plansperre_haupt_ein() is
  'Plansperre insgesamt: false nur, wenn read_from[plansperre.haupt_1223] = aus. Dann sperrt kein Nachweis.';

-- ② et ③ : les corps en place, avec leurs droits et réglages, plus un seul morceau chacun -------------------------
do $flick$
declare
  v_def text;
  v_alt text;
begin
  v_def := pg_get_functiondef('public.dokument_typ_gedeckt(uuid,uuid)'::regprocedure);
  if position('plansperre_haupt_ein' in v_def) = 0 then
    v_alt := 'select exists (';
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception '20261223152000 : dokument_typ_gedeckt n''a pas le corps attendu';
    end if;
    execute replace(v_def, v_alt, 'select not public.plansperre_haupt_ein() or exists (');
  end if;

  if to_regprocedure('public.waechter_ablauf_stempel_1223()') is null then
    raise notice '20261223152000 : waechter_ablauf_stempel_1223 absente, rien à y ajouter';
    return;
  end if;
  v_def := pg_get_functiondef('public.waechter_ablauf_stempel_1223()'::regprocedure);
  if position('plansperre.haupt_1223' in v_def) = 0 then
    v_alt := 'c.value -> ''plansperre.je_funktion'')';
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 or position('''dokument_typ_gedeckt'',' in v_def) = 0 then
      raise exception '20261223152000 : waechter_ablauf_stempel_1223 n''a pas le corps attendu';
    end if;
    execute replace(replace(v_def, v_alt, 'c.value -> ''plansperre.je_funktion'', c.value -> ''plansperre.haupt_1223'')'),
                    '''dokument_typ_gedeckt'',', '''dokument_typ_gedeckt'', ''plansperre_haupt_ein'',');
  end if;
end
$flick$;

-- ④ ---------------------------------------------------------------------------
create or replace function public.plansperre_haupt_setzen(p_an boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  ich        uuid := auth.uid();
  v_vorher   boolean;
  v_still    text := current_setting('josan.planbar_still', true);
  v_gesperrt int;
  m          record;
begin
  if ich is null
     or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, true))
     or not coalesce(public.hat_recht_fuer(ich, 'sonder.dokumentregel'), false) then
    raise exception 'Keine Berechtigung — Sperrregel für Nachweise (sonder.dokumentregel)' using errcode = '42501';
  end if;
  if p_an is null then
    raise exception 'plansperre_haupt_setzen : an oder aus fehlt' using errcode = '22023';
  end if;
  perform 1 from public.app_config c where c.key = 'read_from' and jsonb_typeof(c.value) = 'object' for update;
  if not found then
    raise exception 'read_from fehlt' using errcode = 'P0002';
  end if;
  v_vorher := public.plansperre_haupt_ein();
  if v_vorher is distinct from p_an then
    update public.app_config c
       set value = c.value || jsonb_build_object('plansperre.haupt_1223', case when p_an then 'ein' else 'aus' end),
           geaendert_von = ich,
           geaendert_am = now()
     where c.key = 'read_from';
    -- planbar / gesperrte_funktionen suivent tout de suite. Un réglage n'est pas un événement par personne : journal, sans cloche.
    perform set_config('josan.planbar_still', 'on', true);
    for m in select id from public.mitarbeiter loop
      perform public.mitarbeiter_planbar_setzen(m.id);
    end loop;
    perform set_config('josan.planbar_still', coalesce(v_still, ''), true);
    perform public.log_event('plansperre.haupt', 'app_config', null,
      jsonb_build_object('vorher', case when v_vorher then 'ein' else 'aus' end, 'nachher', case when p_an then 'ein' else 'aus' end, 'von', ich));
  end if;
  select count(*) into v_gesperrt from public.mitarbeiter where coalesce(array_length(gesperrte_funktionen, 1), 0) > 0;
  return jsonb_build_object('an', p_an, 'geaendert', v_vorher is distinct from p_an, 'gesperrt', v_gesperrt);
end $$;
revoke all on function public.plansperre_haupt_setzen(boolean) from public, anon;
grant execute on function public.plansperre_haupt_setzen(boolean) to authenticated;
comment on function public.plansperre_haupt_setzen(boolean) is
  'Schaltet die Plansperre insgesamt ein oder aus (read_from[plansperre.haupt_1223]); Recht sonder.dokumentregel; protokolliert (plansperre.haupt).';
