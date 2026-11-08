-- =============================================================================
-- AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-012 — konversationen.woche_tag IN
-- FREMDEM FORMAT (« 21-09-27-09-26 » statt « 21.09-27.09.26 »).
-- =============================================================================
-- BEFUND (Staging, g6) : konversationen.woche_tag trägt den SLUG der Woche.
--  Ursache : der Erzeuger ist nicht der Client — die Fäden heißen dort
--  s_<slug(tag)>_b<i>_t<d> / b_<slug(tag)>_b<i> (src/modules/chat/logic.js:40
--  und :124, slug = src/lib/format.js:320) und DIESE id ist der Schlüssel
--  jedes bestehenden Fadens (app_state chat:konv:*, Lesestände, Push) ; sie
--  bleibt. Den Slug in die Spalte geschrieben hat die Übernahme
--  public.uebernahme_chat_notif_dateien (20261008100000:1008 =
--  20260912200000:944) : substring(k from '^[bs]_(.+)_b[0-9]+'). Kein Leser
--  von konversationen.woche_tag in src/, supabase/functions oder einer
--  Funktion (grep 04.11.2026) — nur die Indexe (woche_tag, block_index[, tag_index]).
--
-- WAS :
--  ① public.audit_b_woche_tag_aus_slug(text) — IMMUTABLE : « TT-MM-TT-MM-JJ »
--     → « TT.MM-TT.MM.JJ » ; eine schon richtige Form bleibt ; alles andere → NULL.
--  ② uebernahme_chat_notif_dateien : die Spalte erhält die Form der Woche
--     (Textersetzung der einen Stelle, rejouierbar, Marke aud_b_woche_tag).
--  ③ Die bestehenden Zeilen in Slug-Form werden umgeschrieben ; der alte Wert
--     wird vorher in public.audit_b_konv_woche_tag_alt gesichert (kein DELETE).
--  ④ CHECK konversationen_woche_tag_form (NULL oder « TT.MM-TT.MM.JJ ») NOT
--     VALID, und VALIDATE nur, wenn danach keine Zeile mehr abweicht (sonst
--     NOTICE, die Prüfung gilt dann für neue Schreibungen).
--
-- NICHT GEÄNDERT : die ids der Fäden (source_key, chat:konv:*), der Client,
--  die übrigen woche_tag-Spalten (dort heute einheitlich, g6 fmt.json ; ein
--  CHECK dort ist ein VORSCHLAG des Lots : Bänke und Werkzeuge schreiben
--  freie Tags wie « g6kw »).
--
-- ROLLBACK :
--   alter table public.konversationen drop constraint if exists konversationen_woche_tag_form;
--   update public.konversationen k set woche_tag = a.alt from public.audit_b_konv_woche_tag_alt a where a.id = k.id;
--   -- ② : die Stelle « public.audit_b_woche_tag_aus_slug(substring(k from '^[bs]_(.+)_b[0-9]+')) /* aud_b_woche_tag */ »
--   --     in uebernahme_chat_notif_dateien zurück auf « substring(k from '^[bs]_(.+)_b[0-9]+') » (pg_get_functiondef + replace) ;
--   drop function if exists public.audit_b_woche_tag_aus_slug(text);   -- erst nach ②
--   drop table if exists public.audit_b_konv_woche_tag_alt;
-- Bank : src/__tests__/audit-b/b-konversation-woche-tag-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.audit_b_woche_tag_aus_slug(p text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p ~ '^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$' then p
    when p ~ '^\d{2}-\d{2}-\d{2}-\d{2}-\d{2}$'
      then regexp_replace(p, '^(\d{2})-(\d{2})-(\d{2})-(\d{2})-(\d{2})$', '\1.\2-\3.\4.\5')
    else null end
$$;
comment on function public.audit_b_woche_tag_aus_slug(text) is
  'AUD-BACK-G6-012 (04.11.2026) : Slug einer Woche (TT-MM-TT-MM-JJ) → Wochen-Tag TT.MM-TT.MM.JJ ; richtige Form bleibt ; sonst NULL.';

-- ② ---------------------------------------------------------------------------
do $$
declare
  v_def text;
  v_alt constant text := E'substring(k from ''^[bs]_(.+)_b[0-9]+''),';
begin
  if to_regprocedure('public.uebernahme_chat_notif_dateien()') is null then
    raise notice 'AUD-BACK-G6-012 : uebernahme_chat_notif_dateien fehlt — übersprungen';
    return;
  end if;
  v_def := pg_get_functiondef('public.uebernahme_chat_notif_dateien()'::regprocedure);
  if position('aud_b_woche_tag' in v_def) > 0 then return; end if;   -- rejouée
  if position(v_alt in v_def) = 0 then
    raise exception 'AUD-BACK-G6-012 : die Stelle woche_tag in uebernahme_chat_notif_dateien hat nicht die erwartete Form — nichts geändert';
  end if;
  execute replace(v_def, v_alt,
    E'public.audit_b_woche_tag_aus_slug(substring(k from ''^[bs]_(.+)_b[0-9]+'')) /* aud_b_woche_tag */,');
end $$;

-- ③ ---------------------------------------------------------------------------
create table if not exists public.audit_b_konv_woche_tag_alt (
  id        uuid primary key,
  alt       text,
  neu       text,
  am        timestamptz not null default now()
);
alter table public.audit_b_konv_woche_tag_alt enable row level security;
revoke all on public.audit_b_konv_woche_tag_alt from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('audit_b_konv_woche_tag_alt', 'system', 'Audit Lot B 04.11.2026 : sauvegarde de konversationen.woche_tag avant la réécriture slug → tag (rollback de 20261104120100). Système, se garde.', null)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;
comment on table public.audit_b_konv_woche_tag_alt is
  'AUD-BACK-G6-012 (04.11.2026) : Sicherung von konversationen.woche_tag vor der Umschreibung Slug → Wochen-Tag (Rückweg).';

insert into public.audit_b_konv_woche_tag_alt (id, alt, neu)
select k.id, k.woche_tag, public.audit_b_woche_tag_aus_slug(k.woche_tag)
  from public.konversationen k
 where k.woche_tag ~ '^\d{2}-\d{2}-\d{2}-\d{2}-\d{2}$'
on conflict (id) do nothing;

update public.konversationen k
   set woche_tag = public.audit_b_woche_tag_aus_slug(k.woche_tag)
 where k.woche_tag ~ '^\d{2}-\d{2}-\d{2}-\d{2}-\d{2}$';

-- ④ ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'konversationen_woche_tag_form'
                   and conrelid = 'public.konversationen'::regclass) then
    alter table public.konversationen add constraint konversationen_woche_tag_form
      check (woche_tag is null or woche_tag ~ '^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$') not valid;
  end if;
  if exists (select 1 from public.konversationen
              where woche_tag is not null and woche_tag !~ '^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$') then
    raise notice 'AUD-BACK-G6-012 : konversationen.woche_tag — Zeilen in fremder Form bleiben, VALIDATE übersprungen';
  else
    alter table public.konversationen validate constraint konversationen_woche_tag_form;
  end if;
end $$;
