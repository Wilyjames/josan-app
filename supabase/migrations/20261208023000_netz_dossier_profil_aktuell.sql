-- =============================================================================
-- 20261208023000 · NETZ — LOT DP « DOSSIERS FIGÉS : CHAQUE PROFIL REÇOIT SA PART » (M3, 08.12.2026 ; clé
-- netz:dossier_profil_aktuell_1208). BROUILLON M3 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture.
-- Prérequis : 20261206120500 (lot 1), 20261207070500 (lot 2), 20261204200400 (lot T1). Peut être posée APRÈS la migration du
-- dédoublonnage (m3/fuhrpark-dedup-frist-1208, ≥ 20261208020000) : aucun corps de cette branche n'est réécrit ici (ni
-- netz_motor_ticken, ni netz_motor_ausfuehren, ni netz_motor_vorgang_oeffnen).
-- Ordre de la propriétaire : « chaque profil reçoit sa part d'Ablauf ». Constat en prod (08.12, lecture seule) :
--   1. les dossiers ouverts avant les profils (02.12, 06.12) ont une copie FIGÉE de leurs étapes sans `profil` ni `teile` :
--      à l'étape suivante, la tâche va à la seule personne qui porte la fonction, pas aux membres du profil du modèle à jour ;
--   2. le Netz ouvre le Vorgang de l'étape n + 1 dès que la tâche de l'étape n est POSÉE (étape « erledigt » au dossier), alors
--      qu'elle est encore ouverte : les comptes par profil et l'escalade ont une étape d'avance.
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:dossier_profil_aktuell_1208. Fiche docs/schalter/netz-dossier-profil-aktuell-1208.md.
--  · AUS (absente, « aus », « AN », « true », vide) : les fonctions neuves rendent leur entrée / false EN PREMIER ; les trois corps
--    redéfinis sont ceux d'avant PLUS 4 lignes « -- lot DP » sans effet : l'app d'avant, à l'octet.
--  · AN :
--    (a) à la remise d'une étape d'un dossier ouvert (tagesbericht_ablauf_weitergabe_eintragen ; le client lit la même réponse
--        par netz_dossier_profil_lesen) : une étape figée SANS `profil` ni `teile` prend ceux de l'étape du MODÈLE À JOUR
--        (tagesbericht_ablaeufe.schritte, non archivé), reconnue par son IDENTITÉ — md5(funktion_id | titel), l'empreinte des
--        classes d'étape (netz_teile_abdruck) — jamais par sa position. Aucune étape, ou plusieurs, de même identité : non
--        reconnue → le comportement d'avant. Les parties ne sont prises que si la tâche simple de l'étape n'est pas déjà posée
--        (une étape remise à une personne reste à cette personne). Clés des lots 1 / 2 AUS : rien de leur champ ;
--    (b) GARDE LOHN : comme pour un dossier neuf (netz_teile_lohn_schritt sur l'étape du modèle ; profil : « lohn » ou
--        netz_teile_lohn_darf(…, false) ; chaque partie : netz_teile_lohn_darf(…, true)) — refusée : rien n'est pris ;
--    (c) le moteur lit l'étape RÉELLEMENT en cours (netz_motor_dossiers) : une étape posée au dossier dont la tâche (ou une
--        partie) est encore ouverte compte « in_arbeit », pas « erledigt » — le Vorgang n + 1 ne s'ouvre pas tant que l'étape
--        n est ouverte ; le Vorgang n ne se ferme qu'à la tâche faite. Tâche introuvable, stornée ou verworfen : la lecture d'avant ;
--    (d) RIEN n'est réécrit dans les données existantes : c'est la LECTURE qui corrige (copie figée, Vorgänge, tâches intactes).
-- Aucune table, aucune donnée, aucune lecture de paie, 0 DELETE. Mêmes signatures et droits pour les corps redéfinis.
-- Inverse : supabase/rollback/20261208023000_netz_dossier_profil_aktuell_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé AN).
-- =============================================================================

