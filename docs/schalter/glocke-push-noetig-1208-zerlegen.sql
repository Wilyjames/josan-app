-- =============================================================================
-- DÉCOMPOSITION À BLANC · les pushes de la GF (M3, 08.12.2026) — LECTURE SEULE, COMPTES SEULEMENT, AUCUN NOM.
-- Les 7 derniers jours, pushes PARTIS (push_ergebnis = 'gesendet', hors sonde) vers les comptes qui portent le profil
-- chefin (drole ou droles). Décomposés par forme d'adresse (konto: / dispo / dispo:<profil> / ma: / autre) ×
-- catégorie (glocke_noetig_kategorie, recopiée en ligne) × priorité ; « unter_an » = ce qui partirait sous la clé
-- glocke:push_noetig_1208 AN, règle de 20261208030000 (commit 2 : le compte jugé par la Leitung, konto: ②'),
-- recopiée en ligne (le banc m3-glocke-push-1208 prouve l'égalité avec la fonction). Puis les 30 typ les plus
-- fréquents (noms techniques, pas de personne). app_config non lu. Transaction READ ONLY, annulée.
-- =============================================================================
begin transaction read only;

with gf as (     -- les comptes de la GF : un profil chefin (drole ou droles), hors salarié
  select p.id from public.profiles p
   where coalesce(p.role::text, '') <> 'mitarbeiter' and (p.drole = 'chefin' or 'chefin' = any (coalesce(p.droles, '{}')))
), zeilen as (
  select n.id, n.empfaenger_id, n.typ as typ_roh, coalesce(n.an, '') as an, lower(coalesce(n.typ, '')) as t,
         lower(coalesce(n.prioritaet::text, '')) as p, n.deadline
    from public.notifications n
   where n.push_ergebnis = 'gesendet'
     and n.empfaenger_id in (select gf.id from gf)
     and n.typ is distinct from 'push_probe'
     and n.push_gesendet_am >= now() - interval '7 days'
), kat as (   -- = glocke_noetig_kategorie
  select z.*, case
    when t ~ 'eskal|braucht_gf' then 'eskalation'
    when t ~ '(freigabe|genehmig|entscheiden|entscheidung|antrag_neu|rueckfrage|stellungnahme_offen|stellungnahme_ohne_antwort|kette_freigabe_noetig|unterschrift_angefordert|lohnabzug|vorschuss|nachtrag_eingereicht|kaution|ausnahme|machbarkeit|^urlaub$|kraftstoff_anfrage$)'
         and not t ~ '(entschieden|genehmigt|freigegeben|geprueft|korrigiert|zurueckgenommen|zurueckgezogen|wiederhergestellt|erledigt|abgelehnt$|angenommen|storniert|beendet|bezahlt|_zurueck$)'
      then 'entscheidung'
    when t ~ '(arbeitsunfall|unfall|notfall|vertrag_endet|vertrag_abgelaufen|dokument_ablauf|tuev|fuehrerschein|unterweisung|au_fehlt|bussgeld|versicherung|frist)' then 'recht'
    when t ~ '(^aufgabe_|^ziel_|team_anforderung)' then 'aufgabe'
    when t ~ '(backup|werksreset|recht_geaendert|schalter|push_fehlt|konto|dashboards_zurueckgesetzt|assistent_wache|kv_spiegel|fehler|^err$|daten_unvollstaendig|verlauf_richtiggestellt|protokolle_geloescht|regelwerk|woerterbuch)' then 'technik'
    else 'betrieb' end as k
    from zeilen z
), profil as (   -- les profils Dispo de chaque compte (drole hors Mitarbeiter + droles)
  select distinct p.id, d
    from public.profiles p,
         unnest(array[case when coalesce(p.role::text, '') = 'mitarbeiter' then null else p.drole end] || coalesce(p.droles, '{}')) as x(d)
   where d is not null and d <> ''
), leit as (     -- par compte : ses profils de Leitung (l) et tous ses profils (alle)
  select id, array_agg(d) filter (where d in ('master', 'chefin', 'teamleiter')) as l, array_agg(d) as alle
    from profil group by id
), bewertet as (  -- = glocke_push_noetig (règle du compte, jugé par la Leitung)
  select k.*, case
    when lt.l is null then true
    when k.an like 'konto:%' then k.p in ('kritisch', 'wichtig', 'hoch') or k.deadline is not null or k.k <> 'betrieb' or k.t ~ 'erwaehnung'
    when k.an = 'dispo' then ('master' = any (lt.l) and k.k = 'technik')
                          or ('chefin' = any (lt.l) and (k.k in ('entscheidung', 'eskalation') or (k.k = 'recht' and k.p = 'kritisch')))
                          or ('teamleiter' = any (lt.l) and (k.k in ('aufgabe', 'eskalation') or (k.k = 'recht' and k.p = 'kritisch')))
    when k.an like 'dispo:%' then case
      when substr(k.an, 7) = any (lt.alle) then k.p in ('kritisch', 'wichtig', 'hoch') or k.deadline is not null or k.k <> 'betrieb'
      else not ('master' = any (lt.l)) end
    else true end as bleibt
    from kat k left join leit lt on lt.id = k.empfaenger_id
), formen as (
  select b.*, case when b.an like 'konto:%' then 'konto:'
                   when b.an = 'dispo' then 'dispo'
                   when b.an like 'dispo:%' then b.an
                   when b.an like 'ma:%' then 'ma:'
                   when b.an = '' then '(ohne)'
                   else 'autre' end as form
    from bewertet b
)
select case when grouping(f.form) = 1 then 'ZUSAMMEN' else f.form end as form,
       case when grouping(f.k) = 1 then '*' else f.k end as kategorie,
       case when grouping(f.p) = 1 then '*' else f.p end as prioritaet,
       count(distinct f.empfaenger_id) as konten,
       count(*) as pushes_heute,
       count(*) filter (where f.bleibt) as unter_an,
       count(*) filter (where not f.bleibt) as weniger
  from formen f
 group by grouping sets ((f.form, f.k, f.p), (f.form), ())
 order by grouping(f.form), f.form, grouping(f.k), pushes_heute desc;

with gf as (     -- les comptes de la GF : un profil chefin (drole ou droles), hors salarié
  select p.id from public.profiles p
   where coalesce(p.role::text, '') <> 'mitarbeiter' and (p.drole = 'chefin' or 'chefin' = any (coalesce(p.droles, '{}')))
), zeilen as (
  select n.id, n.empfaenger_id, n.typ as typ_roh, coalesce(n.an, '') as an, lower(coalesce(n.typ, '')) as t,
         lower(coalesce(n.prioritaet::text, '')) as p, n.deadline
    from public.notifications n
   where n.push_ergebnis = 'gesendet'
     and n.empfaenger_id in (select gf.id from gf)
     and n.typ is distinct from 'push_probe'
     and n.push_gesendet_am >= now() - interval '7 days'
), kat as (   -- = glocke_noetig_kategorie
  select z.*, case
    when t ~ 'eskal|braucht_gf' then 'eskalation'
    when t ~ '(freigabe|genehmig|entscheiden|entscheidung|antrag_neu|rueckfrage|stellungnahme_offen|stellungnahme_ohne_antwort|kette_freigabe_noetig|unterschrift_angefordert|lohnabzug|vorschuss|nachtrag_eingereicht|kaution|ausnahme|machbarkeit|^urlaub$|kraftstoff_anfrage$)'
         and not t ~ '(entschieden|genehmigt|freigegeben|geprueft|korrigiert|zurueckgenommen|zurueckgezogen|wiederhergestellt|erledigt|abgelehnt$|angenommen|storniert|beendet|bezahlt|_zurueck$)'
      then 'entscheidung'
    when t ~ '(arbeitsunfall|unfall|notfall|vertrag_endet|vertrag_abgelaufen|dokument_ablauf|tuev|fuehrerschein|unterweisung|au_fehlt|bussgeld|versicherung|frist)' then 'recht'
    when t ~ '(^aufgabe_|^ziel_|team_anforderung)' then 'aufgabe'
    when t ~ '(backup|werksreset|recht_geaendert|schalter|push_fehlt|konto|dashboards_zurueckgesetzt|assistent_wache|kv_spiegel|fehler|^err$|daten_unvollstaendig|verlauf_richtiggestellt|protokolle_geloescht|regelwerk|woerterbuch)' then 'technik'
    else 'betrieb' end as k
    from zeilen z
), profil as (   -- les profils Dispo de chaque compte (drole hors Mitarbeiter + droles)
  select distinct p.id, d
    from public.profiles p,
         unnest(array[case when coalesce(p.role::text, '') = 'mitarbeiter' then null else p.drole end] || coalesce(p.droles, '{}')) as x(d)
   where d is not null and d <> ''
), leit as (     -- par compte : ses profils de Leitung (l) et tous ses profils (alle)
  select id, array_agg(d) filter (where d in ('master', 'chefin', 'teamleiter')) as l, array_agg(d) as alle
    from profil group by id
), bewertet as (  -- = glocke_push_noetig (règle du compte, jugé par la Leitung)
  select k.*, case
    when lt.l is null then true
    when k.an like 'konto:%' then k.p in ('kritisch', 'wichtig', 'hoch') or k.deadline is not null or k.k <> 'betrieb' or k.t ~ 'erwaehnung'
    when k.an = 'dispo' then ('master' = any (lt.l) and k.k = 'technik')
                          or ('chefin' = any (lt.l) and (k.k in ('entscheidung', 'eskalation') or (k.k = 'recht' and k.p = 'kritisch')))
                          or ('teamleiter' = any (lt.l) and (k.k in ('aufgabe', 'eskalation') or (k.k = 'recht' and k.p = 'kritisch')))
    when k.an like 'dispo:%' then case
      when substr(k.an, 7) = any (lt.alle) then k.p in ('kritisch', 'wichtig', 'hoch') or k.deadline is not null or k.k <> 'betrieb'
      else not ('master' = any (lt.l)) end
    else true end as bleibt
    from kat k left join leit lt on lt.id = k.empfaenger_id
)
select b.typ_roh as typ, b.an like 'konto:%' as konto, b.k as kategorie, b.p as prioritaet,
       count(*) as pushes_heute, count(*) filter (where b.bleibt) as unter_an
  from bewertet b
 group by 1, 2, 3, 4
 order by pushes_heute desc
 limit 30;

rollback;
