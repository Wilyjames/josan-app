-- =============================================================================
-- TEAM-CHAT PHASE 2 · T2-f (LAUF 4, B.t2droits, 07.11.2026) — DER FADEN
-- « EINGÄNGE VON MITARBEITERN » (Dispo) UND DIE EMPFANGSBESTÄTIGUNG (MA).
-- =============================================================================
-- Quelle : TEAM-CHAT-ECARTS.md §6.2 M10, §6.5 V11-7, §6.9 D7 (« Eingänge » :
-- sichtbar für die GANZE Disposition) ; Routage v16 = team_einreichen_ziel
-- (20261108202000).
--
-- WAS DIESE DATEI SETZT (wiederholbar ; kein bestehendes Recht geändert, kein
-- Objekt aus droits-fuites angefasst) :
--  ① public.team_eingaenge : EIN Eintrag je Einreichung — Art, Abteilung (aus
--     team_einreichen_ziel, nie vom Client), Verweis auf den Vorgang, den die
--     Brücke angelegt hat (ref : eine Kennung, NIE der Inhalt), Zeit, und die
--     automatische Empfangsbestätigung (bestaetigt_am = Zeit des Eingangs).
--     KEIN Text, keine Datei, kein Betrag : der Inhalt bleibt im Vorgang und in
--     dessen Rechten (« source = les dépôts des ponts, pas une copie »).
--  ② team_eingang_melden(id, art, ref) : NUR eine Mitarbeiter-Sitzung, NUR für
--     sich (von = auth.uid()) ; Art aus ① ; idempotent je id (ein Rejeu legt
--     keinen zweiten Eintrag an ; eine fremde id verrät nichts).
--  ③ team_eingaenge_lesen(seit) :
--       · aktives Dispo-Konto (kein Testkonto) : ALLE Eingänge (D7), mit dem
--         Anzeigenamen des Mitarbeiters (Vorname-Regel, nie E-Mail) ; eine
--         « krank » nur mit personal.gesundheit_lesen oder lohn.betraege_lesen
--         (wie state:antraege heute), sonst « abwesend » ohne ref, und die
--         id als undurchsichtige Prägung (« e:<md5> » : der Client wählt sie) ;
--       · Mitarbeiter-Sitzung : NUR die eigenen (« Gesendet ») ;
--       · sonst null.
--     Höchstens 500 Einträge, die neuesten.
--  Kein DELETE, kein UPDATE von außen.
--
-- GESUNDHEIT (VERDICT C.aud-droits 20261107T094650Z-q3e2) : « krank » ist eine
-- Gesundheitsangabe. Wer sie heute auf state:antraege nicht liest, liest hier
-- « abwesend » ohne Verweis ; Abteilung, Zeit und Name bleiben (D7 : der Faden
-- ist für die ganze Disposition). Die eigene Krank sieht die MA wie sie ist.
-- Banc : src/__tests__/team-chat-t2/t2f-eingaenge-pglite.test.js (T2F_ROT=1).
-- ROLLBACK :
--   drop function if exists public.team_eingaenge_lesen(timestamptz);
--   drop function if exists public.team_eingang_melden(text, text, text);
--   drop table if exists public.team_eingaenge;
-- =============================================================================

