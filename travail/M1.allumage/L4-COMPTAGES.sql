-- L4 · COMPTAGES (ordre M4 481u, A3) — M1.allumage (clone M5), 14.11 ~05:00Z. LECTURE SEULE. Une requête par bloc, sans variable psql
-- (outil sql-mondes de M4, is5j point 6). Résultat = NOMBRES par rôle, jamais un nom. Staging puis prod.
-- Rôles d'un compte : public.rollen_von(p.id) (multi-rôles, compte inactif = '{}'). Droits : role_permissions(rolle, permission).
-- Compte Dispo actif = p.aktiv is not false and p.role <> 'mitarbeiter'. Lu dans 20261031123730_c14 (rollen_von) et les fiches docs/schalter de la prod.
-- REMPLACE les requêtes « § COMPTAGES L4 » du PROGRAMME (elles joignaient rp.rolle = p.role : FAUX, p.role = mitarbeiter/dispo).

-- ===== l.29 stunden_ohne_plan_write (lot-l-sicherheit.md) : rôles qui PERDENT l'écriture des 6 clés Stunden
select rolle from public.role_permissions where permission = 'plan.write'
except select rolle from public.role_permissions where permission = 'plan.anlegen';

-- l.29 (suite) : comptes actifs portant ces rôles, par rôle
select r as rolle, count(distinct p.id) as comptes
  from public.profiles p, unnest(public.rollen_von(p.id)) r
 where p.aktiv is not false and p.role <> 'mitarbeiter'
   and r in (select rolle::text from public.role_permissions where permission = 'plan.write'
             except select rolle::text from public.role_permissions where permission = 'plan.anlegen')
 group by r order by r;

-- ===== l.26 chantier:spiegel_lesen_wie_kv : lignes concernées du miroir, puis comptes qui PERDENT (sans lohn.betraege_lesen)
select value -> 'dokumentationen' as spiegel from public.app_config where key = 'kv_spiegel';

select count(*) filter (where daten @> '{"betraege": true}' or daten @> '{"abteilungId": "lohn", "variante": ""}') as lignes_mit_betraegen,
       count(*) as lignes
  from public.dokumentationen;

select r as rolle, count(distinct p.id) as comptes_qui_perdent
  from public.profiles p, unnest(public.rollen_von(p.id)) r
 where p.aktiv is not false and p.role <> 'mitarbeiter'
   and not exists (select 1 from public.role_permissions rp where rp.permission = 'lohn.betraege_lesen' and rp.rolle::text = any (public.rollen_von(p.id)))
 group by r order by r;

-- ===== l.28 + l.31 verlauf:antraege_wie_bildschirm + porte c15 e21 (c15-e21-entscheiden.md) : Dispo actifs qui PERDENT chaque geste
with r(recht) as (values ('sonder.antrag_urlaub'), ('sonder.antrag_krank'), ('sonder.antrag_tausch'),
                         ('sonder.antrag_sonstige'), ('antraege.vorschuss_entscheiden'), ('sonder.woche_abrechnen'))
select r.recht,
       count(*) filter (where not exists (select 1 from public.role_permissions rp
                                           where rp.permission = r.recht
                                             and rp.rolle::text = any (public.rollen_von(p.id)))) as verlieren,
       count(*) as dispo_aktiv
  from public.profiles p cross join r
 where p.aktiv is not false
   and p.drole in (select d.drole from public.app_state_dispo_profil d)
 group by r.recht order by r.recht;

select tuer, scharf from public.app_state_c15_schalter where tuer in ('e21', 'e21_02', 'e23') order by tuer;

-- ===== l.27 arbeitsunfall:foto_nur_verbandbuch : photos concernées, puis comptes Dispo qui PERDENT la lecture (sans lesen.verbandbuch)
select count(*) filter (where nullif(btrim(coalesce(foto_datei, '')), '') is not null) as fotos, count(*) as meldungen
  from public.arbeitsunfaelle;

