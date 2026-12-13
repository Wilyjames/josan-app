-- =============================================================================
-- 20261213122000 · rouge-t4 (13.12.2026) — LA CLÉ zwilling:alle_sinne_1213 LUE UNE FOIS PAR INSTRUCTION DANS netz_motor_stufe.
-- =============================================================================
-- CE QUI CASSAIT (mesuré, PGlite, chaîne entière) : 20261213120000 (Z1 fix 4) a reposé netz_motor_stufe avec un appel à
--  zwilling_alle_sinne_an() pour CHAQUE élément au-dessus du niveau 1 ; cette fonction relit app_config à chaque appel.
--  Une instruction sur les 275 éléments × 4 lisait app_config 746 fois au lieu de 14 (bancs R3 netz-echt-alles ⑦ et
--  netz-echt-schutz F3 : « une évaluation par transaction, rien par élément »). Même clé AUS : le coût est payé partout.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table, aucune donnée, aucun droit nouveau) :
--  ① public.netz_schutz_cache — le corps EN VIGUEUR (20261202000480) + la clé zwilling:alle_sinne_1213 lue dans la MÊME
--     requête que les deux clés du Netz (une colonne de plus, aucune lecture de plus), posée en cache local avec le même
--     tampon (instruction + écritures d'app_config dans la transaction).
--     public.zwilling_alle_sinne_tx() — même réponse que zwilling_alle_sinne_an(), lue dans ce cache ; sans cache, la
--     fonction d'hier. Exécutable par service_role seulement.
--  ② public.netz_motor_stufe — le corps EN VIGUEUR (20261213120000) à UNE ligne près : zwilling_alle_sinne_tx() au lieu de
--     zwilling_alle_sinne_an(). Mêmes arguments, même résultat, mêmes réglages, mêmes droits.
-- AUS (clé absente ou ≠ « an ») : même réponse qu'avant, à l'octet ; seule la lecture d'app_config n'est plus répétée.
-- Paie : rien lu, rien changé. Aucun DELETE, aucun DROP.
-- INVERSE : supabase/rollback/20261213122000_rouge_t4_alle_sinne_einmal_inverse.sql (rend les corps de 20261213120000 et de
--  20261202000480 ; n'efface rien).
-- =============================================================================

-- ① netz_schutz_cache : le corps EN VIGUEUR (20261202000480) + la clé du Zwilling lue dans la même requête (lignes « rouge-t4 »)
create or replace function public.netz_schutz_cache(p_klassen boolean default false)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_kl regclass := to_regclass('public.netz_schutz_klassen');
  v_ab regclass := to_regclass('public.tagesbericht_ablaeufe');   -- relecture M3 F2 : les modèles (empreintes)
  v_c text := coalesce(current_setting('josan.netz_schutz_cache', true), '');
  v_stempel text;
  v_an boolean;
  v_st boolean;
  v_k boolean;
  v_zw boolean;   -- rouge-t4 (13.12) : la clé zwilling:alle_sinne_1213, lue dans la MÊME requête que les deux clés du Netz (hier : —)
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_kl) + pg_stat_get_xact_tuples_updated(v_kl) + pg_stat_get_xact_tuples_deleted(v_kl), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ab) + pg_stat_get_xact_tuples_updated(v_ab) + pg_stat_get_xact_tuples_deleted(v_ab), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and (not coalesce(p_klassen, false) or right(v_c, 1) = 't') then
    return split_part(v_c, '#', 2);
  end if;
  if split_part(v_c, '#', 1) = v_stempel then
    v_an := substr(split_part(v_c, '#', 2), 1, 1) = 't';
    v_st := substr(split_part(v_c, '#', 2), 2, 1) = 't';
  else
    select coalesce(value->>'netz:schutz_erweitert_1202', '') = 'an', coalesce(value->>'netz:stufen_1201' = 'an', false),
           coalesce(value->>'zwilling:alle_sinne_1213', '') = 'an'   -- rouge-t4 (13.12) : une colonne de plus, aucune lecture de plus (hier : —)
      into v_an, v_st, v_zw from public.app_config where key='read_from';
    perform set_config('josan.zwilling_alle_sinne', v_stempel || '#' || case when coalesce(v_zw, false) then 't' else 'f' end, true);   -- rouge-t4 (13.12) : lu par zwilling_alle_sinne_tx (hier : —)
    v_an := coalesce(v_an, false);
    v_st := coalesce(v_st, false);
    perform set_config('josan.netz_schutz_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_lesungen', true), ''), '0')::int + 1)::text, true);
  end if;
  v_k := coalesce(p_klassen, false) or v_an;
  if v_k then
    if v_ab is null then
      perform set_config('josan.nsk_' || md5(k.art || ':' || k.element), case when k.art = 'signal' then k.kategorie else '' end, true)
         from public.netz_schutz_klassen k;
    else
      -- UNE lecture des modèles : les empreintes vivantes (une clé en double dans un modèle mal formé = pas d'empreinte)
      perform set_config('josan.nsk_' || md5(k.art || ':' || k.element),
                         case when k.art = 'signal' or k.fingerabdruck = l.fp then k.kategorie else '' end, true)
         from public.netz_schutz_klassen k
         left join (select x.schluessel, case when count(*) = 1 then min(x.fp) end fp
                      from public.tagesbericht_ablaeufe a
                     cross join lateral (
                       select 'ablauf:' || a.id, md5(a.name)
                       union all
                       select 'schritt:' || a.id || '#' || (s ->> 'nr'), md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
                         from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s) x(schluessel, fp)
                     group by x.schluessel) l on l.schluessel = k.art || ':' || k.element;
      perform set_config('josan.netz_schutz_modell_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_modell_lesungen', true), ''), '0')::int + 1)::text, true);
    end if;
    perform set_config('josan.netz_schutz_klassen_lesungen', (coalesce(nullif(current_setting('josan.netz_schutz_klassen_lesungen', true), ''), '0')::int + 1)::text, true);
  end if;
  v_c := (case when v_an then 't' else 'f' end) || (case when v_st then 't' else 'f' end) || (case when v_k then 't' else 'f' end);
  perform set_config('josan.netz_schutz_cache', v_stempel || '#' || v_c, true);
  return v_c;
