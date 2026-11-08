-- =============================================================================
-- LOT B 03.11.2026 « Dokumente tout en lignes » ② — DER TEXT VON state:dokumente
-- WIRD EIN NACHZUG : eine Fiche schreiben schreibt die Fiche, nicht 2,8 Mo.
-- Hinter dem Schalter read_from["dokumente:blob"] = "nachzug" (Standard AUS :
-- jeder Weg wie heute, Wort für Wort ; eingeschaltet von 20261103171300).
-- =============================================================================

-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11., pg_stat_statements, lesend) :
--  · state:dokumente 2 831 406 Bytes, 339 Fiches, v6005. dokument_setzen Ø 920 ms,
--    2,03 Mo WAL je Aufruf ; dokumente_zeilen_setzen Ø 551 ms, 1,19 Mo WAL ;
--    dokument_version_archivieren Ø 1 227 ms, 1,03 Mo WAL : JEDE Schreibung einer
--    Fiche schreibt den ganzen Text der KV-Zeile neu (TOAST : der ganze Wert,
--    komprimiert ≈ 630 Ko in PGlite bei 2,2 Mo) — in PGlite 82 % des WAL einer
--    Schreibung (767 Ko, davon 631 Ko Text).
--  · Die Zeilen sind schon da und vollständig : kv_zeilen (339 Fiches), Spiegel
--    ausgangsdokumente (339), Form (Prod lesend : Lese-Parität gleich, Abdruck
--    v2 gleich), Kopf-Stand (je Fiche, 20261103171000).
--  · Eine Schreibung NUR der Version (gleicher Text) kostet in PGlite ≈ 600 Bytes
--    WAL (der Text bleibt im selben TOAST-Wert).
--
-- WAS (nur mit dem Schalter, nur state:dokumente ; demo:state:dokumente nie) :
--  ① dokumente_nachzug_an() ; dokumente_blob_stand (veraltet : der Text liegt
--    hinter den Zeilen) ; dokumente_wache_probe (UNLOGGED) mit den
--    BEFORE-UPDATE-Auslösern von app_state (dieselben Funktionen, dieselben WHEN ;
--    dokumente_probe_wachen_angleichen, dokumente_probe_paritaet).
--  ② dokumente_direkt_bereit(key) : Schalter, der Aufrufer liest den Schlüssel
--    ganz (app_state_lesbar), KEIN Mitarbeiter-Konto (es schreibt vorerst den Weg
--    von heute ; trg_99 fügt seine Fiche in die Zeilen, CAS je Fiche), Kopf-Stand je Fiche + Zeilen-Stand + Form v2 tragen
--    die Version der KV-Zeile. Sonst : der Weg von heute.
--  ③ dokumente_fiches_direkt (die Tür, SECURITY INVOKER) : CAS auf der KV-Zeile
--    (gesperrt) ; die WACHEN urteilen auf der Probe (alte Fiches aus den Zeilen →
--    neue Fiches ; MA-Projektion, Kundenmodus, Notbremse … umschreiben wie auf der
--    Zeile ; der geprüfte Text wird gespeichert) ; die KV-Zeile bekommt version + 1
--    und updated_at (RLS app_state_aendern und alle Wachen der Zeile wie bisher) —
--    ihr Text bleibt ; dann dokumente_fiches_folgen (Definer, NUR innerhalb der Tür :
--    Marke josan.dokumente_direkt = Transaktion|Schlüssel|Version) : kv_zeilen,
--    Spiegel (kvs_dokumente, Weg der einen Fiche), Kopf-Zeile, Form (v2
--    nachgeführt), Stände ; dokumente_blob_stand.veraltet = true.
--    Die Folger der KV-Zeile (Kopf-Stand, Form) erkennen die Marke und tun nichts ;
--    Spiegel/Papierkorb/Zeilen sehen denselben Text und tun nichts (wie heute).
--  ④ trg_99_dokumente_blob_nachzug (BEFORE UPDATE, NACH allen Wachen) :
--    · mit der Marke : new.value := old.value (keine Wache schreibt den Text um) ;
--    · ist der Text veraltet und schreibt jemand ihn GANZ (alter Client, Dienst,
--      Kaskade, setMitEntfernen …) : die Änderungen des Schreibers gegen den Text,
--      den er las (old.value), werden in die Liste der ZEILEN eingefügt — je
--      geänderter Fiche CAS (die Zeile muss die gelesene Fiche tragen ; sonst
--      wird NICHTS geschrieben = Kollision, nichts überschrieben) ; danach ist
--      der Text frisch (veraltet = false), die Folger gleichen wie heute ab.
--  ⑤ dokumente_blob_nachziehen() : Text := Liste der Zeilen (Reihenfolge des
--    Kopf-Stands), version + 1 (ein alter Client, der den Text liest, holt ihn
--    neu) — für pg_cron (171300), vor dokumente_entfernen und
--    dokument_version_archivieren (dokumente_vor_ganzer_geste : die gelesene
--    Version gilt weiter), für jeden, der den Schlüssel schreibt (kein MA).
--    dokumente_blob_paritaet() : Text = Zeilen, Stände, Probe.
--  ⑥ die bestehenden Türen, Körper Wort für Wort, Zusätze « LOT B » :
--    dokument_setzen (direkter Zweig, derselbe CAS : Version, sonst ext28 je Fiche),
--    dokumente_zeilen_setzen (die Liste aus den Zeilen ; mehrere Fiches über die
--    Tür ; der gespeicherte Text aus der Tür), kv_zeilen_form_trg (Marke),
--    dokument_ma_setzen (Köpfe der Zeilen), dokumente_entfernen und
--    dokument_version_archivieren (erst nachziehen).
--
-- ZUG5-KOLLISION (04.11.2026) : les refus de ce lot portent PT409 (HTTP 409), jamais 40001 — 40001 fait rejouer
-- PostgREST sans fin (incident CPU 14.–21.10, 20261021225500 ; banc wortlaut-532 ⑪).
-- NICHT GEÄNDERT : die Wachen (ihre Funktionen urteilen, auf der Zeile UND auf
--  der Probe), die RLS, die Rechte der Clients (neu : execute auf der Tür und
--  ihren Helfern, insert/update/delete auf der Probe NUR eigene Zeilen), der
--  Spiegel und seine Regeln, der Papierkorb, die Lese-Türen, der CAS je Fiche
--  (ext28), demo:state:dokumente. Schalter AUS : kein Weg ändert sich.
--  Keine Daten gelöscht (die Probe-Zeile lebt nur in der Tür).
-- REJOUABLE : create … if not exists, create or replace, drop trigger if exists.
-- ROLLBACK :
--   update public.app_config set value = value - 'dokumente:blob' where key = 'read_from';
--   select public.dokumente_blob_nachziehen();   -- der Text = die Zeilen (falls veraltet)
--   drop trigger if exists trg_99_dokumente_blob_nachzug on public.app_state;
--   dokument_setzen aus 20261103120900, dokumente_zeilen_setzen aus 20261031171600,
--   kv_zeilen_form_trg aus 20261103120910, dokument_ma_setzen aus 20261101566000,
--   dokumente_entfernen aus 20261031022000, dokument_version_archivieren aus
--   20261101568000 (create or replace) ;
--   drop function if exists public.dokumente_fiches_direkt(text, text[], text[], bigint),
--     public.dokumente_fiches_folgen(text, text[], text[], text[], bigint, timestamptz),
--     public.dokumente_vor_ganzer_geste(text, bigint), public.dokumente_blob_nachziehen(text),
--     public.dokumente_blob_nachziehen_intern(text),
--     public.app_state_dokumente_blob_nachzug(), public.dokumente_blob_paritaet(),
--     public.dokumente_zeilen_alt(text, text[]), public.dokumente_form_fiche(jsonb, text, text, jsonb, jsonb),
--     public.dokumente_blob_zusammensetzen(text), public.dokumente_direkt_bereit(text),
--     public.dokumente_probe_paritaet(), public.dokumente_probe_wachen_angleichen(),
--     public.dokumente_nachzug_an();
--   (dokumente_blob_stand und dokumente_wache_probe dürfen liegen bleiben.)
-- WER EINEN NEUEN BEFORE-UPDATE-AUSLÖSER AUF app_state SETZT : danach
--   select public.dokumente_probe_wachen_angleichen(); — sonst urteilt er nicht
--   über die Fiches der direkten Tür (dokumente_probe_paritaet zeigt es ; die
--   Bank lot-b prüft es).
-- =============================================================================

-- Körper der SQL-Funktionen erst beim Aufruf binden (sie nennen Funktionen anderer Lose).
set check_function_bodies = off;

-- ① ---------------------------------------------------------------------------
create or replace function public.dokumente_nachzug_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'dokumente:blob' from public.app_config c where c.key = 'read_from'), '') = 'nachzug'
     and public.schreib_zeile_an('dokumente') and public.lies_zeile_an('dokumente') and public.kv_spiegel_an('dokumente')
