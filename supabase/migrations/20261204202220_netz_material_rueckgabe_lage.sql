-- =============================================================================
-- 20261204202220_netz_material_rueckgabe_lage.sql — M40-T6AB pour M10, lot T6a-bis, DÉCISION M10 47 : le retour de matériel
-- LU CÔTÉ SERVEUR depuis state:material (LECTURE SEULE), pour la Steuerung « Signal » de T6a (le signal
-- « material_rueckgabe_ueberfaellig 7 j » y était verrouillé : « faelle_nicht_gelesen »). BROUILLON — POSÉ PAR M3 SEULEMENT.
-- Plage 202200–202290 (minute 22 : %15 = 7, permise). UNE CLÉ read_from NEUVE, AUS (absente) : netz:material_lage_1204.
-- ① public._mat_rg_positionen(p_m, p_wochen, p_ma, p_jetzt) : les positions ouvertes (article × Baustelle) TELLES QUE LA RÈGLE
--    LES VOIT. Son corps = le corps EN VIGUEUR de public._mat_rg_soll (20261130196300) À L'OCTET jusqu'à la ligne
--    « continue when not ueber; » exclue, puis les lignes « -- lot T6a-bis » qui rendent la position (aucune règle neuve,
--    aucun seuil neuf : une seule vérité ; banc de parité : l'ensemble échu à 7 jours = celui de _mat_rg_soll). Personne ne
--    peut l'exécuter (comme _mat_rg_soll).
-- ② public.netz_signal_regler_material_lage() : la Leitung seule (netz_signal_regler_leitung : 55000 clé T6a AUS, 42501),
--    sous netz:material_lage_1204 (sinon 55000). Lit state:material et plan:index + plan:week:* (comme
--    material_rueckgabe_fuehren, 20261130194100). Rend des NOMBRES seulement : par position dehors (faellig > 0) les jours
--    écoulés depuis la sortie au sens du radar (_mat_aelter : « älter als N Tage » ⇔ tage ≥ N), « Einsatz beendet » (vrai/faux),
--    les jours depuis la suppression du chantier (ou null), « fällig heute » (vrai/faux). Ni article, ni chantier, ni
--    personne, ni date, ni id. Lecture tombée : {gelesen: false} (jamais « 0 cas »).
-- Le signal reste VERROUILLÉ dans le catalogue de T6a (einstellbar = false) : aucun gardien (MaterialWaechter, _mat_rg_soll)
-- ne lit encore un seuil réglé — le déverrouiller sans eux ferait un réglage sans effet (question au rapport).
-- Aucune table, aucune colonne, 0 DELETE, aucune fonction existante redéfinie, aucune paie lue, aucune cloche écrite.
-- Inverse : supabase/rollback/20261204202220_netz_material_rueckgabe_lage_inverse.sql (55000 sous la clé).
-- Banc : src/__tests__/m10-t6abis/t6abis-material-lage-pglite.test.js
-- =============================================================================

do $$
begin
  if to_regprocedure('public._mat_rg_soll(jsonb,jsonb,jsonb,timestamp with time zone,boolean)') is null
     or to_regprocedure('public.netz_signal_regler_leitung()') is null then
    raise exception '20261204202220 : 20261130196300 (_mat_rg_soll) et 20261204200700 (T6a) doivent être posées avant';
  end if;
end;
$$;

-- ① les positions, corps de _mat_rg_soll (20261130196300) À L'OCTET jusqu'à « continue when not ueber; » + lignes « -- lot T6a-bis »
create or replace function public._mat_rg_positionen(p_m jsonb, p_wochen jsonb, p_ma jsonb, p_jetzt timestamptz default now())
returns table (o_basis text, o_faellig float8, o_seit text, o_einsatz boolean, o_entf text, o_ueber boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  inv     jsonb := case when jsonb_typeof(p_m -> 'inventar') = 'array' then p_m -> 'inventar' else '[]'::jsonb end;
  bew     jsonb := case when jsonb_typeof(p_m -> 'bewegungen') = 'array' then p_m -> 'bewegungen' else '[]'::jsonb end;
  rgs     jsonb := case when jsonb_typeof(p_m -> 'rueckgaben') = 'array' then p_m -> 'rueckgaben' else '[]'::jsonb end;
  vbs     jsonb := p_m -> 'verbrauch';
  mas     jsonb := case when jsonb_typeof(p_ma) = 'array' then p_ma else '[]'::jsonb end;
  ende_k  text[] := '{}'; ende_d date[] := '{}';
  w jsonb; blk jsonb; tg jsonb; tit jsonb; v_mon date; d int; k text; i int; j int; n int;
  v_tits jsonb;   -- 196300 : les titres du bloc, forme dépliée (titles) ou STOCKÉE (t)
  a jsonb; b jsonb; v jsonb; s jsonb;
  je_k text[]; je_n text[]; je_v float8[];
  sv_k text[]; sv_v float8[];
  egare jsonb; zeilen jsonb; soldiert boolean;
  roh text; nk text; m float8; dehors float8; eff float8;
  bs text; menge float8; v_ende timestamptz; inpr float8; seit text; rest float8;
  einsatz boolean; zulange boolean; entf text; ueber boolean; faellig float8; basis text; motiv text;
  name_t text; art_t text;
  -- rejeu des porteurs
  sk text[]; sv float8[]; lk text[]; lts text[]; lb jsonb[];
  reihe text[]; k0 text; wer text; ref jsonb; refb jsonb; halter jsonb; ab float8; s0 float8; teil float8;
  aus_id text; ma_id text; ma_j jsonb;
  ids text[] := '{}'; out_an text[] := '{}'; out_text text[] := '{}'; out_ziel jsonb[] := '{}';
begin
  -- baustelleEnden : le dernier jour planifié de chaque titre (normName), toutes semaines lues
  for w in select x from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) x loop
    continue when jsonb_typeof(w) <> 'object' or jsonb_typeof(w -> 'monday') <> 'string';
    v_mon := public._uk_js_berlin_tag(w ->> 'monday');
    continue when v_mon is null;
    for blk in select x from jsonb_array_elements(case when jsonb_typeof(w -> 'blocks') = 'array' then w -> 'blocks' else '[]'::jsonb end) x loop
      continue when jsonb_typeof(blk) <> 'object';
      -- 20261130196300 (vague 4 G1, C14) : material_rueckgabe_fuehren passe les semaines TELLES QUE STOCKÉES
      -- (lib/woche.js packWeek : titres « t », jours « d », un jour = [uhrzeit, kunde, anr, …, marken à l'index 15]) ;
      -- le navigateur, lui, les lit DÉPLIÉES (unpackWeek : « titles », « days »). Sans ce dépliage, aucun jour n'était
      -- planifié au serveur : « Einsatz beendet » ne tombait jamais (prod 30.11 : 1 cloche du navigateur, soll serveur 0).
      -- La forme dépliée (si présente) garde la priorité, comme avant.
      v_tits := case when jsonb_typeof(blk -> 'titles') = 'array' then blk -> 'titles'
                     when jsonb_typeof(blk -> 't') = 'array' then blk -> 't' else '[]'::jsonb end;
      for d in 0..6 loop
        tg := case when jsonb_typeof(blk -> 'days') = 'array' then blk -> 'days' -> d end;
        if tg is null and jsonb_typeof(blk -> 'days') is distinct from 'array' and jsonb_typeof(blk -> 'd') = 'array'
           and jsonb_typeof(blk -> 'd' -> d) = 'array' then
          tg := jsonb_build_object('uhrzeit', blk -> 'd' -> d -> 0, 'kunde', blk -> 'd' -> d -> 1, 'anr', blk -> 'd' -> d -> 2,
                                   'marken', blk -> 'd' -> d -> 15);
        end if;
        continue when tg is null or jsonb_typeof(tg) <> 'object';
        continue when not (public._uk_js_wahr(tg -> 'uhrzeit') or public._uk_js_wahr(tg -> 'kunde') or public._uk_js_wahr(tg -> 'anr')
                           or (jsonb_typeof(tg -> 'marken') = 'object' and coalesce(tg -> 'marken' -> 'geplant', 'null'::jsonb) in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb)));
        -- titelDesTages : clean(titles[d]) || titles.find(Boolean) || ""
        tit := v_tits -> d;
        if public._uk_js_clean(public._mat_js_s(tit)) <> '' then
          k := lower(public._uk_js_clean(public._mat_js_s(tit)));
        else
          select x into tit from jsonb_array_elements(v_tits) with ordinality z(x, o)
           where public._uk_js_wahr(x) order by o limit 1;
          k := public._mat_norm(tit);
        end if;
        i := array_position(ende_k, k);
        if i is null then ende_k := ende_k || k; ende_d := ende_d || (v_mon + d);
        elsif v_mon + d > ende_d[i] then ende_d[i] := v_mon + d; end if;
      end loop;
    end loop;
  end loop;

  for a in select x from jsonb_array_elements(inv) x loop
    continue when jsonb_typeof(a) <> 'object';
    -- artikelStand : ce qui est dehors, par Baustelle (clé normName, premier texte vu)
    je_k := '{}'; je_n := '{}'; je_v := '{}';
    for b in select x from jsonb_array_elements(bew) with ordinality z(x, o) order by o loop
      continue when jsonb_typeof(b) <> 'object' or (b -> 'artikelId') is distinct from (a -> 'id');
      continue when b ->> 'typ' in ('verbrauch', 'defekt_erledigt') and jsonb_typeof(b -> 'typ') = 'string';
      roh := coalesce(nullif(public._uk_js_clean(public._mat_js_s(b -> 'baustelle')), ''), '—');
      nk := lower(public._uk_js_clean(roh));
      i := array_position(je_n, nk);
      if i is null then je_k := je_k || roh; je_n := je_n || nk; je_v := je_v || 0::float8; i := cardinality(je_k); end if;
      je_v[i] := je_v[i] + (case when jsonb_typeof(b -> 'typ') = 'string' and b ->> 'typ' in ('rueckgabe', 'verlust', 'schaden') then -1 else 1 end)
                          * coalesce(public._mat_menge(b -> 'menge'), 0);
    end loop;
    -- le solde Verbrauch d'un consommable renseigné (verbrauchsart.js#verbrauchSaldo)
    soldiert := lower(btrim(public._mat_js_s(a -> 'verbrauchsart'), E' \t\n\r\f\v')) = 'verbrauchbar';
    if soldiert and a -> 'id' is not null and jsonb_typeof(a -> 'id') <> 'null' then
      select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into egare from jsonb_array_elements(bew) with ordinality z(x, o)
       where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'typ') = 'string' and x ->> 'typ' = 'verbrauch';
      zeilen := case when jsonb_array_length(egare) > 0 then egare when jsonb_typeof(vbs) = 'array' then vbs else '[]'::jsonb end;
      sv_k := '{}'; sv_v := '{}';
      for v in select x from jsonb_array_elements(zeilen) with ordinality z(x, o) order by o loop
        continue when jsonb_typeof(v) <> 'object' or v -> 'storniert' = 'true'::jsonb or (v -> 'artikelId') is distinct from (a -> 'id');
        m := public._mat_vb_zahl(v -> 'menge');
        continue when m is null or m <= 0;
        s := case when jsonb_typeof(v -> 'schicht') in ('object', 'array') then v -> 'schicht' else v end;
        k := coalesce(nullif(btrim(public._mat_js_s(s -> 'baustelle'), E' \t\n\r\f\v'), ''), '—');
        i := array_position(sv_k, k);
        if i is null then sv_k := sv_k || k; sv_v := sv_v || public._mat_r2(m);
        else sv_v[i] := public._mat_r2(sv_v[i] + m); end if;
      end loop;
      for j in 1..coalesce(cardinality(sv_k), 0) loop
        i := array_position(je_k, sv_k[j]);
        if i is null then i := array_position(je_n, lower(public._uk_js_clean(sv_k[j]))); end if;
        continue when i is null;
        dehors := greatest(0, je_v[i]);
        eff := least(sv_v[j], dehors);
        if eff > 0 then je_v[i] := je_v[i] - eff; end if;
      end loop;
    end if;

    for j in 1..coalesce(cardinality(je_k), 0) loop
      menge := public._mat_r2(greatest(0, je_v[j]));
      continue when not (menge > 0);
      bs := je_k[j];
      -- ende : le dernier jour planifié du titre, 23:59:59 à Berlin
      v_ende := null;
      if je_n[j] <> '' and je_n[j] <> '—' then
        i := array_position(ende_k, je_n[j]);
        if i is not null then v_ende := (ende_d[i] + time '23:59:59') at time zone 'Europe/Berlin'; end if;
      end if;
      -- offeneRueckgabeMenge (en Prüfung)
      select public._mat_r2(coalesce(sum(coalesce(public._mat_menge(r -> 'menge'), 0)), 0)) into inpr
        from jsonb_array_elements(rgs) r
       where jsonb_typeof(r) = 'object' and r -> 'status' = '"pruefung"'::jsonb
         and (not public._uk_js_wahr(a -> 'id') or (r -> 'artikelId') = (a -> 'id'))
         and public._mat_norm(r -> 'baustelle') = je_n[j];
      inpr := least(menge, inpr);
      -- seitFuerMenge sur les Ausgaben de la position (ts non vide, ni storniert ni fehlgeschlagen)
      seit := null; rest := public._mat_r2(menge);
      if rest > 0 then
        for b in select x from jsonb_array_elements(bew) with ordinality z(x, o)
                  where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (a -> 'id')
                    and x -> 'typ' = '"ausgabe"'::jsonb and public._uk_js_wahr(x -> 'ts')
                    and lower(public._uk_js_clean(coalesce(nullif(public._uk_js_clean(public._mat_js_s(x -> 'baustelle')), ''), '—'))) = je_n[j]
                    and not public._uk_js_wahr(x -> 'storniert') and not public._uk_js_wahr(x -> 'fehlgeschlagen')
                  order by public._mat_js_s(x -> 'ts') collate "C" desc, o loop
          seit := public._mat_js_s(b -> 'ts');
          rest := public._mat_r2(rest - coalesce(public._mat_menge(b -> 'menge'), 0));
          exit when rest <= 0;
        end loop;
      end if;
      einsatz := v_ende is not null and v_ende < p_jetzt;
      zulange := seit is not null and public._mat_aelter(seit, p_jetzt, 7);
      select min(public._uk_js_clean(public._mat_js_s(x -> 'baustelleEntfallenAm')) collate "C") into entf
        from jsonb_array_elements(bew) x
       where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (a -> 'id')
         and x -> 'typ' = '"ausgabe"'::jsonb and public._uk_js_wahr(x -> 'ts')
         and lower(public._uk_js_clean(coalesce(nullif(public._uk_js_clean(public._mat_js_s(x -> 'baustelle')), ''), '—'))) = je_n[j]
         and public._uk_js_clean(public._mat_js_s(x -> 'baustelleEntfallenAm')) <> '';
      ueber := einsatz or zulange or (entf is not null and public._mat_aelter(entf, p_jetzt, 7));
      faellig := public._mat_r2(menge - inpr);   -- lot T6a-bis : la quantité due de la position (la ligne de la règle)
      art_t := case when a ? 'id' then case when jsonb_typeof(a -> 'id') = 'null' then 'null' else public._mat_js_s(a -> 'id') end else 'undefined' end;   -- lot T6a-bis : l'id de la règle (basis), pour le banc de parité
      basis := 'material-rg-faellig:' || art_t || ':' || regexp_replace(lower(bs), '\s+', '-', 'g') || ':'   -- lot T6a-bis : l'id de la règle (basis), pour le banc de parité
               || coalesce(nullif(left(coalesce(seit, ''), 10), ''), 'ohne-datum');   -- lot T6a-bis : l'id de la règle (basis), pour le banc de parité
      o_basis := basis; o_faellig := faellig; o_seit := seit; o_einsatz := einsatz; o_entf := entf; o_ueber := ueber;   -- lot T6a-bis
      return next;   -- lot T6a-bis
    end loop;   -- lot T6a-bis
  end loop;   -- lot T6a-bis
end $$;
revoke all on function public._mat_rg_positionen(jsonb, jsonb, jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ② la clé
create or replace function public.netz_material_lage_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'netz:material_lage_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_material_lage_an() from public, anon, authenticated;
grant execute on function public.netz_material_lage_an() to service_role;

-- ③ la lecture pour la Steuerung « Signal » (Leitung) : des nombres seulement
create or replace function public.netz_signal_regler_material_lage()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
  v_jetzt timestamptz := now();
  v_roh text; v_m jsonb; v_index jsonb; v_wochen jsonb := '[]'::jsonb; v_w jsonb; v_tag text;
  r record; n int; e int; v_out jsonb := '[]'::jsonb;
begin
  if not public.netz_material_lage_an() then
    raise exception 'Die Rückgabe-Lage ist ausgeschaltet (netz:material_lage_1204)' using errcode = '55000';
  end if;
  v_wer := public.netz_signal_regler_leitung();   -- 55000 (zwilling:signal_regler_1204 AUS) puis 42501 (pas la Leitung)
  select s.value into v_roh from public.app_state s where s.key = 'state:material';
  begin v_m := v_roh::jsonb; exception when others then return jsonb_build_object('gelesen', false); end;
  if jsonb_typeof(v_m) is distinct from 'object' or jsonb_typeof(v_m -> 'inventar') is distinct from 'array' then
    return jsonb_build_object('gelesen', false);
  end if;
  -- les semaines du plan, lues comme material_rueckgabe_fuehren (20261130194100)
  select s.value into v_roh from public.app_state s where s.key = 'plan:index';
  begin v_index := v_roh::jsonb; exception when others then return jsonb_build_object('gelesen', false); end;
  if jsonb_typeof(v_index) = 'array' then
    for v_tag in select x #>> '{}' from jsonb_array_elements(v_index) x where jsonb_typeof(x) in ('string', 'number') loop
      select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_tag;
      continue when v_roh is null;
      begin v_w := v_roh::jsonb; exception when others then return jsonb_build_object('gelesen', false); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wochen := v_wochen || jsonb_build_array(v_w);
    end loop;
  end if;
  for r in select * from public._mat_rg_positionen(v_m, v_wochen, '[]'::jsonb, v_jetzt) p where p.o_faellig > 0 loop
    -- les jours au sens du radar : le plus grand N tel que _mat_aelter(seit, maintenant, N) (« älter als N Tage »)
    n := null;
    if r.o_seit is not null and public._mat_js_instant(r.o_seit) is not null then
      n := greatest(-1, floor(extract(epoch from (v_jetzt - public._mat_js_instant(r.o_seit))) / 86400)::int + 1);
      while n >= 0 and not public._mat_aelter(r.o_seit, v_jetzt, n) loop n := n - 1; end loop;
      while public._mat_aelter(r.o_seit, v_jetzt, n + 1) loop n := n + 1; end loop;
    end if;
    e := null;
    if r.o_entf is not null and public._mat_js_instant(r.o_entf) is not null then
      e := greatest(-1, floor(extract(epoch from (v_jetzt - public._mat_js_instant(r.o_entf))) / 86400)::int + 1);
      while e >= 0 and not public._mat_aelter(r.o_entf, v_jetzt, e) loop e := e - 1; end loop;
      while public._mat_aelter(r.o_entf, v_jetzt, e + 1) loop e := e + 1; end loop;
    end if;
    v_out := v_out || jsonb_build_array(jsonb_build_object('tage', n, 'einsatz_beendet', r.o_einsatz, 'entfallen_tage', e, 'faellig', r.o_ueber));
  end loop;
  return jsonb_build_object('gelesen', true, 'heute', (v_jetzt at time zone 'Europe/Berlin')::date,
    'faelle', coalesce((select jsonb_agg(x order by (x ->> 'tage')::int desc nulls last, x::text) from jsonb_array_elements(v_out) x), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_signal_regler_material_lage() from public, anon;
grant execute on function public.netz_signal_regler_material_lage() to authenticated;