end;
$$;

revoke all on function public.netz_schutz_cache(boolean) from public, anon, authenticated;
grant execute on function public.netz_schutz_cache(boolean) to service_role;

-- ①bis zwilling_alle_sinne_tx : la réponse que le cache vient de poser pour CETTE instruction ; sans cache, la fonction d'hier
create or replace function public.zwilling_alle_sinne_tx()
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_c text;
begin
  if to_regprocedure('public.netz_schutz_cache(boolean)') is null then
    return coalesce(public.zwilling_alle_sinne_an(), false);
  end if;
  perform public.netz_schutz_cache(false);   -- déjà lu dans l'instruction : aucune lecture d'app_config
  v_c := coalesce(current_setting('josan.zwilling_alle_sinne', true), '');
  if split_part(v_c, '#', 1) = split_part(coalesce(current_setting('josan.netz_schutz_cache', true), ''), '#', 1)
     and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  return coalesce(public.zwilling_alle_sinne_an(), false);   -- jamais deviné : à défaut, la lecture d'hier
end;
$$;
revoke all on function public.zwilling_alle_sinne_tx() from public, anon, authenticated;
grant execute on function public.zwilling_alle_sinne_tx() to service_role;

-- ② netz_motor_stufe : le corps EN VIGUEUR (20261213120000) + la lecture unique de la clé (une ligne « rouge-t4 ») ---------
create or replace function public.netz_motor_stufe(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_null boolean;
  v_st int;
  v_gewollt int;
  v_schutz text;
  v_max int;
  v_standard boolean := false;   -- M9 (02.12) netz-echt-anwenden (F2) : niveau tiré du défaut global (hier : —)
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
  v_alles boolean;   -- M9 (02.12) netz-echt-alles : la décision « tous les Abläufe » en vigueur, lue (cache de la transaction) pour un geste sous garde-fou seulement (hier : —)
  v_geld boolean;   -- lot T0 (04.12) netz:geld_stufe1_1204 : le geste touche l'argent (geld / kunde) — calculé sous la clé AN seulement (hier : —)
  v_hand jsonb := '{}'::jsonb;   -- Z1 fix 4 (zwilling:alle_sinne_1213) : la ligne du catalogue, rendue avec le niveau (hier : —)
begin
  select bool_or(s.stufe = 0) into v_null from public.netz_motor_stufen s
   where s.aktion in (p_aktion, 'alle')
     and ((s.art = 'ablauf' and s.element = p_ablauf)
       or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
       or (s.art = 'signal' and s.element = p_signal));
  if coalesce(v_null, false) then
    v_st := 0;
  else
    select s.stufe into v_st from public.netz_motor_stufen s
     where s.aktion in (p_aktion, 'alle')
       and ((s.art = 'ablauf' and s.element = p_ablauf)
         or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
         or (s.art = 'signal' and s.element = p_signal))
     order by case s.art when 'signal' then 0 when 'schritt' then 1 else 2 end, (s.aktion = 'alle')
     limit 1;
    if v_st is null then
      v_st := case when jsonb_typeof(w #> array['stufen_standard', p_aktion]) = 'number'
                   then greatest(0, least(case when (w #>> array['stufen_standard', p_aktion])::numeric::int > 1 then case when public.netz_echt_frei_tx() then 3 else 1 end else 1 end, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (02.12) netz-echt-anwenden R3 : la condition lue UNE fois par transaction (netz_echt_frei_tx, cache set_config local) (hier : netz_echt_standard_frei() à chaque élément)
      v_standard := true;   -- M9 (02.12) netz-echt-anwenden (F2) : la valeur vient du défaut global, pas d'une ligne (hier : —)
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- M9 (02.12) netz-schutz-erweitert : sous AN, la clé netz:stufen_1201 vient du cache de l'instruction (hier : netz_motor_schalter à chaque appel)
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz is not null then v_alles := public.netz_echt_alles_tx(); end if;   -- M9 (02.12) netz-echt-alles (hier : —)
  if v_schutz = 'paie' then
    v_st := case when v_alles then least(v_st, 1) else 0 end;   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », la paie au niveau 1 (le moteur propose, la Leitung décide) ; sinon 0 (M9 (01.12) R4) (hier : 0)
  elsif v_schutz is not null and (not v_alles or v_schutz = 'neu') then   -- M9 (02.12) netz-echt-alles : sous la décision, les autres garde-fous (et « extra ») ne plafonnent plus ; relecture M3 n° 6 (A) : « neu » (non classé) reste ≤ 1 (hier : « neu » sans plafond sous la décision)
    v_st := least(v_st, 1);
  end if;
  if v_schutz is distinct from 'paie' and public.netz_geld_stufe1_tx() then   -- lot T0 (04.12) : décision de la propriétaire « Argent ≤ niveau 1 », clé netz:geld_stufe1_1204 AN seulement ; la paie garde sa règle ci-dessus (hier : —)
    v_geld := coalesce(v_schutz in ('geld', 'kunde'), false) or (left(v_cache, 1) = 't' and public.netz_geld_stufe1_klasse(p_ablauf, p_nr, p_signal));   -- lot T0 : le juge rend geld / kunde, OU l'Einstufung (empreinte vivante) classe l'Ablauf, l'étape ou le signal geld / kunde
    if v_geld and public.netz_kunde_stufe3_tx() then v_geld := public.netz_kunde_stufe3_geld(p_ablauf, p_nr, p_signal, v_schutz); end if;   -- lot T14 (04.12) netz:kunde_stufe3_1204 : sous CETTE clé seulement, « kunde » seul (Rechnung, Angebot, Nachtrag, LN … sans mot ni classe d'argent) n'est plus plafonné par le lot T0 ; l'argent (juge geld, sujet classé geld, mot d'argent) reste ≤ 1 (hier : —)
    if v_geld then v_st := least(v_st, 1); end if;   -- lot T0 : ≤ 1, que netz:echt_alles_1202 soit en vigueur ou non
  end if;   -- lot T0
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) and not coalesce(v_alles, false) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », le défaut 3 vaut pour tout élément (hier : darf_3 seul)
  end if;
  if not coalesce(p_simulation, false) and v_st > 1 and public.zwilling_alle_sinne_tx() then   -- Z1 fix 4 : une seule main — au-dessus du niveau de la ligne, le Netz propose seulement (hier : —) ; rouge-t4 (13.12) : la clé lue UNE fois par instruction, rien par élément (hier : zwilling_alle_sinne_an() à chaque élément)
    v_hand := coalesce(public.zwilling_eine_hand_netz(p_ablauf), '{}'::jsonb);   -- Z1 fix 4 : pas de ligne rattachée → l'échelle du Netz seule, comme hier
    if v_hand <> '{}'::jsonb and not coalesce((v_hand #>> '{hand,darf}')::boolean, false) then v_st := 1; end if;   -- Z1 fix 4 : « wartet auf Ja »
  end if;   -- Z1 fix 4
  if v_geld and left(v_cache, 1) = 't' then   -- lot T0 : darf_3 faux pour l'argent (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', false) || v_hand;   -- lot T0 ; Z1 fix 4 : || v_hand ({} AUS)
  end if;   -- lot T0
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null or (v_schutz not in ('paie', 'neu') and coalesce(v_alles, false))) || v_hand;   -- Z1 fix 4 : || v_hand ({} AUS) ;   -- M9 (02.12) netz-echt-alles : sous la décision, tout sauf la paie peut monter à 3 (hier : v_schutz is null)
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz) || v_hand;   -- Z1 fix 4 : || v_hand ({} AUS)
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

