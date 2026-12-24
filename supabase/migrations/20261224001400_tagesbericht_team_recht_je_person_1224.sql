-- =============================================================================
-- 20261224001400 · SRV2-SCHNELL (24.12.2026, compte 4) — TAGESBERICHTE DE L'ÉQUIPE : LE DROIT D'ÉCRIRE DEMANDÉ UNE FOIS PAR PERSONNE.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, chaque réponse est la même au caractère. Aucune clé neuve.
--
-- CONSTAT (sonde de lecture en production, 24.12.) : 183 à 191 ms pour 33 Ko. tagesbericht_schreibt(personne) était demandé pour chaque affectation et chaque jour
--   écrit (334 fois pour 16 personnes sur la base d'essai), avec toutes les règles de rôles à chaque fois.
-- CORRECTIF : les personnes d'abord, sans doublon, puis la même question une fois pour chacune. « offset 0 » empêche la base de redescendre la question ligne par ligne.
-- GARDE : empreinte du corps ; un autre texte : avertissement, rien ne change. Rejouable. Droits d'exécution inchangés.
-- INVERSE : supabase/rollback/20261224001400_tagesbericht_team_recht_je_person_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/tagesbericht-team-recht-1224.test.js
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.tagesbericht_team(date,date)') is null then raise notice '1224001400 : tagesbericht_team fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.tagesbericht_team(date,date)'::regprocedure), E'\r', ''));
  if v_md = 'caa23617aff45c5279a9d8dec34433c2' then return; end if;
  if v_md <> '010d6f12ef1bb28e195b1cc453839df3' then raise warning '1224001400 : tagesbericht_team ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.tagesbericht_team(p_von date, p_bis date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if public.tagesbericht_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'profil_id', w.profil_id,
               'email', (select p.email from public.profiles p where p.id = w.profil_id),
               'person', (select jsonb_build_object('std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                            from public.tagesbericht_personen x where x.profil_id = w.profil_id),
               'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.funktion_id)
                                from public.tagesbericht_zuordnungen z
                               where z.profil_id = w.profil_id and z.archiviert_am is null
                                 and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
               'tage', coalesce((select jsonb_agg(jsonb_build_object(
                           'datum', g.datum, 'status', g.status,
                           'von', to_char(g.von, 'HH24:MI'), 'bis', to_char(g.bis, 'HH24:MI'), 'nachgetragen', g.nachgetragen,
                           'n_erledigt', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.erledigt is not null),
                           -- Kompakt (20261126100000) : le Geplant du jour compte comme un Geplant (vide : le compte d'hier)
                           'n_geplant', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.geplant is not null)
                                        + case when g.geplant is not null then 1 else 0 end,
                           'n_ziel', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.zielbezug is not null))
                           order by g.datum)
                          from public.tagesbericht_tage g
                         where g.profil_id = w.profil_id and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb))
             order by w.profil_id)
        from (select q.profil_id from (   -- 20261224001400 : les personnes d'abord, puis tagesbericht_schreibt UNE fois par personne (hier : par affectation et par jour)
              select z.profil_id from public.tagesbericht_zuordnungen z
               where z.archiviert_am is null and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)
              union
              select g.profil_id from public.tagesbericht_tage g
               where g.archiviert_am is null and g.datum between p_von and p_bis
              offset 0) q
              where public.tagesbericht_schreibt(q.profil_id)   -- 20261127110000 : jamais la Geschäftsführung
             ) w), '[]'::jsonb)
  );
end;
$function$
$neu$;
end
$do$;
