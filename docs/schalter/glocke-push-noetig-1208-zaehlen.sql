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
), sieht as (    -- ceux qui VOIENT la ligne
  select k.id, pr.d
    from kat k join profil pr on pr.id = k.empfaenger_id
   where k.an = 'dispo' or (k.an like 'dispo:%' and (k.an = 'dispo:' || pr.d or pr.d = 'master'))
), urteil as (   -- = glocke_ist_noetig, puis « un seul profil qui la garde suffit »
  select s.id, bool_or(case
      when s.d not in ('master', 'chefin', 'teamleiter') then true
      when k.an like 'konto:%' then true
      when k.an = 'dispo:' || s.d then k.p in ('kritisch', 'wichtig', 'hoch') or k.deadline is not null or k.k <> 'betrieb'
      when k.an = 'dispo' then case s.d
        when 'chefin' then k.k in ('entscheidung', 'eskalation') or (k.k = 'recht' and k.p = 'kritisch')
        when 'teamleiter' then k.k in ('aufgabe', 'eskalation') or (k.k = 'recht' and k.p = 'kritisch')
        else k.k = 'technik' end
      else false end) as noetig
    from sieht s join kat k on k.id = s.id
   group by s.id
), bewertet as (  -- = glocke_push_noetig
  select k.*, case when not (k.an = 'dispo' or k.an like 'dispo:%') then true
                   when u.id is null then true
                   else u.noetig end as bleibt
    from kat k left join urteil u on u.id = k.id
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
