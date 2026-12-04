-- =============================================================================
-- 20261204200230 · NETZ — LOT T2 : LE MOTEUR JUGE LES DÉMARREURS KETTE ET REGEL (M10, 04.12 ; sous les clés de 200210 / 200220).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261204200210, 20261204200220 (les fonctions D2 du lot).
--
-- POURQUOI. Une proposition née d'un fait `kette:` ou `regel:` (S12, S17, S02) doit se FERMER quand le fait n'est plus là
-- (Kette interrompue ou vieille de plus de 30 jours ; Tausch décidé) — comme une proposition `ereignis:` (fermeture
-- « signal_weg », netz_motor_ticken ⓓ). Hier, netz_motor_fakt_da rendait null pour ces sources (« pas jugeable » : jamais fermé).
--
-- CE FICHIER REDÉFINIT DEUX FONCTIONS (MÊMES signatures, MÊMES droits, service_role seul) ; chaque corps est le corps EN VIGUEUR,
-- recopié À L'OCTET, plus des lignes marquées « -- lot T2 » SEULEMENT (le banc prouve : corps sans ces lignes = hier, md5) :
--   netz_motor_ereignisse()  (corps de 20261201001000) : APRÈS les cinq groupes d'hier, les groupes « kette » et « regel »,
--                            chacun SEULEMENT si sa clé read_from est « an » ; même lecture, même filtre de type.
--   netz_motor_fakt_da(text, text, jsonb) (corps de 20261202000310) : une branche `kette` / `regel` — jugée seulement si le
--                            groupe a été LU (dans ereignisse.gelesen, donc clé AN) ; sinon null comme hier (on ne ferme jamais sur null).
-- CLÉS : read_from["netz:kette_start_d2_1204"], ["netz:regel_server_1204"] (absentes = AUS) : la lage du moteur et chaque
--   jugement sont ceux d'hier, à l'octet (aucun groupe ajouté, aucune branche atteinte). netz_motor_stufe n'est PAS touchée.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue. Aucun DELETE, aucune table, aucun
--   droit neuf. Rejouable.
-- Inverse : supabase/rollback/20261204200230_netz_motor_t2_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant qu'une des
--   deux clés est « an » ; rend les deux corps d'hier à l'octet).
-- Fiches : docs/schalter/netz-kette-start-d2-1204.md, netz-regel-server-1204.md.
-- Banc : src/lib/zwilling/__tests__/netz-t2-starter-1204-pglite.test.js.
-- =============================================================================

do $t2m$
begin
  if to_regprocedure('public.netz_motor_fakt_da(text, text, jsonb)') is null or to_regprocedure('public.netz_motor_ereignisse()') is null then
    raise exception '20261204200230 : le moteur (20261201001000, 20261202000310) doit être posé avant' using errcode = 'P0001';
  end if;
end
$t2m$;

create or replace function public.netz_motor_ereignisse()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  g text;
  r jsonb;
  v_gelesen jsonb := '[]'::jsonb;
  v_liste jsonb := '[]'::jsonb;
begin
  foreach g in array array['fuhrpark', 'rechnung', 'verwaltung', 'projektierung', 'plan'] loop
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;
    begin
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;
    exception when others then
      r := null;
    end;
    if jsonb_typeof(r) = 'array' then
      v_gelesen := v_gelesen || to_jsonb(g);
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))
                                        from jsonb_array_elements(r) e
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);
    end if;
  end loop;
  -- les groupes du lot T2, chacun SEULEMENT sous sa clé (AUS : rien lu, rien ajouté : la lage d'hier)   -- lot T2
  foreach g in array array(select x.g from unnest(array['kette', 'regel']) x(g)   -- lot T2
                            where coalesce((select c.value ->> case x.g when 'kette' then 'netz:kette_start_d2_1204' else 'netz:regel_server_1204' end   -- lot T2
                                              from public.app_config c where c.key = 'read_from'), '') = 'an') loop   -- lot T2
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;   -- lot T2
    begin   -- lot T2
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;   -- lot T2
    exception when others then   -- lot T2
      r := null;   -- lot T2
    end;   -- lot T2
    if jsonb_typeof(r) = 'array' then   -- lot T2
      v_gelesen := v_gelesen || to_jsonb(g);   -- lot T2
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))   -- lot T2
                                        from jsonb_array_elements(r) e   -- lot T2
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);   -- lot T2
    end if;   -- lot T2
  end loop;   -- lot T2
  return jsonb_build_object('gelesen', v_gelesen, 'liste', v_liste);
end;
$$;
revoke all on function public.netz_motor_ereignisse() from public, anon, authenticated;
grant execute on function public.netz_motor_ereignisse() to service_role;

