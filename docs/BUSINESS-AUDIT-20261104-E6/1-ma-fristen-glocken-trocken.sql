-- =============================================================================
-- LOT E6 · 1 · TROCKEN (lecture seule) — cloches serveur du Mitarbeiter
-- (après application des migrations 20261105040000…040300, AVANT le premier
-- passage de la tâche « ma-fristen-glocken », 06:23 UTC)
-- =============================================================================
-- Ce que le premier passage ferait, sans rien écrire :
--  · dokumente    : le soll (= ce que la passe Verwaltung enverrait aujourd'hui au
--                   porteur), par ligne de destinataire : NEU, WIEDER (retirée, revient),
--                   GEAENDERT, IDENTISCH (rien) ; ce qui serait RETIRÉ (document
--                   prolongé, supprimé) ; les adresses sans compte ;
--  · unterweisung : idem pour uw-faellig (J-14 / J-3 / J) ;
--  · ln_unterschrift : les demandes vivantes et leur âge (J+2 → rappel 1, J+4 →
--                   rappel 2) — le retrait « erledigt » se lit au passage réel ;
--  · les interrupteurs et la tâche.
-- Contrôle écran conseillé : ouvrir Verwaltung › Dokumente & Scheine (profil
-- verwaltung) et comparer « Läuft demnächst ab » aux lignes dok-ablauf-ma.
-- Pour observer avant le premier passage : poser l'interrupteur, p. ex.
--   update public.app_config set value = value || '{"dokumente:fristen_server":"aus"}'::jsonb where key = 'read_from';
-- et le retirer ensuite (value - 'dokumente:fristen_server').
-- Lancement : begin transaction read only; <ce fichier>; rollback;
-- =============================================================================
with dsoll as (select * from public.dok_ablauf_ma_soll()),
usoll as (select * from public.uw_faellig_soll()),
alle as (select 'dokumente' as fam, * from dsoll union all select 'unterweisung', * from usoll),
ziel as (
  select a.fam, a.quelle_id, e.emp, a.typ, a.prioritaet,
         left(coalesce(nullif(btrim(a.titel), ''), 'Benachrichtigung'), 200) as titel,
         nullif(left(coalesce(a.text, ''), 2000), '') as text, a.ziel, a.daten
    from alle a left join lateral (select public.glocke_empfaenger(a.an) as emp) e on true
),
fall as (
  select z.fam,
         case when z.emp is null then 'ohne_konto'
              when n.id is null then 'neu'
              when n.zurueckgezogen_am is not null then 'wieder'
              when (n.typ, n.prioritaet::text, n.titel, n.text, n.ziel, n.daten) is distinct from
                   (z.typ, z.prioritaet, z.titel, z.text, z.ziel, z.daten) then 'geaendert'
              else 'identisch' end as fall
    from ziel z
    left join public.notifications n on n.empfaenger_id = z.emp and n.quelle_id = z.quelle_id
),
verw as (select a.value::jsonb v from public.app_state a where a.key = 'state:verwaltung'),
ln as (
  select distinct on (n.quelle_id) n.quelle_id,
         (now() at time zone 'Europe/Berlin')::date - (min(n.created_at) over (partition by n.quelle_id) at time zone 'Europe/Berlin')::date as tage
    from public.notifications n
   where n.zurueckgezogen_am is null and n.typ = 'ln_unterschrift_angefordert'
     and n.quelle_id like 'ln-zur-unterschrift:%' and n.quelle_id !~ ':erinnerung:[0-9]+$'
   order by n.quelle_id
)
select jsonb_build_object(
  'dokumente', jsonb_build_object(
    'soll', (select count(*) from dsoll),
    'faelle', coalesce((select jsonb_object_agg(fall, n) from (select fall, count(*) n from fall where fam = 'dokumente' group by 1) x), '{}'::jsonb),
    'wuerde_zurueckziehen', (select count(*) from public.notifications x, verw
       where x.zurueckgezogen_am is null and x.typ = 'dokument_ablauf'
         and x.quelle_id ~ '^dok-ablauf-ma:[^:]+:[^:]*:[^:]+$'
         and not exists (
           select 1 from (select e from jsonb_array_elements(case when jsonb_typeof(verw.v -> 'maDokumente') = 'array' then verw.v -> 'maDokumente' else '[]' end) with ordinality a(e, o)
                           where jsonb_typeof(e) = 'object' and public.uk_js_text(e -> 'id') = (regexp_match(x.quelle_id, '^dok-ablauf-ma:([^:]+):'))[1]
                           order by o desc limit 1) letzt
            where not public.uk_js_wahr(letzt.e -> 'deletedAt')
              and (case when public.uk_js_wahr(letzt.e -> 'ablaufAm') then public.uk_js_text(letzt.e -> 'ablaufAm') else '' end)
                  = (regexp_match(x.quelle_id, '^dok-ablauf-ma:[^:]+:([^:]*):'))[1]))),
  'unterweisung', jsonb_build_object(
    'soll', (select count(*) from usoll),
    'faelle', coalesce((select jsonb_object_agg(fall, n) from (select fall, count(*) n from fall where fam = 'unterweisung' group by 1) x), '{}'::jsonb),
    'wuerde_zurueckziehen', (select count(*) from public.notifications x
       where x.zurueckgezogen_am is null and x.typ = 'unterweisung_faellig' and x.quelle_id like 'uw-faellig:%'
         and not exists (select 1 from public.uw_massgeblich() m where 'ma:' || m.ma = x.an
                          and m.schulung_id = x.daten ->> 'schulungId' and m.ablauf_roh = x.daten ->> 'ablaufAm'))),
  'ln_unterschrift', jsonb_build_object(
    'anfragen', (select count(*) from ln),
    'erinnerung_1', (select count(*) from ln where tage between 2 and 3),
    'erinnerung_2', (select count(*) from ln where tage >= 4)),
  'schalter', jsonb_build_object(
    'dokumente', coalesce((select c.value ->> 'dokumente:fristen_server' from public.app_config c where c.key = 'read_from'), 'an'),
    'unterweisung', coalesce((select c.value ->> 'unterweisung:fristen_server' from public.app_config c where c.key = 'read_from'), 'an'),
    'ln', coalesce((select c.value ->> 'ln:unterschrift_server' from public.app_config c where c.key = 'read_from'), 'an')),
  'cron', (select jsonb_agg(jsonb_build_object('name', jobname, 'plan', schedule)) from cron.job where jobname = 'ma-fristen-glocken')
);
