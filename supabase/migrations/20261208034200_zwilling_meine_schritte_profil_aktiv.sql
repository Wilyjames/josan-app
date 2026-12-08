-- =============================================================================
-- 20261208034200 · « MEIN DIGITALER ZWILLING » — « MEINE SCHRITTE » : LE PROFIL ACTIF SEULEMENT (M3, 08.12.2026 ; même clé
-- zwilling:mein_fokus_1208, en prod AN depuis train-1208j). BROUILLON — POSÉ PAR M3 SEULEMENT.
-- Prérequis : 20261208021500 (tagesbericht_mein_zwilling_profil_schritte). Absente (monde de banc sans elle) : rien n'est posé.
--
-- LE RESTE DU DÉFAUT : 20261208034100 a borné au profil ACTIF la liste des étapes du moteur (« Vom Netz gestartete
-- Schritte ») ; « Meine Schritte » (tagesbericht_mein_zwilling_lesen → tagesbericht_mein_zwilling_profil_schritte) reçoit
-- encore les étapes d'un profil ou d'une partie par netz_profil_traegt / netz_profil_mitglieder, donc par `droles` (profils
-- SECONDAIRES) : un compte bureau à beaucoup de profils y voit les étapes de Fuhrpark, Kraftstoff, Material…
-- SOUS LA CLÉ AN : la voie profil / partie de « Meine Schritte » ne compte que si le profil de l'étape (de la partie) est
--   le profil ACTIF du compte (`drole`) — la même règle que netz_schritt_fokus_meine. La voie FONCTION est inchangée
--   (tagesbericht_mein_zwilling_lesen : titulaire de la fonction, ou remplaçant que D1 désigne ce jour — les étiquettes de
--   fonctions de la tête). L'écran compte ce qu'il liste (tuiles du Fokus) : moins d'étapes listées = moins comptées.
-- AUS (absente, « aus », « AN », « true ») : le corps de 20261208021500 PLUS 4 lignes « -- lot MZF » sans effet : la réponse
--   d'avant, à l'octet (banc).
-- GARDE md5 : le corps en place doit être celui de 20261208021500 (5536756c54cf2f89ed12fa03c3a65861) ou celui de ce fichier (6ec1ff70f21a5d0a1c6b97bb345f7dba) ; sinon 55000.
-- Rien n'est écrit dans les données ; aucune table ; 0 DELETE ; aucune lecture de paie (les exclusions paie / geld restent).
-- Inverse : supabase/rollback/20261208034200_zwilling_meine_schritte_profil_aktiv_inverse.sql (55000 sous la clé AN).
-- =============================================================================

do $mzf$
declare
  v_m text;
begin
  if to_regprocedure('public.tagesbericht_mein_zwilling_profil_schritte(uuid,text[])') is null then
    raise notice '20261208034200 : 20261208021500 absente — rien n''est posé';
    return;
  end if;
  select md5(p.prosrc) into v_m from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_mein_zwilling_profil_schritte(uuid,text[])');
  if v_m not in ('5536756c54cf2f89ed12fa03c3a65861', '6ec1ff70f21a5d0a1c6b97bb345f7dba') then
    raise exception '20261208034200 : tagesbericht_mein_zwilling_profil_schritte porte un corps inconnu (md5 %) — rien n''est écrit', v_m using errcode = '55000';
  end if;
  -- le corps de 20261208021500 + 4 lignes « -- lot MZF »
  execute $ddl$
create or replace function public.tagesbericht_mein_zwilling_profil_schritte(p_ich uuid, p_meine text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_p jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_k int;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_teile jsonb;
  v_out jsonb := '[]'::jsonb;
  v_fokus boolean := coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' from public.app_config c where c.key = 'read_from'), '') = 'an';   -- lot MZF : la clé (toute autre valeur = AUS)
  v_drole text := (select nullif(p.drole, '') from public.profiles p where p.id = p_ich);   -- lot MZF : mon profil ACTIF
begin
  if p_ich is null then return v_out; end if;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return v_out; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return v_out; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      continue when v_f = any (coalesce(p_meine, '{}'::text[]));   -- déjà listée par ma fonction (la lecture d'hier)
      v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
      continue when v_kl in ('paie', 'geld')
        or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                     and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr)));
      select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
       where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
      v_teile := case when public.netz_teile_an() and jsonb_typeof(v_s -> 'teile') = 'array' then v_s -> 'teile' end;
      if v_teile is not null then
        for v_p, v_k in select q.t, q.o from jsonb_array_elements(v_teile) with ordinality q(t, o) loop
          continue when jsonb_typeof(v_p) is distinct from 'object' or jsonb_typeof(v_p -> 'profil') is distinct from 'string'
            or not (p_ich = any (public.netz_profil_mitglieder(v_p ->> 'profil')));
          continue when v_fokus and (v_p ->> 'profil') is distinct from v_drole;   -- lot MZF : une partie d'un profil SECONDAIRE (droles) ne compte plus
          v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr || ':teil_' || v_k);
          continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(nullif(v_p ->> 'titel', ''), v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', null, 'via', 'teil', 'profil', v_p ->> 'profil', 'teil', v_k, 'teile_anzahl', jsonb_array_length(v_teile)));
        end loop;
      elsif public.netz_profil_traegt(v_s, p_ich) then
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        if v_fokus and (v_s ->> 'profil') is distinct from v_drole then v_t := null; end if;   -- lot MZF : un profil SECONDAIRE (droles) ne compte plus
        if v_t is not null and coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen') then
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', case when v_next is null then null else jsonb_build_object(
                           'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                           'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end,
            'via', 'profil', 'profil', v_s ->> 'profil'));
        end if;
      end if;
      v_next := null;
    end loop;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) to service_role;
$ddl$;
end
$mzf$;
