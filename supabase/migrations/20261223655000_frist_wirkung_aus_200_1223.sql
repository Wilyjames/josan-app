-- 20261223655000 (23.12.2026) C2-VITESSE-SERVEUR : UNE FONCTION ÉTEINTE NE REND PLUS UNE ERREUR 500.
--  AVANT : planspiel:plan_konzept_1222 AUS, zwilling_frist_wirkung levait 55000, que l'API rend en 500 : 247 erreurs en production le 23.12.
--  LE GESTE : la réponse est { fehler: true, code: '55000', aus: true } en 200, la forme que l'app (regler/wirkung.js) emploie déjà pour « éteint ».
--  Un profil sans droit reste refusé (42501), une mauvaise saisie aussi (22023) ; clé AN : le calcul d'hier.
--  Aucune donnée, aucun droit, aucune clé modifiés.
--  GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223655000_frist_wirkung_aus_200_1223_inverse.sql
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)') and position('20261223655000' in p.prosrc) > 0) then return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)')) is distinct from '5cfa88871585d45429380bedc00a0fb4' then
    raise warning '20261223655000 : corps inattendu (zwilling_frist_wirkung), rien n''est posé'; return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.zwilling_frist_wirkung(p_element text, p_wert numeric, p_tage integer DEFAULT 28, p_baustelle text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    return jsonb_build_object('fehler', true, 'code', '55000', 'aus', true);   -- 20261223655000 : éteinte n'est pas une panne ; la forme que l'app donne elle-même quand la clé est AUS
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
$function$$c2neu$;
end $c2$;
