-- =============================================================================
-- N1 · 20261213600100 · NETZ : PLUS AUCUNE ERREUR SQL BRUTE SUR UNE ENTRÉE LIMITE (Z1, lot N1 réseau, 13.12.2026)
-- =============================================================================
-- CONSTAT (banc src/__tests__/n1-reseau-1213/n1-netz-balayage-pglite.test.js : 238 fonctions réseau exécutées
--  pour 20 comptes et 4 jeux d'entrées, 18 326 appels) : 80 appels sortaient un texte natif de Postgres, dans
--  4 fonctions que `authenticated` peut appeler :
--   ① app_state_eigen_id(p_e, p_idspec)        p_idspec objet ou liste mal formée → 22023 « cannot extract
--                                               elements from an object » (19 comptes) ;
--   ② kv_zeilen_liste_text(p_text, …)          p_text vide ou illisible → 22P02 « invalid input syntax for
--                                               type json » (57 appels) ;
--   ③ tagesbericht_faden_gelesen(p_profil, …)  la Leitung qui nomme un profil inconnu → 23503 (clé étrangère
--                                               tagesbericht_faden_gelesen_profil_id_fkey) ;
--   ④ zwilling_vertretung_setzen(null, …)      profil nul : `null = any(…)` laisse passer → 23502 (NOT NULL
--                                               zwilling_vertretung.profil).
-- CE QUE FAIT CE FICHIER : `create or replace` de ces 4 corps, À L'IDENTIQUE sauf les lignes « N1 » :
--   ① une spécification qui n'est pas une liste de listes → la spécification par défaut [["id"]] (comme NULL) ;
--      une alternative qui n'est pas une liste est sautée. Même rendu pour toute entrée valide.
--   ② texte nul ou vide = liste vide (comme NULL avant) ; texte illisible ou qui n'est pas une liste →
--      22023 « Liste unlesbar ».
--   ③ profil inconnu → 22023 « Person unbekannt », AVANT toute écriture.
--   ④ profil nul ou vide → 22023 « Unbekanntes Profil » (le refus déjà écrit pour un profil inconnu).
-- Aucun droit changé (create or replace garde les EXECUTE), aucune donnée lue pour être changée, aucun DELETE,
--  aucune clé. Les gardes de droit (42501) passent toujours AVANT, dans le même ordre.
-- GARDE : chaque corps n'est remplacé que si la fonction existe déjà (un monde de banc rejoué sans la migration
--  d'origine ne reçoit rien ; cf. dialog-pglite ⓪).
-- ROLLBACK : supabase/rollback/20261213600100_n1_netz_eingaben_klar_inverse.sql (les corps d'avant, à l'identique).
-- =============================================================================

-- ① ---------------------------------------------------------------------------------------------------------------
do $n1$ begin
  if to_regprocedure('public.app_state_eigen_id(jsonb,jsonb)') is not null then   -- GARDE : un monde sans la migration d'origine ne reçoit rien
    execute $f1$
create or replace function public.app_state_eigen_id(p_e jsonb, p_idspec jsonb)
returns text
language sql
immutable
as $$
  select (select string_agg(p_e ->> f, '|' order by o)
            from jsonb_array_elements_text(case when jsonb_typeof(a.alt) = 'array' then a.alt else '[]'::jsonb end) with ordinality t(f, o))
    from jsonb_array_elements(case when jsonb_typeof(p_idspec) = 'array' then p_idspec else '[["id"]]'::jsonb end) with ordinality a(alt, ao)   -- N1 : objet / scalaire = la spécification par défaut
   where jsonb_typeof(p_e) = 'object'
     and jsonb_typeof(a.alt) = 'array'   -- N1 : une alternative qui n'est pas une liste est sautée
     and not exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(a.alt) = 'array' then a.alt else '[]'::jsonb end) f
                      where nullif(p_e ->> f, '') is null)
   order by a.ao
   limit 1;
$$
    $f1$;
  end if;
end $n1$;

-- ② ---------------------------------------------------------------------------------------------------------------
do $n1$ begin
  if to_regprocedure('public.kv_zeilen_liste_text(text,jsonb,text,text)') is not null then   -- GARDE : un monde sans la migration d'origine ne reçoit rien
    execute $f1$
