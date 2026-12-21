-- =============================================================================
-- M1.ba-01 · 12.11.2026 — UNTERKUNFT « Problem melden » DEVIENT UN CAS.
-- (FAUTE M1.ba-05 …062958Z-3ahu, ordre de M1 07:08Z ; numéro attribué par A : travail/NUMEROS.md, 20261112418420)
-- =============================================================================
-- CONSTAT (prod 33 @8ccb1e3112) : unterkunft/repository.js unterkunftProblemMelden
-- n'écrivait qu'une ligne de Verlauf et trois cloches. Aucun magasin, aucun statut :
-- le bureau ne pouvait ni le prendre ni le clore, le MA ne revoyait jamais son signalement.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée métier touchée), sur le modèle
-- de state:fahrgemeinschaft_probleme (20261029180700, 20261027035900) et de la
-- projection Unterkunft (20261108100000) :
--  ① app_state_ma_uk_probleme_sicht(wert, id, name) : { probleme: [SES signalements] }.
--    Une entrée qui porte un maId est à CETTE personne ; le nom (von) seulement en
--    repli sans maId (app_state_ma_kvd_meins, comme 20261108100000). Forme inattendue :
--    part VIDE (fail-closed).
--  ② app_state_ma_projektion : l'art « uk_probleme » GREFFÉ (motif « else null end; » unique).
--  ③ app_state_ma_verborgen : la clé GREFFÉE en tête de liste (motif « v_gk in ('state:chatindex', » unique, A10).
--  ④ app_state_eigen_spec : { "ma": { "projektor": "uk_probleme", "verbergen": true } }.
--  ⑤ app_state_ma_leseliste : 'teil' (la part seulement).
--  ⑥ app_state_ma_schreibregel : le MA AJOUTE ses signalements (nur_neu, kein_weg,
--    eigen id:maId, neu = statut « offen ») ; il ne change ni ne retire rien.
--  ⑦ app_state_schreibmatrix : la clé est du domaine « unterkunft » (les profils qui
--    tiennent l'Unterkunft écrivent tout : prendre, clore, répondre).
--  ⑧ la ligne vide { "probleme": [] } si elle manque (le premier signalement d'un MA
--    s'ajoute à une ligne existante, comme pour la Fahrgemeinschaft).
-- AUS : rien à éteindre côté serveur — sans l'interrupteur client
--   read_from["unterkunft:meldung_status"] = "an", l'app n'écrit pas cette clé.
-- ROLLBACK (sans perte) :
--   delete from public.app_state_eigen_spec where grundschluessel = 'state:unterkunft_probleme';
--   delete from public.app_state_ma_leseliste where muster = 'state:unterkunft_probleme';
--   delete from public.app_state_ma_schreibregel where muster = 'state:unterkunft_probleme';
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:unterkunft_probleme';
--   (les greffes ②③ deviennent muettes sans spec qui nomme l'art.)
-- Banc : src/__tests__/m1-ba01-unterkunft-probleme/uk-probleme-pglite.test.js (rouge sans ce fichier).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ma_uk_probleme_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'object' or jsonb_typeof(coalesce(p_wert -> 'probleme', '[]'::jsonb)) <> 'array' then
    raise warning 'M1.ba-01 : state:unterkunft_probleme de forme inattendue — part MA vide';
    return jsonb_build_object('probleme', '[]'::jsonb);
  end if;
  return jsonb_build_object('probleme', coalesce((
    select jsonb_agg(f.e order by f.n)
      from jsonb_array_elements(coalesce(p_wert -> 'probleme', '[]'::jsonb)) with ordinality f(e, n)
     where jsonb_typeof(f.e) = 'object'
       and public.app_state_ma_kvd_meins(f.e ->> 'maId', f.e ->> 'von', p_id, p_name)), '[]'::jsonb));
end;
$$;
revoke all on function public.app_state_ma_uk_probleme_sicht(jsonb, text, text) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_projektion(text,text,jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'    else null end;';
begin
  if v_def is null then raise notice 'M1.ba-01 : app_state_ma_projektion absente — greffe sautée'; return; end if;
  if position('''uk_probleme''' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'M1.ba-01 : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt,
    E'    -- M1.ba-01 (12.11.2026) : Unterkunft — ses signalements\n'
    || E'    when ''uk_probleme''  then public.app_state_ma_uk_probleme_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || v_alt);
end
$do$;

-- ③ ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_verborgen(text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  -- tête de liste en place depuis KV-DROITS A10 (20261108100300) : « v_gk in ('state:chatindex', … »
  v_alt text := 'v_gk in (''state:chatindex'',';
begin
  if v_def is null then raise notice 'M1.ba-01 : app_state_ma_verborgen absente — greffe sautée'; return; end if;
  if position('''state:unterkunft_probleme''' in v_def) > 0 then return; end if;
  -- une base de banc sans A10 (20261108100300) n'a pas cette tête de liste : NOTICE, rien (comme A10 et KV-DROITS)
  if position(v_alt in v_def) = 0 then raise notice 'M1.ba-01 : greffe sautée — motif absent dans cette base'; return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'M1.ba-01 : app_state_ma_verborgen — la liste des clés n''est pas celle attendue' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, 'v_gk in (''state:unterkunft_probleme'', ''state:chatindex'',');
end
$do$;

-- ④ ⑤ ⑥ ⑦ ⑧ -------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_eigen_spec') is not null then
    insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
      ('state:unterkunft_probleme', '{"ma": {"projektor": "uk_probleme", "verbergen": true}}',
       'M1.ba-01 12.11.2026 : MA = ses signalements Unterkunft (maId, nom en repli) ; Melden hängt an.')
    on conflict (grundschluessel) do update
      set spec = (public.app_state_eigen_spec.spec - 'ma') || excluded.spec, notiz = excluded.notiz;
  end if;
  if to_regclass('public.app_state_ma_leseliste') is not null then
    insert into public.app_state_ma_leseliste (muster, regel, notiz) values
      ('state:unterkunft_probleme', 'teil', 'Unterkunft : ses signalements (app_state_ma_uk_probleme_sicht, M1.ba-01 12.11.2026).')
    on conflict (muster) do update set regel = excluded.regel, notiz = excluded.notiz;
  end if;
  if to_regclass('public.app_state_ma_schreibregel') is not null then
    insert into public.app_state_ma_schreibregel (muster, regel, notiz) values
      ('state:unterkunft_probleme',
       '{"form":"objekt","rest":{"form":"weg"},"teile":{"probleme":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"id:maId","neu":["id:maId","in:status=offen"]}}}',
       'Unterkunft-Probleme : signaler (maId lui, statut offen) ; rien changer, rien retirer (M1.ba-01 12.11.2026).')
    on conflict (muster) do update set regel = excluded.regel, notiz = excluded.notiz;
  end if;
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values ('state:unterkunft_probleme', 'unterkunft')
    on conflict do nothing;
  end if;
  insert into public.app_state (key, value, version) values ('state:unterkunft_probleme', '{"probleme": []}', 1)
  on conflict (key) do nothing;
end
$do$;

-- ⑨ ---------------------------------------------------------------------------
-- M1.ba-18 · 13.11.2026 (t03 v2, train 37) — CLÉ NEUVE, DROITS NÉS AVEC ELLE (décision M2 …b9le / …ou0f,
-- relecture M2.chef-serveur-2 …ode4 ; numéro A.mig …tgec : 20261113432200, ex-20261112418420 jamais posé).
-- Option (b), moindre droit dès la création : la clé a SA ligne de lesematrix, armée, et ne prend pas
-- le joker « state:unterkunft* » (15 profils). Droit retenu : schreiben.unterkunft (master, chefin,
-- einsatzleiter, unterkunft, verwaltung, lnb) = exactement les écrivains de la schreibmatrix « unterkunft ».
-- Mesuré : unterkunft.daten_lesen = 15 profils (ne restreint rien) ; unterkunft.write = 5 (lnb aveugle,
-- son écriture tomberait à 0 ligne). La part MA (⑤) reste. Pas de projection Dispo.
-- Banc : src/__tests__/m1-ba18-t03-v2/uk-probleme-16-profile-pglite.test.js (rouge sans ce bloc).
do $do$
begin
  if to_regclass('public.app_state_lesematrix') is not null then
    insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
      ('state:unterkunft_probleme', 'schreiben.unterkunft', true,
       'M1.ba-18 13.11.2026 : signalements Unterkunft — lecture = schreiben.unterkunft (option b de M2, dès la création) ; MA : sa part.')
    on conflict (grundschluessel) do update
      set permission = excluded.permission, scharf = true, notiz = excluded.notiz;
  end if;
end
$do$;
