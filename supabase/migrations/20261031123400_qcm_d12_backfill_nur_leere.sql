-- =============================================================================
-- QCM D12 (30.10.2026, Entscheid des Inhabers) — DIE RECOPIE IN DIE NEUEN
-- TABELLEN FÜLLT NUR LEERE ZEILEN, UND ES GIBT EINE PROBE.
-- =============================================================================
-- Frage des QCM : « Recopie vers les nouvelles tables sans écraser ».
-- Antwort, wörtlich : « a) Seulement les lignes vides, avec essai ».
--
-- WAS BIS HEUTE PASSIERT. `backfill_woche_ersetzen` (20261030400000, danach
-- 20261031099400) schreibt jede Schicht der Woche mit
--   on conflict (source_key) do update set baustelle_id = excluded.…, …, notiz = excluded.notiz
-- — also JEDE Spalte, ohne zu fragen, was in der Tabelle steht. Genau das ist
-- im Staging am 29.10. passiert: 343 Schichten wurden mit dem ÄLTEREN Stand
-- aus dem KV überschrieben. K4-BACKFILL-SICHER hat danach das Löschen
-- angehalten und das Foto eingeführt; das Überschreiben blieb.
--
-- WAS DIESE MIGRATION ÄNDERT, und zwar in derselben Form, in der das Haus es
-- schon einmal getan hat (20261031099400: Signatur erweitert, alte fällt,
-- sicherer Standard, damit die schon deployte Edge-Funktion v12 mit ihren vier
-- Argumenten von selbst auf dem sicheren Weg landet):
--
--  1) `backfill_schicht_leer(id)` — WAS „LEER“ HEISST, an einer Stelle und
--     nicht in jedem Aufrufer. Eine Zeile ist leer, wenn sie NICHTS trägt, was
--     ein Mensch oder ein neuerer Schreiber hineingelegt hat: keine `notiz`
--     (der Beifahrer `v2kv` trägt den ganzen KV-Stand), kein `typ`, keine
--     Zeiten, Status `geplant`, nicht `kritisch` — UND nichts zeigt auf sie.
--     Die verweisenden Tabellen werden aus `pg_constraint` GELESEN, nicht von
--     Hand aufgezählt: eine Liste aus Zuweisungen, Bestätigungen,
--     Leistungsnachweisen und was morgen dazukommt würde altern, und dann
--     hielte sich eine Zeile mit Inhalt für leer. (Dasselbe Verfahren wie
--     `backfill_sicherung_ablegen` im Nachbarn.) Eine Zeile, die es noch nicht
--     gibt, ist die leerste Form und wird eingefügt.
--
--  2) `backfill_woche_ersetzen` bekommt zwei Parameter:
--     · `p_nur_leere boolean default true` — der Standard. Eine Zeile, die
--       etwas trägt, wird NICHT angefasst; sie wird gezählt
--       (`uebersprungen`). Wer eine Woche trotzdem aus dem KV nachziehen will,
--       muss `p_nur_leere => false` ausdrücklich schreiben, in der
--       Deploy-Sitzung, nach einer Probe. Der Aufruf mit vier Argumenten der
--       deployten v12 landet auf `true`: die Migration allein hält das
--       Überschreiben an.
--     · `p_probe boolean default false` — « avec essai ». Die Probe RECHNET
--       und schreibt nichts: kein Foto, kein Upsert, keine Zuweisung. Sie
--       sagt, was ein Lauf einfügen (`neu`), füllen (`gefuellt`) und
--       überspringen (`uebersprungen`) würde.
--
-- WAS DAS KOSTET, und es steht hier, weil es der Entscheid des Inhabers ist
-- und nicht ein Versehen: mit `p_nur_leere = true` ZIEHT DER BACKFILL EINE
-- WOCHE NICHT MEHR NACH, die sich im KV geändert hat. Die Zahl steht im
-- Trockenlauf der Edge-Funktion als `geaendert`, ist also sichtbar, und wer
-- sie wirklich nachziehen will, ruft mit `p_nur_leere => false` auf. Der
-- Inhaber hat „sans écraser“ über „konvergiert immer“ gestellt.
--
-- Rechte: unverändert. Beide Funktionen: weder public, noch anon, noch
-- authenticated; `execute` allein für service_role (wie 20261030400000 und
-- 20261031099400).
--
-- ROLLBACK :
--   drop function if exists public.backfill_woche_ersetzen(text, jsonb, boolean, uuid, boolean, boolean);
--   drop function if exists public.backfill_schicht_leer(uuid);
--   danach den Block `create or replace function public.backfill_woche_ersetzen`
--   aus 20261031099400 samt seinen grant/revoke erneut spielen.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- WAS „LEER“ HEISST. Eine Stelle, und die Verweise werden gelesen.
-- ---------------------------------------------------------------------------
create or replace function public.backfill_schicht_leer(p_id uuid)
returns boolean
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  r record;
  n bigint;
  v_leer boolean;
