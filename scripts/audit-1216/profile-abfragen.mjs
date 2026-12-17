// Requêtes de scripts/audit-1216/profile-messung.mjs — SELECT/WITH seulement, comptes agrégés.
export const ABFRAGEN = {
  // schéma (noms de colonnes seulement) des tables de profils et de suppléance
  schema: `select table_name, string_agg(column_name || ':' || data_type, ', ' order by ordinal_position) spalten
    from information_schema.columns where table_schema = 'public'
     and table_name in ('profiles','zwilling_vertretung','zwilling_profil_traeger','role_permissions','netz_motor_vorgaenge')
   group by 1 order by 1`,
};
ABFRAGEN.tabellen_abwesenheit = `select table_name, string_agg(column_name, ', ' order by ordinal_position) spalten
    from information_schema.columns where table_schema = 'public'
     and (table_name ~* '(abwes|krank|urlaub|vertret)' ) and table_name !~* 'lohn'
   group by 1 order by 1`;
ABFRAGEN.rolle_enum = `select t.typname, string_agg(e.enumlabel, ',' order by e.enumsortorder) werte
    from pg_type t join pg_enum e on e.enumtypid = t.oid join information_schema.columns c
      on c.udt_name = t.typname and c.table_schema = 'public' and c.table_name in ('profiles','role_permissions')
   group by 1`;
// Les 15 profils Dispo (src/lib/roles.js DROLE_LABEL) et leur valeur d'enum « rolle » attendue
const PROFILE = `(values ('master','administrator'),('chefin','geschaeftsfuehrung'),('teamleiter','teamleiter'),('einsatzleiter','einsatzleiter'),
  ('unterkunft','unterkunft'),('fahrgemeinschaft','fahrgemeinschaft'),('statistiker','statistiker'),('projektmanager','projektmanager'),
  ('lohn','lohn'),('kraftstoff','kraftstoff'),('fuhrpark','fuhrpark'),('verwaltung','verwaltung'),('material','materialwirtschaft'),
  ('lnb','ln_manager'),('qm','qualitaetsmanagement')) as pr(drole, rolle)`;
ABFRAGEN.konten_role = `select coalesce(role,'∅') role, coalesce(aktiv, true) aktiv, count(*)::int n,
    count(*) filter (where drole is null)::int ohne_drole, count(*) filter (where cardinality(droles) > 1)::int mehrere_droles,
    count(*) filter (where zuletzt_gesehen_am > now() - interval '30 days')::int gesehen_30t
  from public.profiles group by 1, 2 order by 1, 2`;
ABFRAGEN.je_profil = `with pr as (select * from ${PROFILE}),
  t as (select profil, count(*)::int traeger from public.zwilling_profil_traeger where entfernt_am is null group by 1)
  select pr.drole profil,
    count(p.id) filter (where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = pr.drole)::int haupt_aktiv,
    count(p.id) filter (where p.role = 'disposition' and coalesce(p.aktiv, true) and pr.drole = any(coalesce(p.droles, '{}')) and p.drole is distinct from pr.drole)::int neben_aktiv,
    count(p.id) filter (where p.role = 'disposition' and coalesce(p.aktiv, true) and (p.drole = pr.drole or pr.drole = any(coalesce(p.droles, '{}'))) and p.zuletzt_gesehen_am > now() - interval '14 days')::int gesehen_14t,
    coalesce(max(t.traeger), 0) traeger_gewaehlt,
    (select coalesce(v.vertretung, '∅') from public.zwilling_vertretung v where v.profil = pr.drole) vertretung
  from pr left join public.profiles p on (p.drole = pr.drole or pr.drole = any(coalesce(p.droles, '{}')))
  left join t on t.profil = pr.drole group by pr.drole order by 1`;
