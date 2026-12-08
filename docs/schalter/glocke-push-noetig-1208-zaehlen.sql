-- =============================================================================
-- COMPTAGE À BLANC · glocke:push_noetig_1208 (M3, 08.12.2026) — LECTURE SEULE, COMPTES SEULEMENT, AUCUN NOM.
-- Les 7 derniers jours : pushes PARTIS (push_ergebnis = 'gesendet', hors sonde) par profil, aujourd'hui (clé AUS)
-- et ce qui serait parti sous la clé AN (la règle de 20261208030000, recopiée en ligne : ce fichier tourne AVANT la
-- pose, quand glocke_push_noetig() n'existe pas encore ; le banc m3-glocke-push-1208 prouve qu'il dit la même chose
-- que la fonction).
-- Profil = drole du compte (« mitarbeiter » pour un salarié), « +… » = ses droles. Aucune écriture : transaction
-- READ ONLY, annulée à la fin. app_config.value est text (jsonb accepté aussi) → ::jsonb.
-- =============================================================================
begin transaction read only;

-- l'état des deux clés (lecture)
select (c.value::text)::jsonb ->> 'glocke:noetig_1208' as glocke_noetig_1208,
       (c.value::text)::jsonb ->> 'glocke:push_noetig_1208' as glocke_push_noetig_1208
  from public.app_config c where c.key = 'read_from';

with zeilen as (
  select n.id, n.empfaenger_id, coalesce(n.an, '') as an, lower(coalesce(n.typ, '')) as t,
         lower(coalesce(n.prioritaet::text, '')) as p, n.deadline
    from public.notifications n
   where n.push_ergebnis = 'gesendet'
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
), mit_profil as (
  select b.*, case when p.role::text = 'mitarbeiter' then 'mitarbeiter' else coalesce(nullif(p.drole, ''), '(ohne)') end
              || case when cardinality(coalesce(p.droles, '{}')) > 0 then ' +' || array_to_string(p.droles, ',') else '' end as profil
    from bewertet b left join public.profiles p on p.id = b.empfaenger_id
)
select case when grouping(m.profil) = 1 then 'ZUSAMMEN' else m.profil end as profil,
       count(distinct m.empfaenger_id) as konten,
       count(*) as pushes_heute,
       count(*) filter (where m.bleibt) as pushes_unter_an,
       count(*) filter (where not m.bleibt) as weniger
  from mit_profil m
 group by grouping sets ((m.profil), ())
 order by grouping(m.profil), weniger desc, pushes_heute desc, profil;

rollback;
