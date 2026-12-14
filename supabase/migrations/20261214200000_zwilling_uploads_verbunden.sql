-- =============================================================================
-- 20261214200000 · ULTRA (14.12.2026) — LES UPLOADS ENTRENT DANS L'ÉTAT UNIQUE DU ZWILLING (clé zwilling:uploads_verbunden_1214).
-- =============================================================================
-- ORDRE : travail/DOK/PROMPT-ULTRA-3-1214.md (« tous les uploads branchés au Zwilling », ne rien refaire de ce qui marche).
-- RELEVÉ : travail/ULTRA/UPLOADS-1214.md (bus coord/bus-1111). Deux dépôts de fichier attendaient un geste que le Zwilling ne
--  voyait pas :
--   · un TÜV-/HU-Bericht déposé dans le Fahrzeug-Postfach (state:fuhrpark.dokumente, art « tuev ») ne touche pas tuevBis :
--     fahrzeug_tuev_laeuft_ab reste ouvert, et rien ne dit au Fuhrpark « le rapport est là, saisis le nouveau TÜV-Datum » ;
--   · un Nachweis déposé par le Mitarbeiter (state:qualis, avec fichier) n'entre dans verwaltung.maDokumente qu'après
--     l'« Übernahme » (verwaltung/nachweisUebernahme.js) : ma_nicht_planbar reste ouvert, la Verwaltung ne le voit que par la
--     Glocke.
-- CE QUE POSE CETTE MIGRATION (objets NEUFS seulement ; aucune fonction existante redéfinie, aucune table créée ni modifiée) :
--  ① public.zwilling_uploads_an() : vrai SEULEMENT si read_from["zwilling:uploads_verbunden_1214"] = "an" ET l'état unique
--     (zwilling_zustand_an(), clé zwilling:ein_zustand_1213) est allumé.
--  ② public.zwilling_uploads_kurz(text) : la même empreinte que kurzHash du poste (src/modules/zwillingZustand/kurzHash.js,
--     FNV-1a 32 bits, deux passes, sur les unités UTF-16) : l'objet du fait est celui du Verbunden du client
--     (« fahrzeug-id:<id> », « person|<maId> »), sans nom ni plaque.
--  ③ public.zwilling_uploads_fakt(...) : UN fait dans public.zwilling_fakten (quelle « ereignis », identifiant déterministe :
--     la même pièce = la même ligne, jamais rouverte), avec sa ligne du catalogue (zwilling_katalog) et son profil de métier.
--  ④ public.zwilling_uploads_fahrzeug(alt, neu, oeffnen, art, feld, …) : une pièce datée NEUVE du Fahrzeug-Postfach.
--     · « tuev » NEUVE → « TÜV-Bericht eingegangen — neues TÜV-Datum
--     eintragen » (ligne 5419ac8929 « Neues TÜV-Datum eintragen », profil fuhrpark, objet fahrzeug). Le fait se ferme quand
--     tuevBis de ce véhicule change (la règle existante fahrzeug_tuev_laeuft_ab suit d'elle-même), ou quand la pièce ou le
--     véhicule disparaît.
--     · « adac » (ADAC-Ausweis) NEUVE → « ADAC-Ausweis eingegangen — neues ADAC-Datum eintragen » (ligne 42e3dce656
--     « ADAC-Daten speichern / ADAC-Ausweis hochladen », profil fuhrpark) ; fermé quand adacBis change. La Versicherung
--     (montants, Kfz-Kosten) et la Werkstatt-Rechnung (coûts de réparation) ne sont PAS touchées.
--  ⑤ public.zwilling_uploads_nachweis(alt, neu, oeffnen, qualis, verwaltung) : une entrée de state:qualis qui reçoit son
--     fichier (neuve, ou Datei nachgereicht) → « Nachweis eingereicht — prüfen und übernehmen » (ligne 79d494a15d, profil
--     verwaltung, objet person). Le fait se ferme à l'Übernahme (maDokumente « dok-q-<id> » : ma_nicht_planbar suit), ou quand
--     l'entrée ou son fichier disparaît.
--  ⑥ public.zwilling_uploads_folgen() + trg_98_zwilling_uploads : AFTER INSERT OR UPDATE OF value ON app_state, SEULEMENT
--     pour state:fuhrpark, state:qualis et state:verwaltung (WHEN). Il n'écrit que dans zwilling_fakten et n'arrête jamais
--     l'écriture qui l'a déclenché (toute erreur → warning).
-- AUS : clé absente (ou état unique éteint) → aucun fait ouvert ; le déclencheur rend la main sans rien écrire tant qu'aucun
--  fait d'upload n'est ouvert, donc, jamais allumée, la base est celle d'aujourd'hui. Éteinte APRÈS un essai, elle ne fait
--  plus que FERMER ce qu'elle avait ouvert (rien ne reste en suspens dans la file).
-- PROPAGATION (concept ch. 13) : le fait est distribué par zwilling_fakten_lesen (titulaire + ligne du catalogue, Vertretung
--  du jour), au profil de métier (ch. 10) ; le geste humain qu'il demande (saisir le TÜV-Datum, übernehmen) ferme la règle
--  Kompass existante par son propre chemin. Aucune action automatique, aucun montant, aucun nom, aucune donnée de santé.
-- PAIE : rien lu, rien changé (aucune table ni fonction de paie). Aucun DELETE. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261214200000_zwilling_uploads_verbunden_inverse.sql (retire le déclencheur et les fonctions ;
--  les faits restent, les ouverts sont fermés — aucun effacement).
-- BANC : src/__tests__/ultra-uploads-1214/uploads-zwilling-pglite.test.js · fiche docs/schalter/zwilling-uploads-verbunden-1214.md
-- =============================================================================

-- ① ----------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_uploads_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'zwilling:uploads_verbunden_1214' = 'an' from public.app_config c where c.key = 'read_from'), false)
     and public.zwilling_zustand_an()
