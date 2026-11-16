-- =============================================================================
-- TEAM-CHAT PHASE 2 · T2-b (LAUF 4, B.t2droits, 07.11.2026) — DIE ABTEILUNGEN
-- UND DIE BAULEITUNG IM FADEN JEDER BAUSTELLE.
-- =============================================================================
-- Quelle : docs/AUTOPILOT/VT2609/LAUF-4/TEAM-CHAT-ECARTS.md §6.6 (V11-3, V14-1,
-- M2, M3), §6.7 (v16 Routage), §6.9 (D3 : nur bestehende Abteilungen, keine
-- neue Rolle ; die Bauleitung bleibt im Faden jeder Baustelle).
--
-- WAS DIESE DATEI SETZT (wiederholbar ; keine Fachdaten berührt ; KEIN
-- bestehendes Recht geändert, kein Objekt aus droits-fuites angefasst) :
--  ① public.team_einreichen_ziel : die FESTE Tabelle « Einreichen → Abteilung »
--     (v16). Abteilung = eine id aus CHAT_ABTEILUNGEN (src/modules/chat/logic.js)
--     oder « disposition » (der Faden Disposition, D3). Spiegel im Client :
--     src/modules/chat/teamRechte.js EINREICHEN_ZIEL ; der Banc vergleicht beide.
--       urlaub, krank, gespraech, sonstiges → verwaltung (D10 : nur der EMPFANG ;
--         die Entscheidung bleibt ENTSCHEID_RECHT, antraege/logic.js:323)
--       vorschuss → lohn ; material → material (nur Information, 64mu)
--       problem, schicht_tausch → disposition ; ln → ln ; tankbeleg → kraftstoff
--  ② public.team_einreichen_abteilung(art) : liest ①, null für eine unbekannte Art.
--  ③ public.team_bauleitung_rollen : wer im Faden einer Baustelle die
--     « Bauleitung » ist. KEINE neue Rolle (D3) : die Saat ist wörtlich
--     dispoChatRollen() mit den Standardrechten (chat/logic.js:506 — wer am
--     Baustellen-Faden schreibt, plus die Teamleitung), drole → rolle wie
--     rolle_aus_drole. Der Banc vergleicht beide.
--  ④ public.team_faden_runde(konv) : die Runde eines Baustellen-Fadens
--     (b_<woche>_b<block>) — die Bauleitung (Vorname, Profil ; nie E-Mail, nie
--     uuid). Wer sie liest :
--       · ein aktives Dispo-Konto (kein Testkonto) : jeder Faden (wie heute :
--         die Disposition liest die Baustellen-Fäden) ;
--       · eine Mitarbeiter-Sitzung : NUR ein Faden, der existiert und an dem
--         sie beteiligt ist (app_state_ma_lese_beteiligt, 20261103180000 —
--         aufgerufen, NICHT umgeschrieben) ; sonst null.
--       · sonst null.
--     Ein noch nicht angelegter Faden ergibt für den MA null (er hat noch
--     nichts zu lesen) ; das Écran zeigt dann die Bauleitung nicht.
--
-- RECHTE : Tabellen mit RLS ohne Policy, revoke für public/anon/authenticated ;
-- nur die SECURITY-DEFINER-Funktionen lesen. search_path = ''.
-- Banc : src/__tests__/team-chat-t2/t2b-einreichen-bauleitung-pglite.test.js
--        (rot ohne diese Datei : T2B_ROT=1).
-- ROLLBACK :
--   drop function if exists public.team_faden_runde(text);
--   drop function if exists public.team_einreichen_abteilung(text);
--   drop table if exists public.team_bauleitung_rollen;
--   drop table if exists public.team_einreichen_ziel;   (nach 20261108202100)
-- =============================================================================

create table if not exists public.team_einreichen_ziel (
  art       text primary key check (art ~ '^[a-z][a-z_]{1,39}$'),
  abteilung text not null check (abteilung ~ '^[a-z0-9-]{1,40}$'),
  notiz     text
);
alter table public.team_einreichen_ziel enable row level security;
revoke all on public.team_einreichen_ziel from public, anon, authenticated;