-- ① l'interrupteur ---------------------------------------------------------------------------------------------------------------
create or replace function public.netz_dossier_profil_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'netz:dossier_profil_aktuell_1208' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.netz_dossier_profil_an() from public, anon, authenticated;
grant execute on function public.netz_dossier_profil_an() to service_role;

-- ② les tâches (state:koordination.todos), lues une fois ; illisibles : null (alors aucune partie n'est prise, (a))
create or replace function public.netz_dossier_todos()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;
begin
  begin
    select coalesce(nullif(a.value, ''), '{}')::jsonb -> 'todos' into v from public.app_state a where a.key = 'state:koordination';
  exception when others then
    return null;
  end;
  return case when jsonb_typeof(v) = 'array' then v end;
end;
$$;
revoke all on function public.netz_dossier_todos() from public, anon, authenticated;
grant execute on function public.netz_dossier_todos() to service_role;

-- ③ (a)+(b) la copie figée d'un dossier, lue avec le modèle à jour. Clé AUS : p_folge tel quel (EN PREMIER).
create or replace function public.netz_dossier_folge_mit(p_d jsonb, p_folge jsonb, p_todos jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_modell text;
  v_kid text;
  v_vorlage jsonb;
  v_raus jsonb := '[]'::jsonb;
  v_s jsonb;
  v_m jsonb;
  v_n int;
  v_lohn boolean;
  v_t jsonb;
  v_teile jsonb;
  v_profile text[];
  v_ok boolean;
begin
  if not public.netz_dossier_profil_an() or not public.netz_profil_empfang_an()
     or jsonb_typeof(p_folge) is distinct from 'array' or jsonb_typeof(p_d) is distinct from 'object' then
    return p_folge;
  end if;
  v_modell := p_d #>> '{kontext,folge,modell,id}';
  v_kid := p_d ->> 'id';
  if v_modell is null or v_kid is null then
    return p_folge;
  end if;
  select a.schritte into v_vorlage from public.tagesbericht_ablaeufe a where a.id = v_modell and a.archiviert_am is null;
  if jsonb_typeof(v_vorlage) is distinct from 'array' then
    return p_folge;
  end if;
  for v_s in select e.value from jsonb_array_elements(p_folge) with ordinality e(value, o) order by e.o loop
    if jsonb_typeof(v_s) = 'object' and jsonb_typeof(v_s -> 'nr') = 'number'
       and coalesce(jsonb_typeof(v_s -> 'profil'), 'null') = 'null' and coalesce(jsonb_typeof(v_s -> 'teile'), 'null') = 'null' then
      -- l'IDENTITÉ : une seule étape du modèle de même empreinte (jamais la position)
      select count(*)::int, (array_agg(m.value))[1] into v_n, v_m
        from jsonb_array_elements(v_vorlage) m(value)
       where jsonb_typeof(m.value) = 'object' and public.netz_teile_abdruck(m.value) = public.netz_teile_abdruck(v_s);
      if v_n = 1 then
        v_lohn := public.netz_teile_lohn_schritt(v_modell, case when jsonb_typeof(v_m -> 'nr') = 'number' then (v_m ->> 'nr')::numeric::int end, v_m);
        if jsonb_typeof(v_m -> 'teile') = 'array' then
          if public.netz_teile_an() and p_todos is not null
             and jsonb_array_length(v_m -> 'teile') between 2 and 4
             and not exists (select 1 from jsonb_array_elements(p_todos) t(value)
                              where t.value ->> 'id' = 'kette:' || v_kid || ':folge_' || (v_s ->> 'nr')) then
            v_ok := true;
            v_profile := '{}'::text[];
            v_teile := '[]'::jsonb;
            for v_t in select e.value from jsonb_array_elements(v_m -> 'teile') with ordinality e(value, o) order by e.o loop
              if jsonb_typeof(v_t) is distinct from 'object' or jsonb_typeof(v_t -> 'profil') is distinct from 'string'
                 or not ((v_t ->> 'profil') = any (public.netz_profil_liste())) or (v_t ->> 'profil') = any (v_profile)
                 or (v_lohn and not public.netz_teile_lohn_darf(v_modell, v_m, v_t ->> 'profil', true)) then
                v_ok := false;
                exit;
              end if;
              v_profile := v_profile || (v_t ->> 'profil');
              v_teile := v_teile || jsonb_build_array(jsonb_build_object('profil', v_t ->> 'profil',
                'titel', btrim(coalesce(v_t ->> 'titel', '')),
                'frist_werktage', case when jsonb_typeof(v_t -> 'frist_werktage') = 'number' then (v_t ->> 'frist_werktage')::numeric::int else 0 end));
            end loop;
            if v_ok then
              v_s := v_s || jsonb_build_object('teile', v_teile);
            end if;
          end if;
        elsif jsonb_typeof(v_m -> 'profil') = 'string' and (v_m ->> 'profil') = any (public.netz_profil_liste())
              and ((v_m ->> 'profil') = 'lohn' or not v_lohn or public.netz_teile_lohn_darf(v_modell, v_m, v_m ->> 'profil', false)) then
          v_s := v_s || jsonb_build_object('profil', v_m ->> 'profil');
        end if;
      end if;
    end if;
    v_raus := v_raus || jsonb_build_array(v_s);
  end loop;
  return v_raus;
end;
$$;
revoke all on function public.netz_dossier_folge_mit(jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.netz_dossier_folge_mit(jsonb, jsonb, jsonb) to service_role;

-- ④ la même, les tâches lues ici (tagesbericht_ablauf_weitergabe_eintragen). Clé AUS : p_folge tel quel, rien n'est lu.
create or replace function public.netz_dossier_folge(p_d jsonb, p_folge jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_dossier_profil_an() then
    return p_folge;
  end if;
  return public.netz_dossier_folge_mit(p_d, p_folge, public.netz_dossier_todos());
end;
$$;
revoke all on function public.netz_dossier_folge(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.netz_dossier_folge(jsonb, jsonb) to service_role;

-- ⑤ (a) tagesbericht_ablauf_empfaenger : l'appelant est-il membre du profil (ou d'une partie) de l'étape n d'un dossier en cours,
--   lue avec le modèle à jour, dont l'étape n + 1 est à `p_funktion` ? Clé AUS : false (la garde d'hier joue seule).
create or replace function public.netz_dossier_naechste_darf(p_liste jsonb, p_funktion text, p_uid uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_todos jsonb;
begin
  if not public.netz_dossier_profil_an() or not public.netz_profil_empfang_an() or p_uid is null or p_funktion is null
     or jsonb_typeof(p_liste) is distinct from 'array' then
    return false;
  end if;
  v_todos := public.netz_dossier_todos();
  return exists (
    select 1
      from jsonb_array_elements(p_liste) d(v)
     cross join lateral (select public.netz_dossier_folge_mit(d.v, d.v #> '{kontext,folge,schritte}', v_todos) f) x
     cross join lateral jsonb_array_elements(case when jsonb_typeof(x.f) = 'array' then x.f else '[]'::jsonb end) n(s)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(x.f) = 'array' then x.f else '[]'::jsonb end) m(s)
     where d.v ->> 'kette' = 'funktion_folge'
       and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
       and jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
       and exists (select 1 from jsonb_array_elements(d.v #> '{kontext,folge,schritte}') y(s) where y.s ->> 'funktion_id' = p_funktion)
       and jsonb_typeof(n.s -> 'nr') = 'number' and jsonb_typeof(m.s -> 'nr') = 'number'
       and (m.s ->> 'nr')::numeric = (n.s ->> 'nr')::numeric + 1
       and m.s ->> 'funktion_id' = p_funktion
       and (public.netz_profil_traegt(n.s, p_uid) or public.netz_teile_traegt(n.s, p_uid)));
end;
$$;
revoke all on function public.netz_dossier_naechste_darf(jsonb, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_dossier_naechste_darf(jsonb, text, uuid) to service_role;

-- ⑥ (c) les dossiers du moteur, l'étape RÉELLEMENT en cours : la forme de netz_motor_dossiers à l'identique, sauf `stand` —
--   « in_arbeit » pour une étape « erledigt » au dossier (tâche posée) dont la tâche `kette:<dossier>:folge_<n>` ou une partie
--   `…:teil_<k>` existe et n'est ni faite (erledigt, geprueft) ni abandonnée (storniert, verworfen). Sinon : le stand d'avant.
create or replace function public.netz_dossier_stand(p_ketten jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_todos jsonb := public.netz_dossier_todos();
  v_st jsonb;
begin
  if jsonb_typeof(p_ketten) is distinct from 'array' then return '[]'::jsonb; end if;
  v_st := coalesce((select jsonb_object_agg(t.value ->> 'id', coalesce(t.value ->> 'status', ''))
                      from jsonb_array_elements(coalesce(v_todos, '[]'::jsonb)) t(value)
                     where jsonb_typeof(t.value) = 'object' and starts_with(coalesce(t.value ->> 'id', ''), 'kette:funktion_folge:')), '{}'::jsonb);
  return coalesce((select jsonb_agg(jsonb_build_object(
             'modell', d.v #>> '{kontext,folge,modell,id}',
             'anlass', split_part(d.v ->> 'id', ':', 3),
             'abgebrochen', (d.v -> 'abgebrochen') is not null and jsonb_typeof(d.v -> 'abgebrochen') <> 'null',
             'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', regexp_replace(s.s ->> 'code', '^folge_', '')::int,
                                                                         'stand', case when s.s ->> 'stand' = 'erledigt' and exists (
                                                                             select 1 from unnest(array['', ':teil_1', ':teil_2', ':teil_3', ':teil_4']) u(suf)
                                                                              where v_st ? ('kette:' || (d.v ->> 'id') || ':' || (s.s ->> 'code') || u.suf)
                                                                                and (v_st ->> ('kette:' || (d.v ->> 'id') || ':' || (s.s ->> 'code') || u.suf))
                                                                                    not in ('erledigt', 'geprueft', 'storniert', 'verworfen'))
                                                                                   then 'in_arbeit' else s.s ->> 'stand' end) order by s.s ->> 'code')
                                     from jsonb_array_elements(case when jsonb_typeof(d.v -> 'schritte') = 'array' then d.v -> 'schritte' else '[]'::jsonb end) s(s)
                                    where (s.s ->> 'code') ~ '^folge_[1-8]$'), '[]'::jsonb)))
           from jsonb_array_elements(p_ketten) d(v)
          where d.v ->> 'kette' = 'funktion_folge'
            and (d.v ->> 'id') ~ '^funktion_folge:[a-z0-9_]{2,40}:[a-z0-9_]{2,40}$'
            and (d.v #>> '{kontext,folge,modell,id}') ~ '^[a-z0-9_]{2,40}$'), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_dossier_stand(jsonb) from public, anon, authenticated;
grant execute on function public.netz_dossier_stand(jsonb) to service_role;

-- ⑦ (a) côté client : ce que le modèle à jour ajoute aux étapes figées des dossiers ouverts — `{ ketten: [{ kette_id,
--   schritte: [{ nr, profil } | { nr, teile }] }] }`, seulement les dossiers et les étapes complétés (jamais un nom, jamais une
--   personne). p_kette_id : ce dossier (absent ou interrompu : liste vide) ; null : tous les dossiers en cours. Clé AUS : 55000.
create or replace function public.netz_dossier_profil_lesen(p_kette_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text;
  v_liste jsonb;
  v_todos jsonb;
begin
  if not public.netz_dossier_profil_an() then
    raise exception 'Dossier-Profil ist ausgeschaltet' using errcode = '55000';
  end if;
  v_konto := public.tagesbericht_ablauf_konto();
  if p_kette_id is not null and (left(p_kette_id, 15) <> 'funktion_folge:' or length(p_kette_id) > 200) then
    raise exception 'Ablauf ungültig' using errcode = '22023';
  end if;
  begin
    v_liste := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_liste := '[]'::jsonb;
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then v_liste := '[]'::jsonb; end if;
  v_todos := public.netz_dossier_todos();
  return jsonb_build_object('ketten', coalesce((
    select jsonb_agg(jsonb_build_object('kette_id', z.id, 'schritte', z.schritte) order by z.o)
      from (select d.o, d.v ->> 'id' id,
                   (select jsonb_agg(jsonb_build_object('nr', n.s -> 'nr') || case when n.s ? 'teile' then jsonb_build_object('teile', n.s -> 'teile')
                                                                                  else jsonb_build_object('profil', n.s -> 'profil') end order by a.o)
                      from jsonb_array_elements(d.v #> '{kontext,folge,schritte}') with ordinality a(s, o)
                      join jsonb_array_elements(public.netz_dossier_folge_mit(d.v, d.v #> '{kontext,folge,schritte}', v_todos)) with ordinality n(s, o)
                        on n.o = a.o
                     where n.s is distinct from a.s) schritte
              from jsonb_array_elements(v_liste) with ordinality d(v, o)
             where d.v ->> 'kette' = 'funktion_folge'
               and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
               and jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
               and (p_kette_id is null or d.v ->> 'id' = p_kette_id)) z
     where z.schritte is not null), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_dossier_profil_lesen(text) from public, anon;
grant execute on function public.netz_dossier_profil_lesen(text) to authenticated, service_role;

-- >>> lot DP : CORPS REDÉFINIS — les corps en vigueur À L'OCTET, plus des lignes « -- lot DP » (sans elles : le corps d'avant)
-- tagesbericht_ablauf_weitergabe_eintragen : corps en vigueur (20261207070500) + 1 ligne « -- lot DP »
create or replace function public.tagesbericht_ablauf_weitergabe_eintragen(p_kette_id text, p_nr integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto    text := public.tagesbericht_ablauf_konto();
  v_heute    date := public.tagesbericht_heute();
  v_row      record;
  v_liste    jsonb;
  v_koord    jsonb;
  v_i        integer;
  v_d        jsonb;
  v_folge    jsonb;
  v_funktion text;
  v_n        jsonb;
  v_j        integer;
  v_e        jsonb;
  v_rang     integer;
  v_jetzt    text;
  v_name     text;
  v_drole    text;
  v_auf_n    text;
  v_auf_m    text;
  v_t        jsonb;
  v_m        jsonb;
begin
  if p_kette_id is null or left(p_kette_id, 15) <> 'funktion_folge:' or length(p_kette_id) > 200
     or p_nr is null or p_nr < 1 or p_nr > 8 then
    raise exception 'Ablauf und Schritt sind Pflicht' using errcode = '22023';
  end if;
  select a.value, a.version into v_row from public.app_state a where a.key = 'state:ketten' for update;
  begin
    v_liste := coalesce(nullif(v_row.value, ''), '[]')::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  select (o.i - 1)::integer, o.d into v_i, v_d
    from jsonb_array_elements(v_liste) with ordinality o(d, i)
   where o.d ->> 'id' = p_kette_id and o.d ->> 'kette' = 'funktion_folge'
   limit 1;
  if v_d is null then
    raise exception 'Keine Berechtigung — kein solcher Ablauf' using errcode = '42501';
  end if;
  v_folge := v_d #> '{kontext,folge,schritte}';
  if jsonb_typeof(v_folge) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  v_folge := public.netz_dossier_folge(v_d, v_folge);   -- lot DP : clé AN — une étape figée SANS profil ni parties prend ceux de l'étape du modèle à jour, reconnue par son identité (funktion_id + titel), garde Lohn d'un dossier neuf ; clé AUS : v_folge tel quel
  select s.value ->> 'funktion_id' into v_funktion
    from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1;
  if v_funktion is null then
    raise exception 'Diesen Schritt gibt es im Ablauf nicht' using errcode = '22023';
  end if;
  -- SON étape : l'appelant porte la fonction de l'étape n aujourd'hui (ni l'étape d'autrui, ni la suivante)
  if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion, v_heute) t where t.profil_id = auth.uid()) and not public.netz_profil_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) and not public.netz_teile_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) then   -- lot P2 : ou membre du profil d'une partie (hier : sans « and not public.netz_teile_traegt … »)
    raise exception 'Keine Berechtigung — Sie tragen diesen Schritt heute nicht' using errcode = '42501';
  end if;
  if v_d -> 'abgebrochen' is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null' then
    raise exception 'Der Ablauf ist abgebrochen' using errcode = '22023';
  end if;
  if p_nr >= jsonb_array_length(v_folge) then
    -- dernière étape : rien à inscrire au dossier (sa fin se lit sur la tâche)
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', null, 'unveraendert', true);
  end if;
  select e.value into v_n from jsonb_array_elements(v_d -> 'schritte') e(value)
   where e.value ->> 'code' = 'folge_' || p_nr limit 1;
  if v_n is null or v_n ->> 'stand' is distinct from 'erledigt' then
    raise exception 'Dieser Schritt ist im Ablauf noch nicht gesetzt' using errcode = '22023';
  end if;
  select (o.i - 1)::integer, o.e into v_j, v_e
    from jsonb_array_elements(v_d -> 'schritte') with ordinality o(e, i)
   where o.e ->> 'code' = 'folge_' || (p_nr + 1) limit 1;
  if v_e is null then
    raise exception 'Der nächste Schritt fehlt im Ablauf' using errcode = '22023';
  end if;
  if v_e ->> 'stand' = 'erledigt' then
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', true);
  end if;
  -- les tâches (state:koordination) : la n faite, la n + 1 posée en relais de la n
  v_auf_n := 'kette:' || p_kette_id || ':folge_' || p_nr;
  v_auf_m := 'kette:' || p_kette_id || ':folge_' || (p_nr + 1);
  begin
    select coalesce(nullif(a.value, ''), '{}')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then
    v_koord := null;
  end;
  if jsonb_typeof(v_koord) is distinct from 'array' then
    raise exception 'Die Aufgaben sind nicht lesbar — nichts eingetragen' using errcode = '22023';
  end if;
  select t.value into v_t from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_n limit 1;
  v_t := public.netz_teile_fertig(v_folge, p_nr, v_auf_n, v_koord, v_t);   -- lot P2 : étape à parties → « erledigt » seulement quand TOUTES les parties le sont ; clé AUS ou sans parties : v_t tel quel (hier : —)
  if v_t is null or coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft') then
    raise exception 'Dieser Schritt ist noch nicht erledigt' using errcode = '22023';
  end if;
  select t.value into v_m from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_m limit 1;
  v_m := public.netz_teile_aufgabe(v_folge, p_nr + 1, v_auf_m, v_koord, v_m);   -- lot P2 : l'étape n + 1 à parties → la tâche de sa partie 1 ; clé AUS ou sans parties : v_m tel quel (hier : —)
  if public.netz_teile_von(v_folge, p_nr, v_m ->> 'abhaengigVon', v_auf_n) then v_auf_n := v_m ->> 'abhaengigVon'; end if;   -- lot P2 : relais posé depuis une partie de l'étape n ; clé AUS : jamais (hier : —)
  if v_m is null or v_m ->> 'refId' is distinct from p_kette_id or v_m ->> 'abhaengigVon' is distinct from v_auf_n then
    raise exception 'Die Weitergabe fehlt — zuerst „Erledigt melden und weitergeben“' using errcode = '22023';
  end if;
  -- le rang suivant du dossier (kette.js naechsterRang : le plus grand rang, oui compris, + 1)
  select coalesce(max(greatest(coalesce((case when jsonb_typeof(e.value -> 'rang') = 'number' then (e.value ->> 'rang')::numeric end), 0),
                               coalesce((case when jsonb_typeof(e.value #> '{freigabe,rang}') = 'number' then (e.value #>> '{freigabe,rang}')::numeric end), 0))), 0)::integer + 1
    into v_rang from jsonb_array_elements(v_d -> 'schritte') e(value);
  select p.name, p.drole into v_name, v_drole from public.profiles p where p.id = auth.uid();
  v_jetzt := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_e := v_e || jsonb_build_object(
    'stand', 'erledigt', 'rang', v_rang + 1,
    'freigabe', jsonb_build_object('von', v_name, 'rolle', v_drole, 'am', v_jetzt, 'rang', v_rang, 'sammel', false),
    'ergebnis', jsonb_build_object('tor', 'todoRepository.todoSpeichern', 'aufgabe', v_auf_m, 'schonDa', true, 'von', v_name),
    'refus', null,
    'versuche', coalesce((case when jsonb_typeof(v_e -> 'versuche') = 'number' then (v_e ->> 'versuche')::integer end), 0) + 1,
    'am', v_jetzt);
  v_d := jsonb_set(v_d, array['schritte', v_j::text], v_e) || jsonb_build_object('geaendertAm', v_jetzt);
  v_liste := jsonb_set(v_liste, array[v_i::text], v_d);
  update public.app_state
     set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:ketten' and version is not distinct from v_row.version;
  if not found then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', false);
end;
$$;

-- tagesbericht_ablauf_empfaenger : corps en vigueur (20261207070500) + 2 lignes « -- lot DP »
create or replace function public.tagesbericht_ablauf_empfaenger(p_funktion text, p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_heute date := public.tagesbericht_heute();
  v_ids uuid[];
  v_liste jsonb;
begin
  if p_funktion is null or p_datum is null then
    raise exception 'Funktion und Datum sind Pflicht' using errcode = '22023';
  end if;
  -- les dossiers en cours (state:ketten), lus une fois : la porte du bureau (R3) et la garde du référentiel (E1)
  begin
    v_liste := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_liste := '[]'::jsonb;
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then v_liste := '[]'::jsonb; end if;
  -- DSGVO R3 (relecture croisée du 25.11) : un compte BUREAU ne sonde pas les porteurs. Il ne lit QUE le jour
  -- même, et SEULEMENT la fonction de l'étape n + 1 d'un dossier `funktion_folge` en cours dont il porte
  -- l'étape n aujourd'hui (celle qu'il va transmettre) — sinon 42501. La leitung garde la vue large.
  if v_konto is distinct from 'leitung' then
    if p_datum <> v_heute then
      raise exception 'Keine Berechtigung — nur für heute, beim Weitergeben' using errcode = '42501';
    end if;
    if not public.netz_dossier_naechste_darf(v_liste, p_funktion, auth.uid()) then   -- lot DP : clé AN — membre du profil (ou d'une partie) de l'étape n telle que le modèle à jour la donne à un dossier figé ; clé AUS : false → la garde d'hier
    if not exists (
      select 1
        from jsonb_array_elements(v_liste) d(v)
        cross join lateral (select case when jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
                                        then d.v #> '{kontext,folge,schritte}' else '[]'::jsonb end) f(schritte)
        cross join lateral jsonb_array_elements(f.schritte) n(s)
        cross join lateral jsonb_array_elements(f.schritte) m(s)
       where d.v ->> 'kette' = 'funktion_folge'
         and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
         and jsonb_typeof(n.s -> 'nr') = 'number' and jsonb_typeof(m.s -> 'nr') = 'number'
         and (m.s ->> 'nr')::numeric = (n.s ->> 'nr')::numeric + 1
         and m.s ->> 'funktion_id' = p_funktion
         and (public.netz_profil_traegt(n.s, auth.uid()) or public.netz_teile_traegt(n.s, auth.uid()) or exists (select 1 from public.tagesbericht_ablauf_traeger(n.s ->> 'funktion_id', v_heute) t   -- lot P2 : ou membre du profil d'une partie de l'étape n (hier : sans « netz_teile_traegt … or »)
                      where t.profil_id = auth.uid()))) then   -- lot P1 (hier : « … auth.uid())) then »)
      raise exception 'Keine Berechtigung — nur die nächste Funktion Ihres eigenen Schrittes' using errcode = '42501';
    end if;
    end if;   -- lot DP
  end if;
  if p_datum < v_heute - 7 or p_datum > v_heute + 7 then
    raise exception 'Datum außerhalb des Fensters (heute − 7 bis heute + 7)' using errcode = '22023';
  end if;
  -- E1 (28.11) : une fonction d'un modèle NON archivé, OU d'un dossier `funktion_folge` EN COURS (non interrompu) —
  -- la copie figée prise au départ ne dépend plus du modèle : archiver le modèle n'arrête pas les chaînes lancées.
  if not exists (select 1 from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and s.value ->> 'funktion_id' = p_funktion)
     and not exists (
       select 1
         from jsonb_array_elements(v_liste) d(v)
        cross join lateral jsonb_array_elements(case when jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
                                                     then d.v #> '{kontext,folge,schritte}' else '[]'::jsonb end) n(s)
        where d.v ->> 'kette' = 'funktion_folge'
          and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
          and n.s ->> 'funktion_id' = p_funktion) then
    raise exception 'Keine Berechtigung — diese Funktion gehört zu keinem Ablauf' using errcode = '42501';
  end if;
  select coalesce(array_agg(t.profil_id order by t.profil_id), '{}') into v_ids
    from public.tagesbericht_ablauf_traeger(p_funktion, p_datum) t;
  return jsonb_build_object('funktion_id', p_funktion, 'datum', p_datum,
                            'besetzt', coalesce(array_length(v_ids, 1), 0) > 0,
                            'empfaenger', to_jsonb(v_ids));
end;
$$;

-- netz_motor_dossiers : corps en vigueur (20261204200400) + 1 ligne « -- lot DP »
create or replace function public.netz_motor_dossiers()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
begin
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := '[]'::jsonb;
  end;
  if public.netz_schritt_ende_an() then   -- lot T1 : les Abläufe démarrés par le Netz et FINIS s'ajoutent sous la forme d'un dossier — à la variable locale, jamais à state:ketten (hier : —)
    v_ketten := (case when jsonb_typeof(v_ketten) = 'array' then v_ketten else '[]'::jsonb end) || public.netz_schritt_ende_ketten(v_ketten);   -- lot T1
  end if;   -- lot T1
  if jsonb_typeof(v_ketten) is distinct from 'array' then return '[]'::jsonb; end if;
  if public.netz_dossier_profil_an() then return public.netz_dossier_stand(v_ketten); end if;   -- lot DP : clé AN — l'étape RÉELLEMENT en cours : une étape posée dont la tâche est encore ouverte n'est pas « erledigt » ; clé AUS : la liste d'hier
  return coalesce((select jsonb_agg(jsonb_build_object(
             'modell', d.v #>> '{kontext,folge,modell,id}',
             'anlass', split_part(d.v ->> 'id', ':', 3),
             'abgebrochen', (d.v -> 'abgebrochen') is not null and jsonb_typeof(d.v -> 'abgebrochen') <> 'null',
             'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', regexp_replace(s.s ->> 'code', '^folge_', '')::int,
                                                                         'stand', s.s ->> 'stand') order by s.s ->> 'code')
                                     from jsonb_array_elements(case when jsonb_typeof(d.v -> 'schritte') = 'array' then d.v -> 'schritte' else '[]'::jsonb end) s(s)
                                    where (s.s ->> 'code') ~ '^folge_[1-8]$'), '[]'::jsonb)))
           from jsonb_array_elements(v_ketten) d(v)
          where d.v ->> 'kette' = 'funktion_folge'
            and (d.v ->> 'id') ~ '^funktion_folge:[a-z0-9_]{2,40}:[a-z0-9_]{2,40}$'
            and (d.v #>> '{kontext,folge,modell,id}') ~ '^[a-z0-9_]{2,40}$'), '[]'::jsonb);
end;
$$;