$$;
revoke all on function public.zwilling_uploads_an() from public, anon, authenticated, service_role;

-- ② l'empreinte du poste (kurzHash) ---------------------------------------------------------------------------------
create or replace function public.zwilling_uploads_kurz(p text)
returns text language plpgsql immutable security definer set search_path = '' as $$
declare
  h1 bigint := 2166136261;
  h2 bigint := 374761393;
  cp int;
  u int;
  i int;
  e int[];
begin
  for i in 1 .. coalesce(char_length(p), 0) loop
    cp := ascii(substr(p, i, 1));
    -- comme charCodeAt : au-delà du plan de base, deux unités UTF-16
    if cp > 65535 then
      e := array[55296 + ((cp - 65536) >> 10), 56320 + ((cp - 65536) & 1023)];
    else
      e := array[cp];
    end if;
    foreach u in array e loop
      h1 := ((h1 # u) * 16777619) % 4294967296;
      h2 := ((h2 # u) * 16777619) % 4294967296;
    end loop;
  end loop;
  return lpad(to_hex(h1), 8, '0') || lpad(to_hex(h2), 8, '0');
end;
$$;
revoke all on function public.zwilling_uploads_kurz(text) from public, anon, authenticated, service_role;

-- ③ un fait, une fois ---------------------------------------------------------------------------------------------
create or replace function public.zwilling_uploads_fakt(p_herkunft text, p_regel text, p_katalog text, p_objekt_art text,
  p_objekt_ref text, p_stueck text, p_titel text, p_inhaber text[], p_daten jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into public.zwilling_fakten (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, schwere, inhaber, geschuetzt)
  values (lower('ereignis:' || p_herkunft || ':' || p_objekt_art || ':' || p_objekt_ref || ':' || p_stueck), 'ereignis', p_herkunft, p_regel,
          (select k.id from public.zwilling_katalog k where k.id = p_katalog), p_objekt_art, p_objekt_ref, p_titel,
          coalesce(p_daten, '{}'::jsonb) || jsonb_build_object('stueck', p_stueck, 'upload', '1'), 'orange', p_inhaber, false)
  on conflict (id) do nothing;   -- la même pièce = le même fait, jamais rouvert
end;
$$;
revoke all on function public.zwilling_uploads_fakt(text, text, text, text, text, text, text, text[], jsonb) from public, anon, authenticated, service_role;

-- ④ une pièce datée du véhicule (TÜV-/HU-Bericht → tuevBis ; ADAC-Ausweis → adacBis) ------------------------------
create or replace function public.zwilling_uploads_fahrzeug(p_alt jsonb, p_neu jsonb, p_oeffnen boolean, p_art text, p_feld text,
  p_herkunft text, p_regel text, p_katalog text, p_titel text)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_alt text[];
  d jsonb;
  fz jsonb;
  z record;
  v_da boolean;
begin
  -- un état illisible ne ferme rien et n'ouvre rien
  if jsonb_typeof(p_neu) is distinct from 'object' or jsonb_typeof(p_neu -> 'fahrzeuge') is distinct from 'array'
     or jsonb_typeof(p_neu -> 'dokumente') is distinct from 'array' then
    return;
  end if;
  if p_oeffnen then
    v_alt := coalesce((select array_agg(x ->> 'id') from jsonb_array_elements(
               case when jsonb_typeof(p_alt -> 'dokumente') = 'array' then p_alt -> 'dokumente' else '[]'::jsonb end) x
              where jsonb_typeof(x) = 'object'), '{}'::text[]);
    for d in select x from jsonb_array_elements(p_neu -> 'dokumente') x
              where jsonb_typeof(x) = 'object' and x ->> 'art' = p_art and coalesce(x ->> 'id', '') <> ''
                and coalesce(x ->> 'fahrzeugId', '') <> '' and coalesce(x ->> 'geloescht', 'false') in ('false', '')
                and not ((x ->> 'id') = any (v_alt)) loop
      fz := (select x from jsonb_array_elements(p_neu -> 'fahrzeuge') x
              where jsonb_typeof(x) = 'object' and x ->> 'id' = d ->> 'fahrzeugId' limit 1);
      continue when fz is null;
      perform public.zwilling_uploads_fakt(p_herkunft, p_regel, p_katalog, 'fahrzeug',
        public.zwilling_uploads_kurz('fahrzeug-id:' || (fz ->> 'id')), public.zwilling_uploads_kurz(d ->> 'id'),
        p_titel, array['fuhrpark'], jsonb_build_object('feld', p_feld, 'vorher', coalesce(fz ->> p_feld, '')));
    end loop;
  end if;
  -- fermer : la nouvelle date est saisie, ou la pièce / le véhicule n'est plus là
  for z in select f.id, f.objekt_ref, f.daten from public.zwilling_fakten f where f.herkunft = p_herkunft and f.offen loop
    fz := (select x from jsonb_array_elements(p_neu -> 'fahrzeuge') x
            where jsonb_typeof(x) = 'object' and public.zwilling_uploads_kurz('fahrzeug-id:' || coalesce(x ->> 'id', '')) = z.objekt_ref limit 1);
    v_da := exists (select 1 from jsonb_array_elements(p_neu -> 'dokumente') x
                     where jsonb_typeof(x) = 'object' and x ->> 'art' = p_art and coalesce(x ->> 'geloescht', 'false') in ('false', '')
                       and public.zwilling_uploads_kurz(coalesce(x ->> 'id', '')) = z.daten ->> 'stueck');
    if fz is null or not v_da or coalesce(fz ->> p_feld, '') is distinct from coalesce(z.daten ->> 'vorher', '') then
      update public.zwilling_fakten
         set offen = false, geschlossen_am = now(), letzte_am = now(),
             daten = daten || jsonb_build_object('zu', case when fz is not null and v_da then 'erledigt' else 'entfallen' end)
       where id = z.id and offen;
    end if;
  end loop;
end;
$$;
revoke all on function public.zwilling_uploads_fahrzeug(jsonb, jsonb, boolean, text, text, text, text, text, text) from public, anon, authenticated, service_role;

-- ⑤ Nachweis du Mitarbeiter -----------------------------------------------------------------------------------------
create or replace function public.zwilling_uploads_nachweis(p_alt jsonb, p_neu jsonb, p_oeffnen boolean, p_qualis jsonb, p_verwaltung jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  q jsonb;
  z record;
  v_alt jsonb;
  v_ueber text[];
begin
  if p_oeffnen and jsonb_typeof(p_neu) = 'array' then
    -- l'entrée d'avant, par id : son fichier (une Datei nachgereicht compte comme un dépôt)
    v_alt := coalesce((select jsonb_object_agg(x ->> 'id', coalesce(x ->> 'fileId', '')) from jsonb_array_elements(
               case when jsonb_typeof(p_alt) = 'array' then p_alt else '[]'::jsonb end) x
              where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> ''), '{}'::jsonb);
    for q in select x from jsonb_array_elements(p_neu) x
              where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '' and coalesce(x ->> 'maId', '') <> ''
                and coalesce(x ->> 'fileId', '') <> '' and coalesce(v_alt ->> (x ->> 'id'), '') = '' loop
      perform public.zwilling_uploads_fakt('upload_nachweis', 'upload_nachweis_eingegangen', '79d494a15d', 'person',
        public.zwilling_uploads_kurz('person|' || (q ->> 'maId')), public.zwilling_uploads_kurz(q ->> 'id'),
        'Nachweis eingereicht — prüfen und übernehmen', array['verwaltung'], '{}'::jsonb);
    end loop;
  end if;
  -- fermer : übernommen (maDokumente « dok-q-<id> »), ou l'entrée / son fichier n'est plus là
  if jsonb_typeof(p_qualis) is distinct from 'array' then
    return;   -- illisible : rien n'est jugé
  end if;
  v_ueber := case when jsonb_typeof(p_verwaltung -> 'maDokumente') = 'array' then
               coalesce((select array_agg(x ->> 'id') from jsonb_array_elements(p_verwaltung -> 'maDokumente') x
                         where jsonb_typeof(x) = 'object' and coalesce(x ->> 'deletedAt', '') = ''), '{}'::text[])
             else '{}'::text[] end;
  for z in select f.id, f.objekt_ref, f.daten from public.zwilling_fakten f where f.herkunft = 'upload_nachweis' and f.offen loop
    q := (select x from jsonb_array_elements(p_qualis) x
           where jsonb_typeof(x) = 'object' and public.zwilling_uploads_kurz(coalesce(x ->> 'id', '')) = z.daten ->> 'stueck'
             and public.zwilling_uploads_kurz('person|' || coalesce(x ->> 'maId', '')) = z.objekt_ref limit 1);
    if q is null or coalesce(q ->> 'fileId', '') = '' or ('dok-q-' || (q ->> 'id')) = any (v_ueber) then
      update public.zwilling_fakten
         set offen = false, geschlossen_am = now(), letzte_am = now(),
             daten = daten || jsonb_build_object('zu', case when q is not null and coalesce(q ->> 'fileId', '') <> '' then 'erledigt' else 'entfallen' end)
       where id = z.id and offen;
    end if;
  end loop;
end;
$$;
revoke all on function public.zwilling_uploads_nachweis(jsonb, jsonb, boolean, jsonb, jsonb) from public, anon, authenticated, service_role;

-- ⑥ le déclencheur -----------------------------------------------------------------------------------------------
create or replace function public.zwilling_uploads_folgen()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_an boolean;
  v_neu jsonb;
  v_alt jsonb;
  v_kv text;
  v_anderes jsonb;
begin
  begin
    v_an := public.zwilling_uploads_an();
    -- AUS et rien d'ouvert : la base d'aujourd'hui, à l'octet
    if not v_an and not exists (select 1 from public.zwilling_fakten f
                                 where f.offen and f.quelle = 'ereignis' and f.herkunft in ('upload_tuev', 'upload_adac', 'upload_nachweis')) then
      return null;
    end if;
    begin
      v_neu := nullif(btrim(coalesce(new.value, '')), '')::jsonb;
    exception when others then
      return null;   -- une écriture illisible ne juge rien
    end;
    if tg_op = 'UPDATE' then
      begin
        v_alt := nullif(btrim(coalesce(old.value, '')), '')::jsonb;
      exception when others then
        v_alt := null;
      end;
    end if;
    if new.key = 'state:fuhrpark' then
      perform public.zwilling_uploads_fahrzeug(v_alt, v_neu, v_an, 'tuev', 'tuevBis', 'upload_tuev', 'upload_tuev_eingegangen',
        '5419ac8929', 'TÜV-Bericht eingegangen — neues TÜV-Datum eintragen');
      perform public.zwilling_uploads_fahrzeug(v_alt, v_neu, v_an, 'adac', 'adacBis', 'upload_adac', 'upload_adac_eingegangen',
        '42e3dce656', 'ADAC-Ausweis eingegangen — neues ADAC-Datum eintragen');
    elsif new.key = 'state:qualis' then
      select a.value into v_kv from public.app_state a where a.key = 'state:verwaltung';
      begin v_anderes := nullif(btrim(coalesce(v_kv, '')), '')::jsonb; exception when others then v_anderes := null; end;
      perform public.zwilling_uploads_nachweis(v_alt, v_neu, v_an, v_neu, v_anderes);
    elsif new.key = 'state:verwaltung' then
      select a.value into v_kv from public.app_state a where a.key = 'state:qualis';
      begin v_anderes := nullif(btrim(coalesce(v_kv, '')), '')::jsonb; exception when others then v_anderes := null; end;
      perform public.zwilling_uploads_nachweis(null, null, false, v_anderes, v_neu);
    end if;
  exception when others then
    raise warning 'ULTRA zwilling_uploads_folgen : % (%)', sqlerrm, new.key;
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_uploads_folgen() from public, anon, authenticated, service_role;
drop trigger if exists trg_98_zwilling_uploads on public.app_state;
create trigger trg_98_zwilling_uploads after insert or update of value on public.app_state
  for each row when (new.key in ('state:fuhrpark', 'state:qualis', 'state:verwaltung'))
  execute function public.zwilling_uploads_folgen();
