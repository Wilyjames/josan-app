-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — LES MONTANTS PAR PERSONNE NE SE LISENT QUE
-- PAR lohn.betraege_lesen
-- =============================================================================
-- ORDRE de la coordination (27.10.2026) : le « Verdienst € » par personne
-- n'est lisible que par master, chefin, lohn ; le Mitarbeiter ne voit dans
-- l'app AUCUN de ses montants (les heures, oui) ; seule exception : ses
-- propres PDF de Lohnabrechnung.
--
-- BEFUND (code mesuré, docs/W4-RLS-LESEN.md §€) :
--  · state:monatsabschluss : schnappschuss.lohn.jeMitarbeiter[].{brutto,
--    abzuege, auszahlung} = le brut de chacun ; lue par TOUS les comptes (le
--    statut du mois), écrite par abschluss.write seul ;
--  · state:zeitbefunde : korrekturen[].{satzCentProStunde, abweichungCent} =
--    le taux horaire et l'écart en € ; lue par tous, ÉCRITE en entier (lecture-
--    modification-écriture) par la Zeiterfassung, la Durchführung, l'LN et
--    l'appli du Mitarbeiter (melden, setIst) ;
--  · file:<uid> des Lohnabrechnungen (state:lohn → fileId, maId) et
--    file:doku-<uid> du Lohnbuch archivé AVEC montants (state:dokumentationen,
--    abteilungId 'lohn') : lisibles par tout compte qui connaît la clé ;
--  · la table zeitbefunde (korrekturen, daten) porte les mêmes montants pour
--    zeitbefund.select.
--
-- LE GESTE (aucun armement ici ; il est en 20261027040500) :
--  1) deux permissions nommées : lohn.betraege_lesen (administrator,
--     geschaeftsfuehrung, lohn) et abschluss.summen_lesen (tous les rôles
--     serveur sauf mitarbeiter : les totaux du mois, comme aujourd'hui) ;
--  2) app_state_eigen_spec apprend « ohne » : des chemins (« * » = chaque clé
--     d'objet ou chaque élément de tableau) retirés à qui n'a pas le droit
--     nommé. app_state_eigen_lesen les retire ; app_state_eigen_schreiben les
--     REMET depuis la valeur du serveur (élément de tableau apparié par id,
--     sinon par rang) — un écran qui réécrit la valeur entière ne les efface
--     pas et ne peut pas en poser ;
--  3) une clé sans « teile » est lue ENTIÈRE moins ces chemins, et s'écrit
--     (« schreiben » : « ganz ») si la matrice d'écriture ne dit pas non ;
--  4) app_state_datei_urteil : un file: nommé par state:lohn se lit par le
--     droit ou par son Mitarbeiter ; un file: du Lohnbuch archivé (hors
--     variante ohneBetraege) par le droit. Interrupteur et permission :
--     la ligne « #lohndateien » de app_state_lesematrix ;
--  5) le signal temps réel d'une clé à part reste visible (il ne porte que la
--     clé) : sinon l'écran projeté ne saurait jamais qu'elle a bougé ;
--  6) table zeitbefunde : la lecture exige aussi lohn.betraege_lesen (aucun
--     écran ne la lit aujourd'hui ; read_from reste kv).
--
-- ROLLBACK :
--   update public.app_state_lesematrix set scharf = false
--    where grundschluessel in ('state:monatsabschluss', 'state:zeitbefunde', '#lohndateien');
--   (puis, au besoin, rejouer app_state_eigen_lesen/_schreiben et
--    app_state_lese_urteil de 20261027040100 / 20261027040010, la policy
--    zeitbefunde_select de 20260929011000 et app_state_signal_lesen de
--    20261021234500.)
-- =============================================================================

-- 1) LES DROITS NOMMÉS -------------------------------------------------------
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'lohn.betraege_lesen'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'lohn']) as r(rolle)
on conflict do nothing;

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'abschluss.summen_lesen'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'teamleiter', 'einsatzplaner',
                    'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung',
                    'lohn', 'materialwirtschaft', 'ln_manager', 'unterkunft',
                    'fahrgemeinschaft', 'projektmanager', 'qualitaetsmanagement']) as r(rolle)
on conflict do nothing;

