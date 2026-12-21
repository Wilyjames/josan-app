-- =============================================================================
-- ROLLBACK (écrit d'abord ; rejoué tel quel par le banc
--  src/__tests__/q6-je-konto-1112/rechte-je-konto-pglite.test.js, ⑧) :
--   sofort (ein Satz) :
--     update public.app_config set value = value - 'rechte.je_konto' where key = 'read_from';
--   ganz (die Pfropfen weg, prosrc wieder Byte für Byte wie vorher — md5 gleich) :
-- ROLLBACK-ANFANG
-- do $zurueck$
-- declare
--   v_def text;
-- begin
--   v_def := pg_get_functiondef('public.authorize(text)'::regprocedure);
--   if strpos(v_def, '/* 420700 je_konto */') > 0 then
--     execute replace(v_def, E'       and rp.rolle = any (v_r))\n    or /* 420700 je_konto */ (p_permission = ''baustellen.adresse_bearbeiten'' and public.rechte_je_konto_gilt_fuer(auth.uid(), p_permission));',
--                            E'       and rp.rolle = any (v_r));');
--   end if;
--   v_def := pg_get_functiondef('public.hat_recht_fuer(uuid, text)'::regprocedure);
--   if strpos(v_def, '/* 420700 je_konto */') > 0 then
--     execute replace(v_def, E'       and rp.rolle::text = any (coalesce(public.rollen_von(p_uid), ''{}'')))\n    or /* 420700 je_konto */ (p_recht = ''baustellen.adresse_bearbeiten'' and public.rechte_je_konto_gilt_fuer(p_uid, p_recht));',
--                            E'       and rp.rolle::text = any (coalesce(public.rollen_von(p_uid), ''{}'')));');
--   end if;
-- end
-- $zurueck$;
-- ROLLBACK-ENDE
--   Die Tabelle, ihre Zeilen und die neuen Funktionen bleiben (kein DROP, kein
--   DELETE) : ohne Pfropfen und ohne Schalter wirken sie nicht.
-- =============================================================================
-- M2 · 12.11.2026 — Q6 (Inhaber : « Kraftstoff schreibt die Adresse einer
-- Baustelle nicht, außer die Leitung gibt es EINER Person »).
-- RECHT FÜR EIN KONTO — hinter read_from["rechte.je_konto"] (nur « ein » schaltet ein).
-- Plan : m2/smart-entscheide-1112 docs/PLAN-m2-q6-recht-je-konto-1112.md.
-- =============================================================================
-- KEIN NEUES RECHT : es bleibt baustellen.adresse_bearbeiten (20261031146100).
--
-- ① Tabelle public.rechte_je_konto (konto, recht, gegeben_von, gegeben_am, bis, grund),
--    Schlüssel (konto, recht). GESCHLOSSENE Liste der gebbaren Rechte :
--    baustellen.adresse_bearbeiten — Check + rechte_je_konto_gebbar().
--    RLS : lesen das Konto selbst und rechte.write ; KEIN direktes Schreiben
--    (kein INSERT/UPDATE/DELETE-Grant, keine Schreib-Policy).
-- ② rechte_je_konto_an() : true nur bei read_from-Wert « ein ».
--    rechte_je_konto_gilt_fuer(uid, recht) : Recht in der Liste, aktive Zeile
--    (bis null oder künftig), Konto aktiv (profiles.aktiv nicht false, wie
--    rollen_von), Schalter EIN — der Schalter wird ZUERST gelesen.
-- ③ RPC rechte_je_konto_geben(konto, recht, bis, grund) / rechte_je_konto_beenden(konto, recht) :
--    dieselbe Wache wie rechte_setzen (hat_recht('rechte.write'), sonst 42501) ;
--    Recht außerhalb der Liste → 22023 ; sich selbst geben → 42501 ; geben unter
--    AUS → 55000 ; « beenden » setzt bis = now() — NIE ein DELETE, die Zeile bleibt
--    als Spur. Journal : log_event('rechte.geaendert', 'rechte_je_konto', …) ; die
--    Person benachrichtigt der Bildschirm (recht_geaendert an konto:<id>).
-- ④ authorize(p) und hat_recht_fuer(uid, p) : GEPFROPFT auf den GELTENDEN Körper
--    (pg_get_functiondef ; heute die Fassung der Produktion, md5(prosrc)
--    5a9fd7aa9400bff06463e25a6b610805 bzw. cb12652b56e5ba20d423c79817ab0a90),
--    NICHT neu geschrieben. Je genau ein Motiv (mehrfach : Abbruch ; fehlt es — nicht die
--    Fassung der Produktion — : notice, nichts gepfropft, die Marke fehlt) : hinter die
--    Rollen-Prüfung kommt « or /* 420700 je_konto */ (p = 'baustellen.adresse_bearbeiten'
--    and rechte_je_konto_gilt_fuer(…)) » — die geschlossene Liste steht als Konstante im Pfropfen :
--    für jedes andere Recht kostet er einen Textvergleich, keinen Funktionsaufruf (Bank ⑩ ; gemessen PGlite,
--    Kraftstoff, Median 5 × 4000 : andere Rechte ~80 µs vorher und nachher ; nur
--    baustellen.adresse_bearbeiten, dem Profil fehlend, ~80 → ~150 µs — der Aufruf selbst ;
--    in gilt_fuer liest der Schalter zuerst). Wer die Liste erweitert, ändert Check, rechte_je_konto_gebbar() UND diesen Pfropfen.
--    Die Rollen-Prüfung bleibt Wort für Wort und kommt ZUERST ; der Zusatz wird
--    nur gefragt, wenn sie nein sagt, und sagt unter AUS immer nein (gemessen :
--    16 Profile × ganzer Katalog gleich, Bank A1).
--    Schon gepfropft (Marke) : übersprungen. hat_recht ruft authorize : es folgt.
--    Die Feldgruppe baustellen_adresse urteilt über authorize() — 428800 bleibt
--    unberührt.
--
-- RECHTE : jede neue Funktion REVOKE EXECUTE FROM public, anon ; GRANT nur an
--  authenticated, wo nötig (geben, beenden, an, gebbar). gilt_fuer : niemand
--  (authorize / hat_recht_fuer rufen sie als Eigentümer). authorize und
--  hat_recht_fuer behalten Attribute und Grants (create or replace aus
--  pg_get_functiondef).
-- NICHT GEÄNDERT : role_permissions, rechte_katalog, keine Policy einer anderen
--  Tabelle, KEIN Trigger (auch keiner auf app_state), kein DROP, kein DELETE.
-- SCHALTER : NICHT einschalten, bevor diese Migration (Staging, dann Prod) liegt.
--  Fiche : docs/schalter/rechte-je-konto.md
-- REJOUABLE : if not exists / create or replace / on conflict do nothing ; Pfropfen
--  übersprungen, wenn die Marke da ist.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.rechte_je_konto (
  konto        uuid        not null references public.profiles (id) on delete cascade,
  recht        text        not null,
  gegeben_von  uuid,
  gegeben_am   timestamptz not null default now(),
  bis          timestamptz,
  grund        text,
  primary key (konto, recht),
  constraint rechte_je_konto_liste check (recht in ('baustellen.adresse_bearbeiten')),
  constraint rechte_je_konto_grund_kurz check (grund is null or char_length(grund) <= 200)
);
comment on table public.rechte_je_konto is
  'Q6 (20261112420700) : ein Recht für EIN Konto (geschlossene Liste), nur unter read_from["rechte.je_konto"] = "ein" wirksam. Schreiben nur über rechte_je_konto_geben / _beenden ; nie gelöscht (bis = Ende).';
