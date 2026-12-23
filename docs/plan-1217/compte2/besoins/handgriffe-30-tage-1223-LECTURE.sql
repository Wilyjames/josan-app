-- C2-VITESSE-SERVEUR (23.12.2026), pour C2-SIM-FREI : LECTURE SEULE, production. L'usage réel des gestes sur 30 jours : un type et un nombre, rien d'autre.
-- Seuls passent les types écrits comme un code (minuscules, chiffres, _ : . -) : un texte libre n'apparaît jamais. La paie est laissée dehors.
begin transaction read only; set local statement_timeout = '30s';
-- H1 · ce que les personnes ont fait dans l'app (journal) ; le type est dans la colonne « aktion »
select e.aktion, count(*) as nombre from public.event_log e
 where e.am > now() - interval '30 days' and e.akteur is not null and coalesce(e.demo, false) is false and e.aktion ~ '^[a-z0-9_:.-]{2,60}$' and e.aktion !~ '(lohn|gehalt|stundensatz)'
 group by 1 order by 2 desc, 1 limit 40;
-- H2 · les Aufträge du Zwilling ; le type est dans la colonne « geste »
select a.geste, count(*) as nombre, count(*) filter (where a.ausgefuehrt_am is not null) as ausgefuehrt from public.zwilling_auftraege a
 where a.erstellt_am > now() - interval '30 days' and a.geste ~ '^[A-Za-z0-9_:.-]{2,60}$' and a.geste !~* '(lohn|gehalt|stundensatz)' group by 1 order by 2 desc, 1 limit 40;
-- H3 · les gestes mesurés par le Zwilling ; le type est dans la colonne « art »
select g.art, count(*) as nombre from public.zwilling_messung_geste g where g.am > now() - interval '30 days' and g.art ~ '^[A-Za-z0-9_:.-]{2,60}$' group by 1 order by 2 desc, 1 limit 40;
rollback;
