-- =============================================================================
-- 20261224022200 · Z3 (25.12.2026, compte 4) — LE RÉGLEUR : TOUT DE SUITE PARTOUT, ET QUI L'A CHANGÉ.
-- ORDRE DU CHEF, 25.12. : « Le régleur également, pareil, doit être corrigé, optimisé, calibré, précis. »
-- ÉCRITE SEULEMENT : COORD la pose. Numéro donné par COORD, 25.12.2026.
--   ① les délais de l'entreprise (betriebswerte_verlauf, 019400) et les valeurs de secours (standardwerte_verlauf, 20261223150400) envoient le même signal VIDE que
--      les treize tables de 019300 : un autre appareil ouvert relit tout de suite (avant : cinq minutes au plus). Même clé, zwilling:einstellung_sofort_1225.
--   ② zwilling_einstellung_spuren_1225() : par réglage, le DERNIER changement : avant, après, quand, quel profil ; le nom de la personne seulement pour qui règle
--      (Geschäftsführung, Administrator). Lecture seule, garde du Regler. Les niveaux posés en masse par une migration (sans personne) n'y sont pas : ce n'est pas un geste.
--   ③ les Fristen que le SERVEUR doit lire (relances du Netz : Erinnerung, Vertretung, Leitung, GF ; « Aufgabe eskaliert » ; relances de confirmation ; délai d'un pas ;
--      TÜV et Führerschein) : les greffes de 20261213700000 ne se posaient que par un geste à part (zwilling_f2b_anwenden). Sans lui, la valeur s'enregistrait et rien ne
--      la lisait. Ici elles se posent si zwilling:fristen_wirken_1213 est allumée ; déjà posée : rien. Une fonction qui a changé entre-temps : un avertissement, le reste passe.
--      LU EN PRODUCTION par COORD (25.12., 15:47) : aucune des six fonctions ne lisait sa Frist. Aucun délai réglé : le résultat reste celui d'avant, à l'identique (banc).
--      Les greffes posées ICI sont notées en commentaire de la fonction de ② : l'inverse retire celles-là, pas celles du geste.
-- Aucune valeur, aucun droit, aucune table changés. Rejouable.
-- INVERSE : supabase/rollback/20261224022200_regler_sofort_und_spur_1225_inverse.sql
-- CONTRÔLE (true, true, puis « fehlt » vide) :
--   select to_regprocedure('public.zwilling_einstellung_spuren_1225()') is not null, array['betriebswerte_verlauf', 'standardwerte_verlauf'] <@ public.zwilling_einstellung_tabellen();
--   select coalesce(string_agg(btrim(g.marke), ', '), '') fehlt from public.zwilling_f2b_greffen_liste() g where g.teil = 'fristen' and strpos(pg_get_functiondef(to_regprocedure(g.fn)), g.marke) = 0;
-- BANC : src/__tests__/regler-beweis-1225/sofort-spur-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_einstellung_tabellen()
returns text[] language sql immutable set search_path = '' as $$
  select array['zwilling_frist', 'zwilling_soll', 'zwilling_regler_soll', 'zwilling_profilziel_soll', 'zwilling_schwelle_zahl', 'zwilling_stufe5', 'zwilling_autonomie',
               'zwilling_selbststaendigkeit', 'zwilling_ablauf_stufe', 'zwilling_schutz_regler', 'netz_motor_stufen', 'netz_motor_einstellungen', 'netz_signal_schwellen',
               'betriebswerte_verlauf', 'standardwerte_verlauf'];
$$;
revoke all on function public.zwilling_einstellung_tabellen() from public, anon, authenticated;
grant execute on function public.zwilling_einstellung_tabellen() to service_role;

do $$
declare
  t text;
