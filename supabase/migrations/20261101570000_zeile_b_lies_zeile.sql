-- =============================================================================
-- K1-BAU-ZEILE-B (01.11.2026) — LESEN AUS DEN ZEILEN (kv_zeilen), Schritt 1 :
-- chat, kraftstoff (fuelreq, fuelwk, tankbelegzuordnung), ln. Generisch für
-- jede Domäne des KERNS (kv_zeilen_domaenen).
-- =============================================================================
-- Inhaber 01.11. ~01:55 Paris (Auftrag K1-BAU-ZEILE-B, wörtlich) :
--   « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block »
--
-- BEFUND (Deploy, Prod nur lesend) : read_from[chat|kraftstoff|ln] = "tables"
-- (backendFuer, src/data/backendFlag.js) liest die ALTEN relationalen Tabellen
-- (nachrichten, konversationen, kraftstoff_anfragen, tankbelege,
-- kraftstoff_transaktionen, leistungsnachweise) — in Prod LEER, kein Spiegel
-- schreibt sie. Der echte Umzug läuft über kv_zeilen (schreib_zeile.<d> = ein) ;
-- gelesen wird aber noch der KV-Blob. Diese Migration gibt den Lese-Weg AUS DEN
-- ZEILEN, ohne die alte Weiche zu benutzen.
--
-- MANIFEST
--   ① lies_zeile_an(p_domaene) — der Schalter je KERN-Domäne :
--      app_config.read_from["lies_zeile.<d>"] = "ein" UND schreib_zeile.<d> = "ein"
--      (ohne Schreiben je Zeile folgen die Zeilen dem KV nicht : dann AUS).
--      Absent oder anders = AUS (der heutige Weg, nichts ändert sich).
--   ② kv_zeilen_form — je Schlüssel, was die Zeilen NICHT sagen : Ordnung der
--      Listen, Teile ausserhalb der Spezifikation (fuelreq : die zehn
--      Write-Skew-Teile, 20261031190300), Form wie kv_lese_form (kvl_form, W4).
--      Gehalten von trg_96_kv_zeilen_form, NUR wenn irgendein lies_zeile.* EIN
--      ist und für die Domäne lies_zeile_an gilt ; sonst tut der Auslöser nichts.
--      Kein GRANT, keine Policy (wie kv_zeilen).
--   ③ kv_zeilen_lesen(p_keys text[]) — die Lese-Tür des Clients. SECURITY
--      DEFINER, je Schlüssel DIESELBE Entscheidung wie die RLS des KV
--      (app_state_lesbar) : verweigert = keine Zeilen-Lesung (der Client nimmt
--      den heutigen Weg, die Part des Mitarbeiters). Antwort je Schlüssel :
--      quelle = 'zeilen' (Wert aus kv_zeilen + Form, Version und Uhr des KV für
--      den CAS und die Kopf-Prüfung) oder quelle = 'blob' mit grund (aus,
--      nicht_angemeldet, verweigert, fehlt, form, abweichung, demo) : der Client
--      liest dann wie heute. 'abweichung' : der Abdruck der Zeilen (Teil,
--      Kennung, Inhalt) ist nicht der der Form (kv_zeilen_abdruck) — eine
--      fehlende oder abweichende Zeile liest nie einen still unvollständigen
--      Wert. STABLE : Zeilen, Form und Version aus EINEM Schnappschuss.
--   ④ kv_zeilen_form_rueckfuellen(p_domaene) / kv_zeilen_lese_paritaet(p_domaene)
--      — Rückfüllen der Form und Lese-Parität (Zeilen+Form = KV, nur Zähler).
--      Nur Eigentümer (Deploy).
--   Rechte : keine bestehende Policy, kein bestehendes GRANT geändert ; die
--     Lese-Tür liest nie mehr als app_state_lesbar erlaubt. RLS nicht breiter.
--   Daten : nichts wird gelöscht ; bei AUS schreibt nichts hiervon.
--   Neue Migration ; keine eingespielte Migration wird geändert.
--
-- ROLLBACK :
--   update public.app_config set value = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
--     from jsonb_each(value) e(k, v) where k not like 'lies_zeile.%') where key = 'read_from';
--   drop trigger if exists trg_96_kv_zeilen_form on public.app_state;
--   drop trigger if exists trg_96_kv_zeilen_form_weg on public.app_state;
--   drop function if exists public.kv_zeilen_lese_paritaet(text);
--   drop function if exists public.kv_zeilen_form_rueckfuellen(text);
--   drop function if exists public.kv_zeilen_lesen(text[]);
--   drop function if exists public.kv_zeilen_form_trg();
--   drop function if exists public.kv_zeilen_form_bauen(text, text, public.kv_zeilen_domaenen);
--   drop function if exists public.kv_zeilen_abdruck(jsonb);
--   drop function if exists public.lies_zeile_irgendeins();
--   drop function if exists public.lies_zeile_an(text);
--   delete from public.tabellen_klassen where tabelle = 'kv_zeilen_form';
--   drop table if exists public.kv_zeilen_form;
-- =============================================================================

