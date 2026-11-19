-- ============================================================================
-- bedarf-glocke-zaehlen.sql — M6.rappels, 19.11 (DEMANDE 718h)
-- LECTURE SEULE. Aucun nom, aucun texte de cloche : seulement des CHIFFRES.
-- Code de référence : e27d61b295
--   src/modules/fuhrpark/planBedarf.js  (autoZeilen, fahrzeugBedarf, bedarfGlocken)
--   src/modules/fuhrpark/bedarfGlocke.js (sentinelle, envoi + raeumeAuf)
--   supabase glocke_senden (20261107170000), glocke_empfaenger (20261029180800),
--   hat_recht_fuer (20261028030000).
-- En prod : read_from.notifications = "tables", notifications:kv = "aus"
-- → la table public.notifications est la seule source.
--
-- À lancer tel quel. La transaction est READ ONLY et se termine par ROLLBACK.
-- ============================================================================
begin transaction read only;

-- ① Les cloches fz_bedarf déjà posées
--    (ce qui ne repartira PAS si le texte n'a pas changé).
select
  count(*)                                                        as lignes_total,
  count(*) filter (where zurueckgezogen_am is null)               as ouvertes,
  count(*) filter (where zurueckgezogen_am is null and gelesen_am is null) as ouvertes_non_lues,
  count(distinct quelle_id) filter (where zurueckgezogen_am is null) as ids_ouverts,
  count(distinct empfaenger_id) filter (where zurueckgezogen_am is null) as comptes_destinataires,
  count(distinct absender_id)                                     as comptes_emetteurs,
  count(*) filter (where zurueckgezogen_am is null
     and (created_at at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date)
                                                                  as ouvertes_creees_aujourdhui,
  max(created_at)                                                 as derniere_ecriture
from public.notifications
where typ = 'fz_bedarf';

-- ①b Les mêmes, par semaine du besoin (le lundi est dans l'id : fz-bedarf:<lundi>:…)
select split_part(quelle_id, ':', 2)                  as lundi,
       count(*) filter (where zurueckgezogen_am is null) as ouvertes
from public.notifications
where typ = 'fz_bedarf'
group by 1 order by 1;

-- ② Les besoins que la sentinelle verrait DEMAIN (jour de Berlin).
--    Même règle que fahrzeugBedarf :
--    · semaines = celle du jour et la suivante (bedarfWochen) ;
--    · un besoin = (semaine, MA), avec les jours où la case Auto est cochée ;
--    · la personne retenue est celle de « abgerechnet », sinon « gemeldet »
--      (effektiveZelle) ;
--    · le besoin est OUVERT si un jour au moins n'a pas de véhicule
--      (période de fahrzeug_zuordnungen, sinon le conducteur courant de la fiche),
--      ou si ce véhicule est à l'atelier ou immobilisé, ou si son TÜV est dépassé.
--    NON REPRIS ICI (ils ne peuvent qu'AJOUTER des besoins ouverts) : les places
--    (sitzplaetze), le permis, et le MA absent de la liste.
--    Donc : besoins_ouverts_min ≤ ce que le code ouvrira ≤ besoins_total.
with tag as (
  select ((now() at time zone 'Europe/Berlin')::date + 1) as d
), wochen as (
  select (d - (extract(isodow from d)::int - 1))     as m1,
         (d - (extract(isodow from d)::int - 1)) + 7 as m2
  from tag
), zeilen as (
  select s.datum,
         s.baustelle_id,
         (s.datum - (extract(isodow from s.datum)::int - 1)) as montag,
         coalesce(nullif(btrim(z.abgerechnet_kv_id), ''), nullif(btrim(z.gemeldet_kv_id), '')) as kv,
         coalesce(nullif(btrim(z.abgerechnet_name), ''), nullif(btrim(z.gemeldet_name), ''))   as nom,
         z.mit_auto
  from public.schicht_zeilen z
  join public.schichten s on s.id = z.schicht_id
  cross join wochen w
  where s.datum between w.m1 and w.m2 + 6
), auto_zeilen as (
  select zl.*,
         coalesce(zl.kv, lower(zl.nom)) as cle_ma,
         (select m.id from public.mitarbeiter m
           where m.source_key = zl.kv or m.id::text = zl.kv limit 1) as ma_uuid
  from zeilen zl
  where zl.mit_auto and zl.nom is not null
), jour_vehicule as (
  select a.montag, a.cle_ma, a.datum,
         coalesce(
           (select fz.fahrzeug_id from public.fahrzeug_zuordnungen fz
             where fz.mitarbeiter_id = a.ma_uuid
               and (fz.von at time zone 'Europe/Berlin')::date <= a.datum
               and (fz.bis is null or a.datum <= (fz.bis at time zone 'Europe/Berlin')::date)
             order by fz.von desc limit 1),
           (select f.id from public.fahrzeuge f
             where f.aktueller_mitarbeiter_id = a.ma_uuid
               and not exists (select 1 from public.fahrzeug_zuordnungen o
                                where o.fahrzeug_id = f.id
                                  and (o.von at time zone 'Europe/Berlin')::date <= a.datum
                                  and (o.bis is null or a.datum <= (o.bis at time zone 'Europe/Berlin')::date))
             limit 1)
         ) as fahrzeug_id
  from auto_zeilen a
), jour_juge as (
  select j.montag, j.cle_ma,
         (j.fahrzeug_id is null
          or f.id is null
          or f.status::text in ('werkstatt', 'stillgelegt')
          or (f.tuev_bis is not null and f.tuev_bis < j.datum)) as jour_ouvert
  from jour_vehicule j
  left join public.fahrzeuge f on f.id = j.fahrzeug_id
), besoins as (
  select montag, cle_ma, bool_or(jour_ouvert) as ouvert
  from jour_juge group by montag, cle_ma
)
select
  (select count(*) from besoins)                         as besoins_total,
  (select count(*) from besoins where ouvert)            as besoins_ouverts_min,
  (select count(*) from besoins b, wochen w where b.montag = w.m1) as besoins_semaine_1,
  (select count(*) from besoins b, wochen w where b.montag = w.m2) as besoins_semaine_2,
  (select count(*) from public.glocke_empfaenger('dispo:fuhrpark')) as comptes_dispo_fuhrpark,
  (select count(*) from public.glocke_empfaenger('dispo:chefin'))   as comptes_dispo_chefin;
-- Cloches au plus au premier passage :
--   besoins_total × (comptes_dispo_fuhrpark + comptes_dispo_chefin).
-- Un compte « master » reçoit les deux adresses, donc 2 cloches par besoin.

-- ③ Les comptes qui ENVERRAIENT (fuhrpark:bedarf_glocke_nur_voll = "an") :
--    fuhrpark.select ET (fuhrpark.voll_lesen OU fuhrpark.write OU sonder.fuehrerschein_pflegen).
--    Jugé sur role_permissions (hat_recht_fuer), la règle du serveur.
select count(*) as comptes_emetteurs_possibles
from public.profiles p
where coalesce(p.aktiv, true)
  and coalesce(p.role, '') <> 'mitarbeiter'
  and public.hat_recht_fuer(p.id, 'fuhrpark.select')
  and (public.hat_recht_fuer(p.id, 'fuhrpark.voll_lesen')
       or public.hat_recht_fuer(p.id, 'fuhrpark.write')
       or public.hat_recht_fuer(p.id, 'sonder.fuehrerschein_pflegen'));

-- ④ Les cloches posées par un compte qui n'enverrait PLUS (ancien ping-pong) :
--    au premier passage, un compte autorisé les réécrit seulement si son texte diffère.
select count(*) as ouvertes_par_emetteur_non_autorise
from public.notifications n
where n.typ = 'fz_bedarf' and n.zurueckgezogen_am is null
  and not (public.hat_recht_fuer(n.absender_id, 'fuhrpark.select')
           and (public.hat_recht_fuer(n.absender_id, 'fuhrpark.voll_lesen')
                or public.hat_recht_fuer(n.absender_id, 'fuhrpark.write')
                or public.hat_recht_fuer(n.absender_id, 'sonder.fuehrerschein_pflegen')));

rollback;