create or replace function public.kv_zeilen_liste_text(p_text text, p_s jsonb, p_id text, p_neu text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_pos bigint;
  v     text;
  v_j   json;   -- N1
begin
  begin   -- N1 : nul ou vide = liste vide ; illisible ou pas une liste = refus nommé (jamais 22P02)
    v_j := coalesce(nullif(btrim(coalesce(p_text, '')), ''), '[]')::json;
  exception when others then
    raise exception 'kv_zeilen: Liste unlesbar' using errcode = '22023';
  end;
  if json_typeof(v_j) <> 'array' then
    raise exception 'kv_zeilen: Liste unlesbar' using errcode = '22023';
  end if;
  select min(o) into v_pos from json_array_elements(v_j) with ordinality t(e, o)
   where json_typeof(e) = 'object' and public.kv_zeilen_eid(e::jsonb, p_s) = p_id;
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v
    from (select case when o = v_pos then p_neu else e::text end as t, o
            from json_array_elements(v_j) with ordinality t(e, o)
           where not (o = v_pos and p_neu is null)
          union all
          select p_neu, 9223372036854775807 where v_pos is null and p_neu is not null) x;
  return v;
end;
$$
    $f1$;
  end if;
end $n1$;

-- ③ ---------------------------------------------------------------------------------------------------------------
do $n1$ begin
  if to_regprocedure('public.tagesbericht_faden_gelesen(uuid,date)') is not null then   -- GARDE : un monde sans la migration d'origine ne reçoit rien
    execute $f1$
create or replace function public.tagesbericht_faden_gelesen(p_profil uuid, p_datum date)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_q text;
begin
  if v_wer <> ich and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_datum is null or p_datum < date '2026-01-01' or p_datum > public.tagesbericht_heute() + 14 then
    raise exception 'Datum ungültig' using errcode = '22023';
  end if;
  if v_wer <> ich and not public.tagesbericht_dialog_gf(ich) then
    return jsonb_build_object('gemerkt', false);
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_wer) then   -- N1 : jamais 23503
    raise exception 'Person unbekannt' using errcode = '22023';
  end if;
  insert into public.tagesbericht_faden_gelesen as g (leser, profil_id, datum, gelesen_am)
  values (ich, v_wer, p_datum, now())
  on conflict (leser, profil_id, datum) do update set gelesen_am = excluded.gelesen_am;
  v_q := case when v_wer = ich then 'tb:rm:' else 'tb:aw:' end || v_wer::text || ':' || p_datum::text || ':konto:' || ich::text;
  if to_regclass('public.notifications') is not null then
    update public.notifications n set gelesen_am = now()
     where n.empfaenger_id = ich and n.quelle_id = v_q and n.gelesen_am is null;
  end if;
  perform public.tagesbericht_dialog_glocken_aufraeumen(ich);   -- k97p n° 3 : offres verfallen, « Braucht GF » d'hier
  return jsonb_build_object('gemerkt', true);
end;
$$
    $f1$;
  end if;
end $n1$;

-- ④ ---------------------------------------------------------------------------------------------------------------
do $n1$ begin
  if to_regprocedure('public.zwilling_vertretung_setzen(text,text)') is not null then   -- GARDE : un monde sans la migration d'origine ne reçoit rien
    execute $f1$
create or replace function public.zwilling_vertretung_setzen(p_profil text, p_vertretung text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt text;
  v_neu text := nullif(btrim(coalesce(p_vertretung, '')), '');
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if nullif(btrim(coalesce(p_profil, '')), '') is null   -- N1 : profil nul ou vide (`null = any(…)` laissait passer : 23502)
     or not (p_profil = any (public.zwilling_buero_profile())) or (v_neu is not null and not (v_neu = any (public.zwilling_buero_profile())))
     or v_neu = p_profil then
    raise exception 'Unbekanntes Profil' using errcode = '22023';
  end if;
  select z.vertretung into v_alt from public.zwilling_vertretung z where z.profil = p_profil;
  insert into public.zwilling_vertretung (profil, vertretung, geaendert_am, geaendert_von)
  values (p_profil, v_neu, now(), ich)
  on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('vertretung', p_profil, jsonb_build_object('vertretung', v_alt), jsonb_build_object('vertretung', v_neu), ich,
          case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end);
  return jsonb_build_object('profil', p_profil, 'vertretung', v_neu, 'vorher', v_alt);
end;
$$
    $f1$;
  end if;
end $n1$;