$$;
revoke all on function public.dokumente_nachzug_an() from public, anon, authenticated;

create table if not exists public.dokumente_blob_stand (
  key          text primary key,
  veraltet     boolean not null default false,
  seit         timestamptz,
  schreibungen bigint not null default 0,
  nachgezogen  timestamptz
);
comment on table public.dokumente_blob_stand is
  'LOT B 03.11.2026 : veraltet = die Fiches von state:dokumente stehen in kv_zeilen/Spiegel/Kopf/Form, der Text der KV-Zeile (app_state.value) ist noch der von vorher ; dokumente_blob_nachziehen setzt ihn neu zusammen.';
alter table public.dokumente_blob_stand enable row level security;
revoke all on table public.dokumente_blob_stand from public, anon, authenticated;

-- Die Wachen-Probe : eine Welt aus den Fiches der Schreibung, auf der die Wachen von
-- app_state (Auslöser BEFORE UPDATE, dieselben Funktionen, dieselben WHEN) urteilen.
-- UNLOGGED : kein WAL ; jede Zeile lebt nur innerhalb der Tür (eingefügt, geprüft, gelöscht).
create table if not exists public.dokumente_wache_probe (
  pid        bigint generated always as identity primary key,
  key        text not null,
  value      text,
  updated_at timestamptz default now(),
  version    bigint default 0,
  wer        uuid default auth.uid()
);
-- ZUG5-KOLLISION (04.11.2026) : « create table » puis « set unlogged » — même table, et le catalogue des classes
-- (wache1, _katalog-aus-den-migrationen) la voit créée.
alter table public.dokumente_wache_probe set unlogged;
comment on table public.dokumente_wache_probe is
  'LOT B 03.11.2026 : Probe der Wachen fuer die Tuer dokumente_fiches_direkt (eine Zeile je Schreibung, sofort geloescht) ; die Ausloeser sind die BEFORE-UPDATE-Ausloeser von app_state (dokumente_probe_wachen_angleichen).';
alter table public.dokumente_wache_probe enable row level security;
revoke all on table public.dokumente_wache_probe from public, anon, authenticated;
grant select, insert, update, delete on table public.dokumente_wache_probe to authenticated;
drop policy if exists dokumente_wache_probe_eigen on public.dokumente_wache_probe;
create policy dokumente_wache_probe_eigen on public.dokumente_wache_probe for all to authenticated
  using (wer is not distinct from auth.uid()) with check (wer is not distinct from auth.uid());
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('dokumente_blob_stand', 'system', 'LOT B 03.11.2026 : Marke, dass der Text von state:dokumente hinter den Zeilen liegt (abgeleitet).', null),
       ('dokumente_wache_probe', 'system', 'LOT B 03.11.2026 : fluechtige Probe der Wachen (jede Zeile lebt nur in einer Transaktion).', null)
on conflict (tabelle) do nothing;

-- Die Auslöser der Probe = die BEFORE-Zeilen-Auslöser von app_state mit UPDATE (ohne den
-- Nachzug-Auslöser selbst), als BEFORE UPDATE. Gibt die Namen zurück. Idempotent.
create or replace function public.dokumente_probe_wachen_angleichen()
returns text[]
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r     record;
  v_def text;
  v_out text[] := '{}';
begin
  for r in select t.tgname from pg_trigger t where t.tgrelid = 'public.dokumente_wache_probe'::regclass and not t.tgisinternal loop
    execute format('drop trigger if exists %I on public.dokumente_wache_probe', r.tgname);
  end loop;
  for r in
    select t.tgname, pg_get_triggerdef(t.oid) d
      from pg_trigger t
     where t.tgrelid = 'public.app_state'::regclass and not t.tgisinternal and t.tgenabled <> 'D'
       and (t.tgtype & 1) = 1          -- ROW
       and (t.tgtype & 2) = 2          -- BEFORE
       and (t.tgtype & 16) = 16        -- UPDATE
       and t.tgname <> 'trg_99_dokumente_blob_nachzug'
     order by t.tgname
  loop
    -- Name « probe_<name> » : dieselbe Reihenfolge (alle mit demselben Präfix), und ein Name auf
    -- app_state bleibt einmalig (Bänke, die pg_trigger nach Namen fragen).
    v_def := regexp_replace(r.d, '^CREATE TRIGGER (\S+) BEFORE .*? ON public\.app_state ',
                            'CREATE TRIGGER probe_\1 BEFORE UPDATE ON public.dokumente_wache_probe ');
    if v_def = r.d then
      raise exception 'dokumente_probe_wachen_angleichen : Auslöser % nicht lesbar', r.tgname;
    end if;
    execute v_def;
    v_out := array_append(v_out, r.tgname);
  end loop;
  return v_out;
end;
$$;
revoke all on function public.dokumente_probe_wachen_angleichen() from public, anon, authenticated;

-- Stimmen die Auslöser der Probe mit denen von app_state überein ? (Bank, Prod lesend)
create or replace function public.dokumente_probe_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with a as (select t.tgname, t.tgfoid, regexp_replace(pg_get_triggerdef(t.oid), '^CREATE TRIGGER (\S+) BEFORE .*? ON public\.app_state ', '\1 ') w
               from pg_trigger t
              where t.tgrelid = 'public.app_state'::regclass and not t.tgisinternal and t.tgenabled <> 'D'
                and (t.tgtype & 1) = 1 and (t.tgtype & 2) = 2 and (t.tgtype & 16) = 16
                and t.tgname <> 'trg_99_dokumente_blob_nachzug'),
       p as (select substr(t.tgname, 7)::name as tgname, t.tgfoid, regexp_replace(pg_get_triggerdef(t.oid), '^CREATE TRIGGER probe_(\S+) BEFORE .*? ON public\.dokumente_wache_probe ', '\1 ') w
               from pg_trigger t where t.tgrelid = 'public.dokumente_wache_probe'::regclass and not t.tgisinternal)
  select jsonb_build_object('app_state', (select count(*) from a), 'probe', (select count(*) from p),
    'fehlt', coalesce((select jsonb_agg(a.tgname) from a where not exists (select 1 from p where p.tgname = a.tgname and p.tgfoid = a.tgfoid and p.w = a.w)), '[]'::jsonb),
    'zuviel', coalesce((select jsonb_agg(p.tgname) from p where not exists (select 1 from a where a.tgname = p.tgname and a.tgfoid = p.tgfoid and a.w = p.w)), '[]'::jsonb))
$$;
revoke all on function public.dokumente_probe_paritaet() from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
-- Ist der direkte Weg für DIESE Zeile möglich ? Schalter an, der Aufrufer liest den Schlüssel
-- ganz, und Kopf-Stand (je Fiche), Zeilen-Stand und Form tragen die Version der KV-Zeile.
create or replace function public.dokumente_direkt_bereit(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p_key = 'state:dokumente' and public.dokumente_nachzug_an()
     and coalesce(public.app_state_lesbar(p_key), false)
     -- das Mitarbeiter-Konto schreibt (vorerst) den Weg von heute : seine Wache (trg_15) urteilt auf der Zeile
     and not public.app_state_ma_sitzung()
     and exists (
       select 1
         from public.app_state a
         join public.dokumente_kopf_stand s on s.key = a.key and s.gueltig and s.je_fiche and s.eindeutig is true
              and s.version = a.version and s.am is not distinct from a.updated_at and s.laenge = octet_length(a.value)
         join public.dokumente_zeilen_stand z on z.key = a.key and z.version = a.version
              and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)
         join public.kv_zeilen_form f on f.schluessel = a.key and f.kv_version = a.version
              and jsonb_typeof(f.form) = 'object' and coalesce(f.form ->> 'h', '') like '2:%'
              and (select count(*) from jsonb_object_keys(f.form)) = 4
              and f.form ? 'o' and f.form ? 'n' and f.form ? 'l'
        where a.key = p_key and a.value is not null)
$$;
revoke all on function public.dokumente_direkt_bereit(text) from public, anon;
grant execute on function public.dokumente_direkt_bereit(text) to authenticated, service_role;

