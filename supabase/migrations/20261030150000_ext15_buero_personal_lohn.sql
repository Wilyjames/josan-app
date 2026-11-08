-- =============================================================================
-- EXT-15 · 28.10.2026 — BÜRO-PERSONAL AUCH FÜR DIE LOHNBUCHHALTUNG
-- (ordre Wilfrid 28.10, Büro-Personal auch für lohn — « oui, même au lohn »)
-- =============================================================================
-- Koordinator → EXT-15 (PR #25, 09:44Z) : la Lohnbuchhaltung pose, change, fait
-- sortir l'Büro-Personal et le bascule Büro ↔ Baustelle — PRÉCISÉMENT, pas plus
-- large : `lohn` ne reçoit PAS `mitarbeiter.write`, aucune fiche de chantier ne
-- s'édite par elle ; aucune permission neuve, aucune ligne de droits neuve.
--
-- LE MÉCANISME : celui qui régit app:stammdaten aujourd'hui, la projection par
-- champ (trg_17, 20261028020000 / 020400). La Teilrecht-Wache (trg_16) ne peut
-- que RESTREINDRE : elle n'ouvrirait rien à lohn, que trg_17 ramènerait à sa
-- part `lohn` (PR #25, 28.10 ~09:55Z).
--
-- LE GESTE :
--  ① le moteur reçoit la forme « falls » (prédicat sur l'ÉLÉMENT : la base,
--    l'écriture ou l'une des deux) ; `app_state_feld_projizieren` est repris
--    MOT POUR MOT de 20261028020000, plus ce seul embranchement ;
--  ② mitarbeiter.neu : + {"g":"lohn","wenn":"in:einsatzbereich=buero",
--    "ausser":"praefixe:id=saat-"} — la
--    Lohnbuchhaltung ne pose QUE des fiches qui naissent « buero » (neu_streng
--    retire toujours email et funktionen qu'elle ne tient pas) ;
--  ③ mitarbeiter.element : « falls in:einsatzbereich=buero, auf alt » —
--      dann        la fiche EST Büro dans la base : `rest` = mitarbeiter ∪ lohn
--                  (nom, Eintritt, Austritt, Urlaub, DATEV-PNr., Einsatzbereich) ;
--      andernfalls la forme d'hier, + einsatzbereich / einsatzbereichAb pour
--                  mitarbeiter ∪ lohn : basculer N'IMPORTE QUELLE fiche, rien d'autre.
--    « auf alt » et non « vorher ODER nachher » : sinon une seule écriture
--    basculerait une fiche de chantier ET la renommerait. Le client bascule
--    dans une écriture à part (src/modules/lohn/bueroPersonal.js).
--    L'e-mail reste à mitarbeiter.write & schreiben.verwaltung (20261029181000).
--
--  ④ (Korrektur 10′ / Bank 10 : « MA-Konto sieht keine Büro-Fiches ») — la vue
--    MA de app:stammdaten (E8, 20261029180600) : une fiche Büro d'un AUTRE
--    n'arrive plus au compte Mitarbeiter, sauf collègue d'une de ses propres
--    Schichten (un Einsatz existant reste visible). Fonction reprise MOT POUR
--    MOT, plus ce seul filtre.
--
-- Rejouable (create or replace ; la forme est recalculée depuis sa base
-- d'hier à chaque passage). Sans la projection des champs, la migration se tait.
-- ROLLBACK :
--   update public.app_state_feldprojektion
--      set form = jsonb_set(jsonb_set(form, '{teile,mitarbeiter,element}',
--                 (form #> '{teile,mitarbeiter,element,andernfalls}') #- '{teile,einsatzbereich}' #- '{teile,einsatzbereichAb}'),
--                 '{teile,mitarbeiter,neu}',
--                 (select coalesce(jsonb_agg(c), '[]'::jsonb) from jsonb_array_elements(form #> '{teile,mitarbeiter,neu}') c
--                   where c is distinct from '{"g":"lohn","wenn":"in:einsatzbereich=buero","ausser":"praefixe:id=saat-"}'::jsonb))
--    where grundschluessel = 'app:stammdaten' and form #>> '{teile,mitarbeiter,element,p}' = 'falls';
--   (le moteur garde « falls » : sans forme qui le nomme, il ne sert à rien)
--   ④ : rejouer app_state_ma_stammdaten_sicht de 20261029180600.
-- =============================================================================

-- ① LE MOTEUR : repris de 20261028020000 (LA PROJECTION), + « falls ».
create or replace function public.app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_p      text := coalesce(p_spec ->> 'p', 'gruppe');
  v_out    jsonb;
  v_r      jsonb;
  v_s      jsonb;
  v_k      text;
  v_z      jsonb;
  v_std    jsonb;
  v_hat    boolean := false;
  v_idf    text;
  v_ids    text[];
  v_altel  jsonb[];
  v_benutzt boolean[];
  v_i      int;
  v_j      int;
  v_n      jsonb;
  v_id     text;
  v_f      text;
  v_g      jsonb;
  v_pos    jsonb;
  v_nset   jsonb;
  v_cur    int;
begin
  if p_alt is not distinct from p_neu then return p_alt; end if;

  if v_p = 'gruppe' then
    if public.app_state_feld_gehalten(p_spec -> 'g', p_halt)
       and (p_spec -> 'wenn' is null or (p_neu is not null and public.app_state_feld_wenn(p_spec -> 'wenn', p_neu)))
       and (not coalesce((p_spec ->> 'nicht_leer')::boolean, false)
            or coalesce(p_neu #>> '{}', '') <> '')
       and (not coalesce((p_spec ->> 'nur_leer')::boolean, false)
            or coalesce(p_neu #>> '{}', '') = '') then
      return p_neu;
    end if;
    return p_alt;
  end if;

  if v_p = 'wahl' then
    for v_z in select jsonb_array_elements(p_spec -> 'zweige') loop
      v_r := public.app_state_feld_projizieren(v_z, p_alt, p_neu, p_halt);
      if v_r is not distinct from p_neu then return p_neu; end if;
      if coalesce((v_z ->> 'standard')::boolean, false) and not v_hat then v_std := v_r; v_hat := true; end if;
    end loop;
    return case when v_hat then v_std else p_alt end;
  end if;

  -- EXT-15 (28.10.2026) : « falls » — l'ÉLÉMENT entier (la base avec
  -- "auf":"alt", l'écriture avec "auf":"neu", l'une ou l'autre sans "auf")
  -- répond au prédicat → forme « dann », sinon « andernfalls ». Un prédicat
  -- absent ne vaut jamais oui : sans « wenn », c'est « andernfalls ».
  if v_p = 'falls' then
    if p_spec -> 'wenn' is not null
       and ((coalesce(p_spec ->> 'auf', 'beide') in ('alt', 'beide') and p_alt is not null
             and public.app_state_feld_wenn(p_spec -> 'wenn', p_alt))
         or (coalesce(p_spec ->> 'auf', 'beide') in ('neu', 'beide') and p_neu is not null
             and public.app_state_feld_wenn(p_spec -> 'wenn', p_neu))) then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'dann', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    return public.app_state_feld_projizieren(coalesce(p_spec -> 'andernfalls', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
  end if;

  if v_p = 'objekt' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'object') or (p_neu is not null and jsonb_typeof(p_neu) <> 'object') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_out := '{}'::jsonb;
    for v_k in select jsonb_object_keys(coalesce(p_alt, '{}'::jsonb))
               union select jsonb_object_keys(coalesce(p_neu, '{}'::jsonb)) loop
      v_s := coalesce(p_spec -> 'teile' -> v_k, p_spec -> 'rest', '{"g":"-"}'::jsonb);
      v_r := public.app_state_feld_projizieren(v_s, p_alt -> v_k, p_neu -> v_k, p_halt);
      if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;
    end loop;
    if v_out = '{}'::jsonb and (p_neu is null or (p_alt is null and p_neu <> '{}'::jsonb)) then
      return null;
    end if;
    return v_out;
  end if;

  if v_p = 'liste' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'array') or (p_neu is not null and jsonb_typeof(p_neu) <> 'array') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_idf := coalesce(p_spec ->> 'id', 'id');
    v_altel := array(select e from jsonb_array_elements(coalesce(p_alt, '[]'::jsonb)) with ordinality t(e, o) order by o);
    v_ids := array(select public.app_state_feld_ident(e, v_idf) from unnest(v_altel) with ordinality t(e, o) order by o);
    v_benutzt := array_fill(false, array[greatest(coalesce(array_length(v_altel, 1), 0), 1)]);
    -- identité → rang (la première occurrence), et les identités écrites
    select coalesce(jsonb_object_agg(x.i, x.o), '{}'::jsonb) into v_pos
      from (select distinct on (i) i, o from unnest(v_ids) with ordinality t(i, o) order by i, o) x;
    select coalesce(jsonb_object_agg(x.i, true), '{}'::jsonb) into v_nset
      from (select distinct public.app_state_feld_ident(e, v_idf) i from jsonb_array_elements(coalesce(p_neu, '[]'::jsonb)) e) x;
    v_cur := 1;
    v_out := '[]'::jsonb;
    for v_n in select e from jsonb_array_elements(coalesce(p_neu, '[]'::jsonb)) with ordinality t(e, o) order by o loop
      v_id := public.app_state_feld_ident(v_n, v_idf);
      v_i := (v_pos ->> v_id)::int;
      if v_i is not null and v_benutzt[v_i] then v_i := null; end if;   -- doublon : un ajout
      if v_i is not null then
        -- les retraits refusés AVANT cet élément reprennent leur place
        for v_j in v_cur .. v_i - 1 loop
          if not v_benutzt[v_j] and not (v_nset ? v_ids[v_j])
             and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_j]) then
            v_out := v_out || jsonb_build_array(v_altel[v_j]);
            v_benutzt[v_j] := true;
          end if;
        end loop;
        v_cur := greatest(v_cur, v_i);
        v_benutzt[v_i] := true;
        v_r := public.app_state_feld_projizieren(coalesce(p_spec -> 'element', '{"g":"-"}'::jsonb), v_altel[v_i], v_n, p_halt);
        if v_r is not null then v_out := v_out || jsonb_build_array(v_r); end if;
      elsif public.app_state_feld_bedingung(p_spec -> 'neu', p_halt, v_n) then
        -- un ajout : les retraits refusés qui le précèdent dans la base (jusqu'au
        -- prochain élément encore écrit) se posent avant lui
        while v_cur <= coalesce(array_length(v_altel, 1), 0)
              and (v_benutzt[v_cur] or not (v_nset ? v_ids[v_cur])) loop
          if not v_benutzt[v_cur]
             and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_cur]) then
            v_out := v_out || jsonb_build_array(v_altel[v_cur]);
            v_benutzt[v_cur] := true;
          end if;
          v_cur := v_cur + 1;
        end loop;
        v_r := v_n;
        if jsonb_typeof(v_r) = 'object' and p_spec -> 'neu_streng' is not null then
          for v_f, v_g in select key, value from jsonb_each(p_spec -> 'neu_streng') loop
            if not public.app_state_feld_gehalten(v_g, p_halt) then v_r := v_r - v_f; end if;
          end loop;
        end if;
        v_out := v_out || jsonb_build_array(v_r);
      end if;
    end loop;
    -- ce qui reste de la base : retiré par l'écriture
    for v_j in 1 .. coalesce(array_length(v_altel, 1), 0) loop
      if not v_benutzt[v_j] and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_j]) then
        v_out := v_out || jsonb_build_array(v_altel[v_j]);
      end if;
    end loop;
    if p_neu is null and v_out = '[]'::jsonb then return null; end if;
    if p_alt is null and v_out = '[]'::jsonb and p_neu <> '[]'::jsonb then return null; end if;
    return v_out;
  end if;

  if v_p = 'karte' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'object') or (p_neu is not null and jsonb_typeof(p_neu) <> 'object') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_out := '{}'::jsonb;
    for v_k in select jsonb_object_keys(coalesce(p_alt, '{}'::jsonb))
               union select jsonb_object_keys(coalesce(p_neu, '{}'::jsonb)) loop
      if p_alt -> v_k is null then
        if public.app_state_feld_bedingung(p_spec -> 'neu', p_halt, p_neu -> v_k)
           or public.app_state_feld_verschoben(p_spec -> 'verschieben', p_halt, p_alt, v_k, p_neu -> v_k) then
          v_out := v_out || jsonb_build_object(v_k, p_neu -> v_k);
        end if;
      elsif p_neu -> v_k is null then
        -- une entrée qui QUITTE sa clé pour une autre (réindexation) : son retrait
        -- est la moitié du déplacement
        if not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, p_alt -> v_k)
           and not (p_spec -> 'verschieben' ->> 'richtung' = 'auf'
                    and public.app_state_feld_verschoben(jsonb_set(p_spec -> 'verschieben', '{richtung}', '"ab"'),
                                                         p_halt, p_neu, v_k, p_alt -> v_k)) then
          v_out := v_out || jsonb_build_object(v_k, p_alt -> v_k);
        end if;
      else
        v_r := public.app_state_feld_projizieren(coalesce(p_spec -> 'wert', '{"g":"-"}'::jsonb), p_alt -> v_k, p_neu -> v_k, p_halt);
        if v_r is distinct from p_neu -> v_k
           and public.app_state_feld_verschoben(p_spec -> 'verschieben', p_halt, p_alt, v_k, p_neu -> v_k) then
          v_r := p_neu -> v_k;
        end if;
        if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;
      end if;
    end loop;
    if p_neu is null and v_out = '{}'::jsonb then return null; end if;
    if p_alt is null and v_out = '{}'::jsonb and p_neu <> '{}'::jsonb then return null; end if;
    return v_out;
  end if;

  -- forme inconnue : la base
  return p_alt;
end $function$;


revoke all on function public.app_state_feld_projizieren(jsonb, jsonb, jsonb, text[]) from public, anon, authenticated;

do $ext15$
declare
  v_form jsonb;
  v_el   jsonb;
  v_neu  jsonb;
  v_lohn constant jsonb := '{"g":"lohn","wenn":"in:einsatzbereich=buero","ausser":"praefixe:id=saat-"}';
  v_eb   constant jsonb := '{"g":["mitarbeiter","lohn"]}';
begin
  if to_regclass('public.app_state_feldprojektion') is null then
    raise notice 'ext15 : projection des champs absente (20261028020000), rien n est pose';
    return;
  end if;
  select f.form into v_form from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_form is null or jsonb_typeof(v_form #> '{teile,mitarbeiter}') is distinct from 'object' then
    raise notice 'ext15 : app:stammdaten sans forme mitarbeiter, rien n est pose';
    return;
  end if;
  -- la forme d'hier de l'élément (rejeu : on repart de « andernfalls » sans nos deux champs)
  v_el := v_form #> '{teile,mitarbeiter,element}';
  if v_el ->> 'p' = 'falls' then
    v_el := (v_el -> 'andernfalls') #- '{teile,einsatzbereich}' #- '{teile,einsatzbereichAb}';
  end if;
  v_el := jsonb_build_object('p', 'falls', 'wenn', 'in:einsatzbereich=buero', 'auf', 'alt',
    'dann', jsonb_set(v_el, '{rest}', v_eb),
    'andernfalls', jsonb_set(jsonb_set(v_el, '{teile,einsatzbereich}', v_eb, true), '{teile,einsatzbereichAb}', v_eb, true));
  -- la condition d'ajout, une fois
  select coalesce(jsonb_agg(c), '[]'::jsonb) into v_neu
    from jsonb_array_elements(coalesce(v_form #> '{teile,mitarbeiter,neu}', '[]'::jsonb)) c
   where c is distinct from v_lohn;
  v_neu := v_neu || jsonb_build_array(v_lohn);
  update public.app_state_feldprojektion
     set form = jsonb_set(jsonb_set(form, '{teile,mitarbeiter,element}', v_el), '{teile,mitarbeiter,neu}', v_neu)
   where grundschluessel = 'app:stammdaten';
end
$ext15$;

-- ④ LA VUE MA : repris de 20261029180600 (E8), + le filtre Büro.
create or replace function public.app_state_ma_stammdaten_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' or jsonb_typeof(p_wert -> 'mitarbeiter') is distinct from 'array' then
    return p_wert;
  end if;
  return p_wert || jsonb_build_object('mitarbeiter', coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, public.app_state_ma_nahe_wochen(p_praefix), p_id, p_name)),
         kollegen as (select k.name, k.maid from z k
                       where not k.eigen and exists (select 1 from z m where m.eigen and m.tag = k.tag and m.bi = k.bi and m.d = k.d))
    select jsonb_agg(case
             when jsonb_typeof(m.e) <> 'object' then null
             when (p_id is not null and btrim(coalesce(m.e ->> 'id', '')) = p_id)
               or (p_name is not null and public.app_state_ma_namensschluessel(m.e ->> 'name') = p_name)
             then m.e
             when exists (select 1 from kollegen k
                           where (k.maid is not null and k.maid = btrim(coalesce(m.e ->> 'id', '')))
                              or public.app_state_ma_namensschluessel(k.name) = public.app_state_ma_namensschluessel(m.e ->> 'name'))
             then public.app_state_ma_nur(m.e, array['id', 'name', 'tel', 'funktionen'])
             else public.app_state_ma_nur(m.e, array['id', 'name']) end order by m.n)
      from jsonb_array_elements(p_wert -> 'mitarbeiter') with ordinality m(e, n)
      -- EXT-15 : eine FREMDE Büro-Fiche erreicht das MA-Konto nie — außer als
      -- Kollege einer eigenen Schicht (ein bestehender Einsatz bleibt sichtbar).
     where not coalesce(jsonb_typeof(m.e) = 'object' and coalesce(m.e ->> 'einsatzbereich', '') = 'buero'
                and not ((p_id is not null and btrim(coalesce(m.e ->> 'id', '')) = p_id)
                      or (p_name is not null and public.app_state_ma_namensschluessel(m.e ->> 'name') = p_name))
                and not exists (select 1 from kollegen k
                                 where (k.maid is not null and k.maid = btrim(coalesce(m.e ->> 'id', '')))
                                    or public.app_state_ma_namensschluessel(k.name) = public.app_state_ma_namensschluessel(m.e ->> 'name')), false)),
      '[]'::jsonb));
end;
$$;
revoke all on function public.app_state_ma_stammdaten_sicht(text, jsonb, text, text) from public, anon, authenticated;
