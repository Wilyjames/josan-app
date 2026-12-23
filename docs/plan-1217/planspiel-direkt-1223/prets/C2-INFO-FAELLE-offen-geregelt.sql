-- C2-INFO-FAELLE (demande de COORD2, 16:52) : parmi les Störungen de la direction, lesquelles sont déjà réglées ailleurs dans l'app ? LECTURE SEULE.
-- Des nombres seulement : aucun nom, aucun texte, aucun chantier. Un livre illisible arrête la requête, il ne donne jamais un faux zéro.
-- « geregelt » se ferme avec 147400, 147600 et 147700, sous zwilling:meldungen_ablegen_1223 ; « offen » reste à faire par une personne.
begin transaction read only;
with n as (
  select n.typ, regexp_replace(regexp_replace(n.quelle_id, ':sv2:[^:]+$', ''), '^(antrag:.+):(lohn|gf|p:[^:]+)$', '\1') q, n.ziel, n.text, n.created_at am, (n.created_at at time zone 'Europe/Berlin')::date tag, n.gelesen_am is not null gelesen
    from public.notifications n
   where n.an = 'dispo:chefin' and n.bestaetigt_am is null and n.zurueckgezogen_am is null
     and n.typ in ('antrag_neu', 'chat_nachricht', 'dispo_nachricht', 'team_nachricht', 'nachricht', 'mitteilung', 'whatsapp_eingang', 'ma_absage', 'ma_kann_nicht', 'ma_notfall',
                   'dokument_unterschrieben_zurueck', 'ziel_rueckmeldung', 'ln_unterwegs_reexamen', 'statistik_daten_unvollstaendig', 'statistik_stunden_ohne_ln')),
antrag as (
  select 'antrag:' || (e ->> 'id') q, case when count(*) = 1 then min(case when e ->> 'geloescht' = 'true' then 'geloescht' else coalesce(e ->> 'status', 'ohne Status') end) else 'doppelt im Livre' end status
    from public.app_state a, lateral jsonb_array_elements(case jsonb_typeof(nullif(a.value, '')::jsonb) when 'object' then coalesce(nullif(a.value, '')::jsonb -> 'antraege', '[]') when 'array' then nullif(a.value, '')::jsonb else '[]' end) e
   where a.key in ('state:antraege', 'state:sonstige_antraege') and coalesce(e ->> 'id', '') <> '' group by 1),
ziel as (
  select 'ziel:' || (e ->> 'id') || ':rueckmeldung' q, min(coalesce(e ->> 'status', 'ohne Status')) status
    from public.app_state a, lateral jsonb_array_elements(coalesce(nullif(a.value, '')::jsonb -> 'ziele', '[]')) e where a.key = 'state:koordination' group by 1),
faden as (   -- la dernière réponse de la direction elle-même dans chaque fil de chantier
  select substr(a.key, 11) konv, max((m ->> 'ts')::timestamptz) letzte
    from public.app_state a, lateral jsonb_array_elements(coalesce(nullif(a.value, '')::jsonb -> 'messages', '[]')) m
   where a.key like 'chat:konv:%' and m ->> 'vonRolle' = 'chefin' and m ->> 'ts' ~ '^\d{4}-\d{2}-\d{2}T' group by 1),
post as (   -- la dernière réponse du bureau à chaque personne
  select e ->> 'maId' ma, max((e ->> 'ts')::timestamptz) letzte
    from public.app_state a, lateral jsonb_array_elements(case jsonb_typeof(nullif(a.value, '')::jsonb) when 'array' then nullif(a.value, '')::jsonb else '[]' end) e
   where a.key = 'state:msgs' and e ->> 'from' = 'dispo' and e ->> 'ts' ~ '^\d{4}-\d{2}-\d{2}T' group by 1),
von as (
  select 'ma-meldung:' || (e ->> 'id') q, min(e ->> 'maId') ma
    from public.app_state a, lateral jsonb_array_elements(case jsonb_typeof(nullif(a.value, '')::jsonb) when 'array' then nullif(a.value, '')::jsonb else '[]' end) e
   where a.key = 'state:msgs' and e ->> 'from' = 'ma' group by 1),
z as (
  select n.typ, n.gelesen, (now() at time zone 'Europe/Berlin')::date - n.tag alter_tage,
    case
      when n.typ = 'antrag_neu' then case when a.status is null then 'offen? der Antrag steht in keinem Livre' when a.status in ('genehmigt', 'abgelehnt', 'umgesetzt', 'erledigt', 'abgezogen', 'zurueckgezogen', 'storniert', 'entfallen', 'geloescht') then 'geregelt: ' || a.status else 'offen: ' || a.status end
      when n.typ = 'chat_nachricht' then case when f.letzte > n.am then 'geregelt: im Gespräch beantwortet' when n.gelesen then 'gelesen, ohne Antwort' else 'offen: nicht gelesen' end
      when n.typ in ('dispo_nachricht', 'team_nachricht', 'nachricht', 'mitteilung', 'whatsapp_eingang') then case when n.gelesen then 'gelesen' else 'offen: nicht gelesen' end
      when n.typ in ('ma_absage', 'ma_kann_nicht', 'ma_notfall') then
        case when coalesce(case when n.typ = 'ma_absage' then public.zwilling_absage_tag(n.text, n.am) end, n.tag) < (now() at time zone 'Europe/Berlin')::date then 'Tag vorbei' else 'Tag heute oder später' end
        || case when p.letzte > n.am then ', beantwortet' when n.gelesen then ', gelesen, ohne Antwort' else ', nicht gelesen' end
      when n.typ = 'ziel_rueckmeldung' then 'Ziel: ' || coalesce(zi.status, 'nicht gefunden')
      else case when n.gelesen then 'gelesen' else 'nicht gelesen' end end stand
    from n left join antrag a on a.q = n.q left join ziel zi on zi.q = n.q left join faden f on f.konv = n.ziel ->> 'konvId'
           left join von v on n.q like v.q || ':%' left join post p on p.ma = v.ma)
select typ, stand, count(*) meldungen, count(*) filter (where gelesen) davon_gelesen, min(alter_tage) juengste_tage, max(alter_tage) aelteste_tage from z group by 1, 2 order by 1, 3 desc;

-- Ce qui manque aux chantiers « Daten für die Statistik unvollständig » : le mot de l'app après la Datenqualität, sans le chantier ni les nombres ; et combien de Schichten.
select regexp_replace(btrim(w), '\d[\d.,]*', 'N', 'g') as fehlt, count(*) baustellen, sum((substring(w, '(\d+) Schichten'))::int) schichten, min(substring(n.text, '^\[([^\]]+)\]')) aeltester_zeitraum, max(substring(n.text, '^\[([^\]]+)\]')) neuester_zeitraum from public.notifications n, lateral regexp_split_to_table(rtrim(substring(n.text, 'Datenqualität[^—]*— (.*)$'), '.'), ',') w
 where n.an = 'dispo:chefin' and n.typ = 'statistik_daten_unvollstaendig' and n.bestaetigt_am is null and n.zurueckgezogen_am is null group by 1 order by 2 desc;
-- L'âge et la forme du nom des cloches d'Antrag introuvables (aucun identifiant montré).
select regexp_replace(n.quelle_id, '^antrag:.*?((:(lohn|gf|p:[^:]+))?(:sv2:[^:]+)?)$', 'antrag:…\1') as form, count(*) from public.notifications n
 where n.an = 'dispo:chefin' and n.typ = 'antrag_neu' and n.bestaetigt_am is null and n.zurueckgezogen_am is null group by 1 order by 2 desc;
rollback;
