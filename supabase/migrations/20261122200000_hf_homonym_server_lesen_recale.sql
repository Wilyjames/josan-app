-- =============================================================================
-- 20261122060000 · RECALAGE 22.11.2026 (M8, n°452) de 20261119200000 (HOTFIX 19.11.2026, M6) — corps
--   INCHANGÉS, seul l'horodatage change : le fichier du 19.11 n'a jamais été posé et arriverait derrière dix
--   migrations déjà dans la prod (dernière : 20261121130000). Vérifié sur 3208db2310 : aucune migration
--   postérieure à 20261107180000 ne redéfinit l'une des 8 fonctions ci-dessous ; la DERNIÈRE définition de
--   chacune est celle que nomme « ORIGINES » (le ROLLBACK en bas la reproduit mot pour mot), donc le delta
--   homonym s'applique tel quel. Clé ma:homonym_kein_namensrueckfall AUS en prod : rendu identique (banc).
-- (texte d'origine) homonym-server : la PART SERVEUR lit l'entrée de semaine
-- « <tag>_<maId> » de state:conf2 (et state:conf) sous A22 (ma:homonym_kein_namensrueckfall).
-- =============================================================================
-- CONSTAT : sous AN, le client écrit l'entrée NEUVE d'une semaine sous « <tag>_<maId> », avec `name` dedans
--   (homonymSchluessel.js wKeyFuerEintrag / nameFuerEintrag ; 20261119141500 ouvre cette écriture). Le client
--   la relit (src/lib/wochenEintrag.js, origin/m6/hf-homonym-lesen-1119 @36f5b3216a). Le serveur lisait
--   encore par le nom :
--   · bestaetigung_offen (→ bestaetigung_offen_anwesend, bestaetigung_erinnern,
--     bestaetigung_einsatzplanung_erinnern) : conf2[<tag>_<nom>] → une semaine confirmée reste « offen »,
--     la cloche de rappel part à tort ;
--   · conf_v1_ma_garde (trg_15y_conf_v1) : la v1 « <tag>_<nom> » juge conf2[<tag>_<nom>] → 42501 à tort ;
--   · conf2_vorbei_garde (trg_15y_conf2_vorbei) : la matérialisation de la v1 (materialisiereLegacy) cherche
--     conf[<clé conf2>] → sous la clé maId, la v1 écrite sous le nom n'est pas vue → « vorbei » à tort ;
--   · uebernahme_bestaetigungen, uebernahme_bestaetigungen_aenderungen, bestaetigungen_abweichende_gruppen,
--     kvs_bestaetigungen_paritaet : namens_schluessel tiré du suffixe → sous AN namens_schluessel = maId,
--     mitarbeiter_id nul (les policies ist_eigener_name ne rendent plus la ligne au MA).
-- LA RÈGLE (jumelle de wochenEintrag.js), SEULEMENT si read_from["ma:homonym_kein_namensrueckfall"] = "an" :
--   · maId connue : « <tag>_<maId> » (puis sa forme minuscule), puis « <tag>_<nom> » ; PAS de balayage ;
--   · maId inconnue : « <tag>_<nom> », puis la clé de CE jour dont l'entrée porte ce `name`.
--   (public.a22_wochen_eintrag_schluessel, NOUVELLE, immutable, fermée.)
--   La maId : bestaetigung_offen → celle de la cellule, sinon celle de la SEULE fiche vivante à ce nom (deux
--   fiches homonymes : pas de maId devinée) ; les gardes → celle de la SESSION (app_state_ma_akte), jamais le
--   nom porté par l'entrée ; la reprise → le suffixe de la clé quand l'entrée porte `name` (ma_von_source),
--   sinon le nom comme avant.
--   Reprise / parité : une entrée qui porte `name` compte sous namens_schluessel(name).
-- AUS (clé absente ou ≠ "an") : chaque corps rend EXACTEMENT ce qu'il rendait (le banc le compare).
-- NON CHANGÉ : state:wa / state:wa_ohne restent par le nom (A22 ne change pas leurs clés) ; kvs_bestaetigungen et
--   kvs_bestaetigungen_voll (aucune dérivation du nom : ils appellent la reprise et kv4_spiegeln) ; la cascade
--   de renommage (mitarbeiter_umbenennen) : elle ne réécrit pas le `name` d'une entrée « <tag>_<maId> » (signalé).
-- SIGNATURES, SECURITY DEFINER, search_path, droits : ceux des définitions d'origine, reposés à l'identique.
-- Aucune donnée, aucun DELETE, aucune table, aucun déclencheur touché.
-- ORIGINES : bestaetigung_offen 20261106150200 ; conf2_vorbei_garde et conf_v1_ma_garde 20261107180000 ;
--   uebernahme_bestaetigungen 20261031099520 (droits 20260912140000) ; uebernahme_bestaetigungen_aenderungen et
--   bestaetigungen_abweichende_gruppen 20261103176500 ; kvs_bestaetigungen_paritaet 20261026230900.
-- ALLUMAGE : poser ce fichier (staging, puis prod), avec 20261119141500 et le client @36f5b3216a, PUIS
--   update public.app_config set value = jsonb_set(value, '{ma:homonym_kein_namensrueckfall}', '"an"') where key = 'read_from';
-- ROLLBACK immédiat : la clé à « aus ». ROLLBACK complet : en bas du fichier (commenté, jamais joué).
-- BANC : src/__tests__/hf-homonym-server-1119/homonym-server-pglite.test.js (monde : toutes les migrations sauf ce fichier, puis lui)
--   et homonym-server-recale-inverse-pglite.test.js (md5 pg_get_functiondef avant / après / après l'inverse ; AUS identique).
-- INVERSE (recalage n°452) : supabase/rollback/20261122060000_hf_homonym_server_lesen_recale_inverse.sql (jamais posé ici).
-- =============================================================================

-- ⓪ La clé de l'entrée de semaine, règle A22 (appelée SEULEMENT sous AN) ------------------------
create or replace function public.a22_wochen_eintrag_schluessel(p_karte jsonb, p_tag text, p_name text, p_ma_id text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_karte is null or jsonb_typeof(p_karte) <> 'object' or coalesce(p_tag, '') = '' then null
    when nullif(btrim(coalesce(p_ma_id, '')), '') is not null then
      case when p_karte ? (p_tag || '_' || btrim(p_ma_id)) then p_tag || '_' || btrim(p_ma_id)
           when p_karte ? (p_tag || '_' || public.namens_schluessel(p_ma_id)) then p_tag || '_' || public.namens_schluessel(p_ma_id)
           when p_karte ? (p_tag || '_' || public.namens_schluessel(p_name)) then p_tag || '_' || public.namens_schluessel(p_name)
      end
    when p_karte ? (p_tag || '_' || public.namens_schluessel(p_name)) then p_tag || '_' || public.namens_schluessel(p_name)
    when public.namens_schluessel(p_name) = '' then null
    else (select min(e.key collate "C") from jsonb_each(p_karte) e
           where left(e.key, length(p_tag) + 1) = p_tag || '_'
             and jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value -> 'name') = 'string'
             and public.namens_schluessel(e.value ->> 'name') = public.namens_schluessel(p_name))
  end
$$;
revoke all on function public.a22_wochen_eintrag_schluessel(jsonb, text, text, text) from public, anon, authenticated;

-- ① bestaetigung_offen (origine 20261106150200) : même signature, même table rendue ----------------
create or replace function public.bestaetigung_offen(p_jetzt timestamptz, p_wa jsonb, p_conf2 jsonb, p_conf jsonb)
returns table (tag text, wk text, name text, ma_id text, beginn timestamp, erst_gesendet timestamptz, ma_zelle text)
language sql stable security definer set search_path = public, pg_temp as $$
  with zellen as (
    select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
           (coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag)
             + coalesce(make_time(least((m.t)[1]::int, 23), least((m.t)[2]::int, 59), 0), time '00:00') as beginn,
           nullif(btrim(coalesce(z.roh ->> 2, '')), '') ab, nullif(btrim(coalesce(z.roh ->> 1, '')), '') gm,
           nullif(btrim(coalesce(z.roh ->> 5, '')), '') ma_ab, nullif(btrim(coalesce(z.roh ->> 4, '')), '') ma_gm
      from public.plan_wochen pw
      join public.plan_bloecke pb on pb.woche_id = pw.id
      join public.schichten s on s.block_id = pb.id
      join public.schicht_zeilen z on z.schicht_id = s.id
      left join lateral (select regexp_match(coalesce(s.roh ->> 0, ''), '^\s*(\d{1,2})[:.](\d{2})') t) m on true
     where pw.deleted_at is null and coalesce(s.belegt, true)
       and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
       and (btrim(coalesce(s.roh ->> 0, '')) <> '' or btrim(coalesce(s.roh ->> 1, '')) <> '' or btrim(coalesce(s.roh ->> 2, '')) <> '')
       and btrim(coalesce(s.roh ->> 6, '')) <> 'Storniert'
       and btrim(coalesce(s.roh ->> 6, '')) !~* '^Ausfallschicht'
  ), eff as (
    select zl.tag, zl.bi, zl.d, zl.pi, zl.beginn, coalesce(zl.ab, zl.gm) as name,
           case when zl.ab is not null then zl.ma_ab else zl.ma_gm end as ma_zelle,
           zl.tag || '_' || public.namens_schluessel(coalesce(zl.ab, zl.gm)) as wk
      from zellen zl where coalesce(zl.ab, zl.gm) is not null and zl.beginn is not null
  )
  , pers as (
    select e.*,
           coalesce(e.ma_zelle,
             (select m.source_key from public.mitarbeiter m
               where m.deleted_at is null and coalesce(m.source_key, '') <> ''
                 and public.namens_schluessel(m.name) = public.namens_schluessel(e.name) limit 1)) as ma_id
      from eff e
  ), a22 as (
    -- HF 19.11 (homonym-server) : l'interrupteur A22, lu UNE fois
    select coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' as an
  ), lese as (
    -- HF 19.11 (homonym-server) : la clé de l'entrée de semaine dans conf2 / conf. AUS : wk, comme avant.
    --  AN : la maId de la cellule (sinon la maId de la SEULE fiche vivante qui porte ce nom), puis le nom ;
    --  sans maId : le nom, puis la clé de ce jour dont l'entrée porte ce nom (a22_wochen_eintrag_schluessel).
    --  wk (state:wa, wa_ohne, le regroupement) reste la clé par le nom : seul conf2 / conf change de clé.
    select p.*,
           case when a.an then coalesce(public.a22_wochen_eintrag_schluessel(p_conf2, p.tag, p.name, p.lese_id), p.wk) else p.wk end as k2,
           case when a.an then coalesce(public.a22_wochen_eintrag_schluessel(p_conf, p.tag, p.name, p.lese_id), p.wk) else p.wk end as k1
      from (select pp.*,
                   case when x.an then coalesce(pp.ma_zelle,
                     (select min(m.source_key) from public.mitarbeiter m
                       where m.deleted_at is null and coalesce(m.source_key, '') <> ''
                         and public.namens_schluessel(m.name) = public.namens_schluessel(pp.name)
                      having count(*) = 1)) end as lese_id
              from pers pp, a22 x) p, a22 a
  ), liste as (
    -- Tour 9 (mi-1) : die Liste der beim Senden verwaisten Zellen (state:wa_ohne, von
    --  bestaetigung_erinnern als « ohne:<wk> » übergeben) : Einträge « b<bi>:t<d>:p<pi>@<maId der Zelle> »
    select substr(o.key, 6) as wk, split_part(x.eintrag, '@', 1) as pos,
           case when position('@' in x.eintrag) > 0 then substr(x.eintrag, position('@' in x.eintrag) + 1) else '' end as mid,
           exists (select 1 from eff c
                    where c.wk = substr(o.key, 6) and 'b' || c.bi || ':t' || c.d || ':p' || c.pi = split_part(x.eintrag, '@', 1)
                      and public.bestaetigung_trim(coalesce(c.ma_zelle, '')) = public.bestaetigung_trim(
                            case when position('@' in x.eintrag) > 0 then substr(x.eintrag, position('@' in x.eintrag) + 1) else '' end)) as hier
      from jsonb_each_text(p_wa) o(key, value), regexp_split_to_table(o.value, ',') x(eintrag)
     where left(o.key, 5) = 'ohne:' and x.eintrag <> ''
  ), gruppe as (
    -- Tour 10 (mi-1, relecture T9) : DIESELBE Regel wie der Client (planSenden.js listeAufloesen).
    --  Ein Eintrag, an dessen Stelle nicht mehr dieselbe Zelle (wk, maId) steht, wird über seinen
    --  INHALT wiedergefunden : im selben Block, am selben Tag, unter derselben wk und derselben maId,
    --  unter den Zellen, die nicht schon wörtlich gefunden sind — wenn es GENAU so viele sind wie
    --  Einträge zu verorten.
    select l.wk, regexp_replace(l.pos, ':p[^:]*$', '') as bt, public.bestaetigung_trim(l.mid) as mid, count(*) as n
      from liste l where not l.hier group by 1, 2, 3
  ), kand as (
    select g.wk, g.bt, g.mid, g.n, c.bi, c.d, c.pi
      from gruppe g
      left join eff c on c.wk = g.wk and 'b' || c.bi || ':t' || c.d = g.bt
                     and public.bestaetigung_trim(coalesce(c.ma_zelle, '')) = g.mid
                     and not exists (select 1 from liste h where h.hier and h.wk = c.wk
                                       and h.pos = 'b' || c.bi || ':t' || c.d || ':p' || c.pi)
  ), veraltet as (
    -- … sonst (mehrdeutig, unauffindbar : maId gesetzt, Zelle gelöscht) VERALTET : für dieses wk gilt
    --  NICHTS als gesendet (keine Erinnerung, der Client sendet neu und schreibt die Liste neu)
    select k.wk from kand k group by k.wk, k.bt, k.mid, k.n having count(k.pi) <> k.n
  ), gelistet as (
    select l.wk, l.pos from liste l where l.hier
    union
    select k.wk, 'b' || k.bi || ':t' || k.d || ':p' || k.pi from kand k where k.pi is not null
  ), offen as (
    select e.* from lese e
     where e.beginn > (p_jetzt at time zone 'Europe/Berlin')
       and public.kv_ts(p_wa ->> e.wk) is not null
       -- Tour 8 (m1) : eine beim Senden verwaiste Zelle hat NICHTS erhalten — sie ist nicht
       --  « gesendet », auch wenn wk geschrieben ist ; tour 9 (mi-1) : eine veraltete Liste auch nicht
       and not exists (select 1 from gelistet g where g.wk = e.wk and g.pos = 'b' || e.bi || ':t' || e.d || ':p' || e.pi)
       and not exists (select 1 from veraltet v where v.wk = e.wk)
       and coalesce(p_conf2 #>> array[e.k2, 'schichten', 'b' || e.bi || ':t' || e.d || ':p' || e.pi, 'st'], 'offen')
           not in ('bestaetigt', 'abgelehnt')
       and not coalesce(not (p_conf2 ? e.k2) and jsonb_typeof(p_conf -> e.k1) = 'string'
                        and btrim(p_conf ->> e.k1) <> '', false)
  )
  select e.tag, e.wk, e.name, e.ma_id, e.beginn,
         min(public.kv_ts(p_wa ->> e.wk)) over (partition by e.tag, coalesce(e.ma_id, 'wk:' || e.wk)) as erst_gesendet,
         e.ma_zelle
    from offen e
$$;
revoke all on function public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ② conf2_vorbei_garde (origine 20261107180000) : la v1 matérialisée sous la clé maId -------------------
create or replace function public.conf2_vorbei_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt  jsonb;
  v_neu  jsonb;
  v_conf jsonb;
  r      record;
  v_t    timestamptz;
  v_ende timestamptz;
  v_lt   text;
  v_snap timestamptz;
  v_mat  boolean;
  v_lk   text;      -- HF 19.11 (homonym-server)
  v_tag  text;
  v_mid  text;
  v_mnk  text;
  v_akte boolean := false;
begin
  if new.key is distinct from 'state:conf2' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
  begin
    v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
                           else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
  exception when others then v_alt := '{}'::jsonb;
  end;
  if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
  if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
  v_neu := public.app_state_ma_karte_norm(v_neu);
  v_alt := public.app_state_ma_karte_norm(v_alt);

  for r in
    with n as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_neu) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    ), a as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_alt) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    )
    select coalesce(n.wk, a.wk) wk, coalesce(n.sk, a.sk) sk,
           case when n.sv = 'null'::jsonb then null else n.sv end nv,
           case when a.sv = 'null'::jsonb then null else a.sv end av
      from n full join a on a.wk = n.wk and a.sk = n.sk
     where n.sv is distinct from a.sv
  loop
    -- Ce qui compte : tout sauf `quelle`, et `ts` seulement s'il RECULE (un ts
    -- reculé ferait gagner la v1 dans torBestaetigt ; avancé, il ne paie rien).
    continue when jsonb_typeof(r.nv) = 'object' and jsonb_typeof(r.av) = 'object'
      and (r.nv - 'ts' - 'quelle') = (r.av - 'ts' - 'quelle')
      and coalesce(r.nv ->> 'ts', '') >= coalesce(r.av ->> 'ts', '');
    -- c. après la fin de la Schicht, le MA ne change plus son entrée.
    --    Fin : la plus tôt du plan et des snaps ; sans plan lisible : le snap,
    --    sinon le jour tiré du tag (sans plan, la semaine ne paie personne).
    v_snap := least(public.conf2_schicht_ende(case when jsonb_typeof(r.nv) = 'object' then r.nv -> 'snap' end),
                    public.conf2_schicht_ende(case when jsonb_typeof(r.av) = 'object' then r.av -> 'snap' end));
    v_ende := public.conf2_schicht_ende_plan(r.wk, r.sk, 'plan');
    v_ende := case when v_ende is not null then least(v_ende, v_snap)
                   else coalesce(v_snap, public.conf2_schicht_ende_plan(r.wk, r.sk, 'tag')) end;
    if v_ende is not null then
      if r.nv is null then
        v_t := now();
      else
        begin
          v_t := least(greatest(coalesce((r.nv ->> 'ts')::timestamptz, now()), now() - interval '24 hours'), now());
        exception when others then v_t := now();
        end;
      end if;
      if v_ende < v_t then
        v_mat := false;
        -- la matérialisation de la v1 déjà en base (materialisiereLegacy)
        if r.av is null and not (v_alt ? r.wk) and jsonb_typeof(r.nv) = 'object' and r.nv ->> 'st' = 'bestaetigt' then
          if v_conf is null then
            begin
              v_conf := public.app_state_ma_karte_norm(coalesce(
                (select s.value from public.app_state s where s.key = 'state:conf'), '{}')::jsonb);
            exception when others then v_conf := '{}'::jsonb;
            end;
            if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
          end if;
          -- HF 19.11 (homonym-server) : sous A22, l'entrée conf2 « <tag>_<maId> » matérialise la v1 écrite
          --  sous le nom (client : legacyV1 → eintragLesen). L'identité est celle de la SESSION
          --  (app_state_ma_akte), jamais le nom porté par l'entrée. AUS, ou clé par le nom : conf[r.wk].
          v_lk := r.wk;
          if strpos(r.wk, '_') > 1 and coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' then
            if not v_akte then
              select a.ma_id, a.ma_name into v_mid, v_mnk from public.app_state_ma_akte() a;
              v_akte := true;
            end if;
            v_tag := left(r.wk, strpos(r.wk, '_') - 1);
            if r.wk is distinct from v_tag || '_' || v_mnk then
              v_lk := coalesce(public.a22_wochen_eintrag_schluessel(v_conf, v_tag,
                        coalesce(v_mnk, substr(r.wk, strpos(r.wk, '_') + 1)), v_mid), r.wk);
            end if;
          end if;
          v_lt := case when jsonb_typeof(v_conf -> v_lk) = 'string' then v_conf ->> v_lk end;
          v_mat := coalesce(v_lt, '') <> '' and split_part(v_lt, '|', 1) <> ''
                   and split_part(v_lt, '|', 1) = coalesce(r.nv ->> 'ts', '');
        end if;
        if not v_mat then
          raise exception 'Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.'
            using errcode = '42501', detail = r.wk || ' / ' || r.sk;
        end if;
      end if;
    end if;
    if jsonb_typeof(r.nv) = 'object' then
      -- a. la procuration n'est pas au MA
      if (r.nv ? 'stellvertretend' and r.nv -> 'stellvertretend' not in ('false'::jsonb, 'null'::jsonb, '""'::jsonb, '0'::jsonb))
         or btrim(coalesce(r.nv ->> 'erfasst_von', '')) <> '' then
        raise exception 'Keine Berechtigung — eine stellvertretende Bestätigung trägt nur die Einsatzleitung ein.'
          using errcode = '42501', detail = r.wk || ' / ' || r.sk;
      end if;
      -- b. un refus porte son motif
      if r.nv ->> 'st' = 'abgelehnt' and btrim(coalesce(r.nv ->> 'grund', '')) = '' then
        raise exception 'Keine Berechtigung — Ablehnungsgrund ist Pflicht.'
          using errcode = '42501', detail = r.wk || ' / ' || r.sk;
      end if;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.conf2_vorbei_garde() from public, anon, authenticated;

