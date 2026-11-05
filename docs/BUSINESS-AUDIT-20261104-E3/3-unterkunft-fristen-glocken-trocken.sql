-- =============================================================================
-- LOT E3 · 3 · TROCKEN (lecture seule) — cloches Unterkunft Miete/Vertrag côté serveur
-- (après application de la migration 20261105010200, AVANT le premier passage
-- de la tâche « unterkunft-fristen-glocken », 05:47 UTC)
-- =============================================================================
-- Ce que le premier passage ferait, sans rien écrire : par famille, le soll
-- (= ce que l'Übersicht enverrait aujourd'hui), ce qui serait ÉCRIT (nouveau ou
-- changé), ce qui est déjà IDENTIQUE (rien), ce qui serait RETIRÉ.
-- Contrôle écran conseillé : ouvrir Unterkunft › Übersicht (profil unterkunft)
-- et comparer les lignes « Miete … » / « Vertrag endet … » au soll.
-- Pour observer avant le premier passage : poser l'interrupteur
--   update public.app_config set value = value || '{"unterkunft:fristen_server":"aus"}'::jsonb where key = 'read_from';
-- et le retirer ensuite (value - 'unterkunft:fristen_server').
-- Lancement : begin transaction read only; <ce fichier>; rollback;
-- =============================================================================
with soll as (select * from public.uk_fristen_soll()),
ziel as (
  select s.familie, s.quelle_id, e.emp, s.typ, s.prioritaet,
         left(coalesce(nullif(btrim(s.titel), ''), 'Benachrichtigung'), 200) as titel,
         nullif(left(coalesce(s.text, ''), 2000), '') as text
    from soll s, lateral (select public.glocke_empfaenger(s.an) as emp) e
),
vergleich as (
  select z.familie,
         case when n.id is null then 'neu'
              when n.zurueckgezogen_am is not null then 'wieder'
              when (n.typ, n.prioritaet::text, n.titel, n.text, n.ziel) is distinct from
                   (z.typ, z.prioritaet, z.titel, z.text, '{"view": "unterkunft"}'::jsonb) then 'geaendert'
              else 'identisch' end as fall
    from ziel z
    left join public.notifications n on n.empfaenger_id = z.emp and n.quelle_id = z.quelle_id
)
select jsonb_build_object(
  'soll_je_familie', (select jsonb_object_agg(familie, n) from (select familie, count(*) n from soll group by 1) x),
  'zeilen_je_fall', (select jsonb_object_agg(familie || ':' || fall, n) from (select familie, fall, count(*) n from vergleich group by 1, 2) x),
  'wuerde_zurueckziehen', (select count(*) from public.notifications x
     where x.zurueckgezogen_am is null
       and ((x.quelle_id like 'uk-zahlung:%' and x.typ in ('unterkunft_zahlung_faellig', 'unterkunft_zahlung_ueberfaellig'))
         or (x.quelle_id like 'uk-vertrag:%' and x.typ in ('unterkunft_vertrag_ablauf', 'unterkunft_kuendigungsfrist')))
       and not (x.quelle_id = any (array(select quelle_id from soll)))),
  'schalter', coalesce((select c.value ->> 'unterkunft:fristen_server' from public.app_config c where c.key = 'read_from'), 'an'),
  'cron', (select jsonb_agg(jsonb_build_object('name', jobname, 'plan', schedule)) from cron.job where jobname = 'unterkunft-fristen-glocken')
);
-- Mesuré AVANT (05.11.2026, lecture seule) : staging 32 cloches uk-zahlung et
-- 88 uk-vertrag vivantes (7 Zahlungen, 13 Verträge au KV) ; prod 0 (clés absentes).