-- 2) UN CHEMIN RETIRÉ, OU REMIS DEPUIS LE SERVEUR ------------------------------
--  p_alt NULL → le chemin est retiré (lecture, ou une valeur qu'on ne peut pas
--  poser) ; sinon la feuille reprend la valeur du serveur, ou disparaît si le
--  serveur n'en avait pas.
create or replace function public.app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[])
returns jsonb
language plpgsql
immutable
as $$
declare
  h    text;
  rest text[];
  aus  jsonb;
  k    text;
  e    jsonb;
  a    jsonb;
  i    bigint;
begin
  if p_neu is null or coalesce(array_length(p_pfad, 1), 0) = 0 then return p_neu; end if;
  h := p_pfad[1];
  rest := p_pfad[2:];
  if array_length(p_pfad, 1) = 1 then
    if jsonb_typeof(p_neu) <> 'object' then return p_neu; end if;
    aus := p_neu - h;
    if jsonb_typeof(p_alt) = 'object' and p_alt ? h then
      aus := aus || jsonb_build_object(h, p_alt -> h);
    end if;
    return aus;
  end if;
  if h = '*' then
    if jsonb_typeof(p_neu) = 'object' then
      aus := '{}';
      for k, e in select * from jsonb_each(p_neu) loop
        aus := aus || jsonb_build_object(k, public.app_state_pfad_ohne(e,
                 case when jsonb_typeof(p_alt) = 'object' then p_alt -> k end, rest));
      end loop;
      return aus;
    elsif jsonb_typeof(p_neu) = 'array' then
      aus := '[]';
      for e, i in select x, n from jsonb_array_elements(p_neu) with ordinality as t(x, n) loop
        a := null;
        if jsonb_typeof(p_alt) = 'array' then
          if jsonb_typeof(e) = 'object' and nullif(e ->> 'id', '') is not null then
            select y into a from jsonb_array_elements(p_alt) y
             where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
          else
            a := p_alt -> (i - 1)::int;
          end if;
        end if;
        aus := aus || jsonb_build_array(public.app_state_pfad_ohne(e, a, rest));
      end loop;
      return aus;
    end if;
    return p_neu;
  end if;
  if jsonb_typeof(p_neu) = 'object' and p_neu ? h then
    return jsonb_set(p_neu, array[h], public.app_state_pfad_ohne(p_neu -> h,
             case when jsonb_typeof(p_alt) = 'object' then p_alt -> h end, rest));
  end if;
  return p_neu;
end;
$$;

revoke all on function public.app_state_pfad_ohne(jsonb, jsonb, text[]) from public, anon;
grant execute on function public.app_state_pfad_ohne(jsonb, jsonb, text[]) to authenticated, service_role;

-- Toutes les règles « ohne » dont le compte n'a pas le droit.
create or replace function public.app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r  jsonb;
  pf jsonb;
  v  jsonb := p_wert;
begin
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
    for pf in select x from jsonb_array_elements(coalesce(r -> 'pfade', '[]')) x loop
      v := public.app_state_pfad_ohne(v, p_alt, array(select jsonb_array_elements_text(pf)));
    end loop;
  end loop;
  return v;
end;
$$;
revoke all on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb) to authenticated, service_role;

