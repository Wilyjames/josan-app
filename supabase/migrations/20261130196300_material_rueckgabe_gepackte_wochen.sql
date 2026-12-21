-- =============================================================================
-- 20261130196300 · M3 vague 4 G1, 30.11.2026 · C14 — « Material-Rückgabe fällig » : LE SERVEUR LIT LES SEMAINES
--   STOCKÉES (forme packWeek), comme le navigateur les lit après unpackWeek. Écart de règle corrigé (correctif pur :
--   la famille reste sous material:rueckgabe_server_1130 et waechter_uhr.uebernommen, AUS en prod).
-- =============================================================================
-- CONSTAT (prod, 30.11.2026, lecture seule, comptes et catégories seulement ; aucune valeur gardée) :
--  · 11:11Z (CMP-PAIE, C14) : soll serveur 0, 1 cloche active du navigateur, vers ma:, née le 29.11 à 01:34Z, jour de
--    sortie 27.11 dans l'id. Les 6 copies :dispo nées avec elle ont été retirées par la sentinelle le 29.11 à 23:01Z
--    (C4, la famille au repos : dispo_ruht = vrai) ; la copie :ma est restée — la sentinelle la VEUT encore.
--  · règle du navigateur rejouée en node sur les données prod (offeneRueckgaben + rueckgabeFaelligNotifikationen, semaines
--    lues comme l'app : unpackWeek) : la position est dehors, son Einsatz est fini (ende < maintenant) → la cloche :ma
--    est DUE ; aucune donnée (state:material, plan:index, plan:week:*, app:stammdaten) n'a bougé depuis sa naissance.
--    Ce n'est donc PAS une cloche périmée : la sentinelle ne la retirera pas.
--  · règle serveur : _mat_rg_soll (corps prod 194100, md5 prosrc 29dc401fff4fd2ac652244bc4632273f) lit « days » et
--    « titles » ; or les 155 blocs des 11 semaines stockées n'ont que la forme packWeek (a, d, e, m, p, rn, sp, t, zl).
--    Aucun jour n'est vu planifié → aucune fin de chantier → « Einsatz beendet » ne tombe jamais au serveur.
--  · preuve : la MÊME fonction prod, nourrie des semaines dépliées en SQL, rend 1 cloche — exactement la cloche active
--    (:ma ; :dispo au repos) ; nourrie de la forme stockée, 0.
-- CORRECTIF : create or replace de public._mat_rg_soll, CORPS DE DÉPART = CORPS PROD (29dc401f, 194100). Seul changement,
--  dans la lecture des semaines (baustelleEnden) : un bloc sans « days » est lu dans sa forme stockée — titres « t »,
--  jour « d[j] » = [uhrzeit, kunde, anr, …, marken (index 15)] (lib/woche.js unpackWeek) ; « titles » / « days », quand
--  ils sont là (bancs, forme dépliée), gardent la priorité. tagGeplant, titelDesTages, le reste de la règle : inchangés.
-- EFFET PROD À LA POSE : aucun (material_rueckgabe_fuehren rend {lauf:"aus"} tant que la clé est absente). À la passation
--  (clé AN + 'material-rueckgabe' dans uebernommen), la mesure de parité attendue : nur_browser 0, nur_server 0.
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path '' ; revoke all from public, anon, authenticated,
--  service_role). Aucun DELETE, aucun DROP. Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select md5(prosrc) from pg_proc where proname = '_mat_rg_soll';
--  attendu AVANT : 29dc401fff4fd2ac652244bc4632273f ; APRÈS : dc3c8431eb640d7dc61284f17de94728. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130196300_material_rueckgabe_gepackte_wochen_inverse.sql.
-- BANC : src/__tests__/audit-l6/v3-f2-material-rueckgabe-server-pglite.test.js (semaines stockées : parité avec le JS).
-- =============================================================================
create or replace function public._mat_rg_soll(p_m jsonb, p_wochen jsonb, p_ma jsonb, p_jetzt timestamptz default now(), p_ruht boolean default false)
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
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
      continue when not ueber;
      faellig := public._mat_r2(menge - inpr);
      continue when faellig <= 0;
      art_t := case when a ? 'id' then case when jsonb_typeof(a -> 'id') = 'null' then 'null' else public._mat_js_s(a -> 'id') end else 'undefined' end;
      basis := 'material-rg-faellig:' || art_t || ':' || regexp_replace(lower(bs), '\s+', '-', 'g') || ':'
               || coalesce(nullif(left(coalesce(seit, ''), 10), ''), 'ohne-datum');
      name_t := case when public._uk_js_wahr(a -> 'name') then public._mat_js_s(a -> 'name') else 'Material' end;
      if einsatz then
        -- traegerAnteile : le rejeu chronologique des porteurs de la position
        sk := '{}'; sv := '{}'; lk := '{}'; lts := '{}'; lb := '{}';
        for b in select x from jsonb_array_elements(bew) with ordinality z(x, o)
                  where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (a -> 'id')
                    and public._mat_norm(x -> 'baustelle') = je_n[j]
                  order by public._mat_js_s(x -> 'ts') collate "C", o loop
          continue when public._uk_js_wahr(b -> 'storniert') or public._uk_js_wahr(b -> 'fehlgeschlagen');
          m := coalesce(public._mat_menge(b -> 'menge'), 0);
          if not (jsonb_typeof(b -> 'typ') = 'string' and b ->> 'typ' in ('rueckgabe', 'verlust', 'schaden')) then
            wer := public._uk_js_clean(public._mat_js_s(b -> 'empfaenger'));
            continue when wer = '';
            k := lower(wer);
            i := array_position(sk, k);
            if i is null then sk := sk || k; sv := sv || public._mat_r2(m); else sv[i] := public._mat_r2(sv[i] + m); end if;
            if b -> 'typ' = '"ausgabe"'::jsonb then
              i := array_position(lk, k);
              if i is null then lk := lk || k; lts := lts || public._mat_js_s(b -> 'ts'); lb := lb || b;
              else lts[i] := public._mat_js_s(b -> 'ts'); lb[i] := b; end if;
            end if;
            continue;
          end if;
          if b ->> 'typ' <> 'rueckgabe' then
            k0 := lower(public._uk_js_clean(public._mat_js_s(b -> 'empfaenger')));
          else
            ref := case when public._uk_js_wahr(b -> 'stornoVon') then b -> 'stornoVon'
                        when public._uk_js_wahr(b -> 'fehlschlagVon') then b -> 'fehlschlagVon'
                        when public._uk_js_wahr(b -> 'annahmeVon') then b -> 'annahmeVon' end;
            if ref is not null then
              refb := null;
              select x into refb from jsonb_array_elements(bew) with ordinality z(x, o)
               where jsonb_typeof(x) = 'object' and x -> 'id' = ref order by o desc limit 1;
              continue when refb is not null and (public._uk_js_wahr(refb -> 'storniert') or public._uk_js_wahr(refb -> 'fehlgeschlagen'));
            else
              continue when b -> 'quelle' in ('"storno"'::jsonb, '"fehlschlag"'::jsonb);
            end if;
            halter := null;
            if b -> 'einheitNr' is not null and jsonb_typeof(b -> 'einheitNr') <> 'null'
               and public._uk_js_zahl(b -> 'einheitNr') > 0 then
              select x into halter from jsonb_array_elements(bew) with ordinality z(x, o)
               where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (b -> 'artikelId')
                 and public._uk_js_zahl(x -> 'einheitNr') = public._uk_js_zahl(b -> 'einheitNr')
                 and x -> 'typ' = '"ausgabe"'::jsonb and public._uk_js_wahr(x -> 'ts')
                 and (b -> 'ts' is null or jsonb_typeof(b -> 'ts') = 'null'
                      or public._mat_js_s(x -> 'ts') collate "C" <= public._mat_js_s(b -> 'ts') collate "C")
               order by public._mat_js_s(x -> 'ts') collate "C" desc, o limit 1;
            end if;
            wer := public._uk_js_clean(public._mat_js_s(case when halter is not null then halter -> 'empfaenger' else b -> 'wer' end));
            k0 := lower(wer);
          end if;
          -- entlasten(b, k0, m) : d'abord k0, puis les porteurs du dernier servi au premier
          select coalesce(array_agg(x.k order by x.ts collate "C" desc, x.o), '{}') into reihe
            from unnest(lk, lts) with ordinality x(k, ts, o);
          if k0 <> '' then reihe := k0 || array_remove(reihe, k0); end if;
          rest := m;
          foreach k in array reihe loop
            exit when rest <= 0;
            i := array_position(sk, k);
            s0 := coalesce(case when i is null then null else sv[i] end, 0);
            continue when s0 <= 0;
            ab := least(s0, rest);
            sv[i] := public._mat_r2(s0 - ab); rest := public._mat_r2(rest - ab);
          end loop;
        end loop;
        -- les parts : du dernier servi au premier, jusqu'à la quantité due
        rest := public._mat_r2(menge - inpr);
        for k, i in select x.k, x.o::int from unnest(lk, lts) with ordinality x(k, ts, o)
                     where coalesce(sv[array_position(sk, x.k)], 0) > 0
                     order by x.ts collate "C" desc, x.o loop
          exit when rest <= 0;
          teil := public._mat_r2(least(sv[array_position(sk, k)], rest));
          continue when teil <= 0;
          rest := public._mat_r2(rest - teil);
          b := lb[i];
          -- l'id du mouvement (empfaengerId), sinon le nom dans les Stammdaten (premier trouvé)
          aus_id := public._uk_js_clean(public._mat_js_s(b -> 'empfaengerId'));
          ma_id := null;
          if aus_id <> '' then ma_id := aus_id;
          elsif public._uk_js_clean(public._mat_js_s(b -> 'empfaenger')) <> '' then
            select x into ma_j from jsonb_array_elements(mas) with ordinality z(x, o)
             where jsonb_typeof(x) = 'object'
               and lower(public._uk_js_clean(public._mat_js_s(x -> 'name'))) = lower(public._uk_js_clean(public._mat_js_s(b -> 'empfaenger')))
             order by o limit 1;
            if ma_j is not null and public._uk_js_wahr(ma_j -> 'id') then ma_id := public._mat_js_s(ma_j -> 'id'); end if;
            ma_j := null;
          end if;
          continue when ma_id is null or ma_id = '';
          ids := ids || (basis || ':ma:' || ma_id); out_an := out_an || ('ma:' || ma_id);
          out_text := out_text || (name_t || ' · ' || public._uk_js_zahl_text(teil) || ' · ' || bs || ' — bitte ins Lager zurückbringen.');
          out_ziel := out_ziel || '{"tab": "material"}'::jsonb;
        end loop;
      end if;
      continue when p_ruht;   -- C4 : la cloche du gestionnaire se tait quand la famille est au repos
      motiv := case when einsatz then 'Einsatz beendet, Material noch draußen' else 'seit über 7 Tagen draußen (Einsatz läuft noch)' end;
      ids := ids || (basis || ':dispo'); out_an := out_an || 'dispo:material'::text;
      out_text := out_text || (name_t || ' · ' || public._uk_js_zahl_text(faellig) || ' · ' || bs || ' — ' || motiv || '. Zurückholen oder Träger anschreiben.');
      out_ziel := out_ziel || '{"view": "matverfolgung"}'::jsonb;
    end loop;
  end loop;

  -- un id deux fois : la dernière écriture gagne (sendeAlle écrit dans l'ordre)
  return query
    select x.an, x.id, 'wichtig'::text, 'Material-Rückgabe fällig'::text, x.t, x.z
      from unnest(ids, out_an, out_text, out_ziel) with ordinality x(id, an, t, z, o)
     where not exists (select 1 from unnest(ids) with ordinality y(id, o) where y.id = x.id and y.o > x.o)
     order by x.o;
end $$;
revoke all on function public._mat_rg_soll(jsonb, jsonb, jsonb, timestamptz, boolean) from public, anon, authenticated, service_role;