insert into public.team_einreichen_ziel (art, abteilung, notiz) values
  ('urlaub',         'verwaltung',   'v16 : Empfang Verwaltung ; Entscheidung ENTSCHEID_RECHT (D10)'),
  ('krank',          'verwaltung',   'v16 : Empfang Verwaltung ; Entscheidung ENTSCHEID_RECHT (D10)'),
  ('gespraech',      'verwaltung',   'v16'),
  ('sonstiges',      'verwaltung',   'v16'),
  ('vorschuss',      'lohn',         'v16'),
  ('material',       'material',     'v16 : nur Information (64mu)'),
  ('problem',        'disposition',  'v16 : Faden Disposition'),
  ('schicht_tausch', 'disposition',  'v16 : Faden Disposition'),
  ('ln',             'ln',           'v16'),
  ('tankbeleg',      'kraftstoff',   'v16 : an eine bestehende Kraftstoff-Anfrage (D1)')
on conflict (art) do nothing;

create or replace function public.team_einreichen_abteilung(p_art text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select z.abteilung from public.team_einreichen_ziel z where z.art = btrim(coalesce(p_art, ''));
$$;
revoke all on function public.team_einreichen_abteilung(text) from public, anon;
grant execute on function public.team_einreichen_abteilung(text) to authenticated, service_role;

create table if not exists public.team_bauleitung_rollen (
  rolle public.rolle primary key
);
alter table public.team_bauleitung_rollen enable row level security;
revoke all on public.team_bauleitung_rollen from public, anon, authenticated;

insert into public.team_bauleitung_rollen (rolle) values
  ('administrator'), ('geschaeftsfuehrung'), ('einsatzleiter'), ('materialwirtschaft'), ('teamleiter')
on conflict (rolle) do nothing;

create or replace function public.team_faden_runde(p_konv text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich    uuid := auth.uid();
  v_konv text := btrim(coalesce(p_konv, ''));
  v_ma   boolean;
begin
  if ich is null then return null; end if;
  if v_konv !~ '^b_[a-z0-9-]+_b[0-9]+$' then
    raise exception 'Kein Baustellen-Faden' using errcode = '22023';
  end if;
  v_ma := public.app_state_ma_sitzung();
  if v_ma then
    if not exists (select 1 from public.app_state a where a.key = 'chat:konv:' || v_konv) then return null; end if;
    if not public.app_state_ma_lese_beteiligt('chat:konv:' || v_konv) then return null; end if;
  elsif not exists (select 1 from public.profiles p
                     where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, false)
                       and not public.ist_testkonto(p.email)) then
    return null;
  end if;
  return jsonb_build_object(
    'konv', v_konv,
    'bauleitung', coalesce((
      select jsonb_agg(jsonb_build_object('name', public.dispo_anzeige_vorname(p.name, p.email), 'drole', p.drole)
                       order by p.drole, public.dispo_anzeige_vorname(p.name, p.email))
        from public.profiles p
       where p.role = 'disposition' and coalesce(p.aktiv, false) and not public.ist_testkonto(p.email)
         and public.rolle_aus_drole(p.role::text, p.drole::text) in (select r.rolle from public.team_bauleitung_rollen r)), '[]'::jsonb));
end $$;
revoke all on function public.team_faden_runde(text) from public, anon;
grant execute on function public.team_faden_runde(text) to authenticated, service_role;

comment on table public.team_einreichen_ziel is
  '07.11.2026 · Team-Chat T2-b : feste Tabelle Einreichen → Abteilung (v16). Spiegel src/modules/chat/teamRechte.js EINREICHEN_ZIEL. Nur über team_einreichen_abteilung / team_eingang_melden.';
comment on table public.team_bauleitung_rollen is
  '07.11.2026 · Team-Chat T2-b : die Bauleitung eines Baustellen-Fadens = dispoChatRollen() (Standardrechte). Keine neue Rolle (D3).';