begin
  if p_id is null then return true; end if;
  select (s.notiz is null
          and s.typ is null
          and s.von is null and s.bis is null
          and s.status = 'geplant'::public.schicht_status
          and coalesce(s.kritisch, false) = false)
    into v_leer
    from public.schichten s
   where s.id = p_id;
  if v_leer is null then return true; end if;  -- es gibt die Zeile nicht
  if not v_leer then return false; end if;

  -- Und nichts darf auf sie zeigen. Die verweisenden Tabellen kommen aus
  -- pg_constraint, damit keine Liste von Hand altert.
  for r in
    select k.relname as kind, a.attname as spalte
      from pg_constraint c
      join pg_class k on k.oid = c.conrelid
      join pg_namespace ns on ns.oid = k.relnamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      join pg_attribute ziel on ziel.attrelid = c.confrelid and ziel.attnum = c.confkey[1]
     where c.contype = 'f'
       and c.confrelid = 'public.schichten'::regclass
       and cardinality(c.conkey) = 1
       and ziel.attname = 'id'
       and ns.nspname = 'public'
       and k.relkind in ('r', 'p') and not k.relispartition
       and k.relname <> 'backfill_sicherungen'
     order by k.relname, a.attname
  loop
    execute format('select count(*) from public.%I t where t.%I = $1', r.kind, r.spalte)
      into n using p_id;
    if n > 0 then return false; end if;
  end loop;
  return true;
end;
$$;

revoke all on function public.backfill_schicht_leer(uuid) from public, anon, authenticated;
grant execute on function public.backfill_schicht_leer(uuid) to service_role;

comment on function public.backfill_schicht_leer(uuid) is
  'QCM D12 : eine Schicht-Zeile ist leer, wenn sie nichts traegt und nichts auf sie zeigt. Die Verweise werden aus pg_constraint gelesen.';

-- ---------------------------------------------------------------------------
-- Die Woche: Probe, Foto, und nur die leeren Zeilen.
-- ---------------------------------------------------------------------------
drop function if exists public.backfill_woche_ersetzen(text, jsonb, boolean, uuid);

create or replace function public.backfill_woche_ersetzen(
  p_tag text,
  p_schichten jsonb,
  p_loeschen boolean default false,
  p_lauf uuid default null,
  p_nur_leere boolean default true,
  p_probe boolean default false
) returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_praefix text;
  v_lauf uuid := coalesce(p_lauf, gen_random_uuid());
  v_s jsonb;
  v_key text;
  v_keys text[] := '{}';
  v_id uuid;
  v_version integer;
  v_z jsonb;
  v_alt uuid[];
  v_weg uuid[];
  v_altformat uuid[];
  v_da uuid;
  v_leer boolean;
  v_schichten integer := 0;
  v_zuweisungen integer := 0;
  v_neu integer := 0;
  v_gefuellt integer := 0;
  v_uebersprungen integer := 0;
  v_entfernt integer := 0;
  v_gesichert integer := 0;
  v_fk boolean := false;
