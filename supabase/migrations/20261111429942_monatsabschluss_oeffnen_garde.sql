-- =============================================================================
-- M2 · zéro-abschluss-öffnen · 12.11.2026 — FAUTE b-1 (MAJEURE) : LE MOIS CLOS
-- NE SE ROUVRE PLUS SANS MOTIF NI TRACE PAR LA CLÉ state:monatsabschluss —
-- DERRIÈRE L'INTERRUPTEUR read_from["lohn.monatsabschluss_garde"] = "ein",
-- AUS PAR DÉFAUT.
-- =============================================================================
-- CONSTAT (banc src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-oeffnen-
-- pglite.test.js) : par la porte REST, Lohn, GF et Admin (app_state_schreibbar)
-- rouvrent un mois clos sans wiedergeoeffnetGrund en effaçant le `verlauf` de
-- l'entrée, réécrivent geschlossenVon d'un mois clos sans le rouvrir ; event_log
-- ne reçoit rien. Le client (abschluss/repository.js:300-361) exige motif et
-- trace ; le serveur, non.
--
-- RÈGLE (interrupteur EIN ; toute session porteuse de claims sauf service_role ;
-- migrations et maintenance sans claims : non jugées), pour state:monatsabschluss
-- et sa jumelle demo:state:monatsabschluss :
--  ① DELETE de la clé (ou changement de nom) : refusé ;
--  ② pour chaque mois de l'ancienne valeur :
--     · le `verlauf` ne fait que s'allonger : préfixe identique, élément par
--       élément (une entrée sans verlauf n'a rien à protéger) ; l'entrée d'un
--       mois qui porte un verlauf ne disparaît pas ;
--     · mois CLOS : l'entrée ne disparaît pas ; tant qu'il reste clos,
--       geschlossenVon et geschlossenAm sont figés ;
--     · mois CLOS → autre statut (réouverture) : wiedergeoeffnetGrund non vide
--       (blancs ôtés) ET le verlauf s'allonge d'au moins une ligne (l'app ajoute
--       { aktion: "geoeffnet", grund }) ;
--  ③ chaque passage clos ↔ ouvert (dans les deux sens, mois neuf clos compris)
--     laisse une ligne event_log par public.log_event : typ
--     monatsabschluss.geschlossen / monatsabschluss.geoeffnet, tabelle app_state,
--     payload { key, monat, vorher, nachher, von, grund } — aucun montant.
--  Un mois OUVERT reste librement modifiable (hors ajout seul du verlauf) ; un
--  mois neuf s'ajoute librement. Valeur nouvelle illisible ou non-objet = aucun
--  mois (donc refusée dès qu'un mois clos ou un verlauf existait).
--  Errcode 42501 (style des gardes app_state : lohndroits_lohnabzug_monat_garde).
--
-- MÉCANISME : AUCUN déclencheur neuf. Greffe par motif exact de la fonction
-- public.app_state_journal_nur_anhaengen() (G41, 20261109110100 — seule
-- définition) que tient déjà trg_05_journal_nur_anhaengen (BEFORE UPDATE OR
-- DELETE, chaque ligne de app_state, sans WHEN) et sa sonde
-- probe_trg_05_journal_nur_anhaengen : un appel à la fonction neuve
-- public.monatsabschluss_oeffnen_pruefen(...), avant le tri des journaux G41.
-- L'upsert du client (on conflict do update) passe par BEFORE UPDATE : jugé.
-- Un INSERT d'une clé absente n'a rien à protéger : non jugé.
-- Marque : /* 20261111429942 */ ; motif ≠ 1 occurrence → exception, rien changé ;
-- marque déjà là → saut ; fonction absente → notice et sortie.
--
-- INTERRUPTEUR : public.lohn_monatsabschluss_garde_an() lit
-- app_config.read_from ->> 'lohn.monatsabschluss_garde' = 'ein'. AUS (défaut) :
-- la fonction neuve rend la main avant toute lecture — comportement de prod
-- inchangé. Fiche : docs/schalter/lohn-monatsabschluss-garde.md.
-- DROITS : aucun GRANT ni policy changé. Fonctions neuves SECURITY DEFINER,
-- search_path figé ; le juge révoqué à public/anon/authenticated (appelé par la
-- fonction de déclencheur DEFINER) ; l'interrupteur exécutable par authenticated
-- et service_role (lecture d'un booléen, rien d'autrui).
-- SPERRE : create or replace function (aucun verrou de table). Aucune donnée.
-- REJOUABLE : create or replace ; greffe idempotente (marque).
-- ROLLBACK : la greffe inverse (retirer la ligne marquée /* 20261111429942 */ de
--  app_state_journal_nur_anhaengen par le même motif), puis
--  drop function public.monatsabschluss_oeffnen_pruefen(text, text, text, text, text),
--  public.lohn_monatsabschluss_garde_an(). Retour simple : interrupteur AUS.
-- =============================================================================

create or replace function public.lohn_monatsabschluss_garde_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn.monatsabschluss_garde' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_monatsabschluss_garde_an() from public, anon;
grant execute on function public.lohn_monatsabschluss_garde_an() to authenticated, service_role;
comment on function public.lohn_monatsabschluss_garde_an() is
  'M2 20261111429942 : interrupteur read_from["lohn.monatsabschluss_garde"] = "ein" de la garde de transition de state:monatsabschluss. AUS par défaut.';

create or replace function public.monatsabschluss_oeffnen_pruefen(
  p_op text, p_alt_key text, p_alt text, p_neu_key text, p_neu text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  v_m      text;
  a        jsonb;
  n        jsonb;
  v_av     jsonb;
  v_nv     jsonb;
  v_i      int;
  v_azu    boolean;
  v_nzu    boolean;
begin
  if not public.lohn_monatsabschluss_garde_an() then return; end if;
  if v_claims = '' then return; end if;
  begin
    if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return; end if;
  exception when others then null;   -- claims illisibles : jugées comme une session
  end;
  if p_op = 'DELETE' or p_neu_key is distinct from p_alt_key then
    raise exception '% : der Monatsabschluss wird nicht gelöscht', public.app_state_grundschluessel(p_alt_key)
      using errcode = '42501';
  end if;
  begin v_alt := p_alt::jsonb; exception when others then v_alt := null; end;
  if v_alt is null or jsonb_typeof(v_alt) <> 'object' then
    v_alt := '{}'::jsonb;   -- rien à protéger, mais les mois neufs clos se tracent
  end if;
  begin v_neu := p_neu::jsonb; exception when others then v_neu := null; end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'object' then v_neu := '{}'::jsonb; end if;

  -- ② les mois d'avant
  for v_m, a in select k, v from jsonb_each(v_alt) e(k, v) loop
    if jsonb_typeof(a) <> 'object' then continue; end if;
    n := v_neu -> v_m;
    if n is not null and jsonb_typeof(n) <> 'object' then n := null; end if;
    v_azu := coalesce(a ->> 'status', '') = 'geschlossen';
    v_av := case when jsonb_typeof(a -> 'verlauf') = 'array' then a -> 'verlauf' else '[]'::jsonb end;
    if n is null then
      if v_azu then
        raise exception 'Monat % ist abgeschlossen — der Eintrag wird nicht gelöscht', v_m using errcode = '42501';
      end if;
      if jsonb_array_length(v_av) > 0 then
        raise exception 'Monat % : der Verlauf wird nicht gelöscht', v_m using errcode = '42501';
      end if;
      continue;
    end if;
    v_nv := case when jsonb_typeof(n -> 'verlauf') = 'array' then n -> 'verlauf' else '[]'::jsonb end;
    if jsonb_array_length(v_av) > 0 then
      if jsonb_array_length(v_nv) < jsonb_array_length(v_av) then
        raise exception 'Monat % : der Verlauf wird nur ergänzt (% → % Einträge)', v_m,
          jsonb_array_length(v_av), jsonb_array_length(v_nv) using errcode = '42501';
      end if;
      for v_i in 0 .. jsonb_array_length(v_av) - 1 loop
        if (v_nv -> v_i) is distinct from (v_av -> v_i) then
          raise exception 'Monat % : Verlaufseintrag % wird nicht umgeschrieben', v_m, v_i using errcode = '42501';
        end if;
      end loop;
    end if;
    if not v_azu then continue; end if;
    v_nzu := coalesce(n ->> 'status', '') = 'geschlossen';
    if v_nzu then
      if (n -> 'geschlossenVon') is distinct from (a -> 'geschlossenVon')
         or (n -> 'geschlossenAm') is distinct from (a -> 'geschlossenAm') then
        raise exception 'Monat % ist abgeschlossen — geschlossenVon/geschlossenAm bleiben, solange er geschlossen ist', v_m
          using errcode = '42501';
      end if;
      continue;
    end if;
    -- réouverture
    if btrim(coalesce(n ->> 'wiedergeoeffnetGrund', '')) = '' then
      raise exception 'Monat % ist abgeschlossen — Wiedereröffnung nur mit Grund (wiedergeoeffnetGrund)', v_m
        using errcode = '42501';
    end if;
    if jsonb_array_length(v_nv) <= jsonb_array_length(v_av) then
      raise exception 'Monat % ist abgeschlossen — Wiedereröffnung nur mit Verlaufseintrag', v_m
        using errcode = '42501';
    end if;
  end loop;

  -- ③ la trace de chaque passage clos ↔ ouvert (rien d'autre, aucun montant)
  for v_m, n in select k, v from jsonb_each(v_neu) e(k, v) loop
    if jsonb_typeof(n) <> 'object' then continue; end if;
    a := v_alt -> v_m;
    v_azu := a is not null and jsonb_typeof(a) = 'object' and coalesce(a ->> 'status', '') = 'geschlossen';
    v_nzu := coalesce(n ->> 'status', '') = 'geschlossen';
    if v_azu = v_nzu then continue; end if;
    perform public.log_event(
      case when v_nzu then 'monatsabschluss.geschlossen' else 'monatsabschluss.geoeffnet' end,
      'app_state', null,
      jsonb_build_object(
        'key', p_neu_key, 'monat', v_m,
        'vorher', case when v_azu then 'geschlossen' else coalesce(a ->> 'status', 'offen') end,
        'nachher', coalesce(n ->> 'status', 'offen'),
        'von', case when v_nzu then n -> 'geschlossenVon' else n -> 'wiedergeoeffnetVon' end,
        'grund', case when v_nzu then n -> 'notiz' else to_jsonb(btrim(coalesce(n ->> 'wiedergeoeffnetGrund', ''))) end),
      null);
  end loop;
end;
$$;
revoke all on function public.monatsabschluss_oeffnen_pruefen(text, text, text, text, text) from public, anon, authenticated;
comment on function public.monatsabschluss_oeffnen_pruefen(text, text, text, text, text) is
  'M2 20261111429942 : garde de transition de state:monatsabschluss (et demo:) — réouverture avec motif et verlauf allongé, verlauf en ajout seul, fermeur figé, ni entrée close ni clé effacée ; trace event_log sans montant. Appelée par app_state_journal_nur_anhaengen (trg_05). Derrière lohn_monatsabschluss_garde_an().';

-- la greffe ------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_journal_nur_anhaengen()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$  if v_g not in ('state:admin_reset_audit', 'state:kaskade_journal') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
$a$;
  v_neu text := $n$  /* 20261111429942 */ if v_g = 'state:monatsabschluss' then if tg_op = 'DELETE' then perform public.monatsabschluss_oeffnen_pruefen(tg_op, old.key, old.value, null, null); else perform public.monatsabschluss_oeffnen_pruefen(tg_op, old.key, old.value, new.key, new.value); end if; end if;
  if v_g not in ('state:admin_reset_audit', 'state:kaskade_journal') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
$n$;
begin
  if v_def is null then
    raise notice '20261111429942 : greffe sautée — app_state_journal_nur_anhaengen absente de cette base';
    return;
  end if;
  if position('/* 20261111429942 */' in v_def) > 0 then return; end if;   -- déjà greffée
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '20261111429942 : app_state_journal_nur_anhaengen — le motif manque ou n''est pas unique ; rien n''est changé'
      using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
