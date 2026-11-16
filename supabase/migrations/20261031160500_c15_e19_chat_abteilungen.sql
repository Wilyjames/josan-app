-- =============================================================================
-- B-07 · K1E-03 · C15 · TÜR E19 (Befund 38-6) — DIE CHAT-ABTEILUNGSPOSTFÄCHER
-- SERVERSEITIG GETRENNT. Schalter `e19`, Standard AUS.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b)
-- („E19: Chat-Abteilungspostfächer"), K4-E19 (LUECKEN-STAND.md:256 @ bb3da088c :
-- „a) ja" auf die Frage „Soll der Server die Abteilungs-Postfächer nach
-- chatAbteilungenFuer trennen?", 38-sicherheit-rls.md Nr. 6).
-- Befund 38-6: chat:konv:a_<abteilung>_* (etwa Lohn ↔ MA) ist für alle 15
-- Dispo-Profile les- und schreibbar (app_state_lesbar … else true ; das
-- Schreiben folgt dem Lesen, app_state_schreibbar … else app_state_lesbar).
-- Der Client zeigt eine fremde Abteilung nur mit sonder.chat_alle_abteilungen
-- (src/modules/chat/logic.js chatAbteilungenFuer).
--
-- WO: app_state_lese_urteil bekommt EINEN ersten Zweig (c15_e19_urteil) ; der
-- Rest ist wörtlich die Fassung 20261027040700. app_state_lesbar,
-- app_state_ma_lese_urteil und app_state_schreibbar bleiben unberührt (andere
-- C15-Türen schreiben app_state_lesbar und app_state_ma_lese_urteil um).
-- SCHALTER AUS (Standard): c15_e19_urteil ist null, das Urteil rechnet wie heute.
-- SCHALTER EIN, nur für eine Dispo-Sitzung (die MA-Sitzung bleibt, wie sie ist),
-- NUR ENTZUG (die Tür sagt false oder schweigt ; true öffnet nichts, was die
-- Lesematrix heute schließt):
--   chat:konv:a_<abteilung>_* (auch demo:) liest — und damit schreibt — nur,
--   wer sonder.chat_alle_abteilungen hat (Recht, im Editor einstellbar) oder
--   eine Rolle, die in c15_e19_abteilung_rollen für diese Abteilung steht.
--   Ein Faden einer unbekannten Abteilung und jeder andere Schlüssel: wie heute.
-- DIE ZUORDNUNG ist eine Tabelle, kein Code: die Saat ist wörtlich
-- CHAT_ABTEILUNGEN[].rollen (logic.js, drole → rolle wie rolle_aus_drole) ; die
-- Bank vergleicht beide. Ändern per SQL, ohne neue Migration.
-- Mitgetroffen (gleiche Regel, keine eigene Zeile): chat_kv_nachrichten
-- (Policy app_state_lesbar(quelle), 20261027010100) und kv_tabellen_lesen.
-- NICHT getroffen: die Tabellen des Chat-Backends `tables`
-- (konversationen/nachrichten, eigene RLS ; Prod liest read_from.chat = kv).
--
-- Rejouable : create if not exists, on conflict do nothing, create or replace.
-- Banc : src/__tests__/rechte/c15/c15-e19-chat-abteilungen-pglite.test.js.
--
-- ROLLBACK :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e19';
--   (oder app_state_lese_urteil aus 20261027040700_app_state_gesundheit_dateien.sql
--    neu einspielen.)
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
--  C15 · DIE SCHALTERTAFEL (gleich in jeder C15-Tür-Migration, rejouierbar).
--  Eine Zeile je Tür, Standard AUS. Keine Zeile heißt AUS. Umlegen nur der
--  Inhaber oder die Deploy-Sitzung mit seiner Bestätigung (K1E-03), per SQL :
--    update public.app_state_c15_schalter set scharf = true where tuer = '<tür>';
--  Wie app_state_c12_schalter : kein Client liest oder schreibt die Tafel.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.app_state_c15_schalter (
  tuer   text primary key check (tuer ~ '^e[0-9]{2}(_[0-9]{2})?$'),
  scharf boolean not null default false,
  notiz  text
);
alter table public.app_state_c15_schalter enable row level security;
revoke all on public.app_state_c15_schalter from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_c15_schalter', 'system',
   'B-07 K1E-03 C15 (31.10.2026) : die Scharf-Schalter der neun Server-Tueren, eine Zeile je Tuer, Standard AUS. '
   'Ein Systemzustand wie app_state_c12_schalter, nie von einer Werksreset geloescht : entschaerfen ist eine Geste, keine Reinigung.',
   null)
on conflict (tabelle) do nothing;