begin
  if coalesce(btrim(p_tag), '') = '' then
    raise exception 'backfill_woche_ersetzen: p_tag vide' using errcode = '22023';
  end if;
  if p_schichten is null or jsonb_typeof(p_schichten) <> 'array' then
    raise exception 'backfill_woche_ersetzen: p_schichten doit être un tableau' using errcode = '22023';
  end if;
  v_praefix := 'plan:' || p_tag || ':';

  -- Les clés d'abord : une clé hors de la semaine refuse AVANT toute photo.
  for v_s in select * from jsonb_array_elements(p_schichten) loop
    v_key := v_s->>'source_key';
    if v_key is null or left(v_key, length(v_praefix)) <> v_praefix then
      raise exception 'backfill_woche_ersetzen: clé % hors de la semaine %', coalesce(v_key, '∅'), p_tag using errcode = '22023';
    end if;
    v_keys := v_keys || v_key;
  end loop;

  -- QCM D12 : WER GESCHRIEBEN WIRD, wird VOR dem ersten Schreiben entschieden
  -- und gezählt. `p_nur_leere` lässt eine Zeile mit Inhalt stehen; ohne den
  -- Schalter bleibt das alte Verhalten (jede Zeile wird nachgezogen), und das
  -- muss der Aufrufer ausdrücklich schreiben.
  foreach v_key in array v_keys loop
    select id into v_da from public.schichten where source_key = v_key;
    if v_da is null then
      v_neu := v_neu + 1;
    else
      v_leer := public.backfill_schicht_leer(v_da);
      if p_nur_leere and not v_leer then
        v_uebersprungen := v_uebersprungen + 1;
      else
        v_gefuellt := v_gefuellt + 1;
      end if;
    end if;
  end loop;

  -- Ce qui sera réécrit, ce qui manque au KV, l'ancien format : verrouillés.
  -- QCM D12 : verrouillé et photographié est SEULEMENT ce qui sera écrit.
  select coalesce(array_agg(s.id), '{}') into v_alt
    from (select id from public.schichten where source_key = any (v_keys) for update) s
   where (not p_nur_leere or public.backfill_schicht_leer(s.id));
  select coalesce(array_agg(s.id), '{}') into v_weg
    from (select id from public.schichten
           where left(source_key, length(v_praefix)) = v_praefix
             and source_key <> all (v_keys) for update) s;
  select coalesce(array_agg(s.id), '{}') into v_altformat
    from (select id from public.schichten
           where left(source_key, length(p_tag) + 1) = p_tag || '_' for update) s;

  -- QCM D12 — « avec essai » : la probe RECHNET und schreibt nichts. Kein
  -- Foto, kein Upsert, keine Zuweisung. Sie kommt VOR der ersten Schreibzeile.
  if p_probe then
    select count(*)::integer, coalesce(sum(jsonb_array_length(coalesce(x->'zuweisungen', '[]'::jsonb))), 0)::integer
      into v_schichten, v_zuweisungen
      from jsonb_array_elements(p_schichten) x;
    return jsonb_build_object('tag', p_tag, 'lauf', v_lauf, 'probe', true,
                              'nur_leere', p_nur_leere, 'loeschen', p_loeschen,
                              'schichten', v_schichten, 'zuweisungen', v_zuweisungen,
                              'neu', v_neu, 'gefuellt', v_gefuellt, 'uebersprungen', v_uebersprungen,
                              'ueberschrieben', cardinality(v_alt),
                              'fehlend', cardinality(v_weg), 'altformat', cardinality(v_altformat),
                              'wuerde_entfernen', case when p_loeschen then cardinality(v_weg || v_altformat) else 0 end,
                              'entfernt', 0, 'gesichert', 0, 'bereinigung_fk', false);
  end if;

  -- La photo AVANT la première écriture.
  v_gesichert := public.backfill_sicherung_ablegen(v_lauf, p_tag, 'ueberschreiben', 'schichten', v_alt);
  if p_loeschen then
    v_gesichert := v_gesichert
      + public.backfill_sicherung_ablegen(v_lauf, p_tag, 'loeschen', 'schichten', v_weg || v_altformat);
  end if;

  for v_s in select * from jsonb_array_elements(p_schichten) loop
    v_key := v_s->>'source_key';
    v_z := coalesce(v_s->'zuweisungen', '[]'::jsonb);
    -- Gezählt wird, was der KV anbietet — auch für eine Zeile, die stehen
    -- bleibt. Die Edge-Funktion vergleicht diese zwei Zahlen mit ihrer
    -- eigenen Rechnung (`index.ts`: bilan ≠ soll ⇒ Abbruch); sie darf sich
    -- durch den Schalter nicht verschieben.
    v_schichten := v_schichten + 1;
    v_zuweisungen := v_zuweisungen + jsonb_array_length(v_z);

    select id into v_da from public.schichten where source_key = v_key;
    if v_da is not null and p_nur_leere and not public.backfill_schicht_leer(v_da) then
      continue;  -- QCM D12 : diese Zeile trägt etwas. Sie wird nicht angefasst.
    end if;

    insert into public.schichten (source_key, baustelle_id, datum, von, bis, typ, status, kritisch, notiz)
    values (v_key, (v_s->>'baustelle_id')::uuid, (v_s->>'datum')::date,
            (v_s->>'von')::time, (v_s->>'bis')::time, v_s->>'typ',
            (v_s->>'status')::public.schicht_status,
            coalesce((v_s->>'kritisch')::boolean, false), v_s->>'notiz')
    on conflict (source_key) do update set
      baustelle_id = excluded.baustelle_id, datum = excluded.datum, von = excluded.von, bis = excluded.bis,
      typ = excluded.typ, status = excluded.status, kritisch = excluded.kritisch, notiz = excluded.notiz
    returning id, version into v_id, v_version;

    perform public.backfill_zuweisungen_ersetzen(v_id, v_z, v_version);
  end loop;

  if p_loeschen and cardinality(v_weg || v_altformat) > 0 then
    begin
      delete from public.schichten where id = any (v_weg || v_altformat);
      get diagnostics v_entfernt = row_count;
    exception when foreign_key_violation then
      v_fk := true;
    end;
  end if;

  return jsonb_build_object('tag', p_tag, 'lauf', v_lauf, 'probe', false,
                            'nur_leere', p_nur_leere, 'loeschen', p_loeschen,
                            'schichten', v_schichten, 'zuweisungen', v_zuweisungen,
                            'neu', v_neu, 'gefuellt', v_gefuellt, 'uebersprungen', v_uebersprungen,
                            'ueberschrieben', cardinality(v_alt),
                            'fehlend', cardinality(v_weg), 'altformat', cardinality(v_altformat),
                            'entfernt', v_entfernt, 'gesichert', v_gesichert, 'bereinigung_fk', v_fk);
end;
$$;

revoke all on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid, boolean, boolean) from public, anon, authenticated;
grant execute on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid, boolean, boolean) to service_role;

comment on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid, boolean, boolean) is
  'QCM D12 : eine Woche des Plans aus dem KV in die Tabellen, NUR in leere Zeilen (p_nur_leere, Standard true), mit Probe (p_probe) und Foto vor jeder Schreibung. service_role.';
