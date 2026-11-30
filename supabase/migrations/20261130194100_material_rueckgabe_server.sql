-- =============================================================================
-- VAGUE 3 · F2 point 4 (30.11.2026) — C14 : « Material-Rückgabe fällig » MENÉ PAR LE SERVEUR
-- (famille material-rueckgabe), passation par waechter_uhr.uebernommen comme 20261130161100,
-- SOUS L'INTERRUPTEUR read_from["material:rueckgabe_server_1130"] (AUS : rien ne change).
-- =============================================================================
-- CONSTAT (train53, prod lue en agrégats le 30.11) : la relance « Rückgabe fällig » (au porteur ma:<id> et à
--  dispo:material) ne naît que dans MaterialWaechter.jsx, monté dans le shell Dispo : personne à l'écran,
--  aucune relance. waechter_uhr.aktiv = true, uebernommen = {ks-beleg-mahnung, uk-bedarf} ; 1 cloche
--  material_rueckgabe_faellig active en prod (77 en tout) ; state:material = 25 mouvements (ausgabe 13,
--  rueckgabe 12), 25 articles, 1 Rückgabe ; aucune verbrauchsart renseignée.
--
-- CE QUE FAIT CETTE MIGRATION (rien ne change à la pose : clé absente, famille hors de uebernommen) :
--  ① public._mat_rg_soll(p_m, p_wochen, p_ma, p_jetzt, p_ruht) : la RÈGLE, pure, traduite de
--     material/logic.js#offeneRueckgaben (artikelStand, solde Verbrauch des consommables, baustelleEnden,
--     seitFuerMenge, offeneRueckgabeMenge, aelterAlsTage, S77 baustelleEntfallen), de la colle de
--     MaterialWaechter.jsx (traegerVon : traegerAnteile/verteilungRejeu/einheitTraeger, l'id du mouvement
--     d'abord, le nom dans les Stammdaten ensuite) et de notifications/ereignisse.js
--     #rueckgabeFaelligNotifikationen (+ rueckgabeFaelligBasis, materialRueckgabeFaelligNotif) ; C4 :
--     tagesbericht/vorratRuhe.js#ruheMeldungen (la cloche :dispo se tait quand la famille
--     material_rueckgabe_ueberfaellig est au repos). MÊMES ids (material-rg-faellig:<art>:<bs>:<jour>:ma:<id> /
--     :dispo), mêmes destinataires, titres, textes, ziel, priorité.
--  ② public._mat_rg_dispo_ruht(p_jetzt) : le calcul de _fz_tuev_leitung_ruht (20261130020000) pour la famille
--     material_rueckgabe_ueberfaellig.
--  ③ public.material_rueckgabe_fuehren(p_jetzt) : lit state:material, plan:index + plan:week:*, app:stammdaten ;
--     mêmes gardes que la sentinelle (inventaire ou personnel vides : ni émission ni retrait) ; écrit comme
--     glocke_senden (un avis par compte de glocke_empfaenger ; un ma:<id> sans compte est dévié vers
--     dispo:verwaltung « ohne App-Konto », même texte, même daten) ; garde 1064 (une ligne retirée ne revit
--     pas à l'identique quand glocke:keine_auferstehung_1064 = an) ; retire (zurueckgezogen_am, jamais de
--     DELETE) les material-rg-faellig:* qui ne sont plus dues, comme raeumeAuf. Sans la clé : {lauf: "aus"}.
--  ④ waechter_uhr_ticken() : corps de PRODUCTION (md5 prosrc bf334636a1653cadfde84417d2a5dec6 = 20261130131000)
--     + une étape ⑦ qui appelle ③ SEULEMENT si 'material-rueckgabe' figure dans uebernommen.
--  ⑤ les deux CHECK de waechter_uhr admettent la famille 'material-rueckgabe'.
-- LE NAVIGATEUR (MaterialWaechter.jsx) se tait pour CETTE famille exactement quand la clé est AN ET que
--  serverFuehrt(stand, 'material-rueckgabe') : jamais deux porteurs. Les autres familles de la sentinelle
--  (Mindestbestand, Material übernommen, Material geplant) restent au navigateur.
-- LA PASSATION (geste de M3, après la mesure de parité en prod, voir la fiche) :
--   update public.app_config set value = value || '{"material:rueckgabe_server_1130":"an"}'::jsonb where key = 'read_from';
--   update public.waechter_uhr set uebernommen = uebernommen || array['material-rueckgabe'] where id = 1
--      and not ('material-rueckgabe' = any (uebernommen));
-- DROITS : ①②③ SECURITY DEFINER, search_path '', exécutables par PERSONNE (seul le tick les appelle) ;
--  waechter_uhr_ticken : droits réémis à l'identique. Aucun DELETE. Rejouable (create or replace ; CHECK
--  recréés à l'identique).
-- ROLLBACK : supabase/rollback/20261130194100_material_rueckgabe_server_inverse.sql
-- Fiche : docs/schalter/material-rueckgabe-server-1130.md
-- Banc : src/__tests__/audit-l6/v3-f2-material-rueckgabe-server-pglite.test.js (parité avec le JS, passation)
-- =============================================================================