begin
  if to_regprocedure('public.zwilling_einstellung_melden()') is null then return; end if;
  foreach t in array array['betriebswerte_verlauf', 'standardwerte_verlauf'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_97_zwilling_einstellung_ein on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_neu on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_weg on public.%I', t);
    execute format('create trigger trg_97_zwilling_einstellung_ein after insert on public.%I referencing new table as neu for each statement execute function public.zwilling_einstellung_melden()', t);
    execute format('create trigger trg_97_zwilling_einstellung_neu after update on public.%I referencing old table as alt new table as neu for each statement execute function public.zwilling_einstellung_melden()', t);
    execute format('create trigger trg_97_zwilling_einstellung_weg after delete on public.%I referencing old table as alt for each statement execute function public.zwilling_einstellung_melden()', t);
  end loop;
end $$;

create or replace function public.zwilling_einstellung_spuren_1225()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_leitung boolean;
  v_aus jsonb;
begin
  ich := public.zwilling_regler_garde();
  v_leitung := public.zwilling_regler_leitung(ich) is not null;
  with alle as (
    (select distinct on (h.art, h.ziel) h.art, h.ziel, h.vorher, h.nachher, h.am, h.von_profil, h.von
       from public.zwilling_regler_verlauf h
      where h.art in ('frist', 'soll') or (h.art = 'autonomie' and h.von is not null)
      order by h.art, h.ziel, h.am desc, h.id desc)
    union all
    (select distinct on (b.schluessel) 'betriebswert', b.schluessel, to_jsonb(b.vorher), to_jsonb(b.nachher), b.am, null::text, b.von
       from public.betriebswerte_verlauf b order by b.schluessel, b.am desc, b.id desc)
    union all
    (select distinct on (s.schluessel) 'wert', s.schluessel, to_jsonb(s.vorher), to_jsonb(s.nachher), s.am, null::text, s.von
       from public.standardwerte_verlauf s order by s.schluessel, s.am desc, s.id desc)
  )
  select jsonb_agg(jsonb_build_object('art', a.art, 'ziel', a.ziel, 'vorher', a.vorher, 'nachher', a.nachher, 'am', a.am,
           'von_profil', coalesce(a.von_profil, p.drole), 'wer', case when v_leitung and p.id is not null then nullif(btrim(p.name), '') end) order by a.am desc)
    into v_aus
    from alle a left join public.profiles p on p.id = a.von;
  return jsonb_build_object('spuren', coalesce(v_aus, '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_einstellung_spuren_1225() from public, anon;
grant execute on function public.zwilling_einstellung_spuren_1225() to authenticated, service_role;

-- ③ les Fristen lues par le serveur
-- sans valeur réglée, le délai d'avant EXACTEMENT : l'aide arrondissait 0 à 1 (un pas voulu « le jour même » aurait gagné un jour)
create or replace function public.zwilling_frist_wirkt_int(p_art text, p_element text, p_hier int, p_einheit text,
                                                           p_projekt text default null, p_profil text default null)
returns int language sql stable security definer set search_path = '' as $$
  select case when p_hier is null or n.w = p_hier then p_hier else greatest(1, round(n.w))::int end
    from (select public.zwilling_frist_wirkt_num(p_art, p_element, p_hier::numeric, p_einheit, p_projekt, p_profil) w) n;
$$;
revoke all on function public.zwilling_frist_wirkt_int(text, text, int, text, text, text) from public, anon, authenticated;
grant execute on function public.zwilling_frist_wirkt_int(text, text, int, text, text, text) to service_role;
do $$
declare
  g record;
  v_fn regprocedure := 'public.zwilling_einstellung_spuren_1225()'::regprocedure;
  v_neu text := '';
begin
  if to_regprocedure('public.zwilling_f2b_greffen_liste()') is null or not public.zwilling_fristen_wirken_an() then
    raise notice '20261224022200 : zwilling:fristen_wirken_1213 aus, die Fristen des Servers bleiben, wie sie sind'; return;
  end if;
  for g in select * from public.zwilling_f2b_greffen_liste() l where l.teil = 'fristen' loop
    begin
      continue when strpos(pg_get_functiondef(to_regprocedure(g.fn)), g.marke) > 0;
      perform public.zwilling_f2b_greffen(g.fn, g.motiv, g.neu, g.marke);
      v_neu := v_neu || ' ' || btrim(g.marke);
    exception when others then raise warning '20261224022200 : % nicht verbunden (%)', btrim(g.marke), sqlerrm;
    end;
  end loop;
  if v_neu <> '' then
    execute format('comment on function public.zwilling_einstellung_spuren_1225() is %L', coalesce(obj_description(v_fn, 'pg_proc'), 'hier verbunden:') || v_neu);
  end if;
end $$;