select r as rolle, count(distinct p.id) as comptes_qui_perdent
  from public.profiles p, unnest(public.rollen_von(p.id)) r
 where p.aktiv is not false and p.role <> 'mitarbeiter'
   and not exists (select 1 from public.role_permissions rp where rp.permission = 'lesen.verbandbuch' and rp.rolle::text = any (public.rollen_von(p.id)))
 group by r order by r;

-- ===== l.30 plan.sperre_serveur + plansperre.je_funktion (plan-sperre-serveur.md) : affectations à venir qui seraient refusées si on les AJOUTAIT
with z as (
  select w.tag as woche, s.datum, z.funktion, z.zweitfunktion,
         case when nullif(btrim(coalesce(z.abgerechnet_name, '')), '') is not null
              then z.abgerechnet_mitarbeiter_id else z.gemeldet_mitarbeiter_id end as ma
    from public.schicht_zeilen z
    join public.schichten s on s.id = z.schicht_id
    join public.plan_wochen w on w.id = s.woche_id
   where s.datum >= (now() at time zone 'Europe/Berlin')::date
), v as (
  select z.*, public.ma_gesperrte_funktionen(z.ma) as g from z
   where z.ma is not null and public.ma_voraussetzung_offen(z.ma)
)
select woche, min(datum) as ab, count(*)::int as zeilen, count(distinct ma)::int as personen
  from v
 where cardinality(g) = 0
    or (coalesce(public.funktions_code(funktion), '') = '' and coalesce(public.funktions_code(zweitfunktion), '') = '')
    or exists (select 1 from unnest(g) x where public.funktions_code(x) in (public.funktions_code(funktion), public.funktions_code(zweitfunktion)))
 group by woche order by min(datum);

select count(*) as typen_sperrt_wenn_fehlt from public.dokument_typen
 where aktiv and jsonb_array_length(public.als_array(daten -> 'fehltSperrtFuerFunktionen')) > 0;

-- ===== l.32 porte c15 e23 (droit DONNÉ, étroit) : comptes qui GAGNENT (schreiben.verwaltung)
select r as rolle, count(distinct p.id) as comptes_qui_gagnent
  from public.profiles p, unnest(public.rollen_von(p.id)) r
 where p.aktiv is not false and p.role <> 'mitarbeiter'
   and exists (select 1 from public.role_permissions rp where rp.permission = 'schreiben.verwaltung' and rp.rolle::text = any (public.rollen_von(p.id)))
 group by r order by r;

-- ===== l.50 material.ma_nicht_erhalten et l.51 kraftstoff.ma_doppel_lesen : comptes qui GAGNENT (MA actifs)
select count(*) as ma_actifs from public.profiles p where p.aktiv is not false and p.role = 'mitarbeiter';

-- ===== l.52 fuhrpark.rf2_archiv : condition schreib_zeile.fuhrpark, puis comptes qui peuvent archiver un véhicule
select value->>'schreib_zeile.fuhrpark' as schreib_zeile_fuhrpark, value->>'fuhrpark.rf2_archiv' as rf2 from public.app_config where key = 'read_from';

select r as rolle, count(distinct p.id) as comptes
  from public.profiles p, unnest(public.rollen_von(p.id)) r
 where p.aktiv is not false and p.role <> 'mitarbeiter'
   and exists (select 1 from public.role_permissions rp where rp.permission = 'schreiben.fuhrpark' and rp.rolle::text = any (public.rollen_von(p.id)))
 group by r order by r;

-- ===== l.53 geld_sicht.material : comptes qui PERDENT les montants (ni material.miete_geld ni schreiben.material)
select r as rolle, count(distinct p.id) as comptes_qui_perdent
  from public.profiles p, unnest(public.rollen_von(p.id)) r
 where p.aktiv is not false and p.role <> 'mitarbeiter'
   and not exists (select 1 from public.role_permissions rp where rp.permission in ('material.miete_geld', 'schreiben.material') and rp.rolle::text = any (public.rollen_von(p.id)))
 group by r order by r;

select public.geld_sicht_abgleichen();