-- ------------------------------------------------------------
-- Les aides (la sémantique JS ; s'appuient sur _uk_js_clean / _uk_js_wahr de 20261108250800)
-- ------------------------------------------------------------
-- String(x ?? "") d'une valeur JSON
create or replace function public._mat_js_s(p jsonb)
returns text language sql immutable set search_path = '' as $$
  select case jsonb_typeof(p)
           when 'string' then p #>> '{}'
           when 'number' then case when (p #>> '{}')::float8 = 0 then '0' else ((p #>> '{}')::float8)::text end
           when 'boolean' then p #>> '{}'
           when 'object' then '[object Object]'
           when 'array' then p::text
           else '' end;
$$;
-- material/logic.js#normName : trim, minuscules, espaces compactés
create or replace function public._mat_norm(p jsonb)
returns text language sql immutable set search_path = '' as $$
  select lower(public._uk_js_clean(public._mat_js_s(p)));
$$;
-- material/logic.js#mengeZahl : le nombre en tête d'une quantité libre (« 2 Rollen » → 2 ; « 1.250 » → 1250)
create or replace function public._mat_menge(p jsonb)
returns float8 language plpgsql immutable set search_path = '' as $$
declare t text; z text;
begin
  if p is null or jsonb_typeof(p) = 'null' or (jsonb_typeof(p) = 'string' and p #>> '{}' = '') then return null; end if;
  t := public._mat_js_s(p);
  t := regexp_replace(t, '(\d)\.(?=\d{3}(?!\d))', '\1', 'g');
  t := replace(t, ',', '.');
  z := substring(t from '-?\d+(?:\.\d+)?');
  if z is null then return null; end if;
  return z::float8;
end $$;
-- Math.round(x * 100) / 100
create or replace function public._mat_r2(p float8)
returns float8 language sql immutable set search_path = '' as $$
  select floor(p * 100 + 0.5) / 100;
$$;
-- new Date(chaîne) d'un horodatage (ISO avec Z/décalage ; date seule = minuit UTC ; sans décalage = heure de Berlin)
create or replace function public._mat_js_instant(p text)
returns timestamptz language plpgsql immutable set search_path = '' as $$
begin
  if p is null then return null; end if;
  if p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then return (p || 'T00:00:00Z')::timestamptz; end if;
  if p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?(Z|[+-][0-9]{2}:?[0-9]{2})$' then return p::timestamptz; end if;
  if p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?$' then return p::timestamp at time zone 'Europe/Berlin'; end if;
  return null;
exception when others then return null;
end $$;
-- material/logic.js#aelterAlsTage : l'instant avancé de n jours CALENDAIRES de Berlin (même heure murale) est passé
create or replace function public._mat_aelter(p text, p_jetzt timestamptz, p_tage int)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce((((public._mat_js_instant(p) at time zone 'Europe/Berlin') + make_interval(days => p_tage)) at time zone 'Europe/Berlin') < p_jetzt, false);
$$;
-- verbrauchsart.js#zahl : Number(String(v).replace(",", ".")), fini, sinon null
create or replace function public._mat_vb_zahl(p jsonb)
returns float8 language plpgsql immutable set search_path = '' as $$
declare t text;
begin
  if p is null or jsonb_typeof(p) = 'null' or (jsonb_typeof(p) = 'string' and p #>> '{}' = '') then return null; end if;
  if jsonb_typeof(p) = 'number' then return (p #>> '{}')::float8; end if;
  if jsonb_typeof(p) = 'boolean' then return case when (p #>> '{}')::boolean then 1 else 0 end; end if;
  t := btrim(regexp_replace(public._mat_js_s(p), ',', '.'), E' \t\n\r\f\v');
  if t = '' then return 0; end if;
  if t !~ '^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?$' then return null; end if;
  return t::float8;
exception when others then return null;
end $$;

-- ------------------------------------------------------------
-- ① LA RÈGLE
-- ------------------------------------------------------------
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
      for d in 0..6 loop
        tg := case when jsonb_typeof(blk -> 'days') = 'array' then blk -> 'days' -> d end;
        continue when tg is null or jsonb_typeof(tg) <> 'object';
        continue when not (public._uk_js_wahr(tg -> 'uhrzeit') or public._uk_js_wahr(tg -> 'kunde') or public._uk_js_wahr(tg -> 'anr')
                           or (jsonb_typeof(tg -> 'marken') = 'object' and coalesce(tg -> 'marken' -> 'geplant', 'null'::jsonb) in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb)));
        -- titelDesTages : clean(titles[d]) || titles.find(Boolean) || ""
        tit := case when jsonb_typeof(blk -> 'titles') = 'array' then blk -> 'titles' -> d end;
        if public._uk_js_clean(public._mat_js_s(tit)) <> '' then
          k := lower(public._uk_js_clean(public._mat_js_s(tit)));
        else
          select x into tit from jsonb_array_elements(case when jsonb_typeof(blk -> 'titles') = 'array' then blk -> 'titles' else '[]'::jsonb end) with ordinality z(x, o)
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

-- ------------------------------------------------------------
-- ② C4 : la famille material_rueckgabe_ueberfaellig est-elle au repos ? (calcul de _fz_tuev_leitung_ruht)
-- ------------------------------------------------------------
create or replace function public._mat_rg_dispo_ruht(p_jetzt timestamptz default now())
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
begin
  if not (public.tagesbericht_vorrat_an() and public.tagesbericht_vorrat_ruhe_an()) then
    return false;
  end if;
  if extract(isodow from v_heute) >= 6
     or v_heute = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])) then
    return false;
  end if;
  return exists (
    select 1
      from (select g.typ, g.funktion_id
              from public.tagesbericht_signale g
             where g.aktiv
            union all
            select d ->> 'typ', d ->> 'funktion_id'
              from jsonb_array_elements(public.tagesbericht_vorrat_standard()) d
             where not exists (select 1 from public.tagesbericht_signale g where g.typ = d ->> 'typ')) s
      join public.tagesbericht_funktionen f on f.id = s.funktion_id and f.archiviert_am is null
     where s.typ = 'material_rueckgabe_ueberfaellig'
       and s.typ = any (public.tagesbericht_vorrat_ruhe_familien())
       and not public.tagesbericht_vorrat_ist_lohn(s.typ)
       and exists (select 1
                     from public.tagesbericht_zuordnungen z
                     join public.profiles pr on pr.id = z.profil_id and coalesce(pr.aktiv, true)
                    where z.funktion_id = s.funktion_id and z.art = 'haupt' and z.archiviert_am is null
                      and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)));
exception when others then
  return false;   -- une pièce du Tagesbericht absente : le gestionnaire est prévenu (jamais moins de cloches)
end $$;
revoke all on function public._mat_rg_dispo_ruht(timestamptz) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ③ LE MENEUR
-- ------------------------------------------------------------
create or replace function public.material_rueckgabe_fuehren(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_roh text; v_m jsonb; v_index jsonb; v_wochen jsonb := '[]'::jsonb; v_w jsonb; v_tag text; v_sd jsonb;
  r record; e uuid; v_id uuid; v_n int; v_an text; v_text text; v_ziel jsonb; v_daten jsonb; v_wer text;
  v_soll text[] := '{}'; v_geschr int := 0; v_weg int := 0;
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  if not coalesce((select c.value ->> 'material:rueckgabe_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  select s.value into v_roh from public.app_state s where s.key = 'state:material';
  begin v_m := v_roh::jsonb; exception when others then return jsonb_build_object('lauf', 'fehler', 'grund', 'state:material illisible'); end;
  -- n°266 : jamais de balayage sur une source vide (inventaire ou personnel pas lus = rien)
  if jsonb_typeof(v_m) is distinct from 'object' or jsonb_typeof(v_m -> 'inventar') is distinct from 'array'
     or jsonb_array_length(v_m -> 'inventar') = 0 then
    return jsonb_build_object('lauf', 'leer', 'grund', 'inventar');
  end if;
  select s.value into v_roh from public.app_state s where s.key = 'app:stammdaten';
  begin v_sd := v_roh::jsonb; exception when others then v_sd := null; end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' or jsonb_array_length(v_sd -> 'mitarbeiter') = 0 then
    return jsonb_build_object('lauf', 'leer', 'grund', 'mitarbeiter');
  end if;
  select s.value into v_roh from public.app_state s where s.key = 'plan:index';
  begin v_index := v_roh::jsonb; exception when others then return jsonb_build_object('lauf', 'fehler', 'grund', 'plan:index illisible'); end;
  if jsonb_typeof(v_index) = 'array' then
    for v_tag in select x #>> '{}' from jsonb_array_elements(v_index) x where jsonb_typeof(x) in ('string', 'number') loop
      select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_tag;
      continue when v_roh is null;
      begin v_w := v_roh::jsonb; exception when others then
        return jsonb_build_object('lauf', 'fehler', 'grund', 'plan:week:' || v_tag || ' illisible'); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wochen := v_wochen || jsonb_build_array(v_w);
    end loop;
  end if;

  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  for r in select * from public._mat_rg_soll(v_m, v_wochen, v_sd -> 'mitarbeiter', p_jetzt, public._mat_rg_dispo_ruht(p_jetzt)) loop
    v_soll := v_soll || r.o_quelle;
    v_an := r.o_an; v_text := r.o_text; v_ziel := r.o_ziel; v_daten := null; v_n := 0;
    <<zustellung>>
    loop
      for e in select public.glocke_empfaenger(v_an) loop
        v_n := v_n + 1; v_id := null;
        insert into public.notifications as n
          (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
        values (e, v_an, 'material_rueckgabe_faellig', r.o_prio::public.notification_prioritaet, r.o_titel, v_text, v_ziel, v_daten, r.o_quelle, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null
        do update set
          an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
          titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
          deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
          created_at = now(), gelesen_am = null, bestaetigt_am = null,
          abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
          push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
          push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
        where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
              is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                                excluded.ziel, excluded.daten, excluded.deadline)
           or (n.zurueckgezogen_am is not null and not v_1064)   -- n°1064 : pas de résurrection à l'identique
        returning n.id into v_id;
        if v_id is not null then v_geschr := v_geschr + 1; end if;
      end loop;
      -- comme glocke_senden (W2 27.10) : un ma:<id> sans compte va à la Verwaltung, « ohne App-Konto »
      exit zustellung when v_n > 0 or v_an not like 'ma:%' or v_daten is not null;
      select m.name into v_wer from public.mitarbeiter m
       where m.id = public.ma_von_source(substr(v_an, 4)) and m.deleted_at is null;
      v_daten := jsonb_build_object('umgeleitet_von', v_an, 'ohne_konto', true);
      v_text := left(coalesce(nullif(v_wer, ''), substr(v_an, 4)) || ' · ohne App-Konto — ' || coalesce(v_text, r.o_titel), 2000);
      v_ziel := jsonb_build_object('view', 'dokumente');
      v_an := 'dispo:verwaltung'; v_wer := null;
    end loop zustellung;
  end loop;

  -- la sortie (§11.1, raeumeAuf) : ce que la règle n'émet plus est retiré, jamais effacé
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'material_rueckgabe_faellig'
     and n.quelle_id like 'material-rg-faellig:%'
     and n.zurueckgezogen_am is null
     and not (n.quelle_id = any (v_soll));
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', cardinality(v_soll), 'geschrieben', v_geschr,
    'zurueckgezogen', v_weg, 'wochen', jsonb_array_length(v_wochen));
end $$;
revoke all on function public.material_rueckgabe_fuehren(timestamptz) from public, anon, authenticated, service_role;
comment on function public.material_rueckgabe_fuehren(timestamptz) is
  'Vague 3 F2 (30.11.2026, C14) : « Material-Rückgabe fällig » mené par le serveur (règle de MaterialWaechter). Appelée par waechter_uhr_ticken (étape 7) si material-rueckgabe est dans uebernommen ; interrupteur read_from["material:rueckgabe_server_1130"], AUS par défaut.';

-- ------------------------------------------------------------
-- ⑤ les CHECK admettent la famille
-- ------------------------------------------------------------
alter table public.waechter_uhr drop constraint if exists waechter_uhr_nur_gefuehrte;
alter table public.waechter_uhr add constraint waechter_uhr_nur_gefuehrte
  check (uebernommen <@ array['ks-beleg-mahnung', 'uk-bedarf', 'material-rueckgabe']::text[]);
alter table public.waechter_uhr drop constraint if exists waechter_uhr_familien;
alter table public.waechter_uhr add constraint waechter_uhr_familien
  check (uebernommen <@ array['ks-beleg-mahnung', 'uk-bedarf', 'uk-leerstand', 'uk-freigabe', 'material-rueckgabe']::text[]);

-- ------------------------------------------------------------
-- ④ le tick : corps de production + l'étape ⑦
-- ------------------------------------------------------------
create or replace function public.waechter_uhr_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u       public.waechter_uhr%rowtype;
  zahlen  jsonb := '{}'::jsonb;
  ok      boolean := true;
  n       int;
  j       jsonb;
begin
  update public.waechter_uhr set letzter_tick = now() where id = 1 returning * into u;
  if not found then
    return 'kein_zustand';
  end if;
  if not u.aktiv then
    return 'aus';
  end if;

  -- ① Die Dokumente, die ablaufen. Sie legt die Erinnerungen an, die ②
  --    danach eskaliert — in dieser Reihenfolge, sonst eskaliert ② eine
  --    Erinnerung, die ① im selben Lauf erst erzeugt hätte.
  if pg_catalog.to_regprocedure('public.dokumente_ablauf_pruefen()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehlt');
  else
    begin
      execute 'select public.dokumente_ablauf_pruefen()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ② Die Eskalation der Erinnerungen (Tankbeleg, Dokument-Ablauf,
  --    Bestätigung, Leistungsnachweis). Stufe 1 → Empfänger und Einsatzplaner,
  --    Stufe 2 → die Eskalations-Rolle, dann ist die Erinnerung zu Ende.
  if pg_catalog.to_regprocedure('public.erinnerungen_verarbeiten()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehlt');
  else
    begin
      execute 'select public.erinnerungen_verarbeiten()' into n;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', n);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ③ Die Partitionen des Journals. Keine Glocke — aber ohne sie verliert die
  --    Maschine irgendwann ihre Spur, und eine Glocke ohne Spur ist kein
  --    Fortschritt.
  if pg_catalog.to_regprocedure('public.event_log_partitionen_vorbereiten(integer)') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehlt');
  else
    begin
      execute 'select public.event_log_partitionen_vorbereiten(3)';
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'ok');
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ④ 08.11.2026 (B.k5, 250500) : die Tankbeleg-Mahnung — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser, und der Server
  --    schweigt: nie beide (waechterUhr.js#serverFuehrt).
  if 'ks-beleg-mahnung' = any (u.uebernommen) then
    begin
      execute 'select public.ks_beleg_mahnungen_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ⑤ 08.11.2026 (B.k5, 250800) : der Unterkunft-Bedarf — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser (UnterkunftWaechter),
  --    und der Server schweigt.
  if 'uk-bedarf' = any (u.uebernommen) then
    begin
      execute 'select public.uk_bedarf_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ⑥ 30.11.2026 (L7, C43) : l'escalade des Aufgaben restées sans réponse 24 h (la règle de
  --    KoordinationWaechter, mot pour mot). La fonction lit SON interrupteur
  --    read_from["koordination:eskalation_server_1130"] ; éteint, elle rend {lauf:"aus"} sans rien
  --    écrire, et le navigateur garde la famille comme avant. Allumé, le navigateur se tait
  --    (KoordinationWaechter) : jamais deux émetteurs pour la même cloche.
  if pg_catalog.to_regprocedure('public.aufgabe_eskalation_fuehren(timestamp with time zone)') is not null then
    begin
      execute 'select public.aufgabe_eskalation_fuehren(now())' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('aufgabe_eskalation', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('aufgabe_eskalation', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ⑦ 30.11.2026 (vague 3 F2, C14) : « Material-Rückgabe fällig » — NUR wenn der Server die
  --    Familie führt (uebernommen) ; la fonction lit en plus read_from["material:rueckgabe_server_1130"]
  --    (éteint : {lauf:"aus"}, rien écrit). Le navigateur (MaterialWaechter) se tait exactement quand
  --    les deux tiennent.
  if 'material-rueckgabe' = any (u.uebernommen)
     and pg_catalog.to_regprocedure('public.material_rueckgabe_fuehren(timestamp with time zone)') is not null then
    begin
      execute 'select public.material_rueckgabe_fuehren(now())' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('material_rueckgabe', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('material_rueckgabe', 'fehler: ' || sqlerrm);
    end;
  end if;

  update public.waechter_uhr
     set letzter_lauf = now(),
         letzter_lauf_ok = ok,
         letzter_grund = case when ok then null else 'aufgabe_fehlgeschlagen' end,
         letzte_zahlen = zahlen,
         geaendert_am = now()
   where id = 1;
  return case when ok then 'gelaufen' else 'teilweise' end;
end $$;
revoke execute on function public.waechter_uhr_ticken() from public, anon, authenticated, service_role;

revoke all on function public._mat_js_s(jsonb) from public, anon, authenticated, service_role;
revoke all on function public._mat_norm(jsonb) from public, anon, authenticated, service_role;
revoke all on function public._mat_menge(jsonb) from public, anon, authenticated, service_role;
revoke all on function public._mat_r2(float8) from public, anon, authenticated, service_role;
revoke all on function public._mat_js_instant(text) from public, anon, authenticated, service_role;
revoke all on function public._mat_aelter(text, timestamptz, int) from public, anon, authenticated, service_role;
revoke all on function public._mat_vb_zahl(jsonb) from public, anon, authenticated, service_role;