ABFRAGEN.inkohaerent = `with pr as (select * from ${PROFILE}) select
   (select count(*) from public.profiles where role = 'disposition' and coalesce(aktiv, true) and drole is null)::int dispo_ohne_drole,
   (select count(*) from public.profiles where drole is not null and drole not in (select drole from pr))::int drole_unbekannt,
   (select count(*) from public.profiles p where exists (select 1 from unnest(coalesce(p.droles,'{}')) d where d not in (select drole from pr)))::int droles_unbekannt,
   (select count(*) from public.profiles where drole is not null and cardinality(coalesce(droles,'{}')) > 0 and not (drole = any(droles)))::int haupt_nicht_in_droles,
   (select count(*) from public.profiles where role is distinct from 'disposition' and drole is not null)::int nicht_dispo_mit_drole,
   (select count(*) from public.profiles where role = 'mitarbeiter' and cardinality(coalesce(droles,'{}')) > 0)::int ma_mit_droles,
   (select count(*) from public.profiles p join pr on pr.drole = p.drole where p.rolle is not null and p.rolle::text <> pr.rolle)::int rolle_enum_abweichend,
   (select count(*) from public.profiles p where p.role = 'disposition' and p.drole is not null and p.rolle is null)::int dispo_ohne_rolle_enum,
   (select count(*) from public.profiles where coalesce(aktiv, true) = false and (drole is not null or cardinality(coalesce(droles,'{}')) > 0))::int inaktiv_mit_profil,
   (select count(*) from public.zwilling_profil_traeger g left join public.profiles p on p.id = g.konto where g.entfernt_am is null and (p.id is null or coalesce(p.aktiv, true) = false))::int traeger_inaktiv_oder_fehlt,
   (select count(*) from public.zwilling_profil_traeger g join public.profiles p on p.id = g.konto where g.entfernt_am is null and not (p.drole = g.profil or g.profil = any(coalesce(p.droles,'{}'))))::int traeger_ohne_dieses_profil,
   (select count(*) from public.zwilling_profil_traeger g join public.profiles p on p.id = g.konto where g.entfernt_am is null and p.role is distinct from 'disposition')::int traeger_nicht_dispo,
   (select count(*) from public.zwilling_profil_traeger g where g.entfernt_am is null and g.profil not in (select drole from pr))::int traeger_profil_unbekannt`;
ABFRAGEN.vertretung_kette = `with pr as (select * from ${PROFILE}),
  k as (select drole from pr where exists (select 1 from public.profiles p where p.role='disposition' and coalesce(p.aktiv,true) and (p.drole=pr.drole or pr.drole=any(coalesce(p.droles,'{}')))))
  select (select count(*) from pr where drole not in (select profil from public.zwilling_vertretung))::int ohne_vertretung_zeile,
    (select count(*) from public.zwilling_vertretung where vertretung is null)::int vertretung_leer,
    (select count(*) from public.zwilling_vertretung where vertretung = profil)::int vertretung_selbst,
    (select count(*) from public.zwilling_vertretung where vertretung is not null and vertretung not in (select drole from k))::int vertretung_profil_ohne_konto,
    (select count(*) from public.zwilling_vertretung a join public.zwilling_vertretung b on b.profil = a.vertretung where b.vertretung = a.profil and a.profil < b.profil)::int kreise_zu_zweit,
    (select count(*) from pr where drole not in (select drole from k))::int profile_ohne_konto,
    (select count(*) from pr where drole not in (select profil from public.zwilling_profil_traeger where entfernt_am is null))::int profile_ohne_traeger`;
ABFRAGEN.role_permissions = `select rolle::text rolle, count(*)::int rechte from public.role_permissions group by 1 order by 1`;
ABFRAGEN.urlaub_heute = `select count(distinct f.mitarbeiter_id)::int ma_urlaub_heute from public.urlaub_freigaben f where f.status in ('genehmigt','freigegeben','bestaetigt') and current_date between f.von and f.bis`;
ABFRAGEN.vorgaenge_traeger = `select funktion_id, traeger_art, count(*)::int n, count(*) filter (where stand='offen')::int offen,
    count(*) filter (where stand='offen' and traeger is not null and traeger not in (select id from public.profiles where coalesce(aktiv,true)))::int offen_traeger_inaktiv
  from public.netz_motor_vorgaenge group by 1, 2 order by 1, 2`;
ABFRAGEN.schalter = `select k schluessel, coalesce(rf.value ->> k, '∅') stand
    from unnest(array['fix:nur_hauptprofil_1213','netz:profil_verteilung_1207','netz:profil_empfang_1206','netz:profil_teile_1206',
      'concept:planspiel_1215','zwilling:katalog_verteilung_1213','zwilling:autopilot_1214','hotfix:entlasten_1215']) k
    left join public.app_config rf on rf.key = 'read_from' order by 1`;
ABFRAGEN.schalter_hotfix = `select key, left(value::text, 40) stand from public.app_config where key ~ '(nur_haupt|vertret|traeger|profil_)' order by 1`;
ABFRAGEN.freigabe_enum = `select string_agg(e.enumlabel, ',') from pg_type t join pg_enum e on e.enumtypid = t.oid where t.typname = 'freigabe_status'`;
ABFRAGEN.gesehen = `select count(*) filter (where zuletzt_gesehen_am is null)::int nie, count(*) filter (where zuletzt_gesehen_am is not null)::int gesetzt,
    to_char(max(zuletzt_gesehen_am),'YYYY-MM') letzter_monat from public.profiles where role = 'disposition' and coalesce(aktiv,true)`;
