-- =============================================================================
-- 20261213710000 · Z1 F5b tour 2 (13.12.2026) — LA CLÉ state:zwilling-vorhersage REÇOIT SON DROIT SERVEUR.
-- Écriture : la Leitung (sonder.vollzugriff). Lecture : qui voit la Diagnose (ansicht.diagnose) et la Leitung.
-- La première Vorhersage d'une semaine n'est JAMAIS réécrite, même par la Leitung.
-- =============================================================================
-- LE MAGASIN : src/modules/zwillingRegler/verhalten/vorhersageRepository.js — une clé app_state,
--  « state:zwilling-vorhersage », valeur { v: 1, wochen: [{ montag, stunden, schichten, am, wer }, …] }
--  (vorhersageZwilling.js : vorhersagenEintragen n'ajoute que des semaines pas encore figées — « la première
--  gagne » — ; vorhersagenLesen garde les 52 semaines les plus récentes). La porte du client : droit
--  sonder.vollzugriff (darfVorhersageFesthalten), refus tracé ; geste « Vorhersage festhalten » du panneau
--  Diagnose (DiagnoseView : master, ou ansicht.diagnose en lecture seule — App.jsx, route « diagnose »).
--
-- CONSTAT (avant ce fichier, mesuré par le banc cité en bas) : la clé ne figurait dans AUCUNE matrice.
--  · ÉCRITURE : sous schreiben_scharf (S1, 20261103180290), app_state_dispo_schreib_urteil répond « clé sans
--    ligne → false » : personne n'écrivait (Leitung comprise) — le geste échouait au serveur.
--  · LECTURE : ouverte à tous les profils Dispo par la branche générale d'app_state_lesbar.
--  · RÉÉCRITURE : rien au serveur n'empêchait de réécrire une semaine figée (seul le client s'en gardait).
--
-- LE GESTE — le motif de 20261116100000 (Projektierung) mot pour mot, plus une garde de contenu :
--  ① app_state_schreibmatrix_ergaenzung : 'state:zwilling-vorhersage' → 'sonder.vollzugriff'
--     (app_state_dispo_schreib_urteil ; une clé exacte, aucune ligne de schreibmatrix : le magasin n'a pas de
--     torWache, la matrice dérivée du code ne la connaît pas). Qui écrit doit lire : le juge l'exige aussi.
--  ② app_state_lesematrix (ARMÉE) : 'state:zwilling-vorhersage' → 'ansicht.diagnose|sonder.vollzugriff'
--     (app_state_lese_urteil). ansicht.diagnose = la garde serveur de la Diagnose (20261028030000 :
--     hat_recht('ansicht.diagnose')) ; sonder.vollzugriff = la Leitung, qui relit la clé avant d'y écrire.
--     Une ligne armée répond avant le reste (AUS-06 : AUS = EIN).
--  ③ trg_19v_app_state_zwilling_vorhersage (BEFORE UPDATE OR DELETE, clé et demo:clé) :
--     app_state_zwilling_vorhersage_garde() refuse (42501) toute écriture d'une session cliente qui
--       – retire une semaine figée (sauf la fenêtre des 52 semaines du client : une semaine plus ancienne que
--         toutes celles qui restent peut sortir quand la liste en garde 52 ou plus),
--       – change un seul champ d'une semaine figée (montag, stunden, schichten, am, wer — l'entrée entière),
--       – ajoute une seconde entrée pour un montag déjà figé,
--       – efface la ligne (DELETE) tant qu'elle porte une semaine figée.
--     AJOUTER une semaine neuve passe. Une ancienne valeur illisible : rien à protéger (règle de la
--     Listen-Wache, 20261030290000). Hors session cliente (service_role, claims vides : semis, sauvegarde
--     serveur) : muette, comme les autres gardes de app_state.
--     La Probe de la porte directe reçoit le même BEFORE (règle de 20261103171100).
--  LE MITARBEITER : aucune ligne de liste blanche, aucune part, aucune règle d'écriture : il ne lit ni n'écrit.
--  LE MONDE DE DÉMONSTRATION : app_state_grundschluessel retire « demo: » ; les mêmes lignes jugent
--  demo:state:zwilling-vorhersage, et la garde ③ le nomme.
--
-- AUCUNE table, aucun droit nouveau au catalogue, aucune ligne de role_permissions, aucune donnée d'app_state,
-- aucun DELETE ; aucun interrupteur (le panneau reste sous zwilling:modul_verhalten_1213). Pas de table neuve :
-- aucune ligne de tabellen_klassen.
-- IDEMPOTENT : « on conflict », create or replace, drop trigger if exists ; une base sans les matrices : NOTICE.
-- ORDRE : après 20261016091000 (lesematrix), 20261103180000 (Ergänzung), 20261103171100 (Probe).
-- INVERSE : supabase/rollback/20261213710000_zwilling_vorhersage_schliessen_inverse.sql (n'efface rien).
-- BANC : src/modules/zwillingRegler/__tests__/vorhersage-schliessen-1213.test.js.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_schreibmatrix_ergaenzung') is null then
    raise notice '20261213710000 : app_state_schreibmatrix_ergaenzung absente (monde sans S1) — rien';
  else
    insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values
      ('state:zwilling-vorhersage', 'sonder.vollzugriff',
       'Z1 F5b 13.12.2026 (20261213710000) : les Vorhersagen figées de la Diagnose (vorhersageRepository). Écrites par la Leitung seule (sonder.vollzugriff, la porte du client) ; une semaine figée ne se réécrit jamais (trg_19v).')
    on conflict (muster) do update set recht = excluded.recht, notiz = excluded.notiz;
  end if;
end
$do$;

-- ② ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_lesematrix') is null then
    raise notice '20261213710000 : app_state_lesematrix absente (monde sans la matrice de lecture) — rien';
  else
    insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
      ('state:zwilling-vorhersage', 'ansicht.diagnose|sonder.vollzugriff', true,
       'Z1 F5b 13.12.2026 (20261213710000) : lue par qui voit la Diagnose (ansicht.diagnose) et par la Leitung qui y écrit (sonder.vollzugriff) ; personne d''autre.')
    on conflict (grundschluessel) do update
      set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
  end if;
end
$do$;

-- ③ ---------------------------------------------------------------------------
create or replace function public.app_state_zwilling_vorhersage_wochen(p_wert jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  -- les semaines d'une valeur du magasin : { wochen: […] } ou une liste nue (vorhersagenLesen accepte les deux) ;
  -- seules les entrées objet qui portent un montag texte comptent.
  select coalesce(jsonb_agg(e.value), '[]'::jsonb)
    from jsonb_array_elements(case when jsonb_typeof(p_wert) = 'object' and jsonb_typeof(p_wert -> 'wochen') = 'array' then p_wert -> 'wochen'
                                   when jsonb_typeof(p_wert) = 'array' then p_wert
                                   else '[]'::jsonb end) e(value)
   where jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value -> 'montag') = 'string';
$$;
revoke all on function public.app_state_zwilling_vorhersage_wochen(jsonb) from public, anon, authenticated;

create or replace function public.app_state_zwilling_vorhersage_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
  v_alt    jsonb;
  v_neu    jsonb;
  v_min    text;
  v_zahl   int;
  v_bad    text;
begin
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  begin
    if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') not in ('authenticated', 'anon') then
      return case when tg_op = 'DELETE' then old else new end;   -- hors session cliente : muette
    end if;
  exception when others then return case when tg_op = 'DELETE' then old else new end;   -- claims illisibles : les autres gardes en jugent
  end;
  begin
    v_alt := public.app_state_zwilling_vorhersage_wochen(old.value::jsonb);
  exception when others then return case when tg_op = 'DELETE' then old else new end;   -- ancienne valeur illisible : rien à protéger
  end;
  if jsonb_array_length(v_alt) = 0 then return case when tg_op = 'DELETE' then old else new end; end if;
  if tg_op = 'DELETE' then
    raise exception 'Eine festgehaltene Vorhersage wird nie gelöscht.' using errcode = '42501';
  end if;
  begin
    v_neu := public.app_state_zwilling_vorhersage_wochen(new.value::jsonb);
  exception when others then
    raise exception 'Eine festgehaltene Vorhersage wird nie überschrieben.' using errcode = '42501';
  end;
  select count(*)::int, min(n.value ->> 'montag') into v_zahl, v_min from jsonb_array_elements(v_neu) n(value);
  -- une semaine figée garde son entrée, à l'identique — sauf la sortie de la fenêtre des 52 semaines du client
  select a.value ->> 'montag' into v_bad
    from jsonb_array_elements(v_alt) a(value)
   where not exists (select 1 from jsonb_array_elements(v_neu) n(value) where n.value = a.value)
     and not (v_zahl >= 52 and (a.value ->> 'montag') < v_min
              and not exists (select 1 from jsonb_array_elements(v_neu) n(value) where n.value ->> 'montag' = a.value ->> 'montag'))
   limit 1;
  if v_bad is null then
    -- aucune seconde entrée pour un montag déjà figé
    select n.value ->> 'montag' into v_bad
      from jsonb_array_elements(v_neu) n(value)
     where exists (select 1 from jsonb_array_elements(v_alt) a(value) where a.value ->> 'montag' = n.value ->> 'montag')
       and not exists (select 1 from jsonb_array_elements(v_alt) a(value) where a.value = n.value)
     limit 1;
  end if;
  if v_bad is not null then
    raise exception 'Die Vorhersage der Woche ab % ist festgehalten — sie wird nie überschrieben.', v_bad using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.app_state_zwilling_vorhersage_garde() from public, anon, authenticated;
comment on function public.app_state_zwilling_vorhersage_garde() is
  'Z1 F5b 13.12.2026 (20261213710000) : sur state:zwilling-vorhersage / demo:, une session cliente n''efface ni ne change une semaine figée (42501) ; ajouter passe ; la fenêtre des 52 semaines du client peut faire sortir la plus ancienne. Hors session cliente : muette.';

drop trigger if exists trg_19v_app_state_zwilling_vorhersage on public.app_state;
create trigger trg_19v_app_state_zwilling_vorhersage
  before update or delete on public.app_state
  for each row
  when (old.key in ('state:zwilling-vorhersage', 'demo:state:zwilling-vorhersage'))
  execute function public.app_state_zwilling_vorhersage_garde();

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then   -- monde sans 20261103171100 : pas de Probe
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : là où les matrices existent, les deux lignes y sont, la lecture armée.
-- ---------------------------------------------------------------------------
do $do$
declare
  n int;
begin
  if to_regclass('public.app_state_schreibmatrix_ergaenzung') is not null then
    select count(*) into n from public.app_state_schreibmatrix_ergaenzung
     where muster = 'state:zwilling-vorhersage' and recht = 'sonder.vollzugriff';
    if n <> 1 then raise exception '20261213710000 : la ligne d''écriture de state:zwilling-vorhersage manque (% ligne(s))', n; end if;
  end if;
  if to_regclass('public.app_state_lesematrix') is not null then
    select count(*) into n from public.app_state_lesematrix
     where grundschluessel = 'state:zwilling-vorhersage' and scharf and permission = 'ansicht.diagnose|sonder.vollzugriff';
    if n <> 1 then raise exception '20261213710000 : la ligne de lecture de state:zwilling-vorhersage devait être armée (% ligne(s))', n; end if;
  end if;
end
$do$;
