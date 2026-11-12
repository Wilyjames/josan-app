-- ============================================================
--  20261111418401 · H-MAT-VERLUST (hotfix du propriétaire, 12.11.2026, porteur M1.ba-05) —
--  « signaler la perte d'un matériel, même sur une Baustelle passée ».
--
--  LA PORTE. public.material_verlust_nachtraeglich(p_eintrag, p_audit) écrit UNE perte constatée
--  SANS sortie ouverte sur (Baustelle, Artikel) : le Bestand de l'article baisse, l'écriture va
--  dans SON tiroir `verlusteNachtraeglich` (jamais `bewegungen` : aucune semaine passée n'est
--  réécrite), datée par le SERVEUR du jour de la déclaration.
--  Rejugé sous le verrou de state:material :
--   · une session, pas une session Mitarbeiter, le droit d'écrire state:material (app_state_schreibbar) → sinon 42501 ;
--   · l'interrupteur read_from["material:verlust_nachtraeglich"] = "an" → sinon 42501 (éteint : la porte n'existe pas pour l'écran) ;
--   · un motif non vide, une Baustelle, un article connu, une Menge > 0 → sinon 22023 ;
--   · une sortie encore ouverte sur cette Baustelle → 22023 (elle se perd par verlustBuchen, la règle d'aujourd'hui) ;
--   · la Menge au plus le Bestand moins ce qui est dehors ailleurs → sinon 22023 « So viel ist nicht im Lager ».
--  Seuls les champs de la déclaration viennent du client (liste blanche) ; id, ts, Bestand avant/après
--  sont ceux du serveur.
--
--  CE QUI NE CHANGE PAS. Aucune donnée existante n'est touchée. Aucune autre fonction n'est redéfinie.
--  Le client n'appelle cette porte qu'interrupteur allumé ; porte absente (42883 / PGRST202) → il écrit
--  par le chemin d'aujourd'hui (verlustNachtraeglich.js, verlustTuerSenden).
--
--  INTERRUPTEUR (AUS par défaut) :
--    bascule :  update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material:verlust_nachtraeglich":"an"}'::jsonb where key = 'read_from';
--    retour  :  update public.app_config set value = value - 'material:verlust_nachtraeglich' where key = 'read_from';
--  Runbook : docs/schalter/material-verlust-nachtraeglich.md.
--  Banc : src/__tests__/h-mat-verlust/verlust-nachtraeglich-pglite.test.js. Idempotente (create or replace).
--  NUMÉRO : 418401, dans la plage de M1.ba-05 — à confirmer par A, relecture A.mig.
-- ============================================================