-- Die Liste, wie die Zeilen sie tragen (Reihenfolge des Kopf-Stands) ; NULL = eine Zeile fehlt.
create or replace function public.dokumente_blob_zusammensetzen(p_key text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_n   bigint;
  v_da  bigint;
  v_out text;
begin
  if p_key is distinct from 'state:dokumente' or not coalesce(public.app_state_lesbar(p_key), false) then return null; end if;
  select count(*), count(z.daten), '[' || coalesce(string_agg(z.daten::text, ',' order by k.pos), '') || ']'
    into v_n, v_da, v_out
    from public.dokumente_kopf_zeile k
    left join public.kv_zeilen z
      on z.schluessel = p_key and z.teil = '' and z.eintrag_id = k.id and z.daten is not null
   where k.key = p_key;
  if v_n is distinct from v_da then return null; end if;
  return v_out;
end;
$$;
revoke all on function public.dokumente_blob_zusammensetzen(text) from public, anon;
grant execute on function public.dokumente_blob_zusammensetzen(text) to authenticated, service_role;

-- Die Form nach EINER Fiche (ersetzt : p_alt gesetzt ; angehängt : p_alt NULL) ; NULL = nicht anwendbar.
create or replace function public.dokumente_form_fiche(p_form jsonb, p_teil text, p_id text, p_alt jsonb, p_neu jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_ids jsonb;
  v_n   bigint;
  v_a   numeric;
  v_b   numeric;
  hn    numeric[];
  ho    numeric[];
begin
  if jsonb_typeof(p_form) is distinct from 'object' or coalesce(p_form ->> 'h', '') not like '2:%'
     or jsonb_typeof(p_neu) is distinct from 'object' or coalesce(p_neu ->> 'id', '') <> p_id then
    return null;
  end if;
  v_ids := coalesce(p_form -> 'o' -> p_teil, '[]'::jsonb);
  if jsonb_typeof(v_ids) <> 'array' then return null; end if;
  v_n := split_part(p_form ->> 'h', ':', 2)::bigint;
  v_a := split_part(p_form ->> 'h', ':', 3)::numeric;
  v_b := split_part(p_form ->> 'h', ':', 4)::numeric;
  if v_n is distinct from (p_form ->> 'n')::bigint or v_n <> jsonb_array_length(v_ids) then return null; end if;
  hn := public.kv_zeilen_zeile_hash(p_teil, p_id, p_neu);
  if p_alt is not null then
    if not (v_ids ? p_id) then return null; end if;
    ho := public.kv_zeilen_zeile_hash(p_teil, p_id, p_alt);
    v_a := v_a - ho[1] + hn[1];
    v_b := v_b - ho[2] + hn[2];
  else
    if v_ids ? p_id then return null; end if;
    v_ids := v_ids || to_jsonb(p_id);
    v_n := v_n + 1;
    v_a := v_a + hn[1];
    v_b := v_b + hn[2];
  end if;
  return jsonb_build_object('o', case when v_n = 0 then '{}'::jsonb else jsonb_build_object(p_teil, v_ids) end,
                            'h', public.kv_zeilen_abdruck2_text(v_n, v_a, v_b), 'n', v_n, 'l', p_form -> 'l');
end;
$$;
revoke all on function public.dokumente_form_fiche(jsonb, text, text, jsonb, jsonb) from public, anon, authenticated;

-- Die alten Fiches (Text der Zeile) der genannten ids ; NULL je id = keine Zeile (Geburt).
create or replace function public.dokumente_zeilen_alt(p_key text, p_ids text[])
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when p_key = 'state:dokumente' and coalesce(public.app_state_lesbar(p_key), false) then
    array(select (select z.daten::text from public.kv_zeilen z
                   where z.schluessel = p_key and z.teil = '' and z.eintrag_id = i.id and z.daten is not null)
            from unnest(p_ids) with ordinality i(id, n) order by i.n) end
$$;
revoke all on function public.dokumente_zeilen_alt(text, text[]) from public, anon;
grant execute on function public.dokumente_zeilen_alt(text, text[]) to authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
-- Die Folger der direkten Tür, je Fiche — NUR innerhalb der Tür (Marke josan.dokumente_direkt
-- dieser Transaktion, Schlüssel und Version ; gesetzt nach der bewachten Schreibung der Version).
create or replace function public.dokumente_fiches_folgen(p_key text, p_ids text[], p_texte text[], p_alt text[],
                                                         p_version bigint, p_am timestamptz)
returns void
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  i      int;
  v_d    jsonb;
  v_a    jsonb;
  v_form jsonb;
  v_teil text;
  v_dom  public.kv_zeilen_domaenen;
  v_kv   jsonb;
begin
  if not public.dokumente_direkt_aktiv(p_key, p_version) then
    raise exception 'dokumente_fiches_folgen : nur innerhalb der Tür' using errcode = '42501';
  end if;
  perform 1 from public.app_state a where a.key = p_key and a.version = p_version and a.updated_at is not distinct from p_am;
  if not found then raise exception 'dokumente_fiches_folgen : die Zeile trägt nicht diese Version' using errcode = 'PT409'; end if;
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = 'dokumente';
  v_teil := coalesce(v_dom.spec -> 0 ->> 'teil', '');
  select f.form into v_form from public.kv_zeilen_form f where f.schluessel = p_key for update;
  for i in 1 .. coalesce(cardinality(p_ids), 0) loop
    v_d := p_texte[i]::jsonb;
    v_a := case when p_alt[i] is not null then p_alt[i]::jsonb end;
    -- die Zeile (wie dokumente_zeilen_folgen, Weg der einen Fiche)
    insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
    values (p_key, '', p_ids[i], 'dokumente', v_d, 1, now(), auth.uid(), null)
    on conflict (schluessel, teil, eintrag_id) do update
      set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(),
          geste = null, domaene = excluded.domaene
      where k.daten is distinct from excluded.daten;
    -- der Spiegel (kvs_dokumente, Weg der einen bewiesenen Fiche : Beweis = die Liste aus dieser Fiche)
    perform set_config('josan.dokument_teil', p_ids[i], true);
    perform set_config('josan.dokument_teil_daten', p_texte[i], true);
    perform set_config('josan.dokument_teil_md5', md5('[' || p_texte[i] || ']'), true);
    perform set_config('josan.dokument_teil_beweis', '', true);
    v_kv := public.kvs_dokumente('[]', '[' || p_texte[i] || ']', p_version, p_key);
    if coalesce((v_kv ->> 'fehler')::int, 0) > 0 or not coalesce((v_kv ->> 'teil')::boolean, false) then
      raise exception 'dokumente_fiches_folgen : Spiegel nicht nachgeführt (%)', v_kv using errcode = 'PT409';
    end if;
    -- der Kopf
    if not public.dokumente_kopf_zeile_setzen(p_key, v_d, v_a is not null) then
      raise exception 'dokumente_fiches_folgen : Kopf-Stand nicht nachführbar (%)', p_ids[i] using errcode = 'PT409';
    end if;
    -- die Form
    v_form := public.dokumente_form_fiche(v_form, v_teil, p_ids[i], v_a, v_d);
    if v_form is null then
      raise exception 'dokumente_fiches_folgen : Form nicht nachführbar (%)', p_ids[i] using errcode = 'PT409';
    end if;
  end loop;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  perform set_config('josan.dokument_teil_beweis', '', true);
  update public.kv_zeilen_form set kv_version = p_version, form = v_form, updated_at = now() where schluessel = p_key;
  update public.dokumente_kopf_stand set version = p_version, am = p_am where key = p_key;
  update public.dokumente_zeilen_stand set version = p_version, am = p_am, gesetzt_am = now() where key = p_key;
  insert into public.dokumente_blob_stand as s (key, veraltet, seit, schreibungen)
  values (p_key, true, now(), 1)
  on conflict (key) do update
    set veraltet = true, seit = case when s.veraltet then s.seit else now() end, schreibungen = s.schreibungen + 1;
end;
$$;
revoke all on function public.dokumente_fiches_folgen(text, text[], text[], text[], bigint, timestamptz) from public, anon;
grant execute on function public.dokumente_fiches_folgen(text, text[], text[], text[], bigint, timestamptz) to authenticated, service_role;

-- DIE TÜR : eine oder mehrere Fiches, OHNE den Text der KV-Zeile neu zu schreiben.
--  · die Wachen urteilen auf der Probe (alte Fiches → neue Fiches), mit den Rechten des Aufrufers,
--    und dürfen die Fiches umschreiben wie auf der KV-Zeile (Kundenmodus, MA-Projektion) ;
--  · die KV-Zeile bekommt NUR version + 1 und updated_at (RLS app_state_aendern, alle Wachen
--    der Zeile ; trg_99 gibt einen umgeschriebenen Wert zurück → kein TOAST, kein Blob im WAL) ;
--  · Zeilen, Spiegel, Kopf, Form, Stände folgen je Fiche (dokumente_fiches_folgen).
-- p_basis = die Version, auf der geschrieben wird (der CAS ist beim Aufrufer entschieden).
create or replace function public.dokumente_fiches_direkt(p_key text, p_ids text[], p_texte text[], p_basis bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_cur  bigint;
  v_am   timestamptz;
  v_alt  text[];
  v_pid  bigint;
  v_ges  text;
  v_tx   text[];
  v_gids text[];
  v_ver  bigint;
  v_now  timestamptz;
  v_n    int := coalesce(cardinality(p_ids), 0);
begin
  if p_key is distinct from 'state:dokumente' or v_n = 0 or v_n is distinct from coalesce(cardinality(p_texte), 0) then
    raise exception 'dokumente_fiches_direkt : Aufruf ungültig' using errcode = '22023';
  end if;
  select a.version, a.updated_at into v_cur, v_am from public.app_state a where a.key = p_key for update;
  if not found or v_cur is distinct from p_basis then
    return jsonb_build_object('ok', false, 'grund', 'kollision');
  end if;
  v_alt := public.dokumente_zeilen_alt(p_key, p_ids);
  if v_alt is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

  -- ① die Wachen, auf der Probe
  if v_n = 1 then
    perform set_config('josan.dokument_teil', p_ids[1], true);
    perform set_config('josan.dokument_teil_daten', p_texte[1], true);
    perform set_config('josan.dokument_teil_md5', md5('[' || p_texte[1] || ']'), true);
    perform set_config('josan.dokument_teil_alt', coalesce(v_alt[1], ''), true);
    perform set_config('josan.dokument_teil_hat_alt', case when v_alt[1] is null then 'f' else 't' end, true);
  end if;
  insert into public.dokumente_wache_probe (key, value, version, updated_at)
  values (p_key, '[' || coalesce(array_to_string(v_alt, ','), '') || ']', v_cur, v_am)
  returning pid into v_pid;
  update public.dokumente_wache_probe p
     set value = '[' || array_to_string(p_texte, ',') || ']', version = v_cur + 1, updated_at = now()
   where p.pid = v_pid
  returning p.value into v_ges;
  delete from public.dokumente_wache_probe p where p.pid = v_pid;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  perform set_config('josan.dokument_teil_alt', '', true);
  perform set_config('josan.dokument_teil_hat_alt', '', true);
  perform set_config('josan.dokument_teil_beweis', '', true);
  perform set_config('josan.dokument_ma_teil', '', true);
  if v_ges is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  select array_agg(t.e::text order by t.o), array_agg(t.e ->> 'id' order by t.o) into v_tx, v_gids
    from json_array_elements(v_ges::json) with ordinality t(e, o);
  if v_gids is distinct from p_ids then
    raise exception 'dokumente_fiches_direkt : die Wache hat die Liste der Fiches verändert' using errcode = 'PT409';
  end if;

  -- ② die Version der KV-Zeile (ihr Text bleibt)
  perform set_config('josan.dokumente_direkt', txid_current()::text || '|' || p_key || '|' || (v_cur + 1)::text, true);
  update public.app_state a
     set version = v_cur + 1, updated_at = now()
   where a.key = p_key and a.version = v_cur
  returning a.version, a.updated_at into v_ver, v_now;
  if v_ver is null then
    perform set_config('josan.dokumente_direkt', '', true);
    return jsonb_build_object('ok', false, 'grund', 'kollision');
  end if;

  -- ③ die Folger je Fiche
  perform public.dokumente_fiches_folgen(p_key, p_ids, v_tx, v_alt, v_ver, v_now);
  perform set_config('josan.dokumente_direkt', '', true);
  return jsonb_build_object('ok', true, 'version', v_ver, 'weg', 'zeile',
    'gespeichert', (select jsonb_agg(jsonb_build_object('id', g.id, 'text', g.t) order by g.n)
                      from unnest(p_ids, v_tx) with ordinality g(id, t, n)));
end;
$$;
revoke all on function public.dokumente_fiches_direkt(text, text[], text[], bigint) from public, anon;
grant execute on function public.dokumente_fiches_direkt(text, text[], text[], bigint) to authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
-- Ganze Schreibungen, während der Text veraltet ist : die Änderungen des Schreibers (gegen
-- den Text, den er las = old.value) werden in die Liste der Zeilen eingefügt — je Fiche mit
-- CAS (die Zeile muss die Fiche tragen, die er las ; sonst wird NICHTS geschrieben = Kollision).
-- Mit der Tür (Marke) : der Wert bleibt, was er war (eine Wache darf ihn nicht umschreiben).
create or replace function public.app_state_dokumente_blob_nachzug()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_veraltet boolean;
  v_entf     text[];
  v_konf     text;
  v_neu      text;
begin
  if new.key is distinct from 'state:dokumente' then return new; end if;
  if public.dokumente_direkt_aktiv(new.key, new.version) then
    new.value := old.value;
    return new;
  end if;
  if coalesce(current_setting('josan.dokumente_nachzug', true), '') = txid_current()::text then return new; end if;
  select s.veraltet into v_veraltet from public.dokumente_blob_stand s where s.key = new.key;
  if not coalesce(v_veraltet, false) then return new; end if;
  if new.value is not distinct from old.value then return new; end if;
  if new.value is null or old.value is null then
    raise exception 'state:dokumente : der Text liegt hinter den Zeilen — erst dokumente_blob_nachziehen' using errcode = 'PT409';
  end if;
  begin
    v_entf := array(select json_array_elements_text(nullif(current_setting('josan.dokumente_entfernen', true), '')::json));
  exception when others then
    v_entf := '{}';
  end;
  -- CAS je geänderter Fiche : die Zeile = die Fiche des gelesenen Texts (Geburt : keine Zeile)
  with alt as materialized (
    select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.e as e
      from jsonb_array_elements(old.value::jsonb) with ordinality t(e, o)
     where jsonb_typeof(t.e) = 'object' and coalesce(t.e ->> 'id', '') <> ''
     order by t.e ->> 'id', t.o)
  select d.eintrag_id into v_konf
    from public.kvs_dokumente_aenderungen(old.value, new.value) d
    left join alt on alt.id = d.eintrag_id
    left join public.kv_zeilen z on z.schluessel = new.key and z.teil = '' and z.eintrag_id = d.eintrag_id and z.daten is not null
   where not (d.weg and d.eintrag_id = any (v_entf))
     and z.daten is distinct from alt.e
   limit 1;
  if v_konf is not null then
    -- ein Client (Sitzung) : 0 Zeilen = die Kollision seines CAS ; der Dienst (ohne Sitzung) : ein Fehler, nie still
    if coalesce(current_setting('request.jwt.claims', true), '') = ''
       or coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') = 'service_role' then
      raise exception 'state:dokumente : Kollision an % — der Text liegt hinter den Zeilen (erst dokumente_blob_nachziehen)', v_konf
        using errcode = 'PT409';
    end if;
    raise warning 'state:dokumente : Kollision an % (Text veraltet, die Zeile ist neuer) — nichts geschrieben', v_konf;
    return null;
  end if;
  -- die Liste : die Elemente des Schreibers (seine geänderten im Text, die übrigen aus den Zeilen),
  -- dann die Fiches, die nur die Zeilen tragen (direkt geboren), in ihrer Reihenfolge.
  with n as materialized (
    select t.e, t.o, case when json_typeof(t.e) = 'object' then t.e ->> 'id' end as id
      from json_array_elements(new.value::json) with ordinality t(e, o)),
  ch as materialized (
    select d.eintrag_id as id from public.kvs_dokumente_aenderungen(old.value, new.value) d where not d.weg),
  a as materialized (
    select distinct t.e ->> 'id' as id from json_array_elements(old.value::json) t(e) where json_typeof(t.e) = 'object'),
  z as materialized (
    select k.id, k.pos, x.daten from public.dokumente_kopf_zeile k
      join public.kv_zeilen x on x.schluessel = new.key and x.teil = '' and x.eintrag_id = k.id and x.daten is not null
     where k.key = new.key)
  select '[' || coalesce(string_agg(s.t, ',' order by s.g, s.o), '') || ']' into v_neu
    from (select 0 as g, n.o, case when n.id is null or n.id in (select id from ch) or z.daten is null then n.e::text else z.daten::text end as t
            from n left join z on z.id = n.id
          union all
          select 1, z.pos, z.daten::text from z
           where not exists (select 1 from n where n.id = z.id) and not exists (select 1 from a where a.id = z.id)) s;
  new.value := v_neu;
  update public.dokumente_blob_stand set veraltet = false, seit = null, nachgezogen = now() where key = new.key;
  return new;
end;
$$;
revoke all on function public.app_state_dokumente_blob_nachzug() from public, anon, authenticated;
drop trigger if exists trg_99_dokumente_blob_nachzug on public.app_state;
create trigger trg_99_dokumente_blob_nachzug
  before update on public.app_state
  for each row when (old.key = 'state:dokumente')
  execute function public.app_state_dokumente_blob_nachzug();

-- ⑤ ---------------------------------------------------------------------------
-- DER NACHZUG : der Text der KV-Zeile = die Liste der Zeilen (version + 1, damit ein alter
-- Client, der den Text liest, ihn neu holt). Für pg_cron (jede Minute, 171300), für die
-- ganzen Gesten (dokumente_entfernen, dokument_version_archivieren : vor ihrer Lesung) und
-- für jeden, der den Schlüssel schreiben darf (kein MA-Konto).
create or replace function public.dokumente_blob_nachziehen_intern(p_key text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_text   text;
  v_ver    bigint;
  v_n      bigint;
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokumente_blob_nachziehen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  perform 1 from public.dokumente_blob_stand s where s.key = p_key and s.veraltet;
  if not found then return jsonb_build_object('ok', true, 'nachgezogen', false); end if;
  perform 1 from public.app_state a where a.key = p_key for update;
  perform 1 from public.dokumente_blob_stand s where s.key = p_key and s.veraltet for update;
  if not found then return jsonb_build_object('ok', true, 'nachgezogen', false); end if;
  -- die Liste der Zeilen (wie dokumente_blob_zusammensetzen, ohne Leser-Prüfung : Definer)
  select count(*), '[' || coalesce(string_agg(z.daten::text, ',' order by k.pos), '') || ']'
    into v_n, v_text
    from public.dokumente_kopf_zeile k
    join public.kv_zeilen z on z.schluessel = p_key and z.teil = '' and z.eintrag_id = k.id and z.daten is not null
   where k.key = p_key;
  if v_n is distinct from (select count(*) from public.dokumente_kopf_zeile k where k.key = p_key)
     or v_n is distinct from (select (f.form ->> 'n')::bigint from public.kv_zeilen_form f where f.schluessel = p_key) then
    return jsonb_build_object('ok', false, 'grund', 'zeilen_unvollstaendig');
  end if;
  perform set_config('josan.dokumente_nachzug', txid_current()::text, true);
  update public.app_state a
     set value = v_text, version = a.version + 1, updated_at = now()
   where a.key = p_key
  returning a.version into v_ver;
  perform set_config('josan.dokumente_nachzug', '', true);
  update public.dokumente_blob_stand set veraltet = false, seit = null, nachgezogen = now() where key = p_key;
  return jsonb_build_object('ok', true, 'nachgezogen', true, 'version', v_ver, 'bytes', octet_length(v_text), 'fiches', v_n);
end;
$$;
revoke all on function public.dokumente_blob_nachziehen_intern(text) from public, anon, authenticated;

-- Die Tür des Nachzugs : pg_cron (ohne Sitzung), service_role, oder wer den Schlüssel schreibt (kein MA-Konto).
create or replace function public.dokumente_blob_nachziehen(p_key text default 'state:dokumente')
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokumente_blob_nachziehen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if v_claims <> '' and coalesce(v_claims::jsonb ->> 'role', '') <> 'service_role'
     and (not coalesce(public.app_state_schreibbar(p_key), false) or public.app_state_ma_sitzung()) then
    raise exception 'Keine Berechtigung — dokumente_blob_nachziehen' using errcode = '42501';
  end if;
  return public.dokumente_blob_nachziehen_intern(p_key);
end;
$$;
revoke all on function public.dokumente_blob_nachziehen(text) from public, anon;
grant execute on function public.dokumente_blob_nachziehen(text) to authenticated, service_role;

-- Vor einer ganzen Geste (sie liest und schreibt den Text) : erst nachziehen. Die gelesene
-- Version des Aufrufers gilt weiter, wenn sie die vor dem Nachzug war.
create or replace function public.dokumente_vor_ganzer_geste(p_key text, p_version bigint)
returns bigint
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor bigint;
  r     jsonb;
begin
  if p_key is distinct from 'state:dokumente' then return p_version; end if;
  perform 1 from public.dokumente_blob_stand s where s.key = p_key and s.veraltet;
  if not found then return p_version; end if;
  select a.version into v_vor from public.app_state a where a.key = p_key;
  r := public.dokumente_blob_nachziehen_intern(p_key);   -- innerhalb einer bewachten Geste : ohne eigene Prüfung
  if coalesce((r ->> 'nachgezogen')::boolean, false) and p_version is not distinct from v_vor then
    return (r ->> 'version')::bigint;
  end if;
  return p_version;
end;
$$;
revoke all on function public.dokumente_vor_ganzer_geste(text, bigint) from public, anon;
grant execute on function public.dokumente_vor_ganzer_geste(text, bigint) to authenticated, service_role;

-- Prüfung (Bank, Prod lesend) : Text = Zeilen, wenn nicht veraltet ; die Stände tragen die Version.
create or replace function public.dokumente_blob_paritaet()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  a record;
  v_z text;
begin
  select k.value, k.version, k.updated_at into a from public.app_state k where k.key = 'state:dokumente';
  select '[' || coalesce(string_agg(z.daten::text, ',' order by k.pos), '') || ']' into v_z
    from public.dokumente_kopf_zeile k
    join public.kv_zeilen z on z.schluessel = 'state:dokumente' and z.teil = '' and z.eintrag_id = k.id and z.daten is not null
   where k.key = 'state:dokumente';
  return jsonb_build_object(
    'veraltet', coalesce((select s.veraltet from public.dokumente_blob_stand s where s.key = 'state:dokumente'), false),
    'text_gleich_zeilen', a.value::jsonb = v_z::jsonb,
    'kopf_version', (select s.version = a.version from public.dokumente_kopf_stand s where s.key = 'state:dokumente'),
    'zeilen_version', (select s.version = a.version from public.dokumente_zeilen_stand s where s.key = 'state:dokumente'),
    'form_version', (select f.kv_version = a.version from public.kv_zeilen_form f where f.schluessel = 'state:dokumente'),
    'probe', public.dokumente_probe_paritaet());
end;
$$;
revoke all on function public.dokumente_blob_paritaet() from public, anon, authenticated;

-- ⑥ die bestehenden Türen und Folger (Körper der genannten Migration, Zusätze mit « LOT B » markiert) --

-- dokument_setzen : Körper aus 20261103120900_perf_dokumente_schreiben.sql
create or replace function public.dokument_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
set search_path = public, pg_temp
as $$
-- LE TEXTE, PAS jsonb. `jsonb` range les clés d'un objet à sa façon : une
-- fiche relue n'aurait plus le texte que le navigateur a écrit, et le client
-- compare des contenus par JSON.stringify (ablage.js, `inhalt`) — chaque
-- démarrage aurait vu « changé » et réécrit (mesuré au banc de démarrage).
-- La liste est donc recousue en TEXTE : les autres fiches gardent leur texte
-- à l'octet, la fiche posée est le texte reçu. jsonb ne sert qu'à vérifier.
-- PERF 03.11.2026 : la liste est lue UNE fois (json_array_elements, matérialisé).
declare
  v_dok   jsonb;
  v_id    text;
  v_alt   text;
  v_pos   bigint;
  v_neu   text;
  v_ver   bigint;
  v_alt_dok text;   -- EXT-03
  v_basis bigint := p_version;   -- EXT-28 D2 : la version sur laquelle on écrit
  v_fiche boolean := false;      -- EXT-28 D2 : écrite par le CAS de la fiche
  v_cur   bigint;                -- LOT B
  v_res   jsonb;                 -- LOT B
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  begin
    v_dok := p_dok::jsonb;
  exception when others then
    raise exception 'dokument_setzen : document sans id (JSON illisible)' using errcode = '22023';
  end;
  v_id := v_dok ->> 'id';
  if v_dok is null or jsonb_typeof(v_dok) <> 'object' or coalesce(v_id, '') = '' then
    raise exception 'dokument_setzen : document sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_setzen : version attendue manquante' using errcode = '22023';
  end if;

  -- LOT B 03.11.2026 : der Text der KV-Zeile als Nachzug — die Fiche über die direkte Tür
  -- (Wachen auf der Probe, version + 1 ohne Text, Zeilen/Spiegel/Kopf/Form je Fiche).
  -- Derselbe CAS : die gelesene Version, sonst (dokumente:cas = fiche) die Fiche und ihre Kette.
  if p_key = 'state:dokumente' and public.dokumente_direkt_bereit(p_key) then
    select a.version into v_cur from public.app_state a where a.key = p_key;
    if v_cur is distinct from p_version then
      v_basis := public.ext28_dokument_cas_basis(p_key, array[v_id], v_dok, p_version);
      if v_basis is null or v_basis is distinct from v_cur then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
      v_fiche := true;
    end if;
    v_res := public.dokumente_fiches_direkt(p_key, array[v_id], array[p_dok], v_basis);
    if not coalesce((v_res ->> 'ok')::boolean, false) then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    if v_fiche then v_res := v_res || jsonb_build_object('cas', 'fiche'); end if;
    return v_res;
  end if;

  -- La ligne telle que la RLS la montre, à la version lue par le navigateur.
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then
    -- EXT-28 D2 : la clé a bougé. Derrière read_from["dokumente:cas"] = fiche SEULEMENT, la
    -- fiche (et sa chaîne) inchangée depuis p_version s'écrit sur la version courante.
    v_basis := public.ext28_dokument_cas_basis(p_key, array[v_id], v_dok, p_version);
    if v_basis is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    select a.value into v_alt from public.app_state a where a.key = p_key and a.version = v_basis;
    if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    v_fiche := true;
  end if;
  v_alt := coalesce(v_alt, '[]');
  -- PERF 03.11.2026 : un texte qui commence par « [ » est une liste s'il est lisible (et illisible,
  -- il tombe plus bas sur la même lecture json, avec la même erreur) ; sinon la vérification d'origine.
  if left(ltrim(left(v_alt, 64), E' \t\n\r'), 1) <> '[' then
    if json_typeof(v_alt::json) <> 'array' then
      raise exception 'dokument_setzen : la clé ne porte pas une liste' using errcode = '22023';
    end if;
  end if;

  -- `json` (et non jsonb) rend chaque élément dans son texte d'origine.
  -- EXT-03 (28.10.2026) : la même recherche rend aussi le TEXTE de l'ancienne
  -- fiche (même passe, même coût) ; la garde trg_16 la juge sans relire la liste.
  -- PERF 03.11.2026 : position, ancienne fiche et liste recousue dans la MÊME passe.
  with e as materialized (
    select t.e, t.o from json_array_elements(v_alt::json) with ordinality t(e, o)
  ), p as (
    select min(e.o) filter (where json_typeof(e.e) = 'object' and e.e ->> 'id' = v_id) as pos from e
  )
  select p.pos,
         (select e.e::text from e where e.o = p.pos),
         '[' || coalesce((select string_agg(case when e.o = p.pos then p_dok else e.e::text end, ',' order by e.o) from e)
                           || case when p.pos is null then ',' || p_dok else '' end,
                         p_dok) || ']'
    into v_pos, v_alt_dok, v_neu
    from p;

  -- Le miroir (kvs_dokumente) apprend QUEL document a changé : il ne relira
  -- pas les deux listes. Local à la transaction ; effacé juste après.
  perform set_config('josan.dokument_teil', v_id, true);
  perform set_config('josan.dokument_teil_daten', p_dok, true);
  -- R3.4 : l'empreinte de la ligne QUE CETTE PORTE écrit. Un déclencheur AVANT
  -- qui la réécrit (la garde du Mitarbeiter) change l'empreinte : le miroir
  -- reprend alors la ligne réellement écrite, pas la demande du navigateur.
  perform set_config('josan.dokument_teil_md5', md5(v_neu), true);
  -- EXT-03 : l'ancienne fiche pour la garde (vide = fiche née) ; local, effacé après.
  perform set_config('josan.dokument_teil_alt', coalesce(v_alt_dok, ''), true);
  perform set_config('josan.dokument_teil_hat_alt', case when v_pos is null then 'f' else 't' end, true);
  update public.app_state a
     set value = v_neu, version = v_basis + 1, updated_at = now()
   where a.key = p_key and a.version = v_basis
  returning a.version into v_ver;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  perform set_config('josan.dokument_teil_alt', '', true);
  perform set_config('josan.dokument_teil_hat_alt', '', true);
  perform set_config('josan.dokument_teil_beweis', '', true);   -- PERF 03.11.2026 : la marque de ①
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  if v_fiche then return jsonb_build_object('ok', true, 'version', v_ver, 'cas', 'fiche'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver);
end;
$$;
revoke all on function public.dokument_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_setzen(text, text, bigint) to authenticated, service_role;


-- dokumente_zeilen_setzen : Körper aus 20261031171600_u2_endliste_unterschrieben.sql
create or replace function public.dokumente_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_cur    bigint;
  v_ver    bigint;
  v_len    int;
  a        jsonb;
  v_id     text;
  v_nj     jsonb;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_alts   jsonb[] := '{}';
  v_konf   text;
  v_j_ids  text[];
  v_j_os   bigint[];
  v_j_es   jsonb[];
  v_kb     jsonb[] := '{}';
  v_a_ids  text[];
  v_a_vg   text[];
  v_a_ka   jsonb[];
  v_regel  text;
  v_neu    text;
  v_res    jsonb;
  v_zeilen jsonb;
  v_um     jsonb;
  v_vg_neu text[];
  v_vg_alt text[];
  v_n1     boolean;
  v_kasten boolean;
  v_n2     text;
  v_direkt boolean := false;   -- LOT B
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokumente_zeilen_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('dokumente') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'dokumente_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- ① die Änderungen prüfen (ohne die Liste zu lesen)
  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'dokumente_zeilen_setzen : teil leer, id gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nj := (a ->> 'neu')::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id then
      raise exception 'dokumente_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, a ->> 'neu');
    v_alts := array_append(v_alts, case when jsonb_typeof(a -> 'alt') = 'object' then a -> 'alt' end);
    v_kb := array_append(v_kb, case when jsonb_typeof(a -> 'kasten_basis') = 'array' then a -> 'kasten_basis' end);
  end loop;

  -- ② die Zeile des Schlüssels, gesperrt, mit den Rechten des Aufrufers
  -- LOT B : im Nachzug-Betrieb ist die Liste die der Zeilen (der Text der KV-Zeile kann hinter ihnen liegen)
  if public.dokumente_direkt_bereit(p_key) then
    v_direkt := true;
    select s.version into v_cur from public.app_state s where s.key = p_key for update;
    v_alt := case when v_cur is not null then public.dokumente_blob_zusammensetzen(p_key) end;
    if v_cur is not null and v_alt is null then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
  else
    select s.value, s.version into v_alt, v_cur from public.app_state s where s.key = p_key for update;
  end if;
  if not found or v_cur is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_zeilen_setzen : la clé ne porte pas une liste' using errcode = '22023';
  end if;
  v_len := json_array_length(v_alt::json);

  -- ③ CAS je Fiche : EINE Lesung der Liste (erste Stelle je id)
  select coalesce(array_agg(j.id order by j.o), '{}'), coalesce(array_agg(j.o order by j.o), '{}'), coalesce(array_agg(j.e order by j.o), '{}')
    into v_j_ids, v_j_os, v_j_es
    from (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.o, t.e::jsonb as e
            from json_array_elements(v_alt::json) with ordinality t(e, o)
           where json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
           order by t.e ->> 'id', t.o) j;
  select c.id into v_konf
    from unnest(v_ids, v_alts) with ordinality c(id, alt, n)
    left join unnest(v_j_ids, v_j_es) j(id, e) on j.id = c.id
   where (j.id is null) is distinct from (c.alt is null)
      or (j.id is not null and j.e is distinct from c.alt)
   order by c.n limit 1;
  if v_konf is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf);
  end if;

  -- ③b REGELN ÜBER MEHRERE FICHES (Write-Skew), unter der Sperre, auf der ENDLISTE
  --     (Bestand außerhalb des Stapels + der Stapel nach Anwendung ; Deploy-Review cd46da526 B1).
  --     Vorgänger je Fiche des Stapels : neu und (nach dem CAS = gespeichert) alt.
  select coalesce(array_agg(nullif(btrim(c.neu::jsonb ->> 'vorgaenger'), '') order by c.n), '{}'),
         coalesce(array_agg(nullif(btrim(c.alt ->> 'vorgaenger'), '') order by c.n), '{}')
    into v_vg_neu, v_vg_alt
    from unnest(v_texte, v_alts) with ordinality c(neu, alt, n);
  v_n1 := exists (select 1 from unnest(v_vg_neu, v_vg_alt) c(vn, va) where c.vn is not null and c.vn is distinct from c.va);
  v_kasten := exists (select 1 from unnest(v_ids, v_kb) c(id, kb) where c.kb is not null and not (c.id = any (v_j_ids)));
  if v_n1 or v_kasten then
    --  Die übrigen Fiches EINMAL gelesen : id, Vorgänger, Kasten (Struktur ohne id/wurzel/vorgaenger/version).
    select coalesce(array_agg(t.e ->> 'id'), '{}'), coalesce(array_agg(nullif(btrim(t.e ->> 'vorgaenger'), '')), '{}'),
           coalesce(array_agg(case when v_kasten and nullif(btrim(t.e ->> 'vorgaenger'), '') is null
                                   then public.ext28_dokument_struktur(t.e::jsonb) - 'id' - 'wurzel' - 'vorgaenger' - 'version' end), '{}')
      into v_a_ids, v_a_vg, v_a_ka
      from json_array_elements(v_alt::json) t(e)
     where json_typeof(t.e) = 'object' and not ((t.e ->> 'id') = any (v_ids));
  end if;
  -- N1 (B1) : höchstens EIN Nachfolger je Vorgänger IN DER ENDLISTE. Geprüft für jede Fiche, deren
  --     vorgaenger NEU gesetzt wird (Geburt ODER Umhängen per Änderung) : verletzt, wenn die Endliste
  --     mehr als einen Nachfolger dieses vorgaenger trägt UND mehr als vorher (Altbestand bleibt schreibbar).
  --     Deckt : X (bestehender Nachfolger, korrekt alt) und Y (neu) im SELBEN Stapel ; Umhängen über ein Update.
  if v_n1 then
    select c.id, 'nachfolger' into v_konf, v_regel
      from unnest(v_ids, v_vg_neu, v_vg_alt) with ordinality c(id, vn, va, n)
     where c.vn is not null and c.vn is distinct from c.va
       and (select count(*) from unnest(v_a_vg) x(v) where x.v = c.vn)
           + (select count(*) from unnest(v_vg_neu) y(v) where y.v = c.vn) > 1
       and (select count(*) from unnest(v_vg_neu) y(v) where y.v = c.vn)
           > (select count(*) from unnest(v_vg_alt) z(v) where z.v = c.vn)
     order by c.n limit 1;
  end if;
  -- Kasten (nachfuehren : eine Kette je Kasten) : eine neue Wurzel, deren Kasten schon eine
  --     ANDERE Wurzel trägt, die der Browser NICHT gelesen hatte (kasten_basis = die ids gleicher
  --     Vorlage in seiner Basis) → Konflikt. Ohne kasten_basis : keine Prüfung (alter Client).
  if v_konf is null and v_kasten then
    select c.id, 'kasten' into v_konf, v_regel
      from unnest(v_ids, v_texte, v_kb) with ordinality c(id, neu, kb, n)
     where not (c.id = any (v_j_ids)) and c.kb is not null
       and nullif(btrim(c.neu::jsonb ->> 'vorgaenger'), '') is null
       and exists (select 1 from unnest(v_a_ids, v_a_ka) x(id, ka)
                    where x.ka is not null
                      and not (x.id in (select jsonb_array_elements_text(c.kb)))
                      and x.ka = public.ext28_dokument_struktur(c.neu::jsonb) - 'id' - 'wurzel' - 'vorgaenger' - 'version')
     order by c.n limit 1;
  end if;
  -- A-N2 (unterschrieben) : ein MITARBEITER-Konto (dieselbe Frage wie app_state_ma_sitzung : Sitzung,
  --     nicht service_role, keine Rolle in role_permissions — role_permissions ist für authenticated
  --     lesbar, aktuelle_rollen() ausführbar ; kein neues Recht) ändert an einer Fiche, die
  --     unterschrieben/versendet ist (zustand unterschrieben, gesendet, zurück erhalten, archiviert ODER
  --     unterschriften nicht leer), zustand oder unterschriften → Konflikt statt der stillen Umschreibung
  --     durch die MA-Wache. ENTSCHIEDEN : erlaubt bleibt das reine HINZUFÜGEN einer Unterschrift (jede
  --     bestehende unverändert, mindestens eine dazu ; zustand gleich oder → unterschrieben) — die
  --     Kundenunterschrift auf dem Gerät des MA (20261031099500) ; ob sie dem MA zusteht, urteilt die
  --     MA-Wache wie heute.
  if v_konf is null then
    select c.id into v_n2
      from unnest(v_ids, v_texte, v_alts) with ordinality c(id, neu, alt, n)
     where c.alt is not null
       and (c.alt ->> 'zustand' in ('unterschrieben', 'gesendet', 'zurück erhalten', 'archiviert')
            or (jsonb_typeof(c.alt -> 'unterschriften') = 'array' and jsonb_array_length(c.alt -> 'unterschriften') > 0))
       and ((c.neu::jsonb -> 'zustand') is distinct from (c.alt -> 'zustand')
            or (c.neu::jsonb -> 'unterschriften') is distinct from (c.alt -> 'unterschriften'))
       and not (jsonb_typeof(c.neu::jsonb -> 'unterschriften') = 'array'
                and jsonb_array_length(c.neu::jsonb -> 'unterschriften')
                    > (case when jsonb_typeof(c.alt -> 'unterschriften') = 'array' then jsonb_array_length(c.alt -> 'unterschriften') else 0 end)
                and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(c.alt -> 'unterschriften') = 'array'
                                                                       then c.alt -> 'unterschriften' else '[]'::jsonb end) u(a)
                                 where not exists (select 1 from jsonb_array_elements(c.neu::jsonb -> 'unterschriften') w(b) where w.b = u.a))
                and ((c.neu::jsonb -> 'zustand') is not distinct from (c.alt -> 'zustand')
                     or c.neu::jsonb ->> 'zustand' = 'unterschrieben'))
     order by c.n limit 1;
    if v_n2 is not null
       and coalesce(current_setting('request.jwt.claims', true), '') <> ''
       and coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') <> 'service_role'
       and not exists (select 1 from public.role_permissions rp where rp.rolle::text = any (public.aktuelle_rollen())) then
      v_konf := v_n2; v_regel := 'unterschrieben';
    end if;
  end if;
  if v_konf is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf, 'regel', v_regel);
  end if;

  -- ④ schreiben : eine Fiche über die Tür von heute, mehrere in EINEM Update
  if array_length(v_ids, 1) = 1 then
    v_res := public.dokument_setzen(p_key, v_texte[1], v_cur);
    if not coalesce((v_res ->> 'ok')::boolean, false) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
    v_ver := (v_res ->> 'version')::bigint;
  elsif v_direkt then
    -- LOT B : mehrere Fiches über die direkte Tür, EINE Version
    v_res := public.dokumente_fiches_direkt(p_key, v_ids, v_texte, v_cur);
    if not coalesce((v_res ->> 'ok')::boolean, false) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
    v_ver := (v_res ->> 'version')::bigint;
  else
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
      from (select coalesce(c.neu, t.e::text) as t, t.o
              from json_array_elements(v_alt::json) with ordinality t(e, o)
              left join (select j.o, c2.neu from unnest(v_j_ids, v_j_os) j(id, o)
                           join unnest(v_ids, v_texte) c2(id, neu) on c2.id = j.id) c on c.o = t.o
            union all
            select c3.neu, v_len + c3.n
              from unnest(v_ids, v_texte) with ordinality c3(id, neu, n)
             where not (c3.id = any (v_j_ids))) x;
    update public.app_state s
       set value = v_neu, version = v_cur + 1, updated_at = now()
     where s.key = p_key and s.version = v_cur
    returning s.version into v_ver;
    if v_ver is null then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
  end if;

  -- ⑤ der GESPEICHERTE Text jeder Fiche (eine Lesung) : Buchung und Rückmeldung der umgeschriebenen
  -- LOT B : auf dem direkten Weg der Text, den die Tür gespeichert hat (die KV-Zeile trägt ihn nicht)
  if v_direkt and v_res ? 'gespeichert' then
    select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
           coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                      filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
      into v_zeilen, v_um
      from (select c.id, c.n, c.neu::jsonb as gesendet, (s.x ->> 'text')::jsonb as e, s.x ->> 'text' as txt
              from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
              left join jsonb_array_elements(v_res -> 'gespeichert') s(x) on s.x ->> 'id' = c.id) g;
  else
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2, json_array_elements(a2.value::json) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
                        order by t.e ->> 'id', t.o) s on s.id = c.id) g;
  end if;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨ : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'dokumente',
    'zeilen', public.kv_zeilen_buchen(p_key, 'dokumente', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.dokumente_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.dokumente_zeilen_setzen(text, jsonb) to authenticated, service_role;


-- kv_zeilen_form_trg : Körper aus 20261103120910_perf_kv_zeilen_form_inkrementell.sql
create or replace function public.kv_zeilen_form_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  public.kv_zeilen_domaenen;
  v_f    public.kv_zeilen_form;
  v_form jsonb;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_zeilen_form where schluessel = old.key;
    return null;
  end if;
  if new.key like 'demo:%' or not public.lies_zeile_irgendeins() then return null; end if;   -- AUS : nichts
  -- LOT B : die direkte Tür der Dokumente führt die Form selbst (dokumente_fiches_folgen)
  if new.key = 'state:dokumente' and public.dokumente_direkt_aktiv(new.key, new.version) then return null; end if;
  -- PERF 03.11.2026 : die Version zuerst (ändert sie sich, wird der Text nicht verglichen)
  if tg_op = 'UPDATE' and new.version is not distinct from old.version and new.value is not distinct from old.value then
    return null;
  end if;
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or not public.lies_zeile_an(v_dom.domaene) then return null; end if;
  begin
    if new.value is null then
      delete from public.kv_zeilen_form where schluessel = new.key;
    else
      -- PERF 03.11.2026 : die liegende Form ist die des alten Werts → nur nachführen, was sich änderte
      if tg_op = 'UPDATE' and old.value is not null then
        select * into v_f from public.kv_zeilen_form x where x.schluessel = new.key;
        if v_f.schluessel is not null and v_f.domaene = v_dom.domaene and v_f.kv_version is not distinct from old.version
           and jsonb_typeof(v_f.form) = 'object' and v_f.form ? 'l'
           and (v_f.form ->> 'l') = octet_length(old.value)::text then
          if octet_length(new.value) = octet_length(old.value) and new.value = old.value then
            v_form := v_f.form;
          else
            v_form := public.kv_zeilen_form_eine_fiche(v_dom, v_f.form, new.key, new.version, new.value);
          end if;
        end if;
      end if;
      if v_form is null then
        v_form := public.kv_zeilen_form_bauen(new.key, new.value, v_dom);
      end if;
      insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
      values (new.key, v_dom.domaene, new.version, v_form, now())
      on conflict (schluessel) do update
        set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
    end if;
  exception when others then
    -- nie eine Schreibung blockieren : ohne Form liest die Tür den KV (grund 'form')
    delete from public.kv_zeilen_form where schluessel = new.key;
  end;
  return null;
end;
$$;
revoke all on function public.kv_zeilen_form_trg() from public, anon, authenticated;


-- dokument_ma_setzen : Körper aus 20261101566000_r3638_dokumente_ma_lesen.sql
create or replace function public.dokument_ma_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_id    text;
  v_liste jsonb;
  v_w     text;
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokument_ma_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.dokumente_ma_eingeschraenkt() then
    raise exception 'dokument_ma_setzen : nur fuer die eingeschraenkte MA-Sitzung' using errcode = '42501';
  end if;
  begin v_id := (p_dok::jsonb) ->> 'id'; exception when others then v_id := null; end;
  if coalesce(v_id, '') = '' then
    raise exception 'dokument_ma_setzen : document sans id' using errcode = '22023';
  end if;
  -- LOT B : im Nachzug-Betrieb die Köpfe der Zeilen (der Text der KV-Zeile kann hinter ihnen liegen)
  if public.dokumente_nachzug_an() and exists (select 1 from public.dokumente_kopf_stand s where s.key = p_key and s.je_fiche and s.gueltig) then
    select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) into v_liste from public.dokumente_kopf_zeile k where k.key = p_key;
  else
    select a.value::jsonb into v_liste from public.app_state a where a.key = p_key and a.value is not null;
  end if;
  select coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id') into v_w
    from jsonb_array_elements(case when jsonb_typeof(v_liste) = 'array' then v_liste else '[]'::jsonb end) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = v_id limit 1;
  if v_w is null or not (v_w = any (public.dokumente_ma_wurzeln(v_liste, false))) then
    return jsonb_build_object('ok', false, 'grund', 'nicht_zugewiesen');
  end if;
  return public.dokument_setzen(p_key, p_dok, p_version);
