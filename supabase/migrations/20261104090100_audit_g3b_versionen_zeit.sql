-- =============================================================================
-- AUDIT G3B (04.11.2026) — AUD-D08-416 : KEINE DOKUMENTVERSION AUS DER ZUKUNFT.
-- =============================================================================
-- BEFUND (Staging, 04.11.2026 02:20Z, read only) : 56 Zeilen in
--  public.dokumente_versionen tragen erstellt_am am 25.11., 26.11. und
--  30.11.2026 (LNW-FWD 7, LNW-INFRAGO 14, baustellen-checkliste 35). Die
--  Spalte kommt aus dem erstelltAm der Fiche (dokumente_versionen_ts), also
--  aus der UHR DES GERÄTS, das die Fiche schrieb (eine Simulation mit
--  vorgestellter Uhr). Der Client kennt keine Serverzeit (R3638) — nur der
--  Server kann die Spalte begrenzen.
--
-- WAS : ① Trigger BEFORE INSERT OR UPDATE auf public.dokumente_versionen :
--  erstellt_am / geaendert_am später als now() + 5 Minuten werden auf now()
--  gesetzt (die Ordnung der Kette läuft über `version`, die Zeit ist zweite
--  Ordnung). ② Die bestehenden Zeilen aus der Zukunft werden zuerst in
--  public.audit_g3b_versionen_zukunft_backup gesichert (key, id, alte Zeiten),
--  dann begrenzt. Rejouable : Sicherung mit on conflict do nothing, Trigger
--  mit drop … if exists.
--
-- NICHT GEÄNDERT : daten_text (der Text der Fiche, mit seinem erstelltAm)
--  bleibt Byte für Byte ; keine Policy, kein Recht ; state:dokumente nicht.
--
-- ROLLBACK :
--  drop trigger if exists dokumente_versionen_zeit_kappen on public.dokumente_versionen;
--  drop function if exists public.dokumente_versionen_zeit_kappen();
--  update public.dokumente_versionen v set erstellt_am = b.erstellt_am, geaendert_am = b.geaendert_am
--    from public.audit_g3b_versionen_zukunft_backup b where b.key = v.key and b.id = v.id;
--  (danach, wenn gewünscht) drop table public.audit_g3b_versionen_zukunft_backup;
-- Bank : src/__tests__/audit-g3b/aud-d08-416-versionen-zeit-pglite.test.js
-- =============================================================================

create table if not exists public.audit_g3b_versionen_zukunft_backup (
  key          text not null,
  id           text not null,
  erstellt_am  timestamptz,
  geaendert_am timestamptz,
  gesichert_am timestamptz not null default now(),
  primary key (key, id)
);
alter table public.audit_g3b_versionen_zukunft_backup enable row level security;
revoke all on table public.audit_g3b_versionen_zukunft_backup from public, anon, authenticated;
-- ZUG5-KOLLISION (04.11.2026) : sa classe, dans la migration qui la crée (garde wache1 ; comme backfill_sicherungen).
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('audit_g3b_versionen_zukunft_backup', 'system',
   'Audit G3b 04.11.2026 : sauvegarde des heures futures corrigees (rollback de 20261104090100). Systeme, se garde.', null)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;

create or replace function public.dokumente_versionen_zeit_kappen()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.erstellt_am is not null and new.erstellt_am > now() + interval '5 minutes' then
    new.erstellt_am := now();
  end if;
  if new.geaendert_am is not null and new.geaendert_am > now() + interval '5 minutes' then
    new.geaendert_am := now();
  end if;
  return new;
end;
$$;
revoke all on function public.dokumente_versionen_zeit_kappen() from public, anon;
comment on function public.dokumente_versionen_zeit_kappen() is
  'AUDIT G3B 04.11.2026 (AUD-D08-416) : erstellt_am/geaendert_am einer Dokumentversion liegen nie nach now() + 5 min (Geräteuhr).';

-- ZUG5-KOLLISION (04.11.2026) : seulement dans une base qui porte dokumente_versionen (20261031124000) —
-- comme 20261101568000 ; sinon la migration tombe (banc w4/k3-dokumente-vorversionen, base sans 124000).
do $do$
begin
  if to_regclass('public.dokumente_versionen') is null then
    raise notice 'AUDIT G3B : dokumente_versionen fehlt in dieser Welt — kein Ausloeser, keine Sicherung';
    return;
  end if;
  drop trigger if exists dokumente_versionen_zeit_kappen on public.dokumente_versionen;
  create trigger dokumente_versionen_zeit_kappen
    before insert or update of erstellt_am, geaendert_am on public.dokumente_versionen
    for each row execute function public.dokumente_versionen_zeit_kappen();

  insert into public.audit_g3b_versionen_zukunft_backup (key, id, erstellt_am, geaendert_am)
  select v.key, v.id, v.erstellt_am, v.geaendert_am
    from public.dokumente_versionen v
   where v.erstellt_am > now() + interval '5 minutes' or v.geaendert_am > now() + interval '5 minutes'
  on conflict (key, id) do nothing;

  update public.dokumente_versionen v
     set erstellt_am = v.erstellt_am, geaendert_am = v.geaendert_am   -- le trigger borne
   where v.erstellt_am > now() + interval '5 minutes' or v.geaendert_am > now() + interval '5 minutes';
end
$do$;