create or replace function public.material_verlust_nachtraeglich(p_eintrag jsonb, p_audit jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_row     record;
  v_voll    jsonb;
  v_inv     jsonb;
  v_bew     jsonb;
  v_art     jsonb;
  v_aid     text := nullif(btrim(coalesce(p_eintrag ->> 'artikelId', '')), '');
  v_bs      text := nullif(btrim(coalesce(p_eintrag ->> 'baustelle', '')), '');
  v_grund   text := nullif(btrim(coalesce(p_eintrag ->> 'grund', '')), '');
  v_menge   numeric;
  v_bestand numeric;
  v_offen   numeric;
  v_aussen  numeric;
  v_frei    numeric;
  v_neu     jsonb;
  v_id      text := 'vn-' || replace(gen_random_uuid()::text, '-', '');
  v_ts      text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_heute   text := to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_liste   jsonb;
  v_audit   jsonb;
  v_an      text;
begin
  if auth.uid() is null then
    raise exception 'material_verlust_nachtraeglich : pas de session' using errcode = '42501';
  end if;
  if jsonb_typeof(p_eintrag) is distinct from 'object' or length(p_eintrag::text) >= 16384 then
    raise exception 'Verlust fehlt' using errcode = '22023'; end if;
  if p_audit is not null and (jsonb_typeof(p_audit) is distinct from 'object' or length(p_audit::text) >= 32768) then
    raise exception 'Journal-Zeile ungültig' using errcode = '22023'; end if;

  -- le droit d'abord : il ne dit rien de l'état à qui n'a pas le droit de l'écrire
  if public.app_state_ma_sitzung() or not public.app_state_schreibbar('state:material') then
    raise exception 'Nur die Materialverwaltung darf einen Verlust buchen' using errcode = '42501';
  end if;
  select c.value ->> 'material:verlust_nachtraeglich' into v_an from public.app_config c where c.key = 'read_from';
  if v_an is distinct from 'an' then
    raise exception 'Nachträgliche Verlustmeldung ist ausgeschaltet' using errcode = '42501'; end if;

  if v_grund is null then raise exception 'Der Grund des Verlusts ist Pflicht' using errcode = '22023'; end if;
  if length(v_grund) > 2000 or length(coalesce(p_eintrag ->> 'empfaenger', '')) > 200 or length(coalesce(p_eintrag ->> 'wer', '')) > 200 then
    raise exception 'Text zu lang' using errcode = '22023'; end if;
  if v_bs is null or length(v_bs) > 300 then raise exception 'Baustelle wählen' using errcode = '22023'; end if;
  if v_aid is null or length(v_aid) > 128 then raise exception 'Artikel wählen' using errcode = '22023'; end if;
  begin v_menge := (p_eintrag ->> 'menge')::numeric; exception when others then v_menge := null; end;
  if v_menge is null or v_menge = 'NaN'::numeric or v_menge <= 0 then
    raise exception 'Menge muss größer 0 sein' using errcode = '22023'; end if;
  if coalesce(p_eintrag ->> 'feststellungsDatum', '') > v_heute or coalesce(p_eintrag ->> 'vermutetesDatum', '') > v_heute then
    raise exception 'Das Datum liegt in der Zukunft' using errcode = '22023'; end if;

  select a.value, a.version into v_row from public.app_state a where a.key = 'state:material' for update;
  if not found then raise exception 'state:material fehlt am Server' using errcode = 'P0002'; end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'state:material illisible au serveur' using errcode = '22023';
  end;
  v_inv := case when jsonb_typeof(v_voll -> 'inventar') = 'array' then v_voll -> 'inventar' else '[]'::jsonb end;
  v_bew := case when jsonb_typeof(v_voll -> 'bewegungen') = 'array' then v_voll -> 'bewegungen' else '[]'::jsonb end;
  select x into v_art from jsonb_array_elements(v_inv) x where jsonb_typeof(x) = 'object' and x ->> 'id' = v_aid limit 1;
  if v_art is null then raise exception 'Artikel nicht gefunden' using errcode = '22023'; end if;
  begin v_bestand := coalesce(nullif(replace(v_art ->> 'bestand', ',', '.'), '')::numeric, 0); exception when others then v_bestand := 0; end;

  -- ce qui est dehors, Baustelle par Baustelle (la règle d'artikelStand : verlust/schaden/rueckgabe soldent ;
  -- verbrauch et defekt_erledigt ne comptent pas). Le Verbrauch soldé n'est PAS déduit ici : la borne est
  -- donc au plus aussi large que celle de l'écran, jamais plus.
  with z as (
    select lower(btrim(coalesce(b ->> 'baustelle', ''))) as bs,
           sum(case when b ->> 'typ' in ('rueckgabe', 'verlust', 'schaden') then -1 else 1 end
               * coalesce(nullif(replace(b ->> 'menge', ',', '.'), '')::numeric, 0)) as m
      from jsonb_array_elements(v_bew) b
     where jsonb_typeof(b) = 'object' and b ->> 'artikelId' = v_aid
       and coalesce(b ->> 'typ', '') not in ('verbrauch', 'defekt_erledigt')
     group by 1)
  select coalesce(sum(case when bs = lower(v_bs) then greatest(m, 0) else 0 end), 0),
         coalesce(sum(greatest(m, 0)), 0)
    into v_offen, v_aussen from z;
  if v_offen > 0 then
    raise exception 'Auf dieser Baustelle ist noch % draußen — der Verlust wird über diese Ausgabe gebucht.', v_offen using errcode = '22023'; end if;
  v_frei := greatest(v_bestand - v_aussen, 0);
  if v_menge > v_frei then
    raise exception 'So viel ist nicht im Lager — höchstens %', v_frei using errcode = '22023'; end if;

  -- liste blanche : seuls les champs de la déclaration viennent du client
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_neu
    from jsonb_each(p_eintrag) e
   where e.key in ('feststellungsDatum', 'vermutetesDatum', 'empfaenger', 'empfaengerId', 'fotoId', 'fotoName', 'wer');
  v_neu := v_neu || jsonb_build_object('id', v_id, 'artikelId', v_aid, 'artikel', v_art -> 'name', 'typ', 'verlust_nachtraeglich',
    'menge', v_menge, 'baustelle', v_bs, 'grund', v_grund, 'notiz', 'Verlust (nachträglich) — ' || v_grund,
    'feststellungsDatum', coalesce(nullif(p_eintrag ->> 'feststellungsDatum', ''), v_heute),
    'bestandVorher', v_bestand, 'bestandNachher', round(greatest(v_bestand - v_menge, 0), 2), 'ts', v_ts);

  select coalesce(jsonb_agg(case when jsonb_typeof(x) = 'object' and x ->> 'id' = v_aid
                                 then x || jsonb_build_object('bestand', round(greatest(v_bestand - v_menge, 0), 2)) else x end), '[]'::jsonb)
    into v_inv from jsonb_array_elements(v_inv) x;
  v_liste := case when jsonb_typeof(v_voll -> 'verlusteNachtraeglich') = 'array' then v_voll -> 'verlusteNachtraeglich' else '[]'::jsonb end;
  v_voll := v_voll || jsonb_build_object('inventar', v_inv, 'verlusteNachtraeglich', v_liste || jsonb_build_array(v_neu));
  if jsonb_typeof(p_audit) = 'object' then
    v_audit := case when jsonb_typeof(v_voll -> 'audit') = 'array' then v_voll -> 'audit' else '[]'::jsonb end;
    v_voll := v_voll || jsonb_build_object('audit', v_audit || jsonb_build_array(p_audit || jsonb_build_object('zielId', v_id, 'ts', v_ts)));
  end if;

  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:material';
  return jsonb_build_object('ok', true, 'id', v_id, 'bestand', round(greatest(v_bestand - v_menge, 0), 2),
    'version', coalesce(v_row.version, 0) + 1);
end;
$$;

comment on function public.material_verlust_nachtraeglich(jsonb, jsonb) is
  'H-MAT-VERLUST (M1.ba-05, 12.11.2026, migration 20261111418401) : une perte constatée sans sortie ouverte, même sur une Baustelle passée ; rejuge droit, interrupteur, motif, quantité sous le verrou de state:material.';

revoke all on function public.material_verlust_nachtraeglich(jsonb, jsonb) from public, anon;
grant execute on function public.material_verlust_nachtraeglich(jsonb, jsonb) to authenticated;
