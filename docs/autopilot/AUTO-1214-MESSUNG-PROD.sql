-- AUTO-1214 · mesure en LECTURE SEULE pour DOK (prod) : combien des propositions « offen » du Netz partiraient seules sous
-- zwilling:autopilot_1214 au niveau 4. Agrégats seulement, aucun nom, aucune écriture. À exécuter avec le rôle service
-- (netz_motor_schutz n'est ouverte qu'à service_role). Le critère Projekte est celui de zwilling_autopilot_projekte (120200),
-- recopié en ligne parce que la fonction n'est pas posée.
with v as (
  select x.tun,
         public.netz_motor_schutz(x.ablauf_id, case when x.tun = 'starten' then 1 else x.nr end, x.quelle) as schutz,
         exists (select 1 from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
                  where a.art = 'modell' and a.element = x.ablauf_id
                    and (k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch') or k.id = '6d7add5cc7'
                         or exists (select 1 from public.zwilling_anker b where b.katalog_id = k.id
                                      and b.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)'))) as projekte
    from public.tagesbericht_netz_vorschlaege x
   where x.stand = 'offen'
)
select count(*)                                                                                       as wartet_heute,
       count(*) filter (where schutz = 'paie')                                                        as bleibt_lohn,
       count(*) filter (where schutz = 'neu')                                                         as bleibt_nicht_eingestuft,
       count(*) filter (where projekte and coalesce(schutz, '') not in ('paie', 'neu'))               as bleibt_projekte,
       count(*) filter (where not projekte and schutz in ('unumkehrbar', 'kunde') and tun <> 'starten') as allein_nach_24_std_einspruch,
       count(*) filter (where not projekte and coalesce(schutz, 'frei') not in ('paie', 'neu', 'unumkehrbar', 'kunde')
                          or (not projekte and schutz in ('unumkehrbar', 'kunde') and tun = 'starten'))   as allein_sofort
  from v;
-- Lecture : allein_sofort + allein_nach_24_std_einspruch = ce qui quitte « Wartet auf dich » ; le reste y demeure, avec sa
-- raison (Lohn, Projekte, nicht eingestuft). Ne compte pas les réglages ligne par ligne ni un domaine Abläufe réglé sous 4.
