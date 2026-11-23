-- ============================================================
--  20261123110000 · 1059-G (M8.r2, 23.11.2026, OUI M3 sur le principe ; POSE : décision du propriétaire) —
--  SOUS ma:homonym_kein_namensrueckfall AN, L'ENTRÉE conf2 « <tag>_<maId> » NE MASQUE PLUS L'ENTRÉE PAR NOM.
--
--  Mesuré en staging (diag 1059-E) : une entrée « <tag>_<maId> » PARTIELLE masquait l'entrée « <tag>_<nom> » ; le client
--  (n°1059-F, 0ca311966d, + 1059-G Q1) les FUSIONNE. Ce fichier donne la même règle au serveur, là où il LIT une Schicht :
--   ⓐ public.a22_wochen_eintrag_fusion(jsonb, text, text, text) returns jsonb — NEUVE, immutable, fermée. Jumelle de
--      lib/wochenEintrag.js#wochenEintragFusion : la clé de a22_wochen_eintrag_schluessel (inchangée) ; si c'est l'entrée
--      maId et qu'une entrée par nom existe ce jour-là, ses Schichten complètent (la Schicht de l'entrée maId gagne) ;
--      une entrée par nom au maId d'une AUTRE fiche n'est jamais fusionnée ; une entrée par nom SANS maId ne fournit
--      que les Schichten À RANG (« b<bloc>:t<jour>:p<rang> ») ;
--   ⓑ public.bestaetigung_offen — CREATE OR REPLACE du corps de 20261122200000, deux lignes : la colonne `e2` (l'entrée
--      lue) et le test « offen » sur e2. AUS : e2 = p_conf2 -> wk = ce qu'on lisait (p_conf2 #>> [k2, …], k2 = wk).
--      bestaetigung_offen_anwesend l'appelle : il suit.
--  NON TOUCHÉS, à dessein : conf2_vorbei_garde (la v1 est une chaîne de SEMAINE, ni fiche ni rang : la fusionner chez B
--  rouvrirait la fuite A22 — même décision que le client, 1059-G Q2) ; conf_v1_ma_garde (elle juge « toute la semaine
--  bestätigt » sur l'entrée ENTIÈRE : y fusionner l'entrée par nom partagée ferait juger la semaine de B sur les
--  Schichten de A). Les 4 autres corps de 20261122200000 n'appellent pas a22_wochen_eintrag_schluessel.
--  20261122200000 n'est pas réécrit. Retour : supabase/rollback/20261123110000_homonym_conf2_fusion_inverse.sql.
--  Banc : src/__tests__/m8r2-1059g/homonym-conf2-fusion-pglite.test.js (AUS identique, AN fusion, parité client/serveur).
-- ============================================================

create or replace function public.a22_wochen_eintrag_fusion(p_karte jsonb, p_tag text, p_name text, p_ma_id text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  with k as (
    select public.a22_wochen_eintrag_schluessel(p_karte, p_tag, p_name, p_ma_id) as k,
           nullif(btrim(coalesce(p_ma_id, '')), '') as id,
           coalesce(p_tag, '') || '_' || public.namens_schluessel(p_name) as alt
  ), x as (
    select k.*, p_karte -> k.k as e, p_karte -> k.alt as n,
           nullif(btrim(coalesce(p_karte -> k.alt ->> 'maId', '')), '') as nid
      from k
  )
  select case
    when x.k is null then null
    when x.id is null or x.k = x.alt or not (p_karte ? x.alt) then x.e
    when jsonb_typeof(x.e) is distinct from 'object' or jsonb_typeof(x.n) is distinct from 'object' then x.e
    when x.nid is not null and x.nid <> x.id and public.namens_schluessel(x.nid) <> public.namens_schluessel(x.id) then x.e
    else coalesce((
      select case when count(*) = 0 then x.e
                  else x.e || jsonb_build_object('schichten',
                         jsonb_object_agg(s.key, s.value) || (case when jsonb_typeof(x.e -> 'schichten') = 'object' then x.e -> 'schichten' else '{}'::jsonb end)) end
        from jsonb_each(case when jsonb_typeof(x.n -> 'schichten') = 'object' then x.n -> 'schichten' else '{}'::jsonb end) s
       where x.nid is not null or s.key ~ ':p\d+$'), x.e)
  end
  from x
$$;
revoke all on function public.a22_wochen_eintrag_fusion(jsonb, text, text, text) from public, anon, authenticated;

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
           case when a.an then coalesce(public.a22_wochen_eintrag_schluessel(p_conf, p.tag, p.name, p.lese_id), p.wk) else p.wk end as k1,
           -- 1059-G (fusion) : l'entrée conf2 LUE. AUS : p_conf2 -> wk, comme avant. AN : « <tag>_<maId> » complétée par
           --  l'entrée par nom (a22_wochen_eintrag_fusion, la règle du client lib/wochenEintrag.js#wochenEintragFusion).
           case when a.an then coalesce(public.a22_wochen_eintrag_fusion(p_conf2, p.tag, p.name, p.lese_id), p_conf2 -> p.wk) else p_conf2 -> p.wk end as e2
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
       and coalesce(e.e2 #>> array['schichten', 'b' || e.bi || ':t' || e.d || ':p' || e.pi, 'st'], 'offen')   -- 1059-G : l'entrée fusionnée (AUS : p_conf2 -> wk = p_conf2 -> k2)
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
