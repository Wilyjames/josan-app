-- JUMEAU-2 26.12. — F) Zugesagte Schichten, deren Platz im Plan weg ist oder jemand anderem gehört : gewollt? Bescheid gegeben? Nur lesen, nur Zahlen, keine Namen.
with b as (select distinct on (woche_tag, namens_schluessel, schicht_key) woche_tag, namens_schluessel nk, substring(schicht_key from '^(b\d+:t\d+:p\d+)') platz, substring(schicht_key from ':t(\d+)') t, status::text st, entschieden_am am,
    schnappschuss ->> 'u' u, case when schnappschuss ->> 'd' ~ '^\d{4}-\d{2}-\d{2}' then left(schnappschuss ->> 'd', 10)::date end tag
  from public.schicht_bestaetigungen order by woche_tag, namens_schluessel, schicht_key, entschieden_am desc),
z as (select substring(z.source_key from '^plan:(.*):b\d+:t\d+:p\d+$') woche_tag, substring(z.source_key from '(b\d+:t\d+:p\d+)$') platz, substring(z.source_key from ':t(\d+):p\d+$') t,
    to_char(s.von, 'HH24:MI') || '-' || to_char(s.bis, 'HH24:MI') u, lower(btrim(coalesce(nullif(btrim(z.abgerechnet_name), ''), z.gemeldet_name))) nk, coalesce(nullif(z.abgerechnet_kv_id, ''), z.gemeldet_kv_id) kv
  from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where z.source_key like 'plan:%'),
ids as (select nk, array_agg(distinct 'ma:' || kv) an from z where coalesce(kv, '') <> '' and coalesce(nk, '') <> '' group by 1),
v as (select b.*, z.nk neu_nk, (select an from ids where ids.nk = b.nk) an from b left join z on z.woche_tag = b.woche_tag and z.platz = b.platz
  where b.st = 'bestaetigt' and b.tag >= '2026-10-01' and b.tag < (now() at time zone 'Europe/Berlin')::date and (z.nk is null or z.nk <> b.nk)),
x as (select v.*,
    exists (select 1 from z o where o.woche_tag = v.woche_tag and o.nk = v.nk and o.t = v.t) selber_tag,
    exists (select 1 from z o where o.woche_tag = v.woche_tag and o.nk = v.nk and o.t = v.t and replace(o.u, ' ', '') = replace(coalesce(v.u, ''), ' ', '')) selbe_zeit,
    exists (select 1 from z o join b c on c.woche_tag = o.woche_tag and c.nk = o.nk and c.platz = o.platz and c.st = 'bestaetigt' where o.woche_tag = v.woche_tag and o.nk = v.nk and o.t = v.t) dort_zugesagt,
    exists (select 1 from b c where c.woche_tag = v.woche_tag and c.platz = v.platz and c.nk = v.neu_nk and c.st = 'bestaetigt') neue_person_zugesagt,
    exists (select 1 from public.notifications n where n.an = any(v.an) and n.typ = 'schicht_entfernt' and n.created_at > v.am and n.ziel ->> 'weekTag' = v.woche_tag and (n.ziel ->> 'tag') = v.t) bescheid_entfernt,
    exists (select 1 from public.notifications n where n.an = any(v.an) and n.created_at > v.am and n.ziel ->> 'weekTag' = v.woche_tag) irgendeine_nachricht,
    exists (select 1 from public.event_log e where e.aktion = 'excel_importiert' and e.am > v.am and e.payload::text like '%' || v.woche_tag || '%') danach_importiert from v)
select to_char(tag, 'YYYY-MM') monat, woche_tag, case when neu_nk is null then 'Platz weg' else 'Platz von jemand anderem' end was, count(*) schichten, count(distinct nk) personen,
  count(*) filter (where selber_tag) person_am_tag_woanders, count(*) filter (where selbe_zeit) davon_selbe_uhrzeit, count(*) filter (where selbe_zeit and not dort_zugesagt) selbe_zeit_dort_nicht_zugesagt, count(*) filter (where not selber_tag) an_dem_tag_gar_nicht_mehr,
  count(*) filter (where neue_person_zugesagt) neue_person_hat_zugesagt, count(*) filter (where danach_importiert) woche_danach_importiert,
  count(*) filter (where not selber_tag and bescheid_entfernt) gar_nicht_mehr_mit_bescheid, count(*) filter (where not selber_tag and not bescheid_entfernt and irgendeine_nachricht) gar_nicht_mehr_nur_andere_nachricht, count(*) filter (where not selber_tag and not irgendeine_nachricht) gar_nicht_mehr_ohne_nachricht,
  count(*) filter (where an is null) ohne_kennung, min(am) erste_zusage, max(am) letzte_zusage
  from x group by 1, 2, 3 order by 1, 2, 3;
