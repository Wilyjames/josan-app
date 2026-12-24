-- Z0 · 24.12.2026 — AVANT la pose de 20261224006100 et 20261224006700 : combien de faits le serveur fermerait-il, par règle ? LECTURE SEULE, aucun nom, aucun identifiant.
--   sicher     : le serveur le sait lui-même (même calcul que la migration)
--   hoechstens : fermés au plus, une fois qu'un titulaire aura mesuré la règle après la pose (aujourd'hui on sait QUAND la règle a été mesurée, pas PAR QUI)
--   anfragen_noch : demandes d'absence encore à décider qui touchent une Schicht ; le nombre de la ligne descend jusque-là
--   koerper_ok : false → n3_traeger_ohne_recht() n'est pas le corps connu ; la migration ne fermerait alors rien pour cette règle, me le dire
begin transaction read only;
with offen as (
  select z.* from public.zwilling_fakten z where z.offen and z.quelle = 'kompass' and z.regel in ('traeger_ohne_recht', 'abwesenheit_offen', 'rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab')
), wahr as materialized (
  select lower('kompass:traeger_ohne_recht:tor:' || z.profil_id || ':' || z.funktion_id || ':' || z.art || ':' || r.recht) as id
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
    join public.profiles p on p.id = z.profil_id and coalesce(p.aktiv, true)
   cross join lateral (select public.n3_traeger_recht(z.funktion_id) as recht) r
   where z.archiviert_am is null and z.gueltig_ab <= (now() at time zone 'Europe/Berlin')::date and (z.gueltig_bis is null or z.gueltig_bis >= (now() at time zone 'Europe/Berlin')::date) and r.recht is not null
     and exists (select 1 from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and jsonb_typeof(s.value) = 'object' and s.value ->> 'funktion_id' = z.funktion_id)
     and not exists (select 1 from public.role_permissions rp where rp.permission = r.recht and rp.rolle::text = any (public.rollen_von(p.id)))
     and not (z.art = 'vertretung' and public.josan_vertretung_gedeckt(z.profil_id, z.funktion_id, r.recht, (now() at time zone 'Europe/Berlin')::date))
), antrag as (
      select btrim(coalesce(nullif(e ->> 'maId', ''), e ->> 'mitarbeiterId', '')) as mk, lower(btrim(coalesce(e ->> 'name', ''))) as nm,
             public.zwilling_datum_sicher(left(e ->> 'von', 10)) as von, public.zwilling_datum_sicher(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)) as bis
        from public.app_state k cross join lateral jsonb_array_elements(k.value::jsonb) e
       where k.key = 'state:antraege' and jsonb_typeof(e) = 'object' and e ->> 'typ' in ('urlaub', 'krank') and coalesce(e ->> 'deletedAt', '') = '' and coalesce(e ->> 'von', '') <> ''
         and btrim(coalesce(e ->> 'status', '')) in ('eingereicht', 'in_pruefung', 'beantragt', 'pruefung', 'rueckfrage', 'kollege')
), abw as materialized (
    select count(*)::int as n from antrag a
     where a.von is null or a.bis is null or (a.mk = '' and a.nm = '')
        or exists (select 1 from public.schichten s join public.schicht_zeilen z on z.schicht_id = s.id left join public.plan_wochen w on w.id = s.woche_id
                    where s.datum between a.von and a.bis and w.deleted_at is null and lower(btrim(coalesce(s.roh ->> 6, ''))) <> 'storniert'
                      and ((a.mk <> '' and a.mk in (btrim(coalesce(z.gemeldet_kv_id, '')), btrim(coalesce(z.abgerechnet_kv_id, ''))))
                        or (a.nm <> '' and a.nm in (lower(btrim(coalesce(z.gemeldet_name, ''))), lower(btrim(coalesce(z.abgerechnet_name, '')))))
                        or (a.nm = '' and coalesce(z.gemeldet_kv_id, '') = '' and coalesce(z.abgerechnet_kv_id, '') = '' and coalesce(z.gemeldet_name, z.abgerechnet_name, '') <> '')))
), fall as (
    select substr(z.id, length('kompass:rechnung_fehlt:') + 1) as k from public.zwilling_fakten z where z.offen and z.quelle = 'kompass' and z.regel = 'rechnung_fehlt'
  ), kasten as (
    select w.tag || '|' || b.block_index as k, b.id from public.plan_wochen w join public.plan_bloecke b on b.woche_id = w.id
     where w.deleted_at is null and lower(w.tag || '|' || b.block_index) in (select f.k from fall f)
  ), dok as materialized (
    select btrim(coalesce(d ->> 'baustelle', '')) as k, d -> 'baustellen' as mehr from public.app_state a cross join lateral jsonb_array_elements(a.value::jsonb) d
     where a.key = 'state:dokumente' and jsonb_typeof(d) = 'object' and d ->> 'vorlage' like 'LNW-%' and jsonb_typeof(d -> 'entscheidungen') = 'array'
       and exists (select 1 from jsonb_array_elements(d -> 'entscheidungen') e where e ->> 'art' = 'angenommen')
  ), grundlos as materialized (
    select lower(k.k) as k from kasten k group by lower(k.k)
    having bool_and(exists (select 1 from public.schichten s where s.block_id = k.id)
      and not exists (select 1 from public.schichten s where s.block_id = k.id and (jsonb_typeof(s.roh) is distinct from 'array' or btrim(coalesce(s.roh ->> 3, '')) <> ''))
      and not exists (select 1 from public.ln_kv_nachweise n where n.quelle = 'state:ln' and starts_with(n.eintrag_id, k.k || '|')
                         and (n.st in ('geprueft', 'whatsapp', 'excel') or n.daten ->> 'st' in ('geprueft', 'whatsapp', 'excel') or public.netz_plan_js_wahr(n.daten -> 'bestaetigt')))
      and not exists (select 1 from dok where dok.k = k.k or (jsonb_typeof(dok.mehr) = 'array' and dok.mehr ? k.k)))
)
select o.regel, count(*)::int as offen,
       count(*) filter (where (o.regel = 'traeger_ohne_recht' and o.id like 'kompass:traeger\_ohne\_recht:tor:%' and not exists (select 1 from wahr w where w.id = o.id))
                           or (o.regel = 'abwesenheit_offen' and (select n from abw) = 0)
                           or (o.regel = 'rechnung_fehlt' and (select count(*) from public.ln_kv_nachweise n where n.quelle = 'state:ln') > 0 and exists (select 1 from grundlos g where 'kompass:rechnung_fehlt:' || g.k = o.id)))::int as sicher,
       count(*) filter (where o.regel in ('rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab')
                          and exists (select 1 from public.zwilling_melde_puls p where p.quelle = 'kompass' and p.herkunft = o.regel and p.zuletzt >= o.letzte_am + interval '45 minutes')
                          and not exists (select 1 from public.zwilling_zeuge w where w.profil_id = any (o.melder) and w.zuletzt >= now() - interval '45 minutes'))::int as hoechstens,
       case when o.regel = 'abwesenheit_offen' then (select n from abw) end as anfragen_noch,
       (select md5(replace(p.prosrc, E'\r', '')) in ('0a001b21fa5720715c99a7b6ae67075b', 'e8ad00283e318363dc600b22c369ebf9') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.n3_traeger_ohne_recht()')) as koerper_ok
  from offen o group by o.regel order by o.regel;
commit;