alter table public.rechte_je_konto enable row level security;
revoke all on public.rechte_je_konto from public, anon, authenticated;
grant select on public.rechte_je_konto to authenticated;
drop policy if exists rechte_je_konto_lesen on public.rechte_je_konto;
create policy rechte_je_konto_lesen on public.rechte_je_konto
  for select to authenticated
  using (konto = (select auth.uid()) or (select public.hat_recht('rechte.write')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('rechte_je_konto', 'referenz',
        'Q6 : Rechte je Konto (geschlossene Liste), von der Leitung gesetzt. Referenz der Rechte : wird behalten, nie gelöscht.')
on conflict (tabelle) do nothing;

-- ② ---------------------------------------------------------------------------
create or replace function public.rechte_je_konto_gebbar()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array['baustellen.adresse_bearbeiten']::text[]
$$;
revoke execute on function public.rechte_je_konto_gebbar() from public, anon;
grant execute on function public.rechte_je_konto_gebbar() to authenticated;

create or replace function public.rechte_je_konto_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'rechte.je_konto' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke execute on function public.rechte_je_konto_an() from public, anon;
grant execute on function public.rechte_je_konto_an() to authenticated;

create or replace function public.rechte_je_konto_gilt_fuer(p_uid uuid, p_recht text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- der Schalter ZUERST (unter AUS : eine Zeile app_config, sonst nichts), dann die Konstante,
  -- der Schlüssel der Tabelle, das Konto
  select public.rechte_je_konto_an()
     and p_recht = any (public.rechte_je_konto_gebbar())
     and p_uid is not null
     and exists (select 1 from public.rechte_je_konto z
                  where z.konto = p_uid and z.recht = p_recht
                    and (z.bis is null or z.bis > now()))
     and exists (select 1 from public.profiles p where p.id = p_uid and coalesce(p.aktiv, true))
$$;
revoke execute on function public.rechte_je_konto_gilt_fuer(uuid, text) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.rechte_je_konto_geben(p_konto uuid, p_recht text, p_bis timestamptz default null, p_grund text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_grund text := nullif(btrim(coalesce(p_grund, '')), '');
begin
  if not public.hat_recht('rechte.write') then
    raise exception 'Rechte ändern darf nur, wer das Recht „Rechte ändern“ hat.' using errcode = '42501';
  end if;
  if p_recht is null or not (p_recht = any (public.rechte_je_konto_gebbar())) then
    raise exception 'Dieses Recht lässt sich nicht einer einzelnen Person geben: %', coalesce(p_recht, '—') using errcode = '22023';
  end if;
  if not public.rechte_je_konto_an() then
    raise exception 'Rechte je Person sind ausgeschaltet (rechte.je_konto).' using errcode = '55000';
  end if;
  if p_konto is null or not exists (select 1 from public.profiles p where p.id = p_konto) then
    raise exception 'Unbekanntes Konto.' using errcode = '22023';
  end if;
  if p_konto = auth.uid() then
    raise exception 'Ein Recht für sich selbst geben geht nicht.' using errcode = '42501';
  end if;
  if p_bis is not null and p_bis <= now() then
    raise exception 'Das Ende liegt in der Vergangenheit.' using errcode = '22023';
  end if;
  if v_grund is not null and char_length(v_grund) > 200 then
    raise exception 'Grund zu lang (höchstens 200 Zeichen).' using errcode = '22023';
  end if;
  insert into public.rechte_je_konto (konto, recht, gegeben_von, gegeben_am, bis, grund)
  values (p_konto, p_recht, auth.uid(), now(), p_bis, v_grund)
  on conflict (konto, recht) do update
    set gegeben_von = excluded.gegeben_von, gegeben_am = excluded.gegeben_am,
        bis = excluded.bis, grund = excluded.grund;
  perform public.log_event('rechte.geaendert', 'rechte_je_konto', null,
    jsonb_build_object('konto', p_konto, 'recht', p_recht, 'an', true, 'bis', p_bis, 'grund', v_grund,
                       'von', auth.uid(), 'von_rollen', public.aktuelle_rollen()));
  return jsonb_build_object('konto', p_konto, 'recht', p_recht, 'an', true, 'bis', p_bis);
end;
$$;
revoke execute on function public.rechte_je_konto_geben(uuid, text, timestamptz, text) from public, anon;
grant execute on function public.rechte_je_konto_geben(uuid, text, timestamptz, text) to authenticated;

create or replace function public.rechte_je_konto_beenden(p_konto uuid, p_recht text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  if not public.hat_recht('rechte.write') then
    raise exception 'Rechte ändern darf nur, wer das Recht „Rechte ändern“ hat.' using errcode = '42501';
  end if;
  if p_recht is null or not (p_recht = any (public.rechte_je_konto_gebbar())) then
    raise exception 'Dieses Recht lässt sich nicht einer einzelnen Person geben: %', coalesce(p_recht, '—') using errcode = '22023';
  end if;
  -- nie DELETE : das Ende wird gesetzt, die Zeile bleibt als Spur
  update public.rechte_je_konto set bis = now()
   where konto = p_konto and recht = p_recht and (bis is null or bis > now());
  get diagnostics v_n = row_count;
  if v_n > 0 then
    perform public.log_event('rechte.geaendert', 'rechte_je_konto', null,
      jsonb_build_object('konto', p_konto, 'recht', p_recht, 'an', false,
                         'von', auth.uid(), 'von_rollen', public.aktuelle_rollen()));
  end if;
  return jsonb_build_object('konto', p_konto, 'recht', p_recht, 'an', false, 'beendet', v_n);
end;
$$;
revoke execute on function public.rechte_je_konto_beenden(uuid, text) from public, anon;
grant execute on function public.rechte_je_konto_beenden(uuid, text) to authenticated;

-- ④ ---------------------------------------------------------------------------
do $greffe$
declare
  v_marke constant text := '/* 420700 je_konto */';
  v_ziele constant text[] := array['public.authorize(text)', 'public.hat_recht_fuer(uuid, text)'];
  v_motive constant text[] := array[
    E'       and rp.rolle = any (v_r));',
    E'       and rp.rolle::text = any (coalesce(public.rollen_von(p_uid), ''{}'')));'];
  v_neue constant text[] := array[
    E'       and rp.rolle = any (v_r))\n    or /* 420700 je_konto */ (p_permission = ''baustellen.adresse_bearbeiten'' and public.rechte_je_konto_gilt_fuer(auth.uid(), p_permission));',
    E'       and rp.rolle::text = any (coalesce(public.rollen_von(p_uid), ''{}'')))\n    or /* 420700 je_konto */ (p_recht = ''baustellen.adresse_bearbeiten'' and public.rechte_je_konto_gilt_fuer(p_uid, p_recht));'];
  v_def text;
  v_n   int;
begin
  for i in 1 .. array_length(v_ziele, 1) loop
    if to_regprocedure(v_ziele[i]) is null then
      raise exception '420700 : % fehlt — nichts gepfropft', v_ziele[i];
    end if;
    v_def := pg_get_functiondef(v_ziele[i]::regprocedure);
    continue when strpos(v_def, v_marke) > 0;   -- schon gepfropft
    v_n := (length(v_def) - length(replace(v_def, v_motive[i], ''))) / length(v_motive[i]);
    if v_n = 0 then
      -- eine Welt ohne die Fassung der Produktion (Bank-Welten ohne 20261103120000) : nichts gepfropft, laut gesagt ;
      -- in Prod steht das Motiv (md5 oben) — die Sonde nach der Pose prüft die Marke.
      raise notice '420700 : Motiv in % nicht gefunden (nicht die Fassung der Produktion) — nichts gepfropft', v_ziele[i];
      continue;
    end if;
    if v_n <> 1 then
      raise exception '420700 : Motiv in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_ziele[i], v_n;
    end if;
    execute replace(v_def, v_motive[i], v_neue[i]);
  end loop;
end
$greffe$;