create table if not exists public.team_eingaenge (
  id            text primary key check (id ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  von           uuid not null references public.profiles (id),
  art           text not null references public.team_einreichen_ziel (art),
  abteilung     text not null,
  ref           text null check (ref is null or ref ~ '^[A-Za-z0-9_.:/-]{1,200}$'),
  ts            timestamptz not null default now(),
  bestaetigt_am timestamptz not null default now()
);
create index if not exists team_eingaenge_ts on public.team_eingaenge (ts desc);
create index if not exists team_eingaenge_von on public.team_eingaenge (von, ts desc);
alter table public.team_eingaenge enable row level security;
revoke all on public.team_eingaenge from public, anon, authenticated;

create or replace function public.team_eingang_melden(p_id text, p_art text, p_ref text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich   uuid := auth.uid();
  v_abt text;
  v_neu boolean;
  v_alt record;
begin
  if ich is null or not public.app_state_ma_sitzung()
     or not exists (select 1 from public.profiles p
                     where p.id = ich and p.role = 'mitarbeiter' and coalesce(p.aktiv, false)
                       and not public.ist_testkonto(p.email)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  v_abt := public.team_einreichen_abteilung(p_art);
  if v_abt is null then raise exception 'Unbekannte Art' using errcode = '22023'; end if;
  insert into public.team_eingaenge (id, von, art, abteilung, ref)
  values (p_id, ich, btrim(p_art), v_abt, nullif(btrim(coalesce(p_ref, '')), ''))
  on conflict (id) do nothing
  returning true into v_neu;
  if coalesce(v_neu, false) then
    select e.abteilung, e.bestaetigt_am into v_alt from public.team_eingaenge e where e.id = p_id;
    return jsonb_build_object('id', p_id, 'neu', true, 'abteilung', v_alt.abteilung, 'bestaetigt_am', v_alt.bestaetigt_am);
  end if;
  -- Rejeu : nur der EIGENE Eintrag antwortet ; eine fremde id verrät nichts.
  select e.abteilung, e.bestaetigt_am into v_alt from public.team_eingaenge e where e.id = p_id and e.von = ich;
  if not found then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return jsonb_build_object('id', p_id, 'neu', false, 'abteilung', v_alt.abteilung, 'bestaetigt_am', v_alt.bestaetigt_am);
end $$;
revoke all on function public.team_eingang_melden(text, text, text) from public, anon;
grant execute on function public.team_eingang_melden(text, text, text) to authenticated, service_role;

create or replace function public.team_eingaenge_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich     uuid := auth.uid();
  v_alle  boolean;
  v_sante boolean := false;
begin
  if ich is null then return null; end if;
  if public.app_state_ma_sitzung() then
    -- seulement un MA actif, hors compte de test (le même que team_eingang_melden)
    if not exists (select 1 from public.profiles p
                    where p.id = ich and p.role = 'mitarbeiter' and coalesce(p.aktiv, false)
                      and not public.ist_testkonto(p.email)) then
      return null;
    end if;
    v_alle := false;
  elsif exists (select 1 from public.profiles p
                 where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, false)
                   and not public.ist_testkonto(p.email)) then
    v_alle := true;
    -- VERDICT C.aud-droits (q3e2) : « krank » est une donnée de santé. Comme aujourd'hui sur
    -- state:antraege (eigen_spec, 20261027040770:360-363) : seul qui a personal.gesundheit_lesen
    -- ou lohn.betraege_lesen lit « krank » ; les autres lisent « abwesend », sans ref (la ref
    -- d'une Krank peut nommer la pièce AU).
    v_sante := public.hat_recht('personal.gesundheit_lesen') or public.hat_recht('lohn.betraege_lesen');
  else
    return null;
  end if;
  return coalesce((
    -- masqué : l'id aussi (le client la choisit ; elle peut nommer le motif) → une empreinte opaque, stable.
    select jsonb_agg(jsonb_build_object('id', case when x.art = 'krank' and x.von <> ich and not v_sante
                                                   then 'e:' || md5(x.id) else x.id end,
                                        'art', case when x.art = 'krank' and x.von <> ich and not v_sante then 'abwesend' else x.art end,
                                        'abteilung', x.abteilung,
                                        'ref', case when x.art = 'krank' and x.von <> ich and not v_sante then null else x.ref end,
                                        'ts', x.ts, 'bestaetigt_am', x.bestaetigt_am, 'wer', x.wer, 'mein', x.von = ich)
                     order by x.ts desc)
      from (select e.*, public.dispo_anzeige_vorname(p.name, p.email) as wer
              from public.team_eingaenge e join public.profiles p on p.id = e.von
             where (v_alle or e.von = ich) and (p_seit is null or e.ts > p_seit)
             order by e.ts desc
             limit 500) x), '[]'::jsonb);
end $$;
revoke all on function public.team_eingaenge_lesen(timestamptz) from public, anon;
grant execute on function public.team_eingaenge_lesen(timestamptz) to authenticated, service_role;

comment on table public.team_eingaenge is
  '07.11.2026 · Team-Chat T2-f : Eingänge von Mitarbeitern (Art, Abteilung, Verweis, Empfangsbestätigung ; nie der Inhalt). Nur über team_eingang_melden (MA, für sich) und team_eingaenge_lesen (ganze Disposition ; MA : die eigenen). Kein DELETE.';