-- ① --------------------------------------------------------------------------
create or replace function public.lies_zeile_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> ('lies_zeile.' || p_domaene) = 'ein'
                     from public.app_config c where c.key = 'read_from'), false)
     and public.schreib_zeile_an(p_domaene);
$$;
comment on function public.lies_zeile_an(text) is
  'K1-BAU-ZEILE-B (01.11.2026) : Lese-Schalter je Domaene, read_from["lies_zeile.<d>"] = "ein" und schreib_zeile.<d> = "ein". Absent = AUS.';
revoke all on function public.lies_zeile_an(text) from public, anon;
grant execute on function public.lies_zeile_an(text) to authenticated, service_role;

-- Irgendein lies_zeile.* EIN ? (der Auslöser fragt das zuerst : bei AUS kostet er eine Lesung von app_config)
create or replace function public.lies_zeile_irgendeins()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.app_config c, jsonb_each_text(c.value) e(k, v)
                  where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'
                    and e.k like 'lies_zeile.%' and e.v = 'ein');
$$;
revoke all on function public.lies_zeile_irgendeins() from public, anon, authenticated;

-- ② --------------------------------------------------------------------------
create table if not exists public.kv_zeilen_form (
  schluessel  text primary key,
  domaene     text not null,
  kv_version  bigint,
  form        jsonb not null,
  updated_at  timestamptz not null default now()
);
comment on table public.kv_zeilen_form is
  'K1-BAU-ZEILE-B (01.11.2026) : je Schluessel einer KERN-Domaene, was die Zeilen (kv_zeilen) nicht sagen (Ordnung, Teile ausserhalb der Spezifikation), Form wie kv_lese_form.';
alter table public.kv_zeilen_form enable row level security;
revoke all on table public.kv_zeilen_form from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kv_zeilen_form', 'system',
  'K1-BAU-ZEILE-B (01.11.2026) : abgeleitete Form je Schluessel einer KERN-Domaene (Ordnung der Listen, Teile ausserhalb der Spezifikation) fuer das Lesen aus kv_zeilen ; per Ausloeser aus dem KV, neu gebaut durch kv_zeilen_form_rueckfuellen.',
  null)
on conflict (tabelle) do nothing;

