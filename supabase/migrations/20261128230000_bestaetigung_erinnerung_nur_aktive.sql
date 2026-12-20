-- =============================================================================
-- 20261128230000 · AUDIT APP (lot BEST, 28.11.2026) — LA RELANCE DE BESTÄTIGUNG NE VISE PLUS UNE FICHE INACTIVE.
-- =============================================================================
-- CONSTAT : le hotfix du matin (20261128090000) a appris au juge des homonymes de la PROJECTION MA
--   (app_state_a22_name_ok → state:conf / state:conf2 / state:wa) à ne compter que les fiches ACTIVES.
--   La relance serveur (bestaetigung_erinnern → bestaetigung_offen_anwesend → bestaetigung_offen) garde
--   deux lectures de public.mitarbeiter qui comptent encore les fiches INACTIVES :
--   · `pers.ma_id` (cellule SANS maId) : « limit 1 » sans ordre parmi toutes les fiches au même nom ;
--     en prod (lecture seule, 28.11), pour un des six noms concernés, ce « limit 1 » rend l'ancienne
--     fiche INACTIVE (sans compte) : la cloche « Schicht bestätigen » partirait à « ma:<fiche inactive> »,
--     l'homme actif ne serait jamais relancé ;
--   · `lese_id` (sous ma:homonym_kein_namensrueckfall = an) : « la SEULE fiche vivante » compte les
--     inactives → null → l'entrée conf2 « <tag>_<maId> » ne se lit que par le repli du nom.
--   Aujourd'hui toutes les cellules de ces six noms portent leur maId (défaut latent, 0 cloche fausse) ;
--   une cellule sans maId (import, ancienne semaine, saisie à la main) le déclenche.
-- LE GESTE : la même fonction, deux conditions — la fiche active d'abord pour `ma_id` (sinon l'ordre
--   d'avant), et « une seule fiche ACTIVE » pour `lese_id`. Deux fiches ACTIVES au même nom : inchangé
--   (lese_id null, ma_id = une des deux comme avant ; la cellule porte son maId). Corps repris de
--   pg_get_functiondef en PROD (28.11, lecture seule) : aucune greffe perdue. Droits identiques.
-- CHAMP : bestaetigung_offen seule (appelée par bestaetigung_offen_anwesend, bestaetigung_erinnern,
--   bestaetigung_einsatzplanung_erinnern). Aucune table écrite, aucune table ni fonction de paie.
-- ROLLBACK : rejouer la définition de 20261123110000_homonym_conf2_fusion.sql (bestaetigung_offen).
-- BANC : src/__tests__/ma-erreichbarkeit/best-1128-erinnerung-nur-aktive-pglite.test.js.
-- =============================================================================

create or replace function public.bestaetigung_offen(p_jetzt timestamp with time zone, p_wa jsonb, p_conf2 jsonb, p_conf jsonb)
 RETURNS TABLE(tag text, wk text, name text, ma_id text, beginn timestamp without time zone, erst_gesendet timestamp with time zone, ma_zelle text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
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
                 and public.namens_schluessel(m.name) = public.namens_schluessel(e.name)
               order by m.aktiv desc, m.source_key limit 1)) as ma_id   -- 20261128230000 : la fiche ACTIVE d'abord (une ancienne fiche inactive au même nom ne reçoit plus la cloche)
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
                       where m.deleted_at is null and m.aktiv and coalesce(m.source_key, '') <> ''   -- 20261128230000 : « la SEULE fiche vivante » = ACTIVE, comme app_state_a22_name_ok (20261128090000)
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
$function$;
revoke all on function public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;
