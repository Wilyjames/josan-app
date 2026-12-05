-- ============================================================
--  NETZ · LOT T11 (M10-A10, 04.12.2026) — « DAS COCKPIT FÜR ALLE » : LE COCKPIT EN LECTURE POUR L'EINSATZLEITUNG ET CHAQUE ABTEILUNG.
--  Concept du jumeau, « Le pilotage » : « Le cockpit (pour tout le monde) » — « Das Netz arbeitet automatisch » : Heute erledigt,
--  Wartet auf dich, Probleme ; « Läuft gerade ». Décision Q-V (30.11) : la GF voit tout, l'Einsatzleitung la partie planning,
--  chaque Abteilung la partie qui la concerne — FILTRÉ AU SERVEUR.
--
--  Clé SERVEUR ET CLIENT  netz:cockpit_alle_1204  (read_from ; absente = AUS). Fiche docs/schalter/netz-cockpit-alle-1204.md.
--   · AUS : netz_cockpit_teil() répond 55000 AVANT toute autre lecture. Rien d'autre n'existe : aucune table, aucune fonction
--     existante redéfinie, aucun droit sur un objet existant. L'app d'hier.
--   · AN : UNE lecture, netz_cockpit_teil(), qui ne rend que des ids d'Ablauf / de fonction et des nombres — jamais un nom, un
--     titre, un texte d'Anlass, un id de personne, un id de dossier.
--
--  LE FILTRE EST CELUI D'HIER, PAS UN NOUVEAU JUGE :
--   1. netz_leitstand() (20261202000310) est APPELÉE telle quelle : ses refus remontent tels quels (55000 clé netz:leitstand_1201
--      éteinte ; 42501 anonyme, sans profil, inactif, Mitarbeiter, clés du module éteintes, Büro sans fonction) et sa liste
--      « laeufe » est déjà filtrée (GF tout ; Einsatzleitung les dossiers où elle a une étape, en entier ; Abteilung les dossiers
--      dont l'étape en cours est à elle) ;
--   2. pour « Heute erledigt » et l'avancement n/m, les MÊMES expressions de profil que netz_leitstand et
--      tagesbericht_netz_vorschlaege_lesen (tagesbericht_ablauf_konto(), aktuelle_rollen(), rolle_aus_drole('disposition', rolle)
--      sur tagesbericht_funktion_abteilungen) — recopiées, marquées « -- juge Q-V (000310) » ;
--   3. les propositions du réseau viennent de tagesbericht_netz_vorschlaege_lesen() (20261203000200), APPELÉE telle quelle — et
--      SEULEMENT si sa clé de filtre netz:qv_vorschlaege_1203 est « an » (sinon elle rendrait tout à un compte Büro : ici « nicht
--      gelesen », null) ; il n'en sort que { tun, ablauf_id, nr } (ni id, ni Anlass, ni quelle) ;
--   4. l'état (réel / automatique) vient de netz_echt_status() (20261202000520), APPELÉE telle quelle ; illisible : null.
--  Rien n'est écrit (STABLE). Aucune table de paie, d'Urlaub, d'Abwesenheit, de Zeitbefund n'est lue (comme netz_leitstand :
--  l'absence seulement par le oui/non du porteur du jour).
--  Inverse : supabase/rollback/20261204201100_netz_cockpit_teil_inverse.sql (jamais joué d'office ; 55000 tant que la clé est « an »).
-- ============================================================

create or replace function public.netz_cockpit_alle_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:cockpit_alle_1204' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_cockpit_alle_an() from public, anon, authenticated;
grant execute on function public.netz_cockpit_alle_an() to service_role;

create or replace function public.netz_cockpit_teil()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  l         jsonb;
  v_profil  text;
  v_heute   date;
  v_rollen  text[];
  v_el      boolean := false;
  v_fel     text[] := '{}';
  v_fabt    text[] := '{}';
  v_ketten  jsonb;
  v_todos   jsonb;
  v_roh     text;
  v_tmap    jsonb := '{}'::jsonb;
  v_d       jsonb;
  v_s       jsonb;
  v_t       jsonb;
  v_id      text;
  v_ganz    boolean;
  v_n       int;
  v_fertig  int;
  v_heute_n int := 0;
  v_fort    jsonb := '{}'::jsonb;   -- dossier → { erledigt, gesamt } (jamais rendu tel quel : la clé de dossier ne sort pas)
  v_lauf    jsonb := '[]'::jsonb;
  v_status  jsonb;
  v_vor     jsonb;
  v_vn      int;
begin
  if not public.netz_cockpit_alle_an() then
    raise exception 'Das Cockpit für alle ist ausgeschaltet (netz:cockpit_alle_1204)' using errcode = '55000';
  end if;
  l := public.netz_leitstand(null);   -- les juges Q-V d'hier : 55000 / 42501 remontent tels quels
  v_profil := l ->> 'profil';
  v_heute := public.tagesbericht_heute();

  if v_profil is distinct from 'gf' then   -- juge Q-V (000310) : les fonctions de l'Einsatzleitung et celles des Abteilungen du compte
    v_rollen := coalesce(public.aktuelle_rollen(), '{}');
    v_el := 'einsatzleiter' = any (v_rollen);
    select coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = 'einsatzleiter'), '{}'),
           coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}')
      into v_fel, v_fabt
      from public.tagesbericht_funktion_abteilungen fa
      join public.tagesbericht_funktionen f on f.id = fa.funktion_id;
  end if;

  -- les dossiers et leurs tâches, comme netz_leitstand les lit (state:ketten, state:koordination) ; illisible : rien de plus
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then
    v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; v_ketten := '[]'::jsonb; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;

  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    v_id := v_d ->> 'id';
    -- juge Q-V (000310) : « en entier » pour la GF, et pour l'Einsatzleitung dès qu'une étape du dossier est à elle
    v_ganz := v_profil = 'gf' or (v_el and exists (select 1 from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value)
                                                   where s.value ->> 'funktion_id' = any (v_fel)));
    v_n := 0; v_fertig := 0;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_n := v_n + 1;
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || (v_s ->> 'nr'));
      if v_t is not null and coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft') then
        v_fertig := v_fertig + 1;
        -- « Heute erledigt » : une étape VISIBLE du compte (dossier entier, ou étape d'une de ses fonctions), faite aujourd'hui (jour de Berlin)
        if v_ganz or coalesce(v_s ->> 'funktion_id', '') = any (v_fabt) then
          begin
            if ((v_t ->> 'erledigtAm')::timestamptz at time zone 'Europe/Berlin')::date = v_heute then v_heute_n := v_heute_n + 1; end if;
          exception when others then
            null;   -- date illisible : pas comptée
          end;
        end if;
      end if;
    end loop;
    v_fort := v_fort || jsonb_build_object(v_id, jsonb_build_object('erledigt', v_fertig, 'gesamt', v_n));
  end loop;

  -- « Läuft gerade » : les lignes DÉJÀ filtrées de netz_leitstand, sans la clé du dossier, avec l'avancement n/m
  select coalesce(jsonb_agg(jsonb_build_object('ablauf_id', x.value ->> 'ablauf_id', 'nr', (x.value ->> 'nr')::int,
           'funktion_id', x.value ->> 'funktion_id', 'farbe', x.value ->> 'farbe', 'motiv', x.value ->> 'motiv', 'frist', x.value ->> 'frist',
           'erledigt', coalesce((v_fort #>> array[x.value ->> 'dossier', 'erledigt'])::int, 0),
           'gesamt', coalesce((v_fort #>> array[x.value ->> 'dossier', 'gesamt'])::int, 0)) order by x.i), '[]'::jsonb) into v_lauf
    from jsonb_array_elements(coalesce(l #> '{netz,laeufe}', '[]'::jsonb)) with ordinality x(value, i);

  -- l'état du réseau : la lecture d'hier (netz_echt_status), telle quelle ; clé éteinte ou refus : null (« nicht gelesen »)
  begin
    v_status := public.netz_echt_status();
    v_status := jsonb_build_object('echt', (v_status ->> 'echt')::boolean, 'automatisch', (v_status ->> 'automatisch')::boolean);
  exception when others then
    v_status := null;
  end;

  -- les propositions du réseau qui attendent la Geschäftsführung : SEULEMENT filtrées (clé du Q-V « an »), et sans Anlass
  if public.netz_qv_vorschlaege_an() then
    begin
      select coalesce(jsonb_agg(jsonb_build_object('tun', y.value ->> 'tun', 'ablauf_id', y.value ->> 'ablauf_id',
               'nr', case when jsonb_typeof(y.value -> 'nr') = 'number' then (y.value ->> 'nr')::numeric end) order by y.i)
               filter (where y.i <= 50), '[]'::jsonb), count(*)::int
        into v_vor, v_vn
        from jsonb_array_elements(public.tagesbericht_netz_vorschlaege_lesen()) with ordinality y(value, i);
    exception when others then
      v_vor := null; v_vn := null;
    end;
  end if;

  return jsonb_build_object(
    'heute', to_char(v_heute, 'YYYY-MM-DD'),
    'profil', v_profil,
    'gelesen', l -> 'gelesen',
    'status', v_status,
    'heute_erledigt', v_heute_n,
    'laeufe', v_lauf,
    'vorschlaege', v_vor,
    'vorschlaege_anzahl', v_vn,
    'im_soll_anteil', l #> '{masse,im_soll_anteil}',
    'fenster_tage', l #> '{masse,fenster_tage}');
end;
$$;
revoke all on function public.netz_cockpit_teil() from public, anon;
grant execute on function public.netz_cockpit_teil() to authenticated, service_role;
