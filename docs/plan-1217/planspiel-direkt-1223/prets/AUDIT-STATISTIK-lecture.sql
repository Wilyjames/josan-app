-- AUDIT STATISTIK · 24.12.2026 (Z2) — LECTURE SEULE. Rend par source : nombre de lignes, somme, mois. Aucun nom, aucun libellé, aucun id.
-- `zaehlt_heute` : la Statistik compte-t-elle déjà cette ligne ? (nein = le trou mesuré ; kein_kosten = ce n'est pas une dépense, donné pour contrôle)
-- 24.12., 18 h : la ligne 23 est gardée en CENTIMES dans la base ; elle sort maintenant en euros (la première lecture la disait 100 fois trop haute).
-- `unlesbar` : lignes dont le montant n'est pas un nombre.
begin transaction read only;
with s as (
  select key, value::jsonb as v from public.app_state
   where key in ('state:finanzen','state:verwaltung','state:fuhrpark','state:material','state:fuelreq','state:tankbelegzuordnung',
                 'state:unterkunft','state:unterkunft_vertraege','state:unterkunft_zahlungen','state:statistik',
                 'state:sonstige_antraege','state:lohnabzug_fuhrpark','state:lohnkosten')
), k as (
  select (select v from s where key='state:finanzen') fin, (select v from s where key='state:verwaltung') vw, (select v from s where key='state:fuhrpark') fp,
         (select v from s where key='state:material') mat, (select v from s where key='state:fuelreq') fu, (select v from s where key='state:tankbelegzuordnung') tz,
         (select v from s where key='state:unterkunft') uk, (select v from s where key='state:unterkunft_vertraege') uv, (select v from s where key='state:unterkunft_zahlungen') uz,
         (select v from s where key='state:statistik') st, (select v from s where key='state:sonstige_antraege') sa, (select v from s where key='state:lohnabzug_fuhrpark') la,
         (select v from s where key='state:lohnkosten') lk
), z as (
  -- 1 Finanzen
  select '01 Finanzen · Ausgabe ' || case when (a->>'monatlich')='true' then 'monatlich' else 'einmalig' end || ' · ' || coalesce(a->>'typ','ohne Art') as quelle,
         a->>'betrag' as b, 1::numeric as mal, a->>'datum' as d, 'nein' as zaehlt
    from k, jsonb_array_elements(case when jsonb_typeof(fin->'ausgaben')='array' then fin->'ausgaben' else '[]' end) a
  union all select '02 Finanzen · Pauschale (Soll, kein echter Betrag)', a->>'betrag', 1, null, 'kein_kosten'
    from k, jsonb_array_elements(case when jsonb_typeof(fin->'kostenmodell')='array' then fin->'kostenmodell' else '[]' end) a
  -- 2 Verwaltung
  union all select '03 Personal · Kosten · ' || coalesce(a->>'kategorie','ohne Kategorie'), a->>'betrag', 1, a->>'datum', 'ja'
    from k, jsonb_array_elements(case when jsonb_typeof(vw->'kostenPositionen')='array' then vw->'kostenPositionen' else '[]' end) a
  union all select '04 Personal · Schulung', a->>'kosten', 1, coalesce(a->>'datum', a->>'createdAt'), 'ja'
    from k, jsonb_array_elements(case when jsonb_typeof(vw->'schulungen')='array' then vw->'schulungen' else '[]' end) a where coalesce(a->>'kosten','') <> ''
  union all select '05 PSA-Bestellung noch nicht geliefert', a->>'betrag', 1, a->>'datum', 'kein_kosten'
    from k, jsonb_array_elements(case when jsonb_typeof(vw->'psaBestellungen')='array' then vw->'psaBestellungen' else '[]' end) a where coalesce(a->>'status','') <> 'geliefert'
  union all select '06 PSA-Bestellung geliefert, ohne Kostenposition', a->>'betrag', 1, a->>'datum', 'nein'
    from k, jsonb_array_elements(case when jsonb_typeof(vw->'psaBestellungen')='array' then vw->'psaBestellungen' else '[]' end) a
   where a->>'status' = 'geliefert' and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(vw->'kostenPositionen')='array' then vw->'kostenPositionen' else '[]' end) p where p->>'id' = a->>'kostenId')
  -- 3 Fuhrpark
  union all select '07 Fuhrpark · Kosten · ' || coalesce(a->>'art','ohne Art'), a->>'betrag', 1, a->>'datum', 'ja'
    from k, jsonb_array_elements(case when jsonb_typeof(fp->'kfzKosten')='array' then fp->'kfzKosten' else '[]' end) a
  union all select '08 Fuhrpark · Versicherung (Beitrag)', x.b, 1, coalesce(a->>'von', a->>'bis'),
         case when exists (select 1 from jsonb_array_elements(case when jsonb_typeof(fp->'kfzKosten')='array' then fp->'kfzKosten' else '[]' end) q where a->>'id' in (q->>'versicherungId', q->>'quelleId')) then 'schon in 07' else 'ja' end
    from k, jsonb_array_elements(case when jsonb_typeof(fp->'versicherungen')='array' then fp->'versicherungen' else '[]' end) a, lateral (values (a->>'beitrag'), (a->>'beitragBisJanuar')) x(b)
  union all select '09 Fuhrpark · Ereignis · ' || coalesce(a->>'typ','ohne Art'), a->>'kosten', 1, a->>'datum',
         case when exists (select 1 from jsonb_array_elements(case when jsonb_typeof(fp->'kfzKosten')='array' then fp->'kfzKosten' else '[]' end) q where q->>'ereignisId' = a->>'id') then 'schon in 07' else 'ja' end
    from k, jsonb_array_elements(case when jsonb_typeof(fp->'ereignisse')='array' then fp->'ereignisse' else '[]' end) a
  union all select '10 Lohn · Abzug für Bußgeld, Selbstbeteiligung (bestätigt)', a->>'betrag', 1, a->>'monat', 'nein'
    from k, jsonb_array_elements(case when jsonb_typeof(la->'entscheidungen')='array' then la->'entscheidungen' else '[]' end) a where a->>'status' = 'bestaetigt'
  -- 4 Material
  union all select '11 Material · ' || case b->>'typ' when 'ausgabe' then 'Ausgabe' else 'Rückgabe' || case when lower(coalesce(b->>'zustand',''))='defekt' then ' defekt' else ' (mindert)' end end
              || case when coalesce(b->>'preis', i.p, '') in ('','0') then ' · OHNE PREIS (zählt 0)' else '' end,
         coalesce(nullif(b->>'preis',''), i.p, '0'), case when b->>'menge' ~ '^-?\d+(\.\d+)?$' then (b->>'menge')::numeric else 0 end, b->>'ts',
         case when coalesce(b->>'preis', i.p, '') in ('','0') then 'nein' else 'ja' end
    from k, jsonb_array_elements(case when jsonb_typeof(mat->'bewegungen')='array' then mat->'bewegungen' else '[]' end) b
    left join lateral (select a->>'preis' p from jsonb_array_elements(case when jsonb_typeof(mat->'inventar')='array' then mat->'inventar' else '[]' end) a where a->>'id' = b->>'artikelId' limit 1) i on true
   where b->>'typ' in ('ausgabe','rueckgabe')
  union all select '12 Material · Miete (Preis je ' || coalesce(a->>'preisArt','?') || ')' || case when coalesce(a->'archiv'->>'art','') <> '' then ' · ' || (a->'archiv'->>'art') else '' end, a->>'preis',
         case when a->>'menge' ~ '^\d+(\.\d+)?$' then (a->>'menge')::numeric else 1 end, a->>'beginn', case when coalesce(a->'archiv'->>'art','') <> '' then 'nein' else 'ja' end
    from k, jsonb_array_elements(case when jsonb_typeof(mat->'miete')='array' then mat->'miete' else '[]' end) a
  -- 5 Kraftstoff
  union all select '13 Kraftstoff · Anfrage · ' || coalesce(a->>'status','?'), coalesce(nullif(a->>'betragFreigegeben',''), a->>'betragVorschlag'), 1, a->>'createdAt', 'nach Status'
    from k, jsonb_array_elements(case when jsonb_typeof(fu->'anfragen')='array' then fu->'anfragen' else '[]' end) a
  union all select '14 Kraftstoff · Tankbeleg zur Anfrage · ' || coalesce(a->>'status','?'), a->>'belegBetrag', 1, coalesce(a->>'geprueftAm', a->>'createdAt'), 'nur die Differenz'
    from k, jsonb_array_elements(case when jsonb_typeof(fu->'belege')='array' then fu->'belege' else '[]' end) a where coalesce(a->>'geloescht','') in ('','false') and coalesce(a->>'transaktionId','') <> ''
  union all select '15 Kraftstoff · Tankbeleg aus dem Postfach · ' || case when tz ? (a->>'id') then 'mit Zuordnung' else 'OHNE Zuordnung' end, a->>'belegBetrag', 1, coalesce(a->>'von', a->>'createdAt'),
         case when tz ? (a->>'id') then 'ja, wenn freigegeben' else 'nein' end
    from k, jsonb_array_elements(case when jsonb_typeof(fu->'belege')='array' then fu->'belege' else '[]' end) a where coalesce(a->>'geloescht','') in ('','false') and coalesce(a->>'transaktionId','') = ''
  union all select '16 Kraftstoff · Rückzahlung (mindert) · ' || coalesce(a->>'status','?'), a->>'betrag', -1, coalesce(a->>'erledigtAm', a->>'createdAt'), 'nur erledigt'
    from k, jsonb_array_elements(case when jsonb_typeof(fu->'rueckzahlungen')='array' then fu->'rueckzahlungen' else '[]' end) a
  -- 6 Unterkunft
  union all select '17 Unterkunft · Vertrag (Miete und Nebenkosten je Zyklus)', x.b, 1, a->>'von', 'ja, je Monat'
    from k, jsonb_array_elements(case when jsonb_typeof(uv->'vertraege')='array' then uv->'vertraege' else '[]' end) a, lateral (values (a->>'betrag'), (a->>'nebenkosten')) x(b)
  union all select '18 Unterkunft · Kosten je Monat an der Unterkunft (ohne Vertrag)', a->>'kostenMonat', 1, a->>'vertragsBeginn', 'ja, je Monat'
    from k, jsonb_array_elements(case when jsonb_typeof(uk->'unterkuenfte')='array' then uk->'unterkuenfte' else '[]' end) a where coalesce(a->>'kostenMonat','') not in ('','0')
  union all select '19 Unterkunft · bezahlt', a->>'betragIst', 1, a->>'monat', 'nur Monate ohne Soll'
    from k, jsonb_array_elements(case when jsonb_typeof(uz->'zahlungen')='array' then uz->'zahlungen' else '[]' end) a
  union all select '20 Unterkunft · Kaution ' || coalesce(b->>'art','?'), b->>'betrag', 1, b->>'datum', case when b->>'art' = 'einbehalten' then 'nein' else 'kein_kosten' end
    from k, jsonb_array_elements(case when jsonb_typeof(uv->'vertraege')='array' then uv->'vertraege' else '[]' end) a,
         jsonb_array_elements(case when jsonb_typeof(a->'kautionBuchungen')='array' then a->'kautionBuchungen' else '[]' end) b
  -- 7 Statistik, Vorschuss, Lohn je Periode
  union all select '21 Statistik · Eigene Kosten · ' || coalesce(a->>'kategorie','ohne Kategorie') || ' · ' || coalesce(a->>'rhythmus','einmalig'), a->>'betrag', 1, a->>'datum', 'ja'
    from k, jsonb_array_elements(case when jsonb_typeof(st->'eigeneKosten')='array' then st->'eigeneKosten' else '[]' end) a
  union all select '22 Vorschuss · ' || coalesce(a->>'status','?'), a->>'betrag', 1, a->>'createdAt', 'kein_kosten'
    from k, jsonb_array_elements(case when jsonb_typeof(sa)='array' then sa when jsonb_typeof(sa->'antraege')='array' then sa->'antraege' else '[]' end) a where a->>'typ' = 'vorschuss'
  union all select '23 Lohn · abgelegte Summe der Baustellen · ' || p.key || case when w.key like '#ohneBaustelle:%' then ' · ohne Baustelle' else '' end, w.value #>> '{}', 0.01, null, 'ja'
    from k, jsonb_each(case when jsonb_typeof(lk)='object' then lk else '{}' end) p, jsonb_each(case when jsonb_typeof(p.value)='object' then p.value else '{}' end) w where jsonb_typeof(w.value) = 'number'
), n as (
  select quelle, zaehlt, mal * case when replace(b, ',', '.') ~ '^\s*-?\d+(\.\d+)?\s*$' then replace(b, ',', '.')::numeric end as eur, b,
         case when d ~ '^\d{4}-\d{2}' then left(d, 7) when d ~ '^\d{1,2}\.\d{1,2}\.\d{4}' then right(split_part(d, ' ', 1), 4) || '-' || lpad(split_part(d, '.', 2), 2, '0') else 'ohne Datum' end as monat
    from z
)
select quelle, zaehlt as zaehlt_heute, monat, count(*) as zeilen, round(coalesce(sum(eur), 0), 2) as summe_eur, count(*) filter (where eur is null and coalesce(b, '') <> '') as unlesbar
  from n where coalesce(b, '') not in ('', '0') or quelle like '%OHNE PREIS%'
 group by 1, 2, 3 order by 1, 3;
rollback;
