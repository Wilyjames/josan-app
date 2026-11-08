-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — LE MITARBEITER NE JUGE PAS SA PROPRE
-- ABWESENHEIT : UNE GARDE DE CONTENU SERVEUR SUR state:antraege.
-- 08.11.2026, décision de B (EI-10 « répondre à une Rückfrage » et EI-03
-- « AU nachreichen » de C2 / A, absorbées dans ce seul numéro ; 250610 libéré).
-- =============================================================================
-- BEFUND (mesuré au banc, monde complet, base 01538b559b) : la schreibregel MA
-- de state:antraege est { form: liste, eigen: name:name } SANS eigen_regel.
-- Par app_state_eigen_schreiben (le chemin du client), le Mitarbeiter réécrit
-- SES lignes sans que rien ne soit jugé :
--   · son Urlaub en « rueckfrage » → « genehmigt » : PASSAIT (auto-accord, hors
--     Urlaubkonto et Freigabe) ;
--   · son Krank « genehmigt » bis 04.11 → 30.11 : PASSAIT (prolongation).
-- Les lignes d'autrui : déjà refusées (trg_15_app_state_ma_eigene) ; inchangé.
--
-- CE QUE CETTE MIGRATION POSE (aucun droit neuf, même chemin d'écriture) :
--  ① public.app_state_antraege_ma_garde() : pour une session Mitarbeiter
--    (schalter scharf, comme trg_15w de state:ln), chaque ligne de
--    state:antraege qui CHANGE est jugée contre son état d'avant :
--    · une ligne NEUVE (id inconnu, ou sans id) : status « eingereicht » ou
--      « beantragt » (App.jsx#AntragModal, abwesenheit/ausDurchfuehrung.js) — ou
--      sans statut (rien de décidé : aucun lecteur ne lit un statut absent comme
--      accordé ; w4/rls-schreiben-eigene-eintraege dépose ainsi), et
--      AUCUN champ de décision (entschieden*, genehmigt*, abgelehnt*,
--      bearbeitet*, storniert*, zurueckgezogen*, gebucht*, freigegeben*,
--      zurueckGrund, rueckfrageAntwort*, auNachgereicht) ;
--    · une ligne EXISTANTE ne change que par l'un de TROIS gestes, et par rien
--      d'autre (les autres champs restent égaux) :
--       (a) AU nachreichen (abwesenheit/logic.js#mitAuNachgereicht) : la ligne
--           d'avant est un Krank SANS AU (ni fileId ni auVorhanden) ; ne
--           changent que fileId (non vide, une pièce que CE compte a déposée :
--           app_state_ma_dateiautor ; absente ou d'un autre → refusée),
--           fname, auNachgereicht, auVorhanden (= true) ;
--       (b) réponse à une Rückfrage (EI-10) : la ligne d'avant est en
--           « rueckfrage » ; status → « eingereicht », rueckfrageAntwort
--           (texte 1–1000), rueckfrageAntwortAm (facultatif) ;
--       (c) le selbstrueckzug existant (abwesenheit/repository.js#zurueckziehen,
--           derrière son schalter) : la ligne d'avant n'est pas tranchée
--           (abwesenheitUnentschieden) ; status → « storniert », zurueckGrund
--           (non vide), zurueckgezogenVon, zurueckgezogenAm ;
--    · une ligne ne PART pas (une absence déposée ne s'efface jamais :
--      la décision la clôt, sur la même clé).
--    Hors session Mitarbeiter (Dispo, service, semis, RPC serveur) : rien.
--  ①bis state:sonstige_antraege (liste de contrôle C.aud-droits, « même trou ») :
--    la schreibregel juge QUI pose QUEL statut (le demandeur : entfallen ; le
--    collègue d'un Tausch : beantragt/abgelehnt), pas D'OÙ il part. Mesuré :
--    « abgelehnt → entfallen » par le demandeur et « abgelehnt → beantragt »
--    par le collègue (un Tausch refusé par la Dispo ranimé) PASSAIENT. Une ligne
--    existante ne change de statut que depuis un état ouvert : kollege,
--    beantragt, pruefung, rueckfrage → entfallen (tauschZurueckziehen) ; kollege
--    → beantragt/abgelehnt (tauschKollegeAntwort). Le reste de la ligne : la
--    schreibregel, inchangée.
--  ② trg_15v_app_state_antraege_ma : BEFORE INSERT OR UPDATE, seulement pour
--    state:antraege, state:sonstige_antraege et leurs demo: (clause WHEN). Après
--    trg_15_app_state_ma_eigene (la clé, les lignes d'autrui), avant trg_16.
--
-- CE QU'ELLE NE FAIT PAS : ni la schreibregel, ni la projection, ni les
--   gestes Dispo (entscheiden, stornieren, Zeiterfassung) ; aucune donnée
--   réécrite, aucun DELETE. Le client qui pose la réponse (C2, jeton App.jsx
--   L21556) vient à part.
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE
--   (fonction de trigger : revoke public, anon, authenticated, service_role).
--
-- Banc : src/__tests__/ma-heute-srv/antraege-ma-garde-pglite.test.js (contre-
--   preuve ANTR_MUTANT=1 : sans la garde, l'auto-accord et la prolongation
--   passent).
--
--  ③ la sonde dokumente_wache_probe réalignée (dokumente_probe_wachen_angleichen,
--    comme 20261108209950) : l'ordre de pose ne change pas le catalogue.
--
-- ROLLBACK (rejouable) :
--   drop trigger if exists trg_15v_app_state_antraege_ma on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();
--   drop function if exists public.app_state_antraege_ma_garde();
-- =============================================================================

create or replace function public.app_state_antraege_ma_garde()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  c_offen  constant text[] := array['eingereicht', 'in_pruefung', 'beantragt', 'pruefung', 'rueckfrage', 'kollege'];
  c_au     constant text[] := array['fileId', 'fname', 'auNachgereicht', 'auVorhanden'];
  c_antw   constant text[] := array['status', 'rueckfrageAntwort', 'rueckfrageAntwortAm'];
  c_zurueck constant text[] := array['status', 'zurueckGrund', 'zurueckgezogenVon', 'zurueckgezogenAm'];
  c_sonst_offen constant text[] := array['kollege', 'beantragt', 'pruefung', 'rueckfrage'];
  -- champs de DÉCISION (posés par la Disposition, abwesenheitTor.entscheiden / wirkung.js) : jamais sur une ligne neuve
  c_entscheid constant text := '^(entschieden|genehmigt|abgelehnt|bearbeitet|storniert|zurueckgezogen|gebucht|kontoGebucht|freigegeben|zurueckGrund$|rueckfrageAntwort|auNachgereicht$)';
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_pf     text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_id     text;
  v_a      jsonb;
  v_b      jsonb;
  v_diff   text[];
  v_txt    text;
  v_gk     text;
  v_st_a   text;
  v_st_b   text;
begin
  v_gk := public.app_state_grundschluessel(new.key);
  if v_gk not in ('state:antraege', 'state:sonstige_antraege') then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  if not coalesce((select s.scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                         else (select s.value from public.app_state s where s.key = new.key) end);
  v_neu := public.app_state_ma_json(new.value);

  -- state:sonstige_antraege : la schreibregel juge QUI écrit QUOI (le demandeur :
  -- entfallen ; le collègue visé : beantragt/abgelehnt) ; elle ne regardait pas
  -- D'OÙ part le statut. Une ligne déjà tranchée (genehmigt, abgelehnt, umgesetzt,
  -- abgezogen, entfallen) ne change plus de statut par le Mitarbeiter.
  if v_gk = 'state:sonstige_antraege' then
    if jsonb_typeof(v_neu -> 'antraege') is distinct from 'array' then return new; end if;
    for v_id, v_st_a, v_st_b in
      select b.e ->> 'id', coalesce(a.e ->> 'status', ''), coalesce(b.e ->> 'status', '')
        from jsonb_array_elements(v_neu -> 'antraege') b(e)
        join lateral (select x.e from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'antraege') = 'array'
                                                                then v_alt -> 'antraege' else '[]'::jsonb end) x(e)
                       where jsonb_typeof(x.e) = 'object' and x.e ->> 'id' = b.e ->> 'id' limit 1) a on true
       where jsonb_typeof(b.e) = 'object' and coalesce(b.e ->> 'id', '') <> ''
         and (a.e -> 'status') is distinct from (b.e -> 'status')
    loop
      if (v_st_a = any (c_sonst_offen) and v_st_b = 'entfallen')                       -- zurückziehen (tauschZurueckziehen, entfallen)
         or (v_st_a = 'kollege' and v_st_b in ('beantragt', 'abgelehnt')) then         -- le collègue répond (tauschKollegeAntwort)
        continue;
      end if;
      raise exception 'Keine Berechtigung — ein bereits entschiedener Antrag ändert seinen Status nicht durch das Mitarbeiterkonto (%: % → %)',
        v_id, v_st_a, v_st_b using errcode = '42501';
    end loop;
    return new;
  end if;

  if jsonb_typeof(v_neu) is distinct from 'array' then return new; end if;   -- trg_15 juge la forme
  if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;

  -- une ligne SANS id qui n'existait pas telle quelle : jugée comme une ligne neuve
  if exists (select 1 from jsonb_array_elements(v_neu) b(e)
              where not (jsonb_typeof(b.e) = 'object' and coalesce(b.e ->> 'id', '') <> '')
                and not exists (select 1 from jsonb_array_elements(v_alt) a(e) where a.e = b.e)
                and (jsonb_typeof(b.e) <> 'object' or coalesce(b.e ->> 'status', '') not in ('', 'eingereicht', 'beantragt'))) then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht einen Antrag ein (eingereicht), es entscheidet ihn nicht (ohne Kennung)'
      using errcode = '42501';
  end if;

  for v_id, v_a, v_b in
    with a as (select distinct on (e ->> 'id') e ->> 'id' k, e
                 from jsonb_array_elements(v_alt) e
                where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''),
         b as (select distinct on (e ->> 'id') e ->> 'id' k, e
                 from jsonb_array_elements(v_neu) e
                where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '')
    select coalesce(a.k, b.k), a.e, b.e from a full join b on a.k = b.k
     where a.e is distinct from b.e
  loop
    -- une ligne NEUVE : déposée, pas tranchée
    if v_a is null then
      if coalesce(v_b ->> 'status', '') not in ('', 'eingereicht', 'beantragt') then
        raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht einen Antrag ein (eingereicht), es entscheidet ihn nicht (%)', v_id
          using errcode = '42501';
      end if;
      if exists (select 1 from jsonb_object_keys(v_b) k where k ~ c_entscheid) then
        raise exception 'Keine Berechtigung — ein neuer Antrag trägt keine Entscheidung (%: %)', v_id,
          (select string_agg(k, ', ' order by k) from jsonb_object_keys(v_b) k where k ~ c_entscheid)
          using errcode = '42501';
      end if;
      continue;
    end if;
    -- une ligne qui PART
    if v_b is null then
      raise exception 'Keine Berechtigung — ein eingereichter Antrag wird nicht entfernt (%)', v_id
        using errcode = '42501';
    end if;
    -- une ligne CHANGÉE : les clés qui diffèrent
    select coalesce(array_agg(k order by k), '{}') into v_diff
      from (select jsonb_object_keys(v_a) k union select jsonb_object_keys(v_b)) x
     where (v_a -> k) is distinct from (v_b -> k);

    -- (a) AU nachreichen : un Krank sans AU reçoit sa pièce, rien d'autre
    if v_diff <@ c_au
       and coalesce(v_a ->> 'typ', '') = 'krank'
       and coalesce(btrim(v_a ->> 'fileId'), '') = ''
       and (v_a -> 'auVorhanden') is distinct from 'true'::jsonb
       and jsonb_typeof(v_b -> 'fileId') = 'string' and btrim(v_b ->> 'fileId') <> ''
       and (v_b -> 'auVorhanden') = 'true'::jsonb
       -- la pièce est SA pièce : déposée par ce compte (app_state_ma_dateiautor, posé à l'envoi par
       -- trg_16_d4_datei_autor). Une pièce absente (illisible) ou d'un autre : refusée (C.aud-droits, 4bnh).
       and exists (select 1 from public.app_state_ma_dateiautor d
                    where d.key = v_pf || 'file:' || btrim(v_b ->> 'fileId') and d.profil = auth.uid()) then
      continue;
    end if;

    -- (b) réponse à une Rückfrage : retour en « eingereicht » avec sa réponse
    if v_diff <@ c_antw
       and coalesce(v_a ->> 'status', '') = 'rueckfrage'
       and coalesce(v_b ->> 'status', '') = 'eingereicht' then
      v_txt := case when jsonb_typeof(v_b -> 'rueckfrageAntwort') = 'string' then btrim(v_b ->> 'rueckfrageAntwort') end;
      if v_txt is null or length(v_txt) < 1 or length(v_txt) > 1000 then
        raise exception 'Keine Berechtigung — die Antwort auf die Rückfrage braucht einen Text (1–1000 Zeichen) (%)', v_id
          using errcode = '42501';
      end if;
      if v_b ? 'rueckfrageAntwortAm' and jsonb_typeof(v_b -> 'rueckfrageAntwortAm') not in ('string', 'null') then
        raise exception 'Keine Berechtigung — rueckfrageAntwortAm ist ein Zeitpunkt (%)', v_id using errcode = '42501';
      end if;
      continue;
    end if;

    -- (c) selbstrueckzug : une demande non tranchée, reprise avec son motif
    if v_diff <@ c_zurueck
       and coalesce(v_a ->> 'status', '') = any (c_offen)
       and coalesce(v_b ->> 'status', '') = 'storniert'
       and jsonb_typeof(v_b -> 'zurueckGrund') = 'string' and btrim(v_b ->> 'zurueckGrund') <> '' then
      continue;
    end if;

    raise exception 'Keine Berechtigung — ein eingereichter Antrag ändert sich für das Mitarbeiterkonto nur durch AU nachreichen, Antwort auf eine Rückfrage oder Zurückziehen (%: %)',
      v_id, array_to_string(v_diff, ', ')
      using errcode = '42501';
  end loop;
  return new;
end $function$;
revoke all on function public.app_state_antraege_ma_garde() from public, anon, authenticated, service_role;
comment on function public.app_state_antraege_ma_garde() is
  'B.k5 · 250600 : le Mitarbeiter ne juge pas sa propre Abwesenheit — ligne neuve eingereicht/beantragt ; ligne existante seulement par AU nachreichen, réponse à une Rückfrage, selbstrueckzug ; jamais retirée.';

-- Après trg_15_app_state_ma_eigene (la clé, les lignes d'autrui), avant trg_16 (la part du domaine).
drop trigger if exists trg_15v_app_state_antraege_ma on public.app_state;
create trigger trg_15v_app_state_antraege_ma
  before insert or update on public.app_state
  for each row when (new.key in ('state:antraege', 'demo:state:antraege', 'state:sonstige_antraege', 'demo:state:sonstige_antraege'))
  execute function public.app_state_antraege_ma_garde();

-- La sonde (dokumente_wache_probe, 20261103171100) recopie les déclencheurs BEFORE UPDATE de
-- app_state : on la réaligne ici, comme 20261107192700 et 20261108209950, pour que l'ordre de pose
-- ne change rien (w4-reihenfolge-31-32). Gardé, rejouable ; aucune garde touchée.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