create or replace function public.c15_tuer_zu(p_tuer text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false);
$$;
revoke all on function public.c15_tuer_zu(text) from public, anon;
grant execute on function public.c15_tuer_zu(text) to authenticated, service_role;

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e19', false, 'C15 E19 (38-6) : Chat-Abteilungspostfaecher chat:konv:a_<abteilung>_* nur fuer die eigene Abteilung (c15_e19_abteilung_rollen) oder sonder.chat_alle_abteilungen. '
          'EIN entzieht jeder Dispo-Rolle ohne dieses Recht Lesen UND Schreiben der fremden Abteilungen (z.B. EL, Statistiker, Lohn, Kraftstoff, Material, Fuhrpark, Verwaltung, LN, UK, FG fuer die jeweils anderen) ; MA-Sitzung unveraendert ; nur Entzug, kein Zugewinn. Standard AUS.')
on conflict (tuer) do nothing;

-- Die Zuordnung Abteilung → Rolle (Saat = CHAT_ABTEILUNGEN[].rollen). Kein Client
-- liest oder schreibt sie.
create table if not exists public.c15_e19_abteilung_rollen (
  abteilung text not null check (abteilung ~ '^[a-z0-9-]+$'),
  rolle     text not null,
  primary key (abteilung, rolle)
);
alter table public.c15_e19_abteilung_rollen enable row level security;
revoke all on public.c15_e19_abteilung_rollen from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('c15_e19_abteilung_rollen', 'system',
   'B-07 K1E-03 C15 E19 (31.10.2026) : welche Rolle das Chat-Postfach welcher Abteilung liest, Saat = CHAT_ABTEILUNGEN (src/modules/chat/logic.js). '
   'Eine Einstellung wie app_state_c15_schalter, nie von einer Werksreset geloescht.',
   null)
on conflict (tabelle) do nothing;

insert into public.c15_e19_abteilung_rollen (abteilung, rolle) values
  ('einsatzleitung', 'einsatzleiter'),
  ('lohn', 'lohn'),
  ('kraftstoff', 'kraftstoff'),
  ('material', 'materialwirtschaft'),
  ('fuhrpark', 'fuhrpark'),
  ('verwaltung', 'verwaltung'),
  ('ln', 'ln_manager'),
  ('unterkunft', 'unterkunft'),
  ('fahrgemeinschaft', 'fahrgemeinschaft'),
  ('chefin', 'geschaeftsfuehrung')
on conflict (abteilung, rolle) do nothing;

-- Das Urteil der Tür: null = „sagt nichts" (Schalter AUS, anderer Schlüssel,
-- MA-Sitzung, unbekannte Abteilung) ; sonst true/false.
create or replace function public.c15_e19_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk  text;
  v_abt text;
begin
  if not public.c15_tuer_zu('e19') then
    return null;
  end if;
  v_gk := public.app_state_grundschluessel(p_key);
  if v_gk is null or v_gk not like 'chat:konv:a\_%' then
    return null;
  end if;
  if public.app_state_ma_sitzung() then
    return null;
  end if;
  select z.abteilung into v_abt
    from (select distinct r.abteilung from public.c15_e19_abteilung_rollen r) z
   where left(v_gk, length('chat:konv:a_' || z.abteilung || '_')) = 'chat:konv:a_' || z.abteilung || '_'
   order by length(z.abteilung) desc
   limit 1;
  if v_abt is null then
    return null;
  end if;
  return public.authorize('sonder.chat_alle_abteilungen')
      or exists (select 1 from public.c15_e19_abteilung_rollen r
                  where r.abteilung = v_abt and r.rolle = any (public.aktuelle_rollen()));
end;
$$;
revoke all on function public.c15_e19_urteil(text) from public, anon, authenticated;
grant execute on function public.c15_e19_urteil(text) to service_role;

-- Die Fassung 20261027040700, mit EINEM neuen ersten Zweig. Er kann nur
-- SCHLIESSEN (false), nie öffnen: sagt die Tür true oder null, entscheidet die
-- Fassung 20261027040700 wie heute (FEHLER 81 / #43 6541459136 B1, Lehre aus E20:
-- UND-verknüpfen statt ersetzen — kein Zugewinn gegen eine armierte Matrix-Zeile).
create or replace function public.app_state_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.c15_e19_urteil(p_key) is false then false
  else (
  with g as (
    select case when public.app_state_grundschluessel(p_key) like 'backup:vor_wiederherstellung:t:%'
                then 'backup:vor_wiederherstellung:latest'
                else public.app_state_grundschluessel(p_key) end as k
  )
  select coalesce(
           case when g.k like 'file:%'
                then coalesce(public.app_state_datei_urteil(p_key), public.app_state_datei_gesundheit(p_key)) end,
           case when m.grundschluessel is null then null
                when not m.scharf             then null
                else public.app_state_lese_recht(m.permission) end)
    from g
    left join lateral (
      select lm.grundschluessel, lm.permission, lm.scharf
        from public.app_state_lesematrix lm
       where lm.grundschluessel = g.k
          or (right(lm.grundschluessel, 1) = '*'
              and left(g.k, length(lm.grundschluessel) - 1) = left(lm.grundschluessel, length(lm.grundschluessel) - 1))
       order by (lm.grundschluessel = g.k) desc, length(lm.grundschluessel) desc
       limit 1) m on true
  ) end;
$$;