-- ③ conf_v1_ma_garde (origine 20261107180000) : la v1 juge l'entrée conf2 de la même personne ----------
create or replace function public.conf_v1_ma_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb;
  v_neu jsonb;
  v_c2  jsonb;
  v_s   jsonb;
  r     record;
  v_an  boolean := false;   -- HF 19.11 (homonym-server)
  v_mid text;
  v_mnk text;
  v_tag text;
  v_k2  text;
begin
  if new.key is distinct from 'state:conf' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
  begin
    v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
                           else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
  exception when others then v_alt := '{}'::jsonb;
  end;
  if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
  if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
  v_neu := public.app_state_ma_karte_norm(v_neu);
  v_alt := public.app_state_ma_karte_norm(v_alt);

  for r in
    select e.key k from jsonb_each(v_neu) e
     where e.value is distinct from v_alt -> e.key
       and e.value not in ('null'::jsonb, '""'::jsonb, 'false'::jsonb)
  loop
    if v_c2 is null then
      begin
        v_c2 := public.app_state_ma_karte_norm(coalesce(
          (select s.value from public.app_state s where s.key = 'state:conf2'), '{}')::jsonb);
      exception when others then v_c2 := '{}'::jsonb;
      end;
      if jsonb_typeof(v_c2) <> 'object' then v_c2 := '{}'::jsonb; end if;
      v_an := coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an';
      if v_an then select a.ma_id, a.ma_name into v_mid, v_mnk from public.app_state_ma_akte() a; end if;
    end if;
    -- HF 19.11 (homonym-server) : sous A22, la v1 « <tag>_<nom> » juge l'entrée conf2 de la MÊME personne,
    --  lue comme le client (maId de la session, puis le nom ; sans maId : le nom, puis le nom inscrit).
    --  AUS : conf2[<clé>], comme avant.
    v_k2 := r.k;
    if v_an and strpos(r.k, '_') > 1 then
      v_tag := left(r.k, strpos(r.k, '_') - 1);
      v_k2 := coalesce(public.a22_wochen_eintrag_schluessel(v_c2, v_tag,
                coalesce(v_mnk, substr(r.k, strpos(r.k, '_') + 1)), v_mid), r.k);
    end if;
    v_s := v_c2 -> v_k2 -> 'schichten';
    if jsonb_typeof(v_s) is distinct from 'object' or v_s = '{}'::jsonb
       or exists (select 1 from jsonb_each(v_s) s
                   where jsonb_typeof(s.value) <> 'object' or s.value ->> 'st' is distinct from 'bestaetigt') then
      raise exception 'Keine Berechtigung — die Woche ist nicht ganz bestätigt; die Wochenbestätigung folgt nur den einzelnen Schichten.'
        using errcode = '42501', detail = r.k;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.conf_v1_ma_garde() from public, anon, authenticated;

