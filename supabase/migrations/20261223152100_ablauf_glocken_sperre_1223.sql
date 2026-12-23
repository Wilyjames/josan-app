-- =============================================================================
-- 20261223152100 · C2-SPERRE (23.12.2026) — les cloches d'échéance ne parlent de blocage que si la Sperre est activée.
-- ORDRE DU CHEF (23.12., 14:00) : « sans la Sperre il ne doit y avoir aucun blocage ».
-- ICI :
--   ① dokument_ablauf_sperrt(uuid)     ce document, une fois échu, ferme-t-il son porteur ? (cases de la Plansperre, Pflicht,
--                                      interrupteur général ; faux si un autre exemplaire va plus loin). Aucune écriture.
--   ② erinnerungen_verarbeiten()       escalade d'un « dokument_ablauf » : kritisch seulement si ① ; sinon wichtig, « kein Sperrgrund ».
--                                      Les autres types (Bestätigung, Tankbeleg, Leistungsnachweis) : inchangés.
--   ③ dok_ablauf_ma_soll(date)         « nicht mehr planbar » seulement si ① ; sinon « Bitte lade das neue Dokument … hoch ».
--   ④ plan_sperre_pruefen, plan_sperre_tabelle_pruefen : la phrase du refus dit que la Plansperre est eingeschaltet. Le refus ne change pas.
-- Mêmes identifiants, destinataires et moments : aucune cloche de plus. Les cloches déjà parties ne sont pas réécrites.
-- Aucune donnée du métier changée, aucun calcul de paie. REJOUABLE. Demande 20261223152000 (plansperre_haupt_ein).
-- INVERSE : supabase/rollback/20261223152100_ablauf_glocken_sperre_1223_inverse.sql
-- CONTRÔLE (attendu : true, true, true) :
--   select to_regprocedure('public.dokument_ablauf_sperrt(uuid)') is not null as frage,
--          (select prosrc like '%dokument_ablauf_sperrt%' from pg_proc where oid = 'public.erinnerungen_verarbeiten()'::regprocedure) as eskalation,
--          (select prosrc like '%dokument_ablauf_sperrt%' from pg_proc where oid = 'public.dok_ablauf_ma_soll(date)'::regprocedure) as traeger;
-- BANC : src/__tests__/c2-sperre-1223/ablauf-glocken-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.dokument_ablauf_sperrt(p_dok uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.plansperre_haupt_ein() and exists (
    select 1
      from public.ma_dokumente d
      join public.dokument_typen t on t.id = d.typ_id and t.aktiv
      join public.mitarbeiter m on m.id = d.mitarbeiter_id
     where d.id = p_dok and d.deleted_at is null and d.ablauf_am is not null
       -- un autre exemplaire va plus loin : l'échéance de celui-ci ne ferme rien
       and not exists (select 1 from public.ma_dokumente x
                        where x.mitarbeiter_id = d.mitarbeiter_id and x.typ_id = d.typ_id and x.id <> d.id and x.deleted_at is null
                          and (x.ablauf_am is null or x.ablauf_am > d.ablauf_am))
       -- le type concerne cette personne : la clause ① de ma_voraussetzung_offen (20261110112000), à l'identique
       and ((t.pflicht and not (
              translate(lower(coalesce(t.name, '')), 'äÄ', 'aa') ~ '(bahnarzt|psycholog)'
              and not exists (
                select 1 from unnest(case when coalesce(array_length(m.funktionen, 1), 0) > 0 then m.funktionen else array['200'] end) f
                 where not coalesce(public.funktions_code(f) in ('200', '250', '300', 'HELFER', 'ARB', 'ARBEITER', 'BAE', 'BE', 'BAHNERDER', 'SAS'), false))))
         or (not coalesce(t.pflicht, false) and exists (
              select 1 from unnest(coalesce(t.voraussetzung_fuer_funktionen, '{}')) c
                join unnest(coalesce(m.funktionen, '{}')) f on public.funktions_code(f) = public.funktions_code(c)))));
$$;
revoke all on function public.dokument_ablauf_sperrt(uuid) from public, anon, authenticated;
grant execute on function public.dokument_ablauf_sperrt(uuid) to service_role;
comment on function public.dokument_ablauf_sperrt(uuid) is
  'Schließt dieses Dokument nach seinem Ablauf seinen Träger (Plansperre eingeschaltet)? Nur für die Glocken; das Urteil bleibt bei ma_voraussetzung_offen.';

-- ② ③ ④ : les corps en place, avec leurs droits et réglages ---------------------------------------------------------
do $flick$
declare
  v_def text;
  v_paar text[];
  v_fn  regprocedure;
begin
  v_def := pg_get_functiondef('public.erinnerungen_verarbeiten()'::regprocedure);
  if position('dokument_ablauf_sperrt' in v_def) = 0 then
    foreach v_paar slice 1 in array array[
      ['r.eskalation_rolle, ''eskalation_'' || r.typ, ''kritisch'',',
       'r.eskalation_rolle, ''eskalation_'' || r.typ, (case when r.typ = ''dokument_ablauf'' and not public.dokument_ablauf_sperrt(r.ref_id) then ''wichtig'' else ''kritisch'' end)::public.notification_prioritaet,'],
      ['''Keine Reaktion trotz Erinnerung — bitte übernehmen.'',',
       'case when r.typ <> ''dokument_ablauf'' then ''Keine Reaktion trotz Erinnerung — bitte übernehmen.''
             when public.dokument_ablauf_sperrt(r.ref_id) then ''Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.''
             else ''Bitte erneuern lassen. Erinnerung, kein Sperrgrund.'' end,']]
    loop
      if (length(v_def) - length(replace(v_def, v_paar[1], ''))) / length(v_paar[1]) <> 1 then
        raise exception '20261223152100 : erinnerungen_verarbeiten n''a pas le corps attendu (%)', v_paar[1];
      end if;
      v_def := replace(v_def, v_paar[1], v_paar[2]);
    end loop;
    execute v_def;
  end if;

  v_def := pg_get_functiondef('public.dok_ablauf_ma_soll(date)'::regprocedure);
  if position('dokument_ablauf_sperrt' in v_def) = 0 then
    foreach v_paar slice 1 in array array[
      [''' · nicht mehr planbar''',
       ''' · '' || case when exists (select 1 from public.ma_dokumente x where coalesce(nullif(x.source_key, ''''), x.id::text) = public.uk_js_text(d -> ''id'') and public.dokument_ablauf_sperrt(x.id)) then ''nicht mehr planbar'' else ''Bitte lade das neue Dokument in deiner Personalakte hoch.'' end'],
      ['jsonb_build_object(''t'', ''nicht mehr planbar'')',
       'jsonb_build_object(''t'', substr(text, length(v_typname || '' — abgelaufen seit '' || v_datum || '' · '') + 1))']]
    loop
      if (length(v_def) - length(replace(v_def, v_paar[1], ''))) / length(v_paar[1]) <> 1 then
        raise exception '20261223152100 : dok_ablauf_ma_soll n''a pas le corps attendu (%)', v_paar[1];
      end if;
      v_def := replace(v_def, v_paar[1], v_paar[2]);
    end loop;
    execute v_def;
  end if;

  foreach v_fn in array array['public.plan_sperre_pruefen(text,date,uuid,jsonb,integer[])'::regprocedure,
                              'public.plan_sperre_tabelle_pruefen(text,uuid,uuid,uuid,text,text,uuid,uuid[],text,text)'::regprocedure] loop
    v_def := pg_get_functiondef(v_fn);
    continue when position('(Plansperre eingeschaltet: Nachweis abgelaufen oder fehlt)' in v_def) > 0;
    if position('(Plansperre: Nachweis fehlt oder abgelaufen)' in v_def) = 0 then raise exception '20261223152100 : % n''a pas la phrase attendue', v_fn; end if;
    execute replace(v_def, '(Plansperre: Nachweis fehlt oder abgelaufen)', '(Plansperre eingeschaltet: Nachweis abgelaufen oder fehlt)');
  end loop;
end
$flick$;
