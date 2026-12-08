-- =============================================================================
-- 20261208010200_nachtrag_terrain_nachweis.sql — M3 · NACHTRAG TERRAIN (08.12.2026)
-- AUDIT-CIRCUITS-1207 §C « Nachtrag terrain » : l'Ablauf « nachtrag » confie au terrain
--   1a « Mehrleistung melden (Menge, Fotos) » (einsatzleiter), 3a « LN + Nachweise beifügen » (lnb)
--   et 3b « Mehrleistung bestätigen » (einsatzleiter). Ni l'un ni l'autre n'écrit le domaine
--   `nachtrag` (master, chefin, projektmanager ; 20261028030000) ; dans les migrations,
--   l'einsatzleiter ne porte AUCUN droit nachtrag* (Q11 lui a retiré nachtrag_entscheiden,
--   20261104100200). La surcharge « nachtrag » de la prod citée par nachtragAutor.js n'est
--   pas dans les migrations (app:stammdaten, non lue ici).
-- Clé SERVEUR et ÉCRAN : read_from['projekte:nachtrag_terrain_1208'] = 'an'. Absente = AUS : le
--   porteur du seul droit étroit n'écrit RIEN (refus 42501) — la base.
-- =============================================================================
-- WAS
--  ① LE DROIT ÉTROIT schreiben.nachtrag_nachweis (catalogue ; standard master, chefin,
--    einsatzleiter, lnb ; unentziehbar master, chefin). Semé UNE fois à administrator,
--    geschaeftsfuehrung, einsatzleiter, ln_manager. Le Bereich standard suit (miroir de
--    SCHREIB_BEREICHE.nachtrag_nachweis, roles.js). Aucun droit retiré, aucun autre donné.
--  ② LA MATRICE : state:nachtraege gagne le domaine nachtrag_nachweis (la RLS laisse passer la
--    ligne) ; state:mehrleistungen (clé NEUVE) prend nachtrag_nachweis et nachtrag.
--  ③ LA GARDE trg_18n_nachtrag_terrain (BEFORE INSERT OR UPDATE ; state:nachtraege,
--    state:mehrleistungen et leurs demo:) : un appelant SANS schreiben.nachtrag qui tient
--    schreiben.nachtrag_nachweis (et, pour state:nachtraege, sans schreiben.projekte : le monde
--    PJ-01 reste tel quel) n'écrit QUE :
--      · state:nachtraege : sur un Nachtrag EXISTANT, les champs dateien, einsaetze, lnIds (qui ne
--        font que GRANDIR) et mehrleistungBestaetigt (posé une fois, jamais changé) ; rien d'autre
--        — ni montant, ni statut, ni positionen, ni einreichen, ni décision ; ni naissance ni retrait ;
--      · state:mehrleistungen : des entrées NEUVES « gemeldet », Menge > 0, SANS champ d'argent
--        ni lien de Nachtrag (betrag, preis, summe, positionen, rechnungNr, nachtragId, nachtragNr) ;
--        aucune entrée existante changée, aucune retirée.
--    AUS : tout refusé à cet appelant. Le service, une valeur illisible : non jugés (autres gardes).
--  ④ trg_18_pj02 (20261108209810) : corps À L'IDENTIQUE, sauf UNE condition — une entrée qui
--    change sans schreiben.nachtrag passe si `nachtrag_terrain_eng_ok(alt, neu)` (même règle
--    que ③, clé AN, droit étroit). Le message, le code, le hint : inchangés.
-- NICHT GEÄNDERT : hat_recht, la matrice des autres clés, trg_18 nachtrag_entscheiden, trg_18b,
--   trg_18f, aucune donnée d'app_state, aucun montant, aucune facture, aucune paie.
-- PROBE : deux BEFORE de plus → dokumente_probe_wachen_angleichen() à la fin (règle 20261103171100).
-- DONNÉES : aucun DELETE, aucun DROP de table, aucun TRUNCATE. Rejouable (on conflict, create or replace).
-- FICHE : docs/schalter/projekte-nachtrag-terrain-1208.md
-- BANC : src/__tests__/m3-nachtrag-terrain-1208/nachtrag-terrain-server-pglite.test.js (NT_TERRAIN_OHNE=1 → rouge)
-- INVERSE : supabase/rollback/20261208010200_nachtrag_terrain_nachweis_inverse.sql (refuse tant que la clé est « an »).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'schreiben.nachtrag_nachweis');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.nachtrag_nachweis', 'schreiben', 'Projekte', 'Nachtrag-Nachweis & Mehrleistung (Einsatz)',
       'Meldet eine Mehrleistung vom Einsatz (Menge, Einheit, Beschreibung, Fotos), fügt einem bestehenden Nachtrag Leistungsnachweise, Einsätze und Anlagen hinzu und bestätigt die Mehrleistung. Kein Betrag, kein Status, kein Einreichen, keine Entscheidung. Wirkt nur unter read_from projekte:nachtrag_terrain_1208.',
       array['master', 'chefin', 'einsatzleiter', 'lnb']::text[], array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('administrator', 'schreiben.nachtrag_nachweis'),
      ('geschaeftsfuehrung', 'schreiben.nachtrag_nachweis'),
      ('einsatzleiter', 'schreiben.nachtrag_nachweis'),
      ('ln_manager', 'schreiben.nachtrag_nachweis')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole)
    select 'nachtrag_nachweis', d from unnest(array['master', 'chefin', 'einsatzleiter', 'lnb']) d
    on conflict do nothing;
  end if;