-- ④ uebernahme_bestaetigungen (origine 20261031099520 ; droits 20260912140000) ---------------------------
create or replace function public.uebernahme_bestaetigungen()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_conf  jsonb;
  v_conf2 jsonb;
  v_k     text;
  v_v     jsonb;
  v_tag   text;
  v_nk    text;
  v_sk    text;
  v_e     jsonb;
  v_n     int := 0;
  v_an    boolean;   -- HF 19.11 (homonym-server)
  v_name  text;
  v_mk    text;
begin
  perform set_config('josan.intern', 'on', true);
  v_conf  := coalesce(public.kv_json('state:conf'),  '{}'::jsonb);
  v_conf2 := coalesce(public.kv_json('state:conf2'), '{}'::jsonb);
  v_an    := coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an';

  -- La confirmation de SEMAINE v1 : « iso » ou « iso|whatsapp ».
  for v_k, v_v in select key, value from jsonb_each(v_conf) loop
    if jsonb_typeof(v_v) <> 'string' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      bestaetigt_am, quelle, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(split_part(v_v #>> '{}', '|', 1), '')::timestamptz,
      (case when split_part(v_v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      bestaetigt_am = coalesce(excluded.bestaetigt_am, w.bestaetigt_am),
      quelle = excluded.quelle, updated_at = now()
    where (coalesce(excluded.bestaetigt_am, w.bestaetigt_am), excluded.quelle)
          is distinct from (w.bestaetigt_am, w.quelle);
    v_n := v_n + 1;
  end loop;

  -- L'extension tri-état : la couverture du clic, puis chaque réponse.
  for v_k, v_v in select key, value from jsonb_each(v_conf2) loop
    if jsonb_typeof(v_v) <> 'object' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    -- HF 19.11 (homonym-server) : sous A22, une entrée qui porte `name` (clé « <tag>_<maId> ») est à ce nom,
    --  et son homme se trouve d'abord par la maId (ma_von_source). AUS : le suffixe de la clé, comme avant.
    v_name := substring(v_k from length(v_tag) + 2);
    v_mk   := null;
    if v_an and jsonb_typeof(v_v -> 'name') = 'string' and btrim(v_v ->> 'name') <> '' then
      v_mk := v_name; v_name := v_v ->> 'name';
    end if;
    v_nk  := public.namens_schluessel(v_name);
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;

    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      gedeckt_am, gedeckte_schluessel, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, v_name,
      coalesce(case when v_mk is not null then public.ma_von_source(v_mk) end, (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1)),
      nullif(v_v #>> '{gedeckt,am}', '')::timestamptz,
      coalesce((select array_agg(s.value::jsonb #>> '{}')
                from jsonb_array_elements(public.als_array(v_v #> '{gedeckt,schluessel}')) as s), '{}'),
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      gedeckt_am = coalesce(excluded.gedeckt_am, w.gedeckt_am),
      gedeckte_schluessel = case
        when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
        else excluded.gedeckte_schluessel end,
      updated_at = now()
    where (coalesce(excluded.gedeckt_am, w.gedeckt_am),
           case when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
                else excluded.gedeckte_schluessel end)
          is distinct from (w.gedeckt_am, w.gedeckte_schluessel);

    for v_sk, v_e in select key, value from jsonb_each(public.als_objekt(v_v -> 'schichten')) loop
      if jsonb_typeof(v_e) <> 'object' then continue; end if;
      insert into public.schicht_bestaetigungen as b (
        schicht_id, schicht_zeile_id, woche_id, woche_tag, namens_schluessel, name,
        mitarbeiter_id, schicht_key, status, entschieden_am, quelle, grund,
        fingerprint, schnappschuss, stellvertretend, erfasst_von, source_key)
      values (
        (select s.id from public.schichten s
          where s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
        (select z.id from public.schicht_zeilen z
          where z.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':'
                               || split_part(v_sk, ':', 2) || ':' || split_part(v_sk, ':', 3)),
        (select p.id from public.plan_wochen p where p.tag = v_tag),
        v_tag, v_nk, v_name,
        coalesce(case when v_mk is not null then public.ma_von_source(v_mk) end, (select m.id from public.mitarbeiter m
          where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1)),
        v_sk,
        (case when coalesce(v_e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
              then v_e ->> 'st' else 'offen' end)::public.zuweisung_status,
        coalesce(nullif(v_e ->> 'ts', '')::timestamptz, now()),
        (case when coalesce(v_e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
        nullif(btrim(coalesce(v_e ->> 'grund', '')), ''),
        nullif(v_e ->> 'v', ''),
        v_e -> 'snap',
        coalesce((v_e ->> 'stellvertretend')::boolean, false),
        nullif(btrim(coalesce(v_e ->> 'erfasst_von', '')), ''),
        'conf2:' || v_k || '|' || v_sk)
      on conflict (woche_tag, namens_schluessel, schicht_key) do update set
        schicht_id = coalesce(excluded.schicht_id, b.schicht_id),
        schicht_zeile_id = coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
        woche_id = coalesce(excluded.woche_id, b.woche_id),
        mitarbeiter_id = coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
        status = excluded.status, entschieden_am = excluded.entschieden_am,
        quelle = excluded.quelle, grund = excluded.grund,
        fingerprint = excluded.fingerprint, schnappschuss = excluded.schnappschuss,
        stellvertretend = excluded.stellvertretend, erfasst_von = excluded.erfasst_von,
        updated_at = now()
      where (coalesce(excluded.schicht_id, b.schicht_id), coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
             coalesce(excluded.woche_id, b.woche_id), coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
             -- une entrée sans `ts` prend now() à l'insertion : relue, elle ne change pas.
             excluded.status, coalesce(nullif(v_e ->> 'ts', '')::timestamptz, b.entschieden_am),
             excluded.quelle, excluded.grund, excluded.fingerprint, excluded.schnappschuss, excluded.stellvertretend, excluded.erfasst_von)
            is distinct from
            (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
             b.status, b.entschieden_am,
             b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von);
      v_n := v_n + 1;
    end loop;
  end loop;

  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
revoke execute on function public.uebernahme_bestaetigungen() from public;
grant execute on function public.uebernahme_bestaetigungen() to service_role;

-- ⑤ bestaetigungen_abweichende_gruppen (origine 20261103176500) : la même règle que la reprise ---------
create or replace function public.bestaetigungen_abweichende_gruppen(p_conf jsonb, p_conf2 jsonb)
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
set enable_nestloop = off   -- ein Durchgang je Tabelle (Hash), nicht eine Indexsuche je Antwort
as $$
  -- Gruppe = length(woche_tag) || ':' || woche_tag || namens_schluessel (eindeutig lesbar)
  with a22 as (
    -- HF 19.11 (homonym-server) : l'interrupteur A22, lu UNE fois
    select coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' as an
  ), k1 as (
    select e.value v, t.tag, public.namens_schluessel(substring(e.key from length(t.tag) + 2)) nk
      from jsonb_each(p_conf) e, lateral (select split_part(e.key, '_', 1) tag) t
     where jsonb_typeof(e.value) = 'string'
  ), g1 as (select * from k1 where nullif(tag, '') is not null and nullif(nk, '') is not null),
  k2 as (
    -- HF 19.11 (homonym-server) : même règle que uebernahme_bestaetigungen (nk par `name` sous A22, mk = maId)
    select e.value v, t.tag, public.namens_schluessel(n.name) nk, n.mk
      from jsonb_each(p_conf2) e, lateral (select split_part(e.key, '_', 1) tag) t,
           lateral (select case when x.an then substring(e.key from length(t.tag) + 2) end mk,
                           case when x.an then e.value ->> 'name' else substring(e.key from length(t.tag) + 2) end name
                      from (select a.an and jsonb_typeof(e.value -> 'name') = 'string' and btrim(e.value ->> 'name') <> '' an
                              from a22 a) x) n
     where jsonb_typeof(e.value) = 'object'
  ), g2 as materialized (
    select k2.*, coalesce((select array_agg(s.value::jsonb #>> '{}')
                             from jsonb_array_elements(public.als_array(k2.v #> '{gedeckt,schluessel}')) as s), '{}') gs
      from k2 where nullif(tag, '') is not null and nullif(nk, '') is not null),
  s2 as (
    select g2.tag, g2.nk, g2.mk, x.key sk, x.value e
      from g2, jsonb_each(public.als_objekt(g2.v -> 'schichten')) x
     where jsonb_typeof(x.value) = 'object'
  ), ma as materialized (
    select q.nk, q.mk, coalesce(case when q.mk is not null then public.ma_von_source(q.mk) end,
                   (select m.id from public.mitarbeiter m
                   where public.namens_schluessel(m.name) = q.nk and m.deleted_at is null limit 1)) id
      from (select distinct nk, mk from s2) q
  ), d as (
    -- state:conf (v1) : bestaetigt_am, quelle — fehlt die Zeile, oder unterscheidet sich das Tupel
    select g1.tag, g1.nk from g1
      left join public.wochen_bestaetigungen w on w.woche_tag = g1.tag and w.namens_schluessel = g1.nk
     where w.id is null
        or (coalesce(nullif(split_part(g1.v #>> '{}', '|', 1), '')::timestamptz, w.bestaetigt_am),
            (case when split_part(g1.v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle)
           is distinct from (w.bestaetigt_am, w.quelle)
    union
    -- state:conf2 : gedeckt_am, gedeckte_schluessel
    select g2.tag, g2.nk from g2
      left join public.wochen_bestaetigungen w on w.woche_tag = g2.tag and w.namens_schluessel = g2.nk
     where w.id is null
        or (coalesce(nullif(g2.v #>> '{gedeckt,am}', '')::timestamptz, w.gedeckt_am),
            case when array_length(g2.gs, 1) is null then w.gedeckte_schluessel else g2.gs end)
           is distinct from (w.gedeckt_am, w.gedeckte_schluessel)
    union
    -- state:conf2 : jede Antwort (dasselbe Tupel wie die « where distinct »-Klausel ; die
    -- Nachschlagungen über eindeutige Schlüssel : höchstens eine Zeile, wie die Unterabfragen)
    select s2.tag, s2.nk from s2
      join ma on ma.nk = s2.nk and ma.mk is not distinct from s2.mk
      left join public.schicht_bestaetigungen b
        on b.woche_tag = s2.tag and b.namens_schluessel = s2.nk and b.schicht_key = s2.sk
      left join public.schichten s
        on s.source_key = 'plan:' || s2.tag || ':' || split_part(s2.sk, ':', 1) || ':' || split_part(s2.sk, ':', 2)
      left join public.schicht_zeilen z
        on z.source_key = 'plan:' || s2.tag || ':' || split_part(s2.sk, ':', 1) || ':'
                          || split_part(s2.sk, ':', 2) || ':' || split_part(s2.sk, ':', 3)
      left join public.plan_wochen p on p.tag = s2.tag
     where b.id is null
        or (coalesce(s.id, b.schicht_id), coalesce(z.id, b.schicht_zeile_id), coalesce(p.id, b.woche_id),
            coalesce(ma.id, b.mitarbeiter_id),
            (case when coalesce(s2.e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
                  then s2.e ->> 'st' else 'offen' end)::public.zuweisung_status,
            coalesce(nullif(s2.e ->> 'ts', '')::timestamptz, b.entschieden_am),
            (case when coalesce(s2.e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
            nullif(btrim(coalesce(s2.e ->> 'grund', '')), ''),
            nullif(s2.e ->> 'v', ''),
            s2.e -> 'snap',
            coalesce((s2.e ->> 'stellvertretend')::boolean, false),
            nullif(btrim(coalesce(s2.e ->> 'erfasst_von', '')), ''))
           is distinct from
           (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
            b.status, b.entschieden_am,
            b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von)
  )
  select coalesce(array_agg(length(tag) || ':' || tag || nk), '{}') from d
$$;
revoke all on function public.bestaetigungen_abweichende_gruppen(jsonb, jsonb) from public, anon, authenticated;

-- ⑥ uebernahme_bestaetigungen_aenderungen (origine 20261103176500) --------------------------------------
create or replace function public.uebernahme_bestaetigungen_aenderungen()
returns int
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_conf  jsonb;
  v_conf2 jsonb;
  v_gr    text[];
  v_ganz  boolean := false;
  v_k     text;
  v_v     jsonb;
  v_tag   text;
  v_nk    text;
  v_sk    text;
  v_e     jsonb;
  v_n     int := 0;
  v_an    boolean;   -- HF 19.11 (homonym-server)
  v_name  text;
  v_mk    text;
begin
  v_conf  := coalesce(public.kv_json('state:conf'),  '{}'::jsonb);
  v_conf2 := coalesce(public.kv_json('state:conf2'), '{}'::jsonb);
  v_an    := coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an';
  begin
    v_gr := public.bestaetigungen_abweichende_gruppen(v_conf, v_conf2);
  exception when others then
    v_ganz := true;   -- die ganze Übernahme : dieselbe Meldung an derselben Stelle
  end;
  if v_ganz then return public.uebernahme_bestaetigungen(); end if;

  perform set_config('josan.intern', 'on', true);
  if cardinality(v_gr) = 0 then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;

  -- La confirmation de SEMAINE v1 : « iso » ou « iso|whatsapp ».
  for v_k, v_v in select key, value from jsonb_each(v_conf) loop
    if jsonb_typeof(v_v) <> 'string' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    if not (length(v_tag) || ':' || v_tag || v_nk) = any (v_gr) then continue; end if;   -- LOT G2
    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      bestaetigt_am, quelle, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(split_part(v_v #>> '{}', '|', 1), '')::timestamptz,
      (case when split_part(v_v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      bestaetigt_am = coalesce(excluded.bestaetigt_am, w.bestaetigt_am),
      quelle = excluded.quelle, updated_at = now()
    where (coalesce(excluded.bestaetigt_am, w.bestaetigt_am), excluded.quelle)
          is distinct from (w.bestaetigt_am, w.quelle);
    v_n := v_n + 1;
  end loop;

  -- L'extension tri-état : la couverture du clic, puis chaque réponse.
  for v_k, v_v in select key, value from jsonb_each(v_conf2) loop
    if jsonb_typeof(v_v) <> 'object' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    -- HF 19.11 (homonym-server) : sous A22, une entrée qui porte `name` (clé « <tag>_<maId> ») est à ce nom,
    --  et son homme se trouve d'abord par la maId (ma_von_source). AUS : le suffixe de la clé, comme avant.
    v_name := substring(v_k from length(v_tag) + 2);
    v_mk   := null;
    if v_an and jsonb_typeof(v_v -> 'name') = 'string' and btrim(v_v ->> 'name') <> '' then
      v_mk := v_name; v_name := v_v ->> 'name';
    end if;
    v_nk  := public.namens_schluessel(v_name);
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    if not (length(v_tag) || ':' || v_tag || v_nk) = any (v_gr) then continue; end if;   -- LOT G2

    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      gedeckt_am, gedeckte_schluessel, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, v_name,
      coalesce(case when v_mk is not null then public.ma_von_source(v_mk) end, (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1)),
      nullif(v_v #>> '{gedeckt,am}', '')::timestamptz,
      coalesce((select array_agg(s.value::jsonb #>> '{}')
                from jsonb_array_elements(public.als_array(v_v #> '{gedeckt,schluessel}')) as s), '{}'),
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      gedeckt_am = coalesce(excluded.gedeckt_am, w.gedeckt_am),
      gedeckte_schluessel = case
        when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
        else excluded.gedeckte_schluessel end,
      updated_at = now()
    where (coalesce(excluded.gedeckt_am, w.gedeckt_am),
           case when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
                else excluded.gedeckte_schluessel end)
          is distinct from (w.gedeckt_am, w.gedeckte_schluessel);

    for v_sk, v_e in select key, value from jsonb_each(public.als_objekt(v_v -> 'schichten')) loop
      if jsonb_typeof(v_e) <> 'object' then continue; end if;
      insert into public.schicht_bestaetigungen as b (
        schicht_id, schicht_zeile_id, woche_id, woche_tag, namens_schluessel, name,
        mitarbeiter_id, schicht_key, status, entschieden_am, quelle, grund,
        fingerprint, schnappschuss, stellvertretend, erfasst_von, source_key)
      values (
        (select s.id from public.schichten s
          where s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
        (select z.id from public.schicht_zeilen z
          where z.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':'
                               || split_part(v_sk, ':', 2) || ':' || split_part(v_sk, ':', 3)),
        (select p.id from public.plan_wochen p where p.tag = v_tag),
        v_tag, v_nk, v_name,
        coalesce(case when v_mk is not null then public.ma_von_source(v_mk) end, (select m.id from public.mitarbeiter m
          where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1)),
        v_sk,
        (case when coalesce(v_e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
              then v_e ->> 'st' else 'offen' end)::public.zuweisung_status,
        coalesce(nullif(v_e ->> 'ts', '')::timestamptz, now()),
        (case when coalesce(v_e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
        nullif(btrim(coalesce(v_e ->> 'grund', '')), ''),
        nullif(v_e ->> 'v', ''),
        v_e -> 'snap',
        coalesce((v_e ->> 'stellvertretend')::boolean, false),
        nullif(btrim(coalesce(v_e ->> 'erfasst_von', '')), ''),
        'conf2:' || v_k || '|' || v_sk)
      on conflict (woche_tag, namens_schluessel, schicht_key) do update set
        schicht_id = coalesce(excluded.schicht_id, b.schicht_id),
        schicht_zeile_id = coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
        woche_id = coalesce(excluded.woche_id, b.woche_id),
        mitarbeiter_id = coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
        status = excluded.status, entschieden_am = excluded.entschieden_am,
        quelle = excluded.quelle, grund = excluded.grund,
        fingerprint = excluded.fingerprint, schnappschuss = excluded.schnappschuss,
        stellvertretend = excluded.stellvertretend, erfasst_von = excluded.erfasst_von,
        updated_at = now()
      where (coalesce(excluded.schicht_id, b.schicht_id), coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
             coalesce(excluded.woche_id, b.woche_id), coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
             -- une entrée sans `ts` prend now() à l'insertion : relue, elle ne change pas.
             excluded.status, coalesce(nullif(v_e ->> 'ts', '')::timestamptz, b.entschieden_am),
             excluded.quelle, excluded.grund, excluded.fingerprint, excluded.schnappschuss, excluded.stellvertretend, excluded.erfasst_von)
            is distinct from
            (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
             b.status, b.entschieden_am,
             b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von);
      v_n := v_n + 1;
    end loop;
  end loop;

  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
revoke all on function public.uebernahme_bestaetigungen_aenderungen() from public, anon, authenticated;

-- ⑦ kvs_bestaetigungen_paritaet (origine 20261026230900) ------------------------------------------------
create or replace function public.kvs_bestaetigungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with a22 as (
    -- HF 19.11 (homonym-server) : l'interrupteur A22, lu UNE fois
    select coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' as an
  ), kv as (
    -- HF 19.11 : sous A22, une entrée qui porte `name` (clé « <tag>_<maId> ») compte sous ce nom (= la reprise)
    select split_part(e.eintrag_id, '_', 1) tag,
           public.namens_schluessel(case when x.an and jsonb_typeof(e.daten -> 'name') = 'string' and btrim(e.daten ->> 'name') <> ''
                                         then e.daten ->> 'name'
                                         else substring(e.eintrag_id from length(split_part(e.eintrag_id, '_', 1)) + 2) end) nk
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e, a22 x
     where a.key = 'state:conf2' and public.kv_lesbar(a.value, 'objekt') and jsonb_typeof(e.daten) = 'object'
  ), t as (select woche_tag, namens_schluessel from public.wochen_bestaetigungen)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:conf2' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.woche_tag = kv.tag and t.namens_schluessel = kv.nk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.tag = t.woche_tag and kv.nk = t.namens_schluessel)),
    'schicht_antworten', (select count(*) from public.schicht_bestaetigungen),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'bestaetigungen' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_bestaetigungen_paritaet() from public, anon, authenticated;

-- =============================================================================
-- ROLLBACK COMPLET (jamais joué) : la clé à « aus » suffit ; sinon, rejouer ce qui suit (les définitions
--   d'origine, mot pour mot), puis :
--   drop function if exists public.a22_wochen_eintrag_schluessel(jsonb, text, text, text);
-- =============================================================================
--
-- create or replace function public.bestaetigung_offen(p_jetzt timestamptz, p_wa jsonb, p_conf2 jsonb, p_conf jsonb)
-- returns table (tag text, wk text, name text, ma_id text, beginn timestamp, erst_gesendet timestamptz, ma_zelle text)
-- language sql stable security definer set search_path = public, pg_temp as $$
--   with zellen as (
--     select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
--            (coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag)
--              + coalesce(make_time(least((m.t)[1]::int, 23), least((m.t)[2]::int, 59), 0), time '00:00') as beginn,
--            nullif(btrim(coalesce(z.roh ->> 2, '')), '') ab, nullif(btrim(coalesce(z.roh ->> 1, '')), '') gm,
--            nullif(btrim(coalesce(z.roh ->> 5, '')), '') ma_ab, nullif(btrim(coalesce(z.roh ->> 4, '')), '') ma_gm
--       from public.plan_wochen pw
--       join public.plan_bloecke pb on pb.woche_id = pw.id
--       join public.schichten s on s.block_id = pb.id
--       join public.schicht_zeilen z on z.schicht_id = s.id
--       left join lateral (select regexp_match(coalesce(s.roh ->> 0, ''), '^\s*(\d{1,2})[:.](\d{2})') t) m on true
--      where pw.deleted_at is null and coalesce(s.belegt, true)
--        and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
--        and (btrim(coalesce(s.roh ->> 0, '')) <> '' or btrim(coalesce(s.roh ->> 1, '')) <> '' or btrim(coalesce(s.roh ->> 2, '')) <> '')
--        and btrim(coalesce(s.roh ->> 6, '')) <> 'Storniert'
--        and btrim(coalesce(s.roh ->> 6, '')) !~* '^Ausfallschicht'
--   ), eff as (
--     select zl.tag, zl.bi, zl.d, zl.pi, zl.beginn, coalesce(zl.ab, zl.gm) as name,
--            case when zl.ab is not null then zl.ma_ab else zl.ma_gm end as ma_zelle,
--            zl.tag || '_' || public.namens_schluessel(coalesce(zl.ab, zl.gm)) as wk
--       from zellen zl where coalesce(zl.ab, zl.gm) is not null and zl.beginn is not null
--   )
--   , pers as (
--     select e.*,
--            coalesce(e.ma_zelle,
--              (select m.source_key from public.mitarbeiter m
--                where m.deleted_at is null and coalesce(m.source_key, '') <> ''
--                  and public.namens_schluessel(m.name) = public.namens_schluessel(e.name) limit 1)) as ma_id
--       from eff e
--   ), liste as (
--     -- Tour 9 (mi-1) : die Liste der beim Senden verwaisten Zellen (state:wa_ohne, von
--     --  bestaetigung_erinnern als « ohne:<wk> » übergeben) : Einträge « b<bi>:t<d>:p<pi>@<maId der Zelle> »
--     select substr(o.key, 6) as wk, split_part(x.eintrag, '@', 1) as pos,
--            case when position('@' in x.eintrag) > 0 then substr(x.eintrag, position('@' in x.eintrag) + 1) else '' end as mid,
--            exists (select 1 from eff c
--                     where c.wk = substr(o.key, 6) and 'b' || c.bi || ':t' || c.d || ':p' || c.pi = split_part(x.eintrag, '@', 1)
--                       and public.bestaetigung_trim(coalesce(c.ma_zelle, '')) = public.bestaetigung_trim(
--                             case when position('@' in x.eintrag) > 0 then substr(x.eintrag, position('@' in x.eintrag) + 1) else '' end)) as hier
--       from jsonb_each_text(p_wa) o(key, value), regexp_split_to_table(o.value, ',') x(eintrag)
--      where left(o.key, 5) = 'ohne:' and x.eintrag <> ''
--   ), gruppe as (
--     -- Tour 10 (mi-1, relecture T9) : DIESELBE Regel wie der Client (planSenden.js listeAufloesen).
--     --  Ein Eintrag, an dessen Stelle nicht mehr dieselbe Zelle (wk, maId) steht, wird über seinen
--     --  INHALT wiedergefunden : im selben Block, am selben Tag, unter derselben wk und derselben maId,
--     --  unter den Zellen, die nicht schon wörtlich gefunden sind — wenn es GENAU so viele sind wie
--     --  Einträge zu verorten.
--     select l.wk, regexp_replace(l.pos, ':p[^:]*$', '') as bt, public.bestaetigung_trim(l.mid) as mid, count(*) as n
--       from liste l where not l.hier group by 1, 2, 3
--   ), kand as (
--     select g.wk, g.bt, g.mid, g.n, c.bi, c.d, c.pi
--       from gruppe g
--       left join eff c on c.wk = g.wk and 'b' || c.bi || ':t' || c.d = g.bt
--                      and public.bestaetigung_trim(coalesce(c.ma_zelle, '')) = g.mid
--                      and not exists (select 1 from liste h where h.hier and h.wk = c.wk
--                                        and h.pos = 'b' || c.bi || ':t' || c.d || ':p' || c.pi)
--   ), veraltet as (
--     -- … sonst (mehrdeutig, unauffindbar : maId gesetzt, Zelle gelöscht) VERALTET : für dieses wk gilt
--     --  NICHTS als gesendet (keine Erinnerung, der Client sendet neu und schreibt die Liste neu)
--     select k.wk from kand k group by k.wk, k.bt, k.mid, k.n having count(k.pi) <> k.n
--   ), gelistet as (
--     select l.wk, l.pos from liste l where l.hier
--     union
--     select k.wk, 'b' || k.bi || ':t' || k.d || ':p' || k.pi from kand k where k.pi is not null
--   ), offen as (
--     select e.* from pers e
--      where e.beginn > (p_jetzt at time zone 'Europe/Berlin')
--        and public.kv_ts(p_wa ->> e.wk) is not null
--        -- Tour 8 (m1) : eine beim Senden verwaiste Zelle hat NICHTS erhalten — sie ist nicht
--        --  « gesendet », auch wenn wk geschrieben ist ; tour 9 (mi-1) : eine veraltete Liste auch nicht
--        and not exists (select 1 from gelistet g where g.wk = e.wk and g.pos = 'b' || e.bi || ':t' || e.d || ':p' || e.pi)
--        and not exists (select 1 from veraltet v where v.wk = e.wk)
--        and coalesce(p_conf2 #>> array[e.wk, 'schichten', 'b' || e.bi || ':t' || e.d || ':p' || e.pi, 'st'], 'offen')
--            not in ('bestaetigt', 'abgelehnt')
--        and not coalesce(not (p_conf2 ? e.wk) and jsonb_typeof(p_conf -> e.wk) = 'string'
--                         and btrim(p_conf ->> e.wk) <> '', false)
--   )
--   select e.tag, e.wk, e.name, e.ma_id, e.beginn,
--          min(public.kv_ts(p_wa ->> e.wk)) over (partition by e.tag, coalesce(e.ma_id, 'wk:' || e.wk)) as erst_gesendet,
--          e.ma_zelle
--     from offen e
-- $$;
-- revoke all on function public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;
--
-- create or replace function public.conf2_vorbei_garde()
-- returns trigger
-- language plpgsql
-- security definer
-- set search_path = public, pg_temp
-- as $$
-- declare
--   v_alt  jsonb;
--   v_neu  jsonb;
--   v_conf jsonb;
--   r      record;
--   v_t    timestamptz;
--   v_ende timestamptz;
--   v_lt   text;
--   v_snap timestamptz;
--   v_mat  boolean;
-- begin
--   if new.key is distinct from 'state:conf2' then return new; end if;
--   if not public.app_state_ma_sitzung() then return new; end if;
--   begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
--   begin
--     v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
--                            else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
--   exception when others then v_alt := '{}'::jsonb;
--   end;
--   if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
--   if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
--   if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
--   v_neu := public.app_state_ma_karte_norm(v_neu);
--   v_alt := public.app_state_ma_karte_norm(v_alt);
--
--   for r in
--     with n as (
--       select w.key wk, s.key sk, s.value sv
--         from jsonb_each(v_neu) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
--     ), a as (
--       select w.key wk, s.key sk, s.value sv
--         from jsonb_each(v_alt) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
--     )
--     select coalesce(n.wk, a.wk) wk, coalesce(n.sk, a.sk) sk,
--            case when n.sv = 'null'::jsonb then null else n.sv end nv,
--            case when a.sv = 'null'::jsonb then null else a.sv end av
--       from n full join a on a.wk = n.wk and a.sk = n.sk
--      where n.sv is distinct from a.sv
--   loop
--     -- Ce qui compte : tout sauf `quelle`, et `ts` seulement s'il RECULE (un ts
--     -- reculé ferait gagner la v1 dans torBestaetigt ; avancé, il ne paie rien).
--     continue when jsonb_typeof(r.nv) = 'object' and jsonb_typeof(r.av) = 'object'
--       and (r.nv - 'ts' - 'quelle') = (r.av - 'ts' - 'quelle')
--       and coalesce(r.nv ->> 'ts', '') >= coalesce(r.av ->> 'ts', '');
--     -- c. après la fin de la Schicht, le MA ne change plus son entrée.
--     --    Fin : la plus tôt du plan et des snaps ; sans plan lisible : le snap,
--     --    sinon le jour tiré du tag (sans plan, la semaine ne paie personne).
--     v_snap := least(public.conf2_schicht_ende(case when jsonb_typeof(r.nv) = 'object' then r.nv -> 'snap' end),
--                     public.conf2_schicht_ende(case when jsonb_typeof(r.av) = 'object' then r.av -> 'snap' end));
--     v_ende := public.conf2_schicht_ende_plan(r.wk, r.sk, 'plan');
--     v_ende := case when v_ende is not null then least(v_ende, v_snap)
--                    else coalesce(v_snap, public.conf2_schicht_ende_plan(r.wk, r.sk, 'tag')) end;
--     if v_ende is not null then
--       if r.nv is null then
--         v_t := now();
--       else
--         begin
--           v_t := least(greatest(coalesce((r.nv ->> 'ts')::timestamptz, now()), now() - interval '24 hours'), now());
--         exception when others then v_t := now();
--         end;
--       end if;
--       if v_ende < v_t then
--         v_mat := false;
--         -- la matérialisation de la v1 déjà en base (materialisiereLegacy)
--         if r.av is null and not (v_alt ? r.wk) and jsonb_typeof(r.nv) = 'object' and r.nv ->> 'st' = 'bestaetigt' then
--           if v_conf is null then
--             begin
--               v_conf := public.app_state_ma_karte_norm(coalesce(
--                 (select s.value from public.app_state s where s.key = 'state:conf'), '{}')::jsonb);
--             exception when others then v_conf := '{}'::jsonb;
--             end;
--             if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
--           end if;
--           v_lt := case when jsonb_typeof(v_conf -> r.wk) = 'string' then v_conf ->> r.wk end;
--           v_mat := coalesce(v_lt, '') <> '' and split_part(v_lt, '|', 1) <> ''
--                    and split_part(v_lt, '|', 1) = coalesce(r.nv ->> 'ts', '');
--         end if;
--         if not v_mat then
--           raise exception 'Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.'
--             using errcode = '42501', detail = r.wk || ' / ' || r.sk;
--         end if;
--       end if;
--     end if;
--     if jsonb_typeof(r.nv) = 'object' then
--       -- a. la procuration n'est pas au MA
--       if (r.nv ? 'stellvertretend' and r.nv -> 'stellvertretend' not in ('false'::jsonb, 'null'::jsonb, '""'::jsonb, '0'::jsonb))
--          or btrim(coalesce(r.nv ->> 'erfasst_von', '')) <> '' then
--         raise exception 'Keine Berechtigung — eine stellvertretende Bestätigung trägt nur die Einsatzleitung ein.'
--           using errcode = '42501', detail = r.wk || ' / ' || r.sk;
--       end if;
--       -- b. un refus porte son motif
--       if r.nv ->> 'st' = 'abgelehnt' and btrim(coalesce(r.nv ->> 'grund', '')) = '' then
--         raise exception 'Keine Berechtigung — Ablehnungsgrund ist Pflicht.'
--           using errcode = '42501', detail = r.wk || ' / ' || r.sk;
--       end if;
--     end if;
--   end loop;
--   return new;
-- end;
-- $$;
-- revoke all on function public.conf2_vorbei_garde() from public, anon, authenticated;
--
-- create or replace function public.conf_v1_ma_garde()
-- returns trigger
-- language plpgsql
-- security definer
-- set search_path = public, pg_temp
-- as $$
-- declare
--   v_alt jsonb;
--   v_neu jsonb;
--   v_c2  jsonb;
--   v_s   jsonb;
--   r     record;
-- begin
--   if new.key is distinct from 'state:conf' then return new; end if;
--   if not public.app_state_ma_sitzung() then return new; end if;
--   begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
--   begin
--     v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
--                            else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
--   exception when others then v_alt := '{}'::jsonb;
--   end;
--   if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
--   if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
--   if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
--   v_neu := public.app_state_ma_karte_norm(v_neu);
--   v_alt := public.app_state_ma_karte_norm(v_alt);
--
--   for r in
--     select e.key k from jsonb_each(v_neu) e
--      where e.value is distinct from v_alt -> e.key
--        and e.value not in ('null'::jsonb, '""'::jsonb, 'false'::jsonb)
--   loop
--     if v_c2 is null then
--       begin
--         v_c2 := public.app_state_ma_karte_norm(coalesce(
--           (select s.value from public.app_state s where s.key = 'state:conf2'), '{}')::jsonb);
--       exception when others then v_c2 := '{}'::jsonb;
--       end;
--       if jsonb_typeof(v_c2) <> 'object' then v_c2 := '{}'::jsonb; end if;
--     end if;
--     v_s := v_c2 -> r.k -> 'schichten';
--     if jsonb_typeof(v_s) is distinct from 'object' or v_s = '{}'::jsonb
--        or exists (select 1 from jsonb_each(v_s) s
--                    where jsonb_typeof(s.value) <> 'object' or s.value ->> 'st' is distinct from 'bestaetigt') then
--       raise exception 'Keine Berechtigung — die Woche ist nicht ganz bestätigt; die Wochenbestätigung folgt nur den einzelnen Schichten.'
--         using errcode = '42501', detail = r.k;
--     end if;
--   end loop;
--   return new;
-- end;
-- $$;
-- revoke all on function public.conf_v1_ma_garde() from public, anon, authenticated;
--
-- create or replace function public.uebernahme_bestaetigungen()
-- returns int
-- language plpgsql
-- security definer set search_path = public, pg_temp
-- as $$
-- declare
--   v_conf  jsonb;
--   v_conf2 jsonb;
--   v_k     text;
--   v_v     jsonb;
--   v_tag   text;
--   v_nk    text;
--   v_sk    text;
--   v_e     jsonb;
--   v_n     int := 0;
-- begin
--   perform set_config('josan.intern', 'on', true);
--   v_conf  := coalesce(public.kv_json('state:conf'),  '{}'::jsonb);
--   v_conf2 := coalesce(public.kv_json('state:conf2'), '{}'::jsonb);
--
--   -- La confirmation de SEMAINE v1 : « iso » ou « iso|whatsapp ».
--   for v_k, v_v in select key, value from jsonb_each(v_conf) loop
--     if jsonb_typeof(v_v) <> 'string' then continue; end if;
--     v_tag := split_part(v_k, '_', 1);
--     v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
--     if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
--     insert into public.wochen_bestaetigungen as w (
--       woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
--       bestaetigt_am, quelle, source_key)
--     values (
--       (select p.id from public.plan_wochen p where p.tag = v_tag),
--       v_tag, v_nk, substring(v_k from length(v_tag) + 2),
--       (select m.id from public.mitarbeiter m
--         where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
--       nullif(split_part(v_v #>> '{}', '|', 1), '')::timestamptz,
--       (case when split_part(v_v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
--       'conf:' || v_k)
--     on conflict (woche_tag, namens_schluessel) do update set
--       bestaetigt_am = coalesce(excluded.bestaetigt_am, w.bestaetigt_am),
--       quelle = excluded.quelle, updated_at = now()
--     where (coalesce(excluded.bestaetigt_am, w.bestaetigt_am), excluded.quelle)
--           is distinct from (w.bestaetigt_am, w.quelle);
--     v_n := v_n + 1;
--   end loop;
--
--   -- L'extension tri-état : la couverture du clic, puis chaque réponse.
--   for v_k, v_v in select key, value from jsonb_each(v_conf2) loop
--     if jsonb_typeof(v_v) <> 'object' then continue; end if;
--     v_tag := split_part(v_k, '_', 1);
--     v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
--     if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
--
--     insert into public.wochen_bestaetigungen as w (
--       woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
--       gedeckt_am, gedeckte_schluessel, source_key)
--     values (
--       (select p.id from public.plan_wochen p where p.tag = v_tag),
--       v_tag, v_nk, substring(v_k from length(v_tag) + 2),
--       (select m.id from public.mitarbeiter m
--         where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
--       nullif(v_v #>> '{gedeckt,am}', '')::timestamptz,
--       coalesce((select array_agg(s.value::jsonb #>> '{}')
--                 from jsonb_array_elements(public.als_array(v_v #> '{gedeckt,schluessel}')) as s), '{}'),
--       'conf:' || v_k)
--     on conflict (woche_tag, namens_schluessel) do update set
--       gedeckt_am = coalesce(excluded.gedeckt_am, w.gedeckt_am),
--       gedeckte_schluessel = case
--         when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
--         else excluded.gedeckte_schluessel end,
--       updated_at = now()
--     where (coalesce(excluded.gedeckt_am, w.gedeckt_am),
--            case when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
--                 else excluded.gedeckte_schluessel end)
--           is distinct from (w.gedeckt_am, w.gedeckte_schluessel);
--
--     for v_sk, v_e in select key, value from jsonb_each(public.als_objekt(v_v -> 'schichten')) loop
--       if jsonb_typeof(v_e) <> 'object' then continue; end if;
--       insert into public.schicht_bestaetigungen as b (
--         schicht_id, schicht_zeile_id, woche_id, woche_tag, namens_schluessel, name,
--         mitarbeiter_id, schicht_key, status, entschieden_am, quelle, grund,
--         fingerprint, schnappschuss, stellvertretend, erfasst_von, source_key)
--       values (
--         (select s.id from public.schichten s
--           where s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
--         (select z.id from public.schicht_zeilen z
--           where z.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':'
--                                || split_part(v_sk, ':', 2) || ':' || split_part(v_sk, ':', 3)),
--         (select p.id from public.plan_wochen p where p.tag = v_tag),
--         v_tag, v_nk, substring(v_k from length(v_tag) + 2),
--         (select m.id from public.mitarbeiter m
--           where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
--         v_sk,
--         (case when coalesce(v_e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
--               then v_e ->> 'st' else 'offen' end)::public.zuweisung_status,
--         coalesce(nullif(v_e ->> 'ts', '')::timestamptz, now()),
--         (case when coalesce(v_e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
--         nullif(btrim(coalesce(v_e ->> 'grund', '')), ''),
--         nullif(v_e ->> 'v', ''),
--         v_e -> 'snap',
--         coalesce((v_e ->> 'stellvertretend')::boolean, false),
--         nullif(btrim(coalesce(v_e ->> 'erfasst_von', '')), ''),
--         'conf2:' || v_k || '|' || v_sk)
--       on conflict (woche_tag, namens_schluessel, schicht_key) do update set
--         schicht_id = coalesce(excluded.schicht_id, b.schicht_id),
--         schicht_zeile_id = coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
--         woche_id = coalesce(excluded.woche_id, b.woche_id),
--         mitarbeiter_id = coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
--         status = excluded.status, entschieden_am = excluded.entschieden_am,
--         quelle = excluded.quelle, grund = excluded.grund,
--         fingerprint = excluded.fingerprint, schnappschuss = excluded.schnappschuss,
--         stellvertretend = excluded.stellvertretend, erfasst_von = excluded.erfasst_von,
--         updated_at = now()
--       where (coalesce(excluded.schicht_id, b.schicht_id), coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
--              coalesce(excluded.woche_id, b.woche_id), coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
--              -- une entrée sans `ts` prend now() à l'insertion : relue, elle ne change pas.
--              excluded.status, coalesce(nullif(v_e ->> 'ts', '')::timestamptz, b.entschieden_am),
--              excluded.quelle, excluded.grund, excluded.fingerprint, excluded.schnappschuss, excluded.stellvertretend, excluded.erfasst_von)
--             is distinct from
--             (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
--              b.status, b.entschieden_am,
--              b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von);
--       v_n := v_n + 1;
--     end loop;
--   end loop;
--
--   perform set_config('josan.intern', '', true);
--   return v_n;
-- end $$;
-- revoke execute on function public.uebernahme_bestaetigungen() from public;
-- grant execute on function public.uebernahme_bestaetigungen() to service_role;
--
-- create or replace function public.bestaetigungen_abweichende_gruppen(p_conf jsonb, p_conf2 jsonb)
-- returns text[]
-- language sql
-- stable
-- security definer
-- set search_path = public, pg_temp
-- set enable_nestloop = off   -- ein Durchgang je Tabelle (Hash), nicht eine Indexsuche je Antwort
-- as $$
--   -- Gruppe = length(woche_tag) || ':' || woche_tag || namens_schluessel (eindeutig lesbar)
--   with k1 as (
--     select e.value v, t.tag, public.namens_schluessel(substring(e.key from length(t.tag) + 2)) nk
--       from jsonb_each(p_conf) e, lateral (select split_part(e.key, '_', 1) tag) t
--      where jsonb_typeof(e.value) = 'string'
--   ), g1 as (select * from k1 where nullif(tag, '') is not null and nullif(nk, '') is not null),
--   k2 as (
--     select e.value v, t.tag, public.namens_schluessel(substring(e.key from length(t.tag) + 2)) nk
--       from jsonb_each(p_conf2) e, lateral (select split_part(e.key, '_', 1) tag) t
--      where jsonb_typeof(e.value) = 'object'
--   ), g2 as materialized (
--     select k2.*, coalesce((select array_agg(s.value::jsonb #>> '{}')
--                              from jsonb_array_elements(public.als_array(k2.v #> '{gedeckt,schluessel}')) as s), '{}') gs
--       from k2 where nullif(tag, '') is not null and nullif(nk, '') is not null),
--   s2 as (
--     select g2.tag, g2.nk, x.key sk, x.value e
--       from g2, jsonb_each(public.als_objekt(g2.v -> 'schichten')) x
--      where jsonb_typeof(x.value) = 'object'
--   ), ma as materialized (
--     select q.nk, (select m.id from public.mitarbeiter m
--                    where public.namens_schluessel(m.name) = q.nk and m.deleted_at is null limit 1) id
--       from (select distinct nk from s2) q
--   ), d as (
--     -- state:conf (v1) : bestaetigt_am, quelle — fehlt die Zeile, oder unterscheidet sich das Tupel
--     select g1.tag, g1.nk from g1
--       left join public.wochen_bestaetigungen w on w.woche_tag = g1.tag and w.namens_schluessel = g1.nk
--      where w.id is null
--         or (coalesce(nullif(split_part(g1.v #>> '{}', '|', 1), '')::timestamptz, w.bestaetigt_am),
--             (case when split_part(g1.v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle)
--            is distinct from (w.bestaetigt_am, w.quelle)
--     union
--     -- state:conf2 : gedeckt_am, gedeckte_schluessel
--     select g2.tag, g2.nk from g2
--       left join public.wochen_bestaetigungen w on w.woche_tag = g2.tag and w.namens_schluessel = g2.nk
--      where w.id is null
--         or (coalesce(nullif(g2.v #>> '{gedeckt,am}', '')::timestamptz, w.gedeckt_am),
--             case when array_length(g2.gs, 1) is null then w.gedeckte_schluessel else g2.gs end)
--            is distinct from (w.gedeckt_am, w.gedeckte_schluessel)
--     union
--     -- state:conf2 : jede Antwort (dasselbe Tupel wie die « where distinct »-Klausel ; die
--     -- Nachschlagungen über eindeutige Schlüssel : höchstens eine Zeile, wie die Unterabfragen)
--     select s2.tag, s2.nk from s2
--       join ma on ma.nk = s2.nk
--       left join public.schicht_bestaetigungen b
--         on b.woche_tag = s2.tag and b.namens_schluessel = s2.nk and b.schicht_key = s2.sk
--       left join public.schichten s
--         on s.source_key = 'plan:' || s2.tag || ':' || split_part(s2.sk, ':', 1) || ':' || split_part(s2.sk, ':', 2)
--       left join public.schicht_zeilen z
--         on z.source_key = 'plan:' || s2.tag || ':' || split_part(s2.sk, ':', 1) || ':'
--                           || split_part(s2.sk, ':', 2) || ':' || split_part(s2.sk, ':', 3)
--       left join public.plan_wochen p on p.tag = s2.tag
--      where b.id is null
--         or (coalesce(s.id, b.schicht_id), coalesce(z.id, b.schicht_zeile_id), coalesce(p.id, b.woche_id),
--             coalesce(ma.id, b.mitarbeiter_id),
--             (case when coalesce(s2.e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
--                   then s2.e ->> 'st' else 'offen' end)::public.zuweisung_status,
--             coalesce(nullif(s2.e ->> 'ts', '')::timestamptz, b.entschieden_am),
--             (case when coalesce(s2.e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
--             nullif(btrim(coalesce(s2.e ->> 'grund', '')), ''),
--             nullif(s2.e ->> 'v', ''),
--             s2.e -> 'snap',
--             coalesce((s2.e ->> 'stellvertretend')::boolean, false),
--             nullif(btrim(coalesce(s2.e ->> 'erfasst_von', '')), ''))
--            is distinct from
--            (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
--             b.status, b.entschieden_am,
--             b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von)
--   )
--   select coalesce(array_agg(length(tag) || ':' || tag || nk), '{}') from d
-- $$;
-- revoke all on function public.bestaetigungen_abweichende_gruppen(jsonb, jsonb) from public, anon, authenticated;
--
-- create or replace function public.uebernahme_bestaetigungen_aenderungen()
-- returns int
-- language plpgsql
-- security definer
-- set search_path = public, pg_temp
-- as $$
-- declare
--   v_conf  jsonb;
--   v_conf2 jsonb;
--   v_gr    text[];
--   v_ganz  boolean := false;
--   v_k     text;
--   v_v     jsonb;
--   v_tag   text;
--   v_nk    text;
--   v_sk    text;
--   v_e     jsonb;
--   v_n     int := 0;
-- begin
--   v_conf  := coalesce(public.kv_json('state:conf'),  '{}'::jsonb);
--   v_conf2 := coalesce(public.kv_json('state:conf2'), '{}'::jsonb);
--   begin
--     v_gr := public.bestaetigungen_abweichende_gruppen(v_conf, v_conf2);
--   exception when others then
--     v_ganz := true;   -- die ganze Übernahme : dieselbe Meldung an derselben Stelle
--   end;
--   if v_ganz then return public.uebernahme_bestaetigungen(); end if;
--
--   perform set_config('josan.intern', 'on', true);
--   if cardinality(v_gr) = 0 then
--     perform set_config('josan.intern', '', true);
--     return 0;
--   end if;
--
--   -- La confirmation de SEMAINE v1 : « iso » ou « iso|whatsapp ».
--   for v_k, v_v in select key, value from jsonb_each(v_conf) loop
--     if jsonb_typeof(v_v) <> 'string' then continue; end if;
--     v_tag := split_part(v_k, '_', 1);
--     v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
--     if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
--     if not (length(v_tag) || ':' || v_tag || v_nk) = any (v_gr) then continue; end if;   -- LOT G2
--     insert into public.wochen_bestaetigungen as w (
--       woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
--       bestaetigt_am, quelle, source_key)
--     values (
--       (select p.id from public.plan_wochen p where p.tag = v_tag),
--       v_tag, v_nk, substring(v_k from length(v_tag) + 2),
--       (select m.id from public.mitarbeiter m
--         where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
--       nullif(split_part(v_v #>> '{}', '|', 1), '')::timestamptz,
--       (case when split_part(v_v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
--       'conf:' || v_k)
--     on conflict (woche_tag, namens_schluessel) do update set
--       bestaetigt_am = coalesce(excluded.bestaetigt_am, w.bestaetigt_am),
--       quelle = excluded.quelle, updated_at = now()
--     where (coalesce(excluded.bestaetigt_am, w.bestaetigt_am), excluded.quelle)
--           is distinct from (w.bestaetigt_am, w.quelle);
--     v_n := v_n + 1;
--   end loop;
--
--   -- L'extension tri-état : la couverture du clic, puis chaque réponse.
--   for v_k, v_v in select key, value from jsonb_each(v_conf2) loop
--     if jsonb_typeof(v_v) <> 'object' then continue; end if;
--     v_tag := split_part(v_k, '_', 1);
--     v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
--     if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
--     if not (length(v_tag) || ':' || v_tag || v_nk) = any (v_gr) then continue; end if;   -- LOT G2
--
--     insert into public.wochen_bestaetigungen as w (
--       woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
--       gedeckt_am, gedeckte_schluessel, source_key)
--     values (
--       (select p.id from public.plan_wochen p where p.tag = v_tag),
--       v_tag, v_nk, substring(v_k from length(v_tag) + 2),
--       (select m.id from public.mitarbeiter m
--         where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
--       nullif(v_v #>> '{gedeckt,am}', '')::timestamptz,
--       coalesce((select array_agg(s.value::jsonb #>> '{}')
--                 from jsonb_array_elements(public.als_array(v_v #> '{gedeckt,schluessel}')) as s), '{}'),
--       'conf:' || v_k)
--     on conflict (woche_tag, namens_schluessel) do update set
--       gedeckt_am = coalesce(excluded.gedeckt_am, w.gedeckt_am),
--       gedeckte_schluessel = case
--         when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
--         else excluded.gedeckte_schluessel end,
--       updated_at = now()
--     where (coalesce(excluded.gedeckt_am, w.gedeckt_am),
--            case when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
--                 else excluded.gedeckte_schluessel end)
--           is distinct from (w.gedeckt_am, w.gedeckte_schluessel);
--
--     for v_sk, v_e in select key, value from jsonb_each(public.als_objekt(v_v -> 'schichten')) loop
--       if jsonb_typeof(v_e) <> 'object' then continue; end if;
--       insert into public.schicht_bestaetigungen as b (
--         schicht_id, schicht_zeile_id, woche_id, woche_tag, namens_schluessel, name,
--         mitarbeiter_id, schicht_key, status, entschieden_am, quelle, grund,
--         fingerprint, schnappschuss, stellvertretend, erfasst_von, source_key)
--       values (
--         (select s.id from public.schichten s
--           where s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
--         (select z.id from public.schicht_zeilen z
--           where z.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':'
--                                || split_part(v_sk, ':', 2) || ':' || split_part(v_sk, ':', 3)),
--         (select p.id from public.plan_wochen p where p.tag = v_tag),
--         v_tag, v_nk, substring(v_k from length(v_tag) + 2),
--         (select m.id from public.mitarbeiter m
--           where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
--         v_sk,
--         (case when coalesce(v_e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
--               then v_e ->> 'st' else 'offen' end)::public.zuweisung_status,
--         coalesce(nullif(v_e ->> 'ts', '')::timestamptz, now()),
--         (case when coalesce(v_e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
--         nullif(btrim(coalesce(v_e ->> 'grund', '')), ''),
--         nullif(v_e ->> 'v', ''),
--         v_e -> 'snap',
--         coalesce((v_e ->> 'stellvertretend')::boolean, false),
--         nullif(btrim(coalesce(v_e ->> 'erfasst_von', '')), ''),
--         'conf2:' || v_k || '|' || v_sk)
--       on conflict (woche_tag, namens_schluessel, schicht_key) do update set
--         schicht_id = coalesce(excluded.schicht_id, b.schicht_id),
--         schicht_zeile_id = coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
--         woche_id = coalesce(excluded.woche_id, b.woche_id),
--         mitarbeiter_id = coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
--         status = excluded.status, entschieden_am = excluded.entschieden_am,
--         quelle = excluded.quelle, grund = excluded.grund,
--         fingerprint = excluded.fingerprint, schnappschuss = excluded.schnappschuss,
--         stellvertretend = excluded.stellvertretend, erfasst_von = excluded.erfasst_von,
--         updated_at = now()
--       where (coalesce(excluded.schicht_id, b.schicht_id), coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
--              coalesce(excluded.woche_id, b.woche_id), coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
--              -- une entrée sans `ts` prend now() à l'insertion : relue, elle ne change pas.
--              excluded.status, coalesce(nullif(v_e ->> 'ts', '')::timestamptz, b.entschieden_am),
--              excluded.quelle, excluded.grund, excluded.fingerprint, excluded.schnappschuss, excluded.stellvertretend, excluded.erfasst_von)
--             is distinct from
--             (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
--              b.status, b.entschieden_am,
--              b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von);
--       v_n := v_n + 1;
--     end loop;
--   end loop;
--
--   perform set_config('josan.intern', '', true);
--   return v_n;
-- end $$;
-- revoke all on function public.uebernahme_bestaetigungen_aenderungen() from public, anon, authenticated;
--
-- create or replace function public.kvs_bestaetigungen_paritaet()
-- returns jsonb
-- language sql
-- stable
-- security definer
-- set search_path = public, pg_temp
-- as $$
--   with kv as (
--     select split_part(e.eintrag_id, '_', 1) tag,
--            public.namens_schluessel(substring(e.eintrag_id from length(split_part(e.eintrag_id, '_', 1)) + 2)) nk
--       from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
--      where a.key = 'state:conf2' and public.kv_lesbar(a.value, 'objekt') and jsonb_typeof(e.daten) = 'object'
--   ), t as (select woche_tag, namens_schluessel from public.wochen_bestaetigungen)
--   select jsonb_build_object(
--     'unlesbar', (select count(*) from public.app_state a where a.key = 'state:conf2' and not public.kv_lesbar(a.value, 'objekt')),
--     'kv', (select count(*) from kv),
--     'tabelle', (select count(*) from t),
--     'fehlt', (select count(*) from kv where not exists (select 1 from t where t.woche_tag = kv.tag and t.namens_schluessel = kv.nk)),
--     'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.tag = t.woche_tag and kv.nk = t.namens_schluessel)),
--     'schicht_antworten', (select count(*) from public.schicht_bestaetigungen),
--     'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
--                     where f.domaene = 'bestaetigungen' and f.am > now() - interval '24 hours'))
-- $$;
-- revoke all on function public.kvs_bestaetigungen_paritaet() from public, anon, authenticated;