-- Der Fingerabdruck einer Menge von Zeilen [{t, i, d}] : Teil, Kennung und Inhalt (jsonb kanonisch),
-- sortiert. Die Lese-Tür vergleicht den Abdruck der Zeilen mit dem der Form : fehlt eine Zeile,
-- ist eine zu viel oder weicht ein Inhalt ab, liest sie den Blob (grund 'abweichung') — nie ein
-- still unvollständiger Wert (leere Bildschirme, Falle 24.07).
create or replace function public.kv_zeilen_abdruck(p_z jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select md5(coalesce(string_agg(coalesce(x ->> 't', '') || chr(31) || coalesce(x ->> 'i', '') || chr(31) || (x -> 'd')::text,
                                 chr(30) order by coalesce(x ->> 't', '') collate "C", coalesce(x ->> 'i', '') collate "C"), ''))
    from jsonb_array_elements(coalesce(p_z, '[]'::jsonb)) x
   where x -> 'd' is not null and jsonb_typeof(x -> 'd') <> 'null';
$$;
revoke all on function public.kv_zeilen_abdruck(jsonb) from public, anon, authenticated;

-- Die Form eines KV-Werts nach der Spezifikation der KERN-Domäne (Entitäten wie kv_zeilen_eintraege),
-- mit dem Abdruck der Entitäten (h) und ihrer Zahl (n).
create or replace function public.kv_zeilen_form_bauen(p_key text, p_value text, p_dom public.kv_zeilen_domaenen)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kvl_form(p_dom.spec, p_value::jsonb, e.z)
         || jsonb_build_object('h', public.kv_zeilen_abdruck(e.z),
                               'n', (select count(*) from jsonb_array_elements(e.z) x where jsonb_typeof(x -> 'd') <> 'null'))
    from (select coalesce((select jsonb_agg(jsonb_build_object('t', t.teil, 'i', t.eintrag_id, 'd', t.daten))
                             from public.kv_zeilen_eintraege(p_value, p_dom.spec) t), '[]'::jsonb) as z) e;
$$;
revoke all on function public.kv_zeilen_form_bauen(text, text, public.kv_zeilen_domaenen) from public, anon, authenticated;

create or replace function public.kv_zeilen_form_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_zeilen_form where schluessel = old.key;
    return null;
  end if;
  if new.key like 'demo:%' or not public.lies_zeile_irgendeins() then return null; end if;   -- AUS : nichts
  if tg_op = 'UPDATE' and new.value is not distinct from old.value and new.version is not distinct from old.version then
    return null;
  end if;
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or not public.lies_zeile_an(v_dom.domaene) then return null; end if;
  begin
    if new.value is null then
      delete from public.kv_zeilen_form where schluessel = new.key;
    else
      insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
      values (new.key, v_dom.domaene, new.version, public.kv_zeilen_form_bauen(new.key, new.value, v_dom), now())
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
drop trigger if exists trg_96_kv_zeilen_form on public.app_state;
create trigger trg_96_kv_zeilen_form after insert or update on public.app_state
  for each row execute function public.kv_zeilen_form_trg();
drop trigger if exists trg_96_kv_zeilen_form_weg on public.app_state;
create trigger trg_96_kv_zeilen_form_weg after delete on public.app_state
  for each row execute function public.kv_zeilen_form_trg();

-- ③ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_lesen(p_keys text[])
returns table (key text, value text, version bigint, am timestamptz, da boolean, quelle text, grund text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k      text;
  v_dom  public.kv_zeilen_domaenen;
  v_ver  bigint;
  v_am   timestamptz;
  v_leer boolean;
  f      public.kv_zeilen_form;
  v_z    jsonb;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_zeilen_lesen : zu viele Schluessel (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    key := k; value := null; version := null; am := null; da := false; quelle := 'blob'; grund := null;
    if k like 'demo:%' then grund := 'demo'; return next; continue; end if;
    v_dom := public.kv_zeilen_domaene(k);
    if v_dom.domaene is null then grund := 'nicht_angemeldet'; return next; continue; end if;
    if not public.lies_zeile_an(v_dom.domaene) then grund := 'aus'; return next; continue; end if;
    -- DIESELBE Entscheidung wie die RLS des KV : verweigert → der heutige Weg (Part)
    if not public.app_state_lesbar(k) then grund := 'verweigert'; return next; continue; end if;
    select s.version, s.updated_at, s.value is null into v_ver, v_am, v_leer from public.app_state s where s.key = k;
    if not found or v_leer then grund := 'fehlt'; return next; continue; end if;
    select * into f from public.kv_zeilen_form x where x.schluessel = k;
    if f.schluessel is null or f.kv_version is distinct from v_ver then grund := 'form'; return next; continue; end if;
    select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
      from public.kv_zeilen z where z.schluessel = k and z.daten is not null;
    if public.kv_zeilen_abdruck(v_z) is distinct from (f.form ->> 'h') then grund := 'abweichung'; return next; continue; end if;
    value := public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text;
    version := v_ver; am := v_am; da := true; quelle := 'zeilen'; grund := null;
    return next;
  end loop;
end;
$$;
comment on function public.kv_zeilen_lesen(text[]) is
  'K1-BAU-ZEILE-B (01.11.2026) : Lese-Tuer aus kv_zeilen + kv_zeilen_form, je Schluessel unter app_state_lesbar ; quelle zeilen oder blob (grund).';
revoke all on function public.kv_zeilen_lesen(text[]) from public, anon;
grant execute on function public.kv_zeilen_lesen(text[]) to authenticated, service_role;

-- ④ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_form_rueckfuellen(p_domaene text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  z     record;
  v_n   int := 0; v_f int := 0;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then
    raise exception 'kv_zeilen_form_rueckfuellen : Domaene unbekannt %', p_domaene using errcode = '22023';
  end if;
  for z in select a.key, a.value, a.version from public.app_state a
            where a.value is not null and a.key not like 'demo:%' and a.key ~ v_dom.muster loop
    begin
      insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
      values (z.key, p_domaene, z.version, public.kv_zeilen_form_bauen(z.key, z.value, v_dom), now())
      on conflict (schluessel) do update
        set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
      v_n := v_n + 1;
    exception when others then
      v_f := v_f + 1;
    end;
  end loop;
  return jsonb_build_object('domaene', p_domaene, 'form', v_n, 'unlesbar', v_f);
end;
$$;
revoke all on function public.kv_zeilen_form_rueckfuellen(text) from public, anon, authenticated, service_role;

create or replace function public.kv_zeilen_lese_paritaet(p_domaene text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  z     record;
  f     public.kv_zeilen_form;
  v_zz  jsonb;
  v_n   int := 0; v_gl int := 0; v_abw int := 0; v_form int := 0; v_unl int := 0; v_r int := 0; v_w int := 0;
  v_bk  bigint := 0; v_bz bigint := 0;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then
    raise exception 'kv_zeilen_lese_paritaet : Domaene unbekannt %', p_domaene using errcode = '22023';
  end if;
  for z in select a.key, a.value, a.version from public.app_state a
            where a.value is not null and a.key not like 'demo:%' and a.key ~ v_dom.muster loop
    v_n := v_n + 1;
    begin
      select * into f from public.kv_zeilen_form x where x.schluessel = z.key;
      if f.schluessel is null or f.kv_version is distinct from z.version then v_form := v_form + 1; continue; end if;
      select coalesce(jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)), '[]'::jsonb) into v_zz
        from public.kv_zeilen k where k.schluessel = z.key and k.daten is not null;
      if public.kv_zeilen_abdruck(v_zz) is distinct from (f.form ->> 'h') then v_abw := v_abw + 1; continue; end if;
      if f.form ? 'r' then v_r := v_r + 1; end if;
      if f.form ? 'w' then v_w := v_w + 1; end if;
      v_bk := v_bk + octet_length(z.value);
      v_bz := v_bz + octet_length(public.kvl_zusammensetzen(v_dom.spec, v_zz, true, f.form)::text);
      if public.kvl_zusammensetzen(v_dom.spec, v_zz, true, f.form) = z.value::jsonb then v_gl := v_gl + 1; else v_abw := v_abw + 1; end if;
    exception when others then
      v_unl := v_unl + 1;
    end;
  end loop;
  return jsonb_build_object('domaene', p_domaene, 'schluessel', v_n, 'gleich', v_gl, 'abweichend', v_abw,
    'form_fehlt', v_form, 'unlesbar', v_unl, 'mit_rest', v_r, 'ganz', v_w, 'bytes_kv', v_bk, 'bytes_zeilen', v_bz,
    'lies_zeile_an', public.lies_zeile_an(p_domaene), 'schreib_zeile_an', public.schreib_zeile_an(p_domaene));
end;
$$;
revoke all on function public.kv_zeilen_lese_paritaet(text) from public, anon, authenticated, service_role;
