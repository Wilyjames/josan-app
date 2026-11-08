-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — LES FICHIERS DE SANTÉ : le sien, ou
-- personal.gesundheit_lesen
-- =============================================================================
-- DÉCISION de la coordination (27.10.2026) : AU / Atteste et documents
-- médicaux de la Verwaltung ne se lisent que par le Mitarbeiter concerné et
-- par la permission nommée personal.gesundheit_lesen. Saat (décision du
-- 27.10.2026) : administrator, geschaeftsfuehrung, verwaltung, teamleiter,
-- einsatzleiter — la vue Anträge n'accorde la décision d'une Krankmeldung
-- qu'après l'ouverture de l'AU ; qualitaetsmanagement ne l'a pas (il ne
-- décide plus les Krankmeldungen). Le document MÉDICAL vit dans la
-- Personalakte : il exige EN PLUS personal.select (qui lit la Personalakte).
--
-- BEFUND (code mesuré, docs/W4-RLS-LESEN.md §Gesundheit) : aujourd'hui tout
-- file:<id> hors paie retombe sur « else true » — tout compte connecté lit
-- chaque AU qu'il sait nommer. La clé file:<id> ne porte pas son propriétaire ;
-- le lien n'existe que par le ZEIGER :
--  · AU / Attest : state:antraege[] { typ: 'krank', fileId, name, maId? }
--    (legacy/App.jsx, abwesenheit/logic.js auNachreichen) — l'attest d'une
--    absence EST cette entrée ; identité : maId s'il existe, sinon le nom ;
--  · médical : state:personalakte.dokumente[<docId>].dateiId, le docId renvoie
--    à state:verwaltung.maDokumente[] (mitarbeiterId, typId) et le type à
--    dokumentTypen[].kategorie = 'medizinisch' (ou un type introuvable : la
--    maison le traite déjà comme sensible, medizinmaske.js).
-- Un fichier écrit AVANT le Zeiger qui le nomme (saveFile relit tout de suite)
-- n'est pas encore classé : la relecture de l'envoyeur passe.
--
-- LE GESTE (désarmé ; l'armement vient avec Release 3.2, fix/r32-gesundheit-scharf) : app_state_datei_gesundheit
-- (même modèle que app_state_datei_urteil : interrupteur et permission dans la
-- ligne « #gesundheitsdateien » de app_state_lesematrix ; le JSON ne se décode
-- que si l'id y figure en texte), et app_state_lese_urteil la consulte après
-- la paie. Bucket kv-dateien et kv_dateien_stand suivent (même fonction).
--
-- ROLLBACK : update public.app_state_lesematrix set scharf = false
--             where grundschluessel = '#gesundheitsdateien';
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'personal.gesundheit_lesen'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'verwaltung', 'teamleiter', 'einsatzleiter']) as r(rolle)
on conflict do nothing;

create or replace function public.app_state_datei_gesundheit(p_key text)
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
  v_text text;
  v_wert jsonb;
  v_e    jsonb;
  v_doc  text;
  v_vw   jsonb;
  v_d    jsonb;
  v_kat  text;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
   where m.grundschluessel = '#gesundheitsdateien';
  if not coalesce(v_an, false) then return null; end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);

  -- AU / Attest
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:antraege';
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert) = 'array' then
      select e into v_e from jsonb_array_elements(v_wert) e
       where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id and e ->> 'typ' = 'krank' limit 1;
      if v_e is not null then
        -- coalesce : un NULL (compte sans nom) retomberait sur « else true ».
        return coalesce(public.app_state_lese_recht(v_perm)
            or (nullif(v_e ->> 'maId', '') is not null and v_e ->> 'maId' = any(public.app_state_eigene_ids()))
            or (nullif(v_e ->> 'maId', '') is null
                and public.app_state_ma_namensschluessel(v_e ->> 'name')
                    = public.app_state_ma_namensschluessel(public.app_state_eigener_name())), false);
      end if;
    end if;
  end if;

  -- Verwaltung : document médical
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:personalakte';
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert -> 'dokumente') = 'object' then
      select d.key into v_doc from jsonb_each(v_wert -> 'dokumente') d
       where jsonb_typeof(d.value) = 'object' and d.value ->> 'dateiId' = v_id limit 1;
      if v_doc is not null then
        begin
          select a.value::jsonb into v_vw from public.app_state a where a.key = v_vor || 'state:verwaltung';
        exception when others then v_vw := null; end;
        select x into v_d from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array'
                                                          then v_vw -> 'maDokumente' else '[]' end) x
         where jsonb_typeof(x) = 'object' and x ->> 'id' = v_doc limit 1;
        select t ->> 'kategorie' into v_kat from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array'
                                                                         then v_vw -> 'dokumentTypen' else '[]' end) t
         where jsonb_typeof(t) = 'object' and t ->> 'id' = v_d ->> 'typId' limit 1;
        if v_kat is null or v_kat = 'medizinisch' then
          return coalesce((public.app_state_lese_recht(v_perm) and public.authorize('personal.select'))
              or (nullif(v_d ->> 'mitarbeiterId', '') is not null
                  and v_d ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())), false);
        end if;
      end if;
    end if;
  end if;
  return null;
end;
$$;
revoke all on function public.app_state_datei_gesundheit(text) from public, anon;
grant execute on function public.app_state_datei_gesundheit(text) to authenticated, service_role;
comment on function public.app_state_datei_gesundheit(text) is
  'W4 27.10.2026 : un file: de sante (AU d''un Antrag krank ; document medizinisch de la Personalakte, en plus personal.select) : le droit de la ligne #gesundheitsdateien, ou le Mitarbeiter concerne. NULL : pas un fichier de sante, ou ligne desarmee.';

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
           case when g.k like 'file:%'
                then coalesce(public.app_state_datei_urteil(p_key), public.app_state_datei_gesundheit(p_key)) end,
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
  'W4 27.10.2026 : ligne exacte d''abord, sinon la famille « prefixe* » la plus longue ; permission « a|b » nommée (app_state_lese_recht) ; un file: de paie (app_state_datei_urteil) puis de sante (app_state_datei_gesundheit) d''abord.';

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('#gesundheitsdateien', 'personal.gesundheit_lesen', false,
   'W4 27.10.2026 : pas une cle — l''interrupteur et le droit des fichiers de sante (app_state_datei_gesundheit). Armee avec Release 3.2 (fix/r32-gesundheit-scharf).')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
