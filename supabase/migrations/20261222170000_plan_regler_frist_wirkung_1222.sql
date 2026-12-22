-- =============================================================================
-- PLAN 1222 · REGLER (C2-PLAN-REGLER, 22.12.2026) — L'EFFET D'UNE FRIST EN HEURES, AVANT DE VALIDER.
-- Clé commune planspiel:plan_konzept_1222 (AUS : 55000, rien n'est rendu ; aucune fonction existante n'est touchée).
-- zwilling_hebel_rejeu (20261213640600) rejoue huit Fristen sur les cas réels, mais ne rend que des nombres de cas. Ici : le
-- même rejeu, plus les heures que ces cas portent (zwilling_fakten.daten.stunden), pour l'entreprise ou une seule Baustelle.
--   · LECTURE SEULE (stable), aucune table neuve, aucune ligne écrite ; Leitung seulement (zwilling_darf_regeln).
--   · Que des sommes : jamais un titre, un nom, un identifiant de cas.
--   · Une Schicht nommée par plusieurs cas compte une fois (sa plus grande valeur). Un cas sans heures est COMPTÉ À PART
--     (ohne_stunden), jamais mis à 0. geschaetzt : combien de ces cas portent une estimation.
-- Inverse : supabase/rollback/20261222170000_plan_regler_frist_wirkung_1222_inverse.sql
-- =============================================================================
create or replace function public.zwilling_frist_wirkung(p_element text, p_wert numeric, p_tage int default 28, p_baustelle text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_ort text := nullif(btrim(coalesce(p_baustelle, '')), '');
  v_regeln text[];
  v_art text;
  v_einheit text;
  v_konzept numeric;
  v_max numeric;
  v_hier numeric;
  v_zeile jsonb;
  v_res jsonb;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if coalesce((select c.value ->> 'planspiel:plan_konzept_1222' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Ausgeschaltet' using errcode = '55000';
  end if;
  -- les mêmes huit Fristen que zwilling_hebel_rejeu ; vorschuss_2t n'a pas d'heures (paie) : absente ici
  select d.regeln, d.art, d.einheit, d.wert, d.maxi into v_regeln, v_art, v_einheit, v_konzept, v_max
    from (values
      ('plan_bestaetigt', array['schicht_unbestaetigt'],                                                'vor_woche',  'tage',     2::numeric, 14::numeric),
      ('ln_3t',           array['ln_fehlt', 'ln_freigabe_ohne_empfaenger'],                              'nach_woche', 'werktage', 3, 20),
      ('abwesenheit_tag', array['abwesenheit_offen'],                                                    'alter',      'tage',     1, 14),
      ('ruecklauf_2t',    array['ln_ruecklauf_zu_pruefen', 'ln_korrektur_angefordert', 'ln_abgelehnt'],  'alter',      'werktage', 2, 20),
      ('blockiert_2t',    array['aufgabe_blockiert', 'aufgabe_ueberfaellig'],                            'alter',      'tage',     2, 14),
      ('beleg_48h',       array['kraftstoff_offen'],                                                     'alter',      'stunden', 48, 240),
      ('nk_5t',           array['nk_bewertung_offen'],                                                   'alter',      'werktage', 5, 20)
    ) d(element, regeln, art, einheit, wert, maxi)
   where d.element = p_element;
  if v_art is null or p_wert is null or p_wert < 0 or p_wert > v_max or p_tage is null or p_tage < 7 or p_tage > 84 or length(coalesce(v_ort, '')) > 200 then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  v_zeile := public.zwilling_frist_wert('objektiv', p_element, v_ort);
  v_hier := coalesce((v_zeile ->> 'wert')::numeric, v_konzept);
  with f as (
    select z.id, z.erste_am, coalesce(z.geschlossen_am, now()) ende, z.frist,
           coalesce(nullif(z.daten ->> 'sid', ''), case when z.objekt_art = 'schicht' then nullif(z.objekt_ref, '') end, 'fall:' || z.id) schicht,
           case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end stunden,
           coalesce(z.daten ->> 'geschaetzt', '') = 'true' geschaetzt
      from public.zwilling_fakten z
     where z.regel = any (v_regeln) and z.erste_am >= now() - make_interval(days => p_tage)
       and (v_ort is null or btrim(z.daten ->> 'baustelle') = v_ort)
  ), m as (
    select f.schicht, f.stunden, f.geschaetzt,
      case v_art
        when 'alter' then case v_einheit
            when 'stunden' then extract(epoch from (f.ende - f.erste_am)) / 3600.0
            when 'werktage' then public.zwilling_werktage(f.erste_am, f.ende)::numeric
            else extract(epoch from (f.ende - f.erste_am)) / 86400.0 end
        when 'vor_woche' then case when f.frist is null then null
            else ((f.ende at time zone 'Europe/Berlin')::date - f.frist)::numeric end
        else case when f.frist is null then null
            when (f.ende at time zone 'Europe/Berlin')::date <= f.frist then -public.zwilling_werktage((f.ende at time zone 'Europe/Berlin')::date::timestamptz, f.frist::timestamptz)::numeric
            else public.zwilling_werktage(f.frist::timestamptz, f.ende)::numeric end
      end mass
      from f
  ), s as (
    select m.*, m.mass > (case v_art when 'alter' then v_hier else 0 end) vorher,
           m.mass > (case v_art when 'alter' then p_wert when 'vor_woche' then v_hier - p_wert else p_wert - v_hier end) nachher
      from m where m.mass is not null
  ), h as (   -- une Schicht, une fois
    select s.schicht, max(s.stunden) filter (where s.vorher) v, max(s.stunden) filter (where s.nachher) n from s group by s.schicht
  )
  select jsonb_build_object('element', p_element, 'baustelle', v_ort is not null, 'art', v_art, 'einheit', v_einheit, 'hier', v_hier, 'wert', p_wert, 'tage', p_tage,
      'ohne_frist', (select count(*) from m where m.mass is null),
      'heute', jsonb_build_object('anzahl', (select count(*) from s), 'spaet', (select count(*) from s where s.vorher),
        'stunden', (select round(sum(h.v), 1) from h), 'ohne_stunden', (select count(*) from s where s.vorher and s.stunden is null), 'geschaetzt', (select count(*) from s where s.vorher and s.geschaetzt and s.stunden is not null)),
      'simuliert', jsonb_build_object('anzahl', (select count(*) from s), 'spaet', (select count(*) from s where s.nachher),
        'stunden', (select round(sum(h.n), 1) from h), 'ohne_stunden', (select count(*) from s where s.nachher and s.stunden is null), 'geschaetzt', (select count(*) from s where s.nachher and s.geschaetzt and s.stunden is not null)),
      'gemessen_am', now())
    into v_res;
  return v_res;
end;
$$;
revoke all on function public.zwilling_frist_wirkung(text, numeric, int, text) from public, anon;
grant execute on function public.zwilling_frist_wirkung(text, numeric, int, text) to authenticated, service_role;
