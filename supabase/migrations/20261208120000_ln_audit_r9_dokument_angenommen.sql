-- =============================================================================
-- M3 · AUDIT LN C7 (08.12.2026) — R9 : LE LN NUMÉRIQUE OU BÜRO ACCEPTÉ AU POSTFACH COUVRE SON KASTEN.
--
-- AVANT : trg_05_db_pflichten_re_ln (20261112431100) refusait, sous read_from["db:pflichten"] = "ein" (AN en prod),
-- toute RE d'un jour dont la case LN (schichten.ln_nr) est vide — même quand le LN du Kasten est un document de la
-- Dokumentenablage (LN numérique « LNW-… », LN Büro, Papier-LN rattaché) ACCEPTÉ au LN-Postfach : la facture d'un
-- chantier dont le LN a été accepté restait impossible (le client, rechnungLnPflicht.js, disait la même chose).
--
-- APRÈS : la même garde, une seule exception de plus, la règle du client (rechnungLnPflicht.js#kastenHatAngenommenesDokument) :
-- le Kasten de la ligne (source_key « plan:<semaine>:b<bloc>:t<jour> » → « <semaine>|<bloc> », la clé de
-- state:rechnungzuordnung) porte un document LN (vorlage « LNW-… »), ni archivé ni refusé, rangé sous ce Kasten
-- (« baustelle » ou l'un de « baustellen »), dont la DERNIÈRE décision d'examen de sa chaîne (« angenommen » /
-- « korrektur_angefordert », par horodatage) est « angenommen ». Une acceptation reprise ne couvre plus.
-- Les documents se lisent là où ln_mail_lns (20261203001200) les lit : app_state « state:dokumente ». Illisible : la
-- règle d'hier (refus).
--
-- AUS (db:pflichten ≠ "ein") : la garde rend la ligne avant toute lecture, comme hier. Aucune ligne modifiée, aucun
-- droit retiré, aucune suppression de donnée. Rejouable (create or replace). Retour : supabase/rollback/20261208120000_ln_audit_r9_dokument_angenommen_inverse.sql
-- =============================================================================

create or replace function public.db_pflichten_ln_dokument_angenommen(p_kasten text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_docs jsonb;
  v_k    text := btrim(coalesce(p_kasten, ''));
begin
  if v_k = '' then return false; end if;
  begin
    select a.value::jsonb into v_docs from public.app_state a where a.key = 'state:dokumente';
  exception when others then
    v_docs := null;
  end;
  if v_docs is null or jsonb_typeof(v_docs) <> 'array' then return false; end if;
  return exists (
    with d as (
      select e from jsonb_array_elements(v_docs) x(e)
       where jsonb_typeof(e) = 'object' and coalesce(e ->> 'vorlage', '') like 'LNW-%'
         and coalesce(e ->> 'zustand', '') not in ('archiviert', 'abgelehnt')
         and (btrim(coalesce(e ->> 'baustelle', '')) = v_k
              or (jsonb_typeof(e -> 'baustellen') = 'array' and exists (
                    select 1 from jsonb_array_elements_text(e -> 'baustellen') b(k) where btrim(b.k) = v_k)))
    ), x as (
      select coalesce(nullif(d.e ->> 'wurzel', ''), d.e ->> 'id') as kette, z ->> 'art' as art, coalesce(z ->> 'am', '') as am, o
        from d, jsonb_array_elements(case when jsonb_typeof(d.e -> 'entscheidungen') = 'array' then d.e -> 'entscheidungen' else '[]'::jsonb end)
             with ordinality q(z, o)
       where jsonb_typeof(z) = 'object' and (z ->> 'art') in ('angenommen', 'korrektur_angefordert')
    ), l as (
      select distinct on (kette) kette, art from x order by kette, am desc, o desc
    )
    select 1 from l where l.art = 'angenommen'
  );
end;
$$;
revoke all on function public.db_pflichten_ln_dokument_angenommen(text) from public, anon, authenticated;
grant execute on function public.db_pflichten_ln_dokument_angenommen(text) to service_role;
comment on function public.db_pflichten_ln_dokument_angenommen(text) is
  'M3 AUDIT C7 (08.12.2026) : true, wenn ein LN-Dokument (LNW-…) des Kastens « <semaine>|<bloc> » nach seiner letzten Prüfentscheidung « angenommen » ist (Regel = rechnungLnPflicht.js#kastenHatAngenommenesDokument).';

create or replace function public.db_pflichten_re_ln_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_re_neu  boolean := nullif(btrim(coalesce(new.rechnung_nr, '')), '') is not null;
  v_ln_neu  boolean := nullif(btrim(coalesce(new.ln_nr, '')), '') is not null;
  v_re_alt  boolean;
  v_ln_alt  boolean;
begin
  if not v_re_neu or v_ln_neu then return new; end if;     -- kein RE, oder RE mit LN : nichts zu prüfen
  if not public.db_pflichten_an() then return new; end if;  -- AUS : wie heute
  -- INSERT … ON CONFLICT (source_key) DO UPDATE (plan_woche_schreiben) : BEFORE INSERT sieht die Zeile
  -- VOR dem Konflikt. Gibt es sie schon, urteilt der BEFORE UPDATE derselben Schreibung (mit OLD).
  if tg_op = 'INSERT' and new.source_key is not null
     and exists (select 1 from public.schichten s where s.source_key = new.source_key) then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    v_re_alt := nullif(btrim(coalesce(old.rechnung_nr, '')), '') is not null;
    v_ln_alt := nullif(btrim(coalesce(old.ln_nr, '')), '') is not null;
    -- Altzeile, schon « RE ohne LN », weder RE noch LN berührt : nicht diese Schreibung macht den Zustand
    if v_re_alt and not v_ln_alt then return new; end if;
  end if;
  -- M3 AUDIT C7 (08.12.2026) : der im LN-Postfach angenommene LN-Dokument des Kastens deckt den Tag
  if coalesce(new.source_key, '') ~ '^plan:.+:b[0-9]+:t[0-9]+$'
     and public.db_pflichten_ln_dokument_angenommen(regexp_replace(new.source_key, '^plan:(.+):b([0-9]+):t[0-9]+$', '\1|\2')) then
    return new;
  end if;
  raise exception 'db:pflichten R9: RE ohne LN (%)', coalesce(new.source_key, new.id::text)
    using errcode = '23514',
          hint = 'Rechnungsfreigabe nur mit Leistungsnachweis des Tages oder einem im LN-Postfach angenommenen LN des Kastens (DB-Verpflichtungserklärung M2).';
end $$;
revoke all on function public.db_pflichten_re_ln_garde() from public, anon, authenticated;
comment on function public.db_pflichten_re_ln_garde() is
  'T38 R9 (12.11.2026) + M3 AUDIT C7 (08.12.2026) : bei read_from["db:pflichten"]="ein" kein RE (rechnung_nr) ohne LN (ln_nr) des Tages, ausser ein im LN-Postfach angenommener LN-Dokument deckt den Kasten ; AUS = heute.';