end
$do$;

-- ② ---------------------------------------------------------------------------
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:nachtraege', 'nachtrag_nachweis'),
  ('state:mehrleistungen', 'nachtrag_nachweis'),
  ('state:mehrleistungen', 'nachtrag')
on conflict (grundschluessel, bereich) do nothing;

-- ③ ---------------------------------------------------------------------------
create or replace function public.nachtrag_terrain_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce((select c.value ->> 'projekte:nachtrag_terrain_1208' from public.app_config c where c.key = 'read_from'), '') = 'an'
$function$;
revoke all on function public.nachtrag_terrain_an() from public, anon, authenticated;
comment on function public.nachtrag_terrain_an() is
  'M3 (08.12.2026) : la clé projekte:nachtrag_terrain_1208 (read_from) est-elle « an » ?';

-- La règle du droit étroit sur UN Nachtrag (alt → neu), sans regarder le droit ni la clé.
create or replace function public.nachtrag_nachweis_aenderung_ok(p_alt jsonb, p_neu jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $function$
declare
  v_f   text;
  v_k   text;
  v_neu text[];
begin
  if p_alt is null or p_neu is null or jsonb_typeof(p_alt) <> 'object' or jsonb_typeof(p_neu) <> 'object' then
    return false;
  end if;
  -- rien d'autre ne bouge
  if (p_alt - 'dateien' - 'einsaetze' - 'lnIds' - 'mehrleistungBestaetigt')
     is distinct from (p_neu - 'dateien' - 'einsaetze' - 'lnIds' - 'mehrleistungBestaetigt') then
    return false;
  end if;
  -- les trois listes ne font que grandir (une pièce par dateiId, sinon par nom ; un SID, une LN-ID par texte)
  foreach v_f in array array['dateien', 'einsaetze', 'lnIds'] loop
    if p_neu ? v_f and jsonb_typeof(p_neu -> v_f) <> 'array' then return false; end if;
    if p_alt ? v_f and jsonb_typeof(p_alt -> v_f) = 'array' then
      select coalesce(array_agg(case when jsonb_typeof(e) = 'object' then coalesce(e ->> 'dateiId', e ->> 'name', '') else btrim(e #>> '{}') end), '{}')
        into v_neu
        from jsonb_array_elements(case when jsonb_typeof(p_neu -> v_f) = 'array' then p_neu -> v_f else '[]'::jsonb end) e;
      for v_k in
        select case when jsonb_typeof(e) = 'object' then coalesce(e ->> 'dateiId', e ->> 'name', '') else btrim(e #>> '{}') end
          from jsonb_array_elements(p_alt -> v_f) e
      loop
        if v_k <> '' and not (v_k = any (v_neu)) then return false; end if;
      end loop;
    end if;
  end loop;
  -- la confirmation se pose une fois, en objet, et ne change plus
  if p_alt ? 'mehrleistungBestaetigt' and p_alt -> 'mehrleistungBestaetigt' <> 'null'::jsonb then
    return (p_neu -> 'mehrleistungBestaetigt') is not distinct from (p_alt -> 'mehrleistungBestaetigt');
  end if;
  if p_neu ? 'mehrleistungBestaetigt' and p_neu -> 'mehrleistungBestaetigt' <> 'null'::jsonb
     and jsonb_typeof(p_neu -> 'mehrleistungBestaetigt') <> 'object' then
    return false;
  end if;
  return true;
end
$function$;
revoke all on function public.nachtrag_nachweis_aenderung_ok(jsonb, jsonb) from public, anon, authenticated;

-- Le passage étroit : clé AN, droit étroit, Nachtrag existant, règle tenue.
create or replace function public.nachtrag_terrain_eng_ok(p_alt jsonb, p_neu jsonb)
returns boolean
language sql
stable
security definer
set search_path = 'public', 'pg_temp'
as $function$
  select p_alt is not null
     and public.nachtrag_terrain_an()
     and public.hat_recht('schreiben.nachtrag_nachweis')
     and public.nachtrag_nachweis_aenderung_ok(p_alt, p_neu)
$function$;
revoke all on function public.nachtrag_terrain_eng_ok(jsonb, jsonb) from public, anon, authenticated;

create or replace function public.app_state_nachtrag_terrain()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_ml    boolean := public.app_state_grundschluessel(new.key) = 'state:mehrleistungen';
  v_alt   jsonb := '[]'::jsonb;
  v_neu   jsonb;
  v_n     jsonb;
  v_a     jsonb;
  v_m     numeric;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return new;                                   -- le service n'est pas jugé
  end if;
  if public.hat_recht('schreiben.nachtrag') then return new; end if;              -- le circuit complet : rien ne change
  if not public.hat_recht('schreiben.nachtrag_nachweis') then return new; end if; -- ni l'un ni l'autre : la matrice juge
  if not v_ml and public.hat_recht('schreiben.projekte') then return new; end if; -- PJ-01 : le monde de schreiben.projekte reste tel quel
  if not public.nachtrag_terrain_an() then
    raise exception 'nachtrag_terrain_aus: Mehrleistung & Nachweis vom Einsatz sind nicht freigeschaltet'
      using errcode = '42501', hint = 'M3 (08.12.2026) : read_from projekte:nachtrag_terrain_1208 ist nicht « an ».';
  end if;
  begin
    v_neu := new.value::jsonb;
    if tg_op = 'UPDATE' then
      v_alt := coalesce(old.value::jsonb, '[]'::jsonb);
    else
      select coalesce(s.value::jsonb, '[]'::jsonb) into v_alt from public.app_state s where s.key = new.key;   -- l'upsert est jugé contre la ligne existante
      v_alt := coalesce(v_alt, '[]'::jsonb);
    end if;
  exception when others then
    return new;
  end;
  if jsonb_typeof(v_neu) <> 'array' then
    raise exception 'nachtrag_terrain_verweigert: Liste erwartet' using errcode = '42501';
  end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  -- aucun retrait
  for v_a in select e from jsonb_array_elements(v_alt) e where jsonb_typeof(e) = 'object' and e ? 'id' loop
    if not exists (select 1 from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' and e ->> 'id' = v_a ->> 'id') then
      raise exception 'nachtrag_terrain_verweigert: % % wird nicht entfernt (nur Nachweis & Mehrleistung)',
          case when v_ml then 'Mehrleistung' else 'Nachtrag' end, coalesce(v_a ->> 'nr', v_a ->> 'id')
        using errcode = '42501';
    end if;
  end loop;

  for v_n in select e from jsonb_array_elements(v_neu) e loop
    if jsonb_typeof(v_n) <> 'object' or not (v_n ? 'id') then
      raise exception 'nachtrag_terrain_verweigert: Eintrag ohne id' using errcode = '42501';
    end if;
    v_a := null;
    select e into v_a from jsonb_array_elements(v_alt) e
     where jsonb_typeof(e) = 'object' and e ->> 'id' = v_n ->> 'id' limit 1;
    continue when v_a is not distinct from v_n;
    if v_ml then
      if v_a is not null then
        raise exception 'nachtrag_terrain_verweigert: eine gemeldete Mehrleistung ändert nur der Projektmanager (%)', v_n ->> 'id'
          using errcode = '42501';
      end if;
      if coalesce(v_n ->> 'status', '') <> 'gemeldet'
         or v_n ?| array['betrag', 'preis', 'summe', 'positionen', 'rechnungNr', 'nachtragId', 'nachtragNr'] then
        raise exception 'nachtrag_terrain_verweigert: eine Mehrleistung wird nur „gemeldet“, ohne Betrag (%)', v_n ->> 'id'
          using errcode = '42501';
      end if;
      begin
        v_m := (v_n ->> 'menge')::numeric;
      exception when others then
        v_m := null;
      end;
      if v_m is null or v_m <= 0 then
        raise exception 'nachtrag_terrain_verweigert: Menge fehlt (%)', v_n ->> 'id' using errcode = '42501';
      end if;
    else
      if not public.nachtrag_nachweis_aenderung_ok(v_a, v_n) then
        raise exception 'nachtrag_terrain_verweigert: am Nachtrag % nur Nachweise ergänzen und die Mehrleistung bestätigen',
            coalesce(v_n ->> 'nr', v_n ->> 'id')
          using errcode = '42501',
                hint = 'M3 (08.12.2026) : schreiben.nachtrag_nachweis — dateien, einsaetze, lnIds (nur ergänzen), mehrleistungBestaetigt (einmal).';
      end if;
    end if;
  end loop;
  return new;
end
$function$;
revoke all on function public.app_state_nachtrag_terrain() from public, anon, authenticated;
comment on function public.app_state_nachtrag_terrain() is
  'M3 (08.12.2026) : le droit étroit schreiben.nachtrag_nachweis (sans schreiben.nachtrag) n''écrit que Nachweis + Bestätigung sur un Nachtrag existant et des Mehrleistungen neuves « gemeldet » sans argent ; AUS (projekte:nachtrag_terrain_1208) : rien.';

drop trigger if exists trg_18n_nachtrag_terrain on public.app_state;
create trigger trg_18n_nachtrag_terrain
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:nachtraege', 'demo:state:nachtraege', 'state:mehrleistungen', 'demo:state:mehrleistungen'))
  execute function public.app_state_nachtrag_terrain();

-- ④ ---------------------------------------------------------------------------
--  Corps de 20261108209810 À L'IDENTIQUE, sauf la condition marquée « -- M3 1208 ».
create or replace function public.app_state_pj02_nachtrag_schreiben()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_alt   jsonb := '[]'::jsonb;
  v_neu   jsonb;
  v_n     jsonb;
  v_a     jsonb;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return new;                                   -- le service n'est pas jugé
  end if;
  begin
    v_neu := new.value::jsonb;
    if tg_op = 'UPDATE' then v_alt := coalesce(old.value::jsonb, '[]'::jsonb); end if;
  exception when others then
    return new;
  end;
  if jsonb_typeof(v_neu) <> 'array' then return new; end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  for v_n in select e from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' loop
    v_a := null;
    if v_n ? 'id' then
      select e into v_a from jsonb_array_elements(v_alt) e
       where jsonb_typeof(e) = 'object' and e ->> 'id' = v_n ->> 'id' limit 1;
    end if;
    if v_a is distinct from v_n and not public.hat_recht('schreiben.nachtrag')
       and not public.nachtrag_terrain_eng_ok(v_a, v_n) then   -- M3 1208 : le droit étroit, clé AN (trg_18n juge le reste)
      raise exception 'nachtrag_schreiben_verweigert: Nur wer das Recht „Nachträge einreichen“ hat, schreibt Nachtrag %',
          coalesce(v_n ->> 'nr', v_n ->> 'id', '?')
        using errcode = '42501',
              hint = 'PJ-02 (07.11.2026) : state:nachtraege folgt schreiben.nachtrag, nicht schreiben.projekte.';
    end if;
  end loop;
  return new;
end
$function$;
revoke all on function public.app_state_pj02_nachtrag_schreiben() from public, anon, authenticated;

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
