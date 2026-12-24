-- JUMEAU-3 (24.12.2026, ordre du Chef : aucun plafond inventé ; décision COORD 18:21) — zwilling_regler_ziel : « Erreichbar » parle dès
-- DEUX semaines d'au moins 3 étapes (avant : quatre). La médiane porte sur les meilleures semaines, quatre au plus ; `erreichbar_aus`
-- (2, 3 ou 4) dit sur combien de semaines elle repose, pour que l'écran écrive « aus 2 Wochen ». Le reste de la fonction est celui de
-- 20261213090000, mot pour mot. Lecture seule ; aucune table touchée ; droits inchangés (create or replace les garde).
-- Retour : supabase/rollback/20261224009700_regler_erreichbar_ab_2_wochen_1224_inverse.sql
create or replace function public.zwilling_regler_ziel(p_modell text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_objektiv text := 'ablauf_fristgerecht:' || p_modell;
  v_ist jsonb;
  v_wochen jsonb;
  v_erreichbar numeric;
  v_aus int;
  v_soll jsonb;
  v_param jsonb := '[]'::jsonb;
  s record;
  v_f jsonb;
  v_w numeric;
  v_kand numeric;
  v_eff jsonb;
begin
  perform public.zwilling_regler_garde();
  if p_modell !~ '^[a-z0-9_]{2,40}$' then raise exception 'Unbekanntes Ziel' using errcode = '22023'; end if;
  v_ist := public.zwilling_ablauf_rejeu(p_modell, '{}'::jsonb, 28);
  -- douze semaines : la part des étapes tenues dans leur Frist, semaine par semaine (au moins 3 étapes pour compter)
  select coalesce(jsonb_agg(jsonb_build_object('woche', w, 'anzahl', n, 'quote', q) order by w), '[]'::jsonb) into v_wochen from (
    select date_trunc('week', a.erstellt at time zone 'Europe/Berlin')::date w, count(*)::int n,
           round(100.0 * count(*) filter (where public.zwilling_werktage(a.erstellt, coalesce(a.erledigt, now()))
             <= coalesce((public.zwilling_frist_wert('schritt', p_modell || '#' || a.nr) ->> 'wert')::numeric, 1e9)) / count(*), 1) q
      from public.zwilling_schritt_aufgaben(p_modell, 84) a where not a.storniert group by 1) x;
  select percentile_cont(0.5) within group (order by q) into v_erreichbar from (
    select (e ->> 'quote')::numeric q from jsonb_array_elements(v_wochen) e where (e ->> 'anzahl')::int >= 3
     order by (e ->> 'quote')::numeric desc limit 4) b
   where (select count(*) from jsonb_array_elements(v_wochen) e where (e ->> 'anzahl')::int >= 3) >= 2;
  -- combien de semaines portent ce niveau (2, 3 ou 4) : l'écran dit « aus 2 Wochen » tant qu'il y en a moins de quatre
  v_aus := case when v_erreichbar is null then null
                else least(4, (select count(*) from jsonb_array_elements(v_wochen) e where (e ->> 'anzahl')::int >= 3))::int end;
  select case when z.objektiv is not null then jsonb_build_object('wert', z.wert, 'herkunft', 'leitung', 'geaendert_am', z.geaendert_am)
              when v_erreichbar is not null then jsonb_build_object('wert', v_erreichbar, 'herkunft', 'verlauf', 'aus_wochen', v_aus)
              else jsonb_build_object('wert', 90, 'herkunft', 'ausgangswert') end
    into v_soll from (select 1) d left join public.zwilling_regler_soll z on z.objektiv = v_objektiv and z.aktiv;
  -- les paramètres : la Frist de chaque étape du modèle, et l'effet rejoué de trois autres valeurs
  for s in select distinct a.nr from public.zwilling_schritt_aufgaben(p_modell, 84) a where a.nr is not null
           union select (e ->> 'nr')::int from public.tagesbericht_ablaeufe t, jsonb_array_elements(t.schritte) e where t.id = p_modell
           order by 1 loop
    v_f := public.zwilling_frist_wert('schritt', p_modell || '#' || s.nr);
    continue when v_f is null;
    v_w := (v_f ->> 'wert')::numeric;
    v_eff := '[]'::jsonb;
    foreach v_kand in array array[greatest(1, v_w - 1), v_w + 1, v_w + 2] loop
      continue when v_kand = v_w;
      v_eff := v_eff || jsonb_build_array(jsonb_build_object('wert', v_kand,
        'rejeu', public.zwilling_ablauf_rejeu(p_modell, jsonb_build_object(s.nr::text, v_kand), 28)));
    end loop;
    v_param := v_param || jsonb_build_array(jsonb_build_object('art', 'schritt', 'element', p_modell || '#' || s.nr, 'nr', s.nr,
      'titel', (select e ->> 'titel' from public.tagesbericht_ablaeufe t, jsonb_array_elements(t.schritte) e where t.id = p_modell and (e ->> 'nr')::int = s.nr limit 1),
      'frist', v_f, 'varianten', v_eff));
  end loop;
  return jsonb_build_object('objektiv', v_objektiv, 'modell', p_modell,
    'name', coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = p_modell), p_modell),
    'ist', v_ist, 'wochen', v_wochen, 'erreichbar', v_erreichbar, 'erreichbar_aus', v_aus, 'soll', v_soll, 'parameter', v_param,
    'gemessen_am', now());
end;
$$;