ABFRAGEN.rolle_detail = `select p.drole, p.rolle::text rolle_enum, count(*)::int n from public.profiles p
   where p.role='disposition' and coalesce(p.aktiv,true) group by 1,2 order by 1,2`;
ABFRAGEN.traeger_detail = `select g.profil, p.drole haupt, count(*)::int n from public.zwilling_profil_traeger g join public.profiles p on p.id = g.konto
   where g.entfernt_am is null group by 1,2 order by 1`;
ABFRAGEN.droles_anzahl = `select cardinality(coalesce(droles,'{}')) anzahl_profile, count(*)::int konten from public.profiles
   where role='disposition' and coalesce(aktiv,true) group by 1 order by 1`;
// Résolution effective des porteurs (migration 20261213121300 ①) : (a) Träger choisis ; (b) principal ; (c) secondaire sauf principal master/chefin ; (d) personne
ABFRAGEN.traeger_effektiv = `with pr as (select * from ${PROFILE}),
  akt as (select id, drole, coalesce(droles,'{}') droles from public.profiles where role='disposition' and coalesce(aktiv,true)),
  a as (select g.profil, g.konto from public.zwilling_profil_traeger g join akt on akt.id = g.konto where g.entfernt_am is null),
  b as (select pr.drole profil, akt.id konto from pr join akt on akt.drole = pr.drole),
  c as (select pr.drole profil, akt.id konto from pr join akt on pr.drole = any(akt.droles) and akt.drole not in ('master','chefin') and akt.drole <> pr.drole),
  eff as (select pr.drole profil,
      case when exists (select 1 from a where a.profil=pr.drole) then 'a_gewaehlt' when exists (select 1 from b where b.profil=pr.drole) then 'b_haupt'
           when exists (select 1 from c where c.profil=pr.drole) then 'c_neben' else 'd_niemand' end stufe from pr),
  traeger as (select e.profil, x.konto from eff e join lateral (
      select konto from a where a.profil=e.profil and e.stufe='a_gewaehlt' union all
      select konto from b where b.profil=e.profil and e.stufe='b_haupt' union all
      select konto from c where c.profil=e.profil and e.stufe='c_neben') x on true)
  select e.profil, e.stufe, (select count(*) from traeger t where t.profil=e.profil)::int konten from eff e order by 1`;
ABFRAGEN.last_je_konto = `with pr as (select * from ${PROFILE}),
  akt as (select id, drole, coalesce(droles,'{}') droles from public.profiles where role='disposition' and coalesce(aktiv,true)),
  a as (select g.profil, g.konto from public.zwilling_profil_traeger g join akt on akt.id = g.konto where g.entfernt_am is null),
  b as (select pr.drole profil, akt.id konto from pr join akt on akt.drole = pr.drole),
  c as (select pr.drole profil, akt.id konto from pr join akt on pr.drole = any(akt.droles) and akt.drole not in ('master','chefin') and akt.drole <> pr.drole),
  t as (select profil, konto from a union select profil, konto from b where profil not in (select profil from a)
        union select profil, konto from c where profil not in (select profil from a) and profil not in (select profil from b)),
  je as (select konto, count(*)::int profile, count(*) filter (where (select count(*) from t t2 where t2.profil=t.profil)=1)::int allein from t group by 1)
  select profile profile_getragen, allein allein_getragen, count(*)::int konten from je group by 1,2 order by 1,2`;
ABFRAGEN.urlaub_heute = `select count(distinct f.mitarbeiter_id)::int ma_urlaub_heute,
   count(distinct f.mitarbeiter_id) filter (where f.mitarbeiter_id::text in (select coalesce(mitarbeiter_uuid::text, mitarbeiter_id) from public.profiles where role='disposition' and coalesce(aktiv,true) and mitarbeiter_id is not null))::int davon_dispo_konten
  from public.urlaub_freigaben f where f.status = 'freigegeben' and current_date between f.von and f.bis`;
ABFRAGEN.dispo_mit_ma = `select count(*) filter (where mitarbeiter_id is not null or mitarbeiter_uuid is not null)::int mit_ma_verknuepfung, count(*)::int alle
  from public.profiles where role='disposition' and coalesce(aktiv,true)`;