create or replace function public.netz_motor_fakt_da(p_quelle text, p_anlass text, p_lage jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_art text := split_part(coalesce(p_quelle, ''), ':', 1);
  v_typ text;
  v_objekt text;
  v_heute date := coalesce((p_lage ->> 'heute')::date, public.tagesbericht_heute());
  v_modell text;
  v_nr int;
  d jsonb;
begin
  if coalesce(p_quelle, '') !~ '^[a-z]+:.+$' then return null; end if;
  v_typ := substr(p_quelle, length(v_art) + 2);
  v_objekt := case when starts_with(coalesce(p_anlass, ''), v_typ || ':') then substr(p_anlass, length(v_typ) + 2) end;
  if v_art = 'glocke' then
    if to_regclass('public.notifications') is null then return null; end if;
    -- M9 (02.12) netz-perf : le passage a lu UNE fois les Glocken actives des types qu'il juge (p_lage.glocken : { typ: { objekt: true } }) ;
    -- même prédicat que ci-dessous (typ, non retirée, objekt = quelle_id / ref_id nettoyé, 120 car.) (hier : un parcours de
    -- notifications par appel). Un type absent de la carte, ou pas de carte (autres appelants) : la requête d'hier.
    if jsonb_typeof(p_lage -> 'glocken') = 'object' and jsonb_typeof(p_lage #> array['glocken', v_typ]) = 'object' then
      return case when v_objekt is null then (p_lage #> array['glocken', v_typ]) <> '{}'::jsonb
                  else (p_lage #> array['glocken', v_typ]) ? v_objekt end;
    end if;
    return exists (select 1 from public.notifications n
                    where n.typ = v_typ and n.zurueckgezogen_am is null
                      and (v_objekt is null
                        or left(regexp_replace(coalesce(n.quelle_id, n.ref_id::text, ''), '[^A-Za-z0-9_:./-]', '_', 'g'), 120) = v_objekt));
  elsif v_art = 'ereignis' then
    if v_objekt is null or not ((p_lage #> '{ereignisse,gelesen}') ? split_part(v_typ, ':', 1)) then return null; end if;
    return exists (select 1 from jsonb_array_elements(coalesce(p_lage #> '{ereignisse,liste}', '[]'::jsonb)) e
                    where e ->> 'typ' = v_typ and e ->> 'objekt' = v_objekt);
  elsif v_art = 'kalender' then
    if v_objekt is null then return null; end if;
    return v_objekt = case v_typ
      when 'woechentlich' then to_char(v_heute, 'IYYY') || '-W' || to_char(v_heute, 'IW')
      when 'monatlich' then to_char(v_heute, 'YYYY-MM')
      when 'quartal' then to_char(v_heute, 'YYYY') || '-Q' || to_char(v_heute, 'Q')
      when 'halbjaehrlich' then to_char(v_heute, 'YYYY') || '-H' || case when extract(month from v_heute) <= 6 then '1' else '2' end
      when 'jaehrlich' then to_char(v_heute, 'YYYY')
    end;
  elsif v_art in ('schritt', 'ende') then
    if v_objekt is null then return null; end if;
    v_modell := split_part(v_typ, '#', 1);
    v_nr := case when split_part(v_typ, '#', 2) ~ '^[1-8]$' then split_part(v_typ, '#', 2)::int end;
    select x into d from jsonb_array_elements(coalesce(p_lage -> 'dossiers', '[]'::jsonb)) x
     where x ->> 'modell' = v_modell and x ->> 'anlass' = v_objekt limit 1;
    if d is null then return false; end if;
    if (d ->> 'abgebrochen')::boolean then return false; end if;
    if v_art = 'ende' then
      return not exists (select 1 from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    end if;
    return v_nr is not null and v_nr = (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
  -- un départ de Kette / une règle du serveur : jugé sur les faits de son groupe, si le groupe a été LU (sa clé AN) ; sinon null   -- lot T2
  -- SEULEMENT les sortes que le groupe rend (une autre règle, p. ex. ln_fehlt, reste null : jamais fermée à tort)   -- lot T2
  elsif v_art || ':' || coalesce(v_typ, '') in ('kette:aufnahme', 'kette:erneuerung_nachweis', 'regel:tausch_offen')   -- lot T2
        and coalesce((p_lage #> '{ereignisse,gelesen}') ? v_art, false) then   -- lot T2
    if v_objekt is null then return null; end if;   -- lot T2
    return exists (select 1 from jsonb_array_elements(coalesce(p_lage #> '{ereignisse,liste}', '[]'::jsonb)) e   -- lot T2
                    where e ->> 'typ' = v_art || ':' || v_typ and e ->> 'objekt' = v_objekt);   -- lot T2
  end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_fakt_da(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_motor_fakt_da(text, text, jsonb) to service_role;
