-- =============================================================================
-- 20261213640800 · Q6 LIGNE 159 (part 2) — UNE KETTE LANCÉE PAR UN ÉVÉNEMENT, SIMULÉE SUR LA COPIE COMMUNE
-- (Z1 / HF3, 13.12.2026 ; clé zwilling:q6_konzept_1213, et la garde du Regler). Concept ch. 7, manque (2) ; le manque (1)
-- (l'événement du journal démarre son Ablauf) est à N3 : 20261213661000_n3_ereignis_start (branche fusionnée).
-- Dépend de 20261213661000 (n3_ereignis_start_ziel, n3_ereignis_objekt, table n3_ereignis_start), 20261125270000
-- (tagesbericht_ablaeufe), 20261124210000 (tagesbericht_funktionen), 20261213120000 (netz_motor_stufe), netz_motor_schutz,
-- netz_motor_werktage_plus, 20261213090000 (zwilling_frist_wert), 20261213640700 (rechnen / speichern). Les fonctions de N3
-- sont appelées au moment du calcul (plpgsql les lie à l'appel) : l'ordre des fichiers ne compte pas.
--
-- « Et si cet événement arrivait ? » — SANS RIEN ÉCRIRE : ni fait au journal, ni proposition au Netz, ni trace. On lit :
--   · l'Ablauf qui démarrerait (la MÊME correspondance que le vrai démarrage : n3_ereignis_start_ziel) et à quelle étape ;
--   · comment : « selbst möglich » (niveau ≥ 2), « wartet auf Ja » (en dessous), « nie automatisch » (étape de paie) —
--     netz_motor_stufe en mode simulation, netz_motor_schutz ; le même juge que le moteur ;
--   · « schon gestartet » : pour cet objet, la Kette est déjà partie (trace n3_ereignis_start) — elle ne repartirait pas ;
--   · chaque étape : sa Funktion, sa Frist en vigueur (zwilling_frist_wert, sinon celle du modèle), sa date due en jours
--     ouvrés depuis le jour choisi, et la fin de la Kette.
-- Sorte « ereignis » du simulateur commun (zwilling_szenario_rechnen) ; enregistrée, elle n'est qu'une Übung (elle ne
-- s'applique jamais dans le Regler : un événement se déclare au journal).
-- JAMAIS : krankmeldung, arbeitsunfall (42501, comme la porte du journal) ; aucun motif, aucune donnée de santé.
-- Objets existants changés, sans perte : contrainte zwilling_szenario.art ÉLARGIE d'une valeur ; rechnen et speichern
-- reposées sur leur texte de 640700 + la sorte neuve. L'inverse rend ces textes. Aucune table de paie lue.
-- AUS (clé q6) : 55000.
-- =============================================================================

alter table public.zwilling_szenario drop constraint if exists zwilling_szenario_art_check;
alter table public.zwilling_szenario add constraint zwilling_szenario_art_check
  check (art in ('frist', 'vertretung', 'baustelle_stopp', 'ausfall_personal', 'plan_baustelle', 'ereignis'));

-- {"art": neuer_auftrag | baustellenende | aufnahme | nachweis_ablauf | ausfall | ln_abgelehnt | planaenderung,
--  "objekt": t (≤ 120, la référence déjà hachée, facultative), "ab": "YYYY-MM-DD" (facultatif : aujourd'hui, Berlin)}
create or replace function public.zwilling_q6_ereignis_rechnen(p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_art   text := p_eingaben ->> 'art';
  v_obj   text := coalesce(p_eingaben ->> 'objekt', '');
  v_ab    date;
  z       jsonb;
  a       record;
  v_st    jsonb;
  v_q     text;
  v_schon boolean := false;
  s       jsonb;
  v_f     numeric;
  v_tag   date;
  v_out   jsonb := '[]'::jsonb;
  v_start text;
begin
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if v_art in ('krankmeldung', 'arbeitsunfall') then raise exception 'Wird nie simuliert' using errcode = '42501'; end if;
  if coalesce(v_art, '') not in ('neuer_auftrag', 'baustellenende', 'aufnahme', 'nachweis_ablauf', 'ausfall', 'ln_abgelehnt', 'planaenderung')
     or char_length(v_obj) > 120
     or (p_eingaben ? 'ab' and coalesce(p_eingaben ->> 'ab', '') !~ '^\d{4}-\d{2}-\d{2}$') then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  v_ab := coalesce((p_eingaben ->> 'ab')::date, (now() at time zone 'Europe/Berlin')::date);
  if to_regprocedure('public.n3_ereignis_start_ziel(text)') is null then
    return jsonb_build_object('art', 'ereignis', 'ereignis', v_art, 'grund', 'n3_fehlt', 'schritte', '[]'::jsonb);
  end if;
  execute 'select public.n3_ereignis_start_ziel($1)' into z using v_art;
  if z is null then
    return jsonb_build_object('art', 'ereignis', 'ereignis', v_art, 'grund', 'ohne_ablauf', 'schritte', '[]'::jsonb);
  end if;
  select x.id, x.name, x.schritte into a from public.tagesbericht_ablaeufe x where x.id = z ->> 'ablauf' and x.archiviert_am is null;
  if a.id is null then
    return jsonb_build_object('art', 'ereignis', 'ereignis', v_art, 'ablauf', z ->> 'ablauf', 'grund', 'ohne_modell', 'schritte', '[]'::jsonb);
  end if;
  v_q := 'ereignis:zwilling:' || v_art;
  v_st := public.netz_motor_stufe(z ->> 'tun', z ->> 'ablauf', (z ->> 'nr')::int, v_q, true);
  v_start := case when public.netz_motor_schutz(z ->> 'ablauf', (z ->> 'nr')::int, v_q) = 'paie' then 'nie_automatisch'
                  when coalesce((v_st ->> 'stufe')::int, 0) >= 2 then 'selbst_moeglich' else 'wartet_auf_ja' end;
  if v_obj <> '' and to_regclass('public.n3_ereignis_start') is not null then
    execute 'select exists (select 1 from public.n3_ereignis_start t where t.anlass = $1 and t.tun = $2 and t.ablauf_id = $3)'
      into v_schon using 'zwilling:' || v_art || ':' || public.n3_ereignis_objekt(v_obj), z ->> 'tun', z ->> 'ablauf';
  end if;
  v_tag := v_ab;
  for s in select e from jsonb_array_elements(a.schritte) e where (e ->> 'nr')::int >= (z ->> 'nr')::int order by (e ->> 'nr')::int loop
    v_f := coalesce((public.zwilling_frist_wert('schritt', a.id || '#' || (s ->> 'nr')) ->> 'wert')::numeric, (s ->> 'frist_werktage')::numeric);
    v_tag := case when v_f is null then v_tag else public.netz_motor_werktage_plus(v_tag, ceil(v_f)::int) end;
    v_out := v_out || jsonb_build_array(jsonb_build_object('nr', (s ->> 'nr')::int, 'titel', s ->> 'titel',
      'funktion', s ->> 'funktion_id', 'funktion_name', (select f.name from public.tagesbericht_funktionen f where f.id = s ->> 'funktion_id'),
      'frist', v_f, 'faellig', v_tag));
  end loop;
  return jsonb_build_object('art', 'ereignis', 'ereignis', v_art, 'ablauf', a.id, 'name', a.name, 'tun', z ->> 'tun', 'ab_schritt', (z ->> 'nr')::int,
    'stufe', coalesce((v_st ->> 'stufe')::int, 0), 'start', v_start, 'schon', v_schon, 'ab', v_ab, 'ende', v_tag, 'schritte', v_out);
end;
$$;

-- rechnen : le texte de 640700 + la sorte « ereignis »
create or replace function public.zwilling_szenario_rechnen(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_modelle text[];
  v_out jsonb := '[]'::jsonb;
  m text;
  v_f jsonb;
  v_abw text[];
  v_vt jsonb;
  v_basis jsonb;
begin
  if p_art = 'frist' then
    if jsonb_typeof(p_eingaben -> 'fristen') is distinct from 'array' or jsonb_array_length(p_eingaben -> 'fristen') = 0
       or jsonb_array_length(p_eingaben -> 'fristen') > 20
       or exists (select 1 from jsonb_array_elements(p_eingaben -> 'fristen') e
                   where coalesce(e ->> 'modell', '') !~ '^[a-z0-9_]{2,40}$' or coalesce(e ->> 'nr', '') !~ '^[1-8]$'
                      or coalesce(e ->> 'wert', '') !~ '^\d+(\.\d+)?$' or (e ->> 'wert')::numeric <= 0 or (e ->> 'wert')::numeric > 365) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select array_agg(distinct e ->> 'modell') into v_modelle from jsonb_array_elements(p_eingaben -> 'fristen') e;
    foreach m in array v_modelle loop
      select coalesce(jsonb_object_agg(e ->> 'nr', (e ->> 'wert')::numeric), '{}'::jsonb) into v_f
        from jsonb_array_elements(p_eingaben -> 'fristen') e where e ->> 'modell' = m;
      v_out := v_out || jsonb_build_array(jsonb_build_object('modell', m,
        'name', coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = m), m),
        'heute', public.zwilling_ablauf_rejeu(m, '{}'::jsonb, 28), 'simuliert', public.zwilling_ablauf_rejeu(m, v_f, 28)));
    end loop;
    return jsonb_build_object('art', 'frist', 'modelle', v_out, 'tage', 28);
  elsif p_art = 'vertretung' then
    if jsonb_typeof(p_eingaben -> 'abwesend') is distinct from 'array'
       or exists (select 1 from jsonb_array_elements_text(p_eingaben -> 'abwesend') x where not (x = any (public.zwilling_buero_profile())))
       or (p_eingaben ? 'vertretung' and jsonb_typeof(p_eingaben -> 'vertretung') <> 'object')
       or exists (select 1 from jsonb_each_text(coalesce(p_eingaben -> 'vertretung', '{}'::jsonb)) x
                   where not (x.key = any (public.zwilling_buero_profile())) or (x.value is not null and (not (x.value = any (public.zwilling_buero_profile())) or x.value = x.key))) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select coalesce(array_agg(x), '{}'::text[]) into v_abw from jsonb_array_elements_text(p_eingaben -> 'abwesend') x;
    -- la Vertretung d'aujourd'hui, puis celle du scénario par-dessus
    select coalesce(jsonb_object_agg(v.profil, v.vertretung), '{}'::jsonb) into v_basis from public.zwilling_vertretung v where v.vertretung is not null;
    v_vt := v_basis || coalesce(p_eingaben -> 'vertretung', '{}'::jsonb);
    return jsonb_build_object('art', 'vertretung', 'abwesend', to_jsonb(v_abw),
      'heute', public.zwilling_vertretung_last(v_abw, v_basis), 'simuliert', public.zwilling_vertretung_last(v_abw, v_vt));
  elsif p_art = 'baustelle_stopp' then   -- J3 (13.12.2026)
    return public.zwilling_baustelle_stopp_rechnen(p_eingaben);
  elsif p_art in ('ausfall_personal', 'plan_baustelle') then   -- Q6 l.166 (13.12.2026)
    return public.zwilling_q6_plan_szenario_rechnen(p_art, p_eingaben);
  elsif p_art = 'ereignis' then   -- Q6 l.159 (13.12.2026)
    return public.zwilling_q6_ereignis_rechnen(p_eingaben);
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

-- speichern : le texte de 640700 ; un événement n'est qu'une Übung
create or replace function public.zwilling_szenario_speichern(p_titel text, p_art text, p_modus text, p_eingaben jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_erg jsonb;
  v_id uuid;
begin
  ich := public.zwilling_regler_garde();
  if p_modus not in ('entwurf', 'training') or coalesce(btrim(p_titel), '') = '' or length(p_titel) > 120 then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  if p_art = 'baustelle_stopp' and p_modus <> 'training' then   -- J3 (13.12.2026)
    raise exception 'Ein Baustellen-Stopp bleibt eine Übung — entschieden wird im Plan' using errcode = '0A000';
  end if;
  if p_art = 'ereignis' and p_modus <> 'training' then   -- Q6 l.159 (13.12.2026)
    raise exception 'Ein Ereignis bleibt eine Übung — gestartet wird es vom Journal' using errcode = '0A000';
  end if;
  if p_modus = 'entwurf' and public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  if p_modus = 'entwurf' and p_art in ('ausfall_personal', 'plan_baustelle') and not public.plan_schreiben_plan_ok(false) then   -- Q6 l.166
    raise exception 'Kein Schreibrecht für den Plan' using errcode = '42501';
  end if;
  v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);
  insert into public.zwilling_szenario (titel, art, modus, eingaben, ergebnis, erstellt_von)
  values (btrim(p_titel), p_art, p_modus, p_eingaben, v_erg, ich) returning id into v_id;
  return jsonb_build_object('id', v_id, 'ergebnis', v_erg);
end;
$$;

do $q6e$
begin
  revoke all on function public.zwilling_q6_ereignis_rechnen(jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_q6_ereignis_rechnen(jsonb) to service_role;
  revoke all on function public.zwilling_szenario_rechnen(text, jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_szenario_rechnen(text, jsonb) to service_role;
  revoke all on function public.zwilling_szenario_speichern(text, text, text, jsonb) from public, anon;
  grant execute on function public.zwilling_szenario_speichern(text, text, text, jsonb) to authenticated, service_role;
end;
$q6e$;