-- 3) LES DEUX RPC (20261027040100) apprennent « ohne » et la clé entière -------
create or replace function public.app_state_eigen_lesen(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec jsonb;
  v_row  record;
  v_wert jsonb;
  v_teil jsonb;
begin
  if auth.uid() is null then return null; end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null then return null; end if;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key;
  if not found or v_row.value is null then return null; end if;
  begin v_wert := v_row.value::jsonb; exception when others then return null; end;
  v_teil := case when v_spec ? 'teile'
                 then public.app_state_eigen_projektion(v_spec, v_wert, public.app_state_eigene_ids(), public.app_state_eigener_name())
                 else v_wert end;
  return jsonb_build_object(
    'value', public.app_state_eigen_ohne(v_spec, v_teil, null)::text,
    'version', v_row.version);
end;
$$;

create or replace function public.app_state_eigen_schreiben(p_key text, p_wert text, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec jsonb;
  v_row  record;
  v_voll jsonb;
  v_neu  jsonb;
  v_ids  text[] := public.app_state_eigene_ids();
  v_name text := public.app_state_eigener_name();
  v_aus  jsonb;
begin
  if auth.uid() is null then
    raise exception 'app_state_eigen_schreiben : pas de session' using errcode = '42501';
  end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null then
    raise exception 'app_state_eigen_schreiben : % n''a pas de part' , p_key using errcode = '42501';
  end if;
  -- 27.10.2026 — une clé entière (sans « teile ») : « ganz » et la matrice
  -- d'écriture (muette = permis, comme le repli d'avant le verrou).
  if not (v_spec ? 'teile')
     and (coalesce(v_spec ->> 'schreiben', 'nein') <> 'ganz'
          or not coalesce(public.app_state_matrix_urteil(p_key), true)) then
    raise exception 'app_state_eigen_schreiben : % ne s''ecrit pas ainsi', p_key using errcode = '42501';
  end if;
  begin v_neu := p_wert::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : valeur illisible' using errcode = '22023';
  end;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
  if not found then
    v_neu := public.app_state_eigen_ohne(v_spec, v_neu, null);
    v_aus := case when v_spec ? 'teile' then public.app_state_eigen_mischen(v_spec, '{}', v_neu, v_ids, v_name) else v_neu end;
    insert into public.app_state (key, value, version, updated_at) values (p_key, v_aus::text, 1, now());
    return jsonb_build_object('version', 1);
  end if;
  if p_version is not null and v_row.version is distinct from p_version then
    raise exception 'Kollision: %', p_key using errcode = 'PT409';
  end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : % illisible au serveur', p_key using errcode = '22023';
  end;
  v_neu := public.app_state_eigen_ohne(v_spec, v_neu, v_voll);
  v_aus := case when v_spec ? 'teile' then public.app_state_eigen_mischen(v_spec, v_voll, v_neu, v_ids, v_name) else v_neu end;
  if v_aus is not distinct from v_voll then
    return jsonb_build_object('version', v_row.version, 'unveraendert', true);
  end if;
  update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
end;
$$;
comment on function public.app_state_eigen_lesen(text) is
  'W4 27.10.2026 : la part du compte connecte d''une cle partagee (app_state_eigen_spec : « teile » = ses entrees, « ohne » = moins les chemins d''un droit qu''il n''a pas), avec la version de la ligne. NULL : cle sans part, absente ou illisible.';
comment on function public.app_state_eigen_schreiben(text, text, bigint) is
  'W4 27.10.2026 : fond dans la valeur complete ce que l''ecran a ecrit sur sa part ; les chemins « ohne » reprennent la valeur du serveur. PT409 = version perimee (collision) ; 42501 = toucher ce qui n''est pas a moi.';

-- 4) LES FICHIERS DE PAIE ------------------------------------------------------
create or replace function public.app_state_datei_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_perm text;
  v_an   boolean;
  v_wert jsonb;
  v_text text;
  v_maid text;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
   where m.grundschluessel = '#lohndateien';
  if not coalesce(v_an, false) then return null; end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);
  -- Par ligne file: lue : on ne décode le JSON que si l'id y figure en texte.
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:lohn';
  v_wert := null;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
  end if;
  if jsonb_typeof(v_wert) = 'array' then
    select e ->> 'maId' into v_maid from jsonb_array_elements(v_wert) e
     where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id limit 1;
    if found then
      return public.app_state_lese_recht(v_perm)
          or (v_maid is not null and v_maid = any(public.app_state_eigene_ids()));
    end if;
  end if;
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:dokumentationen';
  v_wert := null;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
  end if;
  if jsonb_typeof(v_wert -> 'eintraege') = 'array' and exists (
       select 1 from jsonb_array_elements(v_wert -> 'eintraege') e
        where jsonb_typeof(e) = 'object' and e ->> 'dateiId' = v_id
          and e ->> 'abteilungId' = 'lohn' and coalesce(e ->> 'variante', '') <> 'ohneBetraege') then
    return public.app_state_lese_recht(v_perm);
  end if;
  return null;
end;
$$;
revoke all on function public.app_state_datei_urteil(text) from public, anon;
grant execute on function public.app_state_datei_urteil(text) to authenticated, service_role;
comment on function public.app_state_datei_urteil(text) is
  'W4 27.10.2026 : un file: de paie (Lohnabrechnung nommee par state:lohn, Lohnbuch archive avec montants) : le droit de la ligne #lohndateien, ou le Mitarbeiter de sa propre Lohnabrechnung. NULL : pas un fichier de paie, ou ligne desarmee.';

