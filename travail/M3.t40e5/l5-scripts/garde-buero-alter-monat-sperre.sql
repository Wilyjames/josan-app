-- ============================================================
--  L5 · buero:alter_monat_sperre — AUS CONTRE EIN, EN LECTURE SEULE (M3.t40e5, 14.11.2026).
--  La clé est une GARDE SERVEUR (migration 20261113432280, déclencheurs buero_monat_offen /
--  buero_freigabe_frei sur buero_zeiten) : EIN refuse aussi un UPDATE qui SORT une ligne d'un mois
--  Büro clos (buero_monatsabschluss.status = 'geschlossen') ou d'un mois dont le Lohn est libéré
--  (lohn_freigaben.status = 'freigegeben', même mitarbeiter_ref) — en changeant sa date ou sa personne.
--  AUS : seule la date NOUVELLE est jugée ; la ligne peut quitter le mois clos.
--  Personnes touchées = mitarbeiter_ref distincts qui ont au moins une ligne (non supprimée) dans un tel
--  mois : ce sont les lignes que EIN protège en plus. Rien n'est refusé à une ligne d'un mois ouvert.
--  SORTIE POUR LE BUS : des nombres seulement. Transaction READ ONLY.
-- ============================================================
begin transaction isolation level repeatable read read only;
with carte as (select coalesce((select c.value ->> 'buero:alter_monat_sperre' from public.app_config c where c.key = 'read_from'), '(absente = AUS)') as wert),
     z as (select b.mitarbeiter_ref, to_char(b.datum, 'YYYY-MM') as monat,
                  exists (select 1 from public.buero_monatsabschluss a where a.monat = to_char(b.datum, 'YYYY-MM') and a.status = 'geschlossen') as zu,
                  exists (select 1 from public.lohn_freigaben f where f.monat = to_char(b.datum, 'YYYY-MM') and f.mitarbeiter_ref = b.mitarbeiter_ref and f.status = 'freigegeben') as frei
             from public.buero_zeiten b where not b.geloescht)
select 'buero:alter_monat_sperre'                                                   as cle,
       (select wert from carte)                                                     as carte_prod,
       (select count(distinct mitarbeiter_ref) from z)                              as personnes_avec_lignes_buero,
       (select count(distinct mitarbeiter_ref) from z where zu or frei)             as personnes_touchees_ein_protege,
       (select count(*) from z where zu or frei)                                    as lignes_protegees_en_plus,
       (select count(distinct mitarbeiter_ref) from z where zu)                     as dont_personnes_mois_buero_clos,
       (select count(distinct mitarbeiter_ref) from z where frei)                   as dont_personnes_lohn_libere,
       (select string_agg(distinct monat, ',' order by monat) from z where zu or frei) as mois_en_cause;
rollback;
