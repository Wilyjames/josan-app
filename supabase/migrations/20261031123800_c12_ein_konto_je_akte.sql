-- =============================================================================
-- QCM LOS-D1 · C12 (30.10.2026) — EIN KONTO JE MITARBEITER-AKTE, VOM SERVER
-- GEPRÜFT. Schalter mit Standard AUS.
-- =============================================================================
-- INHABER (QCM-2026-10-30.md, C12, Antwort a) :
--   « Non : contrôle par le serveur, puis nettoyage des doublons d'après une
--     liste chiffrée »
--
-- ENTSCHIEDEN (Leitstand-3 #43 6532339180, Variante a) :
--   · die Kontrolle prüft NUR NEUE Schreibvorgänge, als Trigger — KEIN
--     Unique-Index, damit bestehende Doppel nicht brechen ;
--   · sie steht hinter einem Schalter mit Standard AUS ;
--   · bestehende Doppel gehen nur über die bezifferte Liste, in dieser
--     Reihenfolge : Sicherung, Vorschau, Korb. Hart gelöscht wird nichts ;
--   · Lauf und Schalter übernimmt Deploy, erst NACH der Bereinigung.
--
-- WARUM KEIN UNIQUE-INDEX : ein `unique (mitarbeiter_id)` auf public.profiles
-- würde sofort an den heute vorhandenen Doppeln scheitern und die Migration
-- unanwendbar machen. Der Trigger lässt die Vergangenheit stehen und verhindert
-- nur, dass NEUE Doppel entstehen. Genau das sagt die Antwort : erst die
-- Kontrolle, DANN die Bereinigung.
--
-- WO SIE SITZT : `trg_07_c12_ein_konto_je_akte`, BEFORE INSERT OR UPDATE OF
-- mitarbeiter_id auf public.profiles. Der Name ordnet sie NACH
-- `trg_06_mitarbeiter_link` (20261027001100), die `mitarbeiter_uuid` setzt :
-- erst wird die Verknüpfung aufgelöst, dann geprüft.
--
-- ADDITIV UND REJOUIERBAR : `create table if not exists`, `insert … on
-- conflict do nothing`, `create or replace function`. Kein `drop` und kein
-- `alter` auf Bestehendes ; das einzige `drop trigger if exists` gilt dem
-- EIGENEN Namen trg_07 und macht die Migration wiederholbar.
-- KEIN Recht wird gelockert, kein Recht ist fest im Code (Regel #20 6491613069).
--
-- ROLLBACK :
--   update public.app_state_c12_schalter set scharf = false where einzig;
--   drop trigger if exists trg_07_c12_ein_konto_je_akte on public.profiles;
--   drop function if exists public.c12_ein_konto_je_akte_trg();
--   drop function if exists public.c12_doppelte_konten();
--   drop table if exists public.app_state_c12_schalter;
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
--  1 · DER SCHALTER. Standard AUS. Eine Zeile, wie app_state_ma_schalter
--      (20261027035900) : `einzig` als Primärschlüssel mit check.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.app_state_c12_schalter (
  einzig boolean primary key default true check (einzig),
  scharf boolean not null default false,
  notiz  text
);

insert into public.app_state_c12_schalter (einzig, scharf, notiz)
values (true, false,
  'C12 (Inhaber 30.10.2026) : ein Konto je MA-Akte. Standard AUS. Deploy schaltet erst scharf, wenn die bezifferte Liste bereinigt ist (LOS-D1).')
on conflict (einzig) do nothing;

alter table public.app_state_c12_schalter enable row level security;
revoke all on public.app_state_c12_schalter from public, anon, authenticated;
-- Keine Policy : kein Client liest oder schreibt den Schalter. Nur
-- service_role und die SECURITY-DEFINER-Funktionen unten kommen heran.

-- FEHLER 54 (#43 6536324825) : die Klasse, in der Migration, die die Tabelle
-- erzeugt (Garde ① wache1). « system » wie app_state_matrix_schalter : ein
-- Scharf-Schalter, den Deploy nach der Bereinigung umlegt ; eine Werksreset
-- darf ihn nicht still entschärfen.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_c12_schalter', 'system',
   'QCM LOS-D1 C12 (30.10.2026) : der Scharf-Schalter der Kontrolle « ein Konto je MA-Akte ». '
   'Ein Systemzustand wie app_state_matrix_schalter, nie von einer Werksreset geloescht : entschaerfen ist eine Geste, keine Reinigung.',
   null)
on conflict (tabelle) do nothing;

-- ─────────────────────────────────────────────────────────────────────────────
--  2 · DIE BEZIFFERTE LISTE, OHNE NAMEN (C12 zweiter Teil, D14).
--      Sie zählt nur und nennt IDs — keine Namen, keine E-Mail. Sie ist die
--      Quelle für `scripts/v10/daten/d1-liste.mjs` und für den Inhaber.
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.c12_doppelte_konten()
returns table (mitarbeiter_id text, konten int, aktive_konten int, konto_ids uuid[])
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.mitarbeiter_id,
         count(*)::int                                            as konten,
         count(*) filter (where coalesce(p.aktiv, true))::int      as aktive_konten,
         array_agg(p.id order by p.created_at, p.id)               as konto_ids
    from public.profiles p
   where nullif(p.mitarbeiter_id, '') is not null
   group by p.mitarbeiter_id
  having count(*) > 1
   order by count(*) desc, p.mitarbeiter_id;
$$;

revoke all on function public.c12_doppelte_konten() from public, anon;
grant execute on function public.c12_doppelte_konten() to authenticated, service_role;

-- ─────────────────────────────────────────────────────────────────────────────
--  3 · DIE KONTROLLE. Nur neue Schreibvorgänge, nur bei scharfem Schalter.
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.c12_ein_konto_je_akte_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_scharf boolean;
  v_andere int;
begin
  select s.scharf into v_scharf from public.app_state_c12_schalter s where s.einzig;
  if not coalesce(v_scharf, false) then
    return new;                      -- Schalter AUS : die Kontrolle schweigt
  end if;

  if nullif(new.mitarbeiter_id, '') is null then
    return new;                      -- kein Bezug zu einer Akte : nichts zu prüfen
  end if;

  -- Ein UPDATE, das den Bezug nicht ändert, ist kein neuer Doppel.
  if tg_op = 'UPDATE' and new.mitarbeiter_id is not distinct from old.mitarbeiter_id then
    return new;
  end if;

  select count(*) into v_andere
    from public.profiles p
   where p.mitarbeiter_id = new.mitarbeiter_id
     and p.id <> new.id
     and coalesce(p.aktiv, true);

  if v_andere > 0 then
    raise exception
      'C12 : diese Mitarbeiter-Akte hat schon ein aktives Konto. Erst das bestehende Konto regeln, dann verknüpfen.'
      using errcode = '23505';
  end if;

  return new;
end;
$$;

revoke all on function public.c12_ein_konto_je_akte_trg() from public, anon, authenticated;

drop trigger if exists trg_07_c12_ein_konto_je_akte on public.profiles;
create trigger trg_07_c12_ein_konto_je_akte
  before insert or update of mitarbeiter_id on public.profiles
  for each row execute function public.c12_ein_konto_je_akte_trg();