ABFRAGEN.rechte_schalter = `select coalesce((select value #>> '{}' from public.app_config where key = 'rechte_nur_aktives_profil'), '∅') rechte_nur_aktives_profil`;
// droits serveur effectifs (rollen_von) contre droits du seul profil principal : combien de comptes ont PLUS côté serveur
// droits serveur effectifs avec rechte_nur_aktives_profil AUS (rollen_von = rolle ∪ chaque drole/droles, 20261031123730)
// contre droits du seul profil principal — recalculé par la table de correspondance ci-dessus (rollen_von n'est pas appelable en lecture)
ABFRAGEN.rechte_ueberhang = `with pr as (select * from ${PROFILE}),
  akt as (select id, drole, rolle::text rolle, array[drole] || coalesce(droles,'{}') alle_droles from public.profiles where role='disposition' and coalesce(aktiv,true)),
  rr as (select akt.id, r from akt cross join lateral (select akt.rolle union select pr.rolle from pr where pr.drole = any(akt.alle_droles)) x(r) where r is not null),
  z as (select akt.id,
     (select count(distinct rp.permission) from public.role_permissions rp join rr on rr.r = rp.rolle::text and rr.id = akt.id) alle,
     (select count(distinct rp.permission) from public.role_permissions rp join pr on pr.rolle = rp.rolle::text and pr.drole = akt.drole) haupt,
     (select count(*) from rr where rr.id = akt.id) rollen from akt)
  select case when alle > haupt then 'mehr_als_hauptprofil' else 'gleich' end vergleich, count(*)::int konten,
    max(alle - haupt)::int max_zusatzrechte, max(rollen)::int max_rollen from z group by 1`;
ABFRAGEN.lese_sensibel = `select rolle::text rolle, string_agg(permission, ',' order by permission) rechte from public.role_permissions
   where permission ~* '(krank|gesund|medizin|abwes|adress|akte|dossier|personal)' and permission !~* 'lohn' group by 1 order by 1`;
ABFRAGEN.dispo_abwesend = `select count(*) filter (where archiviert_am is null)::int fenster_aktiv,
    count(*) filter (where archiviert_am is null and von <= current_date and (bis is null or bis >= current_date))::int heute,
    count(*) filter (where archiviert_am is null and bis is null)::int ohne_ende from public.tagesbericht_fenster`;
ABFRAGEN.schalter_zwilling = `select k schluessel, coalesce(rf.value ->> k, '∅') stand
    from unnest(array['zwilling:regler_1213','zwilling:ablauf_kontrolle_1213','zwilling:katalog_ueberall_1213','zwilling:eine_verteilung_1213',
      'netz:eskalation_katalog_1213','ui:mein_zwilling_premium_1205','zwilling:fokus_premium_1213','zwilling:schliessen_katalog_1213']) k
    left join public.app_config rf on rf.key = 'read_from' order by 1`;
ABFRAGEN.schalter_rechte = `select
   coalesce((select value->>'antraege_daten_nur_ansicht' from public.app_config where key='read_from'),'∅') antraege_daten_nur_ansicht,
   coalesce((select value->>'planung:nur_schreiben_plan' from public.app_config where key='read_from'),'∅') plan_nur_schreiben_plan`;
ABFRAGEN.rechte_stichprobe = `select permission, count(*)::int rollen, string_agg(rolle::text, ',' order by rolle::text) welche from public.role_permissions
   where permission in ('antraege.daten_lesen','plan.write','plan.anlegen','schreiben.plan','unterkunft.select') group by 1 order by 1`;
ABFRAGEN.aktiv_null = `select count(*) filter (where aktiv is null)::int aktiv_null, count(*) filter (where role is null or role not in ('disposition','mitarbeiter'))::int role_unbekannt from public.profiles`;
// contrôle (vérification 16.12) : quel profil a un Träger hors profil, et les Träger de fahrgemeinschaft/fuhrpark/kraftstoff sont-ils un même compte ?
ABFRAGEN.kontrolle_traeger = `select g.profil, p.drole haupt, (g.profil = any(coalesce(p.droles,'{}'))) in_droles, cardinality(coalesce(p.droles,'{}'))::int anzahl_droles
   from public.zwilling_profil_traeger g join public.profiles p on p.id = g.konto where g.entfernt_am is null order by 1`;
ABFRAGEN.kontrolle_gleiches_konto = `select count(distinct g.konto)::int konten from public.zwilling_profil_traeger g join public.profiles p on p.id = g.konto
   where g.entfernt_am is null and g.profil in ('fahrgemeinschaft','fuhrpark','kraftstoff') and p.drole = 'material'`;
ABFRAGEN.schalter_vorausblick = `select k schluessel, coalesce(rf.value ->> k, '∅') stand
    from unnest(array['zwilling:q2_konzept_1213','zwilling:alle_sinne_1213','zwilling:katalog_ueberall_1213']) k
    left join public.app_config rf on rf.key = 'read_from' order by 1`;
