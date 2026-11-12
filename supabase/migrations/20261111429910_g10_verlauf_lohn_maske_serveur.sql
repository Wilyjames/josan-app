-- =============================================================================
-- 20261111429910 · G10 (GESAMT-K4, AUDIT-1111 lohn.md n° 72) — LE MASQUE DU
-- FIXGEHALT DANS LE VERLAUF, CÔTÉ SERVEUR, PAR TOUS LES CHEMINS DE LECTURE.
-- =============================================================================
-- CONSTAT (banc src/__tests__/m2-zero-g10/g10-verlauf-maske-serveur-pglite.test.js,
-- toutes les migrations, droits de PRODUCTION, 15 profils + MA + anon) :
-- le client (src/modules/verlauf/lohnMaske.js, liste blanche) tait TOUJOURS,
-- à qui ne lit pas le Lohn par personne, le Fixgehalt d'une ligne
-- buero_kondition(_entfernt) ET de sa Richtigstellung (korrigiertGehalt).
-- Le serveur, interrupteur n° 26 (verlauf:lohnsatz_maske) AUS comme en prod :
--  ① verlauf_seite / verlauf_gezielt / verlauf_zu_refs / verlauf_richtigstellungen :
--     la ligne buero_kondition est masquée, mais SA CORRECTION rend le montant
--     en clair (vorher, nachher, details.richtig) — Teamleiter, Einsatzleiter, QM ;
--  ② la lecture directe d'event_log (REST, policy event_log_select) rend la
--     ligne buero_kondition brute — Teamleiter, QM ;
--  ③ le journal KV (app_state state:eventlog*, « ancien format, lu encore »)
--     rend les entrées brutes — Teamleiter, QM.
--
-- INTERRUPTEUR NEUF : app_config.read_from["verlauf.lohn_maske_serveur"] = 'ein'.
-- Absent / toute autre valeur (AUS, défaut) : tout est MOT POUR MOT comme
-- aujourd'hui (chaque greffe n'ajoute qu'une branche gardée par l'interrupteur).
-- EIN, pour qui n'a pas lohn.betraege_lesen (le critère des RPC du journal) :
--  ① la Richtigstellung d'une ligne de Fixgehalt se tait comme au client
--     (korrekturOhneBetrag) : vorher → verlauf_ohne_fixgehalt (= ohneBetrag),
--     nachher → « — », details.richtig → « — » ;
--  ② la lecture directe ne rend plus ces lignes (comme H5 de n° 26) ;
--  ③ une tranche KV du journal qui porte une telle ligne n'est plus lisible
--     (ses entrées sont lues, masquées, par verlauf_seite).
-- Les taux horaires restent l'affaire de n° 26 (verlauf:lohnsatz_maske) : avec
-- cet interrupteur-là posé, ③ couvre aussi leurs lignes au KV.
--
-- GREFFES (pg_get_functiondef + replace du motif EXACT, 1 occurrence sinon
-- exception, saut si la marque /* 20261111429910 */ est déjà là, notice et
-- sortie si la fonction n'existe pas) : verlauf_wert_maske,
-- verlauf_details_maske (20261111304000), verlauf_direkt_verdeckt
-- (20261111304200), app_state_lesbar (dernière définition de la chaîne).
-- Aucune donnée touchée, aucun droit de table ni role_permissions changé. Idempotente.
-- ROLLBACK : retirer la clé (AUS). En dernier recours : réappliquer les corps
-- sans les branches marquées /* 20261111429910 */.
-- Fiche : docs/schalter/verlauf-lohn-maske-serveur.md
-- =============================================================================

-- 0 · l'interrupteur et les deux juges ---------------------------------------------------
create or replace function public.verlauf_lohn_maske_serveur_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf.lohn_maske_serveur' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.verlauf_lohn_maske_serveur_an() from public, anon;
grant execute on function public.verlauf_lohn_maske_serveur_an() to authenticated, service_role;

-- La Richtigstellung d'une ligne de Fixgehalt — MOT POUR MOT lohnMaske.js#korrigiertGehalt :
-- aktion = eintrag_richtiggestellt, details objet, details.vorher.aktion (si vorher est un objet)
-- OU details.korrigierteAktion dans GEHALT_AKTIONEN.
create or replace function public.verlauf_fix_korrektur(p_aktion text, p_payload jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_aktion, '') = 'eintrag_richtiggestellt'
     and jsonb_typeof(p_payload -> 'details') = 'object'
     and (coalesce(case when jsonb_typeof(p_payload #> '{details,vorher}') = 'object'
                        then p_payload #>> '{details,vorher,aktion}' end, '') in ('buero_kondition', 'buero_kondition_entfernt')
          or coalesce(p_payload #>> '{details,korrigierteAktion}', '') in ('buero_kondition', 'buero_kondition_entfernt'))
$$;
revoke all on function public.verlauf_fix_korrektur(text, jsonb) from public, anon;
grant execute on function public.verlauf_fix_korrektur(text, jsonb) to authenticated, service_role;

-- Une ligne de Fixgehalt (GEHALT_AKTIONEN) ou sa Richtigstellung.
create or replace function public.verlauf_fix_zeile(p_aktion text, p_payload jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_aktion, '') in ('buero_kondition', 'buero_kondition_entfernt')
      or public.verlauf_fix_korrektur(p_aktion, p_payload)
$$;
revoke all on function public.verlauf_fix_zeile(text, jsonb) from public, anon;
grant execute on function public.verlauf_fix_zeile(text, jsonb) to authenticated, service_role;

-- ③ Une tranche KV du journal (state:eventlog, _tag_*, _archiv_tag_*) que CE lecteur ne lit plus :
-- interrupteur EIN, pas lohn.betraege_lesen, et la tranche porte une ligne de Fixgehalt (ou sa
-- correction) — ou, n° 26 posé, une ligne de taux par personne. Valeur illisible : cachée si elle
-- nomme une de ces actions (prudence), sinon lisible comme aujourd'hui.
create or replace function public.verlauf_kv_lohn_verdeckt(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_wert text;
  v_satz boolean;
  v_text text := '(buero_kondition)';
begin
  if p_key is null or not starts_with(p_key, 'state:eventlog') then return false; end if;
  if not public.verlauf_lohn_maske_serveur_an() then return false; end if;
  if public.app_state_lese_recht('lohn.betraege_lesen') then return false; end if;
  select s.value into v_wert from public.app_state s where s.key = p_key;
  if v_wert is null then return false; end if;
  v_satz := to_regprocedure('public.verlauf_lohnsatz_maske_an()') is not null and public.verlauf_lohnsatz_maske_an();
  if v_satz then
    v_text := '(buero_kondition|grundlohn|stundensatz|funktions.zusatz|stundenlohn|lohn_kondition)';
  end if;
  if v_wert !~ v_text then return false; end if;
  begin
    return exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_wert::jsonb) = 'array' then v_wert::jsonb else '[]'::jsonb end) e(x)
                    where jsonb_typeof(e.x) = 'object'
                      and (public.verlauf_fix_zeile(e.x ->> 'aktion', e.x)
                           or (v_satz and public.verlauf_lohnsatz_zeile(e.x ->> 'aktion', e.x))));
  exception when others then
    return true;
  end;
end $fn$;
revoke all on function public.verlauf_kv_lohn_verdeckt(text) from public, anon;
grant execute on function public.verlauf_kv_lohn_verdeckt(text) to authenticated, service_role;

-- 1 · les greffes ------------------------------------------------------------------------
do $do$
declare
  v_def text;
  v_neu text;
  g     record;
begin
  for g in select * from (values
    -- ① verlauf_wert_maske : la correction d'une ligne de Fixgehalt, avant le test « ligne n° 26 ».
    (''::text, 'public.verlauf_wert_maske(text, text, jsonb, boolean, text)'::text,
     $m$    when not public.verlauf_lohnsatz_zeile(p_aktion, p_payload) then p_wert$m$,
     $n$    when /* 20261111429910 */ public.verlauf_lohn_maske_serveur_an() and public.verlauf_fix_korrektur(p_aktion, p_payload)
      then case when p_seite = 'vorher' then public.verlauf_ohne_fixgehalt(p_wert) else '—' end
    when not public.verlauf_lohnsatz_zeile(p_aktion, p_payload) then p_wert$n$),
    -- ① verlauf_details_maske : details.richtig de la correction (et, n° 26 posé, les clés de taux comme lui).
    ('', 'public.verlauf_details_maske(text, jsonb, boolean)',
     $m$    when jsonb_typeof(p_payload -> 'details') = 'object'
         and public.verlauf_lohnsatz_zeile(p_aktion, p_payload)$m$,
     $n$    when /* 20261111429910 */ public.verlauf_lohn_maske_serveur_an()
         and jsonb_typeof(p_payload -> 'details') = 'object'
         and public.verlauf_fix_korrektur(p_aktion, p_payload)
      then public.verlauf_ohne_betraege(
             (select coalesce(jsonb_object_agg(k, case when (k = 'richtig' or (k in ('wert', 'std', 'feste', 'zusaetze') and public.verlauf_lohnsatz_maske_an()))
                                                           and jsonb_typeof(v) <> 'null'
                                                       then to_jsonb('—'::text) else v end), '{}'::jsonb)
                from jsonb_each(p_payload -> 'details') e(k, v)))
    when jsonb_typeof(p_payload -> 'details') = 'object'
         and public.verlauf_lohnsatz_zeile(p_aktion, p_payload)$n$),
    -- ② verlauf_direkt_verdeckt : la ligne de Fixgehalt et sa correction ne se lisent plus en direct.
    ('', 'public.verlauf_direkt_verdeckt(text, jsonb)',
     $m$  select public.verlauf_lohnsatz_zeile(p_aktion, p_payload)
     and public.verlauf_lohnsatz_maske_an()$m$,
     $n$  select ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload)
     and public.verlauf_lohnsatz_maske_an())
      or (/* 20261111429910 */ public.verlauf_lohn_maske_serveur_an() and public.verlauf_fix_zeile(p_aktion, p_payload)))$n$),
    -- ③ app_state_lesbar : la tranche KV du journal, avant le jugement général.
    ('', 'public.app_state_lesbar(text)',
     $m$              else coalesce(public.app_state_ma_lese_urteil(p_key),$m$,
     $n$              when /* 20261111429910 */ starts_with(p_key, 'state:eventlog') and public.verlauf_kv_lohn_verdeckt(p_key) then false
              else coalesce(public.app_state_ma_lese_urteil(p_key),$n$)
  ) t(alt, sig, motiv, neu) loop
    if to_regprocedure(g.sig) is null then
      raise notice 'G10 20261111429910 : % introuvable — greffe sautée', g.sig;
      continue;
    end if;
    v_def := pg_get_functiondef(g.sig::regprocedure);
    if position('/* 20261111429910 */' in v_def) > 0 then
      continue;
    end if;
    if (length(v_def) - length(replace(v_def, g.motiv, ''))) / length(g.motiv) <> 1 then
      raise exception 'G10 20261111429910 : % — motif introuvable ou multiple', g.sig using errcode = 'P0001';
    end if;
    v_neu := replace(v_def, g.motiv, g.neu);
    execute v_neu;
  end loop;
end
$do$;