end;
$$;
revoke all on function public.dokument_ma_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_ma_setzen(text, text, bigint) to authenticated, service_role;


-- dokumente_entfernen : Körper aus 20261031022000_ext28_d2_cas_je_fiche.sql
create or replace function public.dokumente_entfernen(p_key text, p_ids text[], p_version bigint, p_grund text default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_ids  text[];
  v_alt  text;
  v_neu  text;
  v_weg  text[];
  v_ver  bigint;
  v_basis bigint := p_version;   -- EXT-28 D2
  v_fiche boolean := false;      -- EXT-28 D2
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokumente_entfernen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  v_ids := array(select distinct x from unnest(coalesce(p_ids, '{}')) x where coalesce(x, '') <> '');
  if coalesce(array_length(v_ids, 1), 0) = 0 then
    raise exception 'dokumente_entfernen : aucun id nommé' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokumente_entfernen : version attendue manquante' using errcode = '22023';
  end if;
  -- LOT B : liegt der Text hinter den Zeilen, wird er zuerst nachgezogen (der Papierkorb bekommt die letzte Fassung)
  p_version := public.dokumente_vor_ganzer_geste(p_key, p_version);
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then
    -- EXT-28 D2 : derrière read_from["dokumente:cas"] = fiche, des fiches (et leurs chaînes)
    -- inchangées depuis p_version se retirent de la version courante.
    v_basis := public.ext28_dokument_cas_basis(p_key, v_ids, null, p_version);
    if v_basis is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    select a.value into v_alt from public.app_state a where a.key = p_key and a.version = v_basis;
    if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    v_fiche := true;
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_entfernen : la clé ne porte pas une liste' using errcode = '22023';
  end if;
  select '[' || coalesce(string_agg(e::text, ',' order by o) filter (where not coalesce(json_typeof(e) = 'object' and (e ->> 'id') = any (v_ids), false)), '') || ']',
         coalesce(array_agg(distinct e ->> 'id') filter (where coalesce(json_typeof(e) = 'object' and (e ->> 'id') = any (v_ids), false)), '{}')
    into v_neu, v_weg
    from json_array_elements(v_alt::json) with ordinality t(e, o);
  if coalesce(array_length(v_weg, 1), 0) = 0 then
    return jsonb_build_object('ok', true, 'version', v_basis, 'entfernt', '[]'::jsonb);
  end if;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
  perform set_config('josan.dokumente_entfernen', to_json(v_weg)::text, true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', p_grund, true); end if;   -- sinon : celui que l'appelant a posé
  update public.app_state a
     set value = v_neu, version = v_basis + 1, updated_at = now()
   where a.key = p_key and a.version = v_basis
  returning a.version into v_ver;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
  perform set_config('josan.dokumente_entfernen', '', true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', '', true); end if;
  -- la ligne a bougé entre la lecture et l'update : rien n'est écrit (ni liste, ni miroir, ni
  -- Papierkorb — trg_93 est APRÈS l'update), la même réponse que la lecture périmée plus haut.
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  if v_fiche then return jsonb_build_object('ok', true, 'version', v_ver, 'entfernt', to_jsonb(v_weg), 'cas', 'fiche'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'entfernt', to_jsonb(v_weg));
end;
$$;
revoke all on function public.dokumente_entfernen(text, text[], bigint, text) from public, anon;
grant execute on function public.dokumente_entfernen(text, text[], bigint, text) to authenticated, service_role;


-- dokument_version_archivieren : Körper aus 20261101568000_r3638_ln_rueckgabe_datei.sql
-- ZUG5-KOLLISION (04.11.2026) : comme 20261101568000 — seulement dans une base qui porte dokumente_versionen
-- (20261031124000) ; sinon la porte naîtrait sans sa table (banc w4/k3-dokumente-vorversionen ①).
do $do$
begin
  if to_regclass('public.dokumente_versionen') is null then
    raise notice 'LOT B : dokumente_versionen fehlt in dieser Welt, dokument_version_archivieren unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.dokument_version_archivieren(p_key text, p_id text, p_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $body$
declare
  v_id   text := nullif(btrim(coalesce(p_id, '')), '');
  v_alt  text;
  v_neu  text;
  v_ver  bigint;
  p      record;
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_version_archivieren : clé non admise (%)', p_key using errcode = '22023';
  end if;
  -- r3638 : DIE WACHE. Was die Policy dokumente_versionen_schreiben verlangt,
  -- und dass der Aufrufer den Schlüssel selbst schreiben darf.
  if not coalesce(public.authorize('dateien.write'), false)
     or not coalesce(public.app_state_schreibbar(p_key), false) then
    raise exception 'Keine Berechtigung — dokument_version_archivieren verlangt dateien.write und das Schreibrecht auf %', p_key
      using errcode = '42501';
  end if;
  if v_id is null then
    raise exception 'dokument_version_archivieren : fiche sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_version_archivieren : version attendue manquante' using errcode = '22023';
  end if;
  -- LOT B : liegt der Text hinter den Zeilen, wird er zuerst nachgezogen
  p_version := public.dokumente_vor_ganzer_geste(p_key, p_version);

  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');

  select * into p from public.dokumente_vorversionen_plan(p_key) q where q.id = v_id;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'fiche_fehlt', 'id', v_id);
  end if;
  if p.haltegrund is not null then
    return jsonb_build_object('ok', false, 'grund', 'gehalten',
      'id', v_id, 'haltegrund', p.haltegrund);
  end if;
  if exists (select 1 from public.dokumente_vorversionen_plan(p_key) z where z.haltegrund = 'unlesbar') then
    return jsonb_build_object('ok', false, 'grund', 'unlesbare_fiche', 'id', v_id);
  end if;

  insert into public.dokumente_versionen as t
    (key, id, wurzel, vorgaenger, version, vorlage, akte, zustand,
     erstellt_am, geaendert_am, daten_text, kv_version, lauf)
  values (p_key, p.id, p.wurzel, (p.daten_text::json) ->> 'vorgaenger', p.version,
          (p.daten_text::json) ->> 'vorlage', (p.daten_text::json) ->> 'akte', p.zustand,
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'erstelltAm'),
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'geaendertAm'),
          p.daten_text, p_version, 'automatisch')
  on conflict (key, id) do update
     set daten_text = excluded.daten_text, wurzel = excluded.wurzel,
         vorgaenger = excluded.vorgaenger, version = excluded.version,
         vorlage = excluded.vorlage, akte = excluded.akte, zustand = excluded.zustand,
         erstellt_am = excluded.erstellt_am, geaendert_am = excluded.geaendert_am,
         kv_version = excluded.kv_version, lauf = excluded.lauf, ausgelagert_am = now();

  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select e::text as t, o
            from json_array_elements(v_alt::json) with ordinality s(e, o)
           where json_typeof(e) <> 'object' or coalesce(e ->> 'id', '') <> v_id) x;

  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
  perform set_config('josan.papierkorb_grund', public.dokumente_archiv_grund(), true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
  perform set_config('josan.papierkorb_grund', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'wurzel', p.wurzel,
    'version', v_ver, 'archiviert', 1);
end;
$body$
$fn$;
end
$do$;

-- die Probe trägt die Wachen von heute
select public.dokumente_probe_wachen_angleichen();
reset check_function_bodies;