create or replace function public.app_state_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  with g as (
    select case when public.app_state_grundschluessel(p_key) like 'backup:vor_wiederherstellung:t:%'
                then 'backup:vor_wiederherstellung:latest'
                else public.app_state_grundschluessel(p_key) end as k
  )
  select coalesce(
           case when g.k like 'file:%' then public.app_state_datei_urteil(p_key) end,
           case when m.grundschluessel is null then null
                when not m.scharf             then null
                else public.app_state_lese_recht(m.permission) end)
    from g
    left join lateral (
      select lm.grundschluessel, lm.permission, lm.scharf
        from public.app_state_lesematrix lm
       where lm.grundschluessel = g.k
          or (right(lm.grundschluessel, 1) = '*'
              and left(g.k, length(lm.grundschluessel) - 1) = left(lm.grundschluessel, length(lm.grundschluessel) - 1))
       order by (lm.grundschluessel = g.k) desc, length(lm.grundschluessel) desc
       limit 1) m on true;
$$;
comment on function public.app_state_lese_urteil(text) is
  'Le verdict de lecture pour cette cle : true/false quand une ligne de app_state_lesematrix la vise ET est armee, NULL sinon (le repli d''avant vaut). '
  'W2 27.10.2026 : une partie backup:vor_wiederherstellung:t:<cle> est jugee comme backup:vor_wiederherstellung:latest. '
  'W4 27.10.2026 : ligne exacte d''abord, sinon la famille « prefixe* » la plus longue ; permission « a|b » nommée (app_state_lese_recht) ; un file: de paie d''abord par app_state_datei_urteil.';

-- 5) LE SIGNAL TEMPS RÉEL d'une clé à part ------------------------------------
--  (app_state_eigen_spec n'est lisible que des fonctions security definer.)
create or replace function public.app_state_hat_eigen(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select exists (select 1 from public.app_state_eigen_spec s
                  where s.grundschluessel = public.app_state_grundschluessel(p_key));
$$;
revoke all on function public.app_state_hat_eigen(text) from public, anon;
grant execute on function public.app_state_hat_eigen(text) to authenticated, service_role;

drop policy if exists app_state_signal_lesen on public.app_state_signal;
create policy app_state_signal_lesen on public.app_state_signal
  for select to authenticated
  using (public.app_state_lesbar(key) or public.app_state_hat_eigen(key));

-- 6) LA TABLE zeitbefunde : pas plus large que la clé ---------------------------
drop policy if exists zeitbefunde_select on public.zeitbefunde;
create policy zeitbefunde_select on public.zeitbefunde for select to authenticated
  using ((select public.authorize('zeitbefund.select')) and (select public.authorize('lohn.betraege_lesen')));

-- 7) LES DEUX CLÉS ET LA LIGNE DES FICHIERS (désarmées) --------------------------
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:monatsabschluss', '{"schreiben": "nein", "ohne": [
     {"recht": "lohn.betraege_lesen", "pfade": [
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "brutto"],
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "abzuege"],
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "auszahlung"]]},
     {"recht": "abschluss.summen_lesen", "pfade": [
       ["*", "schnappschuss", "lohn", "grund"], ["*", "schnappschuss", "lohn", "zuschlaege"],
       ["*", "schnappschuss", "lohn", "brutto"], ["*", "schnappschuss", "lohn", "abzuege"],
       ["*", "schnappschuss", "lohn", "auszahlung"], ["*", "schnappschuss", "rentabilitaet"]]}]}',
   'W4 27.10.2026 : statut du mois pour tous ; le brut par personne pour lohn.betraege_lesen, les totaux pour abschluss.summen_lesen. Ecrite par abschluss.write (qui lit la ligne).'),
  ('state:zeitbefunde', '{"schreiben": "ganz", "ohne": [
     {"recht": "lohn.betraege_lesen", "pfade": [
       ["*", "korrekturen", "*", "satzCentProStunde"],
       ["*", "korrekturen", "*", "abweichungCent"]]}]}',
   'W4 27.10.2026 : heures et sources pour tous ; taux et ecart en EUR pour lohn.betraege_lesen. L''ecriture entiere garde les montants du serveur.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:monatsabschluss', 'lohn.betraege_lesen', false,
   'W4 27.10.2026 : la ligne entiere (brut par personne) ; les autres lisent par app_state_eigen_lesen. Armee en 20261027040500.'),
  ('state:zeitbefunde', 'lohn.betraege_lesen', false,
   'W4 27.10.2026 : la ligne entiere (taux, ecart EUR) ; les autres lisent et ecrivent par app_state_eigen_lesen/_schreiben. Armee en 20261027040500.'),
  ('#lohndateien', 'lohn.betraege_lesen', false,
   'W4 27.10.2026 : pas une cle — l''interrupteur et le droit des fichiers de paie (app_state_datei_urteil). Armee en 20261027040500.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
